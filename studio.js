window.Studio = (() => {
  const {V, esc, money, priceOf, bag, saveBag, totals, label} = Shop;
  const image = l => 'img/archive/'+l.id+'.jpg';
  const key = 'valor-until';
  let requestedLook = 0;
  const nav = '<a href="#main">Store</a>';
  function access(el, open) {
    if (+sessionStorage.getItem(key)>Date.now()) return open();
    el.innerHTML = `<section class="lock"><form><img width="52" src="img/lion-sand.svg" alt=""><h1>Owner access</h1><label>Dashboard password<input required type="password" autocomplete="current-password"></label><button class="btn sand">Unlock</button><p role="alert"></p>${V.demo ? '<p class="fine">This demo unlocks with the password valor.</p>' : ''}${nav}</form></section>`;
    el.querySelector('form').onsubmit=async e=>{
      e.preventDefault();
      const field=el.querySelector('input');
      const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(field.value.replace(/’/g,"'")));
      const hash=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
      const demoOk=V.demo && field.value.trim().toLowerCase()==='valor';
      if(hash!=='9615a98c8f39a7dce0de6f15222fc2c5d3bbebc758dcbbd49c6622bdfd2b883a' && !demoOk){
        el.querySelector('[role=alert]').textContent='Try that password again.'; field.select(); return;
      }
      sessionStorage.setItem(key,Date.now()+1800000); open();
    };
  }
  /* Two home screens, one component. Tiles marked demo go away when demo is false. */
  const F='library/film/', A='library/art/';
  function worlds(el,bye){
    const last=()=>{const c=Chat.last();return c?`Your last word at the show: “${c.x}”`:'Three seats, a camera, and a crowd that claps back.'};
    Console.mount(el,bye,{key:'home',label:'Rooms',head:`<a href="#main">Store</a>${V.demo?'<a href="#tour">Tour</a>':''}`,tiles:[
      {t:'The show',demo:1,line:'Take a seat. The clothes walk to you.',go:'Take your seat',href:'#show',img:F+'fashion-show.webp',film:F+'fashion-show.mp4',pos:'50% 22%',say:last,cards:[['Shop what walked','#built','img/hoodie-navy-front.webp'],['Backstage','#backstage','img/archive/8.jpg']].map(([t,href,img])=>({t,href,img}))},
      {t:'The House',line:'One of each, on the floor. The high bid leads.',go:'Step inside',href:'#house',img:'library/pieces/lion-speaker.webp',cut:1,say:'Bid on it. Nothing is charged.',cards:[['The basketball throne','ball-throne'],['The stone arcade','lion-arcade'],['The eclipse throne','eclipse-throne']].map(([t,id])=>({t,href:'#house/'+id,img:`library/pieces/${id}.webp`,cut:1}))},
      {t:'The archive',line:'Every fit, film, picture and book, all in one place.',go:'Look through it',href:'#archive',img:A+'r07.webp',thumb:A+'r07.s.webp',pos:'50% 18%',say:'Forty fits, thirty pictures, fourteen films, five books.',cards:[['Films','films',F+'throne-room.webp'],['Books','books','library/books/air/1.webp'],['Pictures','art',A+'r05.s.webp']].map(([t,id,img])=>({t,href:'#archive/'+id,img}))},
      {t:'Backstage',demo:1,line:'Fifteen fits getting ready before the lights go down.',go:'Go backstage',href:'#backstage',img:'img/archive/8.jpg',pos:'50% 24%',say:'Walk the room. Every rack is open.'},
      {t:'Ghost gallery',demo:1,line:'The clothes hang in the air with nobody in them.',go:'Walk the hall',href:'#gallery',img:'img/archive/13.jpg',pos:'50% 24%',say:'Everything hanging here is in the store.'},
      {t:'The store',line:'Pull a piece off the rail and look at it.',go:'Shop the rail',href:'#built',img:'img/vtech-black-2.webp',pos:'50% 16%',say:'Hoodies, beanies, sets and V-Tech.'},
      {t:'The Pride',demo:1,line:'Vote on the next color. Points for showing up.',go:'See your card',href:'#pride',img:'library/looks/12-rooftop-halo-shadow.webp',thumb:'library/looks/12-rooftop-halo-shadow.s.webp',pos:'50% 42%',say:'Pine, Oxblood or Cloud. The crowd decides.'},
      {t:'Teams',demo:1,line:'Type the words, see the back, get the price.',go:'Dress the team',href:'#team',img:'library/looks/05-locker-steam-dove.webp',thumb:'library/looks/05-locker-steam-dove.s.webp',pos:'50% 50%',say:'Send your design down the runway before you order it.'},
      {t:'Film desk',demo:1,line:'Pick a day and see the price before you call.',go:'Book a film',href:'#film',img:F+'lion-in-the-square.webp',film:F+'lion-in-the-square.mp4',pos:'50% 40%',say:'Valor Media Group.'}
    ].filter(t=>V.demo||!t.demo)});
  }
  const tabs=[['','Home'],['library','Library'],['sent','Sent'],['shop','Shop & cart'],['auction','Auction'],['map','Site map']];
  const bar=at=>`<header class="rtop dbar"><a class="brand" href="#main" aria-label="Valor, back to the store"><img src="img/lion-sand.svg" alt="" width="34" height="44"></a><nav aria-label="Anthony’s desk">${tabs.map(([k,t])=>`<a href="#studio${k&&'/'+k}" ${k===at?'aria-current="page"':''}>${t}</a>`).join('')}<a href="owner.html">Inventory</a>${V.demo?'<a href="#hq">Orders</a>':''}</nav><button class="plain" type="button" data-lock>Lock</button></header>`;
  function desk(el,bye,arg=''){
    access(el,()=>{
      const [view,at]=arg.split('/'),lock=()=>{sessionStorage.removeItem(key);location.reload()};
      const timer=setTimeout(lock,Math.max(0,+sessionStorage.getItem(key)-Date.now()));bye(()=>clearTimeout(timer));
      const locks=()=>el.querySelectorAll('[data-lock]').forEach(b=>b.onclick=lock);
      if(view==='library'){Library.wall(el,bye,{desk:true,base:'#studio/library',at,head:bar('library')});return locks()}
      if(view==='sent'){Library.sent(el,bye,bar('sent'));el.addEventListener('click',e=>{if(e.target.closest('[data-lock]'))lock()});return}
      if(view==='auction'){
        el.innerHTML=`<div class="dark deskbar">${bar('auction')}</div><section class="studio"><div class="workspace"></div></section>`;
        const stop=Auction.board(el.querySelector('.workspace'));bye(()=>stop?.());return locks();
      }
      if(view==='shop'||view==='map'){
        el.innerHTML=`<div class="dark deskbar">${bar(view)}</div><section class="studio"><div class="workspace"></div></section>`;
        const box=el.querySelector('.workspace'),stop=view==='map'?graph(box,()=>{location.hash='studio/shop'}):shop(box);bye(()=>stop?.());return locks();
      }
      const h=new Date().getHours(),n=Library.picks.all.length;
      Console.mount(el,bye,{key:'desk',label:`Good ${h<12?'morning':h<18?'afternoon':'evening'}, Anthony.`,head:'<a href="#main">Store</a><button class="plain" type="button" data-lock>Lock</button>',tiles:[
        {t:'Library',line:'Everything made for Valor, ready to look at.',go:'Open the library',href:'#studio/library',img:A+'r07.webp',thumb:A+'r07.s.webp',pos:'50% 18%',say:n?`${n} picked and waiting to be sent.`:'Fits, films, pictures, books and one of ones.',cards:[['Films','films',F+'throne-room.webp'],['Books','books','library/books/stand/1.webp'],['Plans','plans','library/books/filmpack/1.webp']].map(([t,id,img])=>({t,href:'#studio/library/'+id,img}))},
        {t:'Resale books',line:'The CART books, page by page.',go:'Open the shelf',href:'#studio/library/resale',img:'library/books/cart1/1.webp',pos:'50% 34%',say:'Only here, behind your password.'},
        {t:'Dispatch',line:'Pick a few things and send somebody a page of their own.',go:'See what you sent',href:'#studio/sent',img:'library/looks/10-flower-bouquet-arch.webp',thumb:'library/looks/10-flower-bouquet-arch.s.webp',pos:'50% 34%',say:'They can heart what they like and text you back.'},
        {t:'Orders',demo:1,line:'Approve it, pack it, ship it.',go:'Open the desk',href:'#hq',img:'img/set-navy.webp',pos:'50% 50%',say:()=>{const w=Demo.s.orders.filter(o=>o.st<2).length;return w?`${w} ${w===1?'order is':'orders are'} waiting on you.`:'Nothing is waiting on you.'}},
        {t:'Shop & cart',line:'Change a price, the announcement or the bag.',go:'Edit the shop',href:'#studio/shop',img:'img/hoodie-sand-front.webp',pos:'50% 40%',say:'Changes show in this browser right away.'},
        {t:'Inventory',line:'Sizes, films and what plays on the pad.',go:'Open inventory',href:'owner.html',img:F+'market-day.webp',pos:'50% 40%',say:'Save the file there when you want to keep a change.'},
        {t:'Site map',line:'Every page, piece and film, and how they connect.',go:'Open the map',href:'#studio/map',img:A+'r23.webp',thumb:A+'r23.s.webp',pos:'50% 40%',say:'Drag a point and its neighbors follow.'},
        {t:'Auction',line:'Open, hold, or sell the one-of-ones.',go:'Run the floor',href:'#studio/auction',img:'library/pieces/ball-throne.webp',cut:1,say:()=>{const s=Auction.summary();return s.waiting?`${s.waiting} waiting on a decision.`:`${s.open} open. High bid ${money(s.high)}.`}},
        {t:'The House',line:'The one-of-ones, in 3D.',go:'Step inside',href:'#house',img:'library/pieces/lion-arcade.webp',cut:1,say:'One of each. The high bid leads.'}
      ].filter(t=>V.demo||!t.demo)});locks();
    })
  }
  function shop(box){
    box.innerHTML=`<h1>Shop & cart</h1><p>Changes apply in this browser. Export the content file from Inventory & films to move them to another copy.</p>
    <div class="editgrid"><form><label>Store announcement<input name="notice" maxlength="160" value="${esc(V.notice)}"></label>
    <label>Two-hoodie discount ($)<input name="off" required type="number" min="0" value="${V.twoHoodies.off}"></label>
    ${V.products.map(p=>`<fieldset><legend>${esc(p.name)}</legend>${['price','big'].filter(k=>p[k]).map(k=>`<label>${k==='big'?'2X / 3X':'Price'} ($)<input type="number" required min="1" max="9999" name="${p.id+k}" value="${p[k]}"></label>`).join('')}</fieldset>`).join('')}
    <p role="alert"></p><button class="btn">Save store changes</button></form><section class="side"></section></div>`;
    const f=box.querySelector('form'), cart=box.querySelector('.side');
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
    const groups=['Pages','Shop','img/','film/','img/archive/','show/','library/'];
    groups.forEach((g,i)=>add(g,g,i,'Browse the '+g+' connections below.'));
    const pages={main:'Store',show:'Runway',backstage:'Backstage',gallery:'Ghost gallery',house:'The House',archive:'The archive',worlds:'Rooms',checkout:'Checkout',track:'Tracking',hq:'Orders',reviews:'Reviews',pride:'The Pride',tag:'Tags',gift:'Gift cards',film:'Film desk',team:'Teams',tour:'Tour',media:'Media',built:'Clothes',story:'Story'};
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
    for(const shelf of Library.shelves){
      const id='shelf:'+shelf.id;add(id,shelf.t,6,shelf.list.length+' things. '+shelf.line,'#studio/library/'+shelf.id,shelf.list[0].thumb);link('library/',id);
      if(!shelf.desk)link('archive',id);if(shelf.id==='pieces')for(const x of shelf.list){add(x.code,x.t,6,'1 of 1. Open for bids.',x.flat?'#studio/library/pieces':'#house/'+x.id,x.thumb);link(id,x.code);if(!x.flat)link('house',x.code)}
      if(shelf.id==='films'||shelf.list[0].book)for(const x of shelf.list){add(x.code,x.t,6,x.book?x.sub+'. '+x.n+' pages.':'AI sample film.','#studio/library/'+shelf.id,x.thumb);link(id,x.code)}
    }
    Fittings.forEach((l,i)=>{
      const id='look'+l.id;add(id,l.name,4,'Fitting '+(i+1)+' · '+l.note+' Archive concept.','#backstage',image(l));
      link('img/archive/',id);link('backstage',id);link(id,['nia','cole','dre','mina'][i%4]+'.js');
    });
    box.innerHTML=`<div class="tools"><h1>Site map</h1><span>${nodes.length} nodes · ${edges.length} connections</span>
      <select aria-label="Find a node">${nodes.map((n,i)=>`<option value="${i}">${esc(n.name)}</option>`).join('')}</select>
      <button aria-label="Zoom out">−</button><button aria-label="Zoom in">+</button><button>Recenter</button></div>
      <div class="atlas"><canvas aria-label="Drag nodes or the background. Choose a node from the list for details."></canvas><section class="side"></section></div>`;
    const cv=box.querySelector('canvas'),ctx=cv.getContext('2d'),info=box.querySelector('.side'),select=box.querySelector('select');
    let chosen,scale,x,y,drag,raf,energy=0,w,h;
    const colors=['#9ccaff','#ffe0a8','#71dad0','#c4a3ff','#ff92ad','#a4eb90','#ffcb05'];
    groups.forEach((g,i)=>{
      const cluster=nodes.filter(n=>n.group===i),cx=i===6?0:(i%3-1)*400,cy=i===6?0:(i<3?-1:1)*385;
      cluster.forEach((n,j)=>{
        const a=j*2.4,r=j?49+Math.sqrt(j)*26:0;
        n.x=n.homeX=cx+r*Math.cos(a);n.y=n.homeY=cy+r*Math.sin(a);n.vx=n.vy=0;
      });
    });
    function choose(n){
      chosen=n;select.value=nodes.indexOf(n);
      info.innerHTML=`<small>${groups[n.group]} &nbsp; / &nbsp; ${n.links.length} links</small><h2>${esc(n.name)}</h2>
      ${n.photo?`<img src="${n.photo}" alt="">`:''}<p>${esc(n.detail)}</p>
      ${n.url==='edit'?'<button data-edit>Edit shop</button>':n.url?`<a href="${n.url}">Open page</a>`:''}
      <hr>${n.links.map((v,i)=>`<button data-go="${i}">${esc(v.name)}</button>`).join('')}`;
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
    function fit(){w=cv.clientWidth;h=cv.clientHeight;cv.width=w*2;cv.height=h*2;scale=Math.min(w/1240,h/1130);x=w/2;y=h/2;paint()}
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
