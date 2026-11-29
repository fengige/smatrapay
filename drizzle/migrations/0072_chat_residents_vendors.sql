CREATE OR REPLACE FUNCTION public.chat_role(p_user uuid) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT CASE
    WHEN EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = p_user AND role = 'admin') THEN 'admin'
    WHEN EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = p_user AND role = 'vendor') THEN 'vendor'
    WHEN EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = p_user AND role = 'landlord') THEN 'landlord'
    WHEN EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = p_user AND role = 'resident')
     AND NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = p_user AND role NOT IN ('resident','user')) THEN 'resident'
  END
$$;

CREATE OR REPLACE FUNCTION private.chat_vendor_serves_resident(p_vendor uuid, p_resident uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public','private' AS $$
  SELECT public.chat_role(p_vendor) = 'vendor' AND public.chat_role(p_resident) = 'resident' AND EXISTS (
    SELECT 1 FROM public.users u WHERE u.id = p_resident AND (u.created_by = p_vendor OR EXISTS (
      SELECT 1 FROM public.unit_assignments a
      JOIN public.units un ON un.id = a.unit_id
      JOIN public.properties p ON p.id = un.property_id
      WHERE a.user_id = u.id AND a.role = 'resident' AND a.end_date IS NULL
        AND (un.id IN (SELECT s.unit_id FROM private.vendor_scope_unit_ids(p_vendor) s)
             OR p.created_by = p_vendor OR (p.owner_type = 'vendor' AND p.landlord_id = p_vendor)))))
$$;
REVOKE ALL ON FUNCTION private.chat_vendor_serves_resident(uuid, uuid) FROM PUBLIC, anon, authenticated;

-- Mirrors the server middleware: residents with a verified authenticator need aal2.
CREATE OR REPLACE FUNCTION private.chat_mfa_ok() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public','private' AS $$
  SELECT public.chat_role(auth.uid()) IS DISTINCT FROM 'resident'
    OR coalesce(auth.jwt()->>'aal','') = 'aal2'
    OR NOT EXISTS (SELECT 1 FROM auth.mfa_factors f WHERE f.user_id = auth.uid() AND f.status = 'verified')
$$;
REVOKE ALL ON FUNCTION private.chat_mfa_ok() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.chat_enabled() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT public.chat_role(auth.uid()) IS NOT NULL AND private.chat_mfa_ok()
    AND EXISTS(SELECT 1 FROM public.users WHERE id=auth.uid() AND status='active') $$;

CREATE OR REPLACE FUNCTION public.chat_require_sender() RETURNS text LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_role text:=public.chat_role(auth.uid()); BEGIN
IF auth.uid() IS NULL OR v_role IS NULL OR NOT EXISTS(SELECT 1 FROM public.users WHERE id=auth.uid() AND status='active') THEN RAISE EXCEPTION 'Chat is not available for this account' USING ERRCODE='42501'; END IF;
IF NOT private.chat_mfa_ok() THEN RAISE EXCEPTION 'Verify your authenticator to continue.' USING ERRCODE='42501'; END IF;
IF EXISTS(SELECT 1 FROM public.chat_suspensions WHERE user_id=auth.uid()) THEN RAISE EXCEPTION 'Your messaging access is suspended. Contact the administrator.' USING ERRCODE='42501'; END IF; RETURN v_role; END $$;

CREATE OR REPLACE FUNCTION public.chat_directory(p_search text DEFAULT ''::text)
 RETURNS TABLE(id uuid, name text, email text, chat_role text, profile_image text)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE v_role text := public.chat_role(auth.uid()); q text := '%' || coalesce(trim(p_search),'') || '%';
BEGIN
  IF v_role IS NULL OR NOT private.chat_mfa_ok() THEN RETURN; END IF;
  RETURN QUERY
  SELECT u.id, coalesce(u.name, u.email, 'User'), CASE WHEN v_role = 'admin' THEN u.email END, public.chat_role(u.id), coalesce(u.profile_image_url, u.profile_image)
  FROM public.users u
  WHERE u.id <> auth.uid() AND u.status = 'active'
    AND (coalesce(u.name,'') ILIKE q OR coalesce(u.email,'') ILIKE q)
    AND CASE WHEN v_role = 'admin' THEN public.chat_role(u.id) IN ('vendor','landlord')
             WHEN v_role = 'vendor' THEN public.chat_role(u.id) = 'admin' OR private.chat_vendor_serves_resident(auth.uid(), u.id)
             WHEN v_role = 'resident' THEN private.chat_vendor_serves_resident(u.id, auth.uid())
             ELSE public.chat_role(u.id) = 'admin' END
  ORDER BY 2 LIMIT 50;
END $function$;

CREATE OR REPLACE FUNCTION public.start_private_chat(p_other uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE v_role text := public.chat_require_sender(); v_other text := public.chat_role(p_other); v_key text; v_id uuid;
BEGIN
  IF p_other IS NULL OR p_other = auth.uid() THEN RAISE EXCEPTION 'Choose someone to message'; END IF;
  IF NOT ((v_role = 'admin' AND v_other IN ('vendor','landlord'))
       OR (v_role IN ('vendor','landlord') AND v_other = 'admin')
       OR (v_role = 'vendor' AND v_other = 'resident' AND private.chat_vendor_serves_resident(auth.uid(), p_other))
       OR (v_role = 'resident' AND v_other = 'vendor' AND private.chat_vendor_serves_resident(p_other, auth.uid()))) THEN
    RAISE EXCEPTION 'You cannot message this person' USING ERRCODE = '42501'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.users WHERE id=p_other AND status='active') THEN RAISE EXCEPTION 'This account is not active'; END IF;
  v_key := least(auth.uid()::text, p_other::text) || ':' || greatest(auth.uid()::text, p_other::text);
  PERFORM pg_advisory_xact_lock(hashtextextended(v_key, 722)); SELECT id INTO v_id FROM public.chat_conversations WHERE private_key = v_key;
  IF v_id IS NULL THEN
    INSERT INTO public.chat_conversations(conversation_type, private_key, created_by) VALUES ('private', v_key, auth.uid())
      ON CONFLICT (private_key) DO NOTHING RETURNING id INTO v_id;
    IF v_id IS NULL THEN SELECT id INTO v_id FROM public.chat_conversations WHERE private_key = v_key; END IF;
    INSERT INTO public.chat_participants(conversation_id, user_id) VALUES (v_id, auth.uid()), (v_id, p_other) ON CONFLICT DO NOTHING;
    INSERT INTO public.chat_audit_logs(actor_id, action, conversation_id, target_user_id) VALUES (auth.uid(), 'private_started', v_id, p_other);
  END IF;
  UPDATE public.chat_participants SET is_archived = false WHERE conversation_id = v_id AND user_id = auth.uid();
  RETURN v_id;
END $function$;

-- Residents are never group members.
DO $$ DECLARE body text; BEGIN
  SELECT pg_get_functiondef('public.manage_group_member(uuid,uuid,text)'::regprocedure) INTO body;
  body := replace(body, 'IF public.chat_role(p_user) IS NULL OR', 'IF coalesce(public.chat_role(p_user),''resident'') = ''resident'' OR');
  IF position('coalesce(public.chat_role(p_user),''resident'')' in body) = 0 THEN RAISE EXCEPTION 'manage_group_member patch failed'; END IF;
  EXECUTE body;
END $$;

-- A resident/vendor chat accepts new messages only while the vendor still serves the resident.
DO $$ DECLARE body text; marker text := 'IF NOT public.is_chat_member(p_conversation) THEN RAISE EXCEPTION ''You are not part of this conversation'' USING ERRCODE = ''42501''; END IF;'; BEGIN
  SELECT pg_get_functiondef('public.send_chat_message(uuid,text,uuid,text,text,bigint,text,uuid)'::regprocedure) INTO body;
  IF position(marker in body) = 0 THEN RAISE EXCEPTION 'send_chat_message patch failed'; END IF;
  body := replace(body, marker, marker || '
  IF EXISTS (SELECT 1 FROM public.chat_participants a JOIN public.chat_participants b ON b.conversation_id = a.conversation_id AND b.user_id <> a.user_id
             JOIN public.chat_conversations c ON c.id = a.conversation_id AND c.conversation_type = ''private''
             WHERE a.conversation_id = p_conversation AND a.user_id = auth.uid()
               AND ''resident'' IN (public.chat_role(a.user_id), public.chat_role(b.user_id))
               AND NOT (private.chat_vendor_serves_resident(a.user_id, b.user_id) OR private.chat_vendor_serves_resident(b.user_id, a.user_id))) THEN
    RAISE EXCEPTION ''This conversation is closed because the vendor no longer serves this home'' USING ERRCODE = ''42501''; END IF;');
  EXECUTE body;
END $$;