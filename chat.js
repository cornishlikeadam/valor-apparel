/* Chat: the crowd talking during the show. Sample people type now and then (demo only). What a visitor says is kept
   in Demo.s.chat, stays on screen as the last word, and shows on the Reviews page and the front page band.
   Chat.mount(box, { look }) -> { stop } */
window.Chat = (() => {
  const { esc } = Shop, D = Demo, { calm } = Fluid;
  const LINES = {
    'hoodie:navy': ['That back print is loud and I love it', 'Got this one in XL. True to size', 'Navy on navy. Clean', 'Mine survived two kids and a dog'], 'hoodie:sand': ['Sandshell is the one', 'Ok I need that for church', 'Sized up one, perfect baggy fit', 'My mom took mine'],
    'vtech:black': ['V-Tech goes to the airport with me every time', 'Joggers taper just right', 'All black, no notes', 'Zipper is solid on these'], 'vtech:gray': ['Gray set is slept on', 'Go up one if you lift', 'Wore this to practice all week'],
    'set:navy': ['Hoodie and the beanie together, yes', 'Bought this set for my son', 'That is the winter fit'], 'set:sand': ['The beanie sets it off', 'Whole praise team needs these', 'Sand with the navy beanie is crazy'], any: ['STL in the building', 'Front row was worth it', 'Who is that walking', 'Run it back', 'The lights are insane', 'Clap for that one', 'What size is the model wearing?', 'Built different for real'] };
  const pick = a => a[Math.random() * a.length | 0];
  function mount(box, o) {
    const w = document.createElement('section'); w.className = 'chat'; w.setAttribute('aria-label', 'Live chat, sample messages');
    w.innerHTML = `<div class="ctop"><b>Chat</b><span class="ctag">Sample crowd</span><button class="plain" type="button" data-hide aria-expanded="true">Hide</button></div><ol></ol><form><input name="m" maxlength="140" autocomplete="off" aria-label="Say something about this look" placeholder="Say something"><button class="btn maize" type="submit">Send</button></form><p class="sr" role="status"></p>`;
    box.append(w); const ol = w.querySelector('ol'), hide = w.querySelector('[data-hide]'); let timer, dead = false, last = '', n = 0;
    function line(who, x, mine) { const li = document.createElement('li'); if (mine) li.className = 'mine'; li.innerHTML = `<b>${esc(who)}</b> ${esc(x)}`; ol.append(li); while (ol.children.length > 7) { const old = [...ol.children].find(e => !e.classList.contains('mine')) || ol.firstChild; old.remove() } if (!calm()) li.animate([{ opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' }], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' }) }
    function talk() { if (dead) return; if (!document.hidden && !w.classList.contains('shut')) { const l = o.look(), k = l?.p ? l.p + ':' + l.c : ''; let x; do { x = pick(LINES[Math.random() < .72 && LINES[k] ? k : 'any']) } while (x === last); last = x; line(D.WHO[(n * 7 + 3) % D.WHO.length], x); n++ } timer = setTimeout(talk, 2600 + Math.random() * 3800) }
    if (D.on) { [['any', 0], ['hoodie:navy', 1], ['any', 2], ['hoodie:navy', 0], ['any', 4], ['hoodie:navy', 2]].forEach(([k, j], i) => { line(D.WHO[(i * 5 + 1) % D.WHO.length], LINES[k][j]) }); timer = setTimeout(talk, 3200) }
    const said = D.s.chat || []; if (said.length) line('You', said[0].x, true);
    w.querySelector('form').onsubmit = e => { e.preventDefault(); const f = e.target.m, x = f.value.trim().replace(/\s+/g, ' '); if (!x) return f.focus(); const l = o.look(), item = l?.p ? l.n + (l.sub ? ', ' + l.sub.split(' ')[0] : '') : l?.n || ''; f.value = ''; ol.querySelectorAll('.mine').forEach(e => e.remove()); line('You', x, true); w.querySelector('[role=status]').textContent = 'Sent: ' + x;
      D.set(s => { s.chat = [{ x, t: Date.now(), l: item, p: l?.p || '', c: l?.c || '' }, ...(s.chat || [])].slice(0, 20); s.feed.unshift({ t: Date.now(), w: 'You', k: 'review', x: `said "${x.length > 48 ? x.slice(0, 46) + '…' : x}" at the show`, c: 'just now' }) }) };
    hide.onclick = () => { const s = w.classList.toggle('shut'); hide.textContent = s ? 'Show chat' : 'Hide'; hide.setAttribute('aria-expanded', !s) }; w.addEventListener('keydown', e => e.stopPropagation());
    /* on a short screen with big text the chat folds itself up before it can cover the name of the look */
    let chose = false; hide.addEventListener('click', () => { chose = true }); const fit = () => { const cap = box.querySelector('.wearing'); if (chose || !cap || cap.hidden || w.classList.contains('shut')) return; const a = w.getBoundingClientRect(), b = cap.getBoundingClientRect(); if (a.bottom > b.top && a.left < b.right && a.right > b.left) { hide.click(); chose = false } };
    const ro = new ResizeObserver(fit); ro.observe(box); ro.observe(w); const cap = box.querySelector('.wearing'); if (cap) ro.observe(cap);
    return { stop() { dead = true; ro.disconnect(); clearTimeout(timer); w.remove() } };
  }
  return { mount, last: () => (Demo.s.chat || [])[0] };
})();
