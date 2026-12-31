(() => {
  "use strict";
  const storageKey="vendora:experience-mode:v1",modes=["auto","lightweight","immersive"],labels={auto:"AUTO",lightweight:"LIGHT",immersive:"IMMERSIVE"};
  const connection=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
  const lowReasons=()=>{
    const reasons=[];
    if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)reasons.push("reduced motion");
    if(connection?.saveData)reasons.push("data saver");
    if(connection?.effectiveType&&/^(slow-2g|2g|3g)$/.test(connection.effectiveType))reasons.push("constrained connection");
    if(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)reasons.push("lower CPU core count");
    if(navigator.deviceMemory&&navigator.deviceMemory<=4)reasons.push("limited device memory");
    return reasons;
  };
  const read=()=>{try{const saved=localStorage.getItem(storageKey);return modes.includes(saved)?saved:"auto";}catch(_error){return "auto";}};
  let preference=read(),effective="immersive",reasons=[];
  const buttons=()=>Array.from(document.querySelectorAll("[data-experience-mode-toggle]"));
  const paint=()=>buttons().forEach(button=>{
    button.textContent="MODE · "+labels[preference];button.dataset.mode=preference;button.dataset.effective=effective;
    const status=preference==="auto"?"Auto currently uses "+(effective==="lightweight"?"Lightweight":"Immersive"):labels[preference]+" mode is active";
    button.setAttribute("aria-label","Experience mode "+labels[preference]+". "+status+". Activate to cycle modes.");button.title=status+". Activate to change mode.";
  });
  const apply=announce=>{
    reasons=lowReasons();effective=preference==="auto"?(reasons.length?"lightweight":"immersive"):preference;
    document.documentElement.dataset.vendoraExperienceMode=preference;document.documentElement.dataset.vendoraEffectiveMode=effective;
    document.body?.classList.toggle("vendora-lightweight",effective==="lightweight");paint();
    if(announce)window.dispatchEvent(new CustomEvent("vendora:experience-mode-change",{detail:{mode:preference,effective,reasons:reasons.slice()}}));
  };
  const setMode=next=>{
    if(!modes.includes(next))return;preference=next;
    try{if(next==="auto")localStorage.removeItem(storageKey);else localStorage.setItem(storageKey,next);}catch(_error){}
    apply(true);
  };
  buttons().forEach(button=>button.addEventListener("click",()=>setMode(modes[(modes.indexOf(preference)+1)%modes.length])));
  window.VENDORAExperience={getMode:()=>preference,getEffectiveMode:()=>effective,getLowCapabilityReasons:()=>reasons.slice(),setMode};
  apply(false);
  const refresh=()=>{if(preference==="auto")apply(true);};
  window.matchMedia?.("(prefers-reduced-motion: reduce)")?.addEventListener?.("change",refresh);connection?.addEventListener?.("change",refresh);
})();