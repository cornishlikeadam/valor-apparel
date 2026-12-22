/* Wardrobe: every outfit the rail, the gallery and the show put on, in one list.
   Wardrobe.fits: [{ id, model, parts, art, thing, name, sub }]
     parts  what you can buy in this fit, [{ p, c }], the main piece first
     art    an archive number: that top is 1 of 1 and never for sale, the rest of the fit is
     thing  'socks' or 'case': a small piece with no body in it (show/goods.js)
   Wardrobe.look(fit, parts) is what ValorShow.dress() wears. Give it other parts to try a colour on live. */
window.Wardrobe = (() => {
  const { P, money } = Shop;
  const PUT = {
    'hoodie:navy': { garment: 'pullover', hex: '#141d33' }, 'hoodie:sand': { garment: 'pullover', hex: '#d8bb95' },
    'set:navy': { garment: 'pullover', hex: '#141d33', beanie: 1 }, 'set:sand': { garment: 'pullover', hex: '#d8bb95', beanie: 1 }, 'beanie:navy': { beanie: 1 },
    'vtech:black': { garment: 'jacket', hex: '#1b1b1e' }, 'vtech:gray': { garment: 'jacket', hex: '#a4a7ac' },
    'joggers:sand': { pants: '#d8bb95' }, 'joggers:black': { pants: '#1c1d21' }, 'joggers:navy': { pants: '#141d33' }, 'joggers:wine': { pants: '#4b1626', wide: .6 },
    'window:green': { legs: 'window', wide: .9 },
    'tracks:moss': { garment: 'jacket', hex: '#0f4a31', stripe: '#e0b95c' }, 'tracks:navy': { garment: 'jacket', hex: '#10203f', stripe: '#ffcb05' }, 'tracks:wine': { garment: 'jacket', hex: '#4b1626', stripe: '#ecd3b4', wide: .5 },
    'puffer:cream': { garment: 'jacket', hex: '#ede2cc', puff: 1 }, 'puffer:black': { garment: 'jacket', hex: '#1a1b20', puff: 1 },
  };
  /* who wears it, then the pieces. Neighbours differ in colour and shape on purpose. */
  const LIST = [
    ['dre', 'hoodie:navy', 'joggers:sand'], ['cole', 'puffer:cream', 'joggers:black'], ['', 'socks:chapel'], ['dre', 'tracks:moss'], ['mina', 'hoodie:sand', 'window:green'],
    ['', 'case:arch'], ['cole', 'vtech:black'], ['nia', 'art:19', 'joggers:wine'], ['dre', 'tracks:navy'], ['nia', 'set:sand', 'joggers:navy'],
    ['', 'socks:lion'], ['nia', 'window:green'], ['dre', 'art:10', 'joggers:black'], ['mina', 'vtech:gray'], ['cole', 'puffer:black', 'joggers:sand'],
    ['', 'case:lion'], ['mina', 'tracks:wine'], ['cole', 'art:4', 'joggers:black'], ['cole', 'set:navy', 'joggers:wine'], ['', 'socks:window'],
  ];
  const color = (p, c) => P[p]?.colors.find(k => k.id === c), sells = ({ p, c }) => P[p] && !P[p].hidden && color(p, c), piece = id => window.Fittings?.find(f => f.id === id);
  const look = (f, parts = f.parts) => Object.assign({ model: f.model || 'nia', garment: 'none' }, f.art ? (({ hex, y, style }) => ({ garment: 'pullover', hex, y, style, art: f.art }))(piece(f.art)) : {}, ...parts.map(x => PUT[x.p + ':' + x.c]));
  const price = p => money(P[p].price) + (P[p].big ? ' and up' : ''), short = p => P[p].short || P[p].name;
  /* what to call it, from whatever colours it has on right now */
  const name = (f, parts = f.parts) => f.art ? piece(f.art).name : P[parts[0].p].name;
  const sub = (f, parts = f.parts) => [f.art && '1 of 1', ...parts.map((x, i) => `${color(x.p, x.c).name}${i || f.art ? ' ' + short(x.p).toLowerCase() : ''} ${price(x.p)}`)].filter(Boolean).join('  /  ');
  const photo = f => f.art ? `library/fits/${{ 4: '04-masked-saint-hoodie', 10: '10-stained-glass-hoodie', 19: '19-big-valor-sweatshirt' }[f.art]}.webp` : `img/${color(f.parts[0].p, f.parts[0].c).photos[0]}.webp`;
  const fits = LIST.map(([model, ...ids]) => {
    const f = { model, parts: [] }; for (const id of ids) { const [p, c] = id.split(':'); if (p === 'art') f.art = +c; else f.parts.push({ p, c }) }
    if (!f.art && !sells(f.parts[0])) return null; f.parts = f.parts.filter(sells); if (!f.parts.length) return null; if (!model) f.thing = f.parts[0].p; f.id = ids.join('+'); return f;
  }).filter(Boolean);
  return { fits, look, name, sub, photo, price, color, short, put: PUT };
})();
