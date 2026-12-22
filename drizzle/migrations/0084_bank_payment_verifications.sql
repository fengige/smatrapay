CREATE TABLE public.bank_payment_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id uuid NOT NULL REFERENCES public.bank_notifications(id),
  bank text NOT NULL,
  trans_id text NOT NULL,
  payment_amount numeric NOT NULL,
  payment_status text NOT NULL,
  payment_meter_number text,
  statement_reference text NOT NULL,
  statement_amount numeric NOT NULL,
  statement_date date NOT NULL,
  no_token_confirmed boolean NOT NULL DEFAULT false,
  existing_token boolean NOT NULL DEFAULT false,
  outcome text NOT NULL CHECK (outcome IN ('matched','reference_mismatch','amount_mismatch','supplier_unconfirmed')),
  notes text,
  verified_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  consumed_at timestamptz,
  consumed_by uuid
);
CREATE INDEX bank_payment_verifications_notification_idx ON public.bank_payment_verifications (notification_id, created_at DESC);

GRANT SELECT ON public.bank_payment_verifications TO authenticated;
GRANT ALL ON public.bank_payment_verifications TO service_role;

ALTER TABLE public.bank_payment_verifications ENABLE ROW LEVEL SECURITY;

-- Readable only alongside a payment the caller may already read (bank_notifications RLS applies to the subquery).
CREATE POLICY "Readers of a payment read its statement checks" ON public.bank_payment_verifications
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.bank_notifications b WHERE b.id = bank_payment_verifications.notification_id));