import { z } from "zod";

export const meterCorrectionSchema = z.object({
  meter_number: z.string().trim().min(1, "Enter a meter number").max(64),
  correction_reason: z.string().trim().min(1, "Enter a correction reason").max(500),
  expected_updated_at: z.string().datetime({ offset: true }),
});

export function canCorrectBankPayment(row: { status: string; bank: string | null; payment_status?: string | null }) {
  return ["failed", "retry_pending", "rejected"].includes(row.status)
    && (row.bank !== "SIDIAN" || row.payment_status === "0");
}

/* ---------- Statement check before an NCBA retry ---------- */

/** How long a matched statement check allows one retry. */
export const STATEMENT_CHECK_VALID_HOURS = 24;

/** NCBA payments (the default bank) are the ones a statement check applies to. */
export function requiresStatementCheck(row: { bank: string | null }) {
  return (row.bank ?? "NCBA").trim().toUpperCase() === "NCBA";
}

/** The statement check gates administrators only; vendors and landlords retry their own payments freely. */
export function retryNeedsStatementCheck(row: { bank: string | null }, isAdmin: boolean) {
  return isAdmin && requiresStatementCheck(row);
}

export const statementCheckSchema = z.object({
  id: z.string().uuid(),
  statement_reference: z.string().trim().min(1, "Enter the reference shown on the statement").max(64),
  statement_amount: z.number({ message: "Enter the amount shown on the statement" }).positive("Enter the amount shown on the statement")
    .refine((v) => Math.abs(Math.round(v * 100) - v * 100) < 1e-6, "Use at most two decimal places"),
  statement_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter the statement date"),
  no_token_confirmed: z.boolean().default(false),
  notes: z.string().trim().max(500).optional(),
});
export type StatementCheckInput = z.infer<typeof statementCheckSchema>;

export type StatementCheckOutcome = "matched" | "reference_mismatch" | "amount_mismatch" | "supplier_unconfirmed";

export const STATEMENT_CHECK_MESSAGE: Record<StatementCheckOutcome, string> = {
  matched: "Statement matches. This payment can now be retried once.",
  reference_mismatch: "The statement reference does not match this payment. Retry stays blocked.",
  amount_mismatch: "The statement amount does not match this payment. Retry stays blocked.",
  supplier_unconfirmed: "Confirm with the meter supplier that no token was issued before this payment can be retried.",
};

const ref = (v: string | null | undefined) => (v ?? "").trim().toUpperCase();
const cents = (v: number | string | null | undefined) => Math.round(Number(v ?? NaN) * 100);

/**
 * Compare what the administrator read on the statement with the recorded payment.
 * The reference must equal the bank transaction ID or FT reference and the amount must be identical.
 * A payment whose last attempt was unanswered also needs the supplier's confirmation, unless its
 * token is already on record (a retry then reuses that token instead of issuing another).
 */
export function decideStatementCheck(
  payment: { status: string; trans_id: string; ft_ref?: string | null; trans_amount: number | string | null },
  input: Pick<StatementCheckInput, "statement_reference" | "statement_amount" | "no_token_confirmed">,
  existingToken: boolean,
): StatementCheckOutcome {
  const given = ref(input.statement_reference);
  if (!given || (given !== ref(payment.trans_id) && given !== ref(payment.ft_ref))) return "reference_mismatch";
  if (cents(input.statement_amount) !== cents(payment.trans_amount)) return "amount_mismatch";
  if (payment.status === "needs_review" && !input.no_token_confirmed && !existingToken) return "supplier_unconfirmed";
  return "matched";
}

/** A matched check still covers a retry only if it is unused, unexpired and sufficient for the payment's current state. */
export function statementCheckCovers(
  check: { outcome: string; consumed_at: string | null; expires_at: string | null; no_token_confirmed: boolean; existing_token: boolean },
  paymentStatus: string,
  now = Date.now(),
) {
  if (check.outcome !== "matched" || check.consumed_at || !check.expires_at) return false;
  if (new Date(check.expires_at).getTime() <= now) return false;
  return paymentStatus !== "needs_review" || check.no_token_confirmed || check.existing_token;
}
