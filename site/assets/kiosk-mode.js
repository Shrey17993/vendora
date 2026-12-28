(() => {
"use strict";
const byId=id=>document.getElementById(id);
const presets={
 sangeet:{query:"Pastel embroidered kurta for a sangeet. Warm, muted colours. Elegant and comfortable.",occasion:"Sangeet",category:"Ethnic wear",budget:"5000",size:"M",fit:"Relaxed",style:"Fusion",colour:"Warm neutrals"},
 work:{query:"An understated linen shirt for work. Neutral palette, relaxed fit, under ₹3,000.",occasion:"Work",category:"Shirts & tops",budget:"3000",size:"L",fit:"Relaxed",style:"Minimal",colour:"Warm neutrals"},
 travel:{query:"An easy co-ord set for travel in earthy colours, comfortable and under ₹5,000.",occasion:"Travel",category:"Co-ord sets",budget:"5000",size:"M",fit:"Regular",style:"Minimal",colour:"Earthy"}
};
function clickChoice(selector,value){const node=document.querySelector(selector+'[data-'+selector.split("data-")[1]+'="'+value+'"]');if(node)node.click();}
function setChip(attribute,value){const node=document.querySelector('['+attribute+'="'+value+'"]');if(node&&!node.classList.contains("selected"))node.click();}
function applyPreset(key){
 const p=presets[key];if(!p)return;
 const query=byId("shopper-query");if(query)query.value=p.query;
 const occasion=byId("pref-occasion"),category=byId("pref-category"),budget=byId("pref-budget");
 if(occasion)occasion.value=p.occasion;if(category)category.value=p.category;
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
 try{if(window.VendoraData){window.VendoraData.reset();window.VendoraData.saveShortlist([]);}}catch(e){}
 window.location.replace("/kiosk/");
}
const reset=byId("kiosk-reset");if(reset)reset.addEventListener("click",resetKiosk);
let idleTimer;
function refreshIdle(){clearTimeout(idleTimer);idleTimer=setTimeout(resetKiosk,240000);}
["pointerdown","keydown","touchstart","click"].forEach(event=>document.addEventListener(event,refreshIdle,{passive:true}));
refreshIdle();
})();