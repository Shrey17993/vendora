-- VENDORA cloud workflow regression test.
-- Execute with a privileged test connection. The explicit transaction guarantees
-- all synthetic tenant/auth/catalogue/event rows are rolled back on success.
BEGIN;

DO $test$
DECLARE
  v_user uuid := gen_random_uuid();
  v_slug text := 'vendora-workflow-test-' || substr(replace(gen_random_uuid()::text,'-',''),1,10);
  v_failed_slug text := 'vendora-fail-test-' || substr(replace(gen_random_uuid()::text,'-',''),1,10);
  v_tenant_result jsonb;
  v_tenant_id uuid;
  v_variant_id uuid;
  v_session uuid := gen_random_uuid();
  v_result jsonb;
  v_count integer;
  v_rejected boolean := false;
BEGIN
  INSERT INTO auth.users(id,aud,role,email,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
  VALUES(v_user,'authenticated','authenticated',
         'vendora-workflow-'||v_user::text||'@example.invalid','{}'::jsonb,'{}'::jsonb,now(),now());

  v_tenant_result := vendora_private.vendora_create_tenant(
    v_user,'VENDORA Workflow Test',v_slug,'Test Branch One','BR01','Asia/Kolkata'
  );
  v_tenant_id := (v_tenant_result->'tenant'->>'id')::uuid;
  IF NOT EXISTS (SELECT 1 FROM vendora_private.memberships WHERE tenant_id=v_tenant_id AND user_id=v_user AND role='owner') THEN
    RAISE EXCEPTION 'FAIL: owner membership was not created.';
  END IF;
  INSERT INTO vendora_private.branches(tenant_id,name,code)
  VALUES(v_tenant_id,'Test Branch Two','BR02');

  v_result := vendora_private.vendora_import_catalog(v_tenant_id,jsonb_build_array(
    jsonb_build_object(
      'product_code','TEST-PRODUCT-01','product_name','Test Linen Shirt','sku','TEST-SKU-01',
      'category','Shirts','size','M','colour','Blue','fit','Regular','price','1999',
      'branch_code','BR01','stock_qty','4','floor','Ground','zone','A1','aisle','A1','bay','B1','rack','R1'
    ),
    jsonb_build_object(
      'product_code','TEST-PRODUCT-01','product_name','Test Linen Shirt','sku','TEST-SKU-01',
      'category','Shirts','size','M','colour','Blue','fit','Regular','price','1999',
      'branch_code','BR02','stock_qty','3','floor','Ground','zone','A2','aisle','A2','bay','B2','rack','R2'
    )
  ));
  IF (v_result->>'imported')::integer <> 2 THEN RAISE EXCEPTION 'FAIL: expected two SKU/branch rows.'; END IF;
  SELECT count(*) INTO v_count FROM vendora_private.variants WHERE tenant_id=v_tenant_id AND sku='TEST-SKU-01';
  IF v_count<>1 THEN RAISE EXCEPTION 'FAIL: expected one shared variant, got %.',v_count; END IF;
  SELECT id INTO v_variant_id FROM vendora_private.variants WHERE tenant_id=v_tenant_id AND sku='TEST-SKU-01';
  SELECT count(*) INTO v_count FROM vendora_private.inventory WHERE tenant_id=v_tenant_id;
  IF v_count<>2 THEN RAISE EXCEPTION 'FAIL: expected stock at both branches, got %.',v_count; END IF;
  SELECT count(*) INTO v_count FROM vendora_private.rack_locations WHERE tenant_id=v_tenant_id;
  IF v_count<>2 THEN RAISE EXCEPTION 'FAIL: expected rack mappings at both branches, got %.',v_count; END IF;

  UPDATE vendora_private.rack_locations
  SET verified_at=now(),verified_by=v_user
  WHERE tenant_id=v_tenant_id;
  IF (SELECT count(*) FROM vendora_private.rack_locations WHERE tenant_id=v_tenant_id AND verified_at IS NOT NULL)<>2 THEN
    RAISE EXCEPTION 'FAIL: rack verification stamp was not saved.';
  END IF;

  PERFORM vendora_private.vendora_import_catalog(v_tenant_id,jsonb_build_array(
    jsonb_build_object(
      'product_code','TEST-PRODUCT-01','product_name','Test Linen Shirt','sku','TEST-SKU-01',
      'category','Shirts','size','M','colour','Blue','fit','Regular','price','1999',
      'branch_code','BR01','stock_qty','4','floor','Ground','zone','A1','aisle','A1','bay','B1','rack','R9'
    )
  ));
  IF (SELECT verified_at FROM vendora_private.rack_locations WHERE tenant_id=v_tenant_id AND branch_id=(SELECT id FROM vendora_private.branches WHERE tenant_id=v_tenant_id AND code='BR01') AND variant_id=v_variant_id) IS NOT NULL THEN
    RAISE EXCEPTION 'FAIL: changing the physical rack path did not clear prior verification.';
  END IF;
  IF (SELECT count(*) FROM vendora_private.rack_locations WHERE tenant_id=v_tenant_id AND verified_at IS NOT NULL)<>1 THEN
    RAISE EXCEPTION 'FAIL: unchanged branch rack verification was not preserved.';
  END IF;

  SELECT count(*) INTO v_count
  FROM vendora_private.inventory i
  JOIN vendora_private.rack_locations r
    ON r.tenant_id=i.tenant_id AND r.branch_id=i.branch_id AND r.variant_id=i.variant_id
  WHERE i.tenant_id=v_tenant_id AND i.quantity>0 AND r.verified_at IS NOT NULL
    AND coalesce(r.floor,'')<>'' AND coalesce(r.zone,'')<>'' AND coalesce(r.aisle,'')<>''
    AND coalesce(r.bay,'')<>'' AND coalesce(r.rack,'')<>'';
  IF v_count<>1 THEN RAISE EXCEPTION 'FAIL: shopper eligibility must include only positive stock with verified complete rack mapping.'; END IF;

  INSERT INTO vendora_private.discovery_events(tenant_id,branch_id,session_id,event_type,product_id,variant_id,properties)
  SELECT v_tenant_id,b.id,v_session,'search',p.id,v_variant_id,'{"source":"workflow_test"}'::jsonb
  FROM vendora_private.branches b
  JOIN vendora_private.variants v ON v.tenant_id=b.tenant_id AND v.id=v_variant_id
  JOIN vendora_private.products p ON p.tenant_id=v.tenant_id AND p.id=v.product_id
  WHERE b.tenant_id=v_tenant_id AND b.code='BR02';
  INSERT INTO vendora_private.discovery_events(tenant_id,branch_id,session_id,event_type,product_id,variant_id,properties)
  SELECT v_tenant_id,b.id,v_session,'locate',p.id,v_variant_id,'{"source":"workflow_test"}'::jsonb
  FROM vendora_private.branches b
  JOIN vendora_private.variants v ON v.tenant_id=b.tenant_id AND v.id=v_variant_id
  JOIN vendora_private.products p ON p.tenant_id=v.tenant_id AND p.id=v.product_id
  WHERE b.tenant_id=v_tenant_id AND b.code='BR02';
  IF (SELECT count(*) FROM vendora_private.discovery_events WHERE tenant_id=v_tenant_id AND session_id=v_session)<>2 THEN
    RAISE EXCEPTION 'FAIL: search and locate events were not persisted.';
  END IF;

  v_rejected := false;
  BEGIN
    PERFORM vendora_private.vendora_import_catalog(v_tenant_id,jsonb_build_array(
      jsonb_build_object('product_code','DUP-PRODUCT','product_name','Duplicate','sku','DUP-SKU','branch_code','BR01','stock_qty','1'),
      jsonb_build_object('product_code','DUP-PRODUCT','product_name','Duplicate','sku','DUP-SKU','branch_code','BR01','stock_qty','2')
    ));
  EXCEPTION WHEN raise_exception THEN
    v_rejected := position('Duplicate SKU and branch' in SQLERRM)>0;
  END;
  IF NOT v_rejected THEN RAISE EXCEPTION 'FAIL: duplicate SKU/branch rows were not rejected.'; END IF;
  IF EXISTS(SELECT 1 FROM vendora_private.products WHERE tenant_id=v_tenant_id AND product_code='DUP-PRODUCT') THEN
    RAISE EXCEPTION 'FAIL: rejected duplicate batch wrote partial data.';
  END IF;

  v_rejected := false;
  BEGIN
    PERFORM vendora_private.vendora_import_catalog(v_tenant_id,jsonb_build_array(
      jsonb_build_object('product_code','CONFLICT-PRODUCT','product_name','Conflict','sku','CONFLICT-SKU','branch_code','BR01','price','1000','stock_qty','1'),
      jsonb_build_object('product_code','CONFLICT-PRODUCT','product_name','Conflict','sku','CONFLICT-SKU','branch_code','BR02','price','1100','stock_qty','1')
    ));
  EXCEPTION WHEN raise_exception THEN
    v_rejected := position('conflicting product or variant details' in SQLERRM)>0;
  END;
  IF NOT v_rejected THEN RAISE EXCEPTION 'FAIL: inconsistent variant rows across branches were not rejected.'; END IF;

  v_rejected := false;
  BEGIN
    PERFORM vendora_private.vendora_create_tenant(
      gen_random_uuid(),'Invalid Owner Test',v_failed_slug,NULL,NULL,'Asia/Kolkata'
    );
  EXCEPTION WHEN foreign_key_violation THEN
    v_rejected := true;
  END;
  IF NOT v_rejected OR EXISTS(SELECT 1 FROM vendora_private.tenants WHERE slug=v_failed_slug) THEN
    RAISE EXCEPTION 'FAIL: failed workspace creation left partial tenant data.';
  END IF;
END;
$test$;

ROLLBACK;
