CREATE TABLE public.chat_blocks (
  user_id uuid NOT NULL DEFAULT auth.uid(),
  blocked_user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, blocked_user_id),
  CONSTRAINT chat_blocks_not_self CHECK (user_id <> blocked_user_id)
);
CREATE INDEX chat_blocks_blocked_user_idx ON public.chat_blocks (blocked_user_id);
GRANT SELECT, INSERT, DELETE ON public.chat_blocks TO authenticated;
GRANT ALL ON public.chat_blocks TO service_role;
ALTER TABLE public.chat_blocks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "people read their own chat blocks" ON public.chat_blocks FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "people block for themselves" ON public.chat_blocks FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "people remove their own chat blocks" ON public.chat_blocks FOR DELETE TO authenticated USING (user_id = auth.uid());
COMMENT ON TABLE public.chat_blocks IS 'People whose chat messages a user chose to hide from themselves (phone app block list).';