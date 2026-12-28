(()=>{"use strict";
const $=id=>document.getElementById(id);
const SUPABASE_URL=document.querySelector('meta[name="vendora-supabase-url"]').content;
const PUBLIC_KEY=document.querySelector('meta[name="vendora-publishable-key"]').content;
const API_URL=document.querySelector('meta[name="vendora-api-url"]').content;
let mode="signin",session=null,workspaces=[],activeTenant=null,snapshot=null,recoveryMode=false;
function status(id,msg){$(id).textContent=msg||""}
function authHeaders(token){return {"apikey":PUBLIC_KEY,"Content-Type":"application/json",...(token?{"Authorization":"Bearer "+token}:{})}}
async function authRequest(path,body,token){const r=await fetch(SUPABASE_URL+"/auth/v1/"+path,{method:"POST",headers:authHeaders(token),body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.msg||j.message||j.error_description||j.error||"Authentication failed.");return j}
async function call(action,data={}){if(!session?.access_token)throw new Error("Please sign in again.");const r=await fetch(API_URL,{method:"POST",headers:authHeaders(session.access_token),body:JSON.stringify({action,...data})});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"VENDORA API request failed.");return j}
function saveSession(s){session=s;if(s?.access_token){sessionStorage.setItem("vendora.access",s.access_token);sessionStorage.setItem("vendora.refresh",s.refresh_token||"")}else{sessionStorage.removeItem("vendora.access");sessionStorage.removeItem("vendora.refresh")}}
async function refreshSession(){const refresh=sessionStorage.getItem("vendora.refresh");if(!refresh)return false;try{const s=await authRequest("token?grant_type=refresh_token",{refresh_token:refresh});saveSession(s);return true}catch(e){saveSession(null);return false}}
async function userCheck(){if(!session?.access_token)return false;const r=await fetch(SUPABASE_URL+"/auth/v1/user",{headers:authHeaders(session.access_token)});if(r.ok)return true;return refreshSession()}
function showApp(){ $("auth-card").style.display="none";$("app").style.display="block"}
function showAuth(){ $("auth-card").style.display="block";$("app").style.display="none"}
function setMode(next){mode=next;$("auth-title").textContent=mode==="signin"?"Sign in to VENDORA":"Create your retailer account";$("auth-copy").textContent=mode==="signin"?"Use your retailer account to access your private workspace.":"Create an account using your work email. Email verification may be required before your first sign-in.";$("auth-submit").textContent=mode==="signin"?"Sign in ↗":"Create account";$("auth-mode-label").textContent=mode==="signin"?"New to VENDORA?":"Already registered?";$("auth-mode-toggle").textContent=mode==="signin"?"Create retailer account":"Sign in";$("auth-password").autocomplete=mode==="signin"?"current-password":"new-password";status("auth-status","")}
$("auth-mode-toggle").onclick=()=>setMode(mode==="signin"?"signup":"signin");
$("forgot-password").onclick=async()=>{const email=$("auth-email").value.trim();if(!email){status("auth-status","Enter your work email first.");$("auth-email").focus();return;}try{await authRequest("recover?redirect_to="+encodeURIComponent(location.origin+location.pathname),{email});status("auth-status","If the account exists and email delivery is configured, a password-reset link will arrive shortly.");}catch(e){status("auth-status",e.message)}};
$("auth-form").onsubmit=async e=>{e.preventDefault();const email=$("auth-email").value.trim(),password=$("auth-password").value;const submit=$("auth-submit");submit.disabled=true;try{if(recoveryMode){if(!session?.access_token)throw new Error("Your recovery link has expired. Request a new password reset email.");const r=await fetch(SUPABASE_URL+"/auth/v1/user",{method:"PUT",headers:authHeaders(session.access_token),body:JSON.stringify({password})});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.msg||j.message||j.error_description||"Password update failed.");recoveryMode=false;saveSession(null);session=null;setMode("signin");$("auth-mode-toggle").parentElement.style.display="";$("forgot-password").parentElement.style.display="";status("auth-status","Password updated. Sign in with your new password.");}else if(mode==="signup"){const j=await authRequest("signup?redirect_to="+encodeURIComponent(location.origin+location.pathname),{email,password});if(j.access_token){saveSession(j);await startApp()}else status("auth-status","Account created. Check your inbox for the verification email, then sign in.");}else{const j=await authRequest("token?grant_type=password",{email,password});saveSession(j);await startApp()}}catch(err){status("auth-status",err.message)}finally{submit.disabled=false}};
async function loadWorkspaces(){const r=await call("tenant.list");workspaces=r.workspaces||[];$("workspace-select").replaceChildren();workspaces.forEach(w=>{const o=document.createElement("option");o.value=w.id;o.textContent=w.name+" · "+w.slug+" ("+w.role+")";$("workspace-select").append(o)});if(!workspaces.length){activeTenant=null;snapshot=null;renderSnapshot();status("app-status","Create your first workspace to start adding branches and catalogue records.");return}activeTenant=workspaces[0].id;$("workspace-select").value=activeTenant;await loadSnapshot()}
async function loadSnapshot(){if(!activeTenant)return;status("app-status","Loading retailer data…");const r=await call("workspace.snapshot",{tenant_id:activeTenant});snapshot=r;renderSnapshot();status("app-status",r.truncated?"Cloud workspace loaded with a retrieval cap. Counts and JSON exports are partial; contact support for a larger data export.":"Cloud workspace loaded.")}
function renderSnapshot(){
 const data=snapshot||{},count=x=>Array.isArray(x)?x.length:0,products=data.products||[],variants=data.variants||[],events=data.events||[],canVerify=["owner","admin","manager"].includes(data.role);
 $("m-products").textContent=count(products);$("m-variants").textContent=count(variants);$("m-stock").textContent=count(data.inventory);$("m-racks").textContent=count(data.rack_locations);$("m-branches").textContent=count(data.branches);$("m-events").textContent=count(events);
 const eventCount=type=>events.filter(e=>e.event_type===type).length;
 $("m-searches").textContent=eventCount("search");$("m-no-results").textContent=eventCount("no_result");$("m-selections").textContent=eventCount("select");$("m-locates").textContent=eventCount("locate");
 $("public-toggle").setAttribute("aria-pressed",String(!!workspaces.find(w=>w.id===activeTenant)?.public_discovery_enabled));
 const body=$("catalog-body");body.replaceChildren();const productMap=new Map(products.map(p=>[p.id,p]));
 variants.slice(0,300).forEach(v=>{const p=productMap.get(v.product_id)||{},tr=document.createElement("tr");[p.name||"—",v.sku,p.category||"—",v.size||"—",v.colour||"—","₹"+(Number(v.price_minor||0)/100).toLocaleString("en-IN")].forEach(value=>{const td=document.createElement("td");td.textContent=value;tr.append(td)});body.append(tr)});
 if(!variants.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=6;td.className="empty";td.textContent="No cloud variants yet. Import a retailer CSV to populate this workspace.";tr.append(td);body.append(tr)}
 const variantMap=new Map(variants.map(v=>[v.id,v])),branchMap=new Map((data.branches||[]).map(b=>[b.id,b]));
 const rackBody=$("rack-body");rackBody.replaceChildren();
 (data.rack_locations||[]).slice(0,500).forEach(r=>{const tr=document.createElement("tr"),sku=document.createElement("td"),branch=document.createElement("td"),path=document.createElement("td"),validation=document.createElement("td"),action=document.createElement("td");const completePath=[r.floor,r.zone,r.aisle,r.bay,r.rack].every(value=>typeof value==="string"&&value.trim().length>0);sku.textContent=variantMap.get(r.variant_id)?.sku||"—";branch.textContent=branchMap.get(r.branch_id)?.name||"—";path.textContent=[r.floor,r.zone,r.aisle,r.bay,r.rack].filter(Boolean).join(" / ")||"No physical path";if(r.verified_at){const d=new Date(r.verified_at);validation.textContent="Verified · "+(Number.isNaN(d.getTime())?"":d.toLocaleDateString());action.textContent="—"}else if(!completePath){validation.textContent="Incomplete path";action.textContent="Complete all five location fields first"}else{validation.textContent="Needs verification";if(canVerify){const btn=document.createElement("button");btn.type="button";btn.className="btn secondary";btn.textContent="Mark verified";btn.dataset.verifyRack="true";btn.dataset.branchId=r.branch_id;btn.dataset.variantId=r.variant_id;action.append(btn)}else{action.textContent="Manager verification required"}}tr.append(sku,branch,path,validation,action);rackBody.append(tr)});
 if(!(data.rack_locations||[]).length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=5;td.className="empty";td.textContent="No rack records imported yet.";tr.append(td);rackBody.append(tr)}
 const eventBody=$("events-body");eventBody.replaceChildren();
 events.slice(0,30).forEach(e=>{const tr=document.createElement("tr"),type=document.createElement("td"),time=document.createElement("td"),sku=document.createElement("td");type.textContent=String(e.event_type||"event").replaceAll("_"," ");const date=new Date(e.occurred_at);time.textContent=Number.isNaN(date.getTime())?"—":date.toLocaleString();sku.textContent=variantMap.get(e.variant_id)?.sku||"—";tr.append(type,time,sku);eventBody.append(tr)});
 if(!events.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=3;td.className="empty";td.textContent="No shopper events recorded yet. Enable public discovery and test the shopper journey.";tr.append(td);eventBody.append(tr)}
}
async function startApp(){showApp();await loadWorkspaces()}
$("workspace-form").onsubmit=async e=>{
 e.preventDefault();
 const submit=e.currentTarget.querySelector('button[type="submit"]');
 const name=$("workspace-name").value.trim(),slug=$("workspace-slug").value.trim().toLowerCase();
 const branchName=$("first-branch").value.trim(),branchCode=$("first-branch-code").value.trim().toUpperCase();
 if(Boolean(branchName)!==Boolean(branchCode)){status("app-status","Enter both the first branch name and branch code, or leave both empty.");return}
 submit.disabled=true;
 try{
  const payload={name,slug};
  if(branchName&&branchCode)payload.first_branch={name:branchName,code:branchCode,timezone:$("branch-timezone").value.trim()||"Asia/Kolkata"};
  const r=await call("tenant.create",payload);
  status("app-status","Workspace created: "+r.tenant.name);
  await loadWorkspaces();
 }catch(err){status("app-status",err.message)}
 finally{submit.disabled=false}
};
$("branch-form").onsubmit=async e=>{e.preventDefault();try{const r=await call("branch.upsert",{tenant_id:activeTenant,branch:{name:$("branch-name").value.trim(),code:$("branch-code").value.trim().toUpperCase(),timezone:$("branch-timezone").value.trim()||"Asia/Kolkata"}});status("app-status","Branch saved: "+r.branch.name);await loadWorkspaces()}catch(err){status("app-status",err.message)}};
$("workspace-select").onchange=async()=>{activeTenant=$("workspace-select").value;await loadSnapshot()};
$("refresh").onclick=()=>loadWorkspaces().catch(e=>status("app-status",e.message));
$("rack-body").addEventListener("click",async e=>{const btn=e.target.closest("[data-verify-rack]");if(!btn)return;btn.disabled=true;try{await call("rack.verify",{tenant_id:activeTenant,branch_id:btn.dataset.branchId,variant_id:btn.dataset.variantId});status("app-status","Rack location verified. It can now appear in public shopper discovery.");await loadSnapshot()}catch(err){btn.disabled=false;status("app-status",err.message)}});
$("public-toggle").onclick=async()=>{try{const current=$("public-toggle").getAttribute("aria-pressed")==="true";const r=await call("tenant.public_discovery",{tenant_id:activeTenant,enabled:!current});const w=workspaces.find(x=>x.id===activeTenant);if(w)w.public_discovery_enabled=r.public_discovery_enabled;$("public-toggle").setAttribute("aria-pressed",String(r.public_discovery_enabled));status("app-status",r.public_discovery_enabled?"Public discovery enabled. Use the workspace slug and branch code in the shopper demo.":"Public discovery disabled.")}catch(e){status("app-status",e.message)}};
function parseCSV(text){
 const rows=[];let row=[],cell="",quoted=false;
 text=String(text).replace(/^\\uFEFF/,"");
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){if(c==='"'&&text[i+1]==='"'){cell+='"';i++}else if(c==='"')quoted=false;else cell+=c}
  else if(c==='"'){if(cell.length)throw new Error("Unexpected quote inside an unquoted CSV value.");quoted=true}
  else if(c===","){row.push(cell);cell=""}
  else if(c==="\\n"){row.push(cell);rows.push(row);row=[];cell=""}
  else if(c!=="\\r")cell+=c;
 }
 if(quoted)throw new Error("The CSV contains an unclosed quoted value.");
 if(cell.length||row.length){row.push(cell);rows.push(row)}
 const rawHeaders=rows.shift()||[];
 const aliases={"name":"product_name","product":"product_name","product_id":"product_code","color":"colour","branch":"branch_code"};
 const headers=rawHeaders.map(x=>{const h=x.replace(/^\\uFEFF/,"").trim().toLowerCase().replace(/[\\s-]+/g,"_");return aliases[h]||h});
 if(!headers.length||headers.some(h=>!h))throw new Error("Every CSV column needs a header.");
 const duplicates=headers.filter((h,i)=>headers.indexOf(h)!==i);
 if(duplicates.length)throw new Error("Duplicate CSV column: "+duplicates[0]);
 for(const required of ["sku","product_name"])if(!headers.includes(required))throw new Error("Missing required CSV column: "+required);
 return rows.filter(r=>r.some(x=>String(x||"").trim())).map((r,i)=>{
  if(r.length!==headers.length)throw new Error("CSV row "+(i+2)+" has "+r.length+" values; expected "+headers.length+". Check for missing commas or unmatched quotes.");
  return Object.fromEntries(headers.map((h,j)=>[h,String(r[j]||"").trim()]));
 });
}
$("import-csv").onclick=async()=>{
 const file=$("catalog-file").files?.[0],button=$("import-csv");
 if(!file){status("app-status","Choose a CSV file first.");return}
 if(file.size>10*1024*1024){status("app-status","CSV must be 10 MB or smaller.");return}
 const previous=button.textContent;button.disabled=true;button.textContent="Validating & importing…";
 try{
  const rows=parseCSV(await file.text());
  if(!rows.length)throw new Error("The CSV has no data rows.");
  if(rows.length>500)throw new Error("This import supports up to 500 SKU rows per CSV so the entire file can be validated and committed atomically.");
  const seen=new Set();
  rows.forEach((row,index)=>{
   if(!row.sku||!row.product_name)throw new Error("CSV row "+(index+2)+" needs both SKU and product_name.");
   const rowKey=row.sku+"::"+String(row.branch_code||"").trim().toUpperCase();
   if(seen.has(rowKey))throw new Error("Duplicate SKU and branch combination in this CSV: "+row.sku+" / "+(row.branch_code||"no branch"));
   seen.add(rowKey);
  });
  const requestBytes=new TextEncoder().encode(JSON.stringify({action:"catalog.upsert",tenant_id:activeTenant,rows})).byteLength;
  if(requestBytes>1_400_000)throw new Error("This CSV expands beyond the 1.5 MB cloud request limit. Split it into smaller files or shorten long descriptions.");
  const result=await call("catalog.upsert",{tenant_id:activeTenant,rows});
  status("app-status","Imported "+(result.imported||0)+" catalogue rows across SKU/branch combinations atomically.");
  await loadSnapshot();
 }catch(e){status("app-status","Import stopped: "+e.message)}
 finally{button.disabled=false;button.textContent=previous}
};
$("download-template").onclick=()=>{const fields=["product_code","product_name","category","description","image_url","sku","size","colour","fit","price","currency","style_tags","occasion_tags","branch_code","stock_qty","updated_at","source","floor","zone","aisle","bay","rack"];const blob=new Blob([fields.join(",")+"\r\n"],{type:"text/csv"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="vendora-cloud-catalogue-template.csv";a.click();URL.revokeObjectURL(url)};
$("export-json").onclick=()=>{if(!snapshot)return;const blob=new Blob([JSON.stringify(snapshot,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="vendora-cloud-workspace.json";a.click();URL.revokeObjectURL(url)};
$("signout").onclick=async()=>{try{if(session?.access_token)await fetch(SUPABASE_URL+"/auth/v1/logout",{method:"POST",headers:authHeaders(session.access_token)})}catch(e){}saveSession(null);session=null;showAuth();status("auth-status","Signed out.")};
(async()=>{setMode("signin");const callback=new URLSearchParams(location.hash.replace(/^#/,""));if(callback.get("type")==="recovery")recoveryMode=true;if(callback.get("access_token")){saveSession({access_token:callback.get("access_token"),refresh_token:callback.get("refresh_token")||""});history.replaceState(null,document.title,location.pathname+location.search)}if(!sessionStorage.getItem("vendora.access"))await refreshSession();session={access_token:sessionStorage.getItem("vendora.access"),refresh_token:sessionStorage.getItem("vendora.refresh")};if(await userCheck()){if(recoveryMode){showAuth();$("auth-title").textContent="Choose a new password";$("auth-copy").textContent="Enter a new password for your retailer account.";$("auth-submit").textContent="Update password";$("auth-mode-toggle").parentElement.style.display="none";$("forgot-password").parentElement.style.display="none";}else{try{await startApp()}catch(e){showAuth();status("auth-status",e.message)}}}else if(recoveryMode){recoveryMode=false;showAuth();status("auth-status","This recovery link is invalid or expired. Request a new one.");}})();
})();