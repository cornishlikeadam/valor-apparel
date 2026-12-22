/* The House: every one-of-one piece on a turntable of lit plinths, like picking a player.
   House.mount(root, { pieces:[{id,hang}], start, onSelect(i) }) -> { go(i), step(d), closer(on), stop, index } */
window.House = (() => {
  const T = THREE, { Spring, clamp, soft, calm } = Fluid;
  async function mount(root, o) {
    const cv = document.createElement('canvas'); cv.className = 'house-cv'; cv.tabIndex = 0; cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', 'The House. One piece stands in the light at a time. Drag it to turn it. Left and right arrows bring the next one.'); root.prepend(cv);
    const r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.18;
    const sc = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .1, 60); sc.background = new T.Color(0x04142b); sc.fog = new T.Fog(0x04142b, 7, 16);
    { const pm = new T.PMREMGenerator(r); sc.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; sc.environmentIntensity = .4 }
    sc.add(new T.HemisphereLight(0xcfe0ff, 0x0a1a33, .7));
    const key = new T.DirectionalLight(0xfff0d8, 1.9); key.position.set(2.5, 5, 6); const rim = new T.DirectionalLight(0x6fa4ff, 2.2); rim.position.set(-4, 3, -4); sc.add(key, rim);
    /* the wall: Valor blue with slow ribbons of light */
    const sky = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: 1 } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',
      fragmentShader: `varying vec2 u;uniform float t,a;
        float rib(float y,float s,float o,float w){float c=.62+.10*sin(u.x*2.3*s+t*.21+o)+.05*sin(u.x*5.1+t*.13-o);return exp(-pow(abs(y-c)/w,1.15));}
        void main(){vec3 c=mix(vec3(.0005,.006,.022),vec3(.001,.03,.105),smoothstep(.1,1.05,u.y+.25*(1.-abs(u.x-.5)*2.)));
        c+=vec3(.012,.06,.19)*rib(u.y,1.,0.,.17)*.6+vec3(.03,.12,.32)*rib(u.y,.8,1.7,.03)*.4+vec3(1.,.6,.002)*rib(u.y,.9,3.1,.0045)*.38;
        c*=.55+.45*smoothstep(1.25,.2,distance(u,vec2(.5,.62))*1.5);gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        }` })); sky.frustumCulled = false; sky.renderOrder = -10; sc.add(sky);
    const floor = new T.Mesh(new T.CircleGeometry(30, 48), new T.MeshBasicMaterial({ color: 0x030d1e, transparent: true, opacity: .84 })); floor.rotation.x = -Math.PI / 2; floor.renderOrder = 2; sc.add(floor);
    const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c) })();
    const pool = new T.Mesh(new T.PlaneGeometry(4.6, 4.6), new T.MeshBasicMaterial({ map: dot, color: 0x6fa8ff, transparent: true, opacity: .42, depthWrite: false, blending: T.AdditiveBlending })); pool.rotation.x = -Math.PI / 2; pool.position.y = .006; pool.renderOrder = 3; sc.add(pool);
    /* plinths on a ring that turns; the one in front is lit */
    const N = o.pieces.length, RING = 6.4, STEP = .41, PH = .2, slots = [], base = new T.CylinderGeometry(.92, .98, PH, 72), lip = new T.TorusGeometry(.93, .012, 8, 96);
    const stone = new T.MeshStandardMaterial({ color: 0x0c2547, roughness: .3, metalness: .35 });
    for (let i = 0; i < N; i++) {
      const g = new T.Group(), b = new T.Mesh(base, stone), ring = new T.Mesh(lip, new T.MeshBasicMaterial({ color: 0xffcb05, transparent: true, opacity: 0, toneMapped: false })); b.position.y = PH / 2; ring.rotation.x = Math.PI / 2; ring.position.y = PH;
      const turn = new T.Group(), low = new T.Group(); low.scale.y = -1; g.add(b, ring, turn, low); g.visible = false; sc.add(g); slots.push({ g, ring, turn, low, on: 0, got: false });
    }
    async function fill(i) {
      const s = slots[i]; if (!s || s.got) return; s.got = true; const p = o.pieces[i];
      try {
        const m = await Decor.piece(p.id, { size: 1.72 }); if (dead) return; const w = m.userData.w, fit = Math.min(1, 1.72 / w); m.scale.multiplyScalar(fit); m.position.y = p.hang ? .52 : PH; m.position.z = -.12; s.turn.add(m); s.h = m.userData.h * fit;
        if (p.hang) { const c = new T.Mesh(new T.CylinderGeometry(.008, .008, 4, 8), new T.MeshStandardMaterial({ color: 0xc9a14a, metalness: .8, roughness: .3 })); c.position.y = m.position.y + s.h + 1.98; s.turn.add(c) }
        const k = m.clone(); s.low.add(k); s.m = m; s.k = k; s.pop = new Spring(0, v => { const e = m.userData.s ??= m.scale.x; m.scale.setScalar(e * (.86 + .14 * v)); k.scale.copy(m.scale) }, { response: .5, damping: .8, eps: .002 }); s.pop.on(0); s.pop.to(1);
      } catch (e) { s.got = false; console.warn(e) }
    }
    let idx = clamp(o.start || 0, 0, N - 1), dead = false, yaw = 0, spin = 0, near = 0, wide = 1, seen = 0, down = null, rest = 0;
    const pos = new Spring(idx, () => {}, { response: .55, eps: .0008 }), zoom = new Spring(0, v => { near = v }, { response: .6, eps: .001 });
    const want = () => { for (const d of [0, 1, -1, 2, -2, 3, -3]) fill(idx + d) };
    function go(i, v) { i = clamp(i, 0, N - 1); const was = idx; idx = i; pos.to(i, { response: .55, damping: v ? .9 : 1, velocity: v }); if (was !== i || !seen) { yaw = spin = 0; zoom.to(0); o.onSelect?.(i) } want() }
    const ray = new T.Raycaster(), ndc = new T.Vector2(), hit = e => { const b = cv.getBoundingClientRect(); ndc.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(ndc, cam); let best = -1, z = 1e9; slots.forEach((s, i) => { if (!s.g.visible || !s.m) return; const h = ray.intersectObject(s.turn, true)[0]; if (h && h.distance < z) { z = h.distance; best = i } }); return best };
    cv.addEventListener('pointerdown', e => { if (e.button || down) return; try { cv.setPointerCapture(e.pointerId) } catch {} const i = hit(e); down = { id: e.pointerId, x: e.clientX, y: e.clientY, i, turn: i === idx, yaw, p0: i === idx ? 0 : pos.grab(), last: e.clientX, t: e.timeStamp, v: 0 }; spin = 0 });
    cv.addEventListener('pointermove', e => {
      if (!down) { if (e.pointerType === 'mouse') cv.style.cursor = hit(e) >= 0 ? 'grab' : ''; return } if (e.pointerId !== down.id) return;
      const dx = e.clientX - down.x; if (!down.moved && Math.hypot(dx, e.clientY - down.y) < 5) return; down.moved = true; cv.style.cursor = 'grabbing';
      const dt = Math.max(1, e.timeStamp - down.t); down.v = down.v * .6 + (e.clientX - down.last) / dt * .4; down.last = e.clientX; down.t = e.timeStamp;
      if (down.turn) yaw = soft(down.yaw + dx * .0085, -.82, .82, .6); else pos.set(soft(down.p0 - dx / wide, 0, N - 1, .8));
    });
    const up = e => { if (!down || e.pointerId !== down.id) return; const d = down; down = null; cv.style.cursor = ''; if (e.timeStamp - d.t > 80) d.v = 0;
      if (d.turn) { if (d.moved) { spin = calm() ? 0 : d.v * 8.5; rest = performance.now() } }
      else if (d.moved) { const v = -d.v * 1000 / wide; go(Math.round(clamp(pos.x + Fluid.project(v), Math.round(d.p0) - 3, Math.round(d.p0) + 3)), v) } else if (d.i >= 0) go(d.i); else pos.to(idx) };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    let wheel = 0, wt; cv.addEventListener('wheel', e => { if (e.ctrlKey) return; e.preventDefault(); wheel += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; clearTimeout(wt); wt = setTimeout(() => wheel = 0, 160); if (Math.abs(wheel) > 60) { go(idx + Math.sign(wheel)); wheel = -Math.sign(wheel) * 80 } }, { passive: false });
    const size = () => { const w = root.clientWidth, h = root.clientHeight; if (!w || !h) return; r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 50 : 36; /* the lit piece stands right of the title */ if (w > h * 1.15) cam.setViewOffset(w, h, -w * .07, 0, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); wide = Math.max(150, h * .52) }; const ro = new ResizeObserver(size); ro.observe(root); size();
    let raf = 0, last = performance.now(), t = 0;
    function frame(now) {
      raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; if (!calm()) t += dt; sky.material.uniforms.t.value = t;
      if (!down && !calm()) { yaw += spin * dt; spin *= Math.exp(-3.2 * dt); if (Math.abs(yaw) > .82) { yaw += (Math.sign(yaw) * .82 - yaw) * (1 - Math.exp(-9 * dt)); spin *= Math.exp(-12 * dt) } if (now - rest > 2600) yaw *= Math.exp(-1.1 * dt) }
      slots.forEach((s, i) => {
        const d = i - pos.x; s.g.visible = Math.abs(d) < 3.7; if (!s.g.visible) return; const a = d * STEP; s.g.position.set(Math.sin(a) * RING, 0, Math.cos(a) * RING - RING); s.g.rotation.y = -Math.atan2(s.g.position.x, cam.position.z - s.g.position.z) * .8;
        const lit = clamp(1 - Math.abs(d), 0, 1); s.on += (lit - s.on) * (1 - Math.exp(-10 * dt)); if (calm()) s.on = lit; s.ring.material.opacity = s.on; s.turn.rotation.y = (i === idx ? yaw : 0) + (calm() ? 0 : Math.sin(t * .55 + i) * .13 * (down?.turn && i === idx ? 0 : 1)); s.low.rotation.y = s.turn.rotation.y;
      });
      const tall = cam.aspect < 1, z = (tall ? 6.1 : 4.85) - near * 1.55; cam.position.set(0, 1.32 + near * .02, z); cam.lookAt(0, tall ? .55 : .74 + near * .3, 0); r.render(sc, cam);
    }
    await fill(idx); if (dead) return null; go(idx); seen = 1; raf = requestAnimationFrame(frame);
    const api = { go, step: d => go(idx + d), turn: d => { yaw = clamp(yaw + d, -.82, .82); rest = performance.now() }, closer: on => zoom.to(on ? 1 : 0), get index() { return idx }, stop() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); clearTimeout(wt); Decor.clear(); r.dispose(); r.forceContextLoss() }, _: { sc, cam, r, slots } };
    return api;
  }
  return { mount };
})();
