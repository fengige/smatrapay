ALTER POLICY "people read their own chat blocks" ON public.chat_blocks USING (user_id = (select auth.uid()));
ALTER POLICY "people block for themselves" ON public.chat_blocks WITH CHECK (user_id = (select auth.uid()));
ALTER POLICY "people remove their own chat blocks" ON public.chat_blocks USING (user_id = (select auth.uid()));