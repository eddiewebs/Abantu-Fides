// ABANTU FIDES — create-store-order
// Creates an immutable order for the authenticated student.
// This function does NOT initiate or verify a mobile-money payment.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, idempotency-key",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

function respond(status: number, payload: Record<string, unknown>) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: corsHeaders,
  });
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return respond(405, { error: "method_not_allowed" });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error("Store order function is missing server configuration.");
    return respond(500, { error: "server_configuration_error" });
  }

  const authorization = request.headers.get("Authorization") ?? "";
  const accessToken = authorization.startsWith("Bearer ")
    ? authorization.slice(7).trim()
    : "";

  if (!accessToken) {
    return respond(401, { error: "authentication_required" });
  }

  const idempotencyKey = request.headers.get("Idempotency-Key")?.trim() ?? "";
  if (idempotencyKey.length < 16 || idempotencyKey.length > 128) {
    return respond(400, { error: "valid_idempotency_key_required" });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return respond(400, { error: "invalid_json_body" });
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("items" in body) ||
    !Array.isArray((body as { items: unknown }).items)
  ) {
    return respond(400, { error: "items_array_required" });
  }

  const rawItems = (body as { items: unknown[] }).items;
  if (rawItems.length < 1 || rawItems.length > 20) {
    return respond(400, { error: "cart_item_count_out_of_range" });
  }

  const items: Array<{ book_id: string; file_id: string }> = [];
  const seenBooks = new Set<string>();

  for (const rawItem of rawItems) {
    if (typeof rawItem !== "object" || rawItem === null) {
      return respond(400, { error: "invalid_cart_item" });
    }

    const candidate = rawItem as Record<string, unknown>;
    const bookId = candidate.book_id;
    if (typeof bookId !== "string" || !UUID_PATTERN.test(bookId)) {
      return respond(400, { error: "invalid_book_id" });
    }
    if (seenBooks.has(bookId)) {
      return respond(400, { error: "duplicate_book_in_cart" });
    }
    seenBooks.add(bookId);
    items.push({ book_id: bookId, file_id: "" });
  }

  // Validate the access token with Supabase Auth. Never trust a user_id from
  // the request body; the authenticated identity is the source of truth.
  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: userData, error: userError } =
    await authClient.auth.getUser(accessToken);

  if (userError || !userData.user) {
    return respond(401, { error: "invalid_or_expired_session" });
  }

  // The service-role key exists only in the Edge Function environment.
  // It is used to call the restricted SECURITY DEFINER database function.
  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Resolve private file IDs on the trusted server; student clients cannot read store_book_files.
  for (const item of items) {
    const { data: fileRecord, error: fileError } = await adminClient
      .from("store_book_files")
      .select("id")
      .eq("book_id", item.book_id)
      .limit(1)
      .maybeSingle();
    if (fileError || !fileRecord?.id) {
      return respond(409, { error: "book_file_unavailable" });
    }
    item.file_id = fileRecord.id;
  }

  const { data, error } = await adminClient.rpc("create_store_order", {
    p_user_id: userData.user.id,
    p_items: items,
    p_idempotency_key: idempotencyKey,
  });

  if (error) {
    console.error("Order creation failed:", error.message);
    if (
      error.message.includes("book_or_file_unavailable") ||
      error.message.includes("duplicate_book_in_cart") ||
      error.message.includes("invalid_order")
    ) {
      return respond(409, { error: "cart_contains_unavailable_items" });
    }
    return respond(500, { error: "order_creation_failed" });
  }

  const order = Array.isArray(data) ? data[0] : null;
  if (
    !order ||
    typeof order.order_id !== "string" ||
    typeof order.order_reference !== "string"
  ) {
    console.error("Order creation returned an unexpected result.");
    return respond(500, { error: "order_creation_failed" });
  }

  return respond(200, {
    order_id: order.order_id,
    order_reference: order.order_reference,
    total_tzs: order.total_tzs,
    currency: "TZS",
    status: "pending_payment",
  });
});
