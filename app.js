(() => {
const V = structuredClone(window.VALOR);
/* owner.html previews unsaved changes here. A draft made from an older content.js is ignored. */
try { const d = JSON.parse(localStorage.getItem('valor-draft')); if (d && d.base === JSON.stringify(window.VALOR)) Object.assign(V, d.v) } catch {}
/* new designs only exist in the demo */
if (!V.demo) V.products = V.products.filter(p => !p.concept);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const P = Object.fromEntries(V.products.map(p => [p.id, p])), F = Object.fromEntries(V.films.map(f => [f.id, f]));
const money = n => '$' + n, priceOf = (p, size) => p.big && /^[23]X/.test(size || '') ? p.big : p.price;
/* on the demo a text shows itself instead of opening the phone, so nobody texts the real number by accident */
const text = body => {
  if (!V.demo) { location.href = `sms:${V.textTo}?&body=${encodeURIComponent(body)}`; return }
  const d = document.createElement('dialog'); d.className = 'pop textpop'; d.setAttribute('aria-label', 'Your text');
  d.innerHTML = `<h2>Your text</h2><p class="bubble"></p><p class="fine">On the real site this opens in your messages, ready to send to ${esc(V.phone)}. The demo keeps it here.</p><button type="button" class="btn">Done</button>`;
  $('.bubble', d).textContent = body; document.body.append(d); const s = Fluid.sheet(d); $('.btn', d).onclick = () => s.close(); d.addEventListener('close', () => d.remove()); s.open();
};
const say = t => { $('#say').textContent = t };
/* the hero's proof line: only what the store actually sells, read from content.js so it never goes stale */
{ const drop = V.products.filter(p => p.drop && !p.hidden && !p.concept).slice(0, 3), pr = $('#proof'); if (pr) pr.textContent = drop.length ? `Preorder, made to order. ${drop.map(p => `${p.short || p.name} ${p.big ? 'from ' : ''}$${p.price}`).join(' · ')}.` : 'Preorder, made to order.' }

/* small facts */
$$('[data-phone]').forEach(e => e.textContent = V.phone);
$('#call').href = 'tel:' + V.textTo; if (V.demo) $('#call').onclick = e => { e.preventDefault(); say(`The demo does not call. The number is ${V.phone}.`); $('#call').textContent = 'Demo: no call placed' }; $('#ig').href = V.instagram;
const notice = $('#notice');
if (V.notice) { notice.textContent = V.notice; notice.hidden = false }
else if (V.demo) { notice.innerHTML = `<p>Demo storefront. The live store is <a href="${esc(V.store)}">thevalorapparel.com</a>.</p>`; notice.hidden = false }
$('#previewline').hidden = !V.preview;

/* ---------- bag ---------- */
let bag = store.get('valor-bag', []).filter(i => P[i.p] && P[i.p].colors.some(c => c.id === i.c));
const count = () => bag.reduce((n, i) => n + i.q, 0);
function totals() {
  const sub = bag.reduce((n, i) => n + i.q * priceOf(P[i.p], i.s), 0);
  const off = bag.filter(i => i.p === 'hoodie').reduce((n, i) => n + i.q, 0) >= 2 ? V.twoHoodies.off : 0;
  return { sub, off, total: sub - off };
}
const label = i => { const p = P[i.p], c = p.colors.find(c => c.id === i.c); return [c.name, i.s && (p.sizeWord ? 'for ' + i.s : 'size ' + i.s), i.w && `“${i.w}”`].filter(Boolean).join(', ') };
function saveBag() { store.set('valor-bag', bag); $('#bagn').textContent = count(); $('#bagbtn').setAttribute('aria-label', `Bag, ${count()} ${count() === 1 ? 'item' : 'items'}`); drawBag() }
/* w: the buyer's own words, for pieces that take them */
function add(p, c, s, w = '') { const hit = bag.find(i => i.p === p && i.c === c && i.s === s && (i.w || '') === w); hit ? hit.q++ : bag.push({ p, c, s, q: 1, ...(w ? { w } : {}) }); saveBag() }
function drawBag() {
  const box = $('#baglist');
  if (!bag.length) { box.innerHTML = '<p>Nothing in here yet. Pick a color and a size on any panel to add it.</p><div class="bagend"><a class="btn" href="#built" data-shop>Shop the drop</a></div>'; return }
  const t = totals();
  box.innerHTML = bag.map((i, k) => { const p = P[i.p], c = p.colors.find(c => c.id === i.c);
    return `<div class="line-i"><img src="img/${esc(c.photos[0])}.webp" alt=""><div><b>${esc(p.name)}</b>${esc(label(i))}<br>
    <span class="qty"><button type="button" data-k="${k}" data-d="-1" aria-label="One less ${esc(p.name)}">−</button><span>${i.q}</span><button type="button" data-k="${k}" data-d="1" aria-label="One more ${esc(p.name)}">+</button></span></div><b>${money(i.q * priceOf(p, i.s))}</b></div>` }).join('') +
  `<div class="sum">${t.off ? `<div><span>Two hoodies, code ${esc(V.twoHoodies.code)}</span><span>−${money(t.off)}</span></div>` : ''}<div class="t"><span>Total</span><span>${money(t.total)}</span></div><p class="fine">Shipping and tax are not included yet.</p></div>
  <div class="bagend">${V.demo ? '<a class="btn" href="#checkout">Check out</a>' : ''}<button type="button" class="btn${V.demo ? ' line' : ''}" id="order">Text this order</button><p class="fine">The text opens with your order filled in. Nothing is sent until you press send.</p>
  ${V.demo ? '</div>' : `<p class="fine">Or buy it on the store: ${[...new Set(bag.map(i => i.p))].map(id => `<a href="${esc(V.store + P[id].link)}" target="_blank" rel="noopener">${esc(P[id].name)}</a>`).join(', ')}</p></div>`}`;
}
$('#baglist').addEventListener('click', e => {
  const b = e.target.closest('[data-d]');
  if (b) { const k = +b.dataset.k, d = b.dataset.d; bag[k].q += +d; if (bag[k].q < 1) bag.splice(k, 1); saveBag(); ($(`[data-k="${k}"][data-d="${d}"]`) || $('#bagx')).focus() }
  if (e.target.closest('a[href="#checkout"]')) bagSheet.close();
  if (e.target.closest('[data-shop]')) bagSheet.close();
  if (e.target.id === 'order') { const t = totals(); text(`Hi Valor, I'd like to order:\n${bag.map(i => `${i.q} x ${P[i.p].name}, ${label(i)}, ${money(i.q * priceOf(P[i.p], i.s))}`).join('\n')}\n${t.off ? `Code ${V.twoHoodies.code}: -${money(t.off)}\n` : ''}Total before shipping and tax: ${money(t.total)}`) }
});
const dlg = $('#bag');
const bagSheet = Fluid.sheet(dlg);
$('#bagbtn').onclick = () => { drawBag(); bagSheet.open() }; $('#bagx').onclick = () => bagSheet.close();

/* ---------- the buying form, used on the pad and in both shop sections ---------- */
let uid = 0;
/* what buyers say about the fit, right where the size is picked */
function fitLine(id) { const L = (window.Demo?.reviews() || []).filter(r => r.p === id && r.size); if (L.length < 3) return ''; const k = L.filter(r => !r.fit).length; return `<span>${k} of ${L.length} ${V.demo ? 'sample ' : ''}buyers say true to size</span>` }
function buyForm(host, id, color, opt = {}) {
  let p = P[id], n = 'f' + uid++, size = '', beanie = false, own = opt.words || '';
  color = color || p.colors[0].id;
  const draw = () => {
    const real = beanie ? P.set : p, closed = real.drop && !V.dropOpen;
    host.innerHTML = `<form class="form" novalidate><p>${esc(real.about)}</p>
    ${p.colors.length > 1 ? `<fieldset><legend>${esc(p.pick || 'Color')}</legend><div class="opts">${p.colors.map(c => `<label class="sw"><input type="radio" name="${n}c" value="${c.id}" ${c.id === color ? 'checked' : ''}><i style="--c:${c.hex}"></i>${esc(c.name)}</label>`).join('')}</div></fieldset>` : ''}
    ${real.words ? `<label class="own"><span>${esc(real.words.label)}</span><input type="text" name="${n}w" maxlength="${real.words.max}" value="${esc(own)}" placeholder="A name or a number" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>` : ''}
    ${real.sizes.length ? `<fieldset data-sizeset><legend>${esc(real.sizeWord || 'Size')}</legend><div class="opts">${real.sizes.map(s => `<label><input type="radio" name="${n}s" value="${s}" ${s === size ? 'checked' : ''} ${real.soldOut.includes(s) ? 'disabled' : ''}>${s}</label>`).join('')}</div><p class="err sizeerr" role="alert"></p>${real.guide === false ? '' : `<div class="fitrow"><button class="link" type="button" data-fit>Find my size</button>${fitLine(real.id)}</div>`}</fieldset>` : ''}
    ${opt.beanie && P.set ? `<fieldset><legend>Add the beanie</legend><div class="opts"><label><input type="radio" name="${n}b" value="" ${beanie ? '' : 'checked'}>Hoodie only</label><label><input type="radio" name="${n}b" value="1" ${beanie ? 'checked' : ''}>With beanie</label></div><p class="fine" data-delta></p></fieldset>` : ''}
    <p class="price">${money(priceOf(real, size))}</p>
    ${real.drop ? `<p class="preline">${closed ? 'This preorder is closed.' : real.concept ? 'New design. Preorder, made to order.' : 'Preorder, made to order.'}</p>` : ''}
    <p class="err" role="alert"></p><button class="btn" type="submit">${closed ? 'Text me when it opens' : 'Add to bag'}</button><p class="added" role="status" hidden></p></form>`;
    const dl = $('[data-delta]', host); if (dl) { const d = priceOf(P.set, size) - priceOf(p, size); dl.textContent = `The set is ${money(d)} more than the hoodie alone. The beanie is ${money(P.beanie.price)} by itself.` }
  };
  host.addEventListener('input', e => { if (e.target.name !== n + 'w') return; own = e.target.value.trim(); opt.onChange?.({ color, beanie, words: own, size, changed: 'w' }) });
  host.addEventListener('change', e => {
    const k = e.target.name.slice(-1), v = e.target.value; if (k === 'w') return;
    $('.sizeerr', host)?.replaceChildren(); $('[data-sizeset]', host)?.removeAttribute('aria-invalid');
    if (k === 'c') color = v; if (k === 's') size = v; if (k === 'b') beanie = !!v;
    if (beanie && P.set.soldOut.includes(size) || !beanie && p.soldOut.includes(size)) size = '';
    draw(); $(`[name="${e.target.name}"]:checked`, host)?.focus(); opt.onChange?.({ color, beanie, words: own, size, changed: k });
  });
  host.addEventListener('submit', e => {
    e.preventDefault(); const real = beanie ? P.set : p, c = p.colors.find(c => c.id === color);
    if (real.drop && !V.dropOpen) return text(`Hi Valor, please text me when the ${real.name} in ${c.name} opens again.`);
    if (real.sizes.length && !size) { const msg = real.sizeWord ? `Pick your ${real.sizeWord.toLowerCase()} first.` : 'Pick a size first.'; $('.err', host).textContent = msg; const se = $('.sizeerr', host); if (se) se.textContent = msg; $('[data-sizeset]', host)?.setAttribute('aria-invalid', 'true'); $(`[name="${n}s"]:not(:disabled)`, host)?.focus(); return }
    add(real.id, color, size, real.words ? own : ''); $('.err', host).textContent = '';
    const a = $('.added', host); a.hidden = false; a.innerHTML = `Added. ${count()} in your bag.${V.demo ? ' <a href="#checkout">Check out</a>' : ''}`;
  });
  draw();
}

/* ---------- the pad ---------- */
const pad = $('#pad'), size = () => +pad.dataset.n;
let filter = 'all', openId = null, playing = !calm.matches, orders = store.get('valor-pad', {});
pad.dataset.n = store.get('valor-n', 4);
const known = id => { const [a, b] = id.split(':'); return a === 'film' ? !!F[b] && !F[b].hidden : !!P[a] && !P[a].hidden && P[a].colors.some(c => c.id === b) };
const base = f => V.pads[f].filter(known);
function order() { const b = base(filter), o = orders[filter]; return o && o.length === b.length && o.every(x => b.includes(x)) ? o : b }
function item(id) {
  const [a, b] = id.split(':');
  if (a === 'film') { const f = F[b]; return { id, film: f, title: f.title, file: f.file, tall: f.shape === 'tall', ground: f.ground, sample: f.sample } }
  const p = P[a], c = p.colors.find(c => c.id === b);
  return { id, p, c, title: p.name, short: p.short, price: p.big ? `From ${money(p.price)}` : money(p.price), file: c.film, photo: c.photos[0], tall: a === 'vtech' || !!p.tall, ground: p.ground || (a === 'vtech' ? '#dcdfe6' : a === 'beanie' ? '#141a27' : a === 'set' ? '#f4f0ef' : '#e8eaec') };
}
const GRIP = '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 1.5v15M1.5 9h15M6.8 3.7 9 1.5l2.2 2.2M6.8 14.3 9 16.5l2.2-2.2M3.7 6.8 1.5 9l2.2 2.2M14.3 6.8 16.5 9l-2.2 2.2"/></svg>';
const view = (file, photo, alt) => file ? `<video class="view" src="film/${esc(file)}.mp4" poster="film/${esc(file)}.webp" muted loop playsinline preload="metadata" aria-label="${esc(alt)}"></video>` : `<img class="view" src="img/${esc(photo)}.webp" alt="${esc(alt)}" onload="this.classList.add('ok')">`;
const els = new Map(), a = id => id.split(':')[0];
const pair = c => c.photos.length > 1 ? `<div class="pair">${c.photos.slice(0, 2).map(f => `<img src="img/${esc(f)}.webp" alt="">`).join('')}</div>` : '';
function make(id) {
  const it = item(id), el = document.createElement('article'); el.className = 'panel' + (it.tall || a(id) === 'beanie' ? '' : ' sq'); el.dataset.id = id;
  el.style.cssText = `--ground:${it.ground || '#0c1528'}`;
  const nm = it.title + (it.c && it.p.colors.length > 1 ? ', ' + it.c.name : '');
  el.innerHTML = `<div class="frame">${view(it.file, it.photo, nm)}${it.sample ? '<span class="tag">AI sample</span>' : ''}</div><button class="open" type="button" aria-label="Open ${esc(nm)}"></button><span class="cap"><span>${esc(it.short || it.title)}</span>${it.price ? `<span>${it.price}</span>` : ''}</span><button class="grip" type="button" aria-label="Move ${esc(nm)}. Use the arrow keys.">${GRIP}</button>`;
  $('.open', el).onclick = () => setOpen(id);
  const g = $('.grip', el); g.onkeydown = e => { const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!d) return; e.preventDefault(); const o = order(), i = o.indexOf(id), j = i + d; if (j >= 0 && j < size()) { swap(id, o[j]); g.focus() } };
  carryPanel(g, el, id, { slop: 0 }); carryPanel(el, el, id, { ignore: '.grip,.info', when: e => e.pointerType === 'mouse' });
  els.set(id, el); return el;
}
function layout() {
  const o = order(), show = o.slice(0, size());
  if (openId && !show.includes(openId)) openId = null;
  $$('.panel', pad).forEach(e => { if (!show.includes(e.dataset.id)) e.remove() });
  let rest = show.filter(x => x !== openId); const t = rest.findIndex(x => item(x).tall); if (openId && t > 0) rest.unshift(...rest.splice(t, 1));
  show.forEach((id, i) => {
    const el = els.get(id) || make(id); if (pad.children[i] !== el) pad.insertBefore(el, pad.children[i] || null);
    el.dataset.slot = i + 1; el.dataset.rest = rest.indexOf(id) + 1; el.classList.toggle('is-open', id === openId);
    const inf = $('.info', el); if (id === openId && !inf) { el.append(info(id)); if (el.classList.contains('sq') && item(id).c) $('.frame', el).insertAdjacentHTML('beforeend', pair(item(id).c)) } if (id !== openId && inf) { inf.remove(); $('.pair', el)?.remove(); reset(id, el) }
  });
  pad.classList.toggle('has-open', !!openId); if (openId) { const e = els.get(openId), f = $('.frame', e), n = $('.info', e); e.classList.remove('moving'); e.style.width = ''; e.style.setProperty('--fw', f.offsetWidth + 'px'); e.style.setProperty('--iw', n.offsetWidth + 'px') } $('#reset').hidden = o.join() === base(filter).join(); run();
}
function reset(id, el) { const it = item(id); if (it.c && el.dataset.c && el.dataset.c !== it.c.id) setMedia(el, it.c); }
function setMedia(el, c) { el.dataset.c = c.id; $('.view', el).outerHTML = view(c.film, c.photos[0], c.name); if ($('.pair', el)) $('.pair', el).outerHTML = pair(c) }
function info(id) {
  const it = item(id), d = document.createElement('div'); d.className = 'info';
  d.innerHTML = `<button class="plain" type="button" data-x>Close</button><h2>${esc(it.title)}</h2>`; $('[data-x]', d).onclick = () => setOpen(null);
  if (it.p) { const h = document.createElement('div'); d.append(h); buyForm(h, it.p.id, it.c.id, { onChange: s => { if (s.changed === 'c') { setMedia(els.get(id), it.p.colors.find(c => c.id === s.color)); run() } } }) }
  else {
    d.insertAdjacentHTML('beforeend', `<p>${esc(it.film.note || '')}</p>${it.sample ? '<p>This is an AI sample that shows a style. It is not client work.</p>' : ''}<div class="reach"><a class="btn" href="#media">Ask about a film</a><button class="btn line" type="button" data-fs>Full screen</button></div>`);
    $('.btn', d).onclick = () => { const r = $(`#looks [value="${it.film.id}"]`); if (r) { r.checked = true; bubble() } };
    $('[data-fs]', d).onclick = () => { const v = $('video', els.get(id)); (v.requestFullscreen || v.webkitEnterFullscreen)?.call(v) };
  }
  return d;
}
/* every pad change springs from where things are right now, so it can be redirected at any moment */
function shift(fn) { Fluid.flip(() => $$('.panel', pad), fn); return Promise.resolve() }
function setOpen(id) {
  const was = openId; openId = id;
  shift(layout).then(() => { if (id) { $('[data-x]', els.get(id))?.focus({ preventScroll: true }); if (innerWidth <= 900) els.get(id).scrollIntoView({ block: 'start' }) } else els.get(was) && $('.open', els.get(was)).focus({ preventScroll: true }) });
}
function swap(a, b) { const o = [...order()], i = o.indexOf(a), j = o.indexOf(b); [o[i], o[j]] = [o[j], o[i]]; orders[filter] = o; store.set('valor-pad', orders); say(`${item(a).title} moved to place ${j + 1}.`); return shift(layout) }
/* pick a panel up and the others make room while you carry it */
function carryPanel(handle, el, id, o) {
  let slots = null, at = -1;
  Fluid.drag(handle, { ...o, when: e => !openId && (o.when?.(e) ?? true),
    start: m => { slots = [...pad.children].map(p => { const s = p.style, k = [s.translate, s.width, s.height]; s.translate = s.width = s.height = ''; const r = p.getBoundingClientRect(); [s.translate, s.width, s.height] = k; return r }); at = order().indexOf(id); Fluid.carry.lift(el, m.x, m.y) },
    move: m => { Fluid.carry.move(el, m.x, m.y); const j = slots.findIndex(r => m.x > r.left && m.x < r.right && m.y > r.top && m.y < r.bottom); if (j >= 0 && j !== at) { swap(id, order()[j]); at = j } },
    end: m => Fluid.carry.drop(el, m.vx, m.vy) });
}
/* only what is on screen plays */
const seen = new WeakSet(), io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); run() }, { rootMargin: '80px' });
io.observe(pad); io.observe($('#looks'));
function run() { [pad, $('#looks')].forEach(h => $$('video', h).forEach(v => { if (playing && seen.has(h)) v.paused && v.play().catch(() => {}); else v.pause() })); $('#playall').textContent = playing ? 'Pause all' : 'Play all' }
document.addEventListener('visibilitychange', () => document.hidden ? $$('video').forEach(v => v.pause()) : run());
$('#playall').onclick = () => { playing = !playing; run() };
const press = (box, b) => $$('button', box).forEach(x => x.setAttribute('aria-pressed', x === b));
function setFilter(f) { filter = f; openId = null; press($('#filter'), $(`#filter [data-f="${f}"]`)); return shift(layout) }
$('#filter').onclick = e => { const b = e.target.closest('button'); if (b) setFilter(b.dataset.f) };
$('#count').onclick = e => { const b = e.target.closest('button'); if (!b) return; press($('#count'), b); store.set('valor-n', +b.dataset.n); shift(() => { pad.dataset.n = b.dataset.n; layout() }) };
$('#reset').onclick = () => { delete orders[filter]; store.set('valor-pad', orders); shift(layout); $('#playall').focus() };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && openId && !dlg.open) setOpen(null) });
press($('#count'), $(`#count [data-n="${pad.dataset.n}"]`)); layout(); Fluid.seg($('#filter')); Fluid.seg($('#count'));

