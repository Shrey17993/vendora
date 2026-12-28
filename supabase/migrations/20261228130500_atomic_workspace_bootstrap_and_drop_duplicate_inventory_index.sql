DROP INDEX IF EXISTS vendora_private.inventory_branch_observed_idx;

CREATE OR REPLACE FUNCTION vendora_private.vendora_create_tenant(
  p_user_id uuid,
  p_name text,
  p_slug text,
  p_first_branch_name text DEFAULT NULL,
  p_first_branch_code text DEFAULT NULL,
  p_timezone text DEFAULT 'Asia/Kolkata'
)
RETURNS jsonb
LANGUAGE plpgsql
SET search_path = pg_catalog, vendora_private
AS $function$
DECLARE
  v_name text := btrim(coalesce(p_name, ''));
  v_slug text := lower(btrim(coalesce(p_slug, '')));
  v_branch_name text := nullif(btrim(coalesce(p_first_branch_name, '')), '');
  v_branch_code text := nullif(upper(btrim(coalesce(p_first_branch_code, ''))), '');
  v_timezone text := coalesce(nullif(btrim(coalesce(p_timezone, '')), ''), 'Asia/Kolkata');
  v_tenant_id uuid;
  v_branch jsonb := NULL;
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'A signed-in owner is required.';
  END IF;
  IF length(v_name) < 2 OR length(v_name) > 160 THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'Retailer name must be between 2 and 160 characters.';
  END IF;
  IF v_slug !~ '^[a-z0-9][a-z0-9-]{1,62}$' THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'Workspace slug must be 2–63 lowercase letters, numbers or hyphens.';
  END IF;
  IF (v_branch_name IS NULL) <> (v_branch_code IS NULL) THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'Provide both the first branch name and branch code, or leave both blank.';
  END IF;
  IF v_branch_name IS NOT NULL AND (length(v_branch_name) < 2 OR length(v_branch_name) > 160) THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'First branch name must be between 2 and 160 characters.';
  END IF;
  IF v_branch_code IS NOT NULL AND (length(v_branch_code) < 2 OR length(v_branch_code) > 64) THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'First branch code must be between 2 and 64 characters.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_timezone_names WHERE name = v_timezone) THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'Choose a valid IANA timezone.';
  END IF;

  INSERT INTO vendora_private.tenants(name, slug)
  VALUES (v_name, v_slug)
  RETURNING id INTO v_tenant_id;

  INSERT INTO vendora_private.memberships(tenant_id, user_id, role)
  VALUES (v_tenant_id, p_user_id, 'owner');

  IF v_branch_name IS NOT NULL THEN
    INSERT INTO vendora_private.branches(tenant_id, name, code, timezone)
    VALUES (v_tenant_id, v_branch_name, v_branch_code, v_timezone)
    RETURNING jsonb_build_object('id', id, 'name', name, 'code', code, 'timezone', timezone)
    INTO v_branch;
  END IF;

  RETURN jsonb_build_object(
    'tenant', (SELECT jsonb_build_object('id', id, 'name', name, 'slug', slug)
               FROM vendora_private.tenants WHERE id = v_tenant_id),
    'branch', v_branch
  );
END;
$function$;

REVOKE ALL ON FUNCTION vendora_private.vendora_create_tenant(uuid,text,text,text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION vendora_private.vendora_create_tenant(uuid,text,text,text,text,text) TO service_role;
