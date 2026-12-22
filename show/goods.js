/* Goods: the socks and the phone case as real 3D things you can turn, re-colour and put your own words on.
   Goods.sock(design, words) and Goods.phone(design, words) -> Promise<Group>, about 1 tall, centred, facing +z.
     group.userData.set({ design, words })   change it in place
     group.userData.warm(0..1)               phone: opens the little door in the arch
   Needs show/three.js, show/feel.js, show/art.js and show/goods-art.js. */
window.Goods = (() => {
  const T = THREE, { clamp } = Fluid;
  const pics = new Map(), image = src => { if (!pics.has(src)) pics.set(src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })); return pics.get(src) };
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
  const skin = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t };
  /* one flat colour of a cut-out picture */
  function stamp(img, w, h, color) { const c = sheet(Math.ceil(w), Math.ceil(h)), x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); return c }
  const type = '"Barlow Condensed"', font = () => document.fonts.load(`italic 800 60px ${type}`).catch(() => {});
  function line(x, s, cx, cy, max, size, color) { let z = size; do x.font = `italic 800 ${z}px ${type}`; while (x.measureText(s).width > max && (z -= 2) > 14); x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy) }

  /* ================= the sock ================= */
  const SOCKS = {
    chapel: { base: '#e6dcc5', rib: '#e6dcc5', ink: '#13213c' }, cross: { base: '#e9e0cc', rib: '#e9e0cc', ink: '#5b1722' },
    lion: { base: '#16233f', rib: '#ecd3b4', ink: '#13213c' }, window: { base: '#0c4a30', rib: '#0c4a30', ink: '#e9cf98' },
  };
  /* cuff to toe: distance along, centre (y, z), lean in degrees, radius at the front, back and sides */
  const K = [[0, .83, 0, 0, .128, .13, .116], [.16, .7, 0, 0, .126, .134, .115], [.34, .555, 0, 0, .113, .122, .105], [.48, .44, .003, 0, .101, .108, .095], [.58, .345, .012, 6, .096, .103, .09], [.67, .262, .03, 22, .1, .124, .088], [.735, .2, .058, 43, .112, .148, .09], [.79, .156, .112, 66, .108, .13, .092], [.845, .128, .2, 78, .094, .108, .096], [.9, .106, .32, 85, .08, .09, .102], [.945, .093, .44, 89, .07, .08, .106], [.965, .088, .515, 90, .063, .076, .104], [.98, .085, .562, 90, .056, .068, .094], [.989, .082, .594, 90, .044, .054, .075], [.9955, .08, .614, 90, .029, .036, .05], [1, .079, .622, 90, .002, .002, .003]];
  const at = t => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], f = clamp((t - a[0]) / (b[0] - a[0]), 0, 1), p = K[Math.max(0, i - 1)], n = K[Math.min(K.length - 1, i + 2)];
    return a.map((v, k) => { if (!k) return t; const m0 = (b[k] - p[k]) / Math.max(1e-4, b[0] - p[0]) * (b[0] - a[0]), m1 = (n[k] - a[k]) / Math.max(1e-4, n[0] - a[0]) * (b[0] - a[0]), f2 = f * f, f3 = f2 * f; return (2 * f3 - 3 * f2 + 1) * v + (f3 - 2 * f2 + f) * m0 + (3 * f2 - 2 * f3) * b[k] + (f3 - f2) * m1 }) };
  function tube(from, to, rows, grow = 0, curl = 0) {
    const N = 56, pos = [], uv = [], idx = [];
    for (let j = 0; j <= rows; j++) {
      const f = j / rows, t = from + (to - from) * f, [, y, z, deg, rf, rb, rs] = at(t), a = deg * Math.PI / 180, r = grow + curl * Math.sin(Math.PI * f), slack = t > .5 && t < .74 ? .0032 * Math.sin((t - .5) * 210) * Math.sin((t - .5) / .24 * Math.PI) : 0;
      for (let i = 0; i <= N; i++) { const p = (i / N - .5) * Math.PI * 2, c = Math.cos(p), s = Math.sin(p), d = c * ((c > 0 ? rf : rb) + r + slack * (c > 0 ? 1 : .2)); pos.push(s * (rs + r), y + Math.sin(a) * d, z + Math.cos(a) * d); uv.push(i / N, 1 - t) }
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, d = a + N + 1; idx.push(a, d, b, b, d, d + 1) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    /* the seam down the back shares one normal, so no line shows */
    const n = g.attributes.normal; for (let j = 0; j <= rows; j++) { const a = j * (N + 1), b = a + N, v = new T.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z) } return g;
  }
  let knitMap; const knit = () => knitMap ||= (() => { const c = sheet(1024, 1024), x = c.getContext('2d'); x.fillStyle = '#777'; x.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 48; i++) { const w = 1024 / 48, g = x.createLinearGradient(i * w, 0, i * w + w, 0); g.addColorStop(0, '#3a3a3a'); g.addColorStop(.3, '#dcdcdc'); g.addColorStop(.7, '#dcdcdc'); g.addColorStop(1, '#3a3a3a'); x.fillStyle = g; x.fillRect(i * w, 0, w + 1, 1024) } const f = x.createLinearGradient(0, 930, 0, 975); f.addColorStop(0, '#8b8b8b00'); f.addColorStop(1, '#8b8b8b'); x.fillStyle = f; x.fillRect(0, 930, 1024, 94); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t })();
  const parts = {}, geo = () => parts.leg ||= Object.assign(parts, { leg: tube(0, 1, 150), cuff: tube(-.004, .15, 12, .008, .014), in: tube(0, .5, 20, -.006) }).leg;
  async function sockSkin(c, design, words) {
    const d = SOCKS[design] || SOCKS.chapel, x = c.getContext('2d'), W = c.width, H = c.height; x.globalAlpha = 1; x.fillStyle = d.base; x.fillRect(0, 0, W, H); await font();
    const both = f => { f(W / 2); f(0); f(W) };
    if (design === 'chapel') { const p = await image(GoodsArt.painting), h = H * .85, y = H * .1; x.drawImage(p, W * .25, y, W * .5, h); for (const m of [0, W]) { x.save(); x.translate(m, 0); x.scale(-1, 1); x.drawImage(p, -W * .25, y, W * .5, h); x.restore() }
      /* cream heel and toe, soft at the edge like the real knit */
      for (const m of [0, W]) { const g = x.createRadialGradient(m, H * .79, H * .035, m, H * .79, H * .085); g.addColorStop(0, d.base); g.addColorStop(.8, d.base); g.addColorStop(1, '#e6dcc500'); x.fillStyle = g; x.fillRect(m - W * .25, H * .69, W * .5, H * .2) } x.fillStyle = d.base; for (const m of [0, W]) x.fillRect(m - W * .16, H * .83, W * .32, H * .17); const t = x.createLinearGradient(0, H * .945, 0, H * .957); t.addColorStop(0, '#e6dcc500'); t.addColorStop(1, d.base); x.fillStyle = t; x.fillRect(0, H * .94, W, H * .06) }
    if (design === 'cross') { const w = stamp(await image(GoodsArt.word), W * .27, W * .06, '#5b1722'); both(m => { x.drawImage(w, m - w.width / 2, H * .2); x.save(); x.translate(m, H * .3); const g = x.createLinearGradient(-20, -40, 20, 40); g.addColorStop(0, '#e8bf62'); g.addColorStop(.5, '#b07d23'); g.addColorStop(1, '#e8bf62'); x.fillStyle = g; const u = W / 1024; for (const [a, b, e, f] of [[-7, -46, 14, 104], [-36, -20, 72, 14]]) x.fillRect(a * u, b * u, e * u, f * u); for (const [a, b] of [[0, -48], [0, 60], [-38, -13], [38, -13]]) { x.beginPath(); x.arc(a * u, b * u, 12 * u, 0, 7); x.fill() } x.restore() }) }
    if (design === 'lion') { const l = stamp(await image(ValorArt.lion), W * .2, W * .26, '#ecd3b4'); both(m => { x.drawImage(l, m - l.width / 2, H * .19); line(x, 'BUILT', m, H * .39, W * .3, W * .072, '#ecd3b4'); line(x, 'DIFFERENT.', m, H * .425, W * .3, W * .072, '#ecd3b4') }); x.fillStyle = '#ecd3b4'; for (const m of [0, W]) { x.beginPath(); x.ellipse(m, H * .79, W * .2, H * .058, 0, 0, 7); x.fill() } x.fillRect(0, H * .95, W, H * .05); x.fillStyle = '#ffcb05'; x.fillRect(0, H * .14, W, H * .006) }
    if (design === 'window') { const g = await image(GoodsArt.glass), g2 = await image(GoodsArt.glass2); both(m => { for (const [p, y, h] of [[g, .135, .42], [g2, .6, .325]]) { const w = W * .4, l = m - w / 2, a = H * y, b = H * h; x.save(); x.beginPath(); x.moveTo(l, a + b); x.lineTo(l, a + b * .28); x.quadraticCurveTo(l + 6, a + b * .08, m, a); x.quadraticCurveTo(l + w - 6, a + b * .08, l + w, a + b * .28); x.lineTo(l + w, a + b); x.closePath(); x.clip(); x.drawImage(p, l, a, w, b); x.restore() } }); x.fillStyle = '#c99b45'; x.fillRect(0, H * .945, W, H * .004) }
    x.fillStyle = d.rib; x.fillRect(0, 0, W, H * .118); if (words) both(m => line(x, words.toUpperCase(), m, H * .062, W * .3, W * .1, d.ink));
  }
  async function one(design, words, feel) {
    geo(); const c = sheet(1024, 2048), map = skin(c), g = new T.Group(), mat = (o, sheen) => { const m = new T.MeshPhysicalMaterial({ roughness: .95, sheen: .5, sheenRoughness: .6, sheenColor: new T.Color(0xffffff), bumpMap: knit(), ...o }); m.onBeforeCompile = s => Feel.inject(s, feel); return m };
    const leg = mat({ map, bumpScale: .55 }), cuff = mat({ map, bumpScale: 1.5 }), inside = new T.MeshStandardMaterial({ color: 0x9a917e, roughness: 1, side: T.BackSide });
    g.add(new T.Mesh(parts.leg, leg), new T.Mesh(parts.cuff, cuff), new T.Mesh(parts.in, inside)); knit().repeat.set(1, 1); await sockSkin(c, design, words); map.needsUpdate = true; return { g, c, map };
  }
  /* a pair, one a step in front of the other */
  async function sock(design = 'chapel', words = '') {
    const root = new T.Group(), feel = Feel.make(.83, .1), a = await one(design, words, feel), left = a.g, right = a.g.clone(); root.add(left, right);
    left.position.set(-.165, -.43, -.1); left.rotation.y = -.16; right.position.set(.165, -.43, -.2); right.rotation.y = .16;
    const now = { design, words }; root.userData = { kind: 'socks', h: .86, w: .62, feel, now, async set(o) { Object.assign(now, o); await sockSkin(a.c, now.design, now.words); a.map.needsUpdate = true }, warm() {} }; return root;
  }

  /* ================= the phone case ================= */
  const CASES = { arch: { edge: 0xb9a383, rough: .92, amp: .052, z: 'archZ' }, cherub: { edge: 0x15130f, rough: .42, amp: .042, z: 'cherubZ' }, lion: { edge: 0x0e1830, rough: .6, amp: .016 }, window: { edge: 0x2b2213, rough: .28, amp: .008 } };
  const CW = .488, CH = 1, CR = .076, CD = .066;
  const round = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s };
  /* the back is a fine grid pushed out by the height map, with its corners pulled onto the rounded outline */
  async function plate(design, camera) {
    const o = CASES[design], nx = 118, ny = 242, w = CW - .018, h = CH - .018, r = CR - .009, c = sheet(320, 656), x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, 320, 656);
    if (o.z) x.drawImage(await image(GoodsArt[o.z]), 0, 0, 320, 656);
    else if (design === 'lion') { x.filter = 'blur(1.5px)'; x.drawImage(stamp(await image(ValorArt.lion), 190, 247, '#fff'), 65, 235); x.filter = 'none' }
    const d = x.getImageData(0, 0, 320, 656).data, z = (u, v) => { const a = clamp(u, 0, 1) * 319, b = clamp(1 - v, 0, 1) * 655, i = a | 0, j = b | 0, f = a - i, g = b - j, q = (p, s) => d[(Math.min(655, s) * 320 + Math.min(319, p)) * 4] / 255; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g };
    const pos = [], uv = [], idx = [], dead = new Set();
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      let u = i / nx, v = j / ny, px = (u - .5) * w, py = (v - .5) * h; const ex = Math.abs(px) - (w / 2 - r), ey = Math.abs(py) - (h / 2 - r); let edge = Math.min(w / 2 - Math.abs(px), h / 2 - Math.abs(py));
      if (ex > 0 && ey > 0) { const l = Math.hypot(ex, ey); if (l > r) { px = Math.sign(px) * (w / 2 - r + ex / l * r); py = Math.sign(py) * (h / 2 - r + ey / l * r); edge = 0; u = px / w + .5; v = py / h + .5 } else edge = r - l }
      if (camera && u > camera[0] && u < camera[2] && 1 - v > camera[1] && 1 - v < camera[3]) dead.add(j * (nx + 1) + i);
      pos.push(px, py, CD / 2 + .004 + z(u, v) * o.amp * Math.min(1, edge / .016)); uv.push(u, v);
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, e = a + nx + 1; if (dead.has(a) && dead.has(b) && dead.has(e) && dead.has(e + 1)) continue; idx.push(a, b, e, b, e + 1, e) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  async function caseSkin(c, design, words) {
    const x = c.getContext('2d'), W = 640, H = 1312, word = (words || '').toUpperCase(); await font(); x.clearRect(0, 0, W, H);
    if (design === 'arch') { x.drawImage(await image(GoodsArt.arch), 0, 0, W, H); if (word) { /* cut into the bottom step */ x.save(); line(x, word, W / 2 + 2, 1258, 560, 82, '#fbf1dc'); line(x, word, W / 2, 1255, 560, 82, '#3b2b1c'); x.restore() } }
    if (design === 'cherub') { x.drawImage(await image(GoodsArt.cherub), 0, 0, W, H); if (word) line(x, word, W / 2, 1010, 520, 130, '#191713'); else x.drawImage(stamp(await image(GoodsArt.word), 440, 95, '#191713'), 100, 955);
      const g = x.createLinearGradient(270, 1090, 370, 1240); g.addColorStop(0, '#f1cf77'); g.addColorStop(.5, '#a8741f'); g.addColorStop(1, '#eec566'); x.fillStyle = g; for (const [a, b, e, f] of [[311, 1100, 18, 138], [272, 1138, 96, 17]]) x.fillRect(a, b, e, f); for (const [a, b] of [[320, 1100], [320, 1238], [272, 1146], [368, 1146]]) { x.beginPath(); x.arc(a, b, 15, 0, 7); x.fill() } }
    if (design === 'lion') { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1c2f57'); g.addColorStop(1, '#0d1730'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.drawImage(stamp(await image(ValorArt.lion), 380, 494, '#ecd3b4'), 130, 470); if (word) line(x, word, W / 2, 1090, 540, 130, '#ecd3b4'); else { line(x, 'BUILT', W / 2, 1056, 460, 104, '#ecd3b4'); line(x, 'DIFFERENT.', W / 2, 1150, 460, 104, '#ecd3b4') } }
    if (design === 'window') { const g = await image(GoodsArt.glass); x.fillStyle = '#0c4a30'; x.fillRect(0, 0, W, H); x.drawImage(g, 0, 0, W, 1330); if (word) { x.fillStyle = '#17120bd9'; x.fillRect(0, 1130, W, 132); x.fillStyle = '#c99b45'; x.fillRect(0, 1130, W, 5); x.fillRect(0, 1257, W, 5); line(x, word, W / 2, 1198, 540, 104, '#ecd3b4') } }
  }
  const DOOR = [140 / 640, 372 / 1312, 570 / 640, 1204 / 1312];
  async function screen() { const c = sheet(420, 880), x = c.getContext('2d'), g = x.createRadialGradient(210, 380, 30, 210, 440, 560); g.addColorStop(0, '#2c66b8'); g.addColorStop(.55, '#0b2f63'); g.addColorStop(1, '#04142b'); x.fillStyle = g; x.fillRect(0, 0, 420, 880); x.drawImage(stamp(await image(ValorArt.lion), 200, 260, '#ecd3b4'), 110, 330); x.fillStyle = '#05080f'; x.beginPath(); x.roundRect(150, 22, 120, 32, 16); x.fill(); x.fillStyle = '#ffffffcc'; x.fillRect(140, 850, 140, 6); return skin(c) }
  async function phone(design = 'arch', words = '') {
    const root = new T.Group(), c = sheet(640, 1312), map = skin(c), body = new T.Group(); root.add(body); const now = { design: '', words }; let back, open = 0;
    const doors = await image(GoodsArt.doors).then(i => { const t = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t }), u = { doors: { value: doors }, door: { value: 0 }, box: { value: new T.Vector4(...DOOR) }, isArch: { value: 0 } };
    const face = new T.MeshPhysicalMaterial({ map, roughness: .9, clearcoat: 0 }); face.onBeforeCompile = s => { Object.assign(s.uniforms, u);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2D doors; uniform float door,isArch; uniform vec4 box;
        vec3 leaf(float n,vec2 q){ return texture2D(doors,vec2((mod(n,6.)+clamp(q.x,.004,.996))/6.,1.-(floor(n/6.)+clamp(q.y,.003,.997))/2.)).rgb; }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 lit=vec3(0.); if(isArch>.5&&door>.001){ vec2 q=(vec2(vMapUv.x,1.-vMapUv.y)-box.xy)/(box.zw-box.xy); if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ float n=door*11.,a=floor(n); vec3 p=mix(leaf(a,q),leaf(min(11.,a+1.),q),fract(n)); float k=smoothstep(0.,.06,door)*smoothstep(0.,.05,min(min(q.x,1.-q.x),min(q.y,1.-q.y))); vec3 was=diffuseColor.rgb; diffuseColor.rgb=mix(was,p,k); lit=max(vec3(0.),p-was)*k; } }`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=lit*1.1;') };
    const rim = new T.MeshStandardMaterial({ roughness: .7 }), shell = new T.Mesh(new T.ExtrudeGeometry(round(CW - .014, CH - .014, CR - .007), { depth: CD - .014, bevelEnabled: true, bevelThickness: .007, bevelSize: .007, bevelSegments: 4, curveSegments: 14 }), rim); shell.position.z = -CD / 2 + .007; body.add(shell);
    const glass = new T.Mesh(new T.ShapeGeometry(round(CW - .034, CH - .034, CR - .017), 14), new T.MeshStandardMaterial({ map: await screen(), roughness: .16, metalness: .2, emissive: 0xffffff, emissiveIntensity: .5 })); { const p = glass.geometry.attributes.position, q = glass.geometry.attributes.uv; for (let i = 0; i < p.count; i++) q.setXY(i, p.getX(i) / (CW - .034) + .5, p.getY(i) / (CH - .034) + .5) } glass.material.emissiveMap = glass.material.map; glass.rotation.y = Math.PI; glass.position.z = -CD / 2 - .002; body.add(glass);
    /* the lenses that show through the hole in the case */
    const eye = new T.Group(), black = new T.MeshPhysicalMaterial({ color: 0x0b0d12, roughness: .12, clearcoat: 1 }), ring = new T.MeshStandardMaterial({ color: 0x5d6470, roughness: .25, metalness: .9 }), lens = (x, y, r) => { const a = new T.Mesh(new T.CylinderGeometry(r, r, .02, 32), ring), b = new T.Mesh(new T.CylinderGeometry(r * .8, r * .8, .022, 32), black), k = new T.Mesh(new T.SphereGeometry(r * .26, 12, 8), new T.MeshBasicMaterial({ color: 0x5f86c9 })); a.rotation.x = b.rotation.x = Math.PI / 2; a.position.set(x, y, 0); b.position.set(x, y, .001); k.position.set(x - r * .25, y + r * .28, .008); eye.add(a, b, k) }; body.add(eye);
    async function set(o) {
      const was = now.design; Object.assign(now, o); const k = CASES[now.design] || CASES.arch, arch = now.design === 'arch', cam = arch ? [.135, .04, .44, .092] : [.075, .035, .49, .243]; await caseSkin(c, now.design, now.words); map.needsUpdate = true; if (was === now.design) return;
      const g = await plate(now.design, cam); if (back) { back.geometry.dispose(); back.geometry = g } else body.add(back = new T.Mesh(g, face)); u.isArch.value = arch ? 1 : 0; rim.color.set(k.edge); rim.roughness = k.rough; face.roughness = k.rough; face.clearcoat = now.design === 'window' || now.design === 'cherub' ? .6 : 0; face.needsUpdate = true;
      eye.clear(); const X = f => (f - .5) * (CW - .018), Y = f => (.5 - f) * (CH - .018), w = X(cam[2]) - X(cam[0]), h = Y(cam[1]) - Y(cam[3]), well = new T.Mesh(new T.ExtrudeGeometry(round(w + .022, h + .022, Math.min(w, h) * .32), { depth: .008, bevelEnabled: false }), black); eye.position.set((X(cam[0]) + X(cam[2])) / 2, (Y(cam[1]) + Y(cam[3])) / 2, CD / 2 + .001); eye.add(well);
      if (arch) { lens(-w * .24, 0, .019); lens(w * .22, 0, .019) } else { lens(-w * .22, h * .22, .046); lens(-w * .22, -h * .22, .046); lens(w * .24, 0, .046); const f = new T.Mesh(new T.CircleGeometry(.012, 20), new T.MeshBasicMaterial({ color: 0xfff3d8 })); f.position.set(w * .3, h * .33, .006); eye.add(f) }
    }
    await set({ design, words });
    root.userData = { kind: 'case', h: 1, w: CW, now, set, warm(k) { open = clamp(k, 0, 1); u.door.value = open } }; return root;
  }
  return { sock, phone, make: (kind, d, w) => kind === 'case' ? phone(d, w) : sock(d, w) };
})();
