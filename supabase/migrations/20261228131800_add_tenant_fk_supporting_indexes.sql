CREATE INDEX IF NOT EXISTS discovery_events_branch_idx ON vendora_private.discovery_events (branch_id);
CREATE INDEX IF NOT EXISTS discovery_events_product_idx ON vendora_private.discovery_events (tenant_id, product_id);
CREATE INDEX IF NOT EXISTS discovery_events_variant_idx ON vendora_private.discovery_events (tenant_id, variant_id);
CREATE INDEX IF NOT EXISTS discovery_events_user_idx ON vendora_private.discovery_events (user_id);

CREATE INDEX IF NOT EXISTS inventory_variant_idx ON vendora_private.inventory (tenant_id, variant_id);
CREATE INDEX IF NOT EXISTS rack_locations_variant_idx ON vendora_private.rack_locations (tenant_id, variant_id);
CREATE INDEX IF NOT EXISTS rack_locations_verified_by_idx ON vendora_private.rack_locations (verified_by);

CREATE INDEX IF NOT EXISTS shortlists_variant_idx ON vendora_private.shortlists (tenant_id, variant_id);
CREATE INDEX IF NOT EXISTS shortlists_user_idx ON vendora_private.shortlists (user_id);
CREATE INDEX IF NOT EXISTS variants_product_idx ON vendora_private.variants (tenant_id, product_id);
