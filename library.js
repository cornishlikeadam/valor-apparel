/* The library: every fit, look, picture, film, book and one-of-one made for Valor, and the ways to look at them.
   Library.shelves  the lists             Library.open(codes, i)  full-screen viewer (pictures, films, books)
   Library.wall     the shelves page      Library.pack            a page made of picked things, for one person
   Codes: f.01 fit, l.07 street look, a.r05 picture, v.market-day film, p.lion-speaker one-of-one, b.air book. */
window.Library = (() => {
  const { Spring, drag, sheet, soft, project, clamp, calm } = Fluid, { V, esc } = Shop, L = 'library/';
  const tidy = s => { s = s.replace(/-/g, ' ').replace(/\bbbq\b/, 'BBQ'); return s[0].toUpperCase() + s.slice(1) }, rows = s => s.trim().split(/\s*\n\s*/);
  const numbered = (k, dir, list) => list.trim().split(/\s+/).map(n => ({ code: `${k}.${n.slice(0, 2)}`, t: tidy(n.slice(3)), src: `${L}${dir}/${n}.webp`, thumb: `${L}${dir}/${n}.s.webp` }));
  const pair = r => { const i = r.indexOf(' '); return [r.slice(0, i), r.slice(i + 1)] };

  const fits = numbered('f', 'fits', `01-madonna-halo-hoodie 02-marble-lion-puffer 03-throne-tracksuit 04-masked-saint-hoodie 05-halo-cap-cherub-sweater 06-lion-vest-strap 07-angel-knit-sweater 08-arch-coat-back 09-dove-jacket 10-stained-glass-hoodie
    11-saint-bomber-back 12-dove-varsity 13-angel-wings-backpack-hoodie 14-cross-denim-jacket 15-halo-beanie-angel-sweater 16-lion-stained-tee 17-shepherd-lacrosse-jersey 18-church-window-pants 19-big-valor-sweatshirt 20-robe-sash-coat
    21-throne-lacrosse-hoodie 22-halo-helmet-jersey 23-lion-square-tee 24-moss-tracksuit 25-church-steps-painting-hoodie 26-riverfront-relief-jacket 27-mansion-throne-hoodie 28-market-saint-apron 29-arch-scarf-coat 30-night-chapel-glow-jacket
    31-balaclava-bottle-fit 32-arch-phone-case-fit 33-cherub-relief-backpack 34-painting-socks-sneakers 35-red-lion-slides-fit 36-crown-halo-cap-hoodie 37-marble-headphones-hoodie 38-lion-bag-varsity 39-stained-glass-shirt-case 40-angel-poster-zine-fit`);
  const looks = numbered('l', 'looks', `01-ferry-bell 02-laundromat-fog-ring 03-barber-late-reflection 04-busstop-paint-up 05-locker-steam-dove 06-diner-jukebox-voted 07-record-backward-vinyl 08-library-ladder-helped 09-stairwell-shadow-first 10-flower-bouquet-arch 11-arcade-rain-up 12-rooftop-halo-shadow
    13-station-pump 14-carwash-foam-halo 15-thrift-hanger 16-bakery-dough-cross 17-courthouse-doors 18-cemetery-grass-path 19-trolley-rails 20-riverwalk-wave 21-bbq-smoke-ring 22-pawn-clocks 23-soda-fountain-straw 24-square-dove`);
  const SAY = { 2: 'Laundromat', 3: 'Barber shop', 4: 'Bus stop', 5: 'Locker room', 6: 'Diner', 7: 'Record store', 8: 'Library ladder', 9: 'Stairwell', 10: 'Flower shop', 11: 'Rain in the arcade', 12: 'Rooftop', 13: 'Gas station', 14: 'Car wash', 15: 'Thrift store', 16: 'Bakery', 17: 'Courthouse doors', 18: 'Grass path', 19: 'Trolley rails', 20: 'Riverwalk', 21: 'BBQ smoke', 22: 'Pawn shop clocks', 23: 'Soda fountain', 24: 'The square' }; looks.forEach((x, i) => { x.t = SAY[i + 1] || x.t });
  const art = rows(`r07 The king plays
    r05 The rider
    r01 The stag in the garden
    r24 Lion in the puffer
    r02 Violin in the square
    r06 Red wrap, gold lion
    r03 Varsity on the bench
    r21 Lion jersey
    r11 Patchwork hood
    r30 Quilted hood
    r08 Bread and pigeons
    r04 Halo and geese
    r28 Dove cardigan
    r23 The doorway
    r16 The lion bag
    r27 Relief boots
    r15 Red studded slides
    r25 The painted sock
    r18 Red relief backpack
    r12 The painted chair
    r31 The red throne
    r13 Red lounge chair
    r14 Gold clock espresso
    r19 The marble lion
    r09 The hooded bottle
    r17 The arch phone case
    r20 Carved ornament
    r22 Clock ornament
    r29 The cloud ball
    r32 The bronze urn`).map(pair).map(([id, t]) => ({ code: 'a.' + id, t, src: `${L}art/${id}.webp`, thumb: `${L}art/${id}.s.webp` }));
  const films = rows(`fashion-show The fashion show
    lion-in-the-square Lion in the square
    throne-room The throne room
    the-painting-walks The painting walks
    market-day Market day
    the-puffer-breathes The puffer breathes
    carnaval-in-savannah Carnaval in Savannah
    halo-at-practice Halo at practice
    last-supper-table The long table
    socks-in-the-chapel Socks in the chapel
    balaclava-bottle The hooded bottle
    the-arch-phone The arch phone
    red-backpack-relief The red backpack
    eclipse-garden Eclipse garden`).map(pair).map(([id, t]) => ({ code: 'v.' + id, t, src: `${L}film/${id}.mp4`, thumb: `${L}film/${id}.webp`, film: true }));
  /* flat: true means the picture runs off its edge, so it is shown as a picture and not in 3D */
  const pieces = rows(`lion-speaker The lion speaker
    ball-throne The basketball throne
    lion-arcade The stone arcade
    lion-suitcase The lion suitcase
    halo-chandelier The halo chandelier
    lion-skateboard The carved skateboard
    lion-backpack The marble backpack
    espresso-altar The espresso altar
    headphone-throne The headphone throne
    marble-treadmill The marble treadmill
    temple-desk The temple desk
    arch-shrine The phone shrine
    cathedral-cart The cathedral cart
    cherub-lamp The cherub
    eclipse-throne The eclipse throne
    garden-speaker The garden speaker
    eclipse-ball The eclipse ball
    chrome-arcade The chrome arcade
    seed-vault The seed vault
    violet-board The violet board
    treadmill-pod The treadmill pod
    teal-espresso The teal espresso
    eclipse-headphones The eclipse headphones
    eclipse-globe The eclipse globe
    eclipse-lamp The orbit lamp
    chrome-cart The chrome cart
    marble-table The marble pool table
    chartreuse-table The green felt table
    glass-desk The greenhouse desk
    violet-rain The violet rain light`).map(pair).map(([id, t], i) => ({ code: 'p.' + id, id, t, src: `${L}pieces/${id}.webp`, thumb: `${L}pieces/${id}.webp`, piece: true, hang: id === 'halo-chandelier', flat: i > 25 }));
  /* who: 'all' anyone, 'desk' Anthony's desk only, 'resale' the CART books, desk only and on their own shelf */
  const books = [['air', 45, 'Valor Air', 'The seatback catalog', 'all'], ['stand', 28, 'Built to Stand', 'The lookbook', 'all'], ['christian', 37, 'Christian Street', 'The V4 collection', 'all'], ['eclipse', 37, 'Eclipse Garden', 'The V3 collection', 'all'], ['blueprints', 26, 'Build blueprints', '25 pieces, drawn to be made', 'all'],
    ['brand', 10, 'The brand pack', 'How the brand looks and talks', 'desk'], ['marketing', 7, 'Marketing kit', 'Posts, captions and samples', 'desk'], ['filmpack', 77, 'The film pack', 'Scenes ready to shoot', 'desk'], ['next', 4, 'What to build next', 'The short list', 'desk'],
    ['cart1', 51, 'CART, issue one', 'The cart teardown', 'resale'], ['cart2', 20, 'CART, the flight manual', 'Shipping, weight and cost', 'resale'], ['cart3', 43, 'CART, the $2,500 stretch', 'One budget, page by page', 'resale'], ['volume', 30, 'Volume 1', 'Fifty pieces and a plan', 'resale', 1000 / 563]]
    .map(([id, n, t, sub, who, ratio]) => ({ code: 'b.' + id, id, n, t, sub, who, ratio: ratio || (/air|next|cart/.test(id) ? 1000 / 1295 : 1000 / 1415), src: `${L}books/${id}/1.webp`, thumb: `${L}books/${id}/1.webp`, book: true }));
  const page = (b, i) => `${L}books/${b.id}/${i}.webp`;
  const shelves = [
    { id: 'fits', t: 'Fits', list: fits, line: 'Forty head-to-toe outfits, standing in line.' }, { id: 'looks', t: 'Street looks', list: looks, line: 'Twenty-four people, twenty-four places.' }, { id: 'art', t: 'Pictures', list: art, line: 'Paintings, lions, thrones and one king with a controller.' },
    { id: 'films', t: 'Films', list: films, line: 'Fourteen short films, with sound.' }, { id: 'books', t: 'Books', list: books.filter(b => b.who === 'all'), line: 'Lookbooks and blueprints. Open one and turn the pages.' }, { id: 'pieces', t: 'One of ones', list: pieces, line: 'Things for a house, made the Valor way. The ones in the House are open for bids.' },
    { id: 'plans', t: 'Plans', list: books.filter(b => b.who === 'desk'), line: 'The working books behind the brand.', desk: true }, { id: 'resale', t: 'Resale books', list: books.filter(b => b.who === 'resale'), line: 'The CART books. These stay behind your password.', desk: true }];
  const by = new Map(shelves.flatMap(s => s.list.map(x => { x.shelf = s; return [x.code, x] }))), get = c => by.get(c), hidden = x => !!x.shelf.desk;
  const note = x => x.piece ? (x.flat ? '1 of 1.' : '1 of 1. Open for bids.') : x.book ? `${x.sub}. ${x.n} pages.` : x.film ? 'AI sample film' : 'Concept, not for sale';

  /* ================= the viewer: one thing, the whole screen ================= */
  const dlg = document.createElement('dialog'); dlg.className = 'viewer dark'; dlg.setAttribute('aria-label', 'Viewer');
  dlg.innerHTML = `<div class="vstage"></div><header class="vbar"><div><h2></h2><p></p></div><div class="vtools"></div><button class="plain" type="button" data-x>Close</button></header>
    <button class="varrow l" type="button" data-d="-1" aria-label="Previous"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button class="varrow r" type="button" data-d="1" aria-label="Next"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
    <footer class="vfoot"><label><span></span><input type="range" min="1" step="1"></label></footer>`; document.body.append(dlg);
  const q = s => dlg.querySelector(s), stage = q('.vstage'), foot = q('.vfoot'), slider = q('input'), count = q('.vfoot span'), tools = q('.vtools'); let mode = null, onpick = null;
  const shut = () => { mode?.stop(); mode = null; stage.replaceChildren(); if (dlg.open) dlg.close() }; dlg.addEventListener('close', shut); q('[data-x]').onclick = shut;
  dlg.querySelectorAll('.varrow').forEach(b => b.onclick = () => mode?.step(+b.dataset.d)); slider.oninput = () => mode?.jump(+slider.value);
  /* listens on the window: redrawing the tools can drop focus out of the dialog, and the arrows must still turn the page */
  addEventListener('keydown', e => { if (!dlg.open || e.target === slider || e.altKey || e.metaKey || e.ctrlKey || /VIDEO/.test(e.target.tagName)) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); mode?.step(e.key === 'ArrowRight' ? 1 : -1) } });
  /* swap the tools without losing the keyboard's place */
  function toolbar(html) { const had = tools.contains(document.activeElement) && Object.keys(document.activeElement.dataset)[0]; tools.innerHTML = html; if (had) (tools.querySelector(`[data-${had}]`) || q('[data-x]')).focus({ preventScroll: true }) }
  function head(t, sub) { q('h2').textContent = t; q('.vbar p').textContent = sub }
  function open(codes, i = 0, o = {}) {
    const list = codes.map(c => typeof c === 'string' ? get(c) : c).filter(Boolean); if (!list.length) return; mode?.stop(); onpick = o.pick || null; if (!dlg.open) { tools.innerHTML = ''; dlg.showModal(); q('[data-x]').focus({ preventScroll: true }) }
    if (list[i].book) mode = book(list[i], o.page || 1); else mode = reel(list.filter(x => !x.book), list.filter(x => !x.book).indexOf(list[i]));
  }
  /* ---------- pictures and films: swipe between, press to zoom, drag to look around ---------- */
  function reel(list, at, o = {}) {
    dlg.classList.remove('reading'); foot.hidden = !o.pages; let i = at, W = stage.clientWidth, z = 1, px = 0, py = 0, lim = [0, 0], base; stage.innerHTML = '<div class="strip"></div>'; const strip = stage.firstChild, cells = new Map();
    const x = new Spring(-i * W, v => { strip.style.transform = `translate3d(${v}px,0,0)` }, { response: .42, eps: .4 }), paint = () => { const im = cells.get(i)?.querySelector('img'); if (im) im.style.transform = z === 1 ? '' : `translate(${px}px,${py}px) scale(${z})` };
    const S = { z: new Spring(1, v => { z = v; paint() }, { response: .38, eps: .003 }), x: new Spring(0, v => { px = v; paint() }, { response: .4 }), y: new Spring(0, v => { py = v; paint() }, { response: .4 }) };
    const cell = k => { if (k < 0 || k >= list.length || cells.has(k)) return; const it = list[k], c = document.createElement('div'); c.className = 'cell' + (it.piece ? ' cutout' : ''); c.style.left = `${k * 100}%`; c.innerHTML = it.film ? `<video src="${it.src}" poster="${it.thumb}" controls playsinline loop preload="metadata" aria-label="${esc(it.t)}"></video>` : `<img src="${it.src}" alt="${esc(it.t)}" draggable="false">`; strip.append(c); cells.set(k, c) };
    function set(k, v, instant) {
      k = clamp(k, 0, list.length - 1); const it = list[k]; i = k; W = stage.clientWidth; S.z.set(1); S.x.set(0); S.y.set(0); cells.forEach((c, n) => { if (Math.abs(n - k) > 2) { c.remove(); cells.delete(n) } else c.querySelector('video')?.pause() }); [k, k + 1, k - 1].forEach(cell);
      x.to(-k * W, { velocity: v || 0, instant, damping: Math.abs(v || 0) > 900 ? .9 : 1 }); o.pages ? (head(o.pages.t, o.pages.sub), count.textContent = `Page ${k + 1} of ${list.length}`, slider.max = list.length, slider.value = k + 1) : head(it.t, `${note(it).replace(/\.$/, '')}. ${k + 1} of ${list.length}`);
      q('.l').disabled = k === 0; q('.r').disabled = k === list.length - 1; const vid = cells.get(k).querySelector('video'); if (vid) vid.play().catch(() => {}); bar();
    }
    function bar() {
      const it = list[i]; toolbar(`${it.film ? '' : `<button class="plain" type="button" data-zoom aria-pressed="${z > 1}">${S.z.target > 1 ? 'Fit' : 'Zoom'}</button>`}${it.piece && !it.flat ? `<a class="plain" href="#house/${it.id}">See it in 3D</a>` : ''}${onpick && it.code ? `<button class="btn maize" type="button" data-pick>${onpick.has(it.code) ? 'Picked' : 'Pick it'}</button>` : ''}`);
      const zb = tools.querySelector('[data-zoom]'); if (zb) zb.onclick = () => zoom(); const pb = tools.querySelector('[data-pick]'); if (pb) pb.onclick = () => { onpick.toggle(it.code); bar() }; const a = tools.querySelector('a'); if (a) a.onclick = shut;
    }
    /* zoom toward the spot that was pressed */
    function zoom(e) { const im = cells.get(i)?.querySelector('img'); if (!im) return; if (S.z.target > 1) { S.z.to(1); S.x.to(0); S.y.to(0) } else { const r = im.getBoundingClientRect(), nw = im.naturalWidth, k = Math.min(r.width / nw, r.height / im.naturalHeight), w = nw * k, h = im.naturalHeight * k, t = clamp(Math.max(stage.clientWidth * .8 / w, 1.9), 1.9, 4); lim = [Math.max(0, (w * t - stage.clientWidth) / 2 + 24), Math.max(0, (h * t - stage.clientHeight) / 2 + 24)]; const cx = e ? r.left + r.width / 2 - e.clientX : 0, cy = e ? r.top + r.height / 2 - e.clientY : h * t * .28; S.z.to(t); S.x.to(clamp(cx * (t - 1), -lim[0], lim[0])); S.y.to(clamp(cy * (t - 1), -lim[1], lim[1])) } bar() }
    drag(strip, { ignore: 'video', start() { base = z > 1.02 ? [S.x.grab(), S.y.grab()] : [x.grab()] },
      move(m) { if (base.length > 1) { S.x.set(soft(base[0] + m.dx, -lim[0], lim[0], 160)); S.y.set(soft(base[1] + m.dy, -lim[1], lim[1], 160)) } else x.set(soft(base[0] + m.dx, -(list.length - 1) * W, 0, W * .5)) },
      end(m) { if (base.length > 1) { S.x.to(clamp(px + project(m.vx), -lim[0], lim[0]), { velocity: m.vx }); S.y.to(clamp(py + project(m.vy), -lim[1], lim[1]), { velocity: m.vy }) } else set(clamp(Math.round(-(x.x + project(m.vx)) / W), i - 1, i + 1), m.vx) } });
    strip.addEventListener('click', e => { if (e.target.tagName === 'IMG') zoom(e) });
    const ro = new ResizeObserver(() => { if (stage.clientWidth !== W) set(i, 0, true) }); ro.observe(stage); set(i, 0, true); strip.classList.add('on');
    return { step: d => set(i + d), jump: n => set(n - 1, 0, true), stop() { ro.disconnect(); x.grab(); cells.forEach(c => c.querySelector('video')?.pause()) }, get at() { return i } };
  }
  /* ---------- a book: two pages open, one leaf in your hand ---------- */
  function book(b, start) {
    const wide = () => b.ratio < 1 && stage.clientWidth > 820 && stage.clientWidth / stage.clientHeight > 1.05; let inner, at = start; const N = Math.floor(b.n / 2);
    const pages = () => reel(Array.from({ length: b.n }, (_, i) => ({ t: `${b.t}, page ${i + 1}`, src: page(b, i + 1) })), at - 1, { pages: { t: b.t, sub: b.sub } });
    function spread() {
      dlg.classList.add('reading'); foot.hidden = false; head(b.t, b.sub); slider.max = b.n; stage.innerHTML = '<div class="tome"><div class="pg L"><img alt="" draggable="false"></div><div class="pg R"><img alt="" draggable="false"></div><div class="leaf" hidden><div class="fr"><img alt="" draggable="false"></div><div class="ba"><img alt="" draggable="false"></div></div></div>';
      const bk = stage.firstChild, [l, r] = [...bk.querySelectorAll('.pg')], leaf = bk.querySelector('.leaf'), fr = leaf.querySelector('.fr'), ba = leaf.querySelector('.ba'); let s = Math.floor(at / 2), dir = 0, over = false, a0 = 0, W = 0;
      const put = (el, n) => { const ok = n >= 1 && n <= b.n, im = el.querySelector('img'); el.classList.toggle('none', !ok); if (ok) { if (im.dataset.n !== String(n)) { im.src = page(b, n); im.dataset.n = n } im.alt = `${b.t}, page ${n}` } }, soon = n => { if (n >= 1 && n <= b.n) new Image().src = page(b, n) };
      const shift = new Spring(0, v => { bk.style.translate = `${v}% 0` }, { response: .6, eps: .02 }), angle = new Spring(0, v => { leaf.style.transform = `rotateY(${v}deg)`; const k = Math.sin(clamp(-v, 0, 180) * Math.PI / 180); leaf.style.setProperty('--lit', (k * .5).toFixed(3)); bk.style.setProperty('--cast', (k * .45).toFixed(3)) }, { response: .62, eps: .2 });
      const rest = k => k === 0 ? -25 : k * 2 >= b.n ? 25 : 0, fit = () => { const w = stage.clientWidth * .92, h = stage.clientHeight * .96, H = Math.min(h, w / 2 / b.ratio); W = H * b.ratio; bk.style.width = W * 2 + 'px'; bk.style.height = H + 'px' };
      function still() { leaf.hidden = true; dir = 0; put(l, s * 2); put(r, s * 2 + 1); at = Math.max(1, s * 2); [2, 3, 4, 5, -1, -2].forEach(d => soon(s * 2 + d)); const a = Math.max(1, s * 2), z = Math.min(b.n, s * 2 + 1); count.textContent = a === z ? `Page ${a} of ${b.n}` : `Pages ${a} and ${z} of ${b.n}`; slider.value = a; q('.l').disabled = s === 0; q('.r').disabled = s >= N || (s + 1) * 2 > b.n }
      function lift(d) { if (dir) { angle.grab(); commit() } if (d > 0 && (s + 1) * 2 > b.n || d < 0 && s === 0) return false; dir = d; if (d > 0) { put(fr, s * 2 + 1); put(ba, s * 2 + 2); put(r, s * 2 + 3) } else { put(fr, s * 2 - 1); put(ba, s * 2); put(l, s * 2 - 2) } angle.x = d > 0 ? 0 : -180; angle.v = 0; angle.target = angle.x; angle.on(angle.x); leaf.hidden = false; return true }
      function commit() { if (over) s += dir; over = false; still(); shift.to(rest(s)) }
      function land(go, v) { over = go; const d = dir, to = over ? (d > 0 ? -180 : 0) : (d > 0 ? 0 : -180); if (over) { shift.to(rest(s + d)); Console.sound.move() } angle.to(to, { velocity: v || 0, damping: 1 }).then(ok => { if (ok) commit() }) }
      const step = d => { if (lift(d)) land(true) };
      drag(bk, { axis: 'x', start() { a0 = null }, move(m) { if (a0 == null) { if (!m.dx) return; if (dir) { a0 = angle.grab() } else { if (!lift(m.dx < 0 ? 1 : -1)) return; a0 = angle.x } } angle.set(clamp(a0 + m.dx / W * 95, -180, 0)) }, end(m) { if (a0 == null || !dir) return; const v = m.vx / W * 95, p = angle.x + project(v) * .5; land(dir > 0 ? p < -70 : p > -110, v) } });
      bk.addEventListener('click', e => { const g = bk.getBoundingClientRect(); step(e.clientX > g.left + g.width / 2 ? 1 : -1) });
      toolbar(`<button class="plain" type="button" data-zoom>Read one page</button>${onpick ? `<button class="btn maize" type="button" data-pick>${onpick.has(b.code) ? 'Picked' : 'Pick it'}</button>` : ''}`); tools.querySelector('[data-zoom]').onclick = () => { inner.stop(); inner = pages(); single = true }; const pb = tools.querySelector('[data-pick]'); if (pb) pb.onclick = () => { onpick.toggle(b.code); pb.textContent = onpick.has(b.code) ? 'Picked' : 'Pick it' };
      fit(); still(); shift.to(rest(s), { instant: true });
      return { step, jump(n) { if (dir) { angle.grab(); commit() } const k = Math.floor(n / 2); if (k !== s) { s = k; still(); shift.to(rest(s)) } }, stop() { angle.grab(); shift.grab() }, fit };
    }
    let single = !wide(); inner = single ? pages() : spread();
    const ro = new ResizeObserver(() => { if (single === !wide()) return inner.fit?.(); if (!single) { inner.stop(); single = true; inner = pages() } }); ro.observe(stage);
    return { step: d => inner.step(d), jump: n => inner.jump(n), stop() { ro.disconnect(); inner.stop() } };
  }

  /* ================= the shelves ================= */
  const KEY = 'valor-picks', PK = 'valor-packs', load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
  const picks = { get all() { return load(KEY, []).filter(get) }, has: c => picks.all.includes(c), toggle(c) { const a = picks.all; keep(KEY, a.includes(c) ? a.filter(x => x !== c) : [...a, c]); dispatchEvent(new Event('valor-picks')) }, clear() { keep(KEY, []); dispatchEvent(new Event('valor-picks')) } };
  const item = (x, desk) => `<figure class="it${x.piece && !x.flat ? ' cutout' : ''}" data-code="${x.code}" style="--r:${x.ratio || 1}"><button type="button" class="op" aria-label="Open ${esc(x.t)}"><img src="${x.thumb}" alt="" loading="lazy" draggable="false"></button><figcaption><b>${esc(x.t)}</b>${x.book ? `<span>${esc(x.sub)}</span>` : ''}</figcaption>${desk ? `<button type="button" class="pk" aria-pressed="${picks.has(x.code)}" aria-label="Pick ${esc(x.t)}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>` : ''}</figure>`;
  /* o: { desk, head, base: '#archive', at: shelf id } */
  function wall(el, bye, o) {
    const S = shelves.filter(s => o.desk || !s.desk); let now = S.find(s => s.id === o.at) || S[0];
    el.innerHTML = `<div class="lib dark">${o.head}<div class="ltop"><h1>${o.desk ? 'Your library.' : 'The archive.'}</h1><p>${o.desk ? 'Everything made for Valor, ready to look at. Pick what somebody should see and send them their own page.' : 'Everything drawn, shot and dreamed up for Valor so far. Concepts and AI samples, not for sale.'}</p></div>
      <nav class="ltabs" aria-label="Shelves">${S.map(s => `<a href="${o.base}/${s.id}" data-s="${s.id}">${s.t}<span class="num">${s.list.length}</span></a>`).join('')}</nav><p class="lline"></p><div class="shelf"></div>${o.desk ? '<div class="tray2" hidden><p><b class="num" data-n></b><span data-names></span></p><button class="plain" type="button" data-clear>Clear</button><button class="btn maize" type="button" data-send>Dispatch</button></div>' : ''}</div>`;
    const $ = s => el.querySelector(s), shelf = $('.shelf');
    function draw(first) {
      el.querySelectorAll('.ltabs a').forEach(a => a.dataset.s === now.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); $('.lline').textContent = now.line; shelf.dataset.k = now.list[0].book ? 'books' : now.id; shelf.innerHTML = now.list.map(x => item(x, o.desk)).join('');
      if (!first && !calm()) [...shelf.children].slice(0, 14).forEach((f, i) => f.animate([{ opacity: 0, translate: '0 22px' }, { opacity: 1, translate: '0 0' }], { duration: 420, delay: i * 22, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' })); el.querySelector('.ltabs [aria-current]').scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' });
    }
    $('.ltabs').onclick = e => { const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); if (a.dataset.s === now.id) return; now = S.find(s => s.id === a.dataset.s); Console.sound.move(); history.replaceState(null, '', a.getAttribute('href')); if (window._rooms) window._rooms.here = a.getAttribute('href').slice(1); draw() };
    shelf.onclick = e => { const f = e.target.closest('[data-code]'); if (!f) return; const c = f.dataset.code; if (e.target.closest('.pk')) return picks.toggle(c); open(now.list.map(x => x.code), now.list.findIndex(x => x.code === c), { pick: o.desk ? picks : null }) };
    /* films play silently under the pointer */
    shelf.addEventListener('pointerover', e => { const f = e.target.closest('[data-code^="v."]'); if (!f || calm() || e.pointerType !== 'mouse' || f.querySelector('video')) return; const v = document.createElement('video'); Object.assign(v, { src: get(f.dataset.code).src, muted: true, loop: true, playsInline: true }); f.querySelector('.op').append(v); v.play().catch(() => {}); f.addEventListener('pointerleave', () => { v.pause(); v.remove() }, { once: true }) });
    if (o.desk) {
      const tray = $('.tray2'), sync = () => { const a = picks.all; tray.hidden = !a.length; $('[data-n]').textContent = a.length === 1 ? '1 picked' : `${a.length} picked`; $('[data-names]').textContent = a.map(c => get(c).t).join(', '); el.querySelectorAll('.it').forEach(f => f.querySelector('.pk').setAttribute('aria-pressed', a.includes(f.dataset.code))) };
      addEventListener('valor-picks', sync); bye(() => removeEventListener('valor-picks', sync)); $('[data-clear]').onclick = () => picks.clear(); $('[data-send]').onclick = () => dispatchSheet(); draw(true); sync();
    } else draw(true);
    bye(shut);
  }

  /* ================= dispatch: a page made for one person ================= */
  const sd = document.createElement('dialog'); sd.className = 'mini'; sd.setAttribute('aria-label', 'Dispatch'); document.body.append(sd); const slip = sheet(sd);
  const link = p => `#pack=${p.ids.join(',')}${p.who ? '&to=' + encodeURIComponent(p.who) : ''}${p.n ? '&n=' + encodeURIComponent(p.n) : ''}`, whole = p => location.href.split('#')[0] + link(p), local = () => location.protocol === 'file:' || /^(localhost|127\.|\[::1\])/.test(location.hostname);
  const far = () => local() ? 'This link opens on this computer only until the site is online.' : 'Anyone with the link can open it.';
  async function copy(p, btn) { try { await navigator.clipboard.writeText(whole(p)); btn.textContent = 'Copied' } catch { btn.textContent = 'Press and hold the link to copy' } setTimeout(() => { btn.textContent = 'Copy link' }, 2200) }
  const textIt = p => `sms:?&body=${encodeURIComponent(`${p.who ? p.who + ', ' : ''}${p.n || 'I put these together for you.'} ${whole(p)}`)}`;
  function dispatchSheet() {
    const ids = picks.all, locked = ids.filter(c => hidden(get(c))).length; if (!ids.length) return;
    sd.innerHTML = `<div class="baghead"><h2>Dispatch</h2><button type="button" class="plain" data-close>Close</button></div><form class="form"><div class="fan" aria-hidden="true">${ids.slice(0, 5).map(c => `<img src="${get(c).thumb}" alt="">`).join('')}</div><p>${ids.length === 1 ? 'One thing' : ids.length + ' things'} on a page of their own.</p>
      <label class="field"><span>Who is it for?</span><input name="who" maxlength="40" autocomplete="off" placeholder="First name"></label><label class="field"><span>Say something</span><textarea name="n" rows="3" maxlength="240" placeholder="Thought of you when I saw these."></textarea></label>
      ${locked ? `<p class="fine">${locked === 1 ? 'One of these is a private book.' : locked + ' of these are private books.'} It asks for your password before it opens.</p>` : ''}<button class="btn" type="submit">Make the page</button></form><div data-done hidden></div>`;
    sd.querySelector('[data-close]').onclick = () => slip.close(); sd.querySelector('form').onsubmit = e => {
      e.preventDefault(); const f = new FormData(e.target), p = { id: Date.now().toString(36), t: Date.now(), who: f.get('who').trim(), n: f.get('n').trim(), ids }; keep(PK, [p, ...load(PK, [])].slice(0, 40)); if (Demo.on) Demo.set(s => { s.feed.unshift({ t: p.t, w: 'Anthony', k: 'photo', x: `sent ${p.who || 'somebody'} a page with ${ids.length === 1 ? 'one thing' : ids.length + ' things'}`, c: 'just now' }) });
      const d = sd.querySelector('[data-done]'); e.target.hidden = true; d.hidden = false; d.innerHTML = `<h3 tabindex="-1">${p.who ? esc(p.who) + '’s page is ready.' : 'The page is ready.'}</h3><p class="fine">${far()}</p><p class="plink">${esc(whole(p))}</p><div class="reach"><a class="btn" href="${esc(link(p))}">Open it</a><button class="btn line" type="button" data-copy>Copy link</button><a class="btn line" href="${esc(textIt(p))}">Text it</a></div>`;
      d.querySelector('h3').focus(); d.querySelector('[data-copy]').onclick = e => copy(p, e.target); d.querySelector('a').onclick = () => { slip.close(); picks.clear() };
    }; slip.open();
  }
  /* the pages already sent, on the desk */
  function sent(el, bye, headHtml) {
    const draw = () => { const a = load(PK, []); el.innerHTML = `<div class="lib dark">${headHtml}<div class="ltop"><h1>Pages you sent.</h1><p>${a.length ? far() : 'None yet. Open the library, pick a few things, and press Dispatch.'}</p></div>${a.length ? `<div class="sent">${a.map((p, i) => `<article data-i="${i}"><div class="fan" aria-hidden="true">${p.ids.filter(get).slice(0, 4).map(c => `<img src="${get(c).thumb}" alt="" loading="lazy">`).join('')}</div><div><h2>${esc(p.who || 'No name')}</h2><p>${p.n ? esc(p.n) + ' ' : ''}<span class="num">${p.ids.length === 1 ? '1 thing' : p.ids.length + ' things'}, ${Demo.ago(p.t)}</span></p></div><div class="reach"><a class="btn maize" href="${esc(link(p))}">Open</a><button class="btn line" type="button" data-copy>Copy link</button><button class="plain" type="button" data-del>Remove</button></div></article>`).join('')}</div>` : '<div class="ltop"><a class="btn maize" href="#studio/library">Open the library</a></div>'}</div>` };
    el.onclick = e => { const r = e.target.closest('[data-i]'); if (!r) return; const a = load(PK, []), i = +r.dataset.i; if (e.target.matches('[data-copy]')) copy(a[i], e.target); if (e.target.matches('[data-del]')) { a.splice(i, 1); keep(PK, a); draw(); el.querySelector('h1').tabIndex = -1; el.querySelector('h1').focus() } }; draw(); bye(() => { el.onclick = null });
  }
  /* what the person who gets the link sees */
  function pack(el, bye, raw, headHtml) {
    const p = new URLSearchParams('ids=' + raw), ids = (p.get('ids') || '').split(',').filter(get).slice(0, 60), who = (p.get('to') || '').slice(0, 40), n = (p.get('n') || '').slice(0, 240), LK = 'valor-liked', liked = () => load(LK, []), free = () => +sessionStorage.getItem('valor-until') > Date.now();
    if (!ids.length) { el.innerHTML = `<div class="lib dark">${headHtml}<div class="ltop"><h1>Nothing on this page.</h1><p>The link may have been cut short. Ask for it again, or look through everything.</p><a class="btn maize" href="#archive">Open the archive</a></div></div>`; return }
    const draw = () => {
      el.innerHTML = `<div class="lib pack dark">${headHtml}<div class="ltop"><h1>${who ? `For ${esc(who)}.` : 'Picked for you.'}</h1>${n ? `<p class="say">${esc(n)}</p>` : ''}</div><div class="spread">${ids.map(c => { const x = get(c), lock = hidden(x) && !free(); return lock ? `<figure class="it sealed" data-code="${c}"><button type="button" class="op"><b>${esc(x.t)}</b><span>This book is private. Open it with the password.</span></button></figure>` : `<figure class="it${x.piece && !x.flat ? ' cutout' : ''}${x.code[0] === 'f' ? ' tall' : ''}" data-code="${c}"><button type="button" class="op" aria-label="Open ${esc(x.t)}">${x.film ? `<video src="${x.src}" poster="${x.thumb}" muted loop playsinline preload="metadata"></video>` : `<img src="${x.src}" alt="" loading="lazy" draggable="false">`}</button><figcaption><b>${esc(x.t)}</b><span>${esc(note(x))}</span></figcaption><button type="button" class="hrt" aria-pressed="${liked().includes(c)}" aria-label="Like ${esc(x.t)}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 20.5S3.5 15.4 3.5 9.3C3.5 6.4 5.7 4.5 8 4.5c1.7 0 3.2.9 4 2.3.8-1.4 2.3-2.3 4-2.3 2.3 0 4.5 1.9 4.5 4.8 0 6.1-8.5 11.2-8.5 11.2z" fill="currentColor" stroke="currentColor" stroke-width="1.8"/></svg></button></figure>` }).join('')}</div>
        <div class="tray2"><p><b data-l></b></p><button class="btn maize" type="button" data-tell>Text Anthony</button></div></div>`; sync();
    }, sync = () => { const k = liked().filter(c => ids.includes(c)); el.querySelector('[data-l]').textContent = k.length ? `You liked ${k.map(c => get(c).t).join(', ')}` : 'Tap the heart on anything you like.'; el.querySelectorAll('.hrt').forEach(b => b.setAttribute('aria-pressed', k.includes(b.closest('[data-code]').dataset.code))) };
    el.onclick = e => {
      if (e.target.closest('[data-tell]')) { const k = liked().filter(c => ids.includes(c)); return Shop.text(k.length ? `Hi Anthony, it's ${who || 'me'}. I like ${k.map(c => get(c).t).join(', ')}.` : `Hi Anthony, it's ${who || 'me'}. I looked at the page you sent.`) }
      const f = e.target.closest('[data-code]'); if (!f) return; const c = f.dataset.code, x = get(c);
      if (e.target.closest('.hrt')) { const a = liked(), on = !a.includes(c); keep(LK, on ? [...a, c] : a.filter(v => v !== c)); if (on && Demo.on) Demo.set(s => { s.feed.unshift({ t: Date.now(), w: who || 'Somebody', k: 'review', x: `liked ${x.t} on the page you sent`, c: 'just now' }) }); if (on && !calm()) e.target.closest('.hrt').animate([{ scale: .7 }, { scale: 1.25 }, { scale: 1 }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' }); return sync() }
      if (hidden(x) && !free()) return Studio.access(el, () => { if (el.isConnected) draw() });
      const ok = ids.filter(c => !hidden(get(c)) || free()); open(ok, ok.indexOf(c));
    };
    draw(); const io = new IntersectionObserver(a => a.forEach(e => { e.isIntersecting && !calm() ? e.target.play().catch(() => {}) : e.target.pause() }), { threshold: .4 }); el.querySelectorAll('.spread video').forEach(v => io.observe(v)); bye(() => { io.disconnect(); shut(); el.onclick = null });
  }
  return { shelves, get, open, close: shut, wall, pack, sent, picks, page };
})();
