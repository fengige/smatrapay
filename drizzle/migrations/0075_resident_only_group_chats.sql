-- Residents may create resident-only groups with active residents who share a serving vendor.
CREATE OR REPLACE FUNCTION private.chat_residents_share_vendor(p_first uuid, p_second uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'private' AS $$
  SELECT public.chat_role(p_first) = 'resident' AND public.chat_role(p_second) = 'resident' AND EXISTS (
    SELECT 1
    FROM public.user_roles vr
    JOIN public.users v ON v.id = vr.user_id
    WHERE vr.role = 'vendor' AND v.status = 'active'
      AND private.chat_vendor_serves_resident(vr.user_id, p_first)
      AND private.chat_vendor_serves_resident(vr.user_id, p_second)
  )
$$;
REVOKE ALL ON FUNCTION private.chat_residents_share_vendor(uuid, uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.chat_group_member_allowed(p_creator uuid, p_member uuid)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE c text := public.chat_role(p_creator); m text := public.chat_role(p_member);
BEGIN
  IF p_member = p_creator OR m IS NULL THEN RETURN false; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.users WHERE id = p_member AND status = 'active') THEN RETURN false; END IF;
  IF c = 'resident' THEN RETURN m = 'resident' AND private.chat_residents_share_vendor(p_creator, p_member); END IF;
  IF m = 'resident' THEN RETURN false; END IF;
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
  SELECT u.id,
    CASE WHEN v_role = 'resident' THEN coalesce(nullif(trim(u.name),''), 'Resident') ELSE coalesce(u.name, u.email, 'User') END,
    CASE WHEN v_role = 'admin' THEN u.email END,
    public.chat_role(u.id), coalesce(u.profile_image_url, u.profile_image)
  FROM public.users u
  WHERE u.id <> auth.uid() AND u.status = 'active'
    AND (coalesce(u.name,'') ILIKE q OR (v_role <> 'resident' AND coalesce(u.email,'') ILIKE q))
    AND ((v_role = 'resident' AND public.chat_role(u.id) = 'resident')
      OR (v_role <> 'resident' AND public.chat_role(u.id) IN ('vendor','landlord','admin')))
    AND private.chat_group_member_allowed(auth.uid(), u.id)
  ORDER BY 2 LIMIT 50;
END $$;
REVOKE ALL ON FUNCTION public.chat_group_directory(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.chat_group_directory(text) TO authenticated;

-- Administrators adding members to a resident-created group see only eligible residents.
CREATE OR REPLACE FUNCTION public.chat_resident_group_directory(p_conversation uuid, p_search text DEFAULT '')
RETURNS TABLE(id uuid, name text, email text, chat_role text, profile_image text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_creator uuid; q text := '%' || coalesce(trim(p_search),'') || '%';
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') OR NOT private.chat_mfa_ok() THEN RETURN; END IF;
  SELECT c.created_by INTO v_creator FROM public.chat_conversations c
  WHERE c.id = p_conversation AND c.conversation_type = 'group';
  IF v_creator IS NULL OR public.chat_role(v_creator) <> 'resident' THEN RETURN; END IF;
  RETURN QUERY
  SELECT u.id, coalesce(nullif(trim(u.name),''), 'Resident'), NULL, public.chat_role(u.id), coalesce(u.profile_image_url, u.profile_image)
  FROM public.users u
  WHERE u.id <> v_creator AND u.status = 'active' AND public.chat_role(u.id) = 'resident'
    AND coalesce(u.name,'') ILIKE q
    AND private.chat_group_member_allowed(v_creator, u.id)
  ORDER BY 2 LIMIT 50;
END $$;
REVOKE ALL ON FUNCTION public.chat_resident_group_directory(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.chat_resident_group_directory(uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.manage_group_member(p_conversation uuid, p_user uuid, p_action text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE v_name text; v_creator uuid;
BEGIN
  PERFORM public.chat_require_sender();
  SELECT c.created_by INTO v_creator FROM public.chat_conversations c WHERE c.id = p_conversation AND c.conversation_type = 'group';
  IF NOT FOUND THEN RAISE EXCEPTION 'Group not found'; END IF;
  IF p_action = 'leave' THEN IF EXISTS(SELECT 1 FROM public.chat_participants WHERE conversation_id=p_conversation AND user_id=auth.uid() AND role='owner') THEN RAISE EXCEPTION 'The group owner must keep membership'; END IF;
    UPDATE public.chat_participants SET is_active = false WHERE conversation_id = p_conversation AND user_id = auth.uid();
    p_user := auth.uid();
  ELSE
    IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Only administrators can manage members' USING ERRCODE = '42501'; END IF;
    IF p_action = 'add' THEN
      IF public.chat_role(v_creator) = 'resident' THEN
        IF NOT private.chat_group_member_allowed(v_creator, p_user) THEN RAISE EXCEPTION 'Only eligible residents can join this resident-only group' USING ERRCODE = '42501'; END IF;
      ELSIF coalesce(public.chat_role(p_user),'resident') = 'resident' OR NOT EXISTS(SELECT 1 FROM public.users WHERE id=p_user AND status='active') THEN
        RAISE EXCEPTION 'This person cannot use chat';
      END IF;
      INSERT INTO public.chat_participants(conversation_id, user_id) VALUES (p_conversation, p_user)
        ON CONFLICT (conversation_id, user_id) DO UPDATE SET is_active = true, joined_at = now();
    ELSIF p_action = 'remove' THEN
      UPDATE public.chat_participants SET is_active = false WHERE conversation_id = p_conversation AND user_id = p_user;
    ELSIF p_action IN ('moderator','member') THEN
      UPDATE public.chat_participants SET role = p_action WHERE conversation_id = p_conversation AND user_id = p_user AND role <> 'owner';
    ELSE RAISE EXCEPTION 'Unknown action'; END IF;
  END IF;
  SELECT coalesce(name, email, 'A member') INTO v_name FROM public.users WHERE id = p_user;
  INSERT INTO public.chat_messages(conversation_id, sender_id, message_type, message) VALUES (p_conversation, auth.uid(), 'system',
    v_name || CASE p_action WHEN 'add' THEN ' was added' WHEN 'remove' THEN ' was removed' WHEN 'leave' THEN ' left the group'
      WHEN 'moderator' THEN ' is now a group admin' ELSE ' is now a member' END);
  INSERT INTO public.chat_audit_logs(actor_id, action, conversation_id, target_user_id) VALUES (auth.uid(), 'member_' || p_action, p_conversation, p_user);
END $function$;
REVOKE ALL ON FUNCTION public.manage_group_member(uuid, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manage_group_member(uuid, uuid, text) TO authenticated;