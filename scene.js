/* Original procedural artwork. Renderer: self-hosted Three.js (MIT). */
(async () => {
  const stage = document.getElementById('three-stage');
  if (!stage || location.protocol === 'file:') return;
  let renderer;
  try {
    const T = await import('./assets/vendor/three.module.min.js');
    const scene = new T.Scene();
    renderer = new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
    renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.outputColorSpace=T.SRGBColorSpace; renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
    renderer.domElement.setAttribute('aria-hidden','true');stage.append(renderer.domElement);
    const camera=new T.PerspectiveCamera(35,1,.1,60);camera.position.set(4.5,3.25,8.8);camera.lookAt(0,.65,0);
    const hemi=new T.HemisphereLight(0xfff8df,0x526537,2.3);scene.add(hemi);
    const sun=new T.DirectionalLight(0xffe8bd,4.5);sun.position.set(-3,7,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-5,right:5,top:6,bottom:-5,near:.1,far:20});sun.shadow.normalBias=.035;sun.shadow.bias=-.0002;sun.shadow.radius=4;scene.add(sun);
    const rim=new T.DirectionalLight(0xbce7a1,2);rim.position.set(5,3,-3);scene.add(rim);
    const world=new T.Group();world.rotation.y=-.22;scene.add(world);
    const mat=(color,roughness=.65)=>new T.MeshStandardMaterial({color,roughness,metalness:.015});
    const yellow=mat(0xffcf3e,.6),cream=mat(0xf8eacb,.57),gold=mat(0xf4a826),orange=mat(0xd88b31),wingMat=mat(0xf4b92e),black=new T.MeshPhysicalMaterial({color:0x111c17,roughness:.13,clearcoat:1}),eyeGlint=new T.MeshBasicMaterial({color:0xffffff});
    const sphere=new T.SphereGeometry(1,40,28);
    function ball(group,m,xyz,scale){const o=new T.Mesh(sphere,m);o.position.set(...xyz);o.scale.set(...scale);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;}
    function rod(group,a,b,r,m){const v1=new T.Vector3(...a),v2=new T.Vector3(...b),d=v2.clone().sub(v1);const o=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),8),m);o.position.copy(v1.clone().add(v2).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());o.castShadow=true;group.add(o);return o;}
    function chick(scale=1){const g=new T.Group();ball(g,yellow,[0,.65,0],[.6,.63,.49]);ball(g,yellow,[0,1.37,.1],[.55,.52,.51]);
      const w1=ball(g,wingMat,[-.54,.73,.08],[.14,.31,.29]);w1.rotation.z=.25;const w2=ball(g,wingMat,[.54,.73,.08],[.14,.31,.29]);w2.rotation.z=-.25;
      g.userData.eyes=[];g.userData.legs=[];
      for(const side of [-1,1]){
        const eye=ball(g,black,[side*.205,1.43,.559],[.052,.065,.04]),glint=ball(g,eyeGlint,[side*.205-.012,1.452,.592],[.013,.016,.009]);g.userData.eyes.push([eye,glint]);
        ball(g,mat(0xe6a247),[side*.31,1.29,.517],[.075,.035,.018]);
        const leg=new T.Group();leg.position.set(side*.2,.14,0);g.add(leg);g.userData.legs.push(leg);rod(leg,[0,0,0],[0,-.185,.035],.026,orange);for(let i=-1;i<=1;i++)rod(leg,[0,-.18,.035],[i*.07,-.195,.19-Math.abs(i)*.03],.019,orange);
      }
      const beak=new T.Mesh(new T.ConeGeometry(.105,.22,4),orange);beak.rotation.x=Math.PI/2;beak.position.set(0,1.29,.65);beak.castShadow=true;g.add(beak);
      for(let i=0;i<3;i++){const tuft=ball(g,yellow,[(i-1)*.085,1.89-Math.abs(i-1)*.025,.08],[.045,.16,.045]);tuft.rotation.z=(i-1)*-.4;}
      ball(g,yellow,[0,.9,-.47],[.13,.18,.28]);g.scale.setScalar(scale);g.userData.wings=[w1,w2];return g;}
    function eggGeometry(low=-1.15,high=1.15,jagged=false){const n=64,rings=42,verts=[],ids=[];
      for(let i=0;i<=rings;i++){for(let j=0;j<=n;j++){const a=j/n*Math.PI*2;let y=low+(high-low)*i/rings;if(jagged&&((low>0&&i===0)||(high<1&&i===rings)))y+=.065*Math.cos(a*9);const rr=.81*Math.sqrt(Math.max(0,1-(y/1.15)**2))*(1-.16*y);verts.push(rr*Math.cos(a),y,rr*Math.sin(a));}}
      for(let i=0;i<rings;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;ids.push(a,b,a+1,b,b+1,a+1);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(ids);geo.computeVertexNormals();return geo;}
    const soil=mat(0x5c6340),grass=mat(0x8caa59),edge=mat(0x3f5235);const plinth=new T.Mesh(new T.CylinderGeometry(2.65,2.48,.36,96),soil);plinth.position.y=-.38;plinth.receiveShadow=true;plinth.castShadow=true;world.add(plinth);const top=new T.Mesh(new T.CylinderGeometry(2.68,2.64,.1,96),grass);top.position.y=-.155;top.receiveShadow=true;world.add(top);const ring=new T.Mesh(new T.TorusGeometry(2.59,.025,8,96),edge);ring.rotation.x=Math.PI/2;ring.position.y=-.3;world.add(ring);
    // Soft contact shadow and small plants give the miniature depth.
    const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.14}));floor.rotation.x=-Math.PI/2;floor.position.y=-.8;floor.receiveShadow=true;scene.add(floor);
    const bladeGeo=new T.ConeGeometry(.025,.2,3),bladeMat=mat(0x65863d);const blades=new T.InstancedMesh(bladeGeo,bladeMat,280);const dummy=new T.Object3D();let seed=971;const random=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};
    for(let i=0;i<280;i++){const a=random()*Math.PI*2,rr=1.85+random()*.7;dummy.position.set(Math.cos(a)*rr,-.055,Math.sin(a)*rr);dummy.scale.setScalar(.6+random()*.8);dummy.rotation.set(random()*.2,random()*6.28,random()*.35);dummy.updateMatrix();blades.setMatrixAt(i,dummy.matrix);}blades.receiveShadow=true;world.add(blades);
    const pip=chick(.84);pip.position.set(-.07,.2,.32);world.add(pip);
    const hatch=new T.Group();hatch.position.set(-.07,.63,.3);world.add(hatch);const shellMat=cream.clone();shellMat.side=T.DoubleSide;const lower=new T.Mesh(eggGeometry(-1.15,.15,true),shellMat);lower.scale.setScalar(.77);lower.castShadow=true;lower.receiveShadow=true;hatch.add(lower);const upper=new T.Mesh(eggGeometry(.15,1.15,true),shellMat);upper.scale.setScalar(.77);upper.castShadow=true;hatch.add(upper);
    const small=chick(.45);small.position.set(1.55,.02,.9);small.rotation.y=-.25;world.add(small);
    const eggs=[];for(const [x,z,s,c,r]of [[1.15,-.72,.55,0xf5e8c9,-.22],[1.9,-.14,.42,0xbf8b58,.2],[-1.45,1.0,.42,0xfff1d2,-.3]]){const g=new T.Group(),e=new T.Mesh(eggGeometry(),mat(c,.65));e.castShadow=true;e.receiveShadow=true;g.add(e);g.scale.setScalar(s);g.position.set(x,.95*s-.08,z);g.rotation.z=r;g.userData.baseY=g.position.y;world.add(g);eggs.push(g);}
    // A little brown hen, made from original geometry.
    const hen=new T.Group(),feathers=mat(0x9e5836),lightFeather=mat(0xc07b43),comb=mat(0xda513c),tailMat=mat(0x344c38);
    ball(hen,feathers,[0,.65,0],[.6,.51,.53]);ball(hen,feathers,[.06,.7,.43],[.39,.29,.14]);
    const henHead=new T.Group();henHead.position.set(-.29,.96,.1);hen.add(henHead);
    ball(henHead,lightFeather,[0,.16,.02],[.32,.43,.32]);ball(henHead,feathers,[-.03,.38,.05],[.3,.3,.29]);ball(henHead,lightFeather,[-.01,0,.25],[.25,.33,.08]);
    for(let i=0;i<3;i++){const tail=ball(hen,tailMat,[.45+i*.07,.96+i*.07,-.14],[.16,.38,.19]);tail.rotation.z=-.5-i*.12;ball(henHead,comb,[-.21+i*.13,.68+.02*(i%2),.05],[.08,.12,.065]);}
    ball(henHead,black,[-.09,.44,.315],[.035,.04,.025]);ball(henHead,eyeGlint,[-.1,.452,.332],[.009,.009,.006]);ball(henHead,comb,[-.17,.16,.23],[.055,.12,.05]);const hb=new T.Mesh(new T.ConeGeometry(.09,.21,4),orange);hb.rotation.z=Math.PI/2;hb.position.set(-.36,.35,.1);henHead.add(hb);
    const henLegs=[];for(const x of [-.2,.2]){const leg=new T.Group();leg.position.set(x,.25,0);hen.add(leg);henLegs.push(leg);rod(leg,[0,0,0],[0,-.3,.06],.025,orange);rod(leg,[0,-.3,.06],[0,-.31,.23],.022,orange);}
    hen.position.set(-1.65,.07,-.35);hen.rotation.y=.5;hen.scale.setScalar(.93);world.add(hen);
    const pebbleMat=mat(0xd7c88c);for(let i=0;i<14;i++){const a=random()*Math.PI*2,rr=2.2+random()*.3;ball(world,pebbleMat,[Math.cos(a)*rr,-.06,Math.sin(a)*rr],[.06,.025,.045]);}
    // Seed-like drifting particles; constrained to the illustration, not the page.
    const positions=new Float32Array(35*3);for(let i=0;i<35;i++){positions[i*3]=(random()-.5)*7;positions[i*3+1]=random()*4;positions[i*3+2]=(random()-.5)*4;}const pollenGeo=new T.BufferGeometry();pollenGeo.setAttribute('position',new T.BufferAttribute(positions,3));const pollen=new T.Points(pollenGeo,new T.PointsMaterial({color:0xd9e68d,size:.025,transparent:true,opacity:.65}));scene.add(pollen);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');const paused=()=>document.body.classList.contains('motion-paused')||reduced.matches;
    let pointer={x:0,y:0},hatchAt=performance.now()+1300,hopAt=-10000,extraTurn=0,visible=true,evening=false,last=0,elapsed=0,frame;
    stage.parentElement.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=stage.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width-.5)*.35;pointer.y=((e.clientY-r.top)/r.height-.5)*.12;});stage.parentElement.addEventListener('pointerleave',()=>{pointer={x:0,y:0};});
    window.addEventListener('farm:hatch',()=>{hatchAt=performance.now();hopAt=performance.now()+1000;});
    document.getElementById('pip-hop')?.addEventListener('click',()=>{hopAt=performance.now();document.getElementById('pip-status').textContent='Pip says hello with a little hop!';});
    document.getElementById('scene-turn')?.addEventListener('click',()=>{extraTurn+=Math.PI/4;if(paused())draw(performance.now());});
    new MutationObserver(()=>{evening=document.querySelector('.hero-visual').classList.contains('is-evening');sun.color.set(evening?0xffc79c:0xffe8bd);hemi.color.set(evening?0xb4bfe5:0xfff8df);renderer.toneMappingExposure=evening?1.05:1.35;if(paused())draw(performance.now());}).observe(document.querySelector('.hero-visual'),{attributes:true,attributeFilter:['class']});
    function size(){const r=stage.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.position.z=camera.aspect<.9?10.8:9.2;camera.updateProjectionMatrix();}
    const resize=new ResizeObserver(size);resize.observe(stage);size();
    const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;},{rootMargin:'80px'});io.observe(stage);
    let soundPlaying=false;window.addEventListener('farm:sounds',e=>{soundPlaying=Boolean(e.detail?.playing);});
    function draw(now){const dt=Math.min((now-last)/1000,.05);last=now;const still=paused();if(!still)elapsed+=dt;
      const t=elapsed;world.rotation.y=still?-.22+extraTurn:T.MathUtils.lerp(world.rotation.y,-.22+Math.sin(t*.2)*.06+pointer.x+extraTurn,.045);world.rotation.x=still?0:T.MathUtils.lerp(world.rotation.x,pointer.y*.4,.04);world.position.y=still?0:Math.sin(t*.85)*.045;
      const hatchProgress=still?1:T.MathUtils.clamp((now-hatchAt)/1800,0,1),e=1-Math.pow(1-hatchProgress,3);upper.position.set(e*.72,e*1.58,-e*.24);upper.rotation.z=-e*.6;upper.rotation.x=e*.28;upper.visible=hatchProgress<.96;pip.position.y=.2-(1-e)*.4;pip.scale.setScalar(.84*(.5+.5*e));
      const jump=still?0:Math.max(0,Math.sin(Math.min(1,(now-hopAt)/850)*Math.PI));pip.position.y+=jump*.55;pip.rotation.z=still?0:Math.sin(t*1.6)*.025;
      const stroll=still?0:t*.65;small.position.x=1.45+(still?0:Math.sin(stroll)*.25);small.position.z=.87+(still?0:Math.cos(stroll)*.18);small.rotation.y=-.25+(still?0:Math.cos(stroll)*.35);small.position.y=.02+(still?0:Math.abs(Math.sin(t*4))*.035);
      hen.position.x=-1.65+(still?0:Math.sin(t*.35)*.09);hen.position.z=-.35+(still?0:Math.cos(t*.35)*.07);hen.rotation.z=still?0:Math.sin(t*.9)*.013;henHead.rotation.z=still?0:Math.pow(Math.max(0,Math.sin(t*.72)),8)*.67;henLegs.forEach((leg,i)=>leg.rotation.x=still?0:Math.sin(t*2.4+i*Math.PI)*.1);
      for(const [bird,offset]of [[pip,0],[small,2]]){
        const phase=(t+offset)%5.7,blink=still?1:phase<.16?Math.max(.07,Math.abs(phase-.08)/.08):1;
        bird.userData.eyes.forEach(([eye,glint])=>{eye.scale.y=.065*blink;glint.scale.y=.016*blink;});
        bird.userData.legs.forEach((leg,i)=>leg.rotation.x=still?0:Math.sin(t*(bird===small?8:2.5)+i*Math.PI)*.18);
        bird.userData.wings.forEach((wing,i)=>wing.rotation.z=(i?-.25:.25)+(still?0:Math.sin(t*(soundPlaying?5:2)+offset)*.055+(bird===pip?jump*.42*(i?-1:1):0)));
      }
      for(let i=0;i<eggs.length;i++)eggs[i].rotation.z+=(still?0:Math.sin(t*1.2+i)*.0007);pollen.rotation.y=still?0:t*.024;
      if(visible&&!document.hidden)renderer.render(scene,camera);
    }
    renderer.setAnimationLoop(draw);draw(performance.now());stage.parentElement.classList.add('webgl-ready');stage.dataset.ready='true';
    renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();stage.parentElement.classList.remove('webgl-ready');renderer.setAnimationLoop(null);});
    document.addEventListener('visibilitychange',()=>{last=performance.now();});
  } catch(error) {stage.dataset.fallback='true';if(renderer)renderer.dispose();const turn=document.getElementById('scene-turn');if(turn)turn.hidden=true;console.info('Using illustrated farm fallback.');}
})();