/* ---------- Built Different ---------- */
let bs = { color: 'navy', beanie: false }, side = 0;
function shots() {
  const p = bs.beanie ? P.set : P.hoodie, c = p.colors.find(c => c.id === bs.color); side = Math.min(side, c.photos.length - 1);
  shot.set(c.photos.map((f, i) => ({ src: `img/${esc(f)}.webp`, cls: bs.beanie ? 'full' : '', alt: esc(`${p.name} in ${c.name}` + (bs.beanie ? '' : i ? ', back' : ', front')) })), side);
  $('#views').innerHTML = ['Front', 'Back'].map((t, i) => `<button type="button" aria-pressed="${!bs.beanie && i === side}">${t}</button>`).join(''); $('#views').hidden = bs.beanie;
}
const face = i => { side = i; $$('#views button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)) }, shot = Fluid.wipe($('#shot'), { onSettle: face });
$('#views').onclick = e => { const i = $$('#views button').indexOf(e.target.closest('button')); if (i >= 0) shot.go(i) };
if (P.hoodie) { buyForm($('#builder'), 'hoodie', 'navy', { beanie: true, onChange: s => { bs = s; shots() } }); shots() }
const vt = id => { const c = P.vtech.colors.find(c => c.id === id); [$('.v1'), $('.v2')].forEach((im, i) => { im.src = `img/${c.photos[i]}.webp`; im.alt = `V-Tech hoodie and joggers in ${c.name}` }) };
if (P.vtech) { buyForm($('#vform'), 'vtech', 'black', { onChange: s => vt(s.color) }); vt('black') }

/* ---------- media brief ---------- */
const looks = V.films.filter(f => f.shape === 'tall' && !f.hidden).slice(0, 4), brief = $('#brief');
$('#looknote').hidden = !looks.some(f => f.sample); $('.looks').hidden = !looks.length;
$('#looks').innerHTML = looks.map((f, i) => `<label><input type="radio" name="look" value="${esc(f.id)}" ${i ? '' : 'checked'}><video src="film/${esc(f.file)}.mp4" poster="film/${esc(f.file)}.webp" muted loop playsinline preload="none" tabindex="-1"></video>${f.sample ? '<b class="tag">AI sample</b>' : ''}<span>${esc(f.title)}</span></label>`).join('');
function message() {
  const d = Object.fromEntries(new FormData(brief)), when = d.date && new Date(d.date + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  return [`Hi Valor Media Group${d.name.trim() ? `, this is ${d.name.trim()}` : ''}.`, `I'm looking for a film for ${d.kind[0].toLowerCase() + d.kind.slice(1)}${d.place.trim() ? ` in ${d.place.trim()}` : ''}${when ? ` on ${when}` : ''}.`, F[d.look] && `Closest look: ${F[d.look].title}.`, d.more.trim()].filter(Boolean).join('\n');
}
function bubble() { $('#bubble').textContent = message() }
brief.addEventListener('input', () => { bubble(); if (brief.elements.name.value.trim()) { $('#nameerr').textContent = ''; brief.elements.name.classList.remove('bad') } });
brief.addEventListener('submit', e => { e.preventDefault(); const n = brief.elements.name; if (!n.value.trim()) { $('#nameerr').textContent = 'Add your name so they know who is texting.'; n.classList.add('bad'); n.focus(); return } text(message()) });
bubble(); run();

$('#news').addEventListener('submit', e => { e.preventDefault(); const m = $('#mail'), digits = m.value.replace(/\D/g, ''), ok = digits.length === 10 || (digits.length === 11 && digits.startsWith('1')); $('#mailerr').textContent = ok ? '' : 'Enter a 10-digit mobile number, like 314 555 0142.'; m.classList.toggle('bad', !ok); if (!ok) return m.focus(); text(`Hi Valor, please text ${digits.length === 11 ? digits.slice(1) : digits} for 10% off my first purchase.`) });
saveBag();

/* what rooms.js needs from the store */
window.Shop = { V, P, F, add, totals, label, priceOf, money, text, esc, buyForm, bag: () => bag, saveBag, clear() { bag = []; saveBag() } };
})();
