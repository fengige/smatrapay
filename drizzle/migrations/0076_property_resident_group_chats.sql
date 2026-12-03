CREATE OR REPLACE FUNCTION private.chat_staff_manages_property(p_user uuid, p_property uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT CASE public.chat_role(p_user)
    WHEN 'admin' THEN EXISTS (SELECT 1 FROM public.properties WHERE id = p_property)
    WHEN 'vendor' THEN EXISTS (SELECT 1 FROM public.properties p WHERE p.id = p_property AND (
        p.created_by = p_user
        OR EXISTS (SELECT 1 FROM public.property_landlords pl WHERE pl.property_id = p.id AND pl.assigned_by = p_user)
        OR EXISTS (SELECT 1 FROM public.units u JOIN public.meters m ON m.unit_id = u.id WHERE u.property_id = p.id AND m.vendor_id = p_user::text)))
    WHEN 'landlord' THEN EXISTS (SELECT 1 FROM public.properties p WHERE p.id = p_property AND (
        p.landlord_id = p_user
        OR EXISTS (SELECT 1 FROM public.property_landlords pl WHERE pl.property_id = p.id AND pl.landlord_id = p_user)))
    ELSE false END
$$;
REVOKE ALL ON FUNCTION private.chat_staff_manages_property(uuid, uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.chat_property_resident_ids(p_property uuid)
RETURNS TABLE(user_id uuid) LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT DISTINCT ua.user_id FROM public.unit_assignments ua
  JOIN public.units u ON u.id = ua.unit_id
  JOIN public.users us ON us.id = ua.user_id AND us.status = 'active'
  WHERE u.property_id = p_property AND ua.role = 'resident'
    AND ua.start_date <= current_date AND (ua.end_date IS NULL OR ua.end_date >= current_date)
    AND public.chat_role(ua.user_id) = 'resident'
$$;
REVOKE ALL ON FUNCTION private.chat_property_resident_ids(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.chat_property_group_options(p_search text DEFAULT '')
RETURNS TABLE(id uuid, name text, residents integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE q text := '%' || coalesce(trim(p_search),'') || '%';
BEGIN
  IF public.chat_role(auth.uid()) NOT IN ('admin','vendor','landlord') OR NOT private.chat_mfa_ok() THEN RETURN; END IF;
  RETURN QUERY
  SELECT p.id, p.name::text, (SELECT count(*)::int FROM private.chat_property_resident_ids(p.id))
  FROM public.properties p
  WHERE p.name ILIKE q AND private.chat_staff_manages_property(auth.uid(), p.id)
  ORDER BY p.name LIMIT 50;
END $$;
REVOKE ALL ON FUNCTION public.chat_property_group_options(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.chat_property_group_options(text) TO authenticated;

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
  INSERT INTO public.chat_conversations(conversation_type, title, description, created_by)
    VALUES ('group', trim(p_title), nullif(trim(coalesce(p_description,'')),''), auth.uid()) RETURNING id INTO v_id;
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