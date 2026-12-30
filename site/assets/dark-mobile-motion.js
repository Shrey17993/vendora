(() => {
  'use strict';
  const body=document.body;
  if(body.dataset.vendoraPage!=='home') return;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const story=document.querySelector('.signal-story');
  const shell=document.querySelector('.signal-visual-shell');
  const steps=[...document.querySelectorAll('.signal-step')];
  const hero=document.querySelector('.hero-editorial');
  const art=document.querySelector('.hero-art');
  let frame=0;
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const paint=()=>{
    frame=0;
    const y=window.scrollY||0;
    if(hero&&art&&!reduced){
      const r=hero.getBoundingClientRect();
      const progress=clamp(-r.top/Math.max(1,r.height),0,1);
      hero.style.setProperty('--hero-progress',progress.toFixed(3));
      hero.style.setProperty('--hero-drift',(progress*72).toFixed(1)+'px');
    }
    if(story&&shell){
      const r=story.getBoundingClientRect();
      const span=Math.max(1,r.height-window.innerHeight);
      const p=clamp((window.innerHeight*.72-r.top)/span,0,1);
      shell.style.setProperty('--story-progress',p.toFixed(3));
      shell.style.setProperty('--story-progress-pct',(p*100).toFixed(1)+'%');
      if(steps.length){
        const active=Math.min(steps.length-1,Math.floor(p*steps.length));
        steps.forEach((step,i)=>{
          step.classList.toggle('is-current',i===active);
          step.classList.toggle('is-past',i<active);
          if(i===active) step.setAttribute('aria-current','step');
          else step.removeAttribute('aria-current');
        });
        shell.dataset.stageStep=String(Math.min(3,Math.floor(p*4)));
      }
    }
  };
  const onScroll=()=>{if(!frame)frame=requestAnimationFrame(paint)};
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)paint()});
  paint();
  if(!document.querySelector('.vendora-scroll-cue')&&hero&&!reduced){
    const cue=document.createElement('div');
    cue.className='vendora-scroll-cue';
    cue.setAttribute('aria-hidden','true');
    cue.textContent='Scroll to explore';
    hero.append(cue);
  }
  if(reduced){
    steps.forEach(step=>step.classList.add('is-past'));
    return;
  }
  // Touch devices get the same scroll-led depth without pointer-only effects.
  const revealTargets=document.querySelectorAll('.journey-step,.value-card,.trust-card,.connected-item');
  if('IntersectionObserver'in window){
    const io=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },{threshold:.12,rootMargin:'0px 0px -8% 0px'});
    revealTargets.forEach(el=>io.observe(el));
  }
})();