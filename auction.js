/* The House auction. One of each piece. Bids stay in this browser and nothing is charged.
   Anthony opens, holds, sells or passes a lot from his desk. */
window.Auction = (() => {
  const KEY = 'valor-auction', NAME = 'valor-bidder', DAY = 86400000, SNIPE = 120000;
  const money = n => Shop.money(n);
  const pieces = () => Library.shelves.find(s => s.id === 'pieces').list.filter(x => !x.flat);
  /* a few lots start with a story so the floor is not empty. The rest open at a set price. */
  const SEED = {
    'ball-throne': { reserve: 1800, ask: 900, bids: [['Maya', 1200], ['Andre', 1450], ['Maya', 1700]] },
    'lion-arcade': { reserve: 2400, ask: 1200, bids: [['Jordan', 1600], ['Sam', 1900]] },
    'eclipse-throne': { reserve: 900, ask: 400, bids: [['Luis', 650], ['Priya', 980]] },
    'lion-speaker': { reserve: 600, ask: 250, bids: [] },
    'headphone-throne': { reserve: 1500, ask: 700, bids: [['Andre', 800]] },
    'halo-chandelier': { reserve: 700, ask: 300, status: 'sold', soldTo: 'Sam', bids: [['Sam', 860]] },
    'espresso-altar': { reserve: 500, ask: 200, status: 'held', bids: [['Maya', 420]] },
    'marble-treadmill': { reserve: 2000, ask: 800, status: 'passed', bids: [['Jordan', 1100]] }
  };
  const step = n => n < 500 ? 25 : n < 2000 ? 50 : 100;
  const listeners = new Set();
  const emit = () => listeners.forEach(f => f());
  function blank(id, i) {
    const spec = SEED[id] || {}, now = Date.now(), bids = (spec.bids || []).map(([name, amt], k, all) => ({ name, amt, t: now - (all.length - k) * 3600000 }));
    const ask = spec.ask ?? 180 + (i % 8) * 40, status = spec.status || 'open';
    return { ask, reserve: spec.reserve ?? ask * 2, status, ends: status === 'sold' || status === 'passed' ? now - DAY : now + 3 * DAY, bids, soldTo: spec.soldTo || '' };
  }
  function fresh() {
    const lots = {}; pieces().forEach((p, i) => { lots[p.id] = blank(p.id, i) });
    return { v: 1, lots };
  }
  function read() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1 && s.lots) { pieces().forEach((p, i) => { if (!s.lots[p.id]) s.lots[p.id] = blank(p.id, i) }); return s } } catch { /* a bad save just starts over */ }
    const s = fresh(); try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* private mode still runs, it just will not keep bids */ }
    return s;
  }
  let state = read();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* keep going in memory */ } emit() };
  addEventListener('storage', e => { if (e.key === KEY) { state = read(); emit() } });
  const lot = id => state.lots[id];
  const lead = id => (lot(id)?.bids || []).reduce((a, b) => !a || b.amt > a.amt ? b : a, null);
  const clockOut = id => { const L = lot(id); return L.status === 'open' && L.ends && L.ends <= Date.now() };
  const phase = id => { const L = lot(id); return !L ? 'passed' : L.status === 'open' && clockOut(id) ? 'ended' : L.status };
  function left(t) {
    const ms = t - Date.now(); if (ms <= 0) return 'The clock ran out';
    const h = Math.round(ms / 3600000);
    if (h >= 36) { const d = Math.max(1, Math.round(ms / DAY)); return `Closes in ${d} day${d === 1 ? '' : 's'}` }
    if (h >= 1) return `Closes in ${h} hour${h === 1 ? '' : 's'}`;
    return `Closes in ${Math.max(1, Math.ceil(ms / 60000))} min`;
  }
  function line(id) {
    const L = lot(id), b = lead(id), met = b && b.amt >= L.reserve, who = b ? `${money(b.amt)}, ${b.name}` : '';
    const p = phase(id);
    if (p === 'sold') return `Sold to ${L.soldTo} for ${money(b ? b.amt : 0)}.`;
    if (p === 'passed') return 'Passed. No sale.';
    if (p === 'held') return b ? `Held. High bid ${who}. Not taking bids.` : 'Held. Not taking bids.';
    if (p === 'ended') return b ? `Clock ran out. High bid ${who}. ${met ? 'Reserve met.' : 'Under the reserve.'}` : 'Clock ran out with no bids.';
    if (!b) return `Opens at ${money(L.ask)}. No bids yet. ${left(L.ends)}`;
    return `Leading bid ${who}. ${met ? 'Reserve met.' : 'Reserve not met.'} ${left(L.ends)}`;
  }
  const next = id => { const b = lead(id), L = lot(id); return b ? b.amt + step(b.amt) : L.ask };
  const canBid = id => phase(id) === 'open';
  function place(id, name, amt) {
    const L = lot(id); if (!L || !canBid(id)) return { ok: false, error: 'This one is not taking bids.' };
    name = String(name || '').trim().replace(/\s+/g, ' ').slice(0, 24);
    if (!name) return { ok: false, error: 'Add your name.' };
    amt = Math.round(Number(amt)); const n = next(id);
    if (!Number.isFinite(amt) || amt < n) return { ok: false, error: `The next bid is ${money(n)}.` };
    L.bids.push({ name, amt, t: Date.now() });
    if (L.ends && L.ends - Date.now() < SNIPE) L.ends += SNIPE;
    try { localStorage.setItem(NAME, name) } catch { /* the bid still stands */ }
    save(); return { ok: true };
  }
  function setStatus(id, status, extra) {
    const L = lot(id); if (!L) return { ok: false, error: 'That piece is not on the floor.' };
    L.status = status; Object.assign(L, extra || {});
    if (status === 'open' && (!L.ends || L.ends < Date.now())) L.ends = Date.now() + 3 * DAY;
    save(); return { ok: true };
  }
  function sell(id, under) {
    const b = lead(id), L = lot(id);
    if (!b) return { ok: false, error: 'Nobody has bid on this one.' };
    if (b.amt < L.reserve && !under) return { ok: false, under: true, error: 'That bid is under the reserve.' };
    return setStatus(id, 'sold', { soldTo: b.name });
  }
  function reserve(id, n) { const L = lot(id); if (!L) return; L.reserve = Math.max(0, Math.round(Number(n) || 0)); save() }
  function addDay(id) { const L = lot(id); if (!L) return; L.ends = Math.max(L.ends || 0, Date.now()) + DAY; if (L.status !== 'sold') L.status = 'open'; save() }
  function summary() {
    const rows = pieces().map(p => p.id);
    const open = rows.filter(id => phase(id) === 'open').length;
    const waiting = rows.filter(id => { const p = phase(id), b = lead(id); return p === 'ended' || (p === 'open' && b && b.amt < lot(id).reserve) }).length;
    const high = rows.reduce((m, id) => { const b = lead(id); return phase(id) === 'sold' || phase(id) === 'passed' ? m : Math.max(m, b ? b.amt : 0) }, 0);
    return { open, waiting, high };
  }
  function rows() {
    return pieces().map(p => ({ ...p, lot: lot(p.id), lead: lead(p.id), phase: phase(p.id), line: line(p.id) }));
  }
  function board(box) {
    let note = '';
    function draw() {
      const s = summary();
      box.innerHTML = `<h1>House auction</h1><p>${s.open} open. ${s.waiting} waiting on a decision. High live bid ${money(s.high)}.</p>
        <p class="fine">Bids stay in this browser. Nothing is charged. Selling under the reserve takes the button that says so.</p>
        <p role="alert">${Shop.esc(note)}</p><div class="lots">${rows().map(r => `<article class="lot" data-id="${r.id}"><img src="${r.thumb}" alt=""><div><h2>${Shop.esc(r.t)}</h2><p>${Shop.esc(r.line)}</p>
          <label>Reserve ($)<input type="number" min="0" step="1" data-reserve value="${r.lot.reserve}"></label></div><div class="reach">${actions(r)}</div></article>`).join('')}</div>`;
    }
    function actions(r) {
      const b = r.lead, id = r.id, p = r.phase;
      if (p === 'sold' || p === 'passed') return `<button type="button" data-act="open">Open again</button>`;
      const sellBtn = b ? `<button type="button" data-act="sell" ${b.amt < r.lot.reserve ? 'data-under="1"' : ''}>${b.amt < r.lot.reserve ? 'Sell under reserve' : 'Sell to ' + Shop.esc(b.name)}</button>` : '';
      const hold = p === 'held' ? `<button type="button" data-act="open">Open</button>` : `<button type="button" data-act="hold">Hold</button>`;
      return `${hold}${sellBtn}<button type="button" data-act="pass">Pass</button><button type="button" data-act="day">Add a day</button>`;
    }
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-act]'); if (!b || !box.contains(b)) return;
      const id = b.closest('[data-id]').dataset.id, act = b.dataset.act; note = '';
      const r = act === 'sell' ? sell(id, b.dataset.under === '1') : act === 'day' ? (addDay(id), { ok: true }) : setStatus(id, act === 'hold' ? 'held' : act === 'pass' ? 'passed' : 'open');
      if (r && !r.ok) { note = r.error; draw() }
    });
    box.addEventListener('change', e => { if (e.target.matches('[data-reserve]')) reserve(e.target.closest('[data-id]').dataset.id, e.target.value) });
    const off = on(draw); draw(); return () => off();
  }
  function on(fn) { listeners.add(fn); return () => listeners.delete(fn) }
  function reset() { try { localStorage.removeItem(KEY) } catch { /* ignore */ } state = fresh(); save() }
  return { line, next, canBid, place, who: () => { try { return localStorage.getItem(NAME) || '' } catch { return '' } }, summary, board, on, reset, lead: id => lead(id), phase };
})();
