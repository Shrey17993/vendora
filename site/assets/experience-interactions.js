(() => {
  'use strict';
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const gsap = window.gsap;
  if (!gsap || reduced) return;

  const wipe = document.createElement('div');
  wipe.className = 'v26-page-wipe';
  wipe.setAttribute('aria-hidden','true');
  document.body.append(wipe);
  gsap.to(wipe,{yPercent:-110,duration:.78,delay:.04,ease:'power4.inOut',onComplete:()=>wipe.remove()});

  document.addEventListener('click',event=>{
    const anchor=event.target.closest('a[href]');
    if(!anchor || event.defaultPrevented || event.button!==0) return;
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return;
    if(anchor.target==='_blank'||anchor.hasAttribute('download')||anchor.hasAttribute('data-no-transition')) return;
    let destination;
    try{destination=new URL(anchor.href,window.location.href)}catch{return;}
    if(destination.origin!==window.location.origin) return;
    if(destination.pathname===window.location.pathname && destination.search===window.location.search) return;
    if(destination.protocol!=='http:'&&destination.protocol!=='https:') return;
    event.preventDefault();
    gsap.killTweensOf(wipe);
    document.body.append(wipe);
    gsap.set(wipe,{yPercent:110});
    gsap.to(wipe,{yPercent:0,duration:.48,ease:'power4.inOut',onComplete:()=>window.location.assign(destination.href)});
  });

  document.addEventListener('click',event=>{
    const control=event.target.closest(
      '.stage-button,.catalog-card,.sample-product-select,.choice-options button,'+
      '.navbtn,.studio-tab,.toggle,.input-mode,.voice-button,.studio-primary,'+
      '.compare-button,[aria-pressed]'
    );
    if(!control || control.disabled) return;
    gsap.killTweensOf(control);
    gsap.fromTo(control,{scale:.965},{scale:1,duration:.46,ease:'back.out(2.2)',clearProps:'scale'});
  },true);
})();