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

const ADMIN_EMAIL = "edwinkezanabwo@gmail.com";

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

  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user) return respond(401, { error: "invalid_or_expired_session" });

  if ((authData.user.email ?? "").toLowerCase() !== ADMIN_EMAIL) {
    return respond(403, { error: "administrator_only" });
  }

  let body: unknown;
  try { body = await request.json(); } catch { return respond(400, { error: "invalid_json" }); }
  if (!isRecord(body)) return respond(400, { error: "invalid_request" });

  const submissionId = typeof body.submission_id === "string" ? body.submission_id.trim() : "";
  const decision = typeof body.decision === "string" ? body.decision.trim().toLowerCase() : "";
  const adminNote = typeof body.admin_note === "string" ? body.admin_note.trim() : null;
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(submissionId) || !["approve", "reject"].includes(decision) ||
      (adminNote !== null && adminNote.length > 500)) {
    return respond(400, { error: "invalid_review_request" });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await adminClient.rpc("review_store_payment_submission", {
    p_submission_id: submissionId,
    p_admin_user_id: authData.user.id,
    p_decision: decision,
    p_admin_note: adminNote,
  });

  if (error) {
    const message = error.message ?? "";
    if (message.includes("payment_submission_not_found")) return respond(404, { error: "payment_submission_not_found" });
    if (message.includes("payment_submission_already_reviewed")) return respond(409, { error: "payment_submission_already_reviewed" });
    if (message.includes("order_not_payable")) return respond(409, { error: "order_not_payable" });
    if (message.includes("provider_transaction_already_used")) return respond(409, { error: "transaction_already_used" });
    console.error("Payment review failed:", message);
    return respond(500, { error: "payment_review_failed" });
  }

  const result = Array.isArray(data) ? data[0] : null;
  if (!result) return respond(500, { error: "payment_review_failed" });

  return respond(200, {
    submission_id: result.submission_id,
    order_reference: result.order_reference,
    status: result.status,
    unlocked: decision === "approve",
  });
});
