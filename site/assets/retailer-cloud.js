(()=>{"use strict";
const $=id=>document.getElementById(id);
const SUPABASE_URL=document.querySelector('meta[name="vendora-supabase-url"]').content;
const PUBLIC_KEY=document.querySelector('meta[name="vendora-publishable-key"]').content;
const API_URL=document.querySelector('meta[name="vendora-api-url"]').content;
let mode="signin",session=null,workspaces=[],activeTenant=null,snapshot=null,recoveryMode=false,catalogPage=1,rackPage=1,inventoryPage=1;
const TABLE_PAGE_SIZE=25;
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
function renderLaunchReadiness(){
 const host=$("launch-checklist");if(!host)return;host.replaceChildren();
 const data=snapshot||{},branches=data.branches||[],variants=data.variants||[],inventory=data.inventory||[],racks=data.rack_locations||[];
 const workspace=workspaces.find(w=>w.id===activeTenant);
 const complete=racks.filter(r=>[r.floor,r.zone,r.aisle,r.bay,r.rack].every(v=>typeof v==="string"&&v.trim())).length;
 const verified=racks.filter(r=>!!r.verified_at).length;
 const observed=inventory.filter(r=>r.observed_at).length;
 const knownQuantity=inventory.filter(r=>r.quantity!==null&&r.quantity!==undefined&&r.quantity!=="").length;
 const positiveRows=inventory.filter(r=>Number(r.quantity)>0);
 const verifiedKeys=new Set(racks.filter(r=>r.verified_at).map(r=>r.variant_id+"|"+r.branch_id));
 const positiveWithVerifiedPath=positiveRows.filter(r=>verifiedKeys.has(r.variant_id+"|"+r.branch_id)).length;
 const stockObservationsReady=inventory.length>0&&knownQuantity===inventory.length&&observed===inventory.length;
 const allPathsComplete=racks.length>0&&complete===racks.length;
 const allSellableStockMapped=positiveRows.length>0&&positiveWithVerifiedPath===positiveRows.length;
 const checks=[
  ["Retailer workspace",!!workspace,workspace?"Active workspace: "+workspace.name:"Create a retailer workspace first."],
  ["Active branch",branches.some(b=>b.active!==false),branches.length+" branch record(s); "+branches.filter(b=>b.active!==false).length+" active."],
  ["Sellable catalogue",variants.length>0,variants.length+" sellable variant(s) imported."],
  ["Stock observations",stockObservationsReady,inventory.length+" branch inventory record(s); "+knownQuantity+" have a known quantity; "+observed+" have an observation timestamp."],
  ["Complete physical paths",allPathsComplete,complete+" of "+racks.length+" rack record(s) have all five location fields."],
  ["Verified destinations",allSellableStockMapped,positiveWithVerifiedPath+" of "+positiveRows.length+" positive-stock branch variants have verified rack destinations; verification records the mapping at the time checked."],
  ["Public shopper discovery",workspace?.public_discovery_enabled===true,workspace?.public_discovery_enabled?"Enabled for this workspace.":"Off by default; an owner/admin must enable it after review."]
 ];
 checks.forEach(([title,done,detail])=>{
  const card=document.createElement("article");card.className="readiness-item "+(done?"done":"pending");
  const mark=document.createElement("span");mark.className="readiness-mark";mark.textContent=done?"✓":"!";
  const copy=document.createElement("div"),heading=document.createElement("strong"),description=document.createElement("small");
  heading.textContent=title;description.textContent=detail;copy.append(heading,description);card.append(mark,copy);host.append(card);
 });
}
function renderInventoryTable(){
 const data=snapshot||{},inventory=data.inventory||[],variants=data.variants||[],products=data.products||[],branches=data.branches||[];
 const variantMap=new Map(variants.map(v=>[v.id,v])),productMap=new Map(products.map(p=>[p.id,p])),branchMap=new Map(branches.map(b=>[b.id,b]));
 const branchSelect=$("inventory-branch-filter"),oldBranch=branchSelect.value;branchSelect.replaceChildren();
 const all=document.createElement("option");all.value="";all.textContent="All branches";branchSelect.append(all);
 branches.forEach(b=>{const o=document.createElement("option");o.value=b.id;o.textContent=b.name+" · "+b.code;branchSelect.append(o)});
 branchSelect.value=branches.some(b=>b.id===oldBranch)?oldBranch:"";
 const q=$("inventory-filter").value.trim().toLowerCase(),state=$("inventory-state-filter").value,branchId=branchSelect.value;
 const filtered=inventory.filter(r=>{
  const v=variantMap.get(r.variant_id)||{},p=productMap.get(v.product_id)||{},b=branchMap.get(r.branch_id)||{};
  const qty=r.quantity==null||r.quantity===""?"unknown":Number(r.quantity)===0?"zero":Number(r.quantity)>0?"positive":"unknown";
  const hay=[p.name,p.product_code,v.sku,b.name,b.code,r.source].join(" ").toLowerCase();
  return(!q||hay.includes(q))&&(!branchId||r.branch_id===branchId)&&(!state||qty===state);
 });
 const pages=Math.max(1,Math.ceil(filtered.length/TABLE_PAGE_SIZE));inventoryPage=Math.min(inventoryPage,pages);
 const body=$("inventory-body");body.replaceChildren();
 filtered.slice((inventoryPage-1)*TABLE_PAGE_SIZE,inventoryPage*TABLE_PAGE_SIZE).forEach(r=>{
  const v=variantMap.get(r.variant_id)||{},p=productMap.get(v.product_id)||{},b=branchMap.get(r.branch_id)||{},tr=document.createElement("tr");
  const observed=r.observed_at?new Date(r.observed_at):null;
  const age=observed&&!Number.isNaN(observed.getTime())?observed.toLocaleString()+" · "+Math.max(0,Math.floor((Date.now()-observed.getTime())/3600000))+"h ago":"Timestamp not supplied";
  [p.name||"—",v.sku||"—",b.name||"—",r.quantity==null?"Unknown":String(r.quantity),r.source||"Not supplied",age].forEach(value=>{const td=document.createElement("td");td.textContent=value;tr.append(td)});
  body.append(tr);
 });
 if(!filtered.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=6;td.className="empty";td.textContent=inventory.length?"No inventory observations match these filters.":"No branch inventory records have been imported.";tr.append(td);body.append(tr)}
 $("inventory-page-status").textContent=filtered.length?("Showing "+((inventoryPage-1)*TABLE_PAGE_SIZE+1)+"–"+Math.min(inventoryPage*TABLE_PAGE_SIZE,filtered.length)+" of "+filtered.length+" inventory records"+(data.truncated?" · Snapshot retrieval limit reached":"")):"0 inventory records";
 $("inventory-prev").disabled=inventoryPage<=1;$("inventory-next").disabled=inventoryPage>=pages;
}
function renderCloudTables(){
 const data=snapshot||{},products=data.products||[],variants=data.variants||[],racks=data.rack_locations||[],branches=data.branches||[];
 const productMap=new Map(products.map(p=>[p.id,p])),variantMap=new Map(variants.map(v=>[v.id,v])),branchMap=new Map(branches.map(b=>[b.id,b]));
 const categorySelect=$("catalog-category"),oldCategory=categorySelect.value,categories=[...new Set(variants.map(v=>productMap.get(v.product_id)?.category).filter(Boolean))].sort();
 categorySelect.replaceChildren();const all=document.createElement("option");all.value="";all.textContent="All categories";categorySelect.append(all);
 categories.forEach(value=>{const option=document.createElement("option");option.value=value;option.textContent=value;categorySelect.append(option)});categorySelect.value=categories.includes(oldCategory)?oldCategory:"";
 const query=$("catalog-filter").value.trim().toLowerCase(),category=categorySelect.value;
 const filtered=variants.filter(v=>{const p=productMap.get(v.product_id)||{},hay=[p.name,p.product_code,p.category,v.sku,v.size,v.colour].join(" ").toLowerCase();return(!query||hay.includes(query))&&(!category||p.category===category)});
 const catalogPages=Math.max(1,Math.ceil(filtered.length/TABLE_PAGE_SIZE));catalogPage=Math.min(catalogPage,catalogPages);
 const body=$("catalog-body");body.replaceChildren();
 filtered.slice((catalogPage-1)*TABLE_PAGE_SIZE,catalogPage*TABLE_PAGE_SIZE).forEach(v=>{const p=productMap.get(v.product_id)||{},tr=document.createElement("tr");[p.name||"—",v.sku,p.category||"—",v.size||"—",v.colour||"—","₹"+(Number(v.price_minor||0)/100).toLocaleString("en-IN")].forEach(value=>{const td=document.createElement("td");td.textContent=value;tr.append(td)});body.append(tr)});
 if(!filtered.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=6;td.className="empty";td.textContent=variants.length?"No variants match these filters.":"No cloud variants yet. Import a retailer CSV to populate this workspace.";tr.append(td);body.append(tr)}
 $("catalog-page-status").textContent=filtered.length?("Showing "+((catalogPage-1)*TABLE_PAGE_SIZE+1)+"–"+Math.min(catalogPage*TABLE_PAGE_SIZE,filtered.length)+" of "+filtered.length+" variants"+(data.truncated?" · Workspace retrieval limit reached":"")):"0 variants";
 $("catalog-prev").disabled=catalogPage<=1;$("catalog-next").disabled=catalogPage>=catalogPages;
 const branchSelect=$("rack-branch-filter"),oldBranch=branchSelect.value;branchSelect.replaceChildren();const allBranches=document.createElement("option");allBranches.value="";allBranches.textContent="All branches";branchSelect.append(allBranches);branches.forEach(b=>{const option=document.createElement("option");option.value=b.id;option.textContent=b.name+" · "+b.code;branchSelect.append(option)});branchSelect.value=branches.some(b=>b.id===oldBranch)?oldBranch:"";
 const rackQuery=$("rack-filter").value.trim().toLowerCase(),rackStatus=$("rack-status-filter").value,branchId=branchSelect.value;
 const filteredRacks=racks.filter(r=>{const v=variantMap.get(r.variant_id)||{},p=productMap.get(v.product_id)||{},b=branchMap.get(r.branch_id)||{};const complete=[r.floor,r.zone,r.aisle,r.bay,r.rack].every(x=>typeof x==="string"&&x.trim());const state=r.verified_at?"verified":complete?"needs":"incomplete";const hay=[v.sku,p.name,b.name,b.code,r.floor,r.zone,r.aisle,r.bay,r.rack].join(" ").toLowerCase();return(!rackQuery||hay.includes(rackQuery))&&(!branchId||r.branch_id===branchId)&&(!rackStatus||state===rackStatus)});
 const rackPages=Math.max(1,Math.ceil(filteredRacks.length/TABLE_PAGE_SIZE));rackPage=Math.min(rackPage,rackPages);
 const rackBody=$("rack-body");rackBody.replaceChildren();
 filteredRacks.slice((rackPage-1)*TABLE_PAGE_SIZE,rackPage*TABLE_PAGE_SIZE).forEach(r=>{const tr=document.createElement("tr"),sku=document.createElement("td"),branch=document.createElement("td"),path=document.createElement("td"),validation=document.createElement("td"),action=document.createElement("td");const v=variantMap.get(r.variant_id)||{},b=branchMap.get(r.branch_id)||{},complete=[r.floor,r.zone,r.aisle,r.bay,r.rack].every(x=>typeof x==="string"&&x.trim());sku.textContent=v.sku||"—";branch.textContent=b.name||"—";path.textContent=[r.floor,r.zone,r.aisle,r.bay,r.rack].filter(Boolean).join(" / ")||"No physical path";if(r.verified_at){const d=new Date(r.verified_at);validation.textContent="Verified · "+(Number.isNaN(d.getTime())?"":d.toLocaleDateString());action.textContent="—"}else if(!complete){validation.textContent="Incomplete path";action.textContent="Complete all five location fields first"}else{validation.textContent="Needs verification";if(["owner","admin","manager"].includes(data.role)){const btn=document.createElement("button");btn.type="button";btn.className="btn secondary";btn.textContent="Mark verified";btn.dataset.verifyRack="true";btn.dataset.branchId=r.branch_id;btn.dataset.variantId=r.variant_id;action.append(btn)}else action.textContent="Manager verification required"}tr.append(sku,branch,path,validation,action);rackBody.append(tr)});
 if(!filteredRacks.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=5;td.className="empty";td.textContent=racks.length?"No rack locations match these filters.":"No rack records imported yet.";tr.append(td);rackBody.append(tr)}
 $("rack-page-status").textContent=filteredRacks.length?("Showing "+((rackPage-1)*TABLE_PAGE_SIZE+1)+"–"+Math.min(rackPage*TABLE_PAGE_SIZE,filteredRacks.length)+" of "+filteredRacks.length+" locations"+(data.truncated?" · Workspace retrieval limit reached":"")):"0 locations";
 $("rack-prev").disabled=rackPage<=1;$("rack-next").disabled=rackPage>=rackPages;
}
function renderBranchKioskLinks(){
 const host=$("branch-kiosk-links");if(!host)return;host.replaceChildren();
 const data=snapshot||{},workspace=workspaces.find(w=>w.id===activeTenant),branches=data.branches||[];
 const enabled=workspace?.public_discovery_enabled===true;
 if(!branches.length){const empty=document.createElement("p");empty.className="empty";empty.textContent="Create a branch to generate a branch-specific kiosk link.";host.append(empty);return;}
 branches.forEach(branch=>{
  const card=document.createElement("div");card.className="branch-kiosk-card";
  const info=document.createElement("div"),name=document.createElement("strong"),code=document.createElement("small");
  name.textContent=branch.name;code.textContent="BRANCH "+branch.code;info.append(name,code);
  if(enabled){
   const url=new URL("/kiosk/",location.origin);url.searchParams.set("store",workspace.slug);url.searchParams.set("branch",branch.code);
   const link=document.createElement("a");link.href=url.href;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Open branch kiosk ↗";card.append(info,link);
  }else{
   const disabled=document.createElement("span");disabled.className="disabled";disabled.textContent="Enable public discovery to create link";card.append(info,disabled);
  }
  host.append(card);
 });
}
function renderSnapshot(){
 const data=snapshot||{},count=x=>Array.isArray(x)?x.length:0,products=data.products||[],variants=data.variants||[],events=data.events||[],canVerify=["owner","admin","manager"].includes(data.role);
 $("m-products").textContent=count(products);$("m-variants").textContent=count(variants);$("m-stock").textContent=count(data.inventory);$("m-racks").textContent=count(data.rack_locations);$("m-branches").textContent=count(data.branches);$("m-events").textContent=count(events);
 const eventCount=type=>events.filter(e=>e.event_type===type).length;
 $("m-searches").textContent=eventCount("search");$("m-no-results").textContent=eventCount("no_result");$("m-selections").textContent=eventCount("select");$("m-locates").textContent=eventCount("locate");
 $("public-toggle").setAttribute("aria-pressed",String(!!workspaces.find(w=>w.id===activeTenant)?.public_discovery_enabled));
 renderBranchKioskLinks();
 renderCloudTables();
 renderLaunchReadiness();
 renderInventoryTable();
 const variantMap=new Map(variants.map(v=>[v.id,v]));
 const eventBody=$("events-body");eventBody.replaceChildren();
 events.slice(0,30).forEach(e=>{const tr=document.createElement("tr"),type=document.createElement("td"),time=document.createElement("td"),sku=document.createElement("td");type.textContent=String(e.event_type||"event").replaceAll("_"," ");const date=new Date(e.occurred_at);time.textContent=Number.isNaN(date.getTime())?"—":date.toLocaleString();sku.textContent=variantMap.get(e.variant_id)?.sku||"—";tr.append(type,time,sku);eventBody.append(tr)});
 if(!events.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=3;td.className="empty";td.textContent="No shopper events recorded yet. Enable public discovery and test the shopper journey.";tr.append(td);eventBody.append(tr)}
}
["catalog-filter","catalog-category"].forEach(id=>$(id).addEventListener(id==="catalog-filter"?"input":"change",()=>{catalogPage=1;renderCloudTables()}));
["rack-filter","rack-branch-filter","rack-status-filter"].forEach(id=>$(id).addEventListener(id==="rack-filter"?"input":"change",()=>{rackPage=1;renderCloudTables()}));
$("catalog-prev").onclick=()=>{catalogPage=Math.max(1,catalogPage-1);renderCloudTables()};
$("catalog-next").onclick=()=>{catalogPage+=1;renderCloudTables()};
$("rack-prev").onclick=()=>{rackPage=Math.max(1,rackPage-1);renderCloudTables()};
$("rack-next").onclick=()=>{rackPage+=1;renderCloudTables()};
["inventory-filter","inventory-branch-filter","inventory-state-filter"].forEach(id=>$(id).addEventListener(id==="inventory-filter"?"input":"change",()=>{inventoryPage=1;renderInventoryTable()}));
$("inventory-prev").onclick=()=>{inventoryPage=Math.max(1,inventoryPage-1);renderInventoryTable()};
$("inventory-next").onclick=()=>{inventoryPage+=1;renderInventoryTable()};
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
$("public-toggle").onclick=async()=>{try{const current=$("public-toggle").getAttribute("aria-pressed")==="true";const r=await call("tenant.public_discovery",{tenant_id:activeTenant,enabled:!current});const w=workspaces.find(x=>x.id===activeTenant);if(w)w.public_discovery_enabled=r.public_discovery_enabled;$("public-toggle").setAttribute("aria-pressed",String(r.public_discovery_enabled));status("app-status",r.public_discovery_enabled?"Public discovery enabled. Branch-specific kiosk links are now available below the branch settings.":"Public discovery disabled.");renderBranchKioskLinks();renderLaunchReadiness()}catch(e){status("app-status",e.message)}};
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