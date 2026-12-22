/* The demo's memory: orders, texts, reviews, traffic. It lives in this browser only and never reaches anyone.
   Everything here is sample data and shows only while content.js says demo: true. */
window.Demo = (() => {
  const KEY = 'valor-demo', on = !!VALOR.demo, subs = new Set(), DAY = 864e5, now = () => Date.now();
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = a => a[rnd() * a.length | 0];
  const STEPS = [['placed', 'Order in'], ['paid', 'Payment approved'], ['packed', 'Packed'], ['shipped', 'On the way'], ['delivered', 'Delivered']];
  const TXT = { placed: o => `VALOR: Got it, ${o.first}. Order ${o.id} is in and we're checking your payment. We'll text you the second it's approved.`, paid: o => `VALOR: Payment approved. Thank you, ${o.first}. ${o.id} is next on the table.`, packed: o => `VALOR: ${o.id} is folded, tagged and boxed. ${o.gift ? 'Your note is inside and no prices are.' : `Your tag number is ${o.tag}.`}`, shipped: o => `VALOR: It's on the way. Tracking ${o.track}. Should land ${eta(o)}.`, delivered: o => `VALOR: Delivered. Wear it loud. When you have a second, tell us how it fits. You earned ${o.total} Pride points.` };
  const eta = o => new Date(o.t + 5 * DAY).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  /* four orders already on the desk, one at each stage, so it never opens empty */
  const seeds = () => [['Simone Grant', 'hoodie', 'sand', 'L', 'Built Different Hoodie', 'Sandshell, size L', 'hoodie-sand-front', 80, 0, 41, 'cash'], ['Terrell Banks', 'vtech', 'black', 'XL', 'V-Tech Essentials', 'Black, size XL', 'vtech-black-1', 136, 1, 180, 'card'], ['Kiara Mason', 'beanie', 'navy', '', 'Signature Beanie', 'Navy', 'beanie', 32, 2, 420, 'venmo'], ['Marcus Tate', 'set', 'navy', 'XL', 'Winter Set', 'Navy, size XL', 'set-navy', 104, 3, 1500, 'card']]
    .map(([name, p, c, z, n, l, img, price, st, ago, pay], i) => { const t = now() - ago * 6e4, o = { id: 'V-' + (1046 - i), name, first: name.split(' ')[0], tel: '', city: ['Chicago', 'St. Louis', 'Memphis', 'Atlanta'][i], pay, gift: '', total: price + 8, items: [{ p, c, s: z, q: 1, n, l, img }], t, st, tag: 'BD-0' + (146 - i), track: 'VLR 58' + (31 + i * 9) + ' 24' + (17 + i * 13), log: [...Array(st + 1)].map((_, k) => t + k * ago * 6e4 / (st + 1)) }; o.msgs = o.log.map((q, k) => ({ t: q, x: TXT[STEPS[k][0]](o) })); return o });
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } };
  const base = () => ({ v: 4, orders: on ? seeds() : [], claps: {}, points: 240, votes: { pine: 412, oxblood: 367, cloud: 298 }, voted: null, reviews: [], helpful: {}, films: [], notes: null, approved: false, photos: [], feed: [], next: 1047, serial: 147 });
  let s = { ...base(), ...read() }; if (s.v !== 4) s = base();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { s.photos = s.photos.slice(-4); s.orders.forEach(o => { if (o.shot?.length > 2e5) o.shot = 'kept' }); try { localStorage.setItem(KEY, JSON.stringify(s)) } catch {} } };
  const ping = e => subs.forEach(f => f(e)), set = (fn, e) => { fn(s); save(); ping(e || {}) };
  addEventListener('storage', e => { if (e.key === KEY) { const was = s.orders.length; s = { ...base(), ...read() }; ping({ remote: true, fresh: s.orders.length > was }) } });

  /* ---------- a very good month: about 100,000 visits, about 50 people a day doing something ---------- */
  const today = new Date().setHours(0, 0, 0, 0), raw = [...Array(30)].map((_, i) => { const d = new Date(today - (29 - i) * DAY).getDay(); return (1 + i * .012) * ([1.32, .82, .84, .9, .98, 1.1, 1.36][d]) * (.93 + rnd() * .14) }), sum = raw.reduce((a, b) => a + b);
  const traffic = raw.map((v, i) => ({ t: today - (29 - i) * DAY, visits: Math.round(v / sum * 100000), acts: Math.round(50 * v / (sum / 30)) }));
  const WHO = ['Marcus T.', 'Aaliyah R.', 'Devon P.', 'Jasmine W.', 'Terrell B.', 'Kiara M.', 'Chris O.', 'Naomi F.', 'Andre L.', 'Simone G.', 'Isaiah H.', 'Brianna C.', 'Malik J.', 'Tasha D.', 'Jordan S.', 'Renee K.', 'Caleb N.', 'Monique A.', 'Xavier E.', 'Danielle V.'];
  const CITY = ['St. Louis', 'Chicago', 'Memphis', 'Atlanta', 'Kansas City', 'Houston', 'Nashville', 'Detroit', 'Charlotte', 'Dallas'];
  const act = t => { const w = pick(WHO), k = rnd(), it = pick(['Navy hoodie', 'Sandshell hoodie', 'Signature Beanie', 'Winter Set in Navy', 'V-Tech set in Black', 'V-Tech set in Gray']);
    return k < .24 ? { t, w, k: 'order', x: `ordered the ${it}`, c: pick(CITY) } : k < .5 ? { t, w, k: 'vote', x: `voted for ${pick(['Pine', 'Oxblood', 'Cloud'])}`, c: pick(CITY) } : k < .68 ? { t, w, k: 'review', x: `reviewed the ${it}`, c: pick(CITY) } : k < .86 ? { t, w, k: 'photo', x: 'took a picture at the show', c: pick(CITY) } : { t, w, k: 'film', x: 'asked about a film date', c: pick(CITY) } };
  /* 50 a day is one about every 29 minutes; the feed shows the last day */
  const feed0 = [...Array(50)].map((_, i) => act(now() - (i * 28.8 + rnd() * 20 + 3) * 6e4));
  const R = (w, p, c, size, fit, n, d, x, tall) => ({ id: 'r' + w + p, w, p, c, size, fit, n, t: now() - d * DAY, x, tall });
  const reviews0 = [
    R('Marcus T.', 'hoodie', 'navy', 'XL', 0, 5, 2, 'Heavier than I expected, in a good way. The back print gets me stopped at the gas station every single time.', `6'1", 205 lb`),
    R('Jasmine W.', 'hoodie', 'sand', 'M', 1, 5, 3, 'Sandshell is even better in person. I sized up one for a baggy fit and it is perfect.', `5'6", 140 lb`),
    R('Terrell B.', 'vtech', 'black', 'L', 0, 5, 4, 'Wore the set on a flight and then straight to dinner. The zipper is solid and the joggers taper right.', `5'11", 180 lb`),
    R('Naomi F.', 'beanie', 'navy', '', 0, 4, 5, 'Warm and it holds its shape. I would love it in the Sandshell color too.'),
    R('Devon P.', 'set', 'navy', '2X', 0, 5, 6, 'Bought the set for my son and ended up ordering a second one for me.', `6'3", 240 lb`),
    R('Kiara M.', 'hoodie', 'navy', 'S', 0, 5, 8, 'The crest is so clean up close. Washed it five times and the print has not moved.', `5'3", 120 lb`),
    R('Andre L.', 'vtech', 'gray', 'XL', -1, 4, 9, 'Great fabric with real stretch. A little slim in the shoulders on me, so go up one if you lift.', `6'0", 215 lb`),
    R('Simone G.', 'hoodie', 'sand', 'L', 0, 5, 11, 'My whole praise team wants these now. We are putting in a group order.', `5'8", 165 lb`),
    R('Isaiah H.', 'hoodie', 'navy', 'L', 0, 5, 13, 'Paid by Cash App, sent the picture, and had a text back saying it was approved the same hour.', `5'10", 175 lb`),
    R('Brianna C.', 'vtech', 'black', 'M', 0, 5, 14, 'Finally a matching set that does not look like pajamas.', `5'7", 150 lb`),
    R('Malik J.', 'beanie', 'navy', '', 0, 5, 16, 'Fits over locs with no problem. That is all I needed to know.'),
    R('Tasha D.', 'set', 'sand', 'XL', 1, 5, 18, 'It came folded with a note that said my name. Small thing, but I kept it.', `5'9", 190 lb`),
    R('Jordan S.', 'hoodie', 'navy', 'M', 0, 4, 21, 'Really good hoodie. It took the full preorder window to arrive, which they do tell you up front.', `5'9", 155 lb`),
    R('Renee K.', 'vtech', 'gray', 'S', 0, 5, 24, 'Light but warm. I have worn it to every one of my daughter\'s games this month.', `5'4", 125 lb`)];
  function place(o) { let made; set(s => { const n = s.next++, g = s.serial; s.serial += o.items.reduce((a, i) => a + i.q, 0); made = { ...o, id: 'V-' + n, t: now(), st: 0, tag: 'BD-' + String(g).padStart(4, '0'), track: 'VLR ' + (4096 + n * 37 % 5903) + ' ' + (1000 + n * 71 % 8999), first: o.name.trim().split(' ')[0], log: [now()] }; made.msgs = [{ t: now(), x: TXT.placed(made) }]; s.orders.unshift(made); s.feed.unshift({ t: now(), w: made.name, k: 'order', x: `ordered ${made.items[0].n}`, c: 'just now' }) }, { order: 'placed' }); return made }
  function advance(id) { set(s => { const o = s.orders.find(o => o.id === id); if (!o || o.st > 3) return; o.st++; o.log.push(now()); const k = STEPS[o.st][0]; o.msgs.push({ t: now(), x: TXT[k](o) }); if (k === 'delivered') s.points += o.total }, { step: id }) }
  function ask(id) { set(s => { const o = s.orders.find(o => o.id === id); o.redo = true; o.msgs.push({ t: now(), x: `VALOR: We can't quite read that payment picture, ${o.first}. Can you send it one more time?` }) }, { step: id }) }
  const RANKS = [['Courage', 0], ['Strength', 500], ['Authority', 1500]];
  return { on, get s() { return s }, set, sub(f) { subs.add(f); return () => subs.delete(f) }, traffic, WHO, act, STEPS, eta, place, advance, ask, RANKS,
    reviews: () => [...s.reviews, ...(on ? reviews0 : [])], feed: () => [...s.feed, ...(on ? feed0 : [])].sort((a, b) => b.t - a.t).slice(0, 60),
    rank() { const i = RANKS.findLastIndex(r => s.points >= r[1]); return { name: RANKS[i][0], next: RANKS[i + 1], from: RANKS[i][1] } },
    reset() { s = base(); save(); ping({ reset: true }) }, ago(t) { const m = (now() - t) / 6e4; return m < 1 ? 'just now' : m < 60 ? `${m | 0} min ago` : m < 1440 ? `${m / 60 | 0} hr ago` : m < 2880 ? 'yesterday' : `${m / 1440 | 0} days ago` } };
})();
