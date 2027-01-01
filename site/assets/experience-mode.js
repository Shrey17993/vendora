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
  const enhancedScriptDescriptors=Array.from(document.querySelectorAll("script[data-vendora-enhanced-script][data-src]"));
  const loadedEnhancedSources=new Set();
  let enhancedScriptsLoading=false;
  const loadEnhancedScripts=()=>{
    if(enhancedScriptsLoading||effective!=="immersive"||!enhancedScriptDescriptors.length)return;
    enhancedScriptsLoading=true;
    const loadNext=()=>{
      if(effective!=="immersive"){enhancedScriptsLoading=false;return;}
      const descriptor=enhancedScriptDescriptors.find(node=>node.dataset.src&&!loadedEnhancedSources.has(node.dataset.src));
      if(!descriptor){enhancedScriptsLoading=false;return;}
      const src=descriptor.dataset.src,script=document.createElement("script");
      if(descriptor.hasAttribute("data-module"))script.type="module";
      script.src=src;script.async=false;
      const complete=()=>{loadedEnhancedSources.add(src);loadNext();};
      script.addEventListener("load",complete,{once:true});
      script.addEventListener("error",complete,{once:true});
      document.head.append(script);
    };
    loadNext();
  };
  const buttons=()=>Array.from(document.querySelectorAll("[data-experience-mode-toggle]"));
  const paint=()=>buttons().forEach(button=>{
    button.textContent="MODE · "+labels[preference];button.dataset.mode=preference;button.dataset.effective=effective;
    const status=preference==="auto"?"Auto currently uses "+(effective==="lightweight"?"Lightweight":"Immersive"):preference==="immersive"&&effective==="lightweight"?"Reduced-motion preference keeps visual enhancements off.":labels[effective]+" mode is active";
    button.setAttribute("aria-label","Experience mode "+labels[preference]+". "+status+". Activate to cycle modes.");button.title=status+". Activate to change mode.";
  });
  const apply=announce=>{
    reasons=lowReasons();const reducedMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true;effective=reducedMotion?"lightweight":preference==="auto"?(reasons.length?"lightweight":"immersive"):preference;
    document.documentElement.dataset.vendoraExperienceMode=preference;document.documentElement.dataset.vendoraEffectiveMode=effective;
    document.body?.classList.toggle("vendora-lightweight",effective==="lightweight");paint();
    if(announce)window.dispatchEvent(new CustomEvent("vendora:experience-mode-change",{detail:{mode:preference,effective,reasons:reasons.slice()}}));
    if(effective==="immersive")loadEnhancedScripts();
  };
  const setMode=next=>{
    if(!modes.includes(next))return;preference=next;
    try{if(next==="auto")localStorage.removeItem(storageKey);else localStorage.setItem(storageKey,next);}catch(_error){}
    apply(true);
  };
  buttons().forEach(button=>button.addEventListener("click",()=>setMode(modes[(modes.indexOf(preference)+1)%modes.length])));
  window.VENDORAExperience={getMode:()=>preference,getEffectiveMode:()=>effective,getLowCapabilityReasons:()=>reasons.slice(),setMode};
  apply(false);
  const refresh=()=>apply(true);
  window.matchMedia?.("(prefers-reduced-motion: reduce)")?.addEventListener?.("change",refresh);connection?.addEventListener?.("change",refresh);
})();