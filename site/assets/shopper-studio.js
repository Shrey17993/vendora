(() => {
"use strict";
const byId=id=>document.getElementById(id);
const menu=byId("menuToggle"),nav=byId("navLinks"),header=byId("header");
const menuFocusables=()=>nav?[...nav.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=="hidden"):[];
function closeMenu(open,restoreFocus=false){
 if(nav)nav.classList.toggle("open",open);
 document.body.classList.toggle("menu-open",open);
 if(menu){menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Close navigation":"Open navigation");}
 if(!open&&restoreFocus&&menu)menu.focus({preventScroll:true});
}
if(menu)menu.addEventListener("click",()=>{
 const opening=menu.getAttribute("aria-expanded")!=="true";
 closeMenu(opening);
 if(opening)requestAnimationFrame(()=>menuFocusables()[0]?.focus({preventScroll:true}));
 else menu.focus({preventScroll:true});
});
if(nav){
 nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>closeMenu(false)));
 document.addEventListener("keydown",event=>{
  if(menu?.getAttribute("aria-expanded")!=="true")return;
  if(event.key==="Escape"){event.preventDefault();closeMenu(false,true);return;}
  if(event.key!=="Tab")return;
  const items=menuFocusables();if(!items.length)return;
  const first=items[0],last=items[items.length-1];
  if(!nav.contains(document.activeElement)){event.preventDefault();first.focus();return;}
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 });
}
window.addEventListener("scroll",()=>{if(header)header.classList.toggle("scrolled",window.scrollY>24);},{passive:true});

const panes=[byId("studio-brief"),byId("studio-matches"),byId("studio-trial"),byId("studio-locate")];
const tabs=[...document.querySelectorAll("[data-studio-step]")];
function goStep(n){n=Math.max(0,Math.min(3,n));panes.forEach((p,i)=>{if(p)p.hidden=i!==n;});tabs.forEach((b,i)=>{b.classList.toggle("active",i===n);b.setAttribute("aria-selected",String(i===n));});}
tabs.forEach(b=>b.addEventListener("click",()=>goStep(Number(b.dataset.studioStep))));
document.querySelectorAll("[data-go-step]").forEach(b=>b.addEventListener("click",()=>goStep(Number(b.dataset.goStep))));

const modeButtons=[...document.querySelectorAll("[data-input-mode]")];
const modePanels={text:byId("mode-text"),photo:byId("mode-photo"),voice:byId("mode-voice")};
function setMode(mode){modeButtons.forEach(b=>{const active=b.dataset.inputMode===mode;b.classList.toggle("active",active);b.setAttribute("aria-selected",String(active));});Object.keys(modePanels).forEach(k=>{if(modePanels[k])modePanels[k].hidden=k!==mode;});}
modeButtons.forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.inputMode)));

let size="M",fit="Regular",style="Fusion";
const colours=new Set(["Warm neutrals"]);
function singleChoice(selector,key,callback){document.querySelectorAll(selector).forEach(button=>button.addEventListener("click",()=>{document.querySelectorAll(selector).forEach(b=>{const on=b===button;b.classList.toggle("selected",on);b.setAttribute("aria-pressed",String(on));});callback(button.dataset[key]);}));}
singleChoice("[data-size-choice]","sizeChoice",v=>size=v);
singleChoice("[data-fit-choice]","fitChoice",v=>fit=v);
singleChoice("[data-style-choice]","styleChoice",v=>style=v);
document.querySelectorAll("[data-colour-choice]").forEach(b=>b.addEventListener("click",()=>{const v=b.dataset.colourChoice;if(colours.has(v))colours.delete(v);else colours.add(v);b.classList.toggle("selected",colours.has(v));b.setAttribute("aria-pressed",String(colours.has(v)));}));
const budget=byId("pref-budget"),budgetLabel=byId("budget-value");
function inr(v){return "₹"+Number(v).toLocaleString("en-IN");}
if(budget)budget.addEventListener("input",()=>{if(budgetLabel)budgetLabel.textContent="Up to "+inr(budget.value);});
if(budget)budget.dispatchEvent(new Event("input"));


