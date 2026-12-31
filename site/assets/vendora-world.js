(() => {
"use strict";
const threeUrl="https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js";
const hosts=Array.from(document.querySelectorAll(".signal-visual-shell,.hero-art"));
let started=false,loading=false,observer=null;
const mode=()=>window.VENDORAExperience?.getEffectiveMode?.()||"immersive";
const startWorld=()=>{
 if(started||loading||mode()==="lightweight"||!hosts.length)return;
 loading=true;observer?.disconnect();
 import(threeUrl).then(THREE=>{
  loading=false;if(mode()==="lightweight")return;started=true;
  const buildWorld=()=>{

  'use strict';
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const mobile = window.matchMedia?.('(max-width: 680px)').matches ?? false;
  const fine = window.matchMedia?.('(hover:hover) and (pointer:fine)').matches ?? false;
  const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
  const smooth = (a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};

  const mat = (color, metalness=0.1, roughness=.42, emissive=0x000000, intensity=0) =>
    new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:intensity});
  const cylinder = (radius,height,material,segments=20) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,height,segments),material);
    mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
  };
  const addTube = (parent, points, radius, material, tubular=80) => {
    const curve = new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve,tubular,radius,8,false),material);
    parent.add(mesh);return {mesh,curve};
  };
  const makeGarment = (scale=1) => {
    const group = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(-.34,1.03);
    shape.lineTo(-.18,1.17);
    shape.lineTo(-.08,1.12);
    shape.lineTo(0,1.03);
    shape.lineTo(.08,1.12);
    shape.lineTo(.18,1.17);
    shape.lineTo(.34,1.03);
    shape.lineTo(.67,.62);
    shape.lineTo(.52,.40);
    shape.lineTo(.39,.51);
    shape.lineTo(.39,-.91);
    shape.lineTo(-.39,-.91);
    shape.lineTo(-.39,.51);
    shape.lineTo(-.52,.40);
    shape.lineTo(-.67,.62);
    shape.closePath();
    const neck = new THREE.Path();
    neck.absellipse(0,1.055,.145,.105,0,Math.PI*2,true);
    shape.holes.push(neck);
    const geo = new THREE.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.035,bevelThickness:.025,curveSegments:14});
    geo.translate(0,0,-.06);
    const cloth = new THREE.Mesh(geo,new THREE.MeshPhysicalMaterial({
      color:0xd3c9b8,metalness:.08,roughness:.38,clearcoat:.28,clearcoatRoughness:.6
    }));
    cloth.castShadow=true;cloth.receiveShadow=true;group.add(cloth);

    const seamMat = new THREE.LineBasicMaterial({color:0x8b7967,transparent:true,opacity:.82});
    const seamPoints = [
      [-.34,1.02,.075],[-.52,.57,.075],[-.39,.46,.075],[-.39,-.82,.075],
      [0,-.82,.075],[.39,-.82,.075],[.39,.46,.075],[.52,.57,.075],[.34,1.02,.075]
    ].map(p=>new THREE.Vector3(...p));
    const seam = new THREE.Line(new THREE.BufferGeometry().setFromPoints(seamPoints),seamMat);
    group.add(seam);
    const buttonMat = mat(0x887662,.25,.3,0x35241f,.24);
    for(let i=0;i<4;i++){
      const button = new THREE.Mesh(new THREE.SphereGeometry(.025,12,10),buttonMat);
      button.position.set(0,.52-i*.23,.092);group.add(button);
    }
    const collar = new THREE.Mesh(new THREE.TorusGeometry(.145,.012,8,44),mat(0xf0e8dc,.12,.5));
    collar.position.set(0,1.055,.086);group.add(collar);
    group.scale.setScalar(scale);
    return group;
  };

  const makeHanger = () => {
    const group = new THREE.Group();
    const hangerMat = mat(0xb3a998,.78,.24);
    addTube(group,[[-.55,1.14,0],[-.31,1.29,0],[0,1.42,0],[.31,1.29,0],[.55,1.14,0]],.018,hangerMat,56);
    addTube(group,[[0,1.42,0],[0,1.58,0],[.06,1.68,0],[.16,1.63,0]],.014,hangerMat,26);
    return group;
  };

  const makeRack = () => {
    const group = new THREE.Group();
    const steel = mat(0x71685c,.82,.25,0x29231e,.28);
    const glow = new THREE.MeshStandardMaterial({color:0x8a745b,metalness:.48,roughness:.24,emissive:0x443328,emissiveIntensity:.8});
    const left=-.98,right=.98,bottom=-1.2,top=1.56;
    [-.98,.98].forEach(x=>{
      const post=cylinder(.027,2.92,steel,24);post.position.set(x,.18,-.1);group.add(post);
      const foot=cylinder(.055,.04,steel,18);foot.rotation.x=Math.PI/2;foot.position.set(x,-1.28,-.1);group.add(foot);
    });
    const rail=cylinder(.025,2.12,glow,24);rail.rotation.z=Math.PI/2;rail.position.set(0,top,-.1);group.add(rail);
    [-.98,.98].forEach(x=>{
      const cap=new THREE.Mesh(new THREE.SphereGeometry(.045,16,12),glow);cap.position.set(x,top,-.1);group.add(cap);
    });
    for(let i=0;i<3;i++){
      const shelf=cylinder(.018,1.95,steel,16);shelf.rotation.z=Math.PI/2;shelf.position.set(0,-.35+i*.44,-.12);group.add(shelf);
    }
    const rackGlow = new THREE.Mesh(new THREE.BoxGeometry(1.7,.035,.12),new THREE.MeshBasicMaterial({color:0x8a745b,transparent:true,opacity:.05}));
    rackGlow.position.set(0,top-.13,-.08);group.add(rackGlow);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(2.2,2.8),new THREE.MeshBasicMaterial({color:0x332d26,transparent:true,opacity:.24,side:THREE.DoubleSide}));
    back.position.set(0,.15,-.36);group.add(back);
    return {group,rackGlow,glow};
  };

  const makeParticles = (scene,count=260) => {
    const positions=new Float32Array(count*3);
    const speeds=new Float32Array(count);
    for(let i=0;i<count;i++){
      positions[i*3]=(Math.random()-.5)*8;
      positions[i*3+1]=(Math.random()-.5)*5;
      positions[i*3+2]=(Math.random()-.5)*3-1;
      speeds[i]=.15+Math.random()*.8;
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(positions,3));
    const points=new THREE.Points(geo,new THREE.PointsMaterial({color:0x9d927f,size:.018,transparent:true,opacity:.48,depthWrite:false,sizeAttenuation:true}));
    scene.add(points);
    return {points,speeds};
  };


  // A compact store floor makes the product-to-rack route feel like a real branch.
  const makeStoreFloor = (scene) => {
    const group=new THREE.Group();
    const floorMaterial=new THREE.MeshStandardMaterial({color:0x292520,metalness:.46,roughness:.52});
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(6.5,3.85),floorMaterial);
    floor.rotation.x=-Math.PI/2;floor.position.set(0,-1.285,-.38);floor.receiveShadow=true;group.add(floor);
    const edgeMaterial=new THREE.MeshBasicMaterial({color:0x86745f,transparent:true,opacity:.52});
    const edges=[
      [6.48,.014,0,-2.3],[6.48,.014,0,1.54],
      [.014,3.84,-3.24,-.38],[.014,3.84,3.24,-.38]
    ];
    edges.forEach(([w,d,x,z])=>{const line=new THREE.Mesh(new THREE.BoxGeometry(w,.008,d),edgeMaterial);line.position.set(x,-1.272,z);group.add(line);});
    const laneMaterial=new THREE.MeshBasicMaterial({color:0x74634f,transparent:true,opacity:.34});
    [-2.35,-1.42,-.48,.48,1.42,2.35].forEach(x=>{const lane=new THREE.Mesh(new THREE.BoxGeometry(.012,.006,3.35),laneMaterial);lane.position.set(x,-1.271,-.38);group.add(lane);});
    [-1.67,-.72,.23,1.18].forEach(z=>{const cross=new THREE.Mesh(new THREE.BoxGeometry(6.18,.006,.012),laneMaterial);cross.position.set(0,-1.271,z);group.add(cross);});
    const islandMaterial=new THREE.MeshStandardMaterial({color:0x40392f,metalness:.58,roughness:.34,emissive:0x27221d,emissiveIntensity:.36});
    const islandTopMaterial=new THREE.MeshStandardMaterial({color:0x786a57,metalness:.72,roughness:.27,emissive:0x3c2f27,emissiveIntensity:.24});
    const ledMaterialA=new THREE.MeshBasicMaterial({color:0x8a745b,transparent:true,opacity:.34});
    const ledMaterialB=new THREE.MeshBasicMaterial({color:0x9b8264,transparent:true,opacity:.62});
    const islands=[[-2.35,-1.52],[-.75,-1.52],[.85,-1.52],[-2.35,.76],[-.75,.76],[.85,.76]];
    islands.forEach(([x,z],index)=>{
      const base=new THREE.Mesh(new THREE.BoxGeometry(.72,.2,.56),islandMaterial);base.position.set(x,-1.17,z);group.add(base);
      const cap=new THREE.Mesh(new THREE.BoxGeometry(.75,.025,.59),islandTopMaterial);cap.position.set(x,-1.055,z);group.add(cap);
      const led=new THREE.Mesh(new THREE.BoxGeometry(.68,.012,.014),index%2?ledMaterialB:ledMaterialA);led.position.set(x,-1.038,z+.28);group.add(led);
    });
    const marker=(x,z,color)=>{
      const node=new THREE.Group();
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.15,.012,8,48),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.92}));
      ring.rotation.x=-Math.PI/2;ring.position.y=-1.25;
      const core=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,.035,20),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:1.05,metalness:.25,roughness:.25}));
      core.position.y=-1.24;
      const beacon=new THREE.Mesh(new THREE.CylinderGeometry(.012,.035,.36,12),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.34}));
      beacon.position.y=-1.06;node.add(ring,core,beacon);node.position.set(x,0,z);group.add(node);
      return {node,ring,beacon};
    };
    const entrance=marker(-2.82,1.16,0x9b8264);
    const destination=marker(2.63,-1.05,0x604840);
    const makeTag=(title,subtitle,color)=>{
      const canvas=document.createElement('canvas');
      canvas.width=512;canvas.height=128;
      const ctx=canvas.getContext('2d');
      if(!ctx)return null;
      const radius=18;
      ctx.beginPath();ctx.moveTo(radius,0);ctx.lineTo(512-radius,0);ctx.quadraticCurveTo(512,0,512,radius);
      ctx.lineTo(512,128-radius);ctx.quadraticCurveTo(512,128,512-radius,128);ctx.lineTo(radius,128);
      ctx.quadraticCurveTo(0,128,0,128-radius);ctx.lineTo(0,radius);ctx.quadraticCurveTo(0,0,radius,0);ctx.closePath();
      ctx.fillStyle='rgba(35,31,27,.9)';ctx.fill();
      ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke();
      ctx.fillStyle=color;ctx.font='700 31px Arial,sans-serif';ctx.textBaseline='middle';
      ctx.fillText(title,26,43);
      ctx.fillStyle='#f0e8dc';ctx.font='500 19px Arial,sans-serif';
      ctx.fillText(subtitle,26,88);
      const texture=new THREE.CanvasTexture(canvas);
      texture.colorSpace=THREE.SRGBColorSpace;
      const material=new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false,opacity:.88});
      const sprite=new THREE.Sprite(material);
      sprite.scale.set(1.05,.265,1);sprite.renderOrder=6;
      group.add(sprite);
      return {sprite,material,texture};
    };
    const tags=[
      makeTag('ENTRY','START / FLOOR 01','#c5b6a3'),
      makeTag('AISLE 04','ZONE B03 / MAIN PATH','#c5b6a3'),
      makeTag('RACK 03','DESTINATION / VERIFIED MAP','#c5b6a3')
    ].filter(Boolean);
    tags[0]?.sprite.position.set(-2.18,-.79,1.14);
    tags[1]?.sprite.position.set(-.18,-.79,.68);
    tags[2]?.sprite.position.set(2.1,-.76,-1.37);
    const points=[[-2.82,-1.245,1.16],[-2.15,-1.242,1.16],[-1.62,-1.242,.72],[-.72,-1.242,.72],[.22,-1.242,.72],[1.08,-1.242,.15],[1.82,-1.242,-.5],[2.63,-1.242,-1.05]].map(p=>new THREE.Vector3(...p));
    const curve=new THREE.CatmullRomCurve3(points);
    const routeMaterial=new THREE.MeshBasicMaterial({color:0x8a745b,transparent:true,opacity:.88,depthWrite:false});
    const route=new THREE.Mesh(new THREE.TubeGeometry(curve,180,.018,8,false),routeMaterial);route.renderOrder=3;group.add(route);
    const pulse=new THREE.Mesh(new THREE.SphereGeometry(.052,16,12),new THREE.MeshBasicMaterial({color:0xf5f0e7,transparent:true,opacity:.95}));
    pulse.position.copy(curve.getPointAt(.001));group.add(pulse);
    scene.add(group);
    const routeTotal=route.geometry.index?route.geometry.index.count:route.geometry.attributes.position.count;
    return {group,route,curve,routeTotal,entrance,destination,pulse,tags};
  };

  const createWorld = (host,kind) => {
    if(!host || host.querySelector('.vendora-webgl-canvas')) return null;
    const canvas=document.createElement('canvas');
    canvas.className='vendora-webgl-canvas';
    canvas.setAttribute('aria-hidden','true');
    host.append(canvas);
    let renderer;
    try{
      renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:!mobile,powerPreference:'low-power'});
    }catch(error){
      canvas.remove();
      console.warn('VENDORA 3D scene unavailable:',error);
      return null;
    }
    host.dataset.v26Webgl='true';
    renderer.setClearColor(0x000000,0);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.12;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,mobile?1.15:1.55));

    const scene=new THREE.Scene();
    scene.fog=new THREE.FogExp2(0x28231e,.038);
    const camera=new THREE.PerspectiveCamera(kind==='hero'?34:37,1,.1,70);
    camera.position.set(kind==='hero'?.12:.12,kind==='hero'?.75:1.82,kind==='hero'?7.0:9.0);
    camera.lookAt(0,kind==='hero'?.12:-.22,0);

    scene.add(new THREE.HemisphereLight(0xe7dccc,0x514437,1.5));
    scene.add(new THREE.AmbientLight(0xffffff,.52));
    const key=new THREE.SpotLight(0xf0e7d8,kind==='hero'?78:92,24,Math.PI/5,.52,1.2);
    key.position.set(-3.7,5.4,5.2);key.target.position.set(-.25,.3,0);scene.add(key,key.target);
    const rim=new THREE.PointLight(0x8a745b,15,15,2);rim.position.set(2.7,1.7,2.8);scene.add(rim);
    const fill=new THREE.PointLight(0xbca88e,10,12,2);fill.position.set(-3,-.4,2);scene.add(fill);

    const floorGrid=new THREE.GridHelper(16,40,0x8a745b,0x594c3d);
    floorGrid.position.y=-1.33;
    floorGrid.material.transparent=true;floorGrid.material.opacity=.17;
    if(kind!=='hero')floorGrid.visible=false;
    scene.add(floorGrid);
    const storeFloor=kind==='hero'?null:makeStoreFloor(scene);

    // A restrained GLSL field gives the scene a living light source without becoming visual noise.
    const worldShader=new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,side:THREE.DoubleSide,
      uniforms:{
        uTime:{value:0},uPointer:{value:new THREE.Vector2(0,0)},
        uBlue:{value:new THREE.Color(0x8a745b)},
        uCyan:{value:new THREE.Color(0x8a745b)},
        uLilac:{value:new THREE.Color(0x9b8264)}
      },
      vertexShader:`
        varying vec2 vUv;
        void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
      `,
      fragmentShader:`
        varying vec2 vUv;uniform float uTime;uniform vec2 uPointer;
        uniform vec3 uBlue;uniform vec3 uCyan;uniform vec3 uLilac;
        void main(){
          vec2 p=(vUv-.5)*vec2(1.55,1.0);
          vec2 cursor=uPointer*vec2(.68,.42);
          vec2 delta=p-cursor;
          float cursorDistance=length(delta);
          float cursorInfluence=exp(-cursorDistance*5.4);
          float cursorRipple=sin(cursorDistance*28.0-uTime*3.2);
          p+=normalize(delta+vec2(.0001)) * cursorRipple * .018 * cursorInfluence;
          float r=length(p);
          float ring=exp(-abs(r-(.22+.018*sin(uTime*1.5+p.y*7.0)))*34.0);
          float glow=exp(-r*3.2);
          float sweep=.5+.5*sin((p.x*3.6+p.y*2.1-uTime*.22)*4.0);
          float contourWave=(p.y*2.0+sin(p.x*2.6)*.18)*15.0;
          float contour=.5+.5*sin(contourWave);
          contour=smoothstep(.94,.995,contour);
          vec3 col=mix(uBlue,uCyan,smoothstep(-.35,.42,p.x+uPointer.x*.15));
          col=mix(col,uLilac,smoothstep(.12,.74,p.y)*.35);
          col+=uCyan*ring*.24+uLilac*glow*.09*sweep;
          col+=mix(uCyan,uLilac,.5+.5*sin(p.x*3.0))*contour*.055;
          col+=mix(uCyan,uLilac,.5+.5*sin(cursorDistance*9.0))*cursorInfluence*.035;
          float alpha=clamp(glow*.20+ring*.14+contour*.03,0.0,.27);
          gl_FragColor=vec4(col,alpha);
        }
      `
    });
    const worldField=new THREE.Mesh(new THREE.PlaneGeometry(9,5.8),worldShader);
    worldField.position.set(0,.12,-2.4);scene.add(worldField);

    const orbitField=new THREE.Group();
    [1.04,1.38,1.72].forEach((radius,index)=>{
      const color=[0x8a745b,0x9b8264,0x604840][index];
      const orbit=new THREE.Mesh(
        new THREE.TorusGeometry(radius,.006,6,100),
        new THREE.MeshBasicMaterial({color,transparent:true,opacity:.12-index*.025})
      );
      orbit.rotation.x=(index-1)*.18;
      orbit.rotation.y=(index-1)*.12;
      orbitField.add(orbit);
    });
    orbitField.position.set(kind==='hero'?-.05:-1.3,.12,-.16);
    scene.add(orbitField);

    const garment=makeGarment(kind==='hero'?1.05:1.0);
    const hanger=makeHanger();
    const apparel=new THREE.Group();
    apparel.add(garment,hanger);
    apparel.position.set(kind==='hero'?-.05:-1.3,.0,0);
    scene.add(apparel);

    const rackData=makeRack();
    const rack=rackData.group;
    rack.position.set(kind==='hero'?1.45:1.45,0,-.28);
    scene.add(rack);

    const halo=new THREE.Mesh(new THREE.TorusGeometry(1.38,.012,10,100),new THREE.MeshBasicMaterial({color:0x8a745b,transparent:true,opacity:.62}));
    halo.position.set(kind==='hero'?-.05:-1.3,.12,.0);
    scene.add(halo);
    const scan=new THREE.Mesh(new THREE.TorusGeometry(1.56,.008,8,100),new THREE.MeshBasicMaterial({color:0x9b8264,transparent:true,opacity:.36}));
    scan.scale.set(1,.62,1);scan.position.set(kind==='hero'?-.05:-1.3,.12,-.08);scene.add(scan);

    const nodePalette=[0x8a745b,0x9b8264,0x8a745b,0x604840,0x9b8264];
    const nodes=[];
    [[-2.65,.4,.1],[-1.3,.95,.0],[.12,1.32,-.18],[1.9,.7,-.35],[2.8,-.4,-.25]].forEach((p,i)=>{
      const color=nodePalette[i];
      const nodeMaterial=new THREE.MeshStandardMaterial({
        color,emissive:color,emissiveIntensity:.72,metalness:.35,roughness:.24
      });
      const node=new THREE.Mesh(new THREE.SphereGeometry(i===4?.085:.055,18,14),nodeMaterial);
      node.position.set(...p);scene.add(node);nodes.push(node);
    });
    const pathPoints=[
      new THREE.Vector3(-2.8,.4,-.2),
      new THREE.Vector3(-1.7,.85,.05),
      new THREE.Vector3(-.4,.7,.18),
      new THREE.Vector3(.7,.95,-.08),
      new THREE.Vector3(1.7,.65,-.2),
      new THREE.Vector3(2.7,-.35,-.2)
    ];
    const route=new THREE.CatmullRomCurve3(pathPoints);
    const routeMesh=new THREE.Mesh(new THREE.TubeGeometry(route,120,.009,8,false),new THREE.MeshBasicMaterial({color:0x8a745b,transparent:true,opacity:.58}));
    scene.add(routeMesh);
    const runner=new THREE.Mesh(new THREE.SphereGeometry(.042,16,12),new THREE.MeshBasicMaterial({color:0xf5f0e7}));
    scene.add(runner);
    const particleData=makeParticles(scene,mobile?120:250);

    const locator=new THREE.Group();
    const locatorCore=new THREE.Mesh(new THREE.SphereGeometry(.13,20,16),new THREE.MeshStandardMaterial({color:0x604840,emissive:0x302823,emissiveIntensity:1.5,metalness:.2,roughness:.3}));
    const locatorRing=new THREE.Mesh(new THREE.TorusGeometry(.25,.012,8,44),new THREE.MeshBasicMaterial({color:0x604840,transparent:true,opacity:.9}));
    locatorRing.rotation.x=Math.PI/2;
    locator.add(locatorCore,locatorRing);locator.position.set(2.4,.5,.1);scene.add(locator);

    const softDisc=new THREE.Mesh(new THREE.CircleGeometry(1.25,64),new THREE.MeshBasicMaterial({color:0x8a745b,transparent:true,opacity:.085,side:THREE.DoubleSide}));
    softDisc.position.set(-1.25,-1.31,-.15);softDisc.rotation.x=-Math.PI/2;scene.add(softDisc);

    const progressState={value:kind==='hero'?0:.04};
    let width=1,height=1,visible=false,raf=0,disposed=false;
    let pointerX=0,pointerY=0,dragging=false,dragYaw=0,dragPitch=0,dragPointerId=null;
    let motionPaused=false;
    const routeTotal=routeMesh.geometry.index?routeMesh.geometry.index.count:routeMesh.geometry.attributes.position.count;
    const resize=()=>{
      const rect=host.getBoundingClientRect();
      width=Math.max(1,rect.width);height=Math.max(1,rect.height);
      renderer.setSize(width,height,false);
      camera.aspect=width/height;camera.updateProjectionMatrix();
      draw(performance.now(),true);
    };
    const setProgress=(p)=>{
      progressState.value=clamp(p,0,1);
      const q=progressState.value;
      if(kind!=='hero'){
        const travel=smooth(.12,.9,q);
        apparel.position.x=-1.3+travel*2.35;
        apparel.rotation.y=.08+travel*5.35+dragYaw;
        apparel.rotation.x=dragPitch;
        apparel.scale.setScalar(1-.08*smooth(.18,.8,q));
        halo.position.x=apparel.position.x;
        scan.position.x=apparel.position.x;
        rackData.rackGlow.material.opacity=.04+smooth(.48,.86,q)*.42;
        rackData.glow.emissiveIntensity=.3+smooth(.52,.93,q)*1.9;
        locator.visible=q>.54;
        locator.position.x=1.45+.45*Math.sin(q*2.2);
        locator.scale.setScalar(.6+smooth(.68,.94,q)*.7);
      }
      nodes.forEach((node,i)=>{
        const active=smooth((i*.19)-.08,(i*.19)+.13,q);
        node.scale.setScalar(.65+active*.7);
        node.material.emissiveIntensity=.25+active*1.45;
      });
      runner.position.copy(route.getPointAt(Math.max(.001,q)));
      const routeReveal=.035+.965*smooth(0,.94,q);
      routeMesh.geometry.setDrawRange(0,Math.max(0,Math.floor(routeTotal*routeReveal)));
      if(storeFloor){
        const floorReveal=smooth(.02,.96,q);
        storeFloor.route.geometry.setDrawRange(0,Math.max(0,Math.floor(storeFloor.routeTotal*floorReveal)));
        storeFloor.pulse.position.copy(storeFloor.curve.getPointAt(Math.max(.001,floorReveal)));
        storeFloor.destination.node.scale.setScalar(.62+smooth(.66,.98,q)*.38);
        storeFloor.destination.beacon.material.opacity=.12+smooth(.58,.95,q)*.34;
        storeFloor.destination.ring.material.opacity=.35+smooth(.62,.96,q)*.6;
        if(storeFloor.tags[0])storeFloor.tags[0].material.opacity=.48+smooth(.04,.28,q)*.42;
        if(storeFloor.tags[1])storeFloor.tags[1].material.opacity=.12+smooth(.16,.55,q)*.8;
        if(storeFloor.tags[2])storeFloor.tags[2].material.opacity=.08+smooth(.58,.9,q)*.86;
      }
      rackData.rackGlow.material.opacity=.04+smooth(.48,.86,q)*.42;
      worldShader.uniforms.uPointer.value.set(pointerX,pointerY);
      orbitField.position.x=apparel.position.x;
      orbitField.rotation.z=q*.18;
      if(reduced||motionPaused)draw(performance.now(),true);
    };
    const pointer=(event)=>{
      const rect=host.getBoundingClientRect();
      const nextX=((event.clientX-rect.left)/Math.max(1,rect.width)-.5)*2;
      const nextY=((event.clientY-rect.top)/Math.max(1,rect.height)-.5)*2;
      if(dragging){
        dragYaw=clamp(dragYaw+(nextX-pointerX)*1.35,-1.55,1.55);
        dragPitch=clamp(dragPitch+(nextY-pointerY)*-.48,-.42,.42);
      }
      pointerX=nextX;pointerY=nextY;
      worldShader.uniforms.uPointer.value.set(pointerX,pointerY);
      if(motionPaused||reduced)draw(performance.now(),true);
    };
    const pointerDown=(event)=>{
      if(event.pointerType==='mouse'&&event.button!==0)return;
      dragging=true;dragPointerId=event.pointerId??null;
      if(host.setPointerCapture&&event.pointerId!==undefined){
        try{host.setPointerCapture(event.pointerId);}catch(_error){}
      }
    };
    const pointerUp=(event)=>{
      if(event?.pointerId!==undefined&&dragPointerId!==null&&event.pointerId!==dragPointerId)return;
      dragging=false;dragPointerId=null;
    };
    const pointerLeave=()=>{if(!dragging){pointerX=0;pointerY=0;}};
    host.style.touchAction='pan-y';
    host.addEventListener('pointermove',pointer,{passive:true});
    host.addEventListener('pointerdown',pointerDown,{passive:true});
    host.addEventListener('pointercancel',pointerUp,{passive:true});
    host.addEventListener('lostpointercapture',pointerUp,{passive:true});
    window.addEventListener('pointerup',pointerUp,{passive:true});
    host.addEventListener('pointerleave',pointerLeave,{passive:true});
    const draw=(now,staticFrame=false)=>{
      if(disposed || !width || !height) return;
      const t=now*.00035;
      const motion=(!reduced && !motionPaused && !staticFrame)?1:0;
      worldShader.uniforms.uTime.value=motion?t:0;
      worldShader.uniforms.uPointer.value.set(pointerX,pointerY);
      key.position.x=-3.7+pointerX*1.7;
      key.position.y=5.4-pointerY*.85;
      key.target.position.x=-.25+pointerX*.42;
      rim.position.x=2.7+pointerX*.5;
      fill.position.y=-.4-pointerY*.28;
      if(kind==='hero'){
        apparel.position.y=.02+Math.sin(t*1.55)*.07*motion;
        apparel.rotation.y=.22+Math.sin(t*.7)*.13*motion+pointerX*.13+dragYaw;
        apparel.rotation.x=pointerY*-.08+dragPitch;
        halo.rotation.z+=.0015*motion;scan.rotation.z-=.0011*motion;
        orbitField.rotation.z+=.0008*motion;
        camera.position.x=.12+pointerX*.15;
        camera.position.y=.75-pointerY*.1;
      }else{
        apparel.position.y=.0+Math.sin(t*1.25)*.055*motion;
        apparel.rotation.y=.08+smooth(.12,.9,progressState.value)*5.35+dragYaw+Math.sin(t*.72)*.0009*motion;
        apparel.rotation.x=dragPitch;
        halo.rotation.z+=.0023*motion;
        scan.rotation.z-=.0018*motion;
        orbitField.rotation.z+=.0012*motion;
        locatorRing.rotation.z+=.008*motion;
        camera.position.x=.12+pointerX*.12;
        camera.position.y=1.82-pointerY*.09;
      }
      particleData.points.rotation.y=Math.sin(t*.3)*.04*motion;
      const a=particleData.points.geometry.attributes.position;
      const arr=a.array;
      if(motion){
        for(let i=0;i<particleData.speeds.length;i++){
          arr[i*3+1]+=.00065*particleData.speeds[i];
          if(arr[i*3+1]>2.7)arr[i*3+1]=-2.7;
        }
        a.needsUpdate=true;
      }
      camera.lookAt(kind==='hero'?0:.05,kind==='hero'?.12:-.22,0);
      worldShader.uniforms.uTime.value=motion?t:0;
      renderer.render(scene,camera);
      if(!staticFrame && !reduced && !motionPaused && visible && !document.hidden) raf=requestAnimationFrame(n=>draw(n));
      else raf=0;
    };
    const start=()=>{
      if(disposed || raf || reduced || motionPaused || !visible || document.hidden)return;
      raf=requestAnimationFrame(n=>draw(n));
    };
    const stop=()=>{if(raf){cancelAnimationFrame(raf);raf=0;}};
    const observer=new IntersectionObserver(entries=>{
      visible=entries.some(entry=>entry.isIntersecting);
      if(visible){if(reduced)draw(performance.now(),true);else start();}
      else stop();
    },{rootMargin:'150px 0px'});
    observer.observe(host);
    const resizeObserver=('ResizeObserver' in window)?new ResizeObserver(resize):null;
    if(resizeObserver) resizeObserver.observe(host); else window.addEventListener('resize',resize,{passive:true});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(visible)start();});
    window.addEventListener('vendora:motion-toggle',(event)=>{
      motionPaused=Boolean(event.detail?.paused);
      if(motionPaused){stop();draw(performance.now(),true);}
      else start();
    });
    resize();
    setProgress(progressState.value);
    if(reduced) draw(performance.now(),true);
    return {setProgress,resize,dispose:()=>{disposed=true;stop();observer.disconnect();if(resizeObserver)resizeObserver.disconnect();else window.removeEventListener('resize',resize);window.removeEventListener('pointerup',pointerUp);host.removeEventListener('pointermove',pointer);host.removeEventListener('pointerdown',pointerDown);host.removeEventListener('pointercancel',pointerUp);host.removeEventListener('lostpointercapture',pointerUp);host.removeEventListener('pointerleave',pointerLeave);renderer.dispose();worldField.geometry.dispose();worldShader.dispose();if(storeFloor){storeFloor.group.traverse(object=>{if(object.geometry)object.geometry.dispose();if(object.material){if(Array.isArray(object.material))object.material.forEach(material=>{if(material.map)material.map.dispose();material.dispose();});else{if(object.material.map)object.material.map.dispose();object.material.dispose();}}});}canvas.remove();}};
  };

  const storyHost=document.querySelector('.signal-visual-shell');
  const storyRig=createWorld(storyHost,'story');
  const heroHost=(!mobile)?document.querySelector('.hero-art'):null;
  const heroRig=createWorld(heroHost,'hero');
  window.addEventListener('vendora:world-progress',event=>{
    if(storyRig)storyRig.setProgress(event.detail?.progress||0);
  });
  window.addEventListener('vendora:story-step',event=>{
    if(storyRig)storyRig.setProgress(clamp((event.detail?.step||0)/4,0,1));
  });
  if(storyRig)storyRig.setProgress(0);
  window.VENDORAWorldRuntime={pause:value=>window.dispatchEvent(new CustomEvent("vendora:motion-toggle",{detail:{paused:Boolean(value)}}))};

  };
  buildWorld();
 }).catch(error=>{loading=false;console.warn("VENDORA spatial scene could not load:",error);});
};
const armWorld=()=>{
 if(started||loading||mode()==="lightweight"||!hosts.length)return;
 observer?.disconnect();
 if("IntersectionObserver"in window){
  observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting))startWorld();},{rootMargin:"320px 0px"});
  hosts.forEach(host=>observer.observe(host));
 }else startWorld();
};
window.addEventListener("vendora:experience-mode-change",event=>{
 if(event.detail?.effective==="lightweight"){observer?.disconnect();window.VENDORAWorldRuntime?.pause?.(true);}
 else if(started)window.VENDORAWorldRuntime?.pause?.(false);
 else armWorld();
});
armWorld();
})();