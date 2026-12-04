ALTER TABLE public.chat_conversations ADD COLUMN IF NOT EXISTS property_id uuid;
CREATE INDEX IF NOT EXISTS chat_conversations_property_idx ON public.chat_conversations(property_id) WHERE property_id IS NOT NULL;

UPDATE public.chat_conversations c SET property_id = (l.details->>'property_id')::uuid
FROM public.chat_audit_logs l
WHERE l.action = 'property_group_created' AND l.conversation_id = c.id AND c.property_id IS NULL;

CREATE OR REPLACE FUNCTION public.create_property_group_chat(p_property uuid, p_title text, p_description text DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_id uuid; v_count int;
BEGIN
  PERFORM public.chat_require_sender();
  IF public.chat_role(auth.uid()) NOT IN ('admin','vendor','landlord') THEN RAISE EXCEPTION 'Only staff can create property groups' USING ERRCODE = '42501'; END IF;
  IF NOT private.chat_staff_manages_property(auth.uid(), p_property) THEN RAISE EXCEPTION 'You do not manage this property' USING ERRCODE = '42501'; END IF;
  IF char_length(trim(coalesce(p_title,''))) NOT BETWEEN 2 AND 120 THEN RAISE EXCEPTION 'Group name must be 2–120 characters'; END IF;
  SELECT count(*) INTO v_count FROM private.chat_property_resident_ids(p_property) r WHERE r.user_id <> auth.uid();
  IF v_count = 0 THEN RAISE EXCEPTION 'This property has no current residents'; END IF;
  IF v_count > 500 THEN RAISE EXCEPTION 'Property groups are limited to 500 residents'; END IF;
  INSERT INTO public.chat_conversations(conversation_type, title, description, created_by, property_id)
    VALUES ('group', trim(p_title), nullif(trim(coalesce(p_description,'')),''), auth.uid(), p_property) RETURNING id INTO v_id;
  INSERT INTO public.chat_participants(conversation_id, user_id, role) VALUES (v_id, auth.uid(), 'owner');
  INSERT INTO public.chat_participants(conversation_id, user_id)
    SELECT v_id, r.user_id FROM private.chat_property_resident_ids(p_property) r WHERE r.user_id <> auth.uid()
    ON CONFLICT DO NOTHING;
  INSERT INTO public.chat_messages(conversation_id, sender_id, message_type, message) VALUES (v_id, auth.uid(), 'system', 'Property group created');
  INSERT INTO public.chat_audit_logs(actor_id, action, conversation_id, details)
    VALUES (auth.uid(), 'property_group_created', v_id, jsonb_build_object('property_id', p_property, 'residents', v_count));
  RETURN v_id;
END $$;
REVOKE ALL ON FUNCTION public.create_property_group_chat(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_property_group_chat(uuid, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION private.chat_join_property_groups_on_move_in()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_property uuid;
BEGIN
  IF NEW.role <> 'resident' OR NEW.start_date > current_date
     OR (NEW.end_date IS NOT NULL AND NEW.end_date < current_date) THEN RETURN NEW; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.users WHERE id = NEW.user_id AND status = 'active')
     OR public.chat_role(NEW.user_id) <> 'resident' THEN RETURN NEW; END IF;
  SELECT property_id INTO v_property FROM public.units WHERE id = NEW.unit_id;
  IF v_property IS NULL THEN RETURN NEW; END IF;
  INSERT INTO public.chat_participants(conversation_id, user_id)
    SELECT c.id, NEW.user_id FROM public.chat_conversations c
    WHERE c.property_id = v_property AND c.conversation_type = 'group'
    ON CONFLICT (conversation_id, user_id) DO UPDATE SET is_active = true
      WHERE public.chat_participants.is_active = false;
  INSERT INTO public.chat_audit_logs(actor_id, action, conversation_id, details)
    SELECT NEW.user_id, 'property_group_auto_joined', c.id, jsonb_build_object('property_id', v_property, 'unit_assignment_id', NEW.id)
    FROM public.chat_conversations c WHERE c.property_id = v_property AND c.conversation_type = 'group';
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION private.chat_join_property_groups_on_move_in() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS unit_assignments_join_property_groups ON public.unit_assignments;
CREATE TRIGGER unit_assignments_join_property_groups
AFTER INSERT OR UPDATE OF unit_id, user_id, role, start_date, end_date ON public.unit_assignments
FOR EACH ROW EXECUTE FUNCTION private.chat_join_property_groups_on_move_in();