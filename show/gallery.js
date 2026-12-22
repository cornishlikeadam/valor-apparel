/* The Ghost Gallery (walk-in): a curved navy hall where the clothes hang with no one in them.
   Scroll or drag walks the ring, tapping a piece glides in close, tapping again opens it.
   ValorGallery.mount(root, { pieces, onProgress(f), onState(mode, i), onOpen(piece) })
     pieces: [{ p, c, name, sub, wall: 'out'|'in', a: angle, look: { model, garment, hex, beanie } }] in walk order
     -> { stop, focus(i), next(), prev(), back(), overhead(on), focused, mode } */
window.ValorGallery = (() => {
  const { clamp, calm } = Fluid, T = THREE;
  const loadScript = src => new Promise((ok, no) => { if (document.querySelector(`script[src="${src}"]`)?.dataset.ok) return ok(); const s = document.createElement('script'); s.src = src; s.onload = () => { s.dataset.ok = 1; ok() }; s.onerror = no; document.head.append(s) });
  const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src });
  const KINDS = ['body', 'eyes', 'brow', 'lash', 'hair', 'shoes', 'pants', 'jacket', 'beanie', 'pullover'];
  const kindOf = o => KINDS.find(k => o.name.startsWith(k) || o.parent?.name === k);

  async function mount(root, o) {
    const cv = document.createElement('canvas'); cv.className = 'gal-cv'; cv.tabIndex = 0; cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', 'Ghost gallery, a curved 3D hall. Scroll or drag to walk round, arrow keys move between pieces, Enter opens the focused piece.');
    root.prepend(cv);
    const r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.25;
    const im = Object.fromEntries(await Promise.all(Object.entries(ValorArt).map(async ([k, v]) => [k, await image(v)])));
    const ctex = (img, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t };
    const art = { crest: ctex(im.crest, 609, 697), back: ctex(im.back, 882, 388), cap: ctex(im.cap, 965, 434), lion: ctex(im.lion, 512, 666) };
    await document.fonts.load('italic 800 90px "Barlow Condensed"').catch(() => {});
    await document.fonts.load('500 34px "Barlow"').catch(() => {});

    const sc = new T.Scene(); sc.background = new T.Color(0x0a1122); sc.fog = new T.Fog(0x0a1122, 12, 42);
    { const pm = new T.PMREMGenerator(r); sc.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; sc.environmentIntensity = .55 }
    sc.add(new T.HemisphereLight(0xbfd0ee, 0x141a2a, 1.35));
    const key = new T.DirectionalLight(0xffe9c4, 2.6); key.position.set(10, 14, 6); sc.add(key);
    const rim = new T.DirectionalLight(0x8fb0e8, 1.2); rim.position.set(-8, 5, -9); sc.add(rim);

    /* ---------- the hall: ring corridor, navy walls, sand light from above each piece ---------- */
    const R = 18, RIN = 12.2, H = 6.2;
    const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t };
    const wallTex = top => mkCanvas(512, 256, x => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#0a1122'); g.addColorStop(.38, top); g.addColorStop(.62, top); g.addColorStop(.82, '#14263f'); g.addColorStop(1, '#0d1730'); x.fillStyle = g; x.fillRect(0, 0, 512, 256) });
    const outer = new T.Mesh(new T.CylinderGeometry(R, R, H, 160, 1, true), new T.MeshBasicMaterial({ map: wallTex('#1b2d4f'), side: T.BackSide })); outer.position.y = H / 2; sc.add(outer);
    const inner = new T.Mesh(new T.CylinderGeometry(RIN, RIN, H, 120, 1, true), new T.MeshBasicMaterial({ map: wallTex('#22355c'), side: T.FrontSide })); inner.position.y = H / 2; sc.add(inner);
    const floorTex = mkCanvas(1024, 1024, x => {
      x.fillStyle = '#0b1322'; x.fillRect(0, 0, 1024, 1024);
      const g = x.createRadialGradient(512, 512, 0, 512, 512, 512);
      g.addColorStop(0, '#0b1322'); g.addColorStop(.66, '#0e1a30'); g.addColorStop(.7, '#16263f'); g.addColorStop(.88, '#1a2b4e'); g.addColorStop(1, '#0d1730');
      x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
      x.strokeStyle = 'rgba(236,211,180,.12)'; x.lineWidth = 2;
      for (const rr of [12.35, 17.85]) { x.beginPath(); x.arc(512, 512, rr / R * 512, 0, 6.29); x.stroke() }
    });
    const floor = new T.Mesh(new T.CircleGeometry(R, 160), new T.MeshBasicMaterial({ map: floorTex })); floor.rotation.x = -Math.PI / 2; sc.add(floor);
    const ceilMat = new T.MeshBasicMaterial({ color: 0x0a1122, transparent: true });
    const ceil = new T.Mesh(new T.CircleGeometry(R, 160), ceilMat); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; sc.add(ceil);
    const glowTex = mkCanvas(256, 512, x => {
      const g = x.createRadialGradient(128, 288, 8, 128, 288, 190);
      g.addColorStop(0, 'rgba(246,220,184,.95)'); g.addColorStop(.32, 'rgba(246,220,184,.55)'); g.addColorStop(.66, 'rgba(246,220,184,.18)'); g.addColorStop(1, 'rgba(246,220,184,0)');
      x.fillStyle = g; x.fillRect(0, 0, 256, 512);
      x.globalCompositeOperation = 'destination-in';
      const m = x.createLinearGradient(0, 0, 0, 512); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(.4, 'rgba(0,0,0,1)'); m.addColorStop(.7, 'rgba(0,0,0,.16)'); m.addColorStop(.9, 'rgba(0,0,0,0)');
      x.fillStyle = m; x.fillRect(0, 0, 256, 512);
    });
    const shadowTex = mkCanvas(256, 256, x => { const g = x.createRadialGradient(128, 128, 10, 128, 128, 126); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.6, 'rgba(0,0,0,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256) });
    const labelTex = (name, sub) => mkCanvas(640, 260, x => {
      x.fillStyle = '#b8a888'; x.fillRect(30, 18, 54, 3);
      x.fillStyle = '#f2ece2'; x.textBaseline = 'alphabetic'; let z = 96;
      do { x.font = `italic 800 ${z}px "Barlow Condensed"` } while (x.measureText(name.toUpperCase()).width > 580 && (z -= 6) > 30);
      x.fillText(name.toUpperCase(), 30, 118);
      x.font = '500 34px "Barlow"'; x.fillStyle = 'rgba(236,211,180,.9)'; if ('letterSpacing' in x) x.letterSpacing = '5px';
      x.fillText(sub.toUpperCase(), 32, 205);
    });

    /* ---------- the pieces: dressed models with nobody inside ---------- */
    const pieces = o.pieces, hits = [], garments = [];
    let turn=0, momentum=0, zoom=1, lift=0, looking=false;
    const held=new Set();
    for (let i = 0; i < pieces.length; i++) {
      const pc = pieces[i], a = pc.a, wallR = pc.wall === 'out' ? R : RIN;
      const g = new T.Group();
      g.position.set(wallR * Math.cos(a), 0, wallR * Math.sin(a));
      g.rotation.y = pc.wall === 'out' ? Math.atan2(-Math.cos(a), -Math.sin(a)) : Math.atan2(Math.cos(a), Math.sin(a));
      sc.add(g);
      const bend = (geo, off) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const d = off + p.getX(i); p.setZ(i, pc.wall === 'out' ? wallR - Math.sqrt(Math.max(1, (wallR - .02) ** 2 - d * d)) : Math.sqrt(Math.max(1, (wallR + .02) ** 2 - d * d)) - wallR) } return geo };
      const glow = new T.Mesh(bend(new T.PlaneGeometry(4.4, 4.8, 24, 1), 0), new T.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false }));
      glow.position.set(0, 2.35, 0); glow.renderOrder = 1; g.add(glow);
      const d = await ValorShow.dress(pc.look, art);
      d.walk.weight = 0; d.idle.weight = 1; d.mix.setTime(i * .37); d.root.updateMatrixWorld(true);
      d.root.traverse(m => { if (!m.isMesh) return; const k = kindOf(m); if ((k==='pants'&&pc.p!=='vtech')||!['pants', 'jacket', 'pullover', 'beanie'].includes(k)) m.visible = false; m.castShadow = false; m.receiveShadow = false });
      const holder = new T.Group(); holder.position.set(0, .14, .5); holder.add(d.root); g.add(holder); garments.push({holder,d});
      const sh = new T.Mesh(new T.PlaneGeometry(1.9, 1.9), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
      sh.rotation.x = -Math.PI / 2; sh.position.set(0, .015, .5); sh.renderOrder = 2; g.add(sh);
      const sq = matchMedia('(max-width:819px), (orientation:portrait) and (max-width:1100px), (orientation:landscape) and (max-height:500px)').matches;
      const labOff = (pc.wall === 'out' ? -1 : 1) * (sq ? .8 : 1.45);
      const lab = new T.Mesh(bend(new T.PlaneGeometry(sq ? 1.25 : 1.4, sq ? .51 : .57, 16, 1), labOff), new T.MeshBasicMaterial({ map: labelTex(pc.name, pc.sub), transparent: true }));
      lab.position.set(labOff, 1.32, 0); g.add(lab);
      const hit = new T.Mesh(new T.PlaneGeometry(1.6, 2.15), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
      hit.position.set(0, 1.05, .5); hit.renderOrder = 3; hit.userData.i = i; g.add(hit); hits.push(hit);
      o.onProgress?.(i / pieces.length);
    }

    /* ---------- camera: pose (th, r, yaw, y, pitch) like the reference hall ---------- */
    const cam = new T.PerspectiveCamera(56, 1, .05, 140);
    const smallQ = () => matchMedia('(max-width:819px), (orientation:portrait) and (max-width:1100px), (orientation:landscape) and (max-height:500px)').matches;
    let S = smallQ();
    const TH0 = S ? .55 : .20;
    const walkPose = th => ({ th, r: S ? 15.4 : 15.6, yaw: S ? -.30 : -.18, y: S ? 1.90 : 1.92, pitch: S ? -.10 : -.12 });
    const focusPose = (pc, th) => pc.wall === 'out'
      ? { th, r: S ? 13.9 : 14.6, yaw: Math.PI / 2, y: S ? 1.05 : 1.25, pitch: S ? -.12 : -.1 }
      : { th, r: S ? 16.25 : 15.55, yaw: -Math.PI / 2, y: S ? 1.05 : 1.25, pitch: S ? -.12 : -.1 };
    const near = (a, ref) => ref + Math.atan2(Math.sin(a - ref), Math.cos(a - ref));
    const mod2 = v => ((v % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    let pose = { ...walkPose(TH0 + .16), r: walkPose(TH0).r - .35 }, target = TH0, mode = 'walk', focused = -1, tw = null, overTw = null, overMix = 0, dead = false, dragging = false;
    const camPos = new T.Vector3(), camTgt = new T.Vector3();
    function applyPose(p) {
      camPos.set(p.r * Math.cos(p.th), p.y, p.r * Math.sin(p.th));
      const tx = Math.sin(p.th), tz = -Math.cos(p.th), nx = Math.cos(p.th), nz = Math.sin(p.th);
      camTgt.set(camPos.x + Math.cos(p.yaw) * tx + Math.sin(p.yaw) * nx, camPos.y + p.pitch, camPos.z + Math.cos(p.yaw) * tz + Math.sin(p.yaw) * nz);
      cam.position.copy(camPos); cam.lookAt(camTgt);
    }
    const EZ = { th: t => 1 - Math.pow(1 - t, 4), yaw: t => 1 - (1 - t) * (1 - t), r: t => 1 - Math.pow(1 - t, 3), y: t => 1 - Math.pow(1 - t, 3), pitch: t => 1 - Math.pow(1 - t, 3), expo: t => 1 - Math.pow(2, -10 * t) };
    function glide(to, dur = .95, done, expo = false) {
      tw = { t0: performance.now(), dur: calm() ? 0 : dur * 1000, from: { ...pose }, to, done, expo };
    }
    function setState(m, i) {
      turn=momentum=lift=0;zoom=1;looking=false;held.clear();
      mode = m; focused = i; o.onState?.(m, i) }
    function focus(i) {
      if (dead) return;
      if (mode === 'over') { overhead(false); setTimeout(() => focus(i), calm() ? 0 : 900); return }
      const pc = pieces[i]; setState('focus', i);
      glide(focusPose(pc, near(pc.a, pose.th)));
    }
    function back() {
      if (mode === 'over') return overhead(false);
      if (mode === 'walk') return;
      setState('walk', -1); target = pose.th;
      glide(walkPose(pose.th));
    }
    function stepPiece(dir) { // dir +1 = next piece along the walk
      if (mode === 'over') return;
      let i;
      if (focused >= 0) i = (focused + dir + pieces.length) % pieces.length;
      else {
        let best = 1e9; i = 0;
        pieces.forEach((pc, k) => { const d = dir > 0 ? mod2(pose.th - pc.a) : mod2(pc.a - pose.th); if (d > .03 && d < best) { best = d; i = k } });
      }
      focus(i);
    }
    const OVER_P = new T.Vector3(7, 36, 7), OVER_T = new T.Vector3(0, 0, 0);
    function overhead(on) {
      if (dead || (on && mode === 'over') || (!on && mode !== 'over')) return;
      const fromP = camPos.clone(), fromT = camTgt.clone();
      let toP, toT;
      if (on) { toP = OVER_P; toT = OVER_T; setState('over', -1) }
      else { const wp = walkPose(target); pose = { ...wp }; applyPose(pose); toP = camPos.clone(); toT = camTgt.clone(); cam.position.copy(fromP); cam.lookAt(fromT); camPos.copy(fromP); camTgt.copy(fromT) }
      overTw = { t0: performance.now(), dur: calm() ? 0 : (on ? 1.15 : .95) * 1000, fromP, fromT, toP: toP.clone(), toT: toT.clone(), on };
      tw = null;
      if (!on) { /* mode flips back in tick when the flight lands */ }
    }

    /* ---------- input: scroll, drag and tap all drive the one angle ---------- */
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    const pick = e => {
      const b = cv.getBoundingClientRect(); if (!b.width) return -1;
      ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
      ray.setFromCamera(ndc, cam);
      const h = ray.intersectObjects(hits, false)[0];
      return h ? h.object.userData.i : -1;
    };
    let pd = null, hoverE = null;
    cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId) } catch {} pd = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), target0: target, moved: false, turn, lift, yaw:pose.yaw, pitch:pose.pitch, last:e.clientX } });
    cv.addEventListener('pointermove', e => {
      if (pd && e.pointerId === pd.id) {
        const dx = e.clientX - pd.x, dy = e.clientY - pd.y;
        if (!pd.moved && Math.max(Math.abs(dx), Math.abs(dy)) > 6) {
          pd.moved = true;
          if(mode==='over'){back();pd=null;return}
          if(mode==='walk'){pd.target0=pose.th;tw=null;dragging=true}
        }
        if(pd.moved&&mode==='focus'){
          turn=pd.turn+dx*.014;lift=clamp(pd.lift+dy*.002,-.45,.45);
          momentum=clamp((e.clientX-pd.last)*.008,-.13,.13);pd.last=e.clientX;
        }else if(pd.moved&&looking){
          pose.yaw=pd.yaw-dx*.005;pose.pitch=clamp(pd.pitch+dy*.004,-.7,.65);target=pose.th;
        }else if (pd.moved) target = pd.target0 + (Math.abs(dx) > Math.abs(dy) ? dx : dy) * (S ? .0042 : .0022);
      } else if (!pd && e.pointerType === 'mouse') hoverE = e;
    });
    const endPointer = e => {
      if (!pd || e.pointerId !== pd.id) return;
      const wasDrag = pd.moved, quick = performance.now() - pd.t < 500; pd = null; dragging = false;
      if (wasDrag || !quick) return;
      const i = pick(e);
      if (i >= 0) { i === focused ? o.onOpen?.(pieces[i]) : focus(i) }
      else if (mode === 'focus') back();
    };
    cv.addEventListener('pointerup', endPointer);
    cv.addEventListener('pointercancel', () => { pd = null; dragging = false });
    cv.addEventListener('wheel', e => {
      if (e.ctrlKey) return;
      e.preventDefault();
      if(mode==='focus'){zoom=clamp(zoom-e.deltaY*.0015,.85,2.25);return}
      if (mode !== 'walk') { back(); return }
      tw = null;
      target += -e.deltaY * (e.deltaMode === 1 ? 33 : 1) * .0016;
    }, { passive: false });
    cv.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); stepPiece(1) }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); stepPiece(-1) }
      else if (e.key === 'Escape') { e.preventDefault(); back() }
      else if (e.key === 'Enter' && focused >= 0) o.onOpen?.(pieces[focused]);
    });

    const walkKey=e=>{
      if(document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return;
      const k=e.key.toLowerCase();
      if(e.type==='keyup'){held.delete(k);return}
      if(mode==='walk'&&['w','a','s','d'].includes(k)){held.add(k);tw=null}
      if(k==='escape'&&mode==='focus')back();
    };
    const blur=()=>held.clear();
    addEventListener('keydown',walkKey);addEventListener('keyup',walkKey);addEventListener('blur',blur);
    /* ---------- run ---------- */
    let last = 0, raf = 0, pr = Math.min(devicePixelRatio, 1.75);
    function size() {
      const w = root.clientWidth, h = root.clientHeight; if (!w || !h) return;
      S = smallQ(); r.setPixelRatio(pr); r.setSize(w, h, false);
      cam.aspect = w / h; cam.fov = w < h ? 70 : 56; cam.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(size); ro.observe(root); size();
    function frame(now) {
      if (dead) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      if (overTw) {
        const k = overTw.dur ? clamp((now - overTw.t0) / overTw.dur, 0, 1) : 1, e = 1 - Math.pow(1 - k, 3);
        camPos.lerpVectors(overTw.fromP, overTw.toP, e); camTgt.lerpVectors(overTw.fromT, overTw.toT, e);
        cam.position.copy(camPos); cam.lookAt(camTgt);
        overMix = overTw.on ? e : 1 - e;
        if (k >= 1) { const was = overTw.on; overTw = null; if (!was) { setState('walk', -1); target = pose.th } }
      } else if (tw) {
        const k = tw.dur ? clamp((now - tw.t0) / tw.dur, 0, 1) : 1;
        for (const key of ['th', 'r', 'yaw', 'y', 'pitch']) pose[key] = tw.from[key] + (tw.to[key] - tw.from[key]) * (tw.expo ? EZ.expo(k) : EZ[key](k));
        applyPose(pose);
        if (k >= 1) { const dn = tw.done; tw = null; dn?.() }
      } else {
        if(mode==='walk'&&held.size){
          const f=Number(held.has('w'))-Number(held.has('s')),side=Number(held.has('d'))-Number(held.has('a'));
          const c=Math.cos(pose.yaw),s=Math.sin(pose.yaw);
          pose.r=clamp(pose.r+dt*3*(s*f+c*side),13,17.2);
          target=pose.th-dt*3*(c*f-s*side)/pose.r;
          pose.th=target;
        }
        if (mode === 'walk') pose.th = dragging || calm() ? target : pose.th + (target - pose.th) * (1 - Math.exp(-dt / .36));
        if (mode !== 'over') applyPose(pose); else { cam.position.copy(camPos); cam.lookAt(camTgt) }
      }
      const ease=calm()?1:1-Math.exp(-10*dt);
      if(!pd&&!calm()){turn+=momentum*dt*60;momentum*=Math.exp(-5*dt)}
      garments.forEach(({holder,d},i)=>{
        const selected=i===focused;
        holder.rotation.y+=((selected?turn:0)-holder.rotation.y)*ease;
        holder.rotation.z=calm()?0:Math.sin(now*.0016+i)*.027+(selected?momentum*.22:0);
        holder.position.y=.14+(pieces[i].p==='vtech'?0:-.32)+(calm()?0:Math.sin(now*.0017+i)*.028);
        if(!calm()&&selected)d.mix.update(dt*.48);
      });
      if(mode==='focus'&&!overTw){
        cam.position.y+=lift;cam.lookAt(camTgt.x,camTgt.y+lift,camTgt.z);
      }
      const magnify=mode==='focus'?zoom*(pieces[focused].p==='vtech'?1:1.35):1;
      cam.zoom+=(magnify-cam.zoom)*ease;cam.updateProjectionMatrix();
      ceilMat.opacity = 1 - overMix; ceil.visible = overMix < .98;
      sc.fog.near = 12 + 60 * overMix; sc.fog.far = 42 + 90 * overMix;
      if (hoverE && !pd) { cv.style.cursor = pick(hoverE) >= 0 ? 'pointer' : ''; hoverE = null }
      r.render(sc, cam);
    }
    applyPose(pose); r.render(sc, cam);
    o.onProgress?.(1); o.onReady?.();
    glide(walkPose(TH0), 1.4, null, true);
    raf = requestAnimationFrame(frame);
    const api = {
      inspect(action){
        if(action==='turn')turn+=Math.PI;
        if(action==='near'||action==='far')zoom=clamp(zoom+(action==='near'?.25:-.25),.85,2.25);
        if(action==='look'){looking=!looking;if(!looking)glide(walkPose(pose.th),.45);return looking}
        if(action==='walk')back();
      },
      stop() { removeEventListener('keydown',walkKey);removeEventListener('keyup',walkKey);removeEventListener('blur',blur);dead = true; cancelAnimationFrame(raf); ro.disconnect(); r.dispose(); r.forceContextLoss() },
      focus, next: () => stepPiece(1), prev: () => stepPiece(-1), back, overhead,
      get focused() { return focused }, get mode() { return mode },
      _: { sc, cam, r, get pose() { return pose }, hits },
    };
    root.__gal = api; return api;
  }
  return { mount };
})();
