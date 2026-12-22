import { describe, expect, it } from "vitest";
import { canCorrectBankPayment, meterCorrectionSchema } from "../bank-payment-retry";

describe("bank meter correction", () => {
  it("permits safe failed and queued payments", () => {
    for (const status of ["failed", "retry_pending"]) expect(canCorrectBankPayment({ status, bank: "NCBA" })).toBe(true);
  });
  it("blocks completed, processing and uncertain payments", () => {
    for (const status of ["completed", "processing", "needs_review"]) expect(canCorrectBankPayment({ status, bank: "NCBA" })).toBe(false);
  });
  it("requires confirmed Sidian payment", () => {
    expect(canCorrectBankPayment({ status: "rejected", bank: "SIDIAN", payment_status: "0" })).toBe(true);
    expect(canCorrectBankPayment({ status: "failed", bank: "SIDIAN", payment_status: "1" })).toBe(false);
  });
  it("preserves leading zero meter identifiers", () => {
    expect(meterCorrectionSchema.parse({ meter_number: " 000053 ", correction_reason: "Customer correction", expected_updated_at: "2026-11-05T09:36:00Z" }).meter_number).toBe("000053");
  });
  it("requires meter, reason and a valid concurrency timestamp", () => {
    for (const field of ["meter_number", "correction_reason", "expected_updated_at"]) {
      expect(meterCorrectionSchema.safeParse({ meter_number: "000053", correction_reason: "Customer correction", expected_updated_at: "2026-11-05T09:36:00Z", [field]: "" }).success).toBe(false);
    }
  });
});
import { decideStatementCheck, requiresStatementCheck, retryNeedsStatementCheck, statementCheckCovers, statementCheckSchema } from "../bank-payment-retry";

describe("NCBA statement check before retry", () => {
  const payment = { status: "failed", trans_id: "TX123", ft_ref: "FT900", trans_amount: "500.00" };
  const entry = { statement_reference: "tx123 ", statement_amount: 500, no_token_confirmed: false };

  it("applies to NCBA payments only", () => {
    expect(requiresStatementCheck({ bank: "NCBA" })).toBe(true);
    expect(requiresStatementCheck({ bank: null })).toBe(true);
    expect(requiresStatementCheck({ bank: "SIDIAN" })).toBe(false);
    expect(requiresStatementCheck({ bank: "M-PESA" })).toBe(false);
  });
  it("gates administrators only: vendors and landlords retry NCBA payments freely", () => {
    expect(retryNeedsStatementCheck({ bank: "NCBA" }, true)).toBe(true);
    expect(retryNeedsStatementCheck({ bank: null }, true)).toBe(true);
    expect(retryNeedsStatementCheck({ bank: "NCBA" }, false)).toBe(false);
    expect(retryNeedsStatementCheck({ bank: null }, false)).toBe(false);
    expect(retryNeedsStatementCheck({ bank: "SIDIAN" }, true)).toBe(false);
  });
  it("matches on the transaction ID or FT reference with the exact amount", () => {
    expect(decideStatementCheck(payment, entry, false)).toBe("matched");
    expect(decideStatementCheck(payment, { ...entry, statement_reference: "FT900" }, false)).toBe("matched");
  });
  it("blocks a different reference or amount", () => {
    expect(decideStatementCheck(payment, { ...entry, statement_reference: "TX124" }, false)).toBe("reference_mismatch");
    expect(decideStatementCheck({ ...payment, ft_ref: null }, { ...entry, statement_reference: "" }, false)).toBe("reference_mismatch");
    expect(decideStatementCheck(payment, { ...entry, statement_amount: 500.01 }, false)).toBe("amount_mismatch");
  });
  it("an unanswered attempt also needs the supplier's confirmation, unless its token is already on record", () => {
    const uncertain = { ...payment, status: "needs_review" };
    expect(decideStatementCheck(uncertain, entry, false)).toBe("supplier_unconfirmed");
    expect(decideStatementCheck(uncertain, { ...entry, no_token_confirmed: true }, false)).toBe("matched");
    expect(decideStatementCheck(uncertain, entry, true)).toBe("matched");
  });
  it("a check allows one retry, within its validity, and only if sufficient for the current state", () => {
    const now = Date.parse("2026-12-22T12:00:00Z");
    const check = { outcome: "matched", consumed_at: null, expires_at: "2026-12-23T11:00:00Z", no_token_confirmed: false, existing_token: false };
    expect(statementCheckCovers(check, "failed", now)).toBe(true);
    expect(statementCheckCovers({ ...check, consumed_at: "2026-12-22T11:30:00Z" }, "failed", now)).toBe(false);
    expect(statementCheckCovers({ ...check, expires_at: "2026-12-22T11:59:00Z" }, "failed", now)).toBe(false);
    expect(statementCheckCovers({ ...check, outcome: "amount_mismatch" }, "failed", now)).toBe(false);
    expect(statementCheckCovers(check, "needs_review", now)).toBe(false);
    expect(statementCheckCovers({ ...check, no_token_confirmed: true }, "needs_review", now)).toBe(true);
  });
  it("rejects incomplete statement details", () => {
    const ok = { id: "6f1c1e0e-5b7a-4c53-9d0b-0d6a2f3f9a11", statement_reference: "TX123", statement_amount: 500, statement_date: "2026-12-22" };
    expect(statementCheckSchema.safeParse(ok).success).toBe(true);
    for (const bad of [{ statement_reference: " " }, { statement_amount: 0 }, { statement_amount: 10.123 }, { statement_amount: NaN }, { statement_date: "22/12/2026" }])
      expect(statementCheckSchema.safeParse({ ...ok, ...bad }).success).toBe(false);
  });
});
