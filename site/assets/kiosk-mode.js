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
document.querySelectorAll("[data-kiosk-preset]").forEach(button=>button.addEventListener("click",()=>applyPreset(button.dataset.kioskPreset)));
function resetKiosk(){
 stopTimers();
 try{if(window.VendoraData){window.VendoraData.reset();window.VendoraData.saveShortlist([]);}}catch(e){}
 window.location.replace("/kiosk/");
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