CREATE OR REPLACE FUNCTION private.chat_group_member_allowed(p_creator uuid, p_member uuid)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE c text := public.chat_role(p_creator); m text := public.chat_role(p_member);
BEGIN
  IF p_member = p_creator OR m IS NULL OR m = 'resident' THEN RETURN false; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.users WHERE id = p_member AND status = 'active') THEN RETURN false; END IF;
  IF c = 'resident' THEN RETURN m IN ('vendor','landlord','admin'); END IF;
  IF c = 'admin' THEN RETURN m IN ('vendor','landlord','admin'); END IF;
  IF m = 'admin' THEN RETURN c IN ('vendor','landlord'); END IF;
  IF c = 'vendor' AND m = 'landlord' THEN
    RETURN EXISTS (SELECT 1 FROM public.property_landlords pl JOIN public.properties p ON p.id = pl.property_id
      WHERE pl.landlord_id = p_member AND (p.created_by = p_creator OR pl.assigned_by = p_creator));
  END IF;
  IF c = 'landlord' AND m = 'vendor' THEN
    RETURN EXISTS (SELECT 1 FROM public.property_landlords pl JOIN public.properties p ON p.id = pl.property_id
      WHERE pl.landlord_id = p_creator AND (p.created_by = p_member OR pl.assigned_by = p_member));
  END IF;
  RETURN false;
END $$;
REVOKE ALL ON FUNCTION private.chat_group_member_allowed(uuid, uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.chat_group_directory(p_search text DEFAULT '')
RETURNS TABLE(id uuid, name text, email text, chat_role text, profile_image text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_role text := public.chat_role(auth.uid()); q text := '%' || coalesce(trim(p_search),'') || '%';
BEGIN
  IF v_role IS NULL OR NOT private.chat_mfa_ok() THEN RETURN; END IF;
  RETURN QUERY
  SELECT u.id, coalesce(u.name, u.email, 'User'), CASE WHEN v_role = 'admin' THEN u.email END, public.chat_role(u.id), coalesce(u.profile_image_url, u.profile_image)
  FROM public.users u
  WHERE u.id <> auth.uid() AND u.status = 'active'
    AND (coalesce(u.name,'') ILIKE q OR coalesce(u.email,'') ILIKE q)
    AND public.chat_role(u.id) IN ('vendor','landlord','admin')
    AND private.chat_group_member_allowed(auth.uid(), u.id)
  ORDER BY 2 LIMIT 50;
END $$;
REVOKE ALL ON FUNCTION public.chat_group_directory(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.chat_group_directory(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.create_group_chat(p_title text, p_description text, p_members uuid[])
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE v_id uuid; m uuid; v_added int := 0;
BEGIN
  PERFORM public.chat_require_sender();
  IF char_length(trim(coalesce(p_title,''))) NOT BETWEEN 2 AND 120 THEN RAISE EXCEPTION 'Group name must be 2–120 characters'; END IF;
  IF coalesce(array_length(p_members,1),0) < 1 OR array_length(p_members,1) > 500 THEN RAISE EXCEPTION 'Add between 1 and 500 members'; END IF;
  INSERT INTO public.chat_conversations(conversation_type, title, description, created_by)
    VALUES ('group', trim(p_title), nullif(trim(coalesce(p_description,'')),''), auth.uid()) RETURNING id INTO v_id;
  INSERT INTO public.chat_participants(conversation_id, user_id, role) VALUES (v_id, auth.uid(), 'owner');
  FOREACH m IN ARRAY p_members LOOP
    IF private.chat_group_member_allowed(auth.uid(), m) THEN
      INSERT INTO public.chat_participants(conversation_id, user_id) VALUES (v_id, m) ON CONFLICT DO NOTHING;
      v_added := v_added + 1;
    END IF;
  END LOOP;
  IF v_added = 0 THEN RAISE EXCEPTION 'None of the selected people can join this group' USING ERRCODE = '42501'; END IF;
  INSERT INTO public.chat_messages(conversation_id, sender_id, message_type, message) VALUES (v_id, auth.uid(), 'system', 'Group created');
  INSERT INTO public.chat_audit_logs(actor_id, action, conversation_id, details) VALUES (auth.uid(), 'group_created', v_id, jsonb_build_object('members', p_members));
  RETURN v_id;
END $function$;
REVOKE ALL ON FUNCTION public.create_group_chat(text,text,uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_group_chat(text,text,uuid[]) TO authenticated;