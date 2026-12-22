/* Pad: a game controller works everywhere on the site. Plug one in, or pair it, and press any button.
   D-pad and left stick move the light. The bottom button opens, the right button goes back. Triggers' neighbors flip shelves.
   In the walking rooms the left stick walks and the right stick looks: they listen for the "valor-pad" event. */
window.Pad = (() => {
  const DEAD = .28, was = []; let raf = 0, held = {}, told = false;
  const key = (k, type = 'keydown', repeat = false) => (document.querySelector('dialog[open]') || (document.activeElement !== document.body && document.activeElement) || document.body).dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true, repeat }));
  const seen = e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[inert],[hidden]') };
  const can = () => [...(document.querySelector('dialog[open]') || document).querySelectorAll('a[href],button:not(:disabled),input:not([type=hidden]),select,textarea,summary,[tabindex="0"]')].filter(seen);
  /* the nearest thing in the direction that was pressed */
  function move(dir) {
    const from = document.activeElement !== document.body && document.activeElement, all = can().filter(e => e !== from && !/CANVAS/.test(e.tagName)); if (!all.length) return; const a = (from || document.body).getBoundingClientRect(), x = from ? a.left + a.width / 2 : innerWidth / 2, y = from ? a.top + a.height / 2 : 0, [dx, dy] = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] }[dir]; let best = null, score = 1e9;
    for (const e of all) { const r = e.getBoundingClientRect(), ex = r.left + r.width / 2 - x, ey = r.top + r.height / 2 - y, along = ex * dx + ey * dy, off = Math.abs(ex * dy) + Math.abs(ey * dx); if (along < 6) continue; const s = along + off * 2.4; if (s < score) { score = s; best = e } }
    if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: Fluid.calm() ? 'instant' : 'smooth' }) } else if (dy) scrollBy({ top: dy * innerHeight * .6, behavior: Fluid.calm() ? 'instant' : 'smooth' });
  }
  function arrow(dir, repeat) {
    const k = 'Arrow' + dir[0].toUpperCase() + dir.slice(1), room = document.querySelector('.console,.houseroom,.viewer[open],.behind,.galroom'), on = document.activeElement;
    if (/INPUT|SELECT/.test(on?.tagName) && on.type === 'range' && /left|right/.test(dir)) { on[dir === 'right' ? 'stepUp' : 'stepDown'](); return on.dispatchEvent(new Event('input', { bubbles: true })) }
    const step = room?.matches('.galroom') && !document.querySelector('dialog[open]') && /left|right/.test(dir) && room.querySelector(dir === 'right' ? '[data-next]' : '[data-prev]'); if (step) return step.click();
    if (room && !(document.querySelector('dialog[open]') && !document.querySelector('.viewer[open]')) && (/left|right/.test(dir) || room.matches('.console'))) return key(k, 'keydown', repeat); move(dir);
  }
  function back() { const d = document.querySelector('dialog[open]'); if (d) { const c = new Event('cancel', { cancelable: true }); if (d.dispatchEvent(c)) d.close(); return } if (document.querySelector('.studying')) return key('Escape'); if (location.hash && location.hash !== '#main') history.length > 1 ? history.back() : location.hash = 'main' }
  function shelf(d) { const t = [...document.querySelectorAll('.ltabs a')]; if (t.length && !document.querySelector('dialog[open]')) { const i = t.findIndex(a => a.hasAttribute('aria-current')); t[(i + d + t.length) % t.length].click(); return } const n = document.querySelector('.viewer[open]'); if (n) key(d > 0 ? 'ArrowRight' : 'ArrowLeft') }
  const DO = { 0: () => { const e = document.activeElement; if (!e || e === document.body || /^(H1|CANVAS)$/.test(e.tagName)) { const go = document.querySelector('.console [data-go], .houseroom [data-close]'); go ? go.click() : key('Enter') } else e.click() }, 1: back, 4: () => shelf(-1), 5: () => shelf(1), 9: () => { location.hash = location.hash === '#worlds' ? 'main' : 'worlds' }, 12: () => arrow('up'), 13: () => arrow('down'), 14: () => arrow('left'), 15: () => arrow('right') };
  function hello() { if (told) return; told = true; const n = document.createElement('p'); n.className = 'padnote'; n.setAttribute('role', 'status'); n.textContent = 'Controller ready'; document.body.append(n); setTimeout(() => n.remove(), 2600) }
  function step(now) {
    raf = requestAnimationFrame(step); const p = [...(navigator.getGamepads?.() || [])].find(g => g?.connected); if (!p) return;
    p.buttons.forEach((b, i) => { if (b.pressed && !was[i]) { hello(); DO[i]?.() } was[i] = b.pressed });
    const [lx = 0, ly = 0, rx = 0, ry = 0] = p.axes, z = v => Math.abs(v) < DEAD ? 0 : (v - Math.sign(v) * DEAD) / (1 - DEAD), walk = document.querySelector('.behind,.galroom,.houseroom,.showroom') && !document.querySelector('dialog[open]');
    if (walk) dispatchEvent(new CustomEvent('valor-pad', { detail: { lx: z(lx), ly: z(ly), rx: z(rx), ry: z(ry) } }));
    if (walk && !document.querySelector('.houseroom')) return;
    const d = Math.abs(lx) > Math.abs(ly) ? (lx > .55 ? 'right' : lx < -.55 ? 'left' : '') : (ly > .55 ? 'down' : ly < -.55 ? 'up' : ''); if (!d) { held = {}; return } hello(); if (held.d !== d) { held = { d, t: now + 380 }; arrow(d) } else if (now > held.t) { held.t = now + 130; arrow(d, true) }
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(step) }; addEventListener('gamepadconnected', wake); addEventListener('gamepaddisconnected', () => { if (![...(navigator.getGamepads?.() || [])].some(g => g?.connected)) { cancelAnimationFrame(raf); raf = 0; told = false } });
  if ([...(navigator.getGamepads?.() || [])].some(Boolean)) wake(); return { move, back };
})();
