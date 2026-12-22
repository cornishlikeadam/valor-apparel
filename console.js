/* Console: the home screen. One row of tiles, the picked one lit, its picture filling the room behind it.
   Console.mount(el, bye, { key, label, tiles:[{ t, line, go, img, pos, cut, film, say, cards }], head, start })
   Used by #worlds (the public home screen) and by Anthony's desk. */
window.Console = (() => {
  const { Spring, clamp, calm } = Fluid, esc = Shop.esc, last = {};
  /* ---------- sound: two small notes, off until somebody asks ---------- */
  const KEY = 'valor-sound'; let ac; const heard = () => { try { return localStorage.getItem(KEY) === '1' } catch { return false } };
  function note(a, b, len, vol, at = 0) { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02) } catch {} }
  const sound = { move() { heard() && note(620, 520, .07, .06) }, open() { if (heard()) { note(392, 587, .12, .07); note(587, 880, .22, .05, .08) } } };

  /* ---------- light: slow ribbons and gold dust that gets swept the way you move ---------- */
  function light(cv) {
    const x = cv.getContext('2d'), dot = document.createElement('canvas'); dot.width = dot.height = 32; { const g = dot.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,226,120,1)'); r.addColorStop(.25, 'rgba(255,203,5,.6)'); r.addColorStop(1, 'rgba(255,203,5,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32) }
    let w = 0, h = 0, raf = 0, t = 3, was = 0, wind = 0; const P = Array.from({ length: 64 }, (_, i) => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random() ** 2 * .9, s: i * 1.7 }));
    const size = () => { const k = Math.min(devicePixelRatio, 1.5); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * k; cv.height = h * k; x.setTransform(k, 0, 0, k, 0, 0); paint() };
    function paint() {
      x.clearRect(0, 0, w, h); x.globalCompositeOperation = 'lighter';
      for (const [y, a, s, c, d] of [[.6, .07, .9, '58,124,214', .17], [.66, .05, 1.4, '90,160,240', .12], [.57, .045, 1.1, '255,203,5', .035]]) {
        const top = i => h * (y + a * Math.sin(i * 2.4 * s + t * .22 + s * 5) + a * .5 * Math.sin(i * 5.2 + t * .15 - s)), g = x.createLinearGradient(0, h * (y - a), 0, h * (y + a + d)); g.addColorStop(0, `rgba(${c},.2)`); g.addColorStop(1, `rgba(${c},0)`);
        x.fillStyle = g; x.beginPath(); for (let i = 0; i <= 40; i++) x.lineTo(w * i / 40, top(i / 40)); for (let i = 40; i >= 0; i--) x.lineTo(w * i / 40, top(i / 40) + h * d * (.6 + .4 * Math.sin(i / 7 + t * .1))); x.fill();
      }
      for (const p of P) { const r = 2 + p.z * 5; x.globalAlpha = (.25 + .5 * p.z) * (.55 + .45 * Math.sin(t * 1.1 + p.s)); x.drawImage(dot, p.x * w - r, p.y * h - r, r * 2, r * 2) } x.globalAlpha = 1;
    }
    function step(now) { raf = requestAnimationFrame(step); const dt = Math.min(.05, (now - was) / 1000); was = now; t += dt; wind *= Math.exp(-2.2 * dt); for (const p of P) { p.x += (.006 + .01 * Math.sin(p.s + t * .3) - wind * p.z) * dt; p.y -= (.008 + .012 * p.z) * dt; if (p.y < -.03) { p.y = 1.03; p.x = Math.random() } p.x = (p.x + 1.05) % 1.1 - .05 < -.05 ? 1.04 : ((p.x + 1.05) % 1.1) - .05 } paint() }
    const ro = new ResizeObserver(size); ro.observe(cv); size(); if (!calm()) raf = requestAnimationFrame(step);
    return { sweep(d) { wind = clamp(wind + d * .55, -1.4, 1.4) }, stop() { cancelAnimationFrame(raf); ro.disconnect() } };
  }

  function mount(el, bye, o) {
    const tiles = o.tiles, small = matchMedia('(max-width:760px)').matches || navigator.connection?.saveData;
    el.innerHTML = `<section class="console dark"><div class="cart" aria-hidden="true"></div><canvas class="dust" aria-hidden="true"></canvas>
      <header class="chead"><a class="brand" href="#main" aria-label="Valor, back to the store"><img src="img/lion-sand.svg" alt="" width="34" height="44"></a><b>${esc(o.label)}</b>${o.head || ''}<button class="plain" type="button" data-sound aria-pressed="${heard()}">Sound ${heard() ? 'on' : 'off'}</button><span class="num" data-clock></span></header>
      <div class="tiles" role="group" aria-label="Pick a room"><div class="trow">${tiles.map((t, i) => `<button type="button" data-i="${i}" aria-label="${esc(t.t)}" class="${t.cut ? 'cutout' : ''}"><img src="${t.thumb || t.img}" alt="" draggable="false" style="object-position:${t.pos || '50% 30%'}"><span class="tlab" aria-hidden="true">${esc(t.t)}</span></button>`).join('')}</div></div>
      <div class="cmain"><h1></h1><p class="cline"></p><div class="reach"><a class="btn maize" data-go></a></div></div>
      <div class="cfoot"><p class="csay" aria-live="polite"></p><div class="ccards"></div></div></section>`;
    const $ = s => el.querySelector(s), box = $('.console'), row = $('.trow'), wrap = $('.tiles'), bs = [...row.children], art = $('.cart'), go = $('[data-go]'), sky = light($('.dust'));
    const slide = new Spring(0, v => { wrap.scrollLeft = v }, { response: .45, eps: .5 }); let idx = -1, held = 0;
    function show(i) {
      const t = tiles[i], b = document.createElement('div'); b.className = 'ca' + (t.cut ? ' cutout' : ''); b.innerHTML = `<img src="${t.img}" alt="" draggable="false" style="object-position:${t.pos || '50% 30%'}">`;
      if (t.film && !small && !calm()) { const v = document.createElement('video'); Object.assign(v, { src: t.film, muted: true, loop: true, playsInline: true, autoplay: true }); v.style.objectPosition = t.pos || '50% 30%'; v.onplaying = () => v.classList.add('on'); b.append(v) }
      const old = [...art.children]; art.append(b); if (calm()) return old.forEach(e => e.remove());
      b.animate([{ opacity: 0, transform: 'scale(1.05)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = () => old.forEach(e => e.remove());
    }
    function pick(i, focus) {
      i = clamp(i, 0, tiles.length - 1); if (i === idx) { if (focus) bs[i].focus({ preventScroll: true }); return } const dir = i - idx, first = idx < 0; idx = i; last[o.key] = i; const t = tiles[i];
      bs.forEach((b, k) => { b.setAttribute('aria-pressed', k === i); b.tabIndex = k === i ? 0 : -1 }); $('h1').textContent = t.t; $('.cline').textContent = t.line; go.textContent = t.go ? `${t.go}: ${t.t}` : t.t; go.href = t.href; if (/^https?:/.test(t.href)) go.target = '_blank'; else go.removeAttribute('target');
      $('.csay').textContent = (typeof t.say === 'function' ? t.say() : t.say) || ''; $('.ccards').innerHTML = (t.cards || []).map(c => `<a href="${c.href}" class="${c.cut ? 'cutout' : ''}"><img src="${c.img}" alt="" loading="lazy" draggable="false"><span>${esc(c.t)}</span></a>`).join('');
      show(i); if (focus) bs[i].focus({ preventScroll: true });
      /* the row runs so the lit tile keeps some room on its left */
      const run = () => { const b = bs[i], x = clamp(b.offsetLeft - Math.min(150, wrap.clientWidth * .16), 0, row.scrollWidth - wrap.clientWidth); slide.x = wrap.scrollLeft; slide.to(Math.max(0, x), { instant: first }) }; first ? run() : setTimeout(run, 30);
      if (!first) { sound.move(); sky.sweep(Math.sign(dir)); if (!calm()) $('.cmain').animate([{ opacity: 0, translate: `${Math.sign(dir) * 26}px 0` }, { opacity: 1, translate: '0 0' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' }) }
    }
    row.onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; i === idx ? (sound.open(), go.click()) : pick(i, true) };
    go.addEventListener('click', () => sound.open()); wrap.addEventListener('wheel', () => slide.grab(), { passive: true }); wrap.addEventListener('pointerdown', () => slide.grab());
    $('[data-sound]').onclick = e => { const on = !heard(); try { localStorage.setItem(KEY, on ? '1' : '0') } catch {} e.target.setAttribute('aria-pressed', on); e.target.textContent = 'Sound ' + (on ? 'on' : 'off'); if (on) note(392, 587, .12, .07) };
    const keys = e => {
      if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
      const now = performance.now(), low = box.contains(document.activeElement) && document.activeElement.closest('.cmain,.cfoot,.chead');
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { if (document.activeElement?.closest?.('.ccards')) { const c = [...$('.ccards').children], n = c.indexOf(document.activeElement) + (e.key === 'ArrowRight' ? 1 : -1); if (c[n]) { e.preventDefault(); c[n].focus() } return } e.preventDefault(); if (e.repeat && now - held < 110) return; held = now; pick(idx + (e.key === 'ArrowRight' ? 1 : -1), true) }
      else if (e.key === 'ArrowDown') { e.preventDefault(); (document.activeElement?.closest?.('.cmain') ? $('.ccards a') : go)?.focus({ preventScroll: true }) }
      else if (e.key === 'ArrowUp') { e.preventDefault(); (document.activeElement?.closest?.('.cfoot') ? go : low && document.activeElement.closest('.cmain') ? bs[idx] : $('.chead a'))?.focus({ preventScroll: true }) }
      else if (e.key === 'Enter' && (document.activeElement === document.body || document.activeElement?.tagName === 'H1')) go.click();
    };
    addEventListener('keydown', keys); const tick = () => { $('[data-clock]').textContent = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) }; tick(); const clock = setInterval(tick, 10000);
    bye(() => { removeEventListener('keydown', keys); clearInterval(clock); sky.stop(); slide.grab(); el.querySelectorAll('video').forEach(v => { v.pause(); v.removeAttribute('src'); v.load() }) });
    pick(last[o.key] ?? o.start ?? 0); return { pick };
  }
  return { mount, light, sound };
})();
