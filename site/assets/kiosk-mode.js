(() => {
"use strict";
const byId=id=>document.getElementById(id);
const IDLE_LIMIT=240000;
const WARNING_SECONDS=20;
const presets={
 sangeet:{query:"Pastel embroidered kurta for a sangeet. Warm, muted colours. Elegant and comfortable.",occasion:"Sangeet",category:"Ethnic wear",budget:"5000",size:"M",fit:"Relaxed",style:"Fusion",colour:"Warm neutrals"},
 work:{query:"An understated linen shirt for work. Neutral palette, relaxed fit, under ₹3,000.",occasion:"Work",category:"Shirts & tops",budget:"3000",size:"L",fit:"Relaxed",style:"Minimal",colour:"Warm neutrals"},
 travel:{query:"An easy co-ord set for travel in earthy colours, comfortable and under ₹5,000.",occasion:"Travel",category:"Co-ord sets",budget:"5000",size:"M",fit:"Regular",style:"Minimal",colour:"Earthy"}
};
function configureRetailerKiosk(){
 const params=new URLSearchParams(location.search);
 const slug=(params.get("store")||"").trim().toLowerCase();
 const branch=(params.get("branch")||"").trim().toUpperCase();
 if(!slug&&!branch){
  const sampleNote=document.createElement("span");sampleNote.className="kiosk-retailer-connection sample";sampleNote.textContent="VENDORA SAMPLE CATALOGUE";document.querySelector(".studio-pane-heading")?.append(sampleNote);
  if(status)status.textContent="You are exploring the clearly labelled VENDORA sample catalogue.";
  return;
 }
 const status=byId("brief-status"),slugField=byId("cloud-store-slug"),branchField=byId("cloud-branch-code");
 const validSlug=/^[a-z0-9-]{2,63}$/.test(slug),validBranch=/^[A-Z0-9_-]{2,64}$/.test(branch);
 if(!validSlug||!validBranch||!slugField||!branchField){
  if(status)status.textContent="This kiosk link is incomplete or invalid. Please ask the store team for its current kiosk link.";
  return;
 }
 slugField.value=slug;branchField.value=branch;
 const controls=slugField.closest(".cloud-store-fields");
 if(controls){controls.hidden=true;controls.setAttribute("aria-hidden","true");controls.style.display="none";}
 const hint=controls?.nextElementSibling;
 if(hint){hint.textContent="This kiosk is connected to the store's enabled catalogue. Product availability and verified locations come from the selected branch.";hint.classList.add("kiosk-connected-hint");}
 const note=document.createElement("span");
 note.className="kiosk-retailer-connection";
 note.textContent="STORE CONNECTED · "+branch;
 document.querySelector(".studio-pane-heading")?.append(note);
 if(status)status.textContent="This kiosk is configured for a retailer branch. Choose your style and discover eligible products from the store's enabled catalogue.";
}
function setChip(attribute,value){
 const node=document.querySelector('['+attribute+'="'+value+'"]');
 if(node&&!node.classList.contains("selected"))node.click();
}
function applyPreset(key){
 const p=presets[key];if(!p)return;
 const query=byId("shopper-query");if(query)query.value=p.query;
 const occasion=byId("pref-occasion"),category=byId("pref-category"),budget=byId("pref-budget");
 if(occasion)occasion.value=p.occasion;
 if(category)category.value=p.category;
 if(budget){budget.value=p.budget;budget.dispatchEvent(new Event("input",{bubbles:true}));}
 setChip("data-size-choice",p.size);setChip("data-fit-choice",p.fit);setChip("data-style-choice",p.style);
 document.querySelectorAll("[data-colour-choice]").forEach(button=>{
  const wanted=button.dataset.colourChoice===p.colour;
  if(button.classList.contains("selected")&&!wanted)button.click();
  else if(!button.classList.contains("selected")&&wanted)button.click();
 });
 const discover=byId("discover-looks");if(discover)discover.click();
}
configureRetailerKiosk();
document.querySelectorAll("[data-kiosk-preset]").forEach(button=>button.addEventListener("click",()=>{applyPreset(button.dataset.kioskPreset);byId("shopper-studio")?.scrollIntoView({behavior:"smooth",block:"start"});}));
function mountStyleJournal(){
 const hero=byId("kiosk-attract");
 if(!hero||!window.VendoraData||!window.VendoraData.getStyleJournal)return;
 const config=window.VendoraData.getStyleJournal();
 const slides=(config.slides||[]).slice(0,3);
 if(slides.length!==3)return;
 const section=document.createElement("section");
 section.className="kiosk-style-journal";
 section.id="kiosk-style-journal";
 section.setAttribute("aria-label","Seasonal style journal");
 const head=document.createElement("div");
 head.className="kiosk-journal-head";
 const heading=document.createElement("div");
 const kicker=document.createElement("div");
 const title=document.createElement("h2");
 const intro=document.createElement("p");
 kicker.className="kiosk-journal-kicker";
 kicker.textContent=config.season||"THE VENDORA STYLE JOURNAL";
 title.textContent="Styled for the season. Ready for the store.";
 intro.textContent=config.intro||"Discover the pieces and moods shaping this season.";
 heading.append(kicker,title);
 head.append(heading,intro);
 section.append(head);
 const stage=document.createElement("div");
 stage.className="kiosk-journal-stage";
 stage.setAttribute("aria-live","off");
 const fallbackUrl=new URL("/assets/vendora-editorial-boutique.webp",location.origin).href;
 slides.forEach((item,index)=>{
  const slide=document.createElement("article");
  slide.className="kiosk-journal-slide"+(index===0?" is-active":"");
  slide.setAttribute("aria-hidden",index===0?"false":"true");
  const photo=document.createElement("div");
  photo.className="kiosk-journal-photo";
  let productPhoto=String(item.image_url||"").trim();
  if(!productPhoto&&item.query&&window.VendoraData){
   const terms=item.query.toLowerCase().split(/\\s+/).filter(Boolean);
   const candidate=window.VendoraData.getRecords().find(r=>r.image_url&&terms.some(t=>(String(r.category||"")+" "+String(r.product_name||"")+" "+String(r.style_tags||"")+" "+String(r.occasion_tags||"")).toLowerCase().includes(t)));
   if(candidate)productPhoto=String(candidate.image_url||"").trim();
  }
  let imageUrl="";
  try{const u=new URL(productPhoto,location.href);if(u.protocol==="https:")imageUrl=u.href;}catch(e){}
  let usingFallback=!imageUrl;
  const image=document.createElement("img");
  image.alt=(item.title||"VENDORA style story")+" editorial photography";
  image.loading=index===0?"eager":"lazy";
  image.decoding="async";
  const imageNote=document.createElement("small");
  imageNote.textContent=usingFallback?"VENDORA SAMPLE EDITORIAL IMAGE":"RETAILER PRODUCT / CAMPAIGN PHOTOGRAPHY";
  image.addEventListener("error",()=>{
   if(!usingFallback){usingFallback=true;imageNote.textContent="VENDORA SAMPLE EDITORIAL IMAGE";image.src=fallbackUrl;return;}
   photo.classList.add("image-unavailable");
   image.remove();
  });
  image.src=usingFallback?fallbackUrl:imageUrl;
  photo.append(image,imageNote);
  const copy=document.createElement("div");
  copy.className="kiosk-journal-copy";
  const overline=document.createElement("span");
  overline.textContent=item.eyebrow||"THE STYLE EDIT";
  const h=document.createElement("h3");
  h.textContent=item.title||"Find your next favourite.";
  const p=document.createElement("p");
  p.textContent=item.copy||"Explore a new way to wear it.";
  const cta=document.createElement("button");
  cta.type="button";
  cta.className="kiosk-journal-cta";
  cta.textContent="EXPLORE THIS EDIT  ↗";
  cta.addEventListener("click",()=>{
   applyPreset(["sangeet","work","travel"][index]);
   byId("shopper-studio")?.scrollIntoView({behavior:"smooth",block:"start"});
  });
  copy.append(overline,h,p,cta);
  slide.append(photo,copy);
  stage.append(slide);
 });
 section.append(stage);
 const controls=document.createElement("div");
 controls.className="kiosk-journal-controls";
 const dots=document.createElement("div");
 dots.className="kiosk-journal-dots";
 const arrows=document.createElement("div");
 arrows.className="kiosk-journal-arrows";
 let active=0,pausedUntil=0;
 const panels=Array.from(stage.children),dotButtons=[];
 function pause(){pausedUntil=Date.now()+18000;}
 function show(index){
  active=(index+panels.length)%panels.length;
  panels.forEach((panel,i)=>{
   panel.classList.toggle("is-active",i===active);
   panel.setAttribute("aria-hidden",i===active?"false":"true");
  });
  dotButtons.forEach((button,i)=>button.setAttribute("aria-current",i===active?"true":"false"));
  if(window.VendoraData)window.VendoraData.trackEvent("style_journal_view",{slide:active,season:config.season});
 }
 slides.forEach((item,index)=>{
  const b=document.createElement("button");
  b.type="button";
  b.setAttribute("aria-label","Show style story "+(index+1));
  b.setAttribute("aria-current",index===0?"true":"false");
  b.addEventListener("click",()=>{show(index);pause();});
  dots.append(b);
  dotButtons.push(b);
 });
 [["←","Previous story",-1],["→","Next story",1]].forEach(([label,aria,delta])=>{
  const b=document.createElement("button");
  b.type="button";
  b.textContent=label;
  b.setAttribute("aria-label",aria);
  b.addEventListener("click",()=>{show(active+delta);pause();});
  arrows.append(b);
 });
 controls.append(dots,arrows);
 section.append(controls);
 const note=document.createElement("p");
 note.className="kiosk-journal-disclosure";
 note.textContent="Retailer campaign photography and copy are managed in the retailer workspace. Product availability and store locations are confirmed separately in the discovery experience.";
 section.append(note);
 hero.insertAdjacentElement("afterend",section);
 section.addEventListener("pointerdown",pause);
 section.addEventListener("focusin",pause);
 if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
  setInterval(()=>{if(Date.now()>pausedUntil&&!document.hidden)show(active+1);},8500);
 }
}
// Seasonal Style Journal is hidden on the public kiosk by design.
function resetKiosk(){
 stopTimers();
 try{if(window.VendoraData){window.VendoraData.reset();window.VendoraData.saveShortlist([]);}}catch(e){}
 window.location.replace("/kiosk/"+location.search);
}
const reset=byId("kiosk-reset");if(reset)reset.addEventListener("click",resetKiosk);

let idleTimer=null,warningTimer=null,countdownTimer=null,secondsLeft=WARNING_SECONDS,warning=null,hiddenAt=0;
function stopTimers(){
 clearTimeout(idleTimer);clearTimeout(warningTimer);clearInterval(countdownTimer);
 idleTimer=warningTimer=countdownTimer=null;
}
function closeWarning(){
 if(warning){warning.remove();warning=null;}
 clearInterval(countdownTimer);countdownTimer=null;
}
function buildWarning(){
 if(warning)return warning;
 warning=document.createElement("div");
 warning.className="kiosk-idle-warning";
 warning.setAttribute("role","alertdialog");
 warning.setAttribute("aria-modal","true");
 warning.setAttribute("aria-labelledby","kiosk-idle-title");
 warning.innerHTML='<div class="kiosk-idle-card"><span>SESSION PAUSE</span><h2 id="kiosk-idle-title">Still exploring?</h2><p>This kiosk will reset for the next visitor in <strong id="kiosk-idle-count">20</strong> seconds.</p><button type="button" id="kiosk-idle-continue">Continue my session</button></div>';
 document.body.append(warning);
 warning.querySelector("#kiosk-idle-continue").addEventListener("click",()=>{closeWarning();refreshIdle();});
 return warning;
}
function showWarning(){
 if(document.hidden)return;
 const panel=buildWarning();
 secondsLeft=WARNING_SECONDS;
 const count=panel.querySelector("#kiosk-idle-count");
 if(count)count.textContent=String(secondsLeft);
 const resume=panel.querySelector("#kiosk-idle-continue");
 if(resume)resume.focus();
 countdownTimer=setInterval(()=>{
  secondsLeft-=1;
  if(count)count.textContent=String(Math.max(0,secondsLeft));
  if(secondsLeft<=0)resetKiosk();
 },1000);
}
function refreshIdle(){
 stopTimers();closeWarning();
 if(document.hidden)return;
 idleTimer=setTimeout(showWarning,IDLE_LIMIT);
}
["pointerdown","keydown","touchstart","click","wheel"].forEach(event=>document.addEventListener(event,refreshIdle,{passive:true}));
document.addEventListener("visibilitychange",()=>{
 if(document.hidden){hiddenAt=Date.now();stopTimers();closeWarning();return;}
 const awayFor=hiddenAt?Date.now()-hiddenAt:0;
 hiddenAt=0;
 if(awayFor>30000){resetKiosk();return;}
 refreshIdle();
});
window.addEventListener("pagehide",()=>{stopTimers();closeWarning();});
refreshIdle();
})();