let photoUrl="";
let extractedPhotoColors=[];
const photo=byId("shopper-photo");
const photoColorCenters=[
 {name:"Blush",rgb:[201,143,145],hex:"#c98f91"},
 {name:"Clay",rgb:[177,112,91],hex:"#b1705b"},
 {name:"Cream",rgb:[232,220,194],hex:"#e8dcc2"},
 {name:"Sand",rgb:[185,156,120],hex:"#b99c78"},
 {name:"Olive",rgb:[120,129,91],hex:"#78815b"},
 {name:"Ink",rgb:[48,59,69],hex:"#303b45"}
];
function extractPalette(src){
 return new Promise(resolve=>{
  const image=new Image();
  image.onload=()=>{
   try{
    const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d",{willReadFrequently:true});
    canvas.width=72;canvas.height=72;ctx.drawImage(image,0,0,72,72);
    const pixels=ctx.getImageData(0,0,72,72).data,counts=new Map();
    for(let i=0;i<pixels.length;i+=16){
     const r=pixels[i],g=pixels[i+1],b=pixels[i+2],a=pixels[i+3];
     if(a<160)continue;
     const nearest=photoColorCenters.map(c=>({name:c.name,d:(r-c.rgb[0])**2+(g-c.rgb[1])**2+(b-c.rgb[2])**2})).sort((x,y)=>x.d-y.d)[0];
     counts.set(nearest.name,(counts.get(nearest.name)||0)+1);
    }
    resolve([...counts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]));
   }catch(error){resolve([]);}
  };
  image.onerror=()=>resolve([]);
  image.src=src;
 });
}
function renderPhotoPalette(){
 const panel=byId("photo-palette"),swatches=byId("photo-swatches");
 if(!panel||!swatches)return;
 swatches.replaceChildren();
 extractedPhotoColors.forEach(name=>{
  const color=photoColorCenters.find(x=>x.name===name);if(!color)return;
  const chip=document.createElement("span");chip.className="photo-palette-chip";
  const dot=document.createElement("i");dot.style.background=color.hex;
  const label=document.createElement("b");label.textContent=name;
  chip.append(dot,label);swatches.append(chip);
 });
 panel.hidden=!extractedPhotoColors.length;
}
if(photo)photo.addEventListener("change",async()=>{
 const file=photo.files&&photo.files[0];if(!file)return;
 if(!file.type.startsWith("image/")){photo.value="";return;}
 if(file.size>12*1024*1024){photo.value="";if(byId("brief-status"))byId("brief-status").textContent="Choose an image under 12 MB.";return;}
 if(photoUrl)URL.revokeObjectURL(photoUrl);
 photoUrl=URL.createObjectURL(file);
 if(byId("photo-preview-image"))byId("photo-preview-image").src=photoUrl;
 if(byId("photo-file-name"))byId("photo-file-name").textContent=file.name;
 if(byId("photo-preview"))byId("photo-preview").hidden=false;
 if(byId("brief-status"))byId("brief-status").textContent="Analysing the image palette locally in this browser…";
 extractedPhotoColors=await extractPalette(photoUrl);
 renderPhotoPalette();
 if(byId("brief-status"))byId("brief-status").textContent=extractedPhotoColors.length?"Reference palette extracted locally: "+extractedPhotoColors.join(", ")+". Add a description for garment details; the photo itself is not uploaded.":"The image preview is ready. Palette extraction was unavailable for this file.";
});
if(byId("remove-photo"))byId("remove-photo").addEventListener("click",()=>{
 if(photoUrl)URL.revokeObjectURL(photoUrl);photoUrl="";extractedPhotoColors=[];
 if(photo)photo.value="";
 if(byId("photo-preview"))byId("photo-preview").hidden=true;
 renderPhotoPalette();
});

let recognition=null;
const voiceButton=byId("start-voice"),voiceStatus=byId("voice-status");
if(voiceButton)voiceButton.addEventListener("click",()=>{
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Speech){if(voiceStatus)voiceStatus.textContent="Voice capture is not supported here. Use Text instead.";return;}
 if(recognition){try{recognition.stop();}catch(e){}recognition=null;}
 recognition=new Speech();recognition.lang=(byId("voice-language")&&byId("voice-language").value)||"en-IN";recognition.interimResults=false;recognition.continuous=false;
 voiceButton.classList.add("is-listening");voiceButton.textContent="Listening…";
 if(voiceStatus)voiceStatus.textContent="Listening. Describe what you have in mind.";
 recognition.onresult=event=>{const words=event.results[0][0].transcript;if(byId("voice-transcript"))byId("voice-transcript").value=words;if(byId("shopper-query"))byId("shopper-query").value=words;if(voiceStatus)voiceStatus.textContent="Voice captured. Edit the words before continuing if needed.";};
 recognition.onerror=event=>{if(voiceStatus)voiceStatus.textContent="Voice capture stopped ("+event.error+"). You can use text instead.";};
 recognition.onend=()=>{voiceButton.classList.remove("is-listening");voiceButton.innerHTML="<span>◉</span> Start speaking";};
 try{recognition.start();}catch(e){if(voiceStatus)voiceStatus.textContent="Microphone could not start. Check browser permissions or use text.";}
});

