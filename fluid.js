/* Fluid: the motion layer every room uses.
   Things answer on touch-down, follow the finger 1:1, and are always catchable mid-motion.
   Springs take a "response" (seconds to settle, roughly) and "damping" (1 = no bounce). */
window.Fluid = (() => {
  const calmQ = matchMedia('(prefers-reduced-motion:reduce)');
  const calm = () => calmQ.matches;

  /* ---------- one clock for every spring ---------- */
  const live = new Set(); let raf = 0, last = 0;
  function tick(t) {
    const dt = Math.min(.05, (t - last) / 1000 || 1 / 60); last = t;
    for (const s of [...live]) s.step(dt);
    raf = live.size ? requestAnimationFrame(tick) : 0;
  }
  function wake(s) { live.add(s); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) } }

  class Spring {
    constructor(value, onUpdate, o = {}) { this.x = value; this.v = 0; this.target = value; this.on = onUpdate; this.response = o.response ?? .38; this.damping = o.damping ?? 1; this.eps = o.eps ?? .1 }
    /* Aim somewhere new. Position and speed carry over, so nothing ever jumps. */
    to(target, o = {}) {
      this.target = target; if (o.velocity != null) this.v = o.velocity;
      if (o.response) this.response = o.response; if (o.damping) this.damping = o.damping;
      this.done?.(false);
      const p = new Promise(r => { this.done = r });
      if (calm() || o.instant) { this.x = target; this.v = 0; live.delete(this); this.on(this.x, 0); this.finish() } else wake(this);
      return p;
    }
    /* Follow a finger: no easing, no lag. */
    set(x, v = 0) { live.delete(this); this.x = this.target = x; this.v = v; this.on(x, v) }
    /* Catch it where it is. */
    grab() { live.delete(this); this.target = this.x; this.v = 0; return this.x }
    finish() { const d = this.done; this.done = null; d?.(true) }
    step(dt) {
      const w = 2 * Math.PI / this.response, k = w * w, c = 2 * this.damping * w, n = Math.max(1, Math.ceil(dt / .004)), h = dt / n;
      for (let i = 0; i < n; i++) { this.v += (-k * (this.x - this.target) - c * this.v) * h; this.x += this.v * h }
      if (Math.abs(this.x - this.target) < this.eps && Math.abs(this.v) < this.eps * 12) { this.x = this.target; this.v = 0; live.delete(this); this.on(this.x, 0); this.finish() }
      else this.on(this.x, this.v);
    }
  }

  /* where a flick would coast to, and how a limit gives */
  const project = (v, rate = .998) => (v / 1000) * rate / (1 - rate);
  const rubber = (over, size, c = .55) => Math.sign(over) * (1 - 1 / (Math.abs(over) * c / size + 1)) * size;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const soft = (x, a, b, size) => x < a ? a + rubber(x - a, size) : x > b ? b + rubber(x - b, size) : x;

  /* speed over the last tenth of a second, in px per second */
  class Tracker {
    constructor() { this.p = [] }
    add(e) { this.p.push([e.timeStamp, e.clientX, e.clientY]); while (this.p.length > 2 && e.timeStamp - this.p[0][0] > 100) this.p.shift() }
    get(now) { const a = this.p[0], b = this.p.at(-1); if (!a || b[0] - a[0] < 8 || now - b[0] > 80) return [0, 0]; const t = (b[0] - a[0]) / 1000; return [(b[1] - a[1]) / t, (b[2] - a[2]) / t] }
  }

  /* ---------- drag ----------
     axis: 'x' | 'y' | null. Touch must travel 8px along the axis before it counts, so the page still scrolls. */
  function drag(el, o) {
    el.addEventListener('pointerdown', e => {
      if (e.button || o.when?.(e) === false || (o.ignore && e.target.closest(o.ignore))) return;
      const tr = new Tracker(), x0 = e.clientX, y0 = e.clientY; let on = false, ox = 0, oy = 0; tr.add(e);
      const slop = o.slop ?? (e.pointerType === 'mouse' ? 4 : 8);
      const begin = ev => { on = true; ox = ev.clientX - x0; oy = ev.clientY - y0; try { el.setPointerCapture(e.pointerId) } catch {} o.start?.({ x: x0, y: y0, e: ev }) };
      if (!slop) begin(e);
      const move = ev => {
        if (ev.pointerId !== e.pointerId) return; tr.add(ev); const dx = ev.clientX - x0, dy = ev.clientY - y0;
        if (!on) {
          const along = o.axis === 'x' ? Math.abs(dx) : o.axis === 'y' ? Math.abs(dy) : Math.hypot(dx, dy), cross = o.axis === 'x' ? Math.abs(dy) : o.axis === 'y' ? Math.abs(dx) : 0;
          if (cross > slop && cross > along) return stop(); if (along < slop) return; begin(ev);
        }
        ev.preventDefault(); o.move?.({ dx: dx - ox, dy: dy - oy, x: ev.clientX, y: ev.clientY, e: ev });
      };
      const up = ev => { if (ev.pointerId !== e.pointerId) return; stop(); if (!on) return;
        const [vx, vy] = tr.get(ev.timeStamp), ok = ev.type === 'pointerup';
        const eat = c => { c.stopPropagation(); c.preventDefault() }; addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 60);
        o.end?.({ dx: ev.clientX - x0 - ox, dy: ev.clientY - y0 - oy, vx: ok ? vx : 0, vy: ok ? vy : 0, x: ev.clientX, y: ev.clientY, cancelled: !ok }) };
      const stop = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up) };
      addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
  }

  /* ---------- press: buttons give the instant they are touched ---------- */
  const PRESS = '.btn,.press,.seg button,.opts label,.qty button,.bagbtn'; const sp = new WeakMap();
  const pressSpring = el => { let s = sp.get(el); if (!s) sp.set(el, s = new Spring(1, x => { el.style.scale = x === 1 ? '' : x.toFixed(4) }, { response: .28, damping: .8, eps: .0005 })); return s };
  addEventListener('pointerdown', e => {
    const el = e.target.closest?.(PRESS); if (!el || e.button || el.matches(':disabled') || calm()) return;
    const s = pressSpring(el); s.to(.96, { response: .14, damping: 1 });
    const off = () => { s.to(1, { response: .32, damping: .72 }); removeEventListener('pointerup', off); removeEventListener('pointercancel', off) };
    addEventListener('pointerup', off); addEventListener('pointercancel', off);
  }, true);

  /* ---------- flip: a layout change you can interrupt ----------
     Each box starts from where it is on screen right now, keeping its speed. */
  const boxes = new WeakMap();
  function boxOf(el) {
    let b = boxes.get(el); if (b) return b;
    b = { held: null, paint() { const s = el.style, g = b.held; if (g) { b.x.x = g.px - g.fx * b.w.x - g.left; b.y.x = g.py - g.fy * b.h.x - g.top } if (b.still()) { s.translate = ''; s.width = s.height = ''; el.classList.remove('moving') } else { s.translate = `${b.x.x}px ${b.y.x}px`; if (b.size) { s.width = b.w.x + 'px'; s.height = b.h.x + 'px' } } },
      still: () => !b.held && ['x', 'y'].every(k => b[k].x === 0 && !b[k].target) && (!b.size || (b.w.x === b.w.target && b.h.x === b.h.target)) };
    for (const k of ['x', 'y', 'w', 'h']) b[k] = new Spring(0, () => b.paint(), { eps: .3 });
    boxes.set(el, b); return b;
  }
  function flip(list, change, o = {}) {
    const from = new Map(list().map(el => [el, el.getBoundingClientRect()]));
    change();
    const els = list(); if (calm()) return Promise.resolve();
    els.forEach(el => { const s = el.style; s.translate = s.width = s.height = '' });
    const to = new Map(els.map(el => [el, el.getBoundingClientRect()])), all = [];
    els.forEach(el => {
      const a = from.get(el), z = to.get(el), b = boxOf(el);
      if (!a) { el.animate([{ opacity: 0, scale: .96 }, { opacity: 1, scale: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); return }
      if (b.held) { b.held.left = z.left; b.held.top = z.top; b.size = true; el.classList.add('moving'); b.w.x = a.width; b.h.x = a.height; b.paint(); b.w.to(z.width, { response: .3 }); b.h.to(z.height, { response: .3 }); return }
      const dx = a.left - z.left, dy = a.top - z.top; if (Math.abs(dx) + Math.abs(dy) + Math.abs(a.width - z.width) + Math.abs(a.height - z.height) < 1) return;
      b.size = Math.abs(a.width - z.width) + Math.abs(a.height - z.height) > 1; el.classList.add('moving');
      const p = { response: o.response ?? .42, damping: o.damping ?? 1 };
      b.x.x = dx; b.y.x = dy; b.w.x = a.width; b.h.x = a.height; b.w.target = z.width; b.h.target = z.height; b.x.target = b.y.target = 0; b.paint();
      all.push(b.x.to(0, p), b.y.to(0, p)); if (b.size) all.push(b.w.to(z.width, p), b.h.to(z.height, p));
    });
    return Promise.all(all);
  }

  /* pick a box up at the point that was touched, carry it, throw it back */
  const carry = {
    lift(el, x, y) { const b = boxOf(el), live = el.getBoundingClientRect(), s = el.style; ['x', 'y', 'w', 'h'].forEach(k => b[k].grab()); s.translate = s.width = s.height = ''; const r = el.getBoundingClientRect();
      b.size = true; b.w.x = live.width; b.h.x = live.height; b.w.target = r.width; b.h.target = r.height; b.held = { fx: (x - live.left) / live.width, fy: (y - live.top) / live.height, px: x, py: y, left: r.left, top: r.top }; el.classList.add('moving', 'held'); b.paint(); b.w.to(r.width); b.h.to(r.height) },
    move(el, x, y) { const b = boxOf(el); if (b.held) { b.held.px = x; b.held.py = y; b.paint() } },
    drop(el, vx, vy) { const b = boxOf(el); if (!b.held) return; b.paint(); b.held = null; el.classList.remove('held'); const p = v => ({ velocity: v, response: .42, damping: Math.hypot(vx, vy) > 500 ? .78 : .95 }); return Promise.all([b.x.to(0, p(vx)), b.y.to(0, p(vy))]) } };

  /* ---------- sheet: slides in from its edge, drag to dismiss, catch it any time ---------- */
  function sheet(dlg, o = {}) {
    const low = () => innerWidth <= 700, size = () => low() ? dlg.offsetHeight : dlg.offsetWidth;
    const s = new Spring(0, x => { const p = clamp(1 - x / (size() || 1), 0, 1); dlg.style.translate = low() ? `0 ${x}px` : `${x}px 0`; dlg.style.setProperty('--shade', p.toFixed(3)) }, { response: .4 });
    let closing = false;
    const open = () => { closing = false; if (!dlg.open) { dlg.showModal(); if (calm()) return s.set(0); s.set(size()) } return s.to(0, { response: .42, damping: 1 }) };
    const close = (velocity) => { if (!dlg.open || closing) return; closing = true; return s.to(size() + 8, { response: .34, damping: 1, velocity: velocity ?? s.v }).then(ok => { if (ok && closing) { closing = false; dlg.close(); o.closed?.() } }) };
    dlg.addEventListener('cancel', e => { e.preventDefault(); close() });
    dlg.addEventListener('click', e => { if (e.target === dlg) { const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom) close() } });
    let x0 = 0;
    const g = axis => ({ axis, ignore: 'input,select,textarea,[data-nodrag]', start() { if ((axis === 'y') !== low()) return x0 = null; if (axis === 'y' && dlg.scrollTop > 0) return x0 = null; closing = false; x0 = s.grab() },
      move(m) { if (x0 == null) return; s.set(soft(x0 + (axis === 'x' ? m.dx : m.dy), 0, 1e5, 300)) },
      end(m) { if (x0 == null) return; const v = axis === 'x' ? m.vx : m.vy; s.x + project(v) > size() / 2 ? close(Math.max(v, 0)) : s.to(0, { velocity: v, response: .4, damping: Math.abs(v) > 600 ? .82 : 1 }) } });
    drag(dlg, g('x')); drag(dlg, g('y'));
    return { open, close };
  }

  /* ---------- seg: the highlight slides under the finger ---------- */
  function seg(box, o = {}) {
    const bs = () => [...box.querySelectorAll('button')], on = () => bs().find(b => b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-selected') === 'true');
    const t = document.createElement('i'); t.className = 'thumb'; t.setAttribute('aria-hidden', 'true'); box.prepend(t); box.classList.add('fluid');
    const x = new Spring(0, v => { t.style.translate = `${v}px 0` }, { response: .32, damping: .86 }), w = new Spring(0, v => { t.style.width = Math.max(0, v) + 'px' }, { response: .32 });
    const go = instant => { const b = on(); t.hidden = !b; if (!b) return; x.to(b.offsetLeft, { instant }); w.to(Math.ceil(b.getBoundingClientRect().width / (box.getBoundingClientRect().width / box.offsetWidth || 1)), { instant }) };
    new MutationObserver(() => go()).observe(box, { subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-selected'] });
    new ResizeObserver(() => go(true)).observe(box); go(true);
    return { go };
  }

  /* ---------- wipe: pictures stacked in one frame, with a line you pull across ----------
     The line stays under the finger. Let go and it finishes the way it was heading. */
  function wipe(host, o = {}) {
    host.classList.add('wipe'); host.innerHTML = '<div class="wp"></div><span class="wl" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 7-5 5 5 5M16 7l5 5-5 5"/></svg></span>';
    const box = host.firstChild, line = host.lastChild; let list = [], at = 0, x0, w0, peeked = false; const W = () => host.clientWidth || 1, last = () => list.length - 1;
    const s = new Spring(0, p => { const ims = box.children; for (let i = 0; i < ims.length; i++) { const f = clamp(p - i + 1, 0, 1); ims[i].style.clipPath = i && f < 1 ? `inset(0 0 0 ${(1 - f) * 100}%)` : ''; ims[i].style.visibility = f ? '' : 'hidden' }
      const f = p - Math.floor(p), end = p >= last() - .0005; line.style.translate = `${(end && f < .001 ? 0 : 1 - f) * W()}px 0`; line.classList.toggle('left', end && f < .001); line.hidden = last() < 1; o.onMove?.(p) }, { response: .45, eps: .0008 });
    const settle = (n, v) => { n = clamp(n, 0, last()); const was = at; at = n; const p = s.to(n, { velocity: v || 0, damping: 1 }); if (n !== was) o.onSettle?.(n); return p };
    drag(host, { axis: 'x', ignore: 'button', when: () => last() > 0, start() { peeked = true; x0 = s.grab(); w0 = W(); host.classList.add('held') }, move(m) { s.set(soft(x0 - m.dx / w0, 0, last(), .25)) }, end(m) { host.classList.remove('held'); const to = s.x + project(-m.vx) / w0, home = Math.round(x0); settle(Math.abs(to - x0) < .28 ? home : clamp(Math.round(x0 + Math.sign(to - x0) * Math.max(.51, Math.abs(to - x0))), home - 1, home + 1), -m.vx / w0) } });
    /* the first time it is on screen the line gives a small tug, so the hand knows what to do */
    new IntersectionObserver((e, io) => { if (!e[0].isIntersecting) return; io.disconnect(); setTimeout(() => { if (peeked || calm() || last() < 1 || at) return; peeked = true; s.to(.16, { response: .5 }).then(ok => ok && s.to(0, { response: .6, damping: .8 })) }, 500) }, { threshold: .6 }).observe(host);
    new ResizeObserver(() => s.on(s.x)).observe(host);
    return { set(srcs, n = 0) { list = srcs; at = clamp(n, 0, last()); box.innerHTML = srcs.map(i => `<img src="${i.src}" alt="${i.alt || ''}" class="${i.cls || ''}" draggable="false">`).join(''); s.to(at, { instant: true }) }, go: n => { peeked = true; return settle(n) }, get at() { return at } };
  }

  return { Spring, Tracker, drag, flip, carry, boxOf, sheet, seg, wipe, project, rubber, soft, clamp, calm };
})();
