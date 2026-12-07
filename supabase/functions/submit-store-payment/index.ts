import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

function respond(status: number, payload: Record<string, unknown>) {
  return new Response(JSON.stringify(payload), { status, headers: corsHeaders });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getBearerToken(request: Request): string {
  const value = request.headers.get("Authorization") ?? "";
  return value.startsWith("Bearer ") ? value.slice(7).trim() : "";
}

const NETWORKS = new Set(["mpesa", "mixx_by_yas", "airtel_money", "halopesa"]);

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return respond(405, { error: "method_not_allowed" });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return respond(500, { error: "server_configuration_error" });
  }

  const token = getBearerToken(request);
  if (!token) return respond(401, { error: "authentication_required" });

  let body: unknown;
  try { body = await request.json(); } catch { return respond(400, { error: "invalid_json" }); }
  if (!isRecord(body)) return respond(400, { error: "invalid_request" });

  const orderReference = typeof body.order_reference === "string" ? body.order_reference.trim() : "";
  const transactionId = typeof body.transaction_id === "string" ? body.transaction_id.trim() : "";
  const senderNetwork = typeof body.sender_network === "string" ? body.sender_network.trim().toLowerCase() : "";

  if (orderReference.length < 5 || orderReference.length > 80 ||
      transactionId.length < 5 || transactionId.length > 100 ||
      !/^[A-Za-z0-9\\s-]+$/.test(transactionId) ||
      !NETWORKS.has(senderNetwork)) {
    return respond(400, { error: "invalid_payment_submission" });
  }

  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user) return respond(401, { error: "invalid_or_expired_session" });

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await adminClient.rpc("submit_store_payment_claim", {
    p_user_id: authData.user.id,
    p_order_reference: orderReference,
    p_transaction_id: transactionId,
    p_sender_network: senderNetwork,
  });

  if (error) {
    const message = error.message ?? "";
    if (message.includes("transaction_id_already_submitted")) {
      return respond(409, { error: "transaction_id_already_submitted" });
    }
    if (message.includes("order_not_found")) return respond(404, { error: "order_not_found" });
    if (message.includes("order_not_payable")) return respond(409, { error: "order_not_payable" });
    if (message.includes("invalid_payment_submission")) return respond(400, { error: "invalid_payment_submission" });
    console.error("Payment claim submission failed:", message);
    return respond(500, { error: "payment_submission_failed" });
  }

  const submission = Array.isArray(data) ? data[0] : null;
  if (!submission) return respond(500, { error: "payment_submission_failed" });

  return respond(200, {
    submission_id: submission.submission_id,
    order_reference: submission.order_reference,
    status: submission.status,
    message: "Payment details submitted. Your order will unlock after administrator verification.",
  });
});
