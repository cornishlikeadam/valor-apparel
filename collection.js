window.Collection = (() => {
  const {P,V,esc,money,priceOf}=Shop;
  const loads=new Map();
  function load(file){
    if(!loads.has(file))loads.set(file,new Promise((ok,no)=>{
      const s=document.createElement('script');s.src='show/'+file+'.js';s.onload=ok;
      s.onerror=()=>{loads.delete(file);no(Error(file))};document.head.append(s);
    }));
    return loads.get(file);
  }
  async function engine(){for(const file of ['three','feel','art','show'])await load(file)}
  /* the prints as textures. The lion is an SVG and WebGL refuses those, so everything goes through a canvas first. */
  async function prints(){
    const T=THREE;
    return Object.fromEntries(await Promise.all(Object.entries(ValorArt).map(async([k,src])=>{
      const i=new Image();i.src=src;await i.decode();
      const n=/svg/.test(src.slice(0,30))?666/i.naturalHeight:1,c=document.createElement('canvas');c.width=i.naturalWidth*n;c.height=i.naturalHeight*n;
      c.getContext('2d').drawImage(i,0,0,c.width,c.height);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return [k,t];
    })));
  }
  const number=i=>String(i+1).padStart(2,'0');
  function rail(pieces){
    const root=document.querySelector('#rail'), $=s=>root.querySelector(s);
    const title=i=>pieces[i].name+' · '+P[pieces[i].p].colors.find(c=>c.id===pieces[i].c).name;
    root.innerHTML=`<div class="racktop"><button data-exit hidden>Back to the rail</button><span>Six pieces</span><span class="rackhint">Hover or focus a piece to bring it forward</span></div>
      <div class="rackview"><div class="barrod"></div><canvas aria-hidden="true"></canvas><div class="choices">${pieces.map((p,i)=>`<button aria-label="${esc(title(i))}"><img src="img/${P[p.p].colors.find(c=>c.id===p.c).photos[0]}.webp" alt=""><b>${esc(P[p.p].short||P[p.p].name)}</b><em>${money(P[p.p].price)}${P[p.p].big?'+':''}</em></button>`).join('')}</div>
      <div class="pricecard"></div></div>
      <div class="rackinfo"><small></small><h2></h2><div data-options></div><button class="btn" data-view>View piece</button></div>
      <div class="racknav"><button aria-label="Previous look"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><span></span><button aria-label="Next look"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>`;
    const buttons=[...root.querySelectorAll('.choices button')],cv=$('canvas'),view=$('.rackview');
    let idx=2,open=false,visible=false,raf,rot=0,velocity=0,drag=null,render,started=false;
    function wake(){if(visible&&render&&!raf)raf=requestAnimationFrame(render)}
    function choose(i,detail){
      idx=(i+pieces.length)%pieces.length;open=detail;rot=velocity=0;
      root.classList.toggle('examining',open);$('.choices').inert=open;
      $('[data-exit]').hidden=!open;$('.racktop span').hidden=open;$('[data-view]').hidden=open;
      const pc=pieces[idx],p=P[pc.p],color=p.colors.find(c=>c.id===pc.c);
      $('.rackinfo small').textContent=color.name+'   /   '+money(p.price)+(p.big?' and up':'');
      $('.rackinfo h2').textContent=p.name;$('.racknav span').textContent=number(idx)+' / 06';$('[data-view]').textContent=`Open the ${P[pc.p].short||P[pc.p].name} · ${money(p.price)}${p.big?' and up':''}`;
      $('.pricecard').textContent=money(p.price);
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===idx));
      $('[data-options]').replaceChildren();
      if(open){
        const form=document.createElement('div');$('[data-options]').append(form);
        Shop.buyForm(form,p.id,color.id,{onChange:s=>{
          $(".pricecard").textContent=money(priceOf(p,form.querySelector('input[name$="s"]:checked')?.value));
          if(s.color!==color.id)choose(pieces.findIndex(v=>v.p===p.id&&v.c===s.color),true)
        }});
        form.insertAdjacentHTML('beforeend','<button class="link" data-flip>Turn around</button>');
        $('[data-flip]').onclick=()=>{rot+=Math.PI;velocity=0;wake()};
      }
      wake();
    }
    buttons.forEach((b,i)=>{
      b.onpointerenter=e=>{if(!open&&e.pointerType==='mouse'&&idx!==i)choose(i,false)};
      b.onfocus=()=>{if(!open)choose(i,false)};b.onclick=()=>choose(i,true);
    });
    $('[data-view]').onclick=()=>{choose(idx,true);$('[data-exit]').focus({preventScroll:true})};
    $('[data-exit]').onclick=()=>{choose(idx,false);buttons[idx].focus({preventScroll:true})};
    $('.racknav button').onclick=()=>choose(idx-1,open);$('.racknav button:last-child').onclick=()=>choose(idx+1,open);
    root.onkeydown=e=>{if(e.key==='Escape'&&open)$('[data-exit]').click()};
    view.onpointerdown=e=>{
      if(e.button)return;
      drag={x:e.clientX,r:rot,last:e.clientX,t:performance.now(),b:e.target.closest('button')};
      if(open)view.setPointerCapture(e.pointerId);
    };
    view.onpointermove=e=>{
      if(!drag||!e.buttons)return;
      const dx=e.clientX-drag.x;
      if(open){
        const t=performance.now();rot=drag.r+dx*.018;velocity=Fluid.clamp((e.clientX-drag.last)*.24/Math.max(8,t-drag.t),-.23,.23);
        drag.last=e.clientX;drag.t=t;wake();
      }else if(e.pointerType!=='mouse'&&Math.abs(dx)>12){
        view.setPointerCapture(e.pointerId);
        const rect=view.getBoundingClientRect();choose(Fluid.clamp(Math.floor(6*(e.clientX-rect.left)/rect.width),0,5),false);
      }
    };
    view.onpointerup=view.onpointercancel=()=>{drag=null;wake()};
    choose(2,false);
    new IntersectionObserver(entries=>{
      visible=entries[0].isIntersecting;
      if(visible&&!started){started=true;mount().catch(e=>{console.warn(e);root.classList.add('flat')})}
      wake();
    },{rootMargin:'180px'}).observe(root);
    async function mount(){
      await engine();
      const T=THREE,scene=new T.Scene(),cam=new T.OrthographicCamera(-3,3,1,-1,.1,30);
      cam.position.z=10;
      const gl=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true});
      gl.setPixelRatio(Math.min(devicePixelRatio,1.65));
      scene.add(new T.HemisphereLight(0xfffaf2,0xc1cde5,1.7));
      for(const [x,y,z,power] of [[3,5,5,2],[-3,4,-3,2.4]]){
        const light=new T.DirectionalLight(0xffffff,power);light.position.set(x,y,z);scene.add(light)
      }
      const art=await prints();
      const clothes=[],wire=new T.MeshStandardMaterial({color:0x202a38,metalness:.32});
      for(const [i,p] of pieces.entries()){
        const d=await ValorShow.dress(p.look,art);
        d.walk.weight=0;d.idle.weight=1;d.mix.setTime(.35);
        d.root.traverse(m=>{if(m.isMesh&&!/^(jacket|pullover|beanie)/.test(m.name)&&!/^(jacket|pullover|beanie)/.test(m.parent?.name))m.visible=false});
        const pivot=new T.Group();scene.add(pivot);pivot.add(d.root);
        const y=d.h+(p.look.beanie?.23:.055);d.root.position.y=-y;
        const tube=(points,width)=>pivot.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,0))),24,width,8,false),wire.clone()));
        tube([[-.065,.01],[-.055,.055],[0,.078],[.066,.03],[.052,-.03],[0,-.089],[0,p.look.beanie?-.39:-.19]],.012);
        const shoulder=d.h-y-.2;
        tube([[-.17,shoulder-.04],[-.14,shoulder+.028],[0,shoulder+.08],[.14,shoulder+.028],[.17,shoulder-.04]],.014);
        clothes.push({pivot,x:i-2.5,y:0,s:1,a:1,swing:0,v:0});
      }
      let width,height,last=0;
      function resize(){width=view.clientWidth;height=view.clientHeight;if(!width||!height)return;
        gl.setSize(width,height,false);cam.left=-3;cam.right=3;cam.top=.14*6*height/width;cam.bottom=cam.top-6*height/width;cam.updateProjectionMatrix();wake()}
      new ResizeObserver(resize).observe(view);resize();
      render=now=>{
        raf=0;if(!visible||!width||!height)return;
        const calm=Fluid.calm(),dt=Math.min(2,(now-last)/16.67||1);last=now;
        let active=false;
        if(!drag&&!calm&&Math.abs(velocity)>.001){rot+=velocity*dt;velocity*=Math.pow(.91,dt);active=true}
        const h=6*height/width;
        clothes.forEach((c,i)=>{
          const selected=i===idx,hero=open&&selected,side=Math.sign(i-idx);
          const scale=Math.min(selected?2.6:1.95,h*(pieces[i].look.beanie?selected?.75:.72:1.12))*(pieces[i].p==='vtech'&&!selected?.94:1);
          const goal={x:hero?0:(i-2.5)*.8+(selected?0:side*.42),s:hero?Math.min(4.75,h*(pieces[i].look.beanie?.64:.74)):scale,y:hero?.025*h:0,a:hero?rot:selected?0:-1.12};
          const prev=c.x;
          for(const k of ['x','y','s','a']){
            const delta=goal[k]-c[k];
            if(Math.abs(delta)>.001&&!calm){c[k]+=delta*(1-Math.pow(k==='a'?.76:.81,dt));active=true}else c[k]=goal[k];
          }
          if(!calm){c.v+=((prev-c.x)*.2-c.swing*.09)*dt;c.v*=Math.pow(.84,dt);c.swing+=c.v*dt;if(Math.abs(c.v)+Math.abs(c.swing)>.001)active=true}
          c.pivot.position.set(c.x,c.y,hero?3:selected?1:0);c.pivot.scale.setScalar(c.s);
          c.pivot.rotation.set(0,c.a,Fluid.clamp(c.swing,-.32,.32),'ZXY');
          const fade=open&&!hero;
          if(fade!==c.fade){
            c.fade=fade;
            c.pivot.traverse(m=>{if(m.isMesh&&m.visible){
              m.material.transparent=fade;m.material.opacity=fade?.095:1;m.material.needsUpdate=true;
            }});
          }
        });
        gl.render(scene,cam);if(active)wake();
      };
      root.classList.add('ready');wake();
    }
  }
  function compare(host,changed){
    const choices=V.products.flatMap(p=>p.colors.map(c=>({p,c})));
    const first=Shop.bag()[0],pair=[choices.findIndex(({p,c})=>p.id===first.p&&c.id===first.c),choices.findIndex(({p})=>p.id===(first.p==='beanie'?'hoodie':'beanie'))];
    host.innerHTML=`<details><summary>Compare looks & add extras</summary><div class="pairing"><article></article><article></article></div></details>
      <div class="extra"></div><p role="status"></p>`;
    const articles=[...host.querySelectorAll('article')],note=host.querySelector('[role=status]'),extra=host.querySelector('.extra');
    const closed=p=>p.drop&&!V.dropOpen;
    function suggest(){
      const owned=new Set(Shop.bag().map(i=>i.p));
      const pick=['beanie','hoodie','vtech','set'].map(id=>P[id]).find(p=>!owned.has(p.id)&&!(p.id==='beanie'&&owned.has('set'))&&!closed(p)&&(!p.sizes.length||p.sizes.some(s=>!p.soldOut.includes(s))));
      extra.hidden=!pick;if(!pick)return;
      extra.innerHTML=`<img src="img/${pick.colors[0].photos[0]}.webp" alt=""><div>Complete the look<br><b>${esc(pick.short||pick.name)} · ${money(pick.price)}</b></div><button class="link">${pick.sizes.length?'Choose size':'+ Add'}</button>`;
      extra.querySelector('button').onclick=()=>{
        if(!pick.sizes.length)return add(pick,pick.colors[0],'');
        pair[1]=choices.findIndex(v=>v.p===pick);draw(1);host.querySelector('details').open=true;
        articles[1].querySelector('[data-size]').focus();
      };
    }
    function add(p,c,size){
      if(closed(p)||p.soldOut.includes(size)||p.sizes.length&&!p.sizes.includes(size))return;
      Shop.add(p.id,c.id,size);changed();suggest();
      note.textContent=p.name+' added. ';
      const undo=document.createElement('button');undo.className='link';undo.textContent='Undo';note.append(undo);
      undo.onclick=()=>{
        const items=Shop.bag(),i=items.findIndex(v=>v.p===p.id&&v.c===c.id&&v.s===size);
        if(i>=0&&--items[i].q===0)items.splice(i,1);
        Shop.saveBag();changed();suggest();note.textContent='Addition removed.';
      };
    }
    function draw(i){
      const {p,c}=choices[pair[i]],a=articles[i];
      a.innerHTML=`<select aria-label="Compare piece ${i+1}">${choices.map((v,j)=>`<option value="${j}" ${j===pair[i]?'selected':''}>${esc(v.p.short||v.p.name)} · ${v.c.name}</option>`).join('')}</select>
        <img src="img/${c.photos[0]}.webp" alt="${esc(p.name)} in ${c.name}"><h3>${esc(p.name)} · ${c.name}</h3>
        <p>${esc(p.about)}</p><select data-size aria-label="Size for ${esc(p.name)}">${p.sizes.length?'<option value="">Choose size</option>'+p.sizes.map(s=>`<option ${p.soldOut.includes(s)?'disabled':''}>${s}</option>`).join(''):'<option value="">One size</option>'}</select><button class="btn"></button>`;
      a.querySelector('select').onchange=e=>{pair[i]=+e.target.value;draw(i);a.querySelector('select').focus()};
      const size=a.querySelector('[data-size]'),btn=a.querySelector('button');
      size.onchange=()=>{btn.disabled=closed(p)||!!p.sizes.length&&!size.value;btn.textContent=closed(p)?'Closed':'Add · '+money(priceOf(p,size.value))};
      size.onchange();btn.onclick=()=>add(p,c,size.value);
    }
    draw(0);draw(1);suggest();
  }
  return {rail,load,engine,prints,compare};
})();
