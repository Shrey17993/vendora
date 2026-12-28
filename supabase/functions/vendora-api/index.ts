import { createClient } from "npm:@supabase/supabase-js@2.121.0";

const URL = Deno.env.get("SUPABASE_URL")!;
const publishableKeys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}");
const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
const PUBLISHABLE = publishableKeys.default || Deno.env.get("SUPABASE_ANON_KEY")!;
const SECRET = secretKeys.default || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(URL, SECRET, { auth: { persistSession: false, autoRefreshToken: false } });
const db = admin.schema("vendora_private");
const ALLOWED = new Set(["https://vendora-retailer-site.onrender.com", "http://localhost:3000", "http://127.0.0.1:5500"]);

function response(body: unknown, status = 200, origin = "") {
  const headers = new Headers({ "content-type": "application/json", "cache-control": "no-store", "vary": "Origin" });
  if (ALLOWED.has(origin)) headers.set("access-control-allow-origin", origin);
  headers.set("access-control-allow-headers", "authorization, apikey, content-type, x-client-info");
  headers.set("access-control-allow-methods", "POST, OPTIONS");
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers });
}
function cleanString(v: unknown, max = 240) { return typeof v === "string" ? v.trim().slice(0, max) : ""; }
function tags(v: unknown) { return Array.isArray(v) ? v.map(x => cleanString(x, 64)).filter(Boolean) : cleanString(v, 500).split("|").map(x => x.trim()).filter(Boolean); }
async function authenticate(req: Request) {
  const header = req.headers.get("authorization") || "";
  const token = header.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return null;
  const client = createClient(URL, PUBLISHABLE, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.auth.getUser(token);
  return error || !data.user ? null : data.user;
}
async function membership(userId: string, tenantId: string) {
  const { data, error } = await db.from("memberships").select("role").eq("tenant_id", tenantId).eq("user_id", userId).maybeSingle();
  if (error) throw error;
  return data;
}
function canWrite(role: string) { return ["owner", "admin", "manager"].includes(role); }
async function fetchPaged(makeQuery: () => any, maxRows = 50000, pageSize = 1000) {
  const rows: any[] = [];
  for (let offset = 0; offset < maxRows; offset += pageSize) {
    const end = Math.min(offset + pageSize - 1, maxRows - 1);
    const { data, error } = await makeQuery().range(offset, end);
    if (error) throw error;
    const page = Array.isArray(data) ? data : [];
    rows.push(...page);
    if (page.length < end - offset + 1) return { data: rows, truncated: false };
  }
  const { data, error } = await makeQuery().range(maxRows, maxRows);
  if (error) throw error;
  return { data: rows, truncated: Array.isArray(data) && data.length > 0 };
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") || "";
  if (req.method === "OPTIONS") return response({ ok: true }, 204, origin);
  if (req.method !== "POST") return response({ error: "POST required." }, 405, origin);
  if (origin && !ALLOWED.has(origin)) return response({ error: "Origin not allowed." }, 403, origin);
  const key = req.headers.get("apikey");
  if (!key || key !== PUBLISHABLE) return response({ error: "A valid VENDORA publishable API key is required." }, 401, origin);
  let rawBody: string;
  try { rawBody = await req.text(); } catch { return response({ error: "Invalid request body." }, 400, origin); }
  if (new TextEncoder().encode(rawBody).byteLength > 1_500_000) return response({ error: "Request is too large. Keep each import under 1.5 MB." }, 413, origin);
  let body: any;
  try { body = JSON.parse(rawBody); } catch { return response({ error: "Invalid JSON body." }, 400, origin); }
  const action = cleanString(body?.action, 64);
  const user = await authenticate(req);

  try {
    if (action === "public.discover") {
      const slug = cleanString(body?.tenant_slug, 63).toLowerCase();
      const branchCode = cleanString(body?.branch_code, 64);
      if (!slug || !branchCode) return response({ error: "Store and branch are required." }, 400, origin);
      const forwarded = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "unknown";
      const clientIp = forwarded.split(",")[0].trim().slice(0, 128);
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(clientIp + "|" + slug + "|" + branchCode + "|" + SECRET));
      const bucketKey = Array.from(new Uint8Array(digest)).map(x => x.toString(16).padStart(2, "0")).join("");
      const { data: allowed, error: limitError } = await admin.rpc("vendora_consume_public_rate_limit", { p_bucket_key: bucketKey, p_limit: 30, p_window_seconds: 60 });
      if (limitError) throw limitError;
      if (!allowed) return response({ error: "Too many discovery requests. Please wait a moment and try again." }, 429, origin);
      const { data: tenant, error: tenantError } = await db.from("tenants").select("id,name,slug,public_discovery_enabled").eq("slug", slug).eq("public_discovery_enabled", true).maybeSingle();
      if (tenantError) throw tenantError;
      if (!tenant) return response({ error: "This store has not enabled public discovery." }, 404, origin);
      const { data: branch, error: branchError } = await db.from("branches").select("id,name,code").eq("tenant_id", tenant.id).eq("code", branchCode).eq("active", true).maybeSingle();
      if (branchError) throw branchError;
      if (!branch) return response({ error: "Branch not found." }, 404, origin);
      const [stockResult, rackResult] = await Promise.all([
        fetchPaged(() => db.from("inventory").select("quantity,source,observed_at,variants(id,sku,size,colour,fit,price_minor,currency,products(id,product_code,name,category,description,image_url,style_tags,occasion_tags))").eq("tenant_id", tenant.id).eq("branch_id", branch.id).gt("quantity", 0).order("id"), 50000),
        fetchPaged(() => db.from("rack_locations").select("variant_id,floor,zone,aisle,bay,rack,verified_at").eq("tenant_id", tenant.id).eq("branch_id", branch.id).order("id"), 50000)
      ]);
      const rackMap = new Map((rackResult.data || []).filter((r: any) => !!r.verified_at).map((r: any) => [r.variant_id, r]));
      const products = (stockResult.data || []).filter((x: any) => x.variants?.products).map((x: any) => ({ ...x.variants.products, ...x.variants, quantity: x.quantity, source: x.source, observed_at: x.observed_at, branch: branch.name, rack: rackMap.get(x.variants.id) || null }));
      return response({ tenant: { name: tenant.name, slug: tenant.slug }, branch, products, truncated: stockResult.truncated || rackResult.truncated }, 200, origin);
    }
    if (action === "public.events.ingest") {
      const slug = cleanString(body?.tenant_slug, 63).toLowerCase();
      const branchCode = cleanString(body?.branch_code, 64);
      const input = Array.isArray(body?.events) ? body.events : [];
      if (!slug || !branchCode || !input.length || input.length > 30) return response({ error: "Store, branch and 1–30 events are required." }, 400, origin);
      const forwarded = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "unknown";
      const clientIp = forwarded.split(",")[0].trim().slice(0, 128);
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(clientIp + "|" + slug + "|" + branchCode + "|events|" + SECRET));
      const bucketKey = Array.from(new Uint8Array(digest)).map(x => x.toString(16).padStart(2, "0")).join("");
      const { data: allowed, error: limitError } = await admin.rpc("vendora_consume_public_rate_limit", { p_bucket_key: bucketKey, p_limit: 60, p_window_seconds: 60 });
      if (limitError) throw limitError;
      if (!allowed) return response({ error: "Event limit reached. Please retry shortly." }, 429, origin);
      const { data: tenant, error: tenantError } = await db.from("tenants").select("id").eq("slug", slug).eq("public_discovery_enabled", true).maybeSingle();
      if (tenantError) throw tenantError;
      if (!tenant) return response({ error: "Public discovery is not enabled for this workspace." }, 404, origin);
      const { data: branch, error: branchError } = await db.from("branches").select("id").eq("tenant_id", tenant.id).eq("code", branchCode).eq("active", true).maybeSingle();
      if (branchError) throw branchError;
      if (!branch) return response({ error: "Branch not found." }, 404, origin);
      const eventMap: Record<string,string> = { discovery_search:"search", product_selected:"select", compare_selection:"compare", shortlist_saved:"shortlist_add", shortlist_removed:"shortlist_remove", locate_handoff:"locate", no_match:"no_result", style_together_opened:"result_view" };
      const skus = [...new Set(input.map((e: any) => cleanString(e?.detail?.sku, 120)).filter(Boolean))];
      const { data: variants, error: variantError } = skus.length ? await db.from("variants").select("id,product_id,sku").eq("tenant_id", tenant.id).in("sku", skus) : { data: [], error: null };
      if (variantError) throw variantError;
      const variantMap = new Map((variants || []).map((v: any) => [v.sku, v]));
      const sessionCandidate = cleanString(body?.session_id, 64);
      const sessionId = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionCandidate) ? sessionCandidate : crypto.randomUUID();
      const rows = input.map((event: any) => {
        const type = eventMap[cleanString(event?.type, 64)];
        if (!type) return null;
        const detail = event?.detail || {};
        const variant = variantMap.get(cleanString(detail.sku, 120));
        const properties: Record<string, unknown> = { source: "public_shopper" };
        for (const key of ["category","occasion","size","fit","style","branch"]) { const value = cleanString(detail[key], 120); if (value) properties[key] = value; }
        const budget = Number(detail.budget); if (Number.isFinite(budget) && budget >= 0 && budget <= 10000000) properties.budget = budget;
        if (Array.isArray(detail.result_skus)) properties.result_count = Math.min(detail.result_skus.length, 100);
        if (Array.isArray(detail.selected_skus)) properties.compared_count = Math.min(detail.selected_skus.length, 10);
        return { tenant_id: tenant.id, branch_id: branch.id, session_id: sessionId, event_type: type, product_id: variant?.product_id || null, variant_id: variant?.id || null, properties };
      }).filter(Boolean);
      if (rows.length) { const { error } = await db.from("discovery_events").insert(rows); if (error) throw error; }
      return response({ accepted: rows.length }, 202, origin);
    }
    if (!user) return response({ error: "Sign in is required for retailer workspace actions." }, 401, origin);

    if (action === "tenant.create") {
      const name = cleanString(body?.name, 160);
      const slug = cleanString(body?.slug, 63).toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
      if (name.length < 2 || slug.length < 2) return response({ error: "Provide a business name and a valid workspace slug." }, 400, origin);
      const first = body?.first_branch && typeof body.first_branch === "object" ? body.first_branch : null;
      const { data, error } = await db.rpc("vendora_create_tenant", {
        p_user_id: user.id,
        p_name: name,
        p_slug: slug,
        p_first_branch_name: first ? cleanString(first.name, 160) || null : null,
        p_first_branch_code: first ? cleanString(first.code, 64).toUpperCase() || null : null,
        p_timezone: first ? cleanString(first.timezone, 64) || "Asia/Kolkata" : "Asia/Kolkata"
      });
      if (error) throw error;
      return response(data, 201, origin);
    }

    if (action === "tenant.list") {
      const { data: memberships, error } = await db.from("memberships").select("tenant_id,role").eq("user_id", user.id);
      if (error) throw error;
      const ids = (memberships || []).map((x: any) => x.tenant_id);
      const { data: tenants, error: tenantError } = ids.length ? await db.from("tenants").select("id,name,slug,public_discovery_enabled").in("id", ids) : { data: [], error: null };
      if (tenantError) throw tenantError;
      return response({ workspaces: (tenants || []).map((t: any) => ({ ...t, role: memberships.find((m: any) => m.tenant_id === t.id)?.role })) }, 200, origin);
    }

    const tenantId = cleanString(body?.tenant_id, 64);
    if (!tenantId) return response({ error: "tenant_id is required." }, 400, origin);
    const member = await membership(user.id, tenantId);
    if (!member) return response({ error: "Workspace access denied." }, 403, origin);

    if (action === "workspace.snapshot") {
      const [branches, products, variants, inventory, racks, events] = await Promise.all([
        fetchPaged(() => db.from("branches").select("*").eq("tenant_id", tenantId).order("name").order("id"), 5000),
        fetchPaged(() => db.from("products").select("*").eq("tenant_id", tenantId).order("name").order("id"), 20000),
        fetchPaged(() => db.from("variants").select("*").eq("tenant_id", tenantId).order("id"), 50000),
        fetchPaged(() => db.from("inventory").select("*").eq("tenant_id", tenantId).order("id"), 50000),
        fetchPaged(() => db.from("rack_locations").select("*").eq("tenant_id", tenantId).order("id"), 50000),
        fetchPaged(() => db.from("discovery_events").select("id,event_type,occurred_at,properties,branch_id,product_id,variant_id").eq("tenant_id", tenantId).order("occurred_at", { ascending: false }).order("id", { ascending: false }), 1000)
      ]);
      const truncated = [branches, products, variants, inventory, racks, events].some((result) => result.truncated);
      return response({ tenant_id: tenantId, role: member.role, branches: branches.data, products: products.data, variants: variants.data, inventory: inventory.data, rack_locations: racks.data, events: events.data, truncated }, 200, origin);
    }

    if (action === "branch.upsert") {
      if (!canWrite(member.role)) return response({ error: "Your role cannot edit branches." }, 403, origin);
      const b = body.branch || {};
      const name = cleanString(b.name, 160), code = cleanString(b.code, 64).toUpperCase();
      if (name.length < 2 || code.length < 2) return response({ error: "Branch name and code are required." }, 400, origin);
      const { data, error } = await db.from("branches").upsert({ tenant_id: tenantId, name, code, timezone: cleanString(b.timezone, 64) || "Asia/Kolkata", active: b.active !== false }, { onConflict: "tenant_id,code" }).select("*").single();
      if (error) throw error;
      return response({ branch: data }, 200, origin);
    }

    if (action === "catalog.upsert") {
      if (!canWrite(member.role)) return response({ error: "Your role cannot edit catalogue data." }, 403, origin);
      const rows = Array.isArray(body.rows) ? body.rows : [];
      if (!rows.length || rows.length > 500) return response({ error: "Send between 1 and 500 catalogue rows per batch." }, 400, origin);
      const { data, error } = await db.rpc("vendora_import_catalog", { p_tenant_id: tenantId, p_rows: rows });
      if (error) throw error;
      return response(data, 200, origin);
    }

    if (action === "rack.verify") {
      if (!canWrite(member.role)) return response({ error: "Your role cannot verify rack locations." }, 403, origin);
      const branchId = cleanString(body?.branch_id, 64);
      const variantId = cleanString(body?.variant_id, 64);
      if (!branchId || !variantId) return response({ error: "branch_id and variant_id are required." }, 400, origin);
      const { data: rack, error: rackError } = await db.from("rack_locations").select("id,floor,zone,aisle,bay,rack").eq("tenant_id", tenantId).eq("branch_id", branchId).eq("variant_id", variantId).maybeSingle();
      if (rackError) throw rackError;
      if (!rack) return response({ error: "Rack location record not found." }, 404, origin);
      if (![rack.floor,rack.zone,rack.aisle,rack.bay,rack.rack].every((value) => typeof value === "string" && value.trim().length > 0)) {
        return response({ error: "Complete the floor, zone, aisle, bay and rack path before verifying this location." }, 422, origin);
      }
      const { data, error } = await db.from("rack_locations").update({ verified_at: new Date().toISOString(), verified_by: user.id }).eq("id", rack.id).eq("tenant_id", tenantId).eq("branch_id", branchId).eq("variant_id", variantId).select("id,verified_at,verified_by").single();
      if (error) throw error;
      return response({ verified: true, rack: data }, 200, origin);
    }

    if (action === "events.ingest") {
      const input = Array.isArray(body.events) ? body.events : [];
      if (input.length > 500) return response({ error: "Maximum 500 events per request." }, 400, origin);
      const map: Record<string,string> = { discovery_search:"search", product_selected:"select", compare_selection:"compare", shortlist_saved:"shortlist_add", shortlist_removed:"shortlist_remove", locate_handoff:"locate", no_match:"no_result" };
      const rows = input.map((e: any) => ({ tenant_id: tenantId, user_id: user.id, session_id: crypto.randomUUID(), event_type: map[e.type] || (["search","result_view","select","compare","shortlist_add","shortlist_remove","locate","no_result"].includes(e.type) ? e.type : "search"), properties: { detail: e.detail || {}, client_event_at: e.at || null } }));
      if (rows.length) { const { error } = await db.from("discovery_events").insert(rows); if (error) throw error; }
      return response({ accepted: rows.length }, 200, origin);
    }

    if (action === "tenant.public_discovery") {
      if (!["owner","admin"].includes(member.role)) return response({ error: "Only workspace owners or admins can change public discovery." }, 403, origin);
      const enabled = body.enabled === true;
      const { error } = await db.from("tenants").update({ public_discovery_enabled: enabled }).eq("id", tenantId);
      if (error) throw error;
      return response({ public_discovery_enabled: enabled }, 200, origin);
    }

    if (action === "shortlist.add") {
      const variantId = cleanString(body.variant_id, 64);
      if (!variantId) return response({ error: "variant_id is required." }, 400, origin);
      const { error } = await db.from("shortlists").upsert({ tenant_id: tenantId, user_id: user.id, variant_id: variantId }, { onConflict: "tenant_id,user_id,variant_id" });
      if (error) throw error;
      return response({ saved: true }, 200, origin);
    }
    if (action === "shortlist.remove") {
      const variantId = cleanString(body.variant_id, 64);
      const { error } = await db.from("shortlists").delete().eq("tenant_id", tenantId).eq("user_id", user.id).eq("variant_id", variantId);
      if (error) throw error;
      return response({ removed: true }, 200, origin);
    }

    return response({ error: "Unknown action." }, 400, origin);
  } catch (error) {
    const detail = error as { code?: string; message?: string };
    const code = typeof detail?.code === "string" ? detail.code : "";
    console.error("vendora-api error", { action, code, message: detail?.message || String(error) });
    if (code === "22023" || code === "P0001" || code.startsWith("22") || code.startsWith("23")) {
      return response({ error: "The request could not be processed. Check the supplied values, unique identifiers and linked branch." }, 422, origin);
    }
    if (code === "42501") return response({ error: "This action is not permitted for your account." }, 403, origin);
    return response({ error: "VENDORA could not complete this request. Please retry." }, 500, origin);
  }
});
