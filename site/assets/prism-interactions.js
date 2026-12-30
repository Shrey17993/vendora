(() => {
  'use strict';
  const body=document.body;
  if(!body)return;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
  const gsap=window.gsap;
  const fine=window.matchMedia?.('(hover:hover) and (pointer:fine)').matches??false;
  const toggle=document.querySelector('[data-v28-motion-toggle]');
  let paused=reduced;
  const setPaused=(next)=>{
    paused=Boolean(next);
    body.classList.toggle('v28-motion-paused',paused);
    if(toggle){
      toggle.setAttribute('aria-pressed',String(paused));
      toggle.setAttribute('aria-label',paused?'Resume decorative motion':'Pause decorative motion');
      const label=toggle.querySelector('[data-v28-motion-label]');
      const glyph=toggle.querySelector('.v28-toggle-glyph');
      if(label)label.textContent=paused?'RESUME MOTION':'PAUSE MOTION';
      if(glyph)glyph.textContent=paused?'▶':'Ⅱ';
    }
    window.dispatchEvent(new CustomEvent('vendora:motion-toggle',{detail:{paused}}));
  };
  if(toggle){toggle.addEventListener('click',()=>setPaused(!paused));if(reduced)setPaused(true);}
  const marquee=document.querySelector('[data-v28-marquee]');
  if(marquee){
    const track=marquee.querySelector('.v28-marquee-track');
    marquee.addEventListener('pointerenter',()=>marquee.classList.add('is-hovered'));
    marquee.addEventListener('pointerleave',()=>marquee.classList.remove('is-hovered'));
    marquee.addEventListener('focusin',()=>marquee.classList.add('is-hovered'));
    marquee.addEventListener('focusout',()=>marquee.classList.remove('is-hovered'));
    if(track&&reduced)track.style.animation='none';
  }
  const nav=document.getElementById('navLinks');
  if(nav&&!nav.querySelector('.v28-menu-meta')){
    const meta=document.createElement('div');
    meta.className='v28-menu-meta';
    meta.textContent='VENDORA / FROM INSPIRATION TO THE STORE FLOOR';
    nav.append(meta);
  }
  if(nav){
    nav.querySelectorAll('a').forEach((link,index)=>{
      link.style.setProperty('--v28-nav-index',String(index));
      link.dataset.cursorLabel='GO';
    });
    nav.setAttribute('aria-label','Explore VENDORA');
  }
  const cursor=document.querySelector('.v26-cursor');
  if(cursor&&fine&&!reduced){
    document.querySelectorAll('a,button,[role="button"],summary,.catalog-card,.hero-art,.signal-visual-shell,.retailer-photo').forEach(node=>{
      const label=node.dataset.cursorLabel||
        (node.matches('.hero-art,.signal-visual-shell')?'DRAG':node.matches('.retailer-photo')?'EXPLORE':node.matches('.catalog-card')?'SELECT':node.matches('button')?'OPEN':'VIEW');
      node.addEventListener('pointerenter',()=>{cursor.dataset.label=label;});
      node.addEventListener('pointerleave',()=>{cursor.dataset.label='';});
    });
  }
  const revealNodes=document.querySelectorAll('.journey-five .journey-step,.value-grid .value-card,.trust-grid .trust-card');
  if(!reduced&&'IntersectionObserver'in window){
    const io=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(!entry.isIntersecting)return;entry.target.classList.add('is-in-view');io.unobserve(entry.target);});
    },{threshold:.13,rootMargin:'0px 0px -4% 0px'});
    revealNodes.forEach(node=>io.observe(node));
  }else revealNodes.forEach(node=>node.classList.add('is-in-view'));
  if(gsap&&!reduced){
    document.addEventListener('click',event=>{
      const target=event.target.closest('.button,.nav-cta,.studio-primary,.stage-button,.sample-product-select,.navbtn');
      if(!target||target.disabled)return;
      gsap.killTweensOf(target);
      gsap.fromTo(target,{scale:.975},{scale:1,duration:.38,ease:'back.out(2.1)',clearProps:'scale'});
    },true);
  }

  const portal=document.querySelector('.retailer-photo');
  if(portal){
    if(!reduced&&'IntersectionObserver'in window){
      const portalObserver=new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
          if(!entry.isIntersecting)return;
          portal.classList.add('is-portal-open');
          portalObserver.disconnect();
        });
      },{threshold:.22,rootMargin:'0px 0px -5% 0px'});
      portalObserver.observe(portal);
    }else portal.classList.add('is-portal-open');
    if(fine&&!reduced){
      portal.addEventListener('pointermove',event=>{
        const rect=portal.getBoundingClientRect();
        const x=((event.clientX-rect.left)/Math.max(1,rect.width))*100;
        const y=((event.clientY-rect.top)/Math.max(1,rect.height))*100;
        portal.style.setProperty('--v28-photo-x',x.toFixed(1)+'%');
        portal.style.setProperty('--v28-photo-y',y.toFixed(1)+'%');
      },{passive:true});
      portal.addEventListener('pointerleave',()=>{
        portal.style.setProperty('--v28-photo-x','50%');
        portal.style.setProperty('--v28-photo-y','34%');
      },{passive:true});
    }
  }
  if(reduced)body.classList.add('v28-reduced-motion');
})();