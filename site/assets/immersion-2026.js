(() => {
  'use strict';
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const fine = window.matchMedia?.('(hover:hover) and (pointer:fine)').matches ?? false;
  const body = document.body;
  const clamp = (v,min,max) => Math.max(min,Math.min(max,v));
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!body) return;

  // A restrained, tactile pointer on precision devices. Touch remains native.
  if (fine && !reduce) {
    const cursor = document.createElement('div');
    cursor.className = 'v26-cursor';
    cursor.setAttribute('aria-hidden','true');
    body.append(cursor);
    body.classList.add('v26-has-cursor');
    let x = innerWidth * .5, y = innerHeight * .5, tx = x, ty = y, raf = 0;
    const tick = () => {
      raf = 0;
      x += (tx - x) * .2;
      y += (ty - y) * .2;
      cursor.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
      if (Math.abs(tx-x)+Math.abs(ty-y) > .2) raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', e => {
      tx = e.clientX; ty = e.clientY;
      cursor.classList.add('is-visible');
      if (!raf) raf = requestAnimationFrame(tick);
    }, {passive:true});
    document.addEventListener('pointerleave',()=>cursor.classList.remove('is-visible'));
    document.querySelectorAll('a,button,[role="button"],summary,.catalog-card').forEach(el=>{
      el.addEventListener('pointerenter',()=>cursor.classList.add('is-hover'));
      el.addEventListener('pointerleave',()=>cursor.classList.remove('is-hover'));
    });
  }

  const noise = document.createElement('div');
  noise.className = 'v26-noise';
  noise.setAttribute('aria-hidden','true');
  body.append(noise);

  let lastY = window.scrollY || 0;
  let lastT = performance.now();
  let velocity = 0;
  let scrollFrame = 0;
  const paintMotion = () => {
    scrollFrame = 0;
    const now = performance.now();
    const y = window.scrollY || 0;
    const dt = Math.max(16,now-lastT);
    velocity = (y-lastY)/dt;
    body.style.setProperty('--v26-scroll-velocity',String(clamp(velocity,-2.2,2.2)));
    lastY = y; lastT = now;
  };
  window.addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(paintMotion)},{passive:true});

  const story = document.querySelector('.signal-story');
  const steps = story ? Array.from(story.querySelectorAll('.signal-step')) : [];
  const emitProgress = (progress) => {
    const p = clamp(progress,0,1);
    const step = Math.min(Math.max(steps.length-1,0),Math.floor(p*Math.max(steps.length,1)));
    if (story) story.style.setProperty('--v26-story-progress',p.toFixed(4));
    steps.forEach((node,i)=>{
      node.classList.toggle('is-current',i===step);
      node.classList.toggle('is-active',i===step);
      node.classList.toggle('is-past',i<step);
      if(i===step) node.setAttribute('aria-current','step');
      else node.removeAttribute('aria-current');
    });
    const shell = story?.querySelector('.signal-visual-shell');
    if (shell) {
      shell.dataset.stageStep = String(step);
      shell.style.setProperty('--story-progress',p.toFixed(4));
      shell.style.setProperty('--story-progress-pct',(p*100).toFixed(1)+'%');
    }
    window.dispatchEvent(new CustomEvent('vendora:world-progress',{detail:{progress:p,step}}));
  };

  if (gsap && ScrollTrigger && !reduce) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.config({nullTargetWarn:false});
    gsap.defaults({ease:'power3.out'});

    // First view: typography and image arrive as one composed frame.
    const hero = document.querySelector('.hero-editorial, main>.hero');
    if (hero) {
      const eyebrow = hero.querySelector('.eyebrow,.section-kicker,.kicker');
      const title = hero.querySelector('h1');
      const lead = hero.querySelector('.hero-lead,p');
      const actions = hero.querySelector('.hero-actions,.hero-links');
      const art = hero.querySelector('.hero-art,.hero-image');
      const intro = gsap.timeline({defaults:{duration:1.05,ease:'power4.out'}});
      if (eyebrow) intro.fromTo(eyebrow,{autoAlpha:0,y:22},{autoAlpha:1,y:0},0);
      if (title?.classList.contains('v28-kinetic-title')) {
        const chars = [];
        title.querySelectorAll('.v28-title-line').forEach((line) => {
          const value = line.textContent || '';
          line.replaceChildren();
          Array.from(value).forEach((character) => {
            const span = document.createElement('span');
            span.className = 'v28-char';
            span.textContent = character === ' ' ? '\\u00a0' : character;
            line.append(span);
            chars.push(span);
          });
        });
        intro.fromTo(chars,
          {autoAlpha:0,yPercent:118,rotateX:-68,transformOrigin:'50% 100%'},
          {autoAlpha:1,yPercent:0,rotateX:0,stagger:{each:.026,from:'start'},duration:.92,ease:'power4.out'},.06
        );
      } else if (title) {
        intro.fromTo(title,{autoAlpha:0,y:74,rotateX:-8,transformOrigin:'50% 100%'},{autoAlpha:1,y:0,rotateX:0},.08);
      }
      if (lead) intro.fromTo(lead,{autoAlpha:0,y:24},{autoAlpha:1,y:0},.32);
      if (actions) intro.fromTo(actions,{autoAlpha:0,y:20},{autoAlpha:1,y:0},.46);
      if (art) intro.fromTo(art,{autoAlpha:0,y:40,scale:.96},{autoAlpha:1,y:0,scale:1},.12);
      const image = hero.querySelector('.hero-art-main');
      if (image) gsap.to(image,{yPercent:9,scale:1.12,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:.7}});
    }

    // One shared reveal vocabulary across marketing pages and product workspaces.
    const selectors = [
      '.journey-heading > *','.journey-step','.signal-story-head > *','.v28-marquee','.v28-arch-divider',
      '.full-experience-head > *','.value-card','.trust-card','.connected-item',
      '.retailer-point','.pilot-step','.faq-list details',
      '.subpage-hero .section-kicker','.subpage-hero h1','.subpage-hero> .wrap>p',
      '.route','.step','.evidence article','.investor-card','.tam-market-card',
      '.tam-model','.privacy-block','.brand-cloud .intro > *',
      '.brand-cloud .auth-card','.brand-associate .associate-panel',
      '.brand-console .view.active > .panel','.brand-showcase .route'
    ];
    const nodes = new Set();
    selectors.forEach(sel=>document.querySelectorAll(sel).forEach(n=>{
      if(n.closest('[hidden]') || n.matches('.reveal')) return;
      nodes.add(n);
    }));
    nodes.forEach((node,index)=>{
      node.classList.add('v26-revealed');
      const delay = Math.min(index%5,4)*.055;
      gsap.fromTo(node,{autoAlpha:0,y:34,rotateX:2,transformPerspective:900},{
        autoAlpha:1,y:0,rotateX:0,duration:.95,delay,ease:'power4.out',
        scrollTrigger:{trigger:node,start:'top 88%',once:true}
      });
    });

    // The visual stays anchored while the five chapters scroll past it.
    if (story && steps.length) {
      const state = {progress:0};
      gsap.to(state,{
        progress:1,ease:'none',
        scrollTrigger:{
          trigger:story,start:'top 78%',end:'bottom 72%',scrub:.65,
          onUpdate:self=>emitProgress(self.progress),
          onRefresh:self=>emitProgress(self.progress)
        },
        onUpdate:()=>emitProgress(state.progress)
      });
      steps.forEach((step,index)=>{
        ScrollTrigger.create({
          trigger:step,start:'top 62%',end:'bottom 38%',
          onEnter:()=>window.dispatchEvent(new CustomEvent('vendora:story-step',{detail:{step:index}})),
          onEnterBack:()=>window.dispatchEvent(new CustomEvent('vendora:story-step',{detail:{step:index}}))
        });
      });
    }

    // Depth in the long-form sections; no artificial scroll-jacking.
    document.querySelectorAll('.retailer-photo,.hero-art-main,.showcase-image').forEach(image=>{
      if (image.closest('.hero-editorial')) return;
      gsap.fromTo(image,{yPercent:-5,scale:1.04},{yPercent:5,scale:1.1,ease:'none',
        scrollTrigger:{trigger:image.parentElement||image,start:'top bottom',end:'bottom top',scrub:.8}});
    });

    // Fine-pointer tilt, limited to interactive surfaces.
    if (fine) {
      document.querySelectorAll('.route,.investor-card,.value-card,.trust-card,.catalog-card').forEach(card=>{
        card.addEventListener('pointermove',event=>{
          const r=card.getBoundingClientRect();
          const nx=(event.clientX-r.left)/Math.max(1,r.width)-.5;
          const ny=(event.clientY-r.top)/Math.max(1,r.height)-.5;
          gsap.to(card,{rotateY:nx*4,rotateX:-ny*4,transformPerspective:900,duration:.35,overwrite:true});
        });
        card.addEventListener('pointerleave',()=>gsap.to(card,{rotateX:0,rotateY:0,duration:.55,ease:'power3.out',overwrite:true}));
      });
    }
    requestAnimationFrame(()=>ScrollTrigger.refresh());
    window.addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});
  } else {
    // A stable, fully visible experience when motion is reduced or GSAP cannot load.
    document.querySelectorAll('.reveal,.motion-reveal').forEach(n=>n.classList.add('is-visible'));
    if (story) {
      const update = () => {
        const rect=story.getBoundingClientRect();
        const span=Math.max(1,rect.height-innerHeight);
        emitProgress(clamp((innerHeight*.76-rect.top)/span,0,1));
      };
      window.addEventListener('scroll',update,{passive:true});
      window.addEventListener('resize',update,{passive:true});
      update();
    }
  }

  // Add a scroll invitation to the hero without changing the copy or taking over navigation.
  if (!reduce && heroCueNeeded()) {
    const hero = document.querySelector('.hero-editorial,.brand-showcase .hero');
    if (hero && !hero.querySelector('.v26-scroll-word')) {
      const cue=document.createElement('span');
      cue.className='v26-scroll-word';
      cue.textContent='Scroll to enter the store';
      const parent=hero.querySelector('.hero-foot,.hero-copy')||hero;
      parent.append(cue);
    }
  }
  function heroCueNeeded(){return !!document.querySelector('.hero-editorial,.brand-showcase .hero');}
})();