const records=window.VendoraData?window.VendoraData.getRecords():[];
let cloudEventContext=null;
let cloudDataTruncated=false;
let cloudSessionId="";
try{cloudSessionId=sessionStorage.getItem("vendora.public.session")||"";if(!cloudSessionId){cloudSessionId=crypto.randomUUID();sessionStorage.setItem("vendora.public.session",cloudSessionId)}}catch(e){cloudSessionId="";}
if(window.VendoraData&&typeof window.VendoraData.trackEvent==="function"){
 const localTrackEvent=window.VendoraData.trackEvent.bind(window.VendoraData);
 window.VendoraData.trackEvent=(type,detail)=>{
  const result=localTrackEvent(type,detail);
  if(cloudEventContext){
   const base=document.querySelector('meta[name="vendora-api-url"]')?.content,key=document.querySelector('meta[name="vendora-publishable-key"]')?.content;
   if(base&&key)fetch(base,{method:"POST",headers:{"apikey":key,"Content-Type":"application/json"},body:JSON.stringify({action:"public.events.ingest",tenant_slug:cloudEventContext.tenant_slug,branch_code:cloudEventContext.branch_code,session_id:cloudSessionId,events:[{type,detail:detail||{}}]})}).catch(()=>{});
  }
  return result;
 };
}
function toShopperItem(r){const loc=[r.bay,r.rack].filter(Boolean).join(" / ");const styles=r.style_tags?r.style_tags.split("|").map(x=>x.trim()).filter(Boolean):(r.category==="Co-ord sets"?["Minimal","Fusion"]:r.category==="Ethnic wear"?["Classic","Fusion"]:["Classic","Statement"]);const occasions=r.occasion_tags?r.occasion_tags.split("|").map(x=>x.trim()).filter(Boolean):(r.category==="Ethnic wear"?["Wedding","Sangeet","Festive"]:["Everyday","Travel","Party"]);return {id:r.product_id,sku:r.sku,name:r.product_name,description:r.description||"",image_url:r.image_url||"",colour:r.colour,fit:r.fit||"Fit not supplied",price:Number(r.price)||0,category:r.category,sizes:r.size?[r.size]:[],styles,occasions,department:r.category,floor:r.floor||"Location not supplied",row:r.zone||"Zone not supplied",aisle:r.aisle||"Aisle not supplied",rack:loc||"Rack not mapped",zone:r.zone||"",stock_qty:r.stock_qty,updated_at:r.updated_at,rack_verified_at:r.rack_verified_at||"",branch:r.branch||"Branch not supplied"};}
let items=records.map(toShopperItem);
if(!items.length)items=[{name:"No catalogue records",colour:"—",fit:"—",price:0,category:"—",sizes:[],styles:[],occasions:[],department:"—",floor:"—",row:"—",aisle:"—",rack:"No rack mapping",zone:""}];
let visibleIndices=[0,1,2].filter(i=>i<items.length);
function renderProducts(){const cards=[...document.querySelectorAll("[data-sample-product]")];cards.forEach((card,slot)=>{const idx=visibleIndices[slot],p=items[idx];if(!p){card.hidden=true;return;}card.hidden=false;card.dataset.sampleProduct=String(idx);const select=card.querySelector("[data-select-product]"),compare=card.querySelector("[data-compare-product]");if(select)select.dataset.selectProduct=String(idx);if(compare)compare.dataset.compareProduct=String(idx);const title=card.querySelector("h4"),meta=card.querySelector(".sample-product-copy p"),tag=card.querySelector(".sample-product-art span"),small=card.querySelector(".sample-product-copy small"),status=card.querySelector(".sample-product-copy b"),art=card.querySelector(".sample-product-art");if(art){const oldImage=art.querySelector("img[data-retailer-image]");if(oldImage)oldImage.remove();art.classList.remove("has-retailer-image");if(p.image_url){try{const imageUrl=new URL(p.image_url,window.location.href);if(imageUrl.protocol==="https:"){const image=document.createElement("img");image.dataset.retailerImage="true";image.src=imageUrl.href;image.alt=p.name+" product";image.loading="lazy";image.style.cssText="width:100%;height:100%;object-fit:cover;position:absolute;inset:0";art.prepend(image);art.classList.add("has-retailer-image");}}catch(e){}}}if(title)title.textContent=p.name;if(meta)meta.textContent=p.colour+" · "+(p.sizes[0]||"Size not supplied")+" · "+p.fit+" · "+inr(p.price);if(tag)tag.textContent=(slot===0?"01 / CLOSEST MATCH":slot===1?"02 / ALTERNATIVE":"03 / ANOTHER OPTION");if(small)small.textContent=(p.category||"PRODUCT")+" / "+(p.sku||"NO SKU");if(status){const fresh=p.updated_at&&Date.now()-Date.parse(p.updated_at)<=86400000;status.textContent=Number(p.stock_qty)>0?"Reported stock: "+p.stock_qty+(fresh?" · Fresh feed":" · Stale feed — verify"):Number(p.stock_qty)===0?"Reported out of stock":"Stock unknown";}});}
const branchField=document.createElement("label");branchField.className="preference-field";branchField.innerHTML="<span>Store branch</span>";
const branchSelect=document.createElement("select");branchSelect.id="pref-branch";branchField.append(branchSelect);
const categoryField=byId("pref-category")?.closest("label");if(categoryField&&categoryField.parentElement)categoryField.parentElement.append(branchField);
function refreshBranches(){const current=branchSelect.value;const branches=[...new Set(items.map(p=>p.branch).filter(Boolean))];branchSelect.replaceChildren();const all=document.createElement("option");all.value="";all.textContent="Any available branch";branchSelect.append(all);branches.forEach(name=>{const o=document.createElement("option");o.value=name;o.textContent=name;branchSelect.append(o);});branchSelect.value=branches.includes(current)?current:"";}
refreshBranches();
let selected=0;
let activeSearchAt=null;
const compared=new Set();
function renderSelected(){
 const p=items[selected];
 document.querySelectorAll("[data-sample-product]").forEach(c=>c.classList.toggle("selected-product",Number(c.dataset.sampleProduct)===selected));
 document.querySelectorAll("[data-select-product]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.selectProduct)===selected)));
 if(!p){if(byId("trial-selected-name"))byId("trial-selected-name").textContent="No matching variant";if(byId("trial-selected-meta"))byId("trial-selected-meta").textContent="Try another size or branch.";if(byId("location-product-name"))byId("location-product-name").textContent="No matching variant";if(byId("location-rack"))byId("location-rack").textContent="Not available";if(byId("location-stock"))byId("location-stock").textContent="No eligible stock record";document.querySelectorAll(".store-map-zone").forEach(z=>z.classList.remove("highlight"));return;}
 if(byId("trial-selected-name"))byId("trial-selected-name").textContent=p.name;
 const trialImage=byId("trial-product-image"),trialSilhouette=document.querySelector(".trial-silhouette");
 if(trialImage){let safeImage="";try{const u=new URL(p.image_url,window.location.href);if(u.protocol==="https:")safeImage=u.href}catch(e){}if(safeImage){trialImage.src=safeImage;trialImage.hidden=false;if(trialSilhouette)trialSilhouette.hidden=true}else{trialImage.removeAttribute("src");trialImage.hidden=true;if(trialSilhouette)trialSilhouette.hidden=false}}
 if(byId("trial-selected-meta"))byId("trial-selected-meta").textContent=p.sku+" · "+p.colour+" · Size "+size+" · "+p.fit;
 if(byId("location-product-name"))byId("location-product-name").textContent=p.name;
 if(byId("location-variant"))byId("location-variant").textContent=p.sku+" · "+p.colour+" · Size "+size+" · "+p.branch;
 if(byId("location-rack"))byId("location-rack").textContent=p.rack;
 if(byId("location-stock")){const fresh=p.updated_at&&Date.now()-Date.parse(p.updated_at)<=86400000;const stockState=Number(p.stock_qty)>0?"Reported "+p.stock_qty+" · "+(fresh?"Fresh feed":"Stale — verify"):Number(p.stock_qty)===0?"Reported out of stock":"Stock unknown";const verified=p.rack_verified_at?" · Rack verified "+new Date(p.rack_verified_at).toLocaleDateString():"";byId("location-stock").textContent=stockState+verified;}
 if(byId("location-floor"))byId("location-floor").textContent=p.floor;
 if(byId("location-department"))byId("location-department").textContent=p.department+" · "+p.branch;
 if(byId("location-row"))byId("location-row").textContent=p.row;
 if(byId("location-aisle"))byId("location-aisle").textContent=p.aisle;
 document.querySelectorAll(".store-map-zone[data-dynamic-zone]").forEach(z=>z.remove());const zones=[...document.querySelectorAll(".store-map-zone")];if(p.zone&&!zones.some(z=>z.dataset.zone===p.zone)){const grid=document.querySelector(".store-map-grid");if(grid){const node=document.createElement("div");node.className="store-map-zone";node.dataset.zone=p.zone;node.dataset.dynamicZone="true";node.textContent=p.zone;grid.append(node);}}document.querySelectorAll(".store-map-zone").forEach(z=>z.classList.toggle("highlight",z.dataset.zone===p.zone));
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-select-product]");if(b){selected=Number(b.dataset.selectProduct);renderSelected();if(window.VendoraData)window.VendoraData.trackEvent("product_selected",{product_id:items[selected].id,sku:items[selected].sku,name:items[selected].name,branch:items[selected].branch,result_index:visibleIndices.indexOf(selected)+1,search_at:activeSearchAt});}});
document.addEventListener("click",e=>{const b=e.target.closest("[data-compare-product]");if(!b)return;const i=Number(b.dataset.compareProduct);if(compared.has(i))compared.delete(i);else if(compared.size<2)compared.add(i);b.setAttribute("aria-pressed",String(compared.has(i)));b.textContent=compared.has(i)?"✓ Added to compare":"＋ Compare";if(byId("compare-count"))byId("compare-count").textContent=String(compared.size);if(window.VendoraData)window.VendoraData.trackEvent("compare_selection",{selected_skus:[...compared].map(i=>items[i]&&items[i].sku).filter(Boolean)});});
if(byId("compare-toggle"))byId("compare-toggle").addEventListener("click",()=>{
 const panel=byId("compare-panel");if(!panel)return;
 if(compared.size<2){panel.hidden=false;panel.textContent="Select two sample pieces to compare colour, fit, price and department.";return;}
 panel.replaceChildren();const heading=document.createElement("strong");heading.textContent="Compare your selected alternatives.";panel.append(heading);
 const grid=document.createElement("div");grid.className="compare-grid";
 [...compared].forEach(i=>{const p=items[i],col=document.createElement("div");col.className="compare-col";const name=document.createElement("b");name.textContent=p.name;const detail=document.createElement("p");detail.textContent=p.sku+" · "+p.colour+" / "+(p.sizes[0]||"Size unknown")+" / "+p.fit+" · "+inr(p.price)+" · "+p.branch+" · "+p.rack+" · Stock "+(p.stock_qty===""?"unknown":p.stock_qty);col.append(name,detail);grid.append(col);});
 panel.append(grid);panel.hidden=false;
});
function renderShortlist(){
 const panel=byId("shortlist-panel");if(!panel)return;const saved=window.VendoraData.getShortlist();panel.replaceChildren();
 const title=document.createElement("strong");title.textContent="Your saved shortlist ("+saved.length+")";panel.append(title);
 if(!saved.length){const empty=document.createElement("p");empty.textContent="No saved pieces yet.";panel.append(empty);}
 saved.forEach((item,index)=>{const row=document.createElement("div");row.className="compare-col";const line=document.createElement("p");line.textContent=item.name+" · "+item.colour+" · "+item.size+" · "+inr(item.price)+" · "+item.branch+" · "+item.location;const remove=document.createElement("button");remove.type="button";remove.className="text-action";remove.textContent="Remove";remove.addEventListener("click",()=>{const next=window.VendoraData.getShortlist();next.splice(index,1);window.VendoraData.saveShortlist(next);if(window.VendoraData)window.VendoraData.trackEvent("shortlist_removed",{sku:item.sku});renderShortlist();});row.append(line,remove);panel.append(row);});
 panel.hidden=false;
}
if(byId("shortlist-toggle"))byId("shortlist-toggle").addEventListener("click",()=>{
 const p=items[selected];if(!p)return;
 const saved=window.VendoraData.getShortlist();if(!saved.some(x=>x.sku===p.sku&&x.branch===p.branch))saved.push({sku:p.sku,product_id:p.id,name:p.name,branch:p.branch,price:p.price,size:size,colour:p.colour,location:p.rack,saved_at:new Date().toISOString()});
 window.VendoraData.saveShortlist(saved);window.VendoraData.trackEvent("shortlist_saved",{sku:p.sku,branch:p.branch});renderShortlist();byId("shortlist-toggle").textContent="Saved to shortlist ✓";
});
if(byId("style-toggle"))byId("style-toggle").addEventListener("click",()=>{
 const panel=byId("style-together-panel");if(!panel)return;panel.hidden=!panel.hidden;if(panel.hidden)return;if(!items[selected]){panel.textContent="Select an eligible product first.";return;}if(window.VendoraData)window.VendoraData.trackEvent("style_together_opened",{sku:items[selected].sku});
 panel.replaceChildren();const label=document.createElement("span");label.className="studio-kicker";label.textContent="STYLE TOGETHER / RULE-BASED SAMPLE";
 const title=document.createElement("b");title.textContent="Build around "+items[selected].name;
 const intro=document.createElement("p");intro.textContent="Suggestions are drawn from other in-stock records in the selected branch. This is catalogue pairing, not AI styling.";
 panel.append(label,title,intro);
 const branch=byId("pref-branch")?byId("pref-branch").value:"";
 const candidates=items.map((p,index)=>({p,index})).filter(x=>x.index!==selected&&x.p.category!==items[selected].category&&x.p.sizes.includes(size)&&(!branch||x.p.branch===branch)&&x.p.stock_qty!==""&&Number(x.p.stock_qty)>0).slice(0,3);
 if(!candidates.length){const empty=document.createElement("p");empty.textContent="No other in-stock sample records are available in this branch yet.";panel.append(empty);return;}
 const list=document.createElement("div");list.className="compare-grid";
 candidates.forEach(({p,index})=>{const card=document.createElement("div");card.className="compare-col";const name=document.createElement("b");name.textContent=p.name;const detail=document.createElement("p");detail.textContent=p.category+" · "+p.colour+" · "+inr(p.price)+" · "+p.stock_qty+" reported";const choose=document.createElement("button");choose.type="button";choose.className="text-action";choose.textContent="View this piece ↗";choose.addEventListener("click",()=>{selected=index;renderSelected();goStep(1);});card.append(name,detail,choose);list.append(card);});
 panel.append(list);
 });

function rankSampleItems(queryText){
 const occasion=byId("pref-occasion")?byId("pref-occasion").value:"Everyday";
 const category=byId("pref-category")?byId("pref-category").value:"Any category";
 const maxPrice=Number(budget?budget.value:5000);
 const branch=byId("pref-branch")?byId("pref-branch").value:"";
 const selectedColours=[...colours];
 const querySynonyms={
  "कुर्ता":"kurta","कुर्ती":"kurta","कुर्ते":"kurta","साड़ी":"ethnic wear","साडी":"ethnic wear","लहंगा":"ethnic wear","सलवार":"ethnic wear",
  "पोशाक":"dress","ड्रेस":"dress","शर्ट":"shirt","कमीज़":"shirt","कमीज":"shirt","टॉप":"top","जूते":"footwear","जूता":"footwear",
  "गुलाबी":"blush","गुलाबीपन":"blush","मिट्टी":"clay","क्रीम":"cream","रेत":"sand","रेतीला":"sand","जैतून":"olive","जैतूनी":"olive","जैतूनीहरा":"olive","काला":"ink","गहरा":"ink",
  "शादी":"wedding","विवाह":"wedding","संगीत":"sangeet","त्योहार":"festive","त्यौहार":"festive","रोजाना":"everyday","रोज़ाना":"everyday","दैनिक":"everyday","ऑफिस":"work","दफ्तर":"work","काम":"work","यात्रा":"travel","सफर":"travel","पार्टी":"party",
  "ढीला":"relaxed","आरामदायक":"relaxed","फिटिंग":"fit","स्लिम":"slim","मिनिमल":"minimal","क्लासिक":"classic","फ्यूजन":"fusion","स्टेटमेंट":"statement",
  "shaadi":"wedding","sangeet":"sangeet","tyohar":"festive","rozana":"everyday","daftar":"work","safar":"travel","kurti":"kurta","saree":"ethnic wear","lehenga":"ethnic wear",
  "pink":"blush","rose":"blush","white":"cream","ivory":"cream","offwhite":"cream","brown":"clay","terracotta":"clay","beige":"sand","tan":"sand","green":"olive","khaki":"olive","black":"ink","navy":"ink","charcoal":"ink",
  "haldi":"wedding","mehendi":"wedding","mehndi":"wedding","casual":"everyday","office":"work","minimalist":"minimal","traditional":"classic","modern":"minimal","loose":"relaxed"
 };
 const queryWords=String(queryText||"").toLowerCase().normalize("NFKC").split(/[^a-z0-9\u0900-\u097f]+/).filter(w=>w.length>1).flatMap(w=>(querySynonyms[w]||w).split(/\s+/)).filter(Boolean);
 const colourMap={"Warm neutrals":["Blush","Clay","Cream","Sand"],"Earthy":["Olive","Sand"],"Pastels":["Blush"],"Bold":["Ink","Clay"]};
 const eligible=items.map((p,index)=>({p,index})).filter(x=>x.p.sizes.includes(size)&&x.p.stock_qty!==""&&Number(x.p.stock_qty)>0&&x.p.floor&&x.p.zone&&x.p.aisle&&x.p.bay&&x.p.rack&&(!branch||x.p.branch===branch));
 const ranked=eligible.map(({p,index})=>{
  let score=0;
  const searchable=[p.name,p.description,p.category,p.colour,p.sku,p.branch,p.fit,...p.styles,...p.occasions].join(" ").toLowerCase();
  queryWords.forEach(word=>{if(searchable.includes(word))score+=2;});
  if(branch&&p.branch!==branch)score-=100;
  if(category==="Any category"||category===p.category)score+=5;else score-=2;
  if(p.price<=maxPrice)score+=4;else score-=Math.min(6,Math.ceil((p.price-maxPrice)/1500));
  if(p.sizes.includes(size))score+=3;else score-=5;
  if(p.stock_qty===""||p.stock_qty==null)score-=3;else if(Number(p.stock_qty)<=0)score-=8;else if(Number(p.stock_qty)<=2)score-=1;
  if(!p.updated_at||Date.now()-Date.parse(p.updated_at)>86400000)score-=2;
  if(p.styles.includes(style))score+=2;
  if(p.occasions.includes(occasion))score+=2;
  if(selectedColours.some(c=>(colourMap[c]||[]).includes(p.colour)))score+=3;
  if(extractedPhotoColors.includes(p.colour))score+=5;
  const fitMatch=(fit==="Regular"&&p.fit==="Regular")||(fit==="Relaxed"&&p.fit==="Relaxed")||(fit==="Slim"&&p.fit==="Slim")||(fit==="Oversized"&&p.fit==="Oversized");
  if(fitMatch)score+=1;
  return {index,score};
 }).sort((a,b)=>b.score-a.score);
 if(!ranked.length){visibleIndices=[];renderProducts();selected=-1;renderSelected();return [];}
 visibleIndices=ranked.slice(0,3).map(r=>r.index);
 renderProducts();
 selected=ranked[0].index;
 renderSelected();
 return ranked;
}
if(byId("discover-looks"))byId("discover-looks").addEventListener("click",async()=>{
 const cloudSlug=byId("cloud-store-slug")?byId("cloud-store-slug").value.trim().toLowerCase():"";
 const cloudBranch=byId("cloud-branch-code")?byId("cloud-branch-code").value.trim().toUpperCase():"";
 if(cloudSlug||cloudBranch){
  if(!cloudSlug||!cloudBranch){if(byId("brief-status"))byId("brief-status").textContent="Enter both the retailer workspace slug and branch code, or leave both empty to use the sample catalogue.";return;}
  try{
   const base=document.querySelector('meta[name="vendora-api-url"]')?.content;
   const key=document.querySelector('meta[name="vendora-publishable-key"]')?.content;
   if(!base||!key)throw new Error("Cloud discovery is not configured on this page.");
   if(byId("brief-status"))byId("brief-status").textContent="Connecting to the retailer's enabled catalogue…";
   const response=await fetch(base,{method:"POST",headers:{"apikey":key,"Content-Type":"application/json"},body:JSON.stringify({action:"public.discover",tenant_slug:cloudSlug,branch_code:cloudBranch})});
   const payload=await response.json();
   if(!response.ok)throw new Error(payload.error||"Retailer catalogue could not be loaded.");
   const cloudRecords=(payload.products||[]).map(p=>({product_id:p.products?.id||p.product_id||p.id,sku:p.sku,product_name:p.name,description:p.description||"",category:p.category,price:Number(p.price_minor||0)/100,size:p.size,colour:p.colour,fit:p.fit,style_tags:Array.isArray(p.style_tags)?p.style_tags.join("|"):"",occasion_tags:Array.isArray(p.occasion_tags)?p.occasion_tags.join("|"):"",image_url:p.image_url,branch:payload.branch?.name||p.branch,stock_qty:String(p.quantity),updated_at:p.observed_at,floor:p.rack?.floor||"",zone:p.rack?.zone||"",aisle:p.rack?.aisle||"",bay:p.rack?.bay||"",rack:p.rack?.rack||"",rack_verified_at:p.rack?.verified_at||""}));
   items=cloudRecords.map(toShopperItem);cloudEventContext={tenant_slug:cloudSlug,branch_code:cloudBranch};cloudDataTruncated=payload.truncated===true;visibleIndices=[0,1,2].filter(i=>i<items.length);selected=0;refreshBranches();renderProducts();renderSelected();
   if(byId("brief-status"))byId("brief-status").textContent="Connected to "+payload.tenant.name+" · "+payload.branch.name+". Live retailer catalogue loaded.";
  }catch(error){if(byId("brief-status"))byId("brief-status").textContent="Live catalogue unavailable: "+error.message;return;}
 }else{
  items=(window.VendoraData?window.VendoraData.getRecords():records).map(toShopperItem);cloudEventContext=null;cloudDataTruncated=false;
  visibleIndices=[0,1,2].filter(i=>i<items.length);selected=0;refreshBranches();renderProducts();renderSelected();
 }
 const query=(byId("shopper-query")&&byId("shopper-query").value.trim())||(byId("voice-transcript")&&byId("voice-transcript").value.trim())||(byId("photo-description")&&byId("photo-description").value.trim())||"";
 const occasion=byId("pref-occasion")?byId("pref-occasion").value:"Everyday";
 const category=byId("pref-category")?byId("pref-category").value:"Any category";
 const chosenStyle=style;
 const colourText=[...colours].join(", ")||"Open to colour";
 const budgetText=inr(budget?budget.value:5000);
 const branchText=byId("pref-branch")&&byId("pref-branch").value||"Any branch";
 const ranked=rankSampleItems(query);
 activeSearchAt=new Date().toISOString();
 if(window.VendoraData)window.VendoraData.trackEvent("discovery_search",{query,branch:branchText,occasion,category,budget:Number(budget?budget.value:5000),size,fit,style:chosenStyle,result_skus:ranked.slice(0,3).map(r=>items[r.index].sku)});
 if(!ranked.length&&window.VendoraData)window.VendoraData.trackEvent("no_match",{query,branch:branchText,size});
 if(byId("match-brief-summary"))byId("match-brief-summary").textContent=occasion+" · "+category+" · "+branchText+" · "+colourText+" · "+size+" / "+fit+" · "+chosenStyle+" · Up to "+budgetText;
 if(byId("brief-status"))byId("brief-status").textContent=(cloudDataTruncated?"The retailer catalogue exceeds the current 50,000-record retrieval cap; results may be incomplete. ":"")+(ranked.length?(query?"Request captured. ":"")+(photo&&photo.files&&photo.files.length?"Photo palette extracted locally ("+extractedPhotoColors.join(", ")+"). ":"")+"Results use visible catalogue rules against the shared retailer records; no external AI vision model or live retailer feed is connected. Closest eligible match: "+items[ranked[0].index].name+".":"No in-stock variant matches the selected size and branch. Try another size or branch; no unavailable variant is being recommended.");
 goStep(1);
});

if(byId("share-location"))byId("share-location").addEventListener("click",async()=>{
 const p=items[selected];if(!p)return;if(window.VendoraData)window.VendoraData.trackEvent("locate_handoff",{sku:p.sku,product_id:p.id,branch:p.branch,location:p.rack,search_at:activeSearchAt});const message=(cloudEventContext?"VENDORA retailer location: ":"VENDORA sample location: ")+p.name+" · "+p.floor+" · "+p.department+" · "+p.row+" · "+p.aisle+" · "+p.rack;
 const status=byId("share-status");
 try{if(navigator.share)await navigator.share({title:"My VENDORA store find",text:message});else if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(message);if(status)status.textContent="Location copied. You can share it from your phone."; }else if(status)status.textContent=message;}
 catch(error){if(error.name!=="AbortError"&&status)status.textContent="Share was unavailable. Use Copy location instead.";}
});
if(byId("copy-location"))byId("copy-location").addEventListener("click",async()=>{
 const p=items[selected];if(!p)return;const message=[p.name,p.floor,p.department,p.row,p.aisle,p.rack].join(" · "),status=byId("share-status");
 if(window.VendoraData)window.VendoraData.trackEvent("locate_handoff",{sku:p.sku,product_id:p.id,branch:p.branch,location:p.rack});
 try{await navigator.clipboard.writeText(message);if(status)status.textContent=cloudEventContext?"Store location copied to your clipboard.":"Sample location copied to your clipboard.";}catch(error){if(status)status.textContent=message;}
});

renderProducts();
renderSelected();
window.addEventListener("storage",event=>{if(event.key===window.VendoraData.key){const previous=selected;items=window.VendoraData.getRecords().map(toShopperItem);visibleIndices=[0,1,2].filter(i=>i<items.length);refreshBranches();selected=Math.min(previous,Math.max(0,items.length-1));renderProducts();renderSelected();}});
const reveals=document.querySelectorAll(".reveal");
if("IntersectionObserver"in window&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}}),{threshold:.12});
 reveals.forEach(node=>observer.observe(node));
}else reveals.forEach(node=>node.classList.add("is-visible"));
})();