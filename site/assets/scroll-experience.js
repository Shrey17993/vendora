(() => {
  'use strict';
  const body=document.body;
  const main=document.querySelector('main');
  if(!body||!main||body.dataset.scrollExperience==='off') return;

  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
  const page=body.dataset.vendoraPage||(
    body.classList.contains('brand-home')?'home':
    body.classList.contains('brand-showcase')?'showcase':
    body.classList.contains('brand-investors')?'investors':
    body.classList.contains('brand-kiosk')?'kiosk':'site'
  );
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const clean=(value)=>String(value||'').replace(/\s+/g,' ').trim();
  const canObserve='IntersectionObserver' in window;

  // Reuse the existing reading-progress bar where present.
  let progress=document.getElementById('vendora-scroll-progress');
  if(!progress){
    progress=document.createElement('div');
    progress.id='vendora-scroll-progress';
    progress.setAttribute('aria-hidden','true');
    progress.append(document.createElement('span'));
    body.append(progress);
  }
  let fill=progress.querySelector('span');
  if(!fill){fill=document.createElement('span');progress.append(fill);}

  const curatedChapterSelectors={
    home:[
      ['#top','THE PROMISE'],
      ['#platform','THE STORE GRAPH'],
      ['#experience','LIVE WALKTHROUGH'],
      ['#difference','THE HANDOFF'],
      ['#capabilities','OPERATING LAYER'],
      ['#pilot','FIRST-STORE PILOT']
    ],
    investors:[
      ['.subpage-hero','THE THESIS'],
      ['.subpage-content','THE WEDGE'],
      ['.subpage-content > .investor-expansion[aria-labelledby="expansion-title"]','NETWORK PATH'],
      ['.investor-market','INDIA MARKET'],
      ['.model-section','COMMERCIAL MODEL'],
      ['.investor-risk-grid','EXECUTION RISKS']
    ],
    showcase:[
      ['main > .hero','THE PRODUCT'],
      ['.routes','CHOOSE THE JOURNEY','section'],
      ['#journey','THE FIVE-MINUTE TOUR'],
      ['.evidence','WHAT IS REAL TODAY','section']
    ]
  };
  const getDirectChapters=()=>{
    const curated=(curatedChapterSelectors[page]||[]).map(([selector,label,container])=>{
      const match=main.querySelector(selector);
      const node=container?match?.closest(container):match;
      if(!node||node.hidden||node.closest('[hidden]'))return null;
      node.dataset.scrollLabel=label;
      return node;
    }).filter((node,index,nodes)=>node&&nodes.indexOf(node)===index);
    if(curated.length>=2)return curated;
    if(body.classList.contains('brand-kiosk'))return [];
    const found=Array.from(main.children).filter(node=>{
      if(node.hidden||node.hasAttribute('hidden')||node.getAttribute('aria-hidden')==='true')return false;
      if(node.tagName==='SECTION')return true;
      return node.classList.contains('pilot')||node.classList.contains('investor-risk-grid');
    });
    if(found.length>=2)return found;
    if(body.classList.contains('brand-early-access')){
      return ['.intro','.pilot-grid'].map(sel=>main.querySelector(sel)).filter(Boolean);
    }
    if(body.classList.contains('brand-cloud')){
      return ['.intro','.auth-card','.readiness-panel','.grid'].map(sel=>main.querySelector(sel)).filter(Boolean);
    }
    return found;
  };

  let chapters=getDirectChapters();
  chapters=chapters.filter((node,index)=>chapters.indexOf(node)===index);
  chapters.forEach((node,index)=>{
    node.classList.add('se-chapter');
    node.style.setProperty('--se-chapter-index',String(index+1));
    if(!node.id)node.id='vendora-chapter-'+(index+1);
  });

  const chapterTitle=(node,index)=>{
    const heading=node.querySelector('h1,h2,h3,.section-title,.section-kicker,.kicker,.eyebrow');
    return clean(node.dataset.scrollLabel)||clean(heading?.textContent)||('Chapter '+String(index+1).padStart(2,'0'));
  };

  let rail=null,railButtons=[],count=null;
  const railEligible=chapters.length>=4&&['home','showcase','investors'].includes(page);
  if(railEligible){
    rail=document.createElement('nav');
    rail.className='se-chapter-rail';
    rail.setAttribute('aria-label','Page chapters');
    railButtons=chapters.map((chapter,index)=>{
      const button=document.createElement('button');
      button.type='button';
      const number=String(index+1).padStart(2,'0');
      const label=chapterTitle(chapter,index);
      button.setAttribute('aria-label','Go to chapter '+number+': '+label);
      button.title=label;
      const text=document.createElement('span');
      text.textContent=number+' / '+label;
      button.append(text);
      button.addEventListener('click',()=>{
        chapter.scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'});
      });
      button.addEventListener('keydown',event=>{
        const current=railButtons.indexOf(button);
        let next=current;
        if(event.key==='ArrowDown'||event.key==='ArrowRight')next=Math.min(railButtons.length-1,current+1);
        else if(event.key==='ArrowUp'||event.key==='ArrowLeft')next=Math.max(0,current-1);
        else if(event.key==='Home')next=0;
        else if(event.key==='End')next=railButtons.length-1;
        else return;
        event.preventDefault();
        railButtons[next]?.focus();
      });
      rail.append(button);
      return button;
    });
    body.append(rail);
    count=document.createElement('div');
    count.className='se-scroll-count';
    count.setAttribute('aria-hidden','true');
    count.innerHTML='<b>01</b> / '+String(chapters.length).padStart(2,'0');
    body.append(count);
  }

  const revealObserver=canObserve&&!reduced?new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      entry.target.classList.add('se-visible','is-visible');
      revealObserver.unobserve(entry.target);
    });
  },{threshold:.12,rootMargin:'0px 0px -7% 0px'}):null;

  const revealSet=new WeakSet();
  const attachReveal=(node,{image=false,delay=0}={})=>{
    if(!(node instanceof Element)||revealSet.has(node)||node.closest('[hidden]')||node.hidden)return;
    revealSet.add(node);
    node.classList.add('se-reveal');
    if(image)node.classList.add('se-image-reveal');
    node.style.setProperty('--se-delay',Math.min(280,delay)+'ms');
    if(reduced||!revealObserver)node.classList.add('se-visible','is-visible');
    else revealObserver.observe(node);
  };

  const heroRevealSelectors=(window.gsap&&window.ScrollTrigger)?[]:[
    '.hero-copy > *','.hero-art','.hero-image','.subpage-hero .wrap > *',
    'main > .hero h1','main > section.hero h1'
  ];
  const revealSelectors=[
    ...heroRevealSelectors,
    'main > section > .wrap > .section-head > *',
    'main > section > .wrap > .section-title',
    'main > section > .wrap > .section-intro',
    'main > section h2','main > section h3','.reveal','.motion-reveal',
    '.journey-heading > *','.signal-story-head > *','.full-experience-head > *',
    '.route','.step','.evidence article','.investor-card','.tam-market-card','.sample-product','.catalog-card','.sample-results-grid',
    '.tam-model','.tam-definitions article','.investor-risk-grid > div',
    '.value-card','.trust-card','.capability-card','.pilot-step','.faq-list details',
    '.problem-metric','.retailer-point','.retailer-photo','.retailer-copy',
    '.brand-early-access .intro > *','.brand-early-access .pilot-grid > *',
    '.brand-cloud .intro > *','.brand-cloud .auth-card','.brand-cloud .readiness-panel',
    '.brand-cloud .grid > .panel','.brand-console .headrow > *',
    '.brand-console .view.active > .panel','.brand-associate .hero > *',
    '.brand-associate .layout > .panel','.brand-kiosk .kiosk-attract > *',
    '.brand-kiosk .kiosk-style-journal','.brand-kiosk .studio-shell'
  ];
  const enhance=()=>{
    const nodes=new Set();
    revealSelectors.forEach(selector=>{
      document.querySelectorAll(selector).forEach(node=>{
        if(node.closest('[hidden]')||node.closest('[aria-hidden="true"]'))return;
        nodes.add(node);
      });
    });
    nodes.forEach(node=>{
      const siblings=node.parentElement?Array.from(node.parentElement.children):[];
      attachReveal(node,{image:node.matches('.hero-art,.hero-image,.retailer-photo'),delay:Math.max(0,siblings.indexOf(node))*58});
    });
  };

  if(!reduced)body.classList.add('se-motion-ready');
  enhance();

  // Newly opened workflow panels receive the same reveal without hiding them beforehand.
  if('MutationObserver' in window){
    const mutations=new MutationObserver(items=>{
      if(items.some(item=>item.type==='childList'||item.attributeName==='hidden'))enhance();
    });
    mutations.observe(main,{subtree:true,attributes:true,attributeFilter:['hidden']});
  }

  const drawTracks=[
    ...document.querySelectorAll('.journey-five,.brand-showcase .steps,.brand-home .value-grid,.brand-investors .investor-cards,.brand-investors .tam-market-grid')
  ];
  drawTracks.forEach(node=>node.classList.add('se-draw-track'));

  let activeIndex=0,frame=0,lastActive=-1;
  const update=()=>{
    frame=0;
    const y=window.scrollY||window.pageYOffset||0;
    const height=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
    const total=clamp(y/height,0,1);
    fill.style.width=(total*100).toFixed(2)+'%';
    const vh=Math.max(1,window.innerHeight);

    let found=-1;
    chapters.forEach((chapter,index)=>{
      const rect=chapter.getBoundingClientRect();
      const start=vh*.82;
      const end=-rect.height*.18;
      const progress=clamp((start-rect.top)/Math.max(1,start-end),0,1);
      chapter.style.setProperty('--se-chapter-progress',progress.toFixed(4));
      if(rect.top<=vh*.48&&rect.bottom>vh*.48)found=index;
    });
    if(found<0){
      const nearest=chapters.findIndex(chapter=>chapter.getBoundingClientRect().bottom>vh*.48);
      found=nearest<0?Math.max(0,chapters.length-1):nearest;
    }
    activeIndex=clamp(found,0,Math.max(0,chapters.length-1));
    if(activeIndex!==lastActive){
      railButtons.forEach((button,index)=>{
        if(index===activeIndex)button.setAttribute('aria-current','step');
        else button.removeAttribute('aria-current');
      });
      if(count)count.innerHTML='<b>'+String(activeIndex+1).padStart(2,'0')+'</b> / '+String(chapters.length).padStart(2,'0');
      lastActive=activeIndex;
    }
    drawTracks.forEach(node=>{
      const rect=node.getBoundingClientRect();
      const p=clamp((vh*.86-rect.top)/Math.max(1,vh*.86+rect.height*.12),0,1);
      node.style.setProperty('--se-line-progress',(p*100).toFixed(2)+'%');
    });
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('pageshow',schedule,{passive:true});
  if('ResizeObserver'in window){
    const resizeObserver=new ResizeObserver(schedule);
    resizeObserver.observe(document.documentElement);
  }
  update();

  window.addEventListener('vendora:motion-toggle',event=>{
    const paused=Boolean(event.detail?.paused);
    body.classList.toggle('se-motion-paused',paused);
  });
})();
