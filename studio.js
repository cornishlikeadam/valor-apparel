window.Studio = (() => {
  const {V, esc, money, priceOf, bag, saveBag, totals, label} = Shop;
  const image = l => 'img/archive/'+l.id+'.jpg';
  const key = 'valor-until';
  let requestedLook = 0;
  const nav = '<a href="#main">← Store</a>';
  function access(el, open) {
    if (+sessionStorage.getItem(key)>Date.now()) return open();
    el.innerHTML = `<section class="lock"><form><img width="52" src="img/lion-sand.svg" alt=""><h1>Owner access</h1><label>Dashboard password<input required type="password" autocomplete="current-password"></label><button class="btn sand">Unlock</button><p role="alert"></p>${nav}</form></section>`;
    el.querySelector('form').onsubmit=async e=>{
      e.preventDefault();
      const field=el.querySelector('input');
      const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(field.value.replace(/’/g,"'")));
      if(Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')!=='9615a98c8f39a7dce0de6f15222fc2c5d3bbebc758dcbbd49c6622bdfd2b883a'){
        el.querySelector('[role=alert]').textContent='Try that password again.'; field.select(); return;
      }
      sessionStorage.setItem(key,Date.now()+1800000); open();
    };
  }
  function worlds(el,bye){
    const scenes=[
      ['Electric blue','Runway','show',10,'#125aff','Three angles on the live collection.'],
      ['After hours','Backstage','backstage',8,'#b4224c','Fifteen archive looks before the curtain rises.'],
      ['Celadon','Ghost gallery','gallery',13,'#009d89','Follow the curve and fly above the collection.']
    ];
    el.innerHTML=`<section class="worlds"><header><img src="img/lion-sand.svg" width="32" alt="">VALOR &nbsp; / &nbsp; ENVIRONMENTS ${nav}</header><div class="waves"></div><div class="worldcopy"><small></small><h1></h1><p></p><a class="btn"></a></div><div class="worldrow">${scenes.map(([name,title,,id])=>`<button aria-label="${name}, ${title}"><img src="img/archive/${id}.jpg" alt=""><span>${title}</span></button>`).join('')}</div></section>`;
    const root=el.firstChild, buttons=[...root.querySelectorAll('button')];
    function select(i){
      const [name,title,url,id,color,desc]=scenes[i];
      root.style.setProperty('--tone',color); root.style.setProperty('--portrait',`url(img/archive/${id}.jpg)`);
      root.querySelector('small').textContent='0'+(i+1)+'   /   '+name;
      root.querySelector('h1').textContent=title;root.querySelector('p').textContent=desc;
      const link=root.querySelector('.worldcopy a');link.href='#'+url;link.textContent='Enter '+title+'   →';
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
    }
    buttons.forEach((b,i)=>{b.onclick=()=>select(i); b.onfocus=b.onclick});
    const arrows=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)) buttons[(buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true')+(e.key==='ArrowRight'?1:2))%3].focus()};
    addEventListener('keydown',arrows);bye(()=>removeEventListener('keydown',arrows)); select(0);
  }
  function desk(el,bye){
    access(el,()=>{
      el.innerHTML=`<section class="studio"><header>${nav}<strong>VALOR &nbsp; / &nbsp; Anthony’s dashboard</strong><button data-lock>Lock</button></header>
        <nav><button data-tab="map">Site map</button><button data-tab="shop">Shop & cart</button><a href="owner.html">Inventory & films ↗</a>${V.demo?'<a href="#hq">Orders & activity ↗</a>':''}</nav><div class="workspace"></div></section>`;
      const box=el.querySelector('.workspace');let stop;
      const lock=()=>{sessionStorage.removeItem(key);location.reload()};
      el.querySelector('[data-lock]').onclick=lock;
      const timer=setTimeout(lock,Math.max(0,+sessionStorage.getItem(key)-Date.now()));
      bye(()=>{clearTimeout(timer);stop?.()});
      function tab(name){
        stop?.();el.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===name));
        stop=name==='map'?graph(box,tab):shop(box);
      }
      el.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));tab('map');
    })
  }
  function shop(box){
    box.innerHTML=`<h1>Shop & cart</h1><p>Changes apply in this browser. Export the content file from Inventory & films to move them to another copy.</p>
    <div class="editgrid"><form><label>Store announcement<input name="notice" maxlength="160" value="${esc(V.notice)}"></label>
    <label>Two-hoodie discount ($)<input name="off" required type="number" min="0" value="${V.twoHoodies.off}"></label>
    ${V.products.map(p=>`<fieldset><legend>${esc(p.name)}</legend>${['price','big'].filter(k=>p[k]).map(k=>`<label>${k==='big'?'2X / 3X':'Price'} ($)<input type="number" required min="1" max="9999" name="${p.id+k}" value="${p[k]}"></label>`).join('')}</fieldset>`).join('')}
    <p role="alert"></p><button class="btn">Save store changes</button></form><aside></aside></div>`;
    const f=box.querySelector('form'), cart=box.querySelector('aside');
    f.onsubmit=e=>{
      e.preventDefault();const data=new FormData(f), draft=structuredClone(V);
      draft.notice=data.get('notice'); draft.twoHoodies.off=+data.get('off');
      for(const p of draft.products) for(const k of ['price','big']) if(p[k]) p[k]=+data.get(p.id+k);
      const h=draft.products.find(p=>p.id==='hoodie');
      if(draft.twoHoodies.off>2*Math.min(h.price,h.big||h.price))return f.querySelector('[role=alert]').textContent='Discount exceeds the price of two hoodies.';
      try{localStorage.setItem('valor-draft',JSON.stringify({base:JSON.stringify(VALOR),v:draft}));location.hash='main';location.reload()}catch{f.querySelector('[role=alert]').textContent='Storage blocked. Enable local storage to save.'}
    };
    function draw(){
      cart.innerHTML=`<h2>Current bag</h2><p>This device only</p>${bag().map((i,k)=>`<article><b>${esc(Shop.P[i.p].name)} · ${esc(label(i))}</b><p>${money(priceOf(Shop.P[i.p],i.s)*i.q)}</p><button data-index="${k}" data-d="-1" aria-label="Decrease quantity">−</button> ${i.q} <button data-index="${k}" data-d="1" aria-label="Increase quantity">+</button> <button data-index="${k}" data-d="0">Remove</button></article>`).join('')||'<p>The bag is empty.</p>'}<strong>Total &nbsp; ${money(totals().total)}</strong>`;
    }
    cart.onclick=e=>{const b=e.target.closest('[data-index]');if(!b)return;const k=+b.dataset.index,d=+b.dataset.d;if(!d|| (bag()[k].q+=d)<=0)bag().splice(k,1);saveBag();draw()};draw();
  }
  function graph(box,tab){
    const nodes=[], edges=[], byId=new Map();
    function add(id,name,group,detail,url,photo){
      const n={id,name,group,detail,url,photo,links:[]};nodes.push(n);byId.set(id,n);return n;
    }
    function link(a,b){
      const u=byId.get(a),v=byId.get(b);
      if(!u||!v||u.links.includes(v))return;
      u.links.push(v);v.links.push(u);edges.push([u,v]);
    }
    const groups=['Pages','Shop','img/','film/','img/archive/','show/'];
    groups.forEach((g,i)=>add(g,g,i,'Browse the '+g+' connections below.'));
    const pages={main:'Store',show:'Runway',backstage:'Backstage',gallery:'Ghost gallery',worlds:'Environments',checkout:'Checkout',track:'Tracking',hq:'Orders',reviews:'Reviews',pride:'The Pride',tag:'Tags',gift:'Gift cards',film:'Film desk',team:'Teams',tour:'Tour',media:'Media',built:'Clothes',story:'Story'};
    for(const [id,name] of Object.entries(pages)){
      add(id,name,0,'Store destination · #'+id,'#'+id);link('Pages',id);
    }
    for(const p of V.products){
      add(p.id,p.short||p.name,1,p.about+' · '+money(p.price),'edit','img/'+p.colors[0].photos[0]+'.webp');
      link('Shop',p.id);link('built',p.id);link('checkout',p.id);
      for(const c of p.colors){
        const id=p.id+':'+c.id;
        add(id,(p.short||p.name)+' / '+c.name,1,p.name+' · '+c.name+' · '+(p.sizes.join(' / ')||'One size'),'edit','img/'+c.photos[0]+'.webp');
        link(p.id,id);if(p.id!=='beanie'){link('show',id);link('gallery',id)}
        for(const file of c.photos){
          add(file,file,2,'img/'+file+'.webp','#built','img/'+file+'.webp');link(id,file);link('img/',file);
        }
      }
    }
    for(const f of V.films){const id='film:'+f.id;add(id,f.title,3,f.note+(f.sample?' · AI sample':''),'#media');link('film/',id);link('media',id)}
    for(const [k,items] of Object.entries(V.pads)){
      const id='pad:'+k;add(id,k+' pad',3,'Six panels on the '+k+' pad.','#main');link('main',id);items.forEach(i=>link(id,i));
    }
    for(const f of ['three','art','show','gallery','dre','nia','cole','mina']){
      const id=f+'.js';add(id,id,5,'show/'+id+' · '+(['dre','nia','cole','mina'].includes(f)?'Animated cast member':'3D scene resource'));link('show/',id);
      for(const scene of ['show','gallery','backstage'])if(f!=='gallery'||scene==='gallery')link(scene,id);
    }
    Fittings.forEach((l,i)=>{
      const id='look'+l.id;add(id,l.name,4,'Fitting '+(i+1)+' · '+l.note+' Archive concept.','#backstage',image(l));
      link('img/archive/',id);link('backstage',id);link(id,['nia','cole','dre','mina'][i%4]+'.js');
    });
    box.innerHTML=`<div class="tools"><h1>Site map</h1><span>${nodes.length} nodes · ${edges.length} connections</span>
      <select aria-label="Find a node">${nodes.map((n,i)=>`<option value="${i}">${esc(n.name)}</option>`).join('')}</select>
      <button aria-label="Zoom out">−</button><button aria-label="Zoom in">+</button><button>Recenter</button></div>
      <div class="atlas"><canvas aria-label="Drag nodes or the background. Choose a node from the list for details."></canvas><aside></aside></div>`;
    const cv=box.querySelector('canvas'),ctx=cv.getContext('2d'),info=box.querySelector('aside'),select=box.querySelector('select');
    let chosen,scale,x,y,drag,raf,energy=0,w,h;
    const colors=['#9ccaff','#ffe0a8','#71dad0','#c4a3ff','#ff92ad','#a4eb90'];
    groups.forEach((g,i)=>{
      const cluster=nodes.filter(n=>n.group===i),cx=(i%3-1)*370,cy=(Math.floor(i/3)-.5)*355;
      cluster.forEach((n,j)=>{
        const a=j*2.4,r=j?49+Math.sqrt(j)*26:0;
        n.x=n.homeX=cx+r*Math.cos(a);n.y=n.homeY=cy+r*Math.sin(a);n.vx=n.vy=0;
      });
    });
    function choose(n){
      chosen=n;select.value=nodes.indexOf(n);
      info.innerHTML=`<small>${groups[n.group]} &nbsp; / &nbsp; ${n.links.length} links</small><h2>${esc(n.name)}</h2>
      ${n.photo?`<img src="${n.photo}" alt="">`:''}<p>${esc(n.detail)}</p>
      ${n.url==='edit'?'<button data-edit>Edit shop →</button>':n.url?`<a href="${n.url}">Open page ↗</a>`:''}
      <hr>${n.links.map((v,i)=>`<button data-go="${i}">${esc(v.name)} →</button>`).join('')}`;
      info.scrollTop=0;paint();
    }
    function center(n){scale=Math.max(scale,1.2);x=w/2-n.x*scale;y=h/2-n.y*scale;choose(n)}
    info.onclick=e=>{
      if(e.target.closest('a')&&chosen.id.startsWith('look'))requestedLook=Fittings.findIndex(l=>'look'+l.id===chosen.id);
      if(e.target.hasAttribute('data-edit'))tab('shop');else if(e.target.hasAttribute('data-go'))center(chosen.links[e.target.dataset.go])};
    select.onchange=()=>center(nodes[select.value]);
    function paint(){
      if(!chosen)return;
      ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,w,h);ctx.translate(x,y);ctx.scale(scale,scale);
      for(const active of [false,true])for(const [a,b] of edges){
        if((a===chosen||b===chosen)!==active)continue;
        ctx.strokeStyle=active?colors[chosen.group]:'#a8cfff29';ctx.lineWidth=(active?1.6:.7)/scale;
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo((a.x+b.x)/2,a.y,b.x,b.y);ctx.stroke();
      }
      for(const n of nodes){
        const big=groups.includes(n.id),hit=n===chosen||chosen.links.includes(n);
        ctx.fillStyle=colors[n.group];ctx.beginPath();ctx.arc(n.x,n.y,(big?10:6)/Math.min(scale,1),0,7);ctx.fill();
        if(n===chosen){ctx.strokeStyle='white';ctx.lineWidth=3/scale;ctx.stroke()}
      }
      const used=[];
      for(const n of [chosen,...nodes.filter(n=>n!==chosen).sort((a,b)=>Number(groups.includes(b.id))-Number(groups.includes(a.id)))]){
        const big=groups.includes(n.id);
        if(scale<.9&&!big&&n!==chosen&&!chosen.links.includes(n))continue;
        ctx.font=(big?'bold ':'')+13/scale+'px Barlow, sans-serif';ctx.textAlign='center';
        const width=ctx.measureText(n.name).width*scale+10,px=n.x*scale,py=n.y*scale+24;
        if(used.some(([a,b,c])=>Math.abs(px-a)<(width+c)/2&&Math.abs(py-b)<18))continue;
        used.push([px,py,width]);ctx.fillStyle='#0b172eee';ctx.fillRect(n.x-width/2/scale,(py-13)/scale,width/scale,17/scale);
        ctx.fillStyle=big?colors[n.group]:'white';ctx.fillText(n.name,n.x,py/scale);
      }
    }
    function fit(){w=cv.clientWidth;h=cv.clientHeight;cv.width=w*2;cv.height=h*2;scale=Math.min(w/1150,h/780);x=w/2;y=h/2;paint()}
    function zoom(m,a=w/2,b=h/2){const s=Math.max(.23,Math.min(4,scale*m));x=a+(x-a)*s/scale;y=b+(y-b)*s/scale;scale=s;paint()}
    box.querySelectorAll('.tools button').forEach((b,i)=>b.onclick=()=>i===2?fit():zoom(i?1.35:.74));
    cv.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001),e.offsetX,e.offsetY)};
    function settle(){
      for(const n of nodes){
        if(n===drag?.node)continue;
        for(const k of ['x','y']){
          const home='home'+k.toUpperCase(),v='v'+k;
          const pull=n.links.reduce((sum,l)=>sum+l[k]-l[home],0)/Math.max(1,n.links.length);
          n[v]=.74*n[v]+.09*(n[home]-n[k]+.58*pull);n[k]+=n[v];
        }
      }
      paint();raf=--energy>0?requestAnimationFrame(settle):0;
    }
    cv.onpointerdown=e=>{
      cv.setPointerCapture(e.pointerId);
      const dist=n=>Math.hypot(n.x*scale+x-e.offsetX,n.y*scale+y-e.offsetY);
      const node=nodes.reduce((a,b)=>dist(a)<dist(b)?a:b);
      drag={node:dist(node)<19?node:null,a:e.offsetX,b:e.offsetY};
      if(drag.node)choose(node);
    };
    cv.onpointermove=e=>{
      if(!drag)return;
      const dx=e.offsetX-drag.a,dy=e.offsetY-drag.b;drag.a=e.offsetX;drag.b=e.offsetY;
      if(drag.node){drag.node.x+=dx/scale;drag.node.y+=dy/scale;energy=65;if(!raf)settle()}
      else{x+=dx;y+=dy;paint()}
    };
    cv.onlostpointercapture=()=>{if(drag?.node){energy=65;if(!raf)settle()}drag=null};
    const ro=new ResizeObserver(()=>{if(w!==cv.clientWidth||h!==cv.clientHeight)fit()});ro.observe(cv);fit();choose(byId.get('backstage'));
    return ()=>{ro.disconnect();cancelAnimationFrame(raf)};
  }
  return {desk,worlds,access,takeLook(){const i=requestedLook;requestedLook=0;return i}};
})();
