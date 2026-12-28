CREATE OR REPLACE FUNCTION vendora_private.vendora_import_catalog(p_tenant_id uuid, p_rows jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'pg_catalog', 'vendora_private'
AS $function$
DECLARE
  item jsonb; sku text; product_code text; product_name text; branch_code text;
  branch_id uuid; product_id uuid; variant_id uuid; price_minor bigint; quantity integer;
  observed timestamptz; source_value text;
  seen_skus text[] := ARRAY[]::text[];
  seen_sku_identities text[] := ARRAY[]::text[];
  seen_row_keys text[] := ARRAY[]::text[];
  sku_idx integer; row_key text; sku_identity text;
  result_rows jsonb := '[]'::jsonb; location_values text[];
BEGIN
  IF p_rows IS NULL OR jsonb_typeof(p_rows) <> 'array' OR jsonb_array_length(p_rows) < 1 OR jsonb_array_length(p_rows) > 500 THEN
    RAISE EXCEPTION 'Send between 1 and 500 catalogue rows per batch.';
  END IF;
  FOR item IN SELECT value FROM jsonb_array_elements(p_rows) LOOP
    sku := left(btrim(coalesce(item->>'sku','')),120);
    product_name := left(btrim(coalesce(item->>'product_name',item->>'name','')),240);
    product_code := left(btrim(coalesce(nullif(item->>'product_code',''),nullif(item->>'product_id',''),nullif(item->>'sku',''))),120);
    IF sku='' OR product_name='' OR product_code='' THEN RAISE EXCEPTION 'Every imported row needs a SKU, product code and product name.'; END IF;
    IF nullif(item->>'price_minor','') IS NOT NULL THEN price_minor := round((item->>'price_minor')::numeric)::bigint;
    ELSE price_minor := round(coalesce(nullif(item->>'price','')::numeric,0)*100)::bigint; END IF;
    IF price_minor<0 THEN RAISE EXCEPTION 'Invalid price for SKU %',sku; END IF;
    IF nullif(item->>'image_url','') IS NOT NULL AND item->>'image_url' !~* '^https://' THEN RAISE EXCEPTION 'Image URL must use HTTPS for SKU %',sku; END IF;
    branch_code := lower(left(btrim(coalesce(nullif(item->>'branch_code',''),nullif(item->>'branch',''))),64));
    row_key := sku || chr(31) || coalesce(branch_code,'');
    IF row_key=ANY(seen_row_keys) THEN RAISE EXCEPTION 'Duplicate SKU and branch in import batch: % / %',sku,coalesce(branch_code,'(no branch)'); END IF;
    seen_row_keys := array_append(seen_row_keys,row_key);
    sku_identity := concat_ws(chr(31),product_code,product_name,
      coalesce(item->>'category',''),coalesce(item->>'description',''),coalesce(item->>'image_url',''),
      coalesce((item->'style_tags')::text,item->>'style_tags',''),
      coalesce((item->'occasion_tags')::text,item->>'occasion_tags',''),
      coalesce(item->>'active','true'),coalesce(item->>'size',''),coalesce(item->>'colour',''),
      coalesce(item->>'fit',''),price_minor::text,upper(coalesce(nullif(item->>'currency',''),'INR')));
    sku_idx := array_position(seen_skus,sku);
    IF sku_idx IS NOT NULL THEN
      IF seen_sku_identities[sku_idx] IS DISTINCT FROM sku_identity THEN
        RAISE EXCEPTION 'SKU % has conflicting product or variant details across branches.',sku;
      END IF;
    ELSE
      seen_skus := array_append(seen_skus,sku);
      seen_sku_identities := array_append(seen_sku_identities,sku_identity);
    END IF;
    branch_id := NULL;
    IF branch_code<>'' THEN
      SELECT id INTO branch_id FROM vendora_private.branches WHERE tenant_id=p_tenant_id AND (lower(code)=branch_code OR lower(name)=branch_code)
      ORDER BY CASE WHEN lower(code)=branch_code THEN 0 ELSE 1 END LIMIT 1;
      IF branch_id IS NULL THEN RAISE EXCEPTION 'Unknown branch code for SKU %: %',sku,branch_code; END IF;
    END IF;
    IF branch_id IS NULL AND ((item ? 'stock_qty' AND coalesce(item->>'stock_qty','')<>'') OR
      coalesce(item->>'floor','')<>'' OR coalesce(item->>'zone','')<>'' OR coalesce(item->>'aisle','')<>'' OR
      coalesce(item->>'bay','')<>'' OR coalesce(item->>'rack','')<>'') THEN
      RAISE EXCEPTION 'A valid branch_code is required for inventory or rack data on SKU %',sku;
    END IF;
    IF branch_id IS NOT NULL AND coalesce(item->>'stock_qty','')<>'' THEN
      IF (item->>'stock_qty') !~ '^\d+$' THEN RAISE EXCEPTION 'Invalid stock quantity for SKU %',sku; END IF;
      quantity := (item->>'stock_qty')::integer;
      IF quantity<0 THEN RAISE EXCEPTION 'Invalid stock quantity for SKU %',sku; END IF;
    END IF;
  END LOOP;
  FOR item IN SELECT value FROM jsonb_array_elements(p_rows) LOOP
    sku := left(btrim(item->>'sku'),120);
    product_name := left(btrim(coalesce(item->>'product_name',item->>'name')),240);
    product_code := left(btrim(coalesce(nullif(item->>'product_code',''),nullif(item->>'product_id',''),item->>'sku')),120);
    branch_code := lower(left(btrim(coalesce(nullif(item->>'branch_code',''),nullif(item->>'branch',''))),64));
    branch_id := NULL;
    IF branch_code<>'' THEN SELECT id INTO branch_id FROM vendora_private.branches WHERE tenant_id=p_tenant_id AND (lower(code)=branch_code OR lower(name)=branch_code) ORDER BY CASE WHEN lower(code)=branch_code THEN 0 ELSE 1 END LIMIT 1; END IF;
    IF nullif(item->>'price_minor','') IS NOT NULL THEN price_minor := round((item->>'price_minor')::numeric)::bigint;
    ELSE price_minor := round(coalesce(nullif(item->>'price','')::numeric,0)*100)::bigint; END IF;
    INSERT INTO vendora_private.products(tenant_id,product_code,name,category,description,image_url,style_tags,occasion_tags,active)
    VALUES(p_tenant_id,product_code,product_name,nullif(left(btrim(coalesce(item->>'category','')),120),''),
      nullif(left(btrim(coalesce(item->>'description','')),1000),''),nullif(left(btrim(coalesce(item->>'image_url','')),1000),''),
      CASE WHEN jsonb_typeof(item->'style_tags')='array' THEN ARRAY(SELECT jsonb_array_elements_text(item->'style_tags')) ELSE string_to_array(coalesce(item->>'style_tags',''),'|') END,
      CASE WHEN jsonb_typeof(item->'occasion_tags')='array' THEN ARRAY(SELECT jsonb_array_elements_text(item->'occasion_tags')) ELSE string_to_array(coalesce(item->>'occasion_tags',''),'|') END,
      coalesce(item->'active'<>'false'::jsonb,true))
    ON CONFLICT ON CONSTRAINT products_tenant_id_product_code_key DO UPDATE SET name=EXCLUDED.name,category=EXCLUDED.category,description=EXCLUDED.description,
      image_url=EXCLUDED.image_url,style_tags=EXCLUDED.style_tags,occasion_tags=EXCLUDED.occasion_tags,active=EXCLUDED.active,updated_at=now()
    RETURNING id INTO product_id;
    INSERT INTO vendora_private.variants(tenant_id,product_id,sku,size,colour,fit,price_minor,currency)
    VALUES(p_tenant_id,product_id,sku,nullif(left(btrim(coalesce(item->>'size','')),40),''),nullif(left(btrim(coalesce(item->>'colour','')),80),''),
      nullif(left(btrim(coalesce(item->>'fit','')),80),''),price_minor,coalesce(nullif(upper(left(btrim(coalesce(item->>'currency','')),3)),''),'INR'))
    ON CONFLICT ON CONSTRAINT variants_tenant_id_sku_key DO UPDATE SET product_id=EXCLUDED.product_id,size=EXCLUDED.size,colour=EXCLUDED.colour,fit=EXCLUDED.fit,
      price_minor=EXCLUDED.price_minor,currency=EXCLUDED.currency,updated_at=now()
    RETURNING id INTO variant_id;
    IF branch_id IS NOT NULL AND coalesce(item->>'stock_qty','')<>'' THEN
      quantity := (item->>'stock_qty')::integer;
      source_value := CASE WHEN item->>'source' IN ('manual','csv','pos','erp','api') THEN item->>'source' ELSE 'csv' END;
      observed := now();
      IF coalesce(item->>'updated_at','')<>'' THEN BEGIN observed := (item->>'updated_at')::timestamptz; EXCEPTION WHEN others THEN observed := now(); END; END IF;
      INSERT INTO vendora_private.inventory(tenant_id,branch_id,variant_id,quantity,source,observed_at,source_reference)
      VALUES(p_tenant_id,branch_id,variant_id,quantity,source_value,observed,nullif(left(btrim(coalesce(item->>'source_reference','')),240),''))
      ON CONFLICT ON CONSTRAINT inventory_tenant_id_branch_id_variant_id_key DO UPDATE SET quantity=EXCLUDED.quantity,source=EXCLUDED.source,
        observed_at=EXCLUDED.observed_at,source_reference=EXCLUDED.source_reference,updated_at=now();
    END IF;
    location_values := ARRAY[nullif(left(btrim(coalesce(item->>'floor','')),80),''),nullif(left(btrim(coalesce(item->>'zone','')),80),''),
      nullif(left(btrim(coalesce(item->>'aisle','')),80),''),nullif(left(btrim(coalesce(item->>'bay','')),80),''),nullif(left(btrim(coalesce(item->>'rack','')),80),'')];
    IF branch_id IS NOT NULL AND (location_values[1] IS NOT NULL OR location_values[2] IS NOT NULL OR location_values[3] IS NOT NULL OR location_values[4] IS NOT NULL OR location_values[5] IS NOT NULL) THEN
      INSERT INTO vendora_private.rack_locations(tenant_id,branch_id,variant_id,floor,zone,aisle,bay,rack)
      VALUES(p_tenant_id,branch_id,variant_id,location_values[1],location_values[2],location_values[3],location_values[4],location_values[5])
      ON CONFLICT ON CONSTRAINT rack_locations_tenant_id_branch_id_variant_id_key DO UPDATE SET
        verified_at=CASE WHEN (vendora_private.rack_locations.floor,vendora_private.rack_locations.zone,vendora_private.rack_locations.aisle,vendora_private.rack_locations.bay,vendora_private.rack_locations.rack)
          IS DISTINCT FROM (EXCLUDED.floor,EXCLUDED.zone,EXCLUDED.aisle,EXCLUDED.bay,EXCLUDED.rack) THEN NULL ELSE vendora_private.rack_locations.verified_at END,
        verified_by=CASE WHEN (vendora_private.rack_locations.floor,vendora_private.rack_locations.zone,vendora_private.rack_locations.aisle,vendora_private.rack_locations.bay,vendora_private.rack_locations.rack)
          IS DISTINCT FROM (EXCLUDED.floor,EXCLUDED.zone,EXCLUDED.aisle,EXCLUDED.bay,EXCLUDED.rack) THEN NULL ELSE vendora_private.rack_locations.verified_by END,
        floor=EXCLUDED.floor,zone=EXCLUDED.zone,aisle=EXCLUDED.aisle,bay=EXCLUDED.bay,rack=EXCLUDED.rack,updated_at=now();
    END IF;
    result_rows := result_rows || jsonb_build_array(jsonb_build_object('sku',sku,'product_id',product_id,'variant_id',variant_id,
      'branch',CASE WHEN branch_id IS NULL THEN NULL ELSE (SELECT name FROM vendora_private.branches WHERE id=branch_id) END));
  END LOOP;
  RETURN jsonb_build_object('imported',jsonb_array_length(p_rows),'rows',result_rows);
END;
$function$
;

REVOKE ALL ON FUNCTION vendora_private.vendora_import_catalog(uuid,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION vendora_private.vendora_import_catalog(uuid,jsonb) TO service_role;
