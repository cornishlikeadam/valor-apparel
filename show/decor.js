/* Decor: the one-of-one pieces and framed archive art, as 3D things any room can place.
   Decor.piece(id, { size, detail }) -> Promise<Group>   a solid relief of a piece, feet at y = 0, facing +z
   Decor.frame(id, height)           -> Promise<Group>   a framed picture, centred, facing +z
   Needs show/three.js and show/pieces.js. */
window.Decor = (() => {
  const T = THREE, made = new Map(), texs = new Map();
  /* how deep each piece really is, next to its width. Boards are thin, thrones are not. */
  const DEEP = { 'lion-skateboard': .16, 'violet-board': .16, 'halo-chandelier': .2, 'eclipse-lamp': .16, 'eclipse-ball': .62, 'eclipse-globe': .5, 'temple-desk': .34, 'marble-treadmill': .5, 'treadmill-pod': .5, 'garden-speaker': .5, 'lion-speaker': .36 };
  const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src });
  async function tex(src) {
    if (!texs.has(src)) texs.set(src, (async () => { const t = new T.Texture(await image(src)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t })());
    return texs.get(src);
  }
  /* turn a height map into a closed shell: a front that swells and a flatter back that meets it at the outline */
  function outline(img) {
    const c = document.createElement('canvas'), w = c.width = img.width, h = c.height = img.height, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
    const a = x.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h);
    /* most of the 5 by 5 around a spot has to be solid, so a stray speck beside the cutout is not mistaken for the edge */
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (a[(j * w + i) * 4 + 3] <= 84) continue; let n = 0; for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) if (i + p >= 0 && j + q >= 0 && i + p < w && j + q < h && a[((j + q) * w + i + p) * 4 + 3] > 84) n++; m[j * w + i] = n > 11 ? 1 : 0 }
    const on = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] === 1;
    /* the nearest spot on the shape to a point just outside it, both as 0..1 */
    return (u, v, reach) => {
      const x0 = Math.round(u * (w - 1)), y0 = Math.round(v * (h - 1)), n = Math.ceil(reach * w); if (on(x0, y0)) return null; let best = null, bd = 1e9;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const q = i * i + j * j; if (q < bd && on(x0 + i, y0 + j)) { bd = q; best = [(x0 + i) / (w - 1), (y0 + j) / (h - 1)] } }
      return best;
    };
  }
  function shell(img, W, H, step, depth, back, edge) {
    const c = document.createElement('canvas'); c.width = W; c.height = H * 2;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, W, H * 2);
    const px = x.getImageData(0, back ? H : 0, W, H).data, at = (i, j) => { const v = px[(j * W + i) * 4]; return v < 5 ? 0 : v / 255 };
    const nx = Math.ceil((W - 1) / step), ny = Math.ceil((H - 1) / step), pos = [], uv = [], idx = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const a = Math.min(W - 1, i * step), b = Math.min(H - 1, j * step), z = at(a, b);
      pos.push(a / (H - 1) - (W - 1) / (H - 1) / 2, 1 - b / (H - 1), back ? -z * depth * .45 : z * depth); uv.push(a / (W - 1), 1 - b / (H - 1));
    }
    const live = (i, j) => pos[(j * (nx + 1) + i) * 3 + 2] !== 0;
    /* the grid's outside corners slide onto the outline and sit at height 0, so front and back meet with no gap */
    const near = Math.max(step / W, step / H) * 2.1, moved = new Set(), snap = (i, j) => {
      const k = j * (nx + 1) + i; if (moved.has(k)) return; moved.add(k); if (pos[k * 3 + 2] !== 0) return;
      const p = edge(uv[k * 2], 1 - uv[k * 2 + 1], near); if (!p) return; uv[k * 2] = p[0]; uv[k * 2 + 1] = 1 - p[1]; pos[k * 3] = (p[0] - .5) * (W - 1) / (H - 1); pos[k * 3 + 1] = 1 - p[1];
    };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (!live(i, j) && !live(i + 1, j) && !live(i, j + 1) && !live(i + 1, j + 1)) continue; snap(i, j); snap(i + 1, j); snap(i, j + 1); snap(i + 1, j + 1);
      const a = j * (nx + 1) + i, b = a + 1, d = a + nx + 1, e = d + 1;
      back ? idx.push(a, b, d, b, e, d) : idx.push(a, d, b, b, d, e);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  async function parts(id, step) {
    const key = id + step; if (made.has(key)) return made.get(key);
    const job = (async () => {
      const [color, relief, W, H] = ValorPieces[id], [map, img] = await Promise.all([tex(color), image(relief)]), edge = outline(map.image);
      const dark = !/^(lion|temple|cherub|arch|marble|headphone|ball|cathedral|espresso|halo)/.test(id), depth = (DEEP[id] ?? .42) * Math.min(1, W / H);
      const mat = o => new T.MeshStandardMaterial({ map, roughness: dark ? .32 : .55, metalness: dark ? .25 : 0, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: dark ? .5 : .16, ...o });
      return { front: shell(img, W, H, step, depth, false, edge), back: shell(img, W, H, step, depth, true, edge), a: mat(), b: mat({ color: dark ? 0x6b7280 : 0xb9bcc4, emissiveIntensity: .08 }), aspect: W / H };
    })();
    made.set(key, job); job.catch(() => made.delete(key)); return job;
  }
  async function piece(id, { size = 1, detail = 2 } = {}) {
    const p = await parts(id, detail), g = new T.Group(); g.add(new T.Mesh(p.front, p.a), new T.Mesh(p.back, p.b));
    /* size is the longer side */
    g.scale.setScalar(size / Math.max(1, p.aspect)); g.userData = { id, w: p.aspect * g.scale.x, h: g.scale.x }; return g;
  }
  let wood, box;
  async function frame(id, h = 1) {
    const [src, aspect] = ValorWalls[id], w = h * aspect, g = new T.Group(), b = h * .045;
    wood ||= new T.MeshStandardMaterial({ color: 0xb98d4e, roughness: .38, metalness: .55, emissive: 0x3b2a12, emissiveIntensity: .7 }); box ||= new T.BoxGeometry();
    const bar = (x, y, sx, sy) => { const m = new T.Mesh(box, wood); m.position.set(x, y, .02); m.scale.set(sx, sy, .06); g.add(m) };
    bar(0, h / 2 + b / 2, w + b * 2, b); bar(0, -h / 2 - b / 2, w + b * 2, b); bar(-w / 2 - b / 2, 0, b, h); bar(w / 2 + b / 2, 0, b, h);
    const pic = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: await tex(src), color: 0xe6e2da })); pic.position.z = .012; g.add(pic);
    g.userData = { id, w: w + b * 2, h: h + b * 2 }; return g;
  }
  /* drop shared pictures when a room closes, so the next room starts clean */
  const clear = () => { made.forEach(p => p.then(p => { p.front.dispose(); p.back.dispose(); p.a.dispose(); p.b.dispose() }).catch(() => {})); made.clear(); texs.forEach(t => t.then(t => t.dispose()).catch(() => {})); texs.clear() };
  return { piece, frame, tex, clear };
})();
