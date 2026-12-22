REVOKE ALL ON public.bank_payment_verifications FROM anon, authenticated, PUBLIC;
GRANT SELECT ON public.bank_payment_verifications TO authenticated;