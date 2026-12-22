/* The Ghost Gallery (walk-in): a curved blue tunnel where the clothes hang in lit arches with no one in them.
   Archive pictures line the walls and one-of-one pieces stand along the inside; tapping one calls onThing(code).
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

    const sc = new T.Scene(); sc.background = new T.Color(0x04142b); sc.fog = new T.Fog(0x04142b, 13, 40);
    { const pm = new T.PMREMGenerator(r); sc.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; sc.environmentIntensity = .55 }
    sc.add(new T.HemisphereLight(0xbfd0ee, 0x141a2a, 1.35));
    const key = new T.DirectionalLight(0xffe9c4, 2.6); key.position.set(10, 14, 6); sc.add(key);
    const rim = new T.DirectionalLight(0x8fb0e8, 1.2); rim.position.set(-8, 5, -9); sc.add(rim);

    /* ---------- the hall: ring corridor, navy walls, sand light from above each piece ---------- */
    const R = 18, RIN = 12.2, H = 6.2;
    const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t };
    const wallTex = top => mkCanvas(512, 256, x => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#2c6fbe'); g.addColorStop(.1, '#0f4585'); g.addColorStop(.45, top); g.addColorStop(.85, '#04214a'); g.addColorStop(1, '#0b3a70'); x.fillStyle = g; x.fillRect(0, 0, 512, 256) });
    const outer = new T.Mesh(new T.CylinderGeometry(R, R, H, 160, 1, true), new T.MeshBasicMaterial({ map: wallTex('#073163'), side: T.BackSide })); outer.position.y = H / 2; sc.add(outer);
    const inner = new T.Mesh(new T.CylinderGeometry(RIN, RIN, H, 120, 1, true), new T.MeshBasicMaterial({ map: wallTex('#0a3a72'), side: T.FrontSide })); inner.position.y = H / 2; sc.add(inner);
    const floorTex = mkCanvas(1024, 1024, x => {
      x.fillStyle = '#04142b'; x.fillRect(0, 0, 1024, 1024);
      const g = x.createRadialGradient(512, 512, 0, 512, 512, 512);
      g.addColorStop(0, '#04142b'); g.addColorStop(.66, '#04142b'); g.addColorStop(.69, '#0a3468'); g.addColorStop(.84, '#0b2c58'); g.addColorStop(1, '#0d4078');
      x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
    });
    const floor = new T.Mesh(new T.CircleGeometry(R, 160), new T.MeshBasicMaterial({ map: floorTex })); floor.rotation.x = -Math.PI / 2; sc.add(floor);
    /* two gold lines on the floor and one long light overhead pull you down the tunnel */
    const band = (a, b, y, color, opacity, up) => { const m = new T.Mesh(new T.RingGeometry(a, b, 180), new T.MeshBasicMaterial({ color, transparent: true, opacity, toneMapped: false, fog: true, side: T.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = y; sc.add(m); return m };
    band(14.02, 14.07, .012, 0xffcb05, .95); band(17.12, 17.17, .012, 0xffcb05, .95);
    const roof = [[13.9, 14.06], [16.5, 16.66]].flatMap(([a, b]) => [band(a, b, H - .03, 0xf4f8ff, 1), band(a - .35, b + .35, H - .02, 0x5fa4f2, .32)]);
    const ceilMat = new T.MeshBasicMaterial({ color: 0x04142b, transparent: true });
    const ceil = new T.Mesh(new T.CircleGeometry(R, 160), ceilMat); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; sc.add(ceil);
    /* a lit arch behind each piece: sand behind dark clothes, blue behind light ones, a maize edge on both */
    const archTex = light => mkCanvas(1024, 1440, (x, w, h) => {
      const m = 40, path = () => { const q = w / 2 - m; x.beginPath(); x.moveTo(m, h); x.lineTo(m, m + q); x.arc(w / 2, m + q, q, Math.PI, 0); x.lineTo(w - m, h); x.closePath() };
      path(); const g = x.createRadialGradient(w / 2, h * .5, 20, w / 2, h * .52, h * .62);
      (light ? [[0, '#fff3dc'], [.4, '#f0d6ae'], [1, '#8f6a3e']] : [[0, '#6db4ff'], [.4, '#2470c9'], [1, '#06305f']]).forEach(([k, c]) => g.addColorStop(k, c)); x.fillStyle = g; x.fill();
      x.strokeStyle = '#ffcb05'; x.lineWidth = 9; x.shadowColor = '#ffcb05'; x.shadowBlur = 34; path(); x.stroke(); x.shadowBlur = 0; x.stroke();
    });
    const arches = [archTex(false), archTex(true)];
    const poolTex = mkCanvas(256, 256, x => { const g = x.createRadialGradient(128, 128, 4, 128, 128, 126); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.5, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256) });
    const shadowTex = mkCanvas(256, 256, x => { const g = x.createRadialGradient(128, 128, 10, 128, 128, 126); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.6, 'rgba(0,0,0,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256) });
    const labelTex = (name, sub) => mkCanvas(640, 260, x => {
      x.fillStyle = '#f2ece2'; x.textBaseline = 'alphabetic'; let z = 96;
      do { x.font = `italic 800 ${z}px "Barlow Condensed"` } while (x.measureText(name.toUpperCase()).width > 580 && (z -= 6) > 30);
      x.fillText(name.toUpperCase(), 30, 118);
      x.font = '500 44px "Barlow"'; x.fillStyle = '#dbe8f8'; x.fillText(sub, 32, 190);
    });

    /* ---------- the pieces: dressed models with nobody inside ---------- */
    const pieces = o.pieces, hits = [], garments = [], labels = [], things = [];
    let turn=0, momentum=0, zoom=1, lift=0, looking=false;
    const held=new Set();
    for (let i = 0; i < pieces.length; i++) {
      const pc = pieces[i], a = pc.a, wallR = pc.wall === 'out' ? R : RIN;
      const g = new T.Group();
      g.position.set(wallR * Math.cos(a), 0, wallR * Math.sin(a));
      g.rotation.y = pc.wall === 'out' ? Math.atan2(-Math.cos(a), -Math.sin(a)) : Math.atan2(Math.cos(a), Math.sin(a));
      sc.add(g);
      const bend = (geo, off) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const d = off + p.getX(i); p.setZ(i, pc.wall === 'out' ? wallR - Math.sqrt(Math.max(1, (wallR - .02) ** 2 - d * d)) : Math.sqrt(Math.max(1, (wallR + .02) ** 2 - d * d)) - wallR) } return geo };
      const dark = pc.c === 'navy' || pc.c === 'black', full = pc.p === 'vtech', big = full ? 1.34 : 1.8;
      const arch = new T.Mesh(bend(new T.PlaneGeometry(3.3, 4.64, 24, 1), 0), new T.MeshBasicMaterial({ map: arches[+dark], transparent: true, depthWrite: false, toneMapped: false })); arch.position.set(0, 2.32, 0); arch.renderOrder = 1; g.add(arch);
      const pool = new T.Mesh(new T.PlaneGeometry(4.4, 3.4), new T.MeshBasicMaterial({ map: poolTex, color: dark ? 0xffdca0 : 0x5aa6ff, transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, .02, 1.3); pool.renderOrder = 2; g.add(pool);
      const d = await ValorShow.dress(pc.look, art);
      d.walk.weight = 0; d.idle.weight = 1; d.mix.setTime(i * .37); d.root.updateMatrixWorld(true);
      d.root.traverse(m => { if (!m.isMesh) return; const k = kindOf(m); if ((k==='pants'&&pc.p!=='vtech')||!['pants', 'jacket', 'pullover', 'beanie'].includes(k)) m.visible = false; m.castShadow = false; m.receiveShadow = false });
      const holder = new T.Group(), rest = 1.9 - d.h * big * (full ? .47 : pc.look.beanie ? .74 : .68); holder.position.set(0, rest, .7); holder.scale.setScalar(big); holder.add(d.root); g.add(holder); garments.push({holder,d,rest});
      const cast = new T.Mesh(bend(new T.PlaneGeometry(2.2, full ? 3.4 : 2.4, 8, 1), 0), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: .42, depthWrite: false })); cast.position.set(.16, full ? 1.8 : 1.74, .015); cast.renderOrder = 2; g.add(cast);
      const sh = new T.Mesh(new T.PlaneGeometry(1.9, 1.9), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
      sh.rotation.x = -Math.PI / 2; sh.position.set(0, .03, .85); sh.renderOrder = 3; g.add(sh);
      const sq = matchMedia('(max-width:819px), (orientation:portrait) and (max-width:1100px), (orientation:landscape) and (max-height:500px)').matches;
      const labOff = (pc.wall === 'out' ? -1 : 1) * 2.55;
      const lab = new T.Mesh(bend(new T.PlaneGeometry(sq ? 1.25 : 1.4, sq ? .51 : .57, 16, 1), labOff), new T.MeshBasicMaterial({ map: labelTex(pc.name, pc.sub), transparent: true }));
      lab.position.set(labOff, 1.9, .01); lab.renderOrder = 2; g.add(lab); labels.push(lab);
      const hit = new T.Mesh(new T.PlaneGeometry(2.3, 3), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
      hit.position.set(0, 1.8, .85); hit.renderOrder = 3; hit.userData.i = i; g.add(hit); hits.push(hit);
      o.onProgress?.(i / pieces.length);
    }

    /* ---------- camera: pose (th, r, yaw, y, pitch) like the reference hall ---------- */
    const cam = new T.PerspectiveCamera(56, 1, .05, 140);
    const smallQ = () => matchMedia('(max-width:819px), (orientation:portrait) and (max-width:1100px), (orientation:landscape) and (max-height:500px)').matches;
    let S = smallQ();
    const TH0 = S ? .5 : .4;
    const walkPose = th => ({ th, r: S ? 15.4 : 15.6, yaw: S ? .06 : .12, y: 1.86, pitch: S ? -.02 : -.03 });
    const focusPose = (pc, th) => pc.wall === 'out'
      ? { th, r: S ? 14.15 : 14.35, yaw: Math.PI / 2, y: 1.84, pitch: S ? -.1 : -.06 }
      : { th, r: S ? 16.05 : 15.85, yaw: -Math.PI / 2, y: 1.84, pitch: S ? -.1 : -.06 };
    const near = (a, ref) => ref + Math.atan2(Math.sin(a - ref), Math.cos(a - ref));
    const mod2 = v => ((v % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    let pose = { ...walkPose(TH0 + .3), r: walkPose(TH0).r - .2 }, target = TH0, mode = 'walk', focused = -1, tw = null, overTw = null, overMix = 0, dead = false, dragging = false;
    const eye = new T.Vector3(), camPos = new T.Vector3(), camTgt = new T.Vector3();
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
      const i = pick(e), far = i >= 0 ? hits[i].getWorldPosition(new T.Vector3()).distanceTo(cam.position) : 1e9, th = ray.intersectObjects(things, true)[0];
      if (th && th.distance < far && mode === 'walk') { let q = th.object; while (!q.userData.go) q = q.parent; return o.onThing?.(q.userData.go) }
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
    /* controller: left stick walks, right stick looks, or turns and zooms the piece in front of you */
    let stick={lx:0,ly:0,rx:0,ry:0};const onPad=e=>{stick=e.detail};addEventListener('valor-pad',onPad);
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
      } else if (tw && !(mode==='walk'&&(stick.lx||stick.ly||stick.rx))) {
        const k = tw.dur ? clamp((now - tw.t0) / tw.dur, 0, 1) : 1;
        for (const key of ['th', 'r', 'yaw', 'y', 'pitch']) pose[key] = tw.from[key] + (tw.to[key] - tw.from[key]) * (tw.expo ? EZ.expo(k) : EZ[key](k));
        applyPose(pose);
        if (k >= 1) { const dn = tw.done; tw = null; dn?.() }
      } else {
        if(mode==='walk'&&(stick.rx||stick.ry)){pose.yaw+=stick.rx*dt*1.8;pose.pitch=clamp(pose.pitch-stick.ry*dt*1.2,-.7,.65)}
        if(mode==='walk'&&(held.size||stick.lx||stick.ly)){
          const f=Number(held.has('w'))-Number(held.has('s'))-stick.ly,side=Number(held.has('d'))-Number(held.has('a'))+stick.lx;
          const c=Math.cos(pose.yaw),s=Math.sin(pose.yaw);
          pose.r=clamp(pose.r+dt*3*(s*f+c*side),14.25,16.9);
          target=pose.th-dt*3*(c*f-s*side)/pose.r;
          pose.th=target;
        }
        if (mode === 'walk') pose.th = dragging || calm() ? target : pose.th + (target - pose.th) * (1 - Math.exp(-dt / .36));
        if (mode !== 'over') applyPose(pose); else { cam.position.copy(camPos); cam.lookAt(camTgt) }
      }
      const ease=calm()?1:1-Math.exp(-10*dt);
      if(mode==='focus'&&(stick.rx||stick.ry)){turn+=stick.rx*dt*3;zoom=clamp(zoom-stick.ry*dt*1.2,.85,2.25)}
      if(!pd&&!calm()){turn+=momentum*dt*60;momentum*=Math.exp(-5*dt)}
      things.forEach(m=>{if(!m.userData.turn)return;eye.copy(cam.position);m.worldToLocal(eye);m.userData.turn.rotation.y=clamp(Math.atan2(eye.x,eye.z),-1.15,1.15)});
      garments.forEach(({holder,d,rest},i)=>{
        const selected=i===focused;
        /* clothes turn toward you as you walk by, and give you the wheel once you stop at one */
        let face=0;if(mode==='walk'&&!calm()){eye.copy(cam.position);holder.parent.worldToLocal(eye);face=clamp(Math.atan2(eye.x,Math.max(.2,eye.z))*.6,-.85,.85)}
        holder.rotation.y+=((selected?turn:face)-holder.rotation.y)*(selected||calm()?ease:1-Math.exp(-3.5*dt));
        holder.rotation.z=calm()?0:Math.sin(now*.0016+i)*.027+(selected?momentum*.22:0);
        holder.position.y=rest+(calm()?0:Math.sin(now*.0017+i)*.045);
        const off=labels[i].material;off.opacity+=((mode==='focus'?0:1)-off.opacity)*ease;
        /* the cloth keeps breathing on anything near enough to see */
        if(!calm()&&(selected||Math.abs(near(pieces[i].a,pose.th)-pose.th)<1.1))d.mix.update(dt*.6);
      });
      if(mode==='focus'&&!overTw){
        cam.position.y+=lift;cam.lookAt(camTgt.x,camTgt.y+lift,camTgt.z);
      }
      const magnify=mode==='focus'?zoom:1;
      cam.zoom+=(magnify-cam.zoom)*ease;cam.updateProjectionMatrix();
      ceilMat.opacity = 1 - overMix; ceil.visible = overMix < .98; roof.forEach(m => { m.visible = overMix < .3 });
      sc.fog.near = 12 + 60 * overMix; sc.fog.far = 42 + 90 * overMix;
      if (hoverE && !pd) { cv.style.cursor = pick(hoverE) >= 0 || (mode === 'walk' && ray.intersectObjects(things, true).length) ? 'pointer' : ''; hoverE = null }
      r.render(sc, cam);
    }
    applyPose(pose); r.render(sc, cam);
    o.onProgress?.(1); o.onReady?.();
    glide(walkPose(TH0), 1.4, null, true);
    raf = requestAnimationFrame(frame);
    /* pictures on the outside wall, one-of-ones along the inside, once the hall is open */
    (async () => {
      await Collection.load('pieces'); await Collection.load('decor');
      const D = Math.PI / 180, at = (w, deg, m, go, r, y) => { if (dead) return; const a = deg * D; m.position.set(r * Math.cos(a), y, r * Math.sin(a)); m.rotation.y = w === 'out' ? Math.atan2(-Math.cos(a), -Math.sin(a)) : Math.atan2(Math.cos(a), Math.sin(a)); m.userData.go = go; sc.add(m); things.push(m) };
      const wall = ['r07', 'r05', 'r01', 'r24', 'r02', 'r06', 'r03', 'r11', 'r08', 'r28', 'r16', 'r27', 'r15', 'r25', 'r18'], spots = [0, -120, -240].flatMap(b => [-24, -35, -60, -85, -96].map(d => [b + d, d === -60 ? 2.7 : 1.9]));
      const inside = [['lion-speaker', 1.9], ['ball-throne', 1.8], ['lion-arcade', 2], ['eclipse-throne', 1.9], ['lion-suitcase', 1.8], ['headphone-throne', 2]], where = [-20, 20, -100, -140, -220, -260];
      const stone = new T.MeshStandardMaterial({ color: 0x0c2f5e, roughness: .35, metalness: .3 }), base = new T.CylinderGeometry(.78, .84, .3, 48), lip = new T.TorusGeometry(.785, .014, 8, 72), gold = new T.MeshBasicMaterial({ color: 0xffcb05, toneMapped: false });
      const order = [...spots.map(([d, h], i) => ({ d, h, id: wall[i], pic: 1 })), ...inside.map(([id, size], i) => ({ d: where[i], id, size }))].sort((a, b) => Math.abs(near(a.d * D, pose.th) - pose.th) - Math.abs(near(b.d * D, pose.th) - pose.th));
      for (const t of order) {
        if (dead) return;
        if (t.pic) at('out', t.d, await Decor.frame(t.id, t.h), 'a.' + t.id, R - .07, 2.35);
        else { const g = new T.Group(), m = await Decor.piece(t.id, { size: t.size, detail: 3 }), b = new T.Mesh(base, stone), l = new T.Mesh(lip, gold); b.position.y = .15; l.rotation.x = Math.PI / 2; l.position.y = .3; m.position.y = .3; g.add(m, b, l); g.userData.turn = m; at('in', t.d, g, 'p.' + t.id, RIN + .95, 0) }
        await new Promise(k => setTimeout(k, 10));
      }
    })().catch(e => dead || console.warn(e));
    const api = {
      inspect(action){
        if(action==='turn')turn+=Math.PI;
        if(action==='near'||action==='far')zoom=clamp(zoom+(action==='near'?.25:-.25),.85,2.25);
        if(action==='look'){looking=!looking;if(!looking)glide(walkPose(pose.th),.45);return looking}
        if(action==='walk')back();
      },
      stop() { removeEventListener('keydown',walkKey);removeEventListener('keyup',walkKey);removeEventListener('blur',blur);removeEventListener('valor-pad',onPad);dead = true; cancelAnimationFrame(raf); ro.disconnect(); r.dispose(); r.forceContextLoss() },
      focus, next: () => stepPiece(1), prev: () => stepPiece(-1), back, overhead,
      get focused() { return focused }, get mode() { return mode },
      _: { sc, cam, r, get pose() { return pose }, hits },
    };
    root.__gal = api; return api;
  }
  return { mount };
})();
