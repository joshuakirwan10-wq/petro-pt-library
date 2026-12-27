/* The picture at the end of a workout. 1080 x 1920, the size of a phone story. Five looks, drawn from the same numbers.
   d: { title, date, week, day, session, moves: [{ name, sets: [{ kg, reps, rpe }], pb }], also: [names], total, sets, rpe, p1: [muscles], p2: [muscles], who, field, cut, P } */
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

  /* ---------- fat loss: a real gym photo with the client's own numbers built into it ----------
     d.im holds the pictures: { bg, cut }. cut is the person on their own, so letters can stand behind them. d.session: [this one, how many in the block] */
  const cover = (x, im) => { const s = Math.max(W / im.width, H / im.height); x.drawImage(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s); };
  const fade = (x, y0, y1, a) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(13,17,20,0)'); g.addColorStop(1, 'rgba(13,17,20,' + a + ')'); x.fillStyle = g; x.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)); if (y1 > y0) { x.fillStyle = 'rgba(13,17,20,' + a + ')'; x.fillRect(0, y1, W, H - y1); } };
  const did = (d, j) => d.sets + (d.sets === 1 ? ' set' : ' sets') + (d.total > 0 ? j + num(d.total) + ' kg moved' : '');
  // letters with real depth. lit: which side the light comes from
  function solid(x, t, cx, base, f, o) {
    x.save(); x.font = big(f); x.textAlign = 'center'; const D = o.depth || 26, sx = (o.sx || 0);
    for (let i = D; i > 0; i--) { x.fillStyle = i > D * .7 ? '#34100A' : i > D * .35 ? '#571C11' : '#7C2A1B'; x.fillText(t, cx + sx * i, base - i * (o.up || 1.1)); }
    const w = x.measureText(t).width, g = o.lit ? x.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0) : x.createLinearGradient(0, base - f * .72, 0, base); g.addColorStop(0, o.a || '#FF8E74'); g.addColorStop(.5, o.b || HOT); g.addColorStop(1, o.c || '#D8462F'); x.fillStyle = g; x.fillText(t, cx, base); x.restore(); return w;
  }
  // the three lines at the bottom of a photo
  function foot(x, d, y, one) { const l = one || d.title; put(x, l, 60, y, big(fit(x, l, 104, 960)), '#FFFFFF'); put(x, did(d, ', ') + (d.rpe ? ', RPE ' + d.rpe : ''), 62, y + 62, txt(38, 600), '#E3E9EC'); logo(x, 56, y + 116, 1, '#FFFFFF', HOT); put(x, 'Session ' + d.session[0], 1020, y + 146, txt(34, 700), '#FFFFFF', 'right'); }

  /* 1. Done: walking out, with the word standing on the gym floor in front of the wall */
  function done(d) {
    const [c, x] = page(BG); cover(x, d.im.bg); const base = d.who === 'woman' ? 1262 : 1352, t = 'Done', f = fit(x, t, 640, 985);
    { const L = document.createElement('canvas'); L.width = W; L.height = 260; const q = L.getContext('2d'); q.translate(0, base * 2 - base + 4); q.scale(1, -1); q.translate(0, 0); q.font = big(f); q.textAlign = 'center'; const g = q.createLinearGradient(40, 0, 1040, 0); g.addColorStop(0, '#FF7A58'); g.addColorStop(1, '#7A2214'); q.fillStyle = g; q.fillText(t, 540, base); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'destination-in'; const h = q.createLinearGradient(0, 0, 0, 230); h.addColorStop(0, 'rgba(0,0,0,.34)'); h.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = h; q.fillRect(0, 0, W, 260); x.drawImage(L, 0, base); }
    const sh = x.createLinearGradient(0, base - 30, 0, base + 70); sh.addColorStop(0, 'rgba(5,6,7,0)'); sh.addColorStop(.3, 'rgba(5,6,7,.75)'); sh.addColorStop(1, 'rgba(5,6,7,0)'); x.fillStyle = sh; x.fillRect(30, base - 30, 1020, 100);
    solid(x, t, 540, base, f, { depth: 30, sx: .5, up: .9, lit: 1, a: '#FF8D68', b: '#E4553D', c: '#7E2517' }); x.drawImage(d.im.cut, 0, 0, W, H);
    fade(x, 1430, 1640, .8); foot(x, d, 1650); return c;
  }

  /* 2. The board: today's session in chalk, a tally for every session in the block */
  function board(d) {
    const [c, x] = page(BG); cover(x, d.im.bg); const L = document.createElement('canvas'); L.width = W; L.height = H; const q = L.getContext('2d'), hand = (n) => n + 'px "Covered By Your Grace", "Gochi Hand", cursive', head = (n) => '700 ' + n + 'px "Cabin Sketch", "Covered By Your Grace", cursive', chalk = '#F1EFE8', orange = '#FF8A5C';
    let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, wob = () => (rnd() - .5) * .016;
    const line = (t, a, y, f, col, al) => { q.save(); q.translate(a, y); q.rotate(wob()); q.font = f; q.fillStyle = col; q.textAlign = al || 'left'; q.fillText(t, 0, 0); q.restore(); };
    q.font = head(100); let n = 118; const wt = q.measureText(d.title).width / 100; n = Math.min(n, 850 / wt); line(d.title, 540, 235, head(n), chalk, 'center'); q.strokeStyle = chalk; q.lineCap = 'round'; const rule = (a, b, y, w) => { q.lineWidth = w; q.beginPath(); q.moveTo(a, y + 4); q.bezierCurveTo(a + (b - a) * .3, y - 5, a + (b - a) * .7, y + 7, b, y - 2); q.stroke(); }; rule(130, 950, 272, 6);
    const M = d.moves.slice(0, 8), y0 = 372, rh = Math.min(132, 730 / M.length); M.forEach((m, i) => { const y = y0 + i * rh, s = load(top(m)); q.font = hand(70); let f = 70; const nw = q.measureText(m.name).width, sw = q.measureText(s).width, tag = m.pb ? 190 : 0; f = Math.min(70, 70 * 836 / (nw + sw + 40 + tag)); line(m.name, 122, y, hand(f), m.pb ? orange : chalk); line(s, 958, y, hand(f), m.pb ? orange : chalk, 'right'); if (m.pb) { q.font = hand(f); const w = q.measureText(s).width; q.strokeStyle = orange; q.lineWidth = 6; q.beginPath(); q.ellipse(958 - w / 2, y - f * .3, w / 2 + 30, f * .66, -.03, .3, 6.75); q.stroke(); q.strokeStyle = chalk; line('new best', 958 - w - 42, y, hand(f * .72), orange, 'right'); } });
    const by = y0 + (M.length - 1) * rh + 66; rule(130, 950, by, 5); line(did(d, ',  '), 540, by + 86, hand(82), chalk, 'center');
    if ((d.also || []).length && by < 1090) { const a = 'and ' + d.also.slice(0, 3).join(', ').toLowerCase(); q.font = hand(54); line(a, 540, by + 160, hand(Math.min(54, 54 * 830 / q.measureText(a).width)), chalk, 'center'); }
    // five bar gates
    const k = d.session[0], ty = Math.max(by + 168, 1312), step = Math.min(27, 800 / Math.ceil(k / 5) / 6.4), hgt = Math.min(92, step * 3.4), wAll = Math.ceil(k / 5) * step * 6.2 - step * 2; let a = 540 - wAll / 2; q.lineWidth = Math.max(4, step * .28); for (let i = 0; i < k; i++) { const g = Math.floor(i / 5), j = i % 5, gx = a + g * step * 6.2, last = i === k - 1; q.strokeStyle = last ? orange : chalk; q.beginPath(); if (j < 4) { const e = (rnd() - .5) * 8; q.moveTo(gx + j * step + e, ty); q.lineTo(gx + j * step - e * .4, ty + hgt); } else { q.moveTo(gx - step * .7, ty + hgt * .82); q.lineTo(gx + step * 3.7, ty + hgt * .16); } q.stroke(); }
    line('session ' + k, 540, ty + hgt + 66, hand(54), chalk, 'center');
    // chalk skips over the board: knock small gaps out of every stroke
    const I = q.getImageData(0, 0, W, H), p = I.data; let v = 0; for (let i = 3; i < p.length; i += 4) { if (!p[i]) continue; const z = rnd(); v = v * .6 + z * .4; p[i] = p[i] * (z < .1 ? .25 : v < .34 ? .55 : .93); } q.putImageData(I, 0, 0);
    x.save(); x.globalAlpha = .12; x.drawImage(L, 3, 3); x.drawImage(L, -3, 2); x.restore(); x.drawImage(L, 0, 0); logo(x, 330, 1640, .95, '#DDE3E6', HOT); return c;
  }

  /* 3. The sign: the heaviest set of the day in neon over the bench */
  function sign(d) {
    const [c, x] = page(BG); cover(x, d.im.bg); const m = d.moves.find((q) => q.pb) || d.moves.reduce((a, q) => (!a || +top(q).kg > +top(a).kg ? q : a), null), s = top(m), t = +s.kg ? kg(+s.kg) + ' kg' : s.reps + ' reps', N = (n) => n + 'px "Tilt Neon", "Barlow Condensed", sans-serif';
    const tube = (t, y, n, w, hot, core) => { x.save(); x.font = N(n); const q = x.measureText(t).width; if (q > w) { n = n * w / q; x.font = N(n); } x.textAlign = 'center'; x.fillStyle = 'rgba(0,0,0,.45)'; x.fillText(t, 552, y + 14); x.globalCompositeOperation = 'lighter'; for (const [b, a] of [[90, .9], [44, .8], [18, .9]]) { x.shadowColor = hot; x.shadowBlur = b; x.globalAlpha = a; x.fillStyle = hot; x.fillText(t, 540, y); } x.restore(); x.save(); x.font = N(n); x.textAlign = 'center'; x.fillStyle = hot; x.fillText(t, 540, y); x.lineWidth = Math.max(2, n * .012); x.strokeStyle = core; x.globalAlpha = .9; x.shadowColor = core; x.shadowBlur = 10; x.fillStyle = core; x.globalAlpha = .55; x.fillText(t, 540, y); x.restore(); };
    tube(t, 870, 340, 800, '#FF4A24', '#FFD9C8'); tube(m.name, 1010, 92, 780, '#8FB4C8', '#FFFFFF'); if (m.pb) tube('New best', 520, 96, 700, '#8FB4C8', '#FFFFFF');
    // the sign in the shine of the floor
    x.save(); x.globalCompositeOperation = 'lighter'; x.translate(540, 1500); x.scale(1, -.9); x.globalAlpha = .06; x.font = N(300); x.textAlign = 'center'; x.fillStyle = '#FF4A24'; x.shadowColor = '#FF4A24'; x.shadowBlur = 60; x.fillText(t, 0, 0); x.restore();
    fade(x, 1400, 1660, .82); foot(x, d, 1650); return c;
  }

  /* 4. The plate: the day pressed into the iron */
  function iron(d) {
    const [c, x] = page(BG); cover(x, d.im.bg); const cx = 527, cy = 1018;
    // text on a circle. down: reads along the bottom
    const arc = (t, r, n, mid, down, col, w) => { x.save(); x.font = big(n, w); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const W1 = Array.from(t).map((q) => x.measureText(q).width + n * .035), all = W1.reduce((a, b) => a + b, 0) / r; let a = mid - (down ? -1 : 1) * all / 2; Array.from(t).forEach((q, i) => { const h = W1[i] / r / 2; a += (down ? -1 : 1) * h; x.save(); x.translate(cx + Math.sin(a) * r, cy - Math.cos(a) * r); x.rotate(down ? a + Math.PI : a); const o = down ? n * .7 : 0; x.fillStyle = 'rgba(0,0,0,.75)'; for (let k = 7; k > 0; k--) { const u = down ? a + Math.PI : a; x.fillText(q, (Math.cos(u) + Math.sin(u)) * k, o + (Math.cos(u) - Math.sin(u)) * k); } { const u = down ? a + Math.PI : a; x.fillStyle = 'rgba(255,214,196,.8)'; x.fillText(q, -(Math.cos(u) + Math.sin(u)) * 2, o - (Math.cos(u) - Math.sin(u)) * 2); } x.fillStyle = col; x.fillText(q, 0, o); x.restore(); a += (down ? -1 : 1) * h; }); x.restore(); };
    const t = d.total > 0 ? num(d.total) + ' kg' : d.sets + ' sets'; arc(t, 264, 138, 0, false, HOT); arc(d.total > 0 ? d.sets + ' sets' : 'Session ' + d.session[0], 264, 116, Math.PI, true, '#E9E4DC'); arc(d.date, 424, 54, 0, false, '#CFC9C0', 700);
    put(x, 'Done.', 60, 250, big(200), '#FFFFFF'); put(x, d.title, 62, 330, big(fit(x, d.title, 76, 900)), '#FFFFFF'); put(x, 'Week ' + d.week + ', session ' + d.session[0], 64, 388, txt(38), '#D6DCDF');
    fade(x, 1560, 1760, .72); logo(x, 56, 1760, 1.1, '#FFFFFF', HOT); return c;
  }

  /* 5. Your photo: the client's own picture from the gym, with the kilos standing behind them */
  function me(d) {
    const [c, x] = page(BG); cover(x, d.im.bg); x.save(); x.globalCompositeOperation = 'multiply'; const mg = x.createRadialGradient(540, 620, 120, 540, 760, 1250); mg.addColorStop(0, '#B9A79E'); mg.addColorStop(.5, '#6B6A6E'); mg.addColorStop(1, '#23282D'); x.fillStyle = mg; x.fillRect(0, 0, W, H); x.restore();
    const k = document.createElement('canvas'); k.width = 108; k.height = 192; const kx = k.getContext('2d', { willReadFrequently: true }); kx.drawImage(d.im.cut, 0, 0, 108, 192); const p = kx.getImageData(0, 0, 108, 192).data; let head = 60; out: for (let y = 0; y < 192; y++) { let n = 0; for (let q = 0; q < 108; q++) if (p[(y * 108 + q) * 4 + 3] > 140) n++; if (n > 3) { head = y; break out; } }
    const t = d.total > 0 ? num(d.total) : 'Done', f = fit(x, t, 560, 990), base = Math.max(f * .72 + 70, Math.min(900, head * 10 + 175));
    x.save(); x.globalAlpha = .4; x.font = big(f); x.textAlign = 'center'; x.fillStyle = '#05070A'; x.fillText(t, 560, base + 22); x.restore(); solid(x, t, 540, base, f, { depth: 26, up: 1.2 }); x.drawImage(d.im.cut, 0, 0, W, H);
    fade(x, 1240, 1560, .9); foot(x, d, 1610); return c;
  }
  G.PetroShare = { RUGBY: ['field', 'On your field', field], LOOKS: [['done', 'Walk out', done], ['board', 'The chalkboard', board], ['sign', 'The sign', sign], ['iron', 'The plate', iron], ['me', 'Your own photo', me]], draw: (k, d) => { const l = [G.PetroShare.RUGBY].concat(G.PetroShare.LOOKS).find((q) => q[0] === k); return l && l[2](d); } };
})(window);
