(() => {
"use strict";
const $=selector=>document.querySelector(selector);
const fields={stores:$("#pp-stores"),category:$("#pp-category"),catalogue:$("#pp-catalogue"),stock:$("#pp-stock"),map:$("#pp-map"),associate:$("#pp-associate"),objective:$("#pp-objective")};
if(!fields.stores||!$("[data-pp-workstreams]"))return;
const catalogueTasks={
ready:{title:"Validate product and variant identity",detail:"Spot-check parent product IDs, unique variant SKUs, size and colour fields, and duplicate combinations in the chosen category.",gap:false},
incomplete:{title:"Normalize exact product variants",detail:"Define a stable parent product ID and variant-level key. Clean size, colour and fit fields before comparing availability.",gap:true},
extract:{title:"Obtain and structure the catalogue",detail:"Request a retailer-approved export, agree the in-scope fields and resolve duplicate or missing product/variant identifiers.",gap:true}};
const stockTasks={
csv:{title:"Validate the branch stock export",detail:"Agree the export owner, column mapping, branch code, quantity meaning, timestamp and refresh cadence. Test one controlled CSV sample.",gap:false},
system:{title:"Confirm the POS/ERP access path",detail:"Identify the system owner and an approved read-only export or API route. Confirm authentication, branch scope and source timestamps before integration.",gap:true},
unknown:{title:"Establish a controlled stock baseline",detail:"Identify the source owner and agree a retailer-approved CSV baseline. Do not infer quantities from shelf presence or staff memory.",gap:true}};
const mapTasks={
detailed:{title:"Physically validate the rack map",detail:"Walk a sample of mapped destinations with the store champion. Confirm floor, zone, aisle, bay and rack labels against the real floor.",gap:false},
aisle:{title:"Extend aisle records to rack detail",detail:"Audit the chosen department and add missing bay and rack references. Verify naming with the people who work on the floor.",gap:true},
none:{title:"Create the physical location hierarchy",detail:"Walk the selected department and agree a floor → zone → aisle → bay → rack structure before giving shoppers directions.",gap:true}};
const associateTasks={
defined:{title:"Test the associate outcome loop",detail:"Agree who owns retrieval checks and capture found, not found, moved and stock-mismatch outcomes with a timestamp and product context.",gap:false},
design:{title:"Design the associate handoff",detail:"Nominate a store champion and define a simple browser workflow for found, not found, moved and stock-mismatch outcomes.",gap:true}};
const objectives={
variant:{title:"Exact-variant resolution",detail:"Measure the share of test briefs that resolve to the intended product and exact size/colour. Record ambiguous matches and no-matches separately."},
stock:{title:"Stock signal freshness",detail:"Measure the share of in-scope branch observations carrying a timestamp inside the retailer-agreed freshness window. Audit quantity mismatches separately."},
retrieval:{title:"Associate retrieval performance",detail:"Measure elapsed time from handoff to outcome, plus found, not found, moved and mismatch rates."},
exceptions:{title:"Exception closure",detail:"Count failures by reason, owner and time to resolution. Separate source-data issues from physical-location issues."}};
const commonMeasures=[
["Rack mapping coverage","Share of in-scope product locations that have been physically checked against the approved floor hierarchy."],
["Journey continuity","Whether the selected product and exact variant remain attached from discovery through branch selection and associate handoff."]];
const values=()=>Object.fromEntries(Object.entries(fields).map(([key,field])=>[key,field.value]));
function node(tag,className,text){const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el;}
function workstream(number,title,detail){const li=node("li"),step=node("span","",String(number).padStart(2,"0")),body=node("div"),heading=node("strong","",title),copy=node("small","",detail);body.append(heading,copy);li.append(step,body);return li;}
function measure(title,detail){const li=node("li"),heading=node("strong","",title),copy=node("span","",detail);li.append(heading,copy);return li;}
let latestBrief="";
function render(){
const v=values(),branchLabels={one:"One representative store",few:"2–3 stores (phase after the first)",network:"4–10 stores (phased rollout)"};
const tasks=[
{title:"Confirm scope and ownership",detail:"Name the pilot store, category owner, data owner and store champion. Keep the first controlled test to one representative branch.",gap:false},
catalogueTasks[v.catalogue],stockTasks[v.stock],mapTasks[v.map],associateTasks[v.associate]];
if(v.stores!=="one")tasks[0].detail+=" For expansion, standardize the first branch's identifiers and mapping rules before onboarding another store.";
const gaps=tasks.filter(task=>task.gap).length,workstreams=$("[data-pp-workstreams]");workstreams.replaceChildren();
tasks.forEach((task,index)=>workstreams.append(workstream(index+1,task.title,task.detail)));
const objective=objectives[v.objective],measures=$("[data-pp-measures]");measures.replaceChildren();measures.append(measure(objective.title,objective.detail));commonMeasures.forEach(item=>measures.append(measure(item[0],item[1])));
$("[data-pp-scope]").textContent=branchLabels[v.stores]+" · "+v.category;
$("[data-pp-gap-count]").textContent=gaps?gaps+" workstreams need setup":"No setup gaps selected";
$("[data-pp-status-title]").textContent=gaps?"Outline drafted · resolve selected setup gaps":"Outline drafted · validate the sample";
$("[data-pp-status-text]").textContent=gaps?"The selected inputs identify "+gaps+" workstream(s) to resolve before a controlled test. Confirm all assumptions with the retailer.":"The selected inputs appear to cover the main workstreams. Physically validate sample records and confirm source access before a controlled test.";
const lines=[
"VENDORA — FIRST-STORE PILOT OUTLINE","",
"SCOPE","Store count: "+branchLabels[v.stores],"Category: "+v.category,"Primary question: "+objective.title,"",
"STARTING CONDITIONS (AS SELECTED)",
"Catalogue: "+({ready:"Structured product and size/colour variants",incomplete:"Catalogue exists; variant fields need cleanup",extract:"Catalogue needs extraction or assembly"}[v.catalogue]),
"Stock source: "+({csv:"Retailer-approved CSV export available",system:"POS/ERP export or API may be available",unknown:"Source or refresh process not yet clear"}[v.stock]),
"Location map: "+({detailed:"Floor, zone, aisle, bay and rack mapped",aisle:"Department/aisle known; rack detail incomplete",none:"Physical rack map not yet created"}[v.map]),
"Associate workflow: "+({defined:"Staff can record found/not-found",design:"Handoff and outcome workflow needs design"}[v.associate]),"",
"RECOMMENDED WORKSTREAMS",...tasks.map((task,index)=>(index+1)+". "+task.title+" — "+task.detail),"",
"MEASUREMENT",objective.title+": "+objective.detail,...commonMeasures.map(item=>item[0]+": "+item[1]),
"Also agree a baseline for time from product selection to associate outcome and report exceptions by reason.","",
"SCOPE GUARDRAILS",
"A stock observation does not verify physical presence. A mapped location does not prove current stock. A location record becomes physically checked only after an on-floor validation. No integration, accuracy, conversion or time-saving outcome is assumed by this plan.","",
"This outline is generated locally from selected planning inputs. It is not saved or sent to VENDORA."];
latestBrief=lines.join("\n");$("[data-pp-brief]").textContent=latestBrief;
}
Object.values(fields).forEach(field=>field.addEventListener("change",render));
$("#pp-form").addEventListener("reset",()=>window.setTimeout(render,0));
$("[data-pp-copy]").addEventListener("click",async()=>{
const status=$("[data-pp-copy-status]");
try{
if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(latestBrief);
else{const temp=node("textarea","",latestBrief);temp.setAttribute("readonly","");temp.style.position="fixed";temp.style.opacity="0";document.body.append(temp);temp.select();const copied=document.execCommand("copy");temp.remove();if(!copied)throw new Error("Clipboard unavailable");}
status.textContent="Pilot outline copied. Your selected answers remain local to this page.";
}catch(error){status.textContent="Clipboard access is unavailable in this browser. Select the pilot brief above and copy it manually.";}
});
render();
})();