window.Backstage = async (el,bye)=>{
  const looks=Fittings, names=['Wardrobe','Fittings','Runway call'], calm=Fluid.calm();
  const $=s=>el.querySelector(s);
  el.innerHTML=`<section class="behind"><canvas aria-label="Backstage walk"></canvas>
    <header><a href="#show">The show</a><strong>VALOR / BACKSTAGE</strong><a href="#worlds">All rooms</a></header>
    <div class="loading" role="status">Opening wardrobe…</div>
    <div class="guide"><div><small></small><h1></h1><p>Drag to look · WASD to walk</p></div>
    <div class="walkkeys"><button data-step="-1" aria-label="Previous outfit"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button data-art>Original fit</button><button data-step="1" aria-label="Next outfit"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div></div>
    <div class="stick" aria-label="Drag to walk"><i></i></div>
    <dialog><img alt=""><div><small>ARCHIVE CONCEPT</small><h2></h2><p></p><button>Close</button></div></dialog></section>`;
  const NEXT=$('[data-step="1"]').innerHTML;
  const cv=$('canvas'), status=$('.loading'), dialog=$('dialog'),stick=$('.stick');
  let dead=false,raf,renderer,observer,idx=0,target,turn=0,tilt=0,x=0,z=2,forward=0,side=0;
  const keys=new Set(),events=new AbortController(),on=(obj,name,fn)=>obj.addEventListener(name,fn,{signal:events.signal});
  bye(()=>{dead=true;events.abort();observer?.disconnect();cancelAnimationFrame(raf);renderer?.dispose();renderer?.forceContextLoss();dialog.close()});
  const pos=i=>({x:i%2?-2.15:2.15,z:-i*2.1});
  function caption(i){
    idx=i; $('small').textContent=names[Math.floor(i/5)]+'   /   '+String(i+1).padStart(2,'0')+' of 15';
    $('h1').textContent=looks[i].name;
    $('[data-step="1"]').innerHTML=i===14?'To the show':NEXT;
  }
  function focus(i){
    if(i>14){location.hash='show';return}
    caption((i+15)%15);const p=pos(idx);
    target={x:p.x*.11,z:p.z+1.65,turn:Math.atan2(p.x*.89,1.65),tilt:-.12};
  }
  focus(Studio.takeLook());
  x=target.x;z=target.z;turn=target.turn;tilt=target.tilt;
  el.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>focus(idx+Number(b.dataset.step)));
  function original(){
    const l=looks[idx];$('dialog img').src='img/archive/'+l.id+'.jpg';$('dialog img').alt=l.name;
    $('dialog h2').textContent=l.name;$('dialog p').textContent=l.note+' · Original design '+String(l.id).padStart(2,'0');
    keys.clear();dialog.showModal();
  }
  $('[data-art]').onclick=original;$('dialog button').onclick=()=>dialog.close();
  try{
    await Collection.engine();
    await Collection.load('prints');
    if(dead)return;
    const T=THREE,world=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.04,50);
    renderer=new T.WebGLRenderer({canvas:cv,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));
    world.background=new T.Color(0x151722);world.fog=new T.FogExp2(0x1b2032,.055);
    observer=new ResizeObserver(()=>{const w=cv.clientWidth,h=cv.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?73:59;cam.updateProjectionMatrix()});observer.observe(cv);
    world.add(new T.HemisphereLight(0xfff5ed,0xcacbe4,1.65));
    const key=new T.DirectionalLight(0xffe4c8,2.1);key.position.set(-2,4,3);world.add(key);
    const rim=new T.DirectionalLight(0xccdeff,1.4);rim.position.set(3,3,-4);world.add(rim);
    const cube=new T.BoxGeometry(),materials=new Map();
    function box(x,y,z,w,h,d,color,lit=false){
      const id=color+'-'+lit;
      if(!materials.has(id))materials.set(id,lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color}));
      const m=new T.Mesh(cube,materials.get(id));m.scale.set(w,h,d);m.position.set(x,y,z);world.add(m);return m;
    }
    function sign(text,x,y,z,angle,w,h){
      const c=document.createElement('canvas');c.width=768;c.height=128;const g=c.getContext('2d');
      g.fillStyle='#101623';g.fillRect(0,0,768,128);g.fillStyle='#ffdeb1';g.font='600 65px Barlow, sans-serif';g.textAlign='center';g.fillText(text,384,87,720);
      const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
      const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));m.position.set(x,y,z);m.rotation.y=angle;world.add(m);
    }
    box(0,-.06,-14,9,.12,40,0x414049);box(0,3.68,-14,9,.12,40,0x111522);
    for(const end of [5,-33])box(0,1.8,end,9,3.6,.1,0x171927);
    for(const s of [-1,1]){
      box(4*s,1.8,-14,.1,3.6,40,0x242638);
      box(.85*s,.003,-14,.035,.004,36,0xc9a472);
      for(let j=0;j<38;j++)box(3.93*s,1.75,4-j,.16,3.5,.12,0x111424);
    }
    for(let j=0;j<10;j++){
      const z=3-j*3.9;
      box(0,3.36,z,8,.18,.15,0x080910);box(0,3.24,z,2.5,.05,.23,0xffefdb,true);
      box(0,.002,z,8,.003,.024,0x24232b);
    }
    sign('RUNWAY    ↑',0,2.4,-32.9,0,4,.68);
    /* one-of-ones waiting between the stations, where some of the racks would stand */
    const GUESTS={1:'ball-throne',3:'lion-arcade',4:'headphone-throne',6:'lion-suitcase',8:'eclipse-throne',9:'lion-speaker',11:'chrome-arcade',12:'espresso-altar'},solid=[],things=[];
    const actors=[],spots=[],shadows=[], mirrors=[];
    // Render the closest vanity from behind the glass with an off-axis frustum.
    const reflection=new T.WebGLRenderTarget(384,240), eye=new T.PerspectiveCamera();
    reflection.texture.repeat.x=-1;reflection.texture.offset.x=1;
    const glass=new T.MeshBasicMaterial({map:reflection.texture,color:0xa5b4cf});
    let lastMirror, lastUpdate=-1000;
    function reflect(now){
      const pane=mirrors[idx],s=Math.sign(pane.position.x);
      if(lastMirror!==pane){
        if(lastMirror)lastMirror.material=lastMirror.userData.dim;
        lastMirror=pane;lastUpdate=-1000;
      }
      if(now-lastUpdate<160||s*Math.sin(turn)<.05)return;
      lastUpdate=now;
      const d=Math.abs(pane.position.x-x), edge=-s*(pane.position.z-z);
      eye.position.set(x+2*s*d,cam.position.y,z);
      eye.lookAt(x,cam.position.y,z);
      eye.projectionMatrix.makePerspective(edge-1.2,edge+1.2,1.56+.74-cam.position.y,1.56-.74-cam.position.y,d+.01,30);
      eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
      pane.visible=false;renderer.setRenderTarget(reflection);renderer.render(world,eye);renderer.setRenderTarget(null);
      pane.visible=true;pane.material=glass;
    }
    bye(()=>reflection.dispose());
    for(let i=0;i<15;i++){
      const {x,z}=pos(i),s=Math.sign(x);
      box(3.63*s,1.5,z,.15,1.86,2.68,0x131621);
      const pane=new T.Mesh(new T.PlaneGeometry(2.4,1.48),new T.MeshStandardMaterial({color:0x364255,metalness:.35}));
      pane.position.set(3.5*s,1.56,z);pane.rotation.y=-s*Math.PI/2;
      pane.userData.dim=pane.material;mirrors.push(pane);world.add(pane);
      box(3.45*s,.79,z,.8,.095,2.7,0x946847);
      for(const d of [-1,1]){
        box(3.4*s,.39,z+d*1.15,.65,.77,.1,0x191b27);
        box(3.46*s,1.6,z+d*1.16,.07,1.42,.058,0xffe5bc,true);
      }
      for(let k=0;k<6;k++){
        const h=.11+.06*(k%3);box(3.28*s,.84+h/2,z+.49+k*.108,.07,h,.075,[0x1e1a20,0xdfb699,0x664238][k%3]);
      }
      sign(String(i+1).padStart(2,'0')+'   /   '+names[Math.floor(i/5)].toUpperCase(),3.48*s,2.58,z,-s*Math.PI/2,2.68,.42);
      // Rolling rack between stations
      const rz=z-2.1;
      if(GUESTS[i])solid.push({x:2.75*s,z:rz,r:.62});else{
      for(const d of [-1,1])box(3.35*s,.91,rz+d*.54,.04,1.82,.04,0x8d939e);
      box(3.35*s,1.82,rz,.05,.05,1.14,0x939393);
      for(let j=0;j<5;j++){
        const col=looks[(i+j)%15].hex;
        box(3.35*s,1.1,rz-.38+j*.19,.52,1,.14,col).rotation.x=.07;
        box(3.35*s,1.68,rz-.38+j*.19,.04,.25,.04,0x977e51);
      }}
      const shade=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x080812,transparent:true,opacity:.47}));
      shade.rotation.x=-Math.PI/2;shade.scale.set(.48,.33,1);shade.position.set(x,.012,z);shade.visible=false;shadows.push(shade);world.add(shade);
    }
    const texture=async src=>{const t=await new T.TextureLoader().loadAsync(src);t.colorSpace=T.SRGBColorSpace;return t};
    const art=await Collection.prints();
    if(dead)return;
    const models=['nia','cole','dre','mina'];
    async function cast(i){
      const crew=i>=15,l=looks[i%15],reverse=['back','reverse'].includes(l.style);
      const print=crew||l.style==='track'?null:await texture(ArchivePrints[l.id]);
      const d=await ValorShow.dress(crew?{model:models[i%4],garment:'jacket',hex:'#181a22'}:
        {...l,print,reverse,model:models[i%4],garment:['track','reverse','jacket'].includes(l.style)?'jacket':'pullover',beanie:l.style==='cap',cap:i===13?'#721830':'#eee4ca'},art);
      if(dead)return;
      const p=pos(i);d.root.position.set(p.x,0,p.z);d.root.rotation.y=-Math.sign(p.x)*.88+(reverse?Math.PI:0);
      d.walk.weight=crew?1:0;d.idle.weight=crew?0:1;d.mix.setTime(i*.37);
      world.add(d.root);actors[i]=d;
      if(!crew){
        spots.push(d.root);
        d.root.userData.fitting=i;
        shadows[i].visible=true;
      }
    }
    on(window,'keydown',e=>{
      if(dialog.open)return;
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();focus(idx+(e.key==='ArrowRight'?1:-1))}
      if(['w','a','s','d','arrowup','arrowdown'].includes(e.key.toLowerCase())){e.preventDefault();keys.add(e.key.toLowerCase())}
    });
    on(window,'keyup',e=>keys.delete(e.key.toLowerCase()));on(window,'blur',()=>keys.clear());
    let pointer;
    cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pointer={x:e.clientX,y:e.clientY,turn,tilt}};
    cv.onpointermove=e=>{
      if(!pointer)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
      if(Math.hypot(dx,dy)>4){pointer.moved=true;target=null;turn=pointer.turn-dx*.006;tilt=Fluid.clamp(pointer.tilt+dy*.005,-.7,.55)}
    };
    cv.onpointerup=e=>{
      if(pointer&&!pointer.moved){
        const ray=new T.Raycaster();ray.setFromCamera({x:e.offsetX/cv.clientWidth*2-1,y:1-e.offsetY/cv.clientHeight*2},cam);
        const hit=ray.intersectObjects(spots,true).find(o=>o.object.visible);
        const thing=ray.intersectObjects(things,true)[0];
        if(thing&&(!hit||thing.distance<hit.distance)){let o=thing.object;while(!o.userData.go)o=o.parent;return o.userData.go.startsWith('#')?location.hash=o.userData.go:Library.open([o.userData.go])}
        if(hit){let obj=hit.object;while(obj.parent!==world)obj=obj.parent;focus(obj.userData.fitting)}
      }
      pointer=null;
    };
    cv.onpointercancel=()=>pointer=null;
    stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)};
    stick.onpointermove=e=>{
      if(!stick.hasPointerCapture(e.pointerId))return;
      const r=stick.getBoundingClientRect();side=Fluid.clamp((e.clientX-r.left-r.width/2)/30,-1,1);forward=Fluid.clamp((r.top+r.height/2-e.clientY)/30,-1,1);
      stick.firstChild.style.translate=side*24+'px '+(-forward*24)+'px';
    };
    stick.onlostpointercapture=()=>{side=forward=0;stick.firstChild.style.translate=''};
    /* controller: left stick walks, right stick looks */
    let pad={lx:0,ly:0,rx:0,ry:0};on(window,'valor-pad',e=>{pad=e.detail});
    let last=0,t=0;
    function frame(now){
      if(dead)return;
      const dt=Math.min(.08,(now-last)/1000);last=now;t+=dt;
      if(pad.rx||pad.ry){target=null;turn+=pad.rx*dt*1.9;tilt=Fluid.clamp(tilt-pad.ry*dt*1.3,-.7,.55)}
      const f=forward-pad.ly+Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown')),s=side+pad.lx+Number(keys.has('d'))-Number(keys.has('a'));
      if(f||s){
        target=null;
        const nextX=Fluid.clamp(x+(f*Math.sin(turn)+s*Math.cos(turn))*dt*3,-2.86,2.86);
        const clear=(a,b)=>looks.every((_,i)=>Math.hypot(pos(i).x-a,pos(i).z-b)>.49)&&solid.every(o=>Math.hypot(o.x-a,o.z-b)>o.r);
        if(clear(nextX,z))x=nextX;
        const nextZ=Fluid.clamp(z+(s*Math.sin(turn)-f*Math.cos(turn))*dt*3,-31.5,4);
        if(clear(x,nextZ))z=nextZ;
        const i=Fluid.clamp(Math.round(-z/2.1),0,14);if(i!==idx)caption(i);
      }
      if(target){
        const k=calm?1:1-Math.exp(-dt*5);
        x+=(target.x-x)*k;z+=(target.z-z)*k;turn+=Math.atan2(Math.sin(target.turn-turn),Math.cos(target.turn-turn))*k;tilt+=(target.tilt-tilt)*k;
      }
      cam.position.set(x,1.32,z);cam.rotation.set(tilt,-turn,0,'YXZ');
      actors.forEach((d,i)=>{
        if(i>=15){
          // Walk a rail, turn to check the rack, then head back to the other station.
          const u=((calm?0:t)*d.speed+(i-15)*13)%24;
          const lane=i===15?-1:1,leg=u%12,angle=u<12?Math.PI:0;
          const pause=Fluid.clamp(Math.min(leg-9,12-leg)*2,0,1);
          d.walk.weight=1-pause;d.idle.weight=pause;
          d.root.position.set(lane*(.85+pause*.65),0,(i===15?-2:-16)-(u<12?Math.min(leg,9):Math.max(0,9-leg)));
          const progress=Fluid.clamp((leg-9)/3,0,1);
          d.root.rotation.y=angle+(u<12?-lane:lane)*Math.PI*progress;
        }
        d.root.visible=Math.abs(d.root.position.z-z)<10;
        if(d.root.visible&&!calm)d.mix.update(dt);
      });
      /* the sculptures turn with you as you pass */
      for(const o of things)if(o.userData.face!=null)o.rotation.y=o.userData.face+Fluid.clamp(Math.atan2(Math.sin(Math.atan2(x-o.position.x,z-o.position.z)-o.userData.face),Math.cos(Math.atan2(x-o.position.x,z-o.position.z)-o.userData.face)),-1.1,1.1);
      reflect(now);renderer.render(world,cam);raf=requestAnimationFrame(frame);
    }
    /* pictures over the racks, sculptures between the stations, a chandelier over the walk */
    async function furnish(){
      await Collection.load('pieces');await Collection.load('decor');
      const put=(o,x,y,z,ry,go)=>{if(dead)return;o.position.set(x,y,z);o.rotation.y=ry;o.userData.go=go;world.add(o);things.push(o)};
      const walls=['r07','r01','r05','r24','r02','r06','r03'];
      for(let i=0;i<15&&!dead;i++){
        const p=pos(i),s=Math.sign(p.x),rz=p.z-2.1,id=GUESTS[i];
        if(id){box(2.95*s,.15,rz,1.05,.3,1.05,0x111522);box(2.95*s,.29,rz,1.075,.02,1.075,0xffcb05,true);box(2.95*s,.302,rz,1.05,.012,1.05,0x111522);const m=await Decor.piece(id,{size:1.32,detail:3});put(m,2.95*s,.31,rz,-s*1.0,'#house/'+id);m.userData.face=-s*1.0}
        else if(walls.length){const w=walls.shift(),m=await Decor.frame(w,1.02);put(m,3.84*s,2.62,rz,-s*Math.PI/2,'a.'+w)}
        await new Promise(r=>setTimeout(r,8));
      }
      for(const z of [-5.2,-17.8]){const c=await Decor.piece('halo-chandelier',{size:1.25,detail:3});put(c,0,2.36,z,0,'#house/halo-chandelier')}
    }
    bye(()=>window.Decor?.clear());
    const queue=looks.map((_,i)=>i);
    let started=false;
    while(queue.length&&!dead){
      queue.sort((a,b)=>Math.abs(a-idx)-Math.abs(b-idx));
      await cast(queue.shift());if(dead)return;
      if(!started){started=true;status.hidden=true;frame(performance.now())}
      if(queue.length===13)furnish().catch(e=>dead||console.warn(e));
      if(queue.length===12){await cast(15);if(!dead)await cast(16)}
      await new Promise(resolve=>setTimeout(resolve,12));
    }
  }catch(e){if(!dead){console.error(e);status.hidden=false;status.textContent='3D unavailable. Use the arrows and Original fit to browse the archive.'}}
};
