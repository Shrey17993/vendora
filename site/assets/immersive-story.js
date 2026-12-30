(() => {
  'use strict';
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const nodes = [
    {x:-2.55,y:.62,z:-.15,label:'INTENT',detail:'PHOTO · VOICE · TEXT'},
    {x:-1.28,y:.34,z:.72,label:'PRODUCT',detail:'CATALOGUE IDENTITY'},
    {x:.04,y:.68,z:-.32,label:'VARIANT',detail:'SKU · SIZE · COLOUR'},
    {x:1.38,y:.2,z:.56,label:'BRANCH',detail:'SOURCE · FRESHNESS'},
    {x:2.55,y:-.34,z:-.18,label:'RACK',detail:'VERIFIED DESTINATION'}
  ];
  const edges = [[0,1],[1,2],[2,3],[3,4]];
  const roundRect = (ctx,x,y,w,h,r) => {
    const rr = Math.min(r,w/2,h/2);
    ctx.beginPath();ctx.moveTo(x+rr,y);ctx.arcTo(x+w,y,x+w,y+h,rr);
    ctx.arcTo(x+w,y+h,x,y+h,rr);ctx.arcTo(x,y+h,x,y,rr);ctx.arcTo(x,y,x+w,y,rr);ctx.closePath();
  };
  const initScene = (canvas) => {
    const ctx = canvas.getContext('2d',{alpha:true,desynchronized:true});
    if(!ctx) return;
    const shell=canvas.closest('.signal-visual-shell')||canvas.parentElement;
    const hero=canvas.classList.contains('hero-spatial-canvas');
    let width=0,height=0,dpr=1,active=4,visible=true,raf=0,px=0,py=0,last=0;
    const resize=()=>{
      const rect=canvas.getBoundingClientRect();
      width=Math.max(1,rect.width);height=Math.max(1,rect.height);
      dpr=Math.min(1.6,window.devicePixelRatio||1);
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      draw(reduceMotion?0:performance.now());
    };
    const rotatePoint=(p,ry,rx)=>{
      const x=p.x*Math.cos(ry)-p.z*Math.sin(ry);
      const z=p.x*Math.sin(ry)+p.z*Math.cos(ry);
      return {x,y:p.y*Math.cos(rx)-z*Math.sin(rx),z:p.y*Math.sin(rx)+z*Math.cos(rx)};
    };
    const project=(p,ry,rx,scale,cx,cy)=>{
      const q=rotatePoint(p,ry,rx);
      const perspective=5.5/(5.5+q.z*.24);
      return {x:cx+q.x*scale*perspective,y:cy-q.y*scale*perspective,z:q.z};
    };
    const line3=(a,b,ry,rx,scale,cx,cy)=>{
      const A=project(a,ry,rx,scale,cx,cy),B=project(b,ry,rx,scale,cx,cy);
      ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(B.x,B.y);return {A,B};
    };
    const drawRack=(ry,rx,scale,cx,cy,step)=>{
      const x=2.5,z=-.08,y=-.96,w=.74,d=.52,h=1.25;
      const corners=[
        {x:x-w,y,z:z-d},{x:x+w,y,z:z-d},{x:x+w,y:y+h,z:z-d},{x:x-w,y:y+h,z:z-d},
        {x:x-w,y,z:z+d},{x:x+w,y,z:z+d},{x:x+w,y:y+h,z:z+d},{x:x-w,y:y+h,z:z+d}
      ];
      const links=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
      ctx.save();ctx.lineWidth=1;
      links.forEach((pair)=>{
        const result=line3(corners[pair[0]],corners[pair[1]],ry,rx,scale,cx,cy);
        ctx.strokeStyle='rgba(220,198,151,.46)';ctx.shadowColor='rgba(217,238,141,.18)';ctx.shadowBlur=5;ctx.stroke();
      });
      for(let shelf=1;shelf<=3;shelf++){
        const yy=y+(h/4)*shelf;
        const a={x:x-w,y:yy,z:z-d},b={x:x+w,y:yy,z:z-d};
        line3(a,b,ry,rx,scale,cx,cy);ctx.strokeStyle=(step>=3&&shelf===2)?'rgba(217,238,141,.9)':'rgba(215,180,125,.36)';ctx.lineWidth=(step>=3&&shelf===2)?2:1;ctx.stroke();
      }
      ctx.restore();
    };
    const drawGarment=(x,y,alpha)=>{
      ctx.save();ctx.translate(x,y);ctx.globalAlpha=alpha;
      ctx.shadowColor='rgba(217,238,141,.24)';ctx.shadowBlur=18;
      const grad=ctx.createLinearGradient(-19,0,22,45);grad.addColorStop(0,'#bda27d');grad.addColorStop(.5,'#eee0bd');grad.addColorStop(1,'#8fa078');
      ctx.fillStyle=grad;ctx.beginPath();
      ctx.moveTo(-12,-22);ctx.lineTo(-6,-24);ctx.lineTo(0,-17);ctx.lineTo(6,-24);ctx.lineTo(13,-22);ctx.lineTo(23,-8);ctx.lineTo(16,-2);ctx.lineTo(11,-8);ctx.lineTo(11,25);ctx.lineTo(-11,25);ctx.lineTo(-11,-8);ctx.lineTo(-16,-2);ctx.lineTo(-23,-8);ctx.closePath();ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,.36)';ctx.lineWidth=.8;ctx.stroke();
      ctx.restore();
    };
    const draw=(now)=>{
      if(!width||!height)return;
      const time=reduceMotion?0:now*.00022;
      const ry=.32+Math.sin(time*.7)*.075+px*.13;
      const rx=-.17+Math.cos(time*.53)*.025+py*.08;
      const scale=Math.min(width*.155,height*.205);
      const cx=width*(hero?.5:.51),cy=height*(hero?.5:.53);
      ctx.clearRect(0,0,width,height);
      const aura=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(width,height)*.55);
      aura.addColorStop(0,'rgba(217,238,141,.11)');aura.addColorStop(.48,'rgba(215,180,125,.035)');aura.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=aura;ctx.fillRect(0,0,width,height);
      // Perspective floor grid: a real spatial reference, not a decorative particle wash.
      ctx.save();ctx.lineWidth=.65;ctx.strokeStyle='rgba(217,238,141,.105)';
      for(let i=-4;i<=4;i++){
        line3({x:i*.72,y:-1.14,z:-2.4},{x:i*.72,y:-1.14,z:3.1},ry,rx,scale,cx,cy);ctx.stroke();
        line3({x:-3.2,y:-1.14,z:i*.72},{x:3.2,y:-1.14,z:i*.72},ry,rx,scale,cx,cy);ctx.stroke();
      }
      ctx.restore();
      // Curved orbital rings around the product / variant centre.
      ctx.save();ctx.lineWidth=.8;ctx.strokeStyle='rgba(217,238,141,.25)';
      for(let ring=0;ring<2;ring++){
        ctx.beginPath();
        for(let i=0;i<=100;i++){
          const a=(i/100)*Math.PI*2;
          const p={x:Math.cos(a)*(1.04+ring*.18),y:.42+Math.sin(a)*(.27+ring*.055),z:Math.sin(a)*(1.05+ring*.18)};
          const q=project(p,ry,rx,scale,cx,cy);
          if(i===0)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y);
        }
        ctx.stroke();
      }
      ctx.restore();
      // Rack volume sits at the end of the data path.
      drawRack(ry,rx,scale,cx,cy,active);
      // Connected path, with a restrained travelling signal.
      edges.forEach((edge,index)=>{
        const a=nodes[edge[0]],b=nodes[edge[1]];
        const lit=index<active;
        ctx.save();ctx.lineWidth=lit?1.65:0.9;ctx.strokeStyle=lit?'rgba(217,238,141,.72)':'rgba(215,180,125,.2)';ctx.shadowColor=lit?'rgba(217,238,141,.42)':'transparent';ctx.shadowBlur=lit?8:0;
        const A=project(a,ry,rx,scale,cx,cy),B=project(b,ry,rx,scale,cx,cy);
        ctx.beginPath();ctx.moveTo(A.x,A.y);
        const cp1=project({x:a.x*.65+b.x*.35,y:a.y+.32,z:a.z*.65+b.z*.35},ry,rx,scale,cx,cy);
        const cp2=project({x:a.x*.35+b.x*.65,y:b.y+.32,z:a.z*.35+b.z*.65},ry,rx,scale,cx,cy);
        ctx.bezierCurveTo(cp1.x,cp1.y,cp2.x,cp2.y,B.x,B.y);ctx.stroke();ctx.restore();
        if(lit&&!reduceMotion){
          const phase=(time*1.2+index*.27)%1;
          const t=phase,mt=1-t;
          const pxp=mt*mt*mt*A.x+3*mt*mt*t*cp1.x+3*mt*t*t*cp2.x+t*t*t*B.x;
          const pyp=mt*mt*mt*A.y+3*mt*mt*t*cp1.y+3*mt*t*t*cp2.y+t*t*t*B.y;
          ctx.save();ctx.beginPath();ctx.arc(pxp,pyp,2.1,0,Math.PI*2);ctx.fillStyle='#e8f3bd';ctx.shadowColor='#d9ee8d';ctx.shadowBlur=13;ctx.fill();ctx.restore();
        }
      });
      // The product identity tile floats above the graph.
      const cardPoint=project({x:-.42,y:1.24,z:.34},ry,rx,scale,cx,cy);
      ctx.save();ctx.translate(cardPoint.x,cardPoint.y);ctx.rotate(-.045);
      const cardW=hero?120:140,cardH=hero?68:76;
      ctx.shadowColor='rgba(0,0,0,.32)';ctx.shadowBlur=19;ctx.shadowOffsetY=9;
      roundRect(ctx,-cardW/2,-cardH/2,cardW,cardH,4);ctx.fillStyle='rgba(8,20,13,.86)';ctx.fill();
      ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle='rgba(217,238,141,.55)';ctx.lineWidth=.8;ctx.stroke();
      ctx.fillStyle='#d9ee8d';ctx.font='700 6px DM Sans, sans-serif';ctx.textAlign='left';ctx.fillText('V / PRODUCT IDENTITY',-cardW/2+10,-cardH/2+14);
      ctx.fillStyle='#f4f0e6';ctx.font='500 10px Georgia,serif';ctx.fillText('Pastel embroidered',-cardW/2+10,-cardH/2+31);ctx.fillText('kurta · SKU / M',-cardW/2+10,-cardH/2+44);
      ctx.fillStyle='#aab9a3';ctx.font='6px DM Sans, sans-serif';ctx.fillText('VARIANT CONTEXT PRESERVED',-cardW/2+10,cardH/2-9);
      ctx.restore();
      // Nodes and their captions.
      nodes.forEach((node,index)=>{
        const p=project(node,ry,rx,scale,cx,cy);
        const isLit=index<=active,rad=index===4?5.2:4.2;
        ctx.save();
        const glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,rad*5);
        glow.addColorStop(0,isLit?'rgba(217,238,141,.36)':'rgba(215,180,125,.12)');glow.addColorStop(1,'rgba(217,238,141,0)');
        ctx.fillStyle=glow;ctx.beginPath();ctx.arc(p.x,p.y,rad*5,0,Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.arc(p.x,p.y,rad,0,Math.PI*2);ctx.fillStyle=isLit?'#d9ee8d':'#a18b66';ctx.shadowColor=isLit?'#d9ee8d':'transparent';ctx.shadowBlur=isLit?16:0;ctx.fill();
        ctx.strokeStyle='rgba(250,245,226,.72)';ctx.lineWidth=.8;ctx.stroke();
        if(!hero){
          ctx.textAlign=index===0?'left':(index===4?'right':'center');
          ctx.font='700 7px DM Sans, sans-serif';ctx.fillStyle=isLit?'#eef4d9':'#8e9b88';
          const labelY=p.y+(index===4?20:-13),labelX=p.x+(index===0?9:(index===4?-9:0));
          ctx.fillText(node.label,labelX,labelY);
          ctx.font='6px DM Sans, sans-serif';ctx.fillStyle='#8e9b88';ctx.fillText(node.detail,labelX,labelY+10);
        }
        ctx.restore();
      });
      // Small depth points, deliberately sparse.
      for(let i=0;i<22;i++){
        const a=i*2.399+time*.12,rad=2.8+(i%5)*.45;
        const x=cx+Math.cos(a)*scale*rad,y=cy+Math.sin(a*1.31)*scale*.74;
        ctx.fillStyle='rgba(220,233,192,'+(0.12+(i%3)*.035)+')';ctx.fillRect(x,y,1,1);
      }
      if(!hero){
        ctx.save();ctx.textAlign='left';ctx.fillStyle='rgba(217,238,141,.74)';ctx.font='700 7px DM Sans,sans-serif';ctx.fillText('PRODUCT → STORE GRAPH',26,height-71);
        ctx.fillStyle='rgba(174,188,169,.72)';ctx.font='6px DM Sans,sans-serif';ctx.fillText('IDENTITY / SIGNAL / LOCATION / HUMAN VERIFICATION',26,height-58);ctx.restore();
      }
    };
    const loop=(now)=>{
      raf=0;
      if(!visible||document.hidden)return;
      if(!reduceMotion&&now-last>28){draw(now);last=now;}
      if(!reduceMotion)raf=requestAnimationFrame(loop);
    };
    const start=()=>{if(!visible||document.hidden||raf||reduceMotion)return;raf=requestAnimationFrame(loop);};
    const observer=new IntersectionObserver((entries)=>{
      visible=entries.some(entry=>entry.isIntersecting);
      if(visible){draw(reduceMotion?0:performance.now());start();}
      else if(raf){cancelAnimationFrame(raf);raf=0;}
    },{threshold:.05});
    observer.observe(canvas);
    if(finePointer&&shell){
      shell.addEventListener('pointermove',(event)=>{
        const rect=shell.getBoundingClientRect();
        px=clamp((event.clientX-rect.left)/rect.width-.5,-.5,.5);
        py=clamp((event.clientY-rect.top)/rect.height-.5,-.5,.5);
        if(!raf)start();
      },{passive:true});
      shell.addEventListener('pointerleave',()=>{px=0;py=0;if(!raf)start();});
    }
    if(shell&&shell.classList.contains('signal-visual-shell')){
      const setActive=(n)=>{active=clamp(n,0,4);shell.dataset.stageStep=String(active);draw(reduceMotion?0:performance.now());};
      setActive(Number(shell.dataset.stageStep||0));
      window.addEventListener('vendora:story-step',(event)=>setActive(event.detail&&Number.isFinite(event.detail.step)?event.detail.step:0));
    }
    if('ResizeObserver'in window){const ro=new ResizeObserver(resize);ro.observe(canvas.parentElement);}
    else window.addEventListener('resize',resize,{passive:true});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)start();});
    resize();start();
  };
  document.querySelectorAll('[data-vendora-scene]').forEach(initScene);
  const steps=Array.from(document.querySelectorAll('[data-signal-step]'));
  const shell=document.querySelector('.signal-visual-shell');
  const progress=document.querySelector('[data-signal-progress]');
  const activate=(step)=>{
    const n=clamp(Number(step)||0,0,4);
    steps.forEach((item)=>item.classList.toggle('is-active',Number(item.dataset.signalStep)===n));
    if(shell)shell.dataset.stageStep=String(n);
    if(progress)progress.style.width=((n+1)/5*100)+'%';
    window.dispatchEvent(new CustomEvent('vendora:story-step',{detail:{step:n}}));
  };
  if(steps.length){
    if('IntersectionObserver'in window){
      const io=new IntersectionObserver((entries)=>{
        entries.forEach((entry)=>{if(entry.isIntersecting)activate(entry.target.dataset.signalStep);});
      },{rootMargin:'-44% 0px -44% 0px',threshold:0});
      steps.forEach((step)=>io.observe(step));
    }else activate(0);
  }
})();