CREATE INDEX IF NOT EXISTS mpesa_transactions_account_reference_idx ON public.mpesa_transactions (account_reference);
CREATE INDEX IF NOT EXISTS mpesa_transactions_created_at_idx ON public.mpesa_transactions (created_at);
CREATE INDEX IF NOT EXISTS resident_token_purchases_mpesa_transaction_id_idx ON public.resident_token_purchases (mpesa_transaction_id);

CREATE POLICY "Vendors read own meter mpesa transactions" ON public.mpesa_transactions
  FOR SELECT TO authenticated
  USING (
    public.has_role((SELECT auth.uid()), 'vendor'::public.app_role)
    AND account_reference IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM public.meters m
      WHERE m.meter_number = mpesa_transactions.account_reference
        AND m.vendor_id = (SELECT auth.uid())::text
    )
  );

CREATE VIEW public.bank_payment_records WITH (security_invoker = on) AS
SELECT
  'bank'::text AS source,
  b.id, b.bank, b.trans_id, b.meter_number, b.trans_time, b.trans_amount, b.narrative, b.bill_ref_number,
  b.mobile, b.status, b.error_code, b.error_message, b.sms_status, b.attempts, b.auto_retry_count,
  b.next_retry_at, b.token_id, b.created_at, b.updated_at, b.payer_name, b.business_short_code,
  b.trans_type, b.bank_reference, b.payment_status, b.processed_at
FROM public.bank_notifications b
UNION ALL
SELECT
  'mpesa'::text AS source,
  t.id,
  'M-PESA'::text AS bank,
  COALESCE(t.mpesa_receipt_number, t.transaction_id, t.checkout_request_id, t.merchant_request_id, t.id::text) AS trans_id,
  (SELECT m.meter_number FROM public.meters m WHERE m.meter_number = t.account_reference) AS meter_number,
  to_char(t.transaction_date AT TIME ZONE 'Africa/Nairobi', 'YYYY-MM-DD HH24:MI:SS') AS trans_time,
  t.amount AS trans_amount,
  t.result_desc AS narrative,
  t.account_reference AS bill_ref_number,
  t.phone_number AS mobile,
  t.status,
  CASE WHEN t.status = 'failed' THEN t.result_code END AS error_code,
  CASE WHEN t.status = 'failed' THEN t.result_desc END AS error_message,
  NULL::text AS sms_status,
  0 AS attempts,
  0 AS auto_retry_count,
  NULL::timestamptz AS next_retry_at,
  (SELECT p.token_id FROM public.resident_token_purchases p WHERE p.mpesa_transaction_id = t.id ORDER BY p.created_at DESC LIMIT 1) AS token_id,
  t.created_at, t.updated_at,
  NULLIF(btrim(concat_ws(' ', t.callback_payload->>'FirstName', t.callback_payload->>'MiddleName', t.callback_payload->>'LastName')), '') AS payer_name,
  NULLIF(t.callback_payload->>'BusinessShortCode', '') AS business_short_code,
  CASE t.flow WHEN 'stk' THEN 'STK Push' WHEN 'c2b' THEN 'Pay Bill' ELSE upper(t.flow) END AS trans_type,
  t.mpesa_receipt_number AS bank_reference,
  t.result_code AS payment_status,
  t.transaction_date AS processed_at
FROM public.mpesa_transactions t
WHERE t.flow IN ('stk', 'c2b');

GRANT SELECT ON public.bank_payment_records TO authenticated;
GRANT ALL ON public.bank_payment_records TO service_role;