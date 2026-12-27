/* The picture at the end of a workout. 1080 x 1920, the size of a phone story. Five looks, drawn from the same numbers.
   d: { name, title, date, week, day, moves: [{ name, sets: [{ kg, reps, rpe }], pb }], also: [names], total, sets, rpe, p1: [muscles], p2: [muscles], who, field, cut, P } */
(function (G) {
  'use strict';
  const W = 1080, H = 1920, HOT = '#FF6A50', INK = '#14181B', BG = '#0D1114', PAPER = '#E9EDEF', SOFT = '#B7C2C9';
  const big = (n, w) => (w || 800) + ' ' + n + 'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif', txt = (n, w) => (w || 600) + ' ' + n + 'px Barlow, Arial, sans-serif';
  const kg = (v) => String(Math.round(v * 100) / 100), num = (v) => Math.round(v).toLocaleString('en-US');
  const top = (m) => m.sets.reduce((a, s) => (!a || +s.kg > +a.kg || (+s.kg === +a.kg && +s.reps > +a.reps) ? s : a), null), load = (s) => (+s.kg ? kg(+s.kg) + ' kg x ' + s.reps : s.reps + ' reps');
  function page(bg) { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, W, H); x.textBaseline = 'alphabetic'; return [c, x]; }
  const put = (x, t, a, y, f, col, al) => { x.font = f; x.fillStyle = col; x.textAlign = al || 'left'; x.fillText(t, a, y); };
  // the biggest size up to n that fits in w
  const fit = (x, t, n, w, wt) => { x.font = big(n, wt); const q = x.measureText(t).width; return q > w ? Math.floor(n * w / q) : n; };
  function wrap(x, t, w) { const o = ['']; for (const q of t.split(' ')) { const l = o[o.length - 1], n = l ? l + ' ' + q : q; if (l && x.measureText(n).width > w) o.push(q); else o[o.length - 1] = n; } return o; }
  // the PPT mark: his loaded bar and the letters
  function logo(x, a, y, s, ink, hot) {
    x.save(); x.translate(a, y); x.scale(s, s); x.fillStyle = ink; x.fillRect(34, 15, 62, 5); const pl = (q, w, h, al) => { x.globalAlpha = al; x.fillStyle = hot; x.fillRect(q, 17.5 - h / 2, w, h); }; pl(26, 8, 35, 1); pl(16, 8, 26, .7); pl(8, 7, 17, .45); pl(96, 8, 35, 1); pl(106, 8, 26, .7); pl(115, 7, 17, .45); x.globalAlpha = 1; x.restore();
    put(x, 'Petro Personal Training', a + 146 * s, y + 29 * s, txt(32 * s, 700), ink);
  }
  const when = (d) => d.date + ', week ' + d.week + ', day ' + d.day;

  /* 1. The body: the muscles he trained today, front and back */
  function body(d) {
    const [c, x] = page(BG), g = x.createRadialGradient(540, 900, 60, 540, 900, 900); g.addColorStop(0, '#2B363D'); g.addColorStop(.55, '#171E22'); g.addColorStop(1, BG); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const n = fit(x, d.title, 150, 960); put(x, d.title, 60, 250, big(n), '#FFFFFF'); put(x, when(d), 62, 316, txt(38), SOFT);
    const A = figure(d, 0), B = figure(d, 180); if (A) { x.drawImage(A, 10, 298, 560, 1060); x.drawImage(B, 510, 298, 560, 1060); }
    let y = 1500; [[String(d.sets), 'sets'], [String(d.rpe || '-'), 'average RPE'], [num(d.total), 'kg moved']].forEach(([v, l], i) => { const a = [62, 320, 640][i]; put(x, v, a, y, big(140), '#FFFFFF'); put(x, l, a + 2, y + 52, txt(36), SOFT); });
    const b = d.moves.find((m) => m.pb); if (b) { x.fillStyle = HOT; x.beginPath(); x.roundRect(60, 1610, 960, 112, 30); x.fill(); put(x, 'New best', 96, 1683, txt(38, 700), INK); const t = b.name + '  ' + load(top(b)); put(x, t, 984, 1686, big(fit(x, t, 56, 660)), INK, 'right'); }
    logo(x, 56, 1790, 1.15, '#FFFFFF', HOT); return c;
  }
  // his body from the training screen, standing, with today's muscles lit
  let ST = null;
  function figure(d, yaw) {
    const K = G.Kit3D; if (!K || !G.EXERCISES) return null;
    try {
      const w = 560, h = 1060, T = G.THREE; if (!ST) { const cv = document.createElement('canvas'); ST = new K.Stage(cv); ST.r.setPixelRatio(1); ST.r.setSize(w, h, false); }
      const was = K.who(d.who), base = G.EXERCISES.find((e) => e.id === 'calf-raise'), ex = Object.assign({}, base, { id: 'share', primary: d.p1, secondary: d.p2, props: null, _tl: null, _pairs: null }), l = new K.Lifter(ST);
      l.use(ex, { k: 'body', kg: 0, step: 5, list: null }); l.lit = 1; l.muscle = l.mT = 1; l.glowUp(0); l.beat = 1; l.glow = 1.1; l.p1.color.set('#FF5B3E'); l.p2.color.set('#D98A78'); l.pose(0);
      if (ST.scene.children.indexOf(l.g) < 0) ST.scene.add(l.g); const hide = [ST.pool, ST.floor, ST.ring].map((o) => { const v = o.visible; o.visible = false; return [o, v]; });
      const cam = new T.PerspectiveCamera(20, w / h, .1, 40), a = (yaw + (yaw ? -16 : 16)) * Math.PI / 180, D = 5.4; cam.position.set(Math.sin(a) * D, 1.2, Math.cos(a) * D); cam.lookAt(0, .9, 0); ST.key.position.set(Math.sin(a + .7) * 3, 4, Math.cos(a + .7) * 3); ST.key.target.position.set(0, .9, 0); ST.rim.position.set(Math.sin(a + 2.6) * 3, 2.4, Math.cos(a + 2.6) * 3); ST.rim.target.position.set(0, 1, 0); ST.scene.updateMatrixWorld(true);
      ST.r.setClearColor(0, 0); ST.r.render(ST.scene, cam); const o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').drawImage(ST.cv, 0, 0); ST.scene.remove(l.g); hide.forEach(([q, v]) => { q.visible = v; }); K.who(was); return o;
    } catch (e) { return null; }
  }

  /* 2. The field: the kilos stand on his own pitch and he runs out in front of them. Only for a player with a photo */
  function field(d) {
    const [c, x] = page(BG); if (!d.field) return null; const z = 1080 / 390, hz = 371 * z;
    x.drawImage(d.field, -10, 0, 1100, 1100 * d.field.height / d.field.width); x.fillStyle = 'rgba(13,17,20,.18)'; x.fillRect(0, 0, W, hz);
    const t = num(d.total), f = fit(x, t, 620, 990), base = 1030; x.font = big(f); x.textAlign = 'center';
    x.save(); x.globalAlpha = .34; x.translate(556, base + 6); x.transform(1, 0, -.16, -.4, 0, 0); x.fillStyle = '#0C1405'; x.fillText(t, 0, 0); x.restore();
    for (let i = 26; i > 0; i--) { x.fillStyle = i > 19 ? '#5E1D12' : i > 10 ? '#7E2A1C' : '#9A3725'; x.save(); x.translate(540 , base - i * 1.6); x.scale(1 - i * .0012, 1 - i * .0012); x.fillText(t, 0, 0); x.restore(); }
    const g = x.createLinearGradient(0, base - f * .72, 0, base); g.addColorStop(0, '#FF8A72'); g.addColorStop(.45, HOT); g.addColorStop(1, '#E24F38'); x.fillStyle = g; x.fillText(t, 540, base);
    const s = .475 * z, P = d.P, cx = 455, fy = 1272, sh = x.createRadialGradient(0, 0, 1, 0, 0, 100); sh.addColorStop(0, 'rgba(8,14,2,.75)'); sh.addColorStop(1, 'rgba(8,14,2,0)'); x.save(); x.translate(cx - 40, fy - 10); x.scale(3.4, .45); x.fillStyle = sh; x.beginPath(); x.arc(0, 0, 100, 0, 7); x.fill(); x.restore();
    x.drawImage(d.cut, cx - P.cx * s, fy + (-715 - P.head) * s, P.w * s, P.h * s);
    const a = x.createLinearGradient(0, 0, 0, 520); a.addColorStop(0, 'rgba(13,17,20,.86)'); a.addColorStop(1, 'rgba(13,17,20,0)'); x.fillStyle = a; x.fillRect(0, 0, W, 520);
    const b = x.createLinearGradient(0, 1180, 0, 1460); b.addColorStop(0, 'rgba(13,17,20,0)'); b.addColorStop(1, 'rgba(13,17,20,.95)'); x.fillStyle = b; x.fillRect(0, 1180, W, 280); x.fillStyle = 'rgba(13,17,20,.95)'; x.fillRect(0, 1460, W, 460);
    put(x, d.title, 60, 230, big(fit(x, d.title, 120, 960)), '#FFFFFF'); put(x, when(d), 62, 292, txt(38), '#E3E9EC');
    { const l = t + ' kg moved, ' + d.sets + ' sets, RPE ' + (d.rpe || '-'); put(x, l, 60, 1500, big(fit(x, l, 92, 960)), '#FFFFFF'); }
    pick3(d).forEach((m, i) => { const y = 1590 + i * 68; put(x, m.name, 62, y, txt(38, 600), '#FFFFFF'); if (m.pb) { const w = x.measureText(m.name).width; x.fillStyle = HOT; x.beginPath(); x.roundRect(62 + w + 18, y - 35, 150, 46, 23); x.fill(); put(x, 'New best', 62 + w + 36, y - 2, txt(28, 700), INK); } put(x, load(top(m)), 1020, y, big(50), '#FFFFFF', 'right'); });
    logo(x, 56, 1810, 1.05, '#FFFFFF', HOT); return c;
  }
  // three lifts worth showing: a new best first, then the heaviest
  const pick3 = (d) => d.moves.filter((m) => +top(m).kg > 0).sort((a, b) => (b.pb ? 1 : 0) - (a.pb ? 1 : 0) || top(b).kg - top(a).kg).slice(0, 3);

  /* 3. The poster: every lift in the biggest type that fits */
  function poster(d) {
    const [c, x] = page(HOT); put(x, d.title, 60, 214, big(fit(x, d.title, 96, 960)), INK); put(x, when(d), 62, 270, txt(36, 600), INK);
    const M = d.moves, y0 = 316, y1 = 1610, rh = (y1 - y0) / M.length;
    M.forEach((m, i) => { const y = y0 + i * rh, t = top(m), l = (+t.kg ? kg(+t.kg) + ' x ' : '') + t.reps; if (m.pb) { x.fillStyle = INK; x.fillRect(0, y, W, rh); } const col = m.pb ? HOT : INK, cap = rh * .98; x.font = big(200); const nw = x.measureText(m.name).width / 200, lw = x.measureText(l).width / 200, gap = 44, n = Math.min(cap, (960 - gap) / (nw + lw)); const by = y + rh / 2 + n * .35; if (!m.pb && !(i && M[i - 1].pb)) { x.fillStyle = INK; x.fillRect(60, y - 2, 960, 4); } if (m.pb) put(x, 'New best', 62, y + 36, txt(30, 700), col); const dy = m.pb ? 14 : 0; put(x, m.name, 60, by + dy, big(n), col); put(x, l, 1020, by + dy, big(n), col, 'right'); });
    if (!M[M.length - 1].pb) { x.fillStyle = INK; x.fillRect(60, y1 - 2, 960, 4); }
    const f = d.sets + ' sets, RPE ' + (d.rpe || '-') + ', ' + num(d.total) + ' kg moved'; put(x, f, 60, 1712, big(fit(x, f, 96, 960)), INK); logo(x, 56, 1782, 1.1, INK, INK); return c;
  }

  /* 4. The bar: every set is a plate on one long bar, in the order he did them. The wider the plate, the heavier the set */
  function plates(d) {
    const [c, x] = page(PAPER); put(x, d.title, 60, 220, big(fit(x, d.title, 124, 960)), INK); put(x, when(d) + '. Every plate is one set.', 62, 284, txt(35), '#4A555C');
    const M = d.moves, N = M.reduce((a, m) => a + m.sets.length, 0), y0 = 350, y1 = 1650, gap = 34, ph = (y1 - y0 - gap * (M.length - 1)) / N, max = Math.max(...M.flatMap((m) => m.sets.map((s) => +s.kg || 0)), 1), cx = 610;
    x.fillStyle = '#8C98A0'; x.beginPath(); x.roundRect(cx - 11, y0 - 34, 22, y1 - y0 + 68, 11); x.fill(); let y = y0;
    M.forEach((m) => { const h = ph * m.sets.length, t = top(m); m.sets.forEach((s, i) => { const w = +s.kg ? 74 + 270 * (+s.kg) / max : 52; x.fillStyle = m.pb && s === t ? HOT : +s.kg ? INK : '#5C6870'; x.beginPath(); x.roundRect(cx - w / 2, y + i * ph + 2, w, ph - 4, Math.min(9, ph / 3)); x.fill(); });
      x.font = txt(34, 700); const L = wrap(x, m.name, 330), my = y + h / 2 - (L.length - 1) * 19 + 12; L.forEach((q, i) => put(x, q, 60, my + i * 38, txt(34, 700), INK)); put(x, load(t), 1020, y + h / 2 + 16, big(48), m.pb ? '#C8351C' : INK, 'right'); if (m.pb) put(x, 'New best', 1020, y + h / 2 + 52, txt(28, 700), '#C8351C', 'right'); y += h + gap; });
    put(x, num(d.total) + ' kg moved', 60, 1764, big(84), INK); put(x, d.rpe ? 'Average RPE ' + d.rpe : '', 1020, 1762, txt(38, 700), INK, 'right'); logo(x, 56, 1804, 1, INK, HOT); return c;
  }

  /* 5. The whole session: every set he did, darker orange the harder it was */
  function grid(d) {
    const [c, x] = page(BG); put(x, d.title, 60, 214, big(fit(x, d.title, 118, 960)), '#FFFFFF'); put(x, when(d), 62, 272, txt(36), SOFT);
    [[String(d.sets), 'sets'], [String(d.rpe || '-'), 'average RPE'], [num(d.total), 'kg moved']].forEach(([v, l], i) => { const a = [60, 272, 590][i]; put(x, v, a, 400, big(104), '#FFFFFF'); x.font = big(104); put(x, l, a + x.measureText(v).width + 14, 400, txt(32), SOFT); });
    const M = d.moves, y0 = 444, y1 = d.also.length ? 1660 : 1740, rh = (y1 - y0) / M.length, heat = { 6: '#5B3029', 7: '#8A3D30', 8: '#C4503C', 9: HOT, 10: '#FF9A86' };
    M.forEach((m, i) => { const y = y0 + i * rh, n = Math.max(4, m.sets.length), w = (960 - (n - 1) * 10) / n, ch = rh - 66; put(x, m.name, 60, y + 34, txt(34, 700), '#FFFFFF'); if (m.pb) put(x, 'New best', 1020, y + 34, txt(32, 700), '#FF8E78', 'right');
      m.sets.forEach((s, j) => { const a = 60 + j * (w + 10), v = heat[Math.round(+s.rpe)] || '#2A343A', dk = +s.rpe >= 9; x.fillStyle = v; x.beginPath(); x.roundRect(a, y + 48, w, ch, 14); x.fill(); const t = load(s); put(x, t, a + w / 2, y + 48 + ch / 2 + 15, big(fit(x, t, 44, w - 20)), dk ? INK : '#FFFFFF', 'center'); }); });
    if (d.also.length) { x.font = txt(32); const L = wrap(x, 'Also done: ' + d.also.join(', '), 960); L.slice(0, 2).forEach((q, i) => put(x, q, 60, 1700 + i * 42, txt(32), SOFT)); }
    logo(x, 56, 1800, 1, '#FFFFFF', HOT); ['7', '8', '9'].forEach((v, i) => { x.fillStyle = heat[v]; x.beginPath(); x.roundRect(812 + i * 72, 1803, 62, 38, 10); x.fill(); put(x, v, 843 + i * 72, 1833, big(32), v === '9' ? INK : '#FFFFFF', 'center'); }); put(x, 'RPE', 798, 1832, txt(30, 600), SOFT, 'right'); return c;
  }
  G.PetroShare = { LOOKS: [['body', 'Muscles worked', body], ['field', 'On your field', field], ['poster', 'The poster', poster], ['plates', 'Every set a plate', plates], ['grid', 'The whole session', grid]], draw: (k, d) => { const l = G.PetroShare.LOOKS.find((q) => q[0] === k); return l && l[2](d); } };
})(window);
