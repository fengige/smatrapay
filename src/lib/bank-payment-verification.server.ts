import {
  STATEMENT_CHECK_MESSAGE, STATEMENT_CHECK_VALID_HOURS, decideStatementCheck, statementCheckCovers,
  type StatementCheckInput,
} from "@/lib/bank-payment-retry";

const TABLE = "bank_payment_verifications";
const COLS = "id, outcome, consumed_at, expires_at, no_token_confirmed, existing_token";

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as any;
}

/** True when the one-time token for this bank payment is already on record. */
async function tokenExists(db: any, payment: { bank: string | null; trans_id: string; token_id: string | null }) {
  if (payment.token_id) return true;
  const key = `:credit:${(payment.bank ?? "NCBA").toLowerCase()}:${payment.trans_id}`.replace(/[\\%_]/g, (c) => `\\${c}`);
  const { data } = await db.from("meter_tokens").select("id").like("idempotency_key", `%${key}`).limit(1);
  return !!data?.length;
}

/**
 * Record an administrator's statement check. The caller must already be a verified
 * administrator and `payment` must have been read with their own access.
 */
export async function recordStatementCheck(payment: any, input: StatementCheckInput, actorId: string) {
  const db = await admin();
  const existingToken = await tokenExists(db, payment);
  const outcome = decideStatementCheck(payment, input, existingToken);
  const { data, error } = await db.from(TABLE).insert({
    notification_id: payment.id, bank: payment.bank ?? "NCBA", trans_id: payment.trans_id,
    payment_amount: payment.trans_amount, payment_status: payment.status, payment_meter_number: payment.meter_number ?? null,
    statement_reference: input.statement_reference, statement_amount: input.statement_amount, statement_date: input.statement_date,
    no_token_confirmed: input.no_token_confirmed, existing_token: existingToken, outcome,
    notes: input.notes || null, verified_by: actorId,
    expires_at: outcome === "matched" ? new Date(Date.now() + STATEMENT_CHECK_VALID_HOURS * 3_600_000).toISOString() : null,
  }).select("id, expires_at").single();
  if (error) throw new Error("Could not record the statement check. Nothing was changed.");
  return { outcome, message: STATEMENT_CHECK_MESSAGE[outcome], existing_token: existingToken, expires_at: (data.expires_at as string | null) ?? null };
}

/**
 * Use up the newest valid statement check for a payment. Single use: the update only
 * succeeds while the check is still unused, so two simultaneous retries cannot share one.
 */
export async function claimStatementCheck(notificationId: string, paymentStatus: string, actorId: string): Promise<string | null> {
  const db = await admin();
  const { data } = await db.from(TABLE).select(COLS)
    .eq("notification_id", notificationId).eq("outcome", "matched").is("consumed_at", null)
    .order("created_at", { ascending: false }).limit(20);
  const check = ((data ?? []) as any[]).find((c) => statementCheckCovers(c, paymentStatus));
  if (!check) return null;
  const { data: used } = await db.from(TABLE)
    .update({ consumed_at: new Date().toISOString(), consumed_by: actorId })
    .eq("id", check.id).is("consumed_at", null).select("id").maybeSingle();
  return (used?.id as string | undefined) ?? null;
}

/** Give a check back when the retry never started (the payment had changed or was already running). */
export async function releaseStatementCheck(id: string) {
  const db = await admin();
  await db.from(TABLE).update({ consumed_at: null, consumed_by: null }).eq("id", id);
}
