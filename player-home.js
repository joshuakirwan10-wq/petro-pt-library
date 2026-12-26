/* A rugby player's own home screen: his photo on his own field, his name standing on the grass.
   Every answer brings him closer, from 50 metres out to a try. Miss sessions and his name starts to fall over.
   index.html loads this file only for a player who has a home screen. A = what it needs from the app, P = his name, number and pictures. */
(function (G) {
  'use strict';
  const HK = 'petro-home', S = [.17, .24, .335, .46, .61, .79, .99], BIG = ['50', '40', '30', '22', '10', '5', 'Try'];
  const DAYN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const OPEN = { sleep: 'sleep', body: 'body', warm: 'warm up', session: 'session', hard: 'effort', cool: 'cool down' };
  const CSS = `
  html.ph-on, html.ph-on body { overflow: hidden; background: #0D1114; }
  html.ph-on body > *:not(#ph) { display: none !important; }
  #ph { position: fixed; inset: 0; z-index: 50; background: #0D1114; color: #FFFFFF; font-family: Barlow, Arial, sans-serif; }
  #ph .ph-in { position: relative; height: 100%; max-width: 480px; margin: 0 auto; display: flex; flex-direction: column; overflow: hidden; }
  #ph canvas { position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: block; }
  #ph header { position: relative; display: flex; justify-content: space-between; align-items: flex-start; padding: calc(20px + env(safe-area-inset-top)) 22px 0; }
  #ph p, #ph h1 { margin: 0; }
  #ph .ph-big { font: 800 88px/.8 "Barlow Condensed", Arial, sans-serif; }
  #ph .ph-big span { font: 700 18px Barlow, Arial, sans-serif; padding-left: 8px; }
  #ph .ph-who { font-size: 18px; font-weight: 700; text-align: right; }
  #ph main { position: relative; margin: auto 0 0; padding: 0 22px 6px; width: auto; max-width: none; display: block; }
  #ph .ph-top { display: flex; justify-content: space-between; align-items: center; font-size: 16px; font-weight: 700; color: #C9D2D7; min-height: 24px; }
  #ph .ph-undo { border: 0; background: none; color: #FFFFFF; font: 700 16px Barlow, Arial, sans-serif; text-decoration: underline; text-underline-offset: 3px; padding: 10px 0 10px 16px; margin: -10px 0; cursor: pointer; }
  #ph h1 { font: 800 clamp(40px, 12.6vw, 54px)/1 "Barlow Condensed", Arial, sans-serif; letter-spacing: 0; text-transform: none; color: #FFFFFF; }
  #ph .ph-sub { margin: 3px 0 14px; font-size: 17px; font-weight: 600; line-height: 1.3; }
  #ph .ph-b { display: grid; grid-template-columns: 1.25fr 1fr; gap: 10px; }
  #ph .ph-b.one { grid-template-columns: 1fr; }
  #ph .ph-b button { min-height: 62px; border-radius: 31px; font: 700 18px Barlow, Arial, sans-serif; padding: 0 10px; cursor: pointer; border: 2px solid #FFFFFF; background: rgba(13,17,20,.35); color: #FFFFFF; }
  #ph .ph-b button.go { border-color: #FF6A50; background: #FF6A50; color: #14181B; }
  #ph nav { position: relative; display: flex; padding: 6px 8px calc(8px + env(safe-area-inset-bottom)); }
  #ph nav button { flex: 1; min-height: 48px; border: 0; background: none; color: #C9D2D7; font: 600 16px Barlow, Arial, sans-serif; padding: 0; cursor: pointer; }
  #ph nav button[aria-current] { color: #FFFFFF; font-weight: 700; }
  #ph button:focus-visible { outline: 3px solid #FFFFFF; outline-offset: 2px; }
  @media (max-height: 640px) { #ph .ph-big { font-size: 68px; } #ph h1 { font-size: 40px; } #ph .ph-b button { min-height: 54px; } }`;
  const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  function mount(P, A) {
    let root, cv, V = null, im = null, on = false, last = 0, wait = false, shown = '', open = false;
    const n = Array.from(P.name).length, L = Array(n).fill(0), Sp = Array(n).fill(0), W = Array(n).fill(0), v = { s: .12, m: 0, d: 0, g: 0, l: 0 };
    let bits = [], lag = 0;
    const mem = () => { const r = A.get(HK, {}); return r.date === A.dayOf() ? r : { date: A.dayOf(), ack: r.ack || '' }; };
    const keep = (f) => A.put(HK, Object.assign(mem(), f));

    /* ---------- where is he today ---------- */
    function missed() { // sessions in a row, the newest first. A rest day never counts
      const out = [], now = new Date(); now.setHours(12, 0, 0, 0);
      for (let i = 1; i <= 21; i++) {
        const x = new Date(now); x.setDate(x.getDate() - i);
        const p = A.slot(x); if (p === null) break; if (!p) continue;
        if (A.done(p.week, p.n)) break;
        out.push({ date: A.dayOf(x), day: DAYN[x.getDay()], n: p.n, now: p.now, yday: i === 1 });
      }
      return out;
    }
    function look() {
      const m = mem(), t = new Date(), h = t.getHours() + t.getMinutes() / 60, tn = A.today(), sess = tn ? A.session(tn) : null, rd = A.ready();
      const done = !!sess && A.doneToday(tn), miss = done ? [] : missed(), ack = !!miss.length && m.ack === miss[0].date;
      const has = { sleep: !!rd.sleep, body: !!rd.legs, warm: !!m.warm || done, session: done, hard: !!m.hard, cool: !!m.cool };
      const keys = sess ? ['sleep', 'body', 'warm', 'session', 'hard', 'cool'] : ['sleep', 'body'], left = keys.filter((k) => !has[k]), k = keys.length - left.length;
      const at = sess ? k : [0, 3, 6][k], hi = P.hi, g = { s: S[at], m: 0, d: 0, g: 1, l: at, f: 0 };
      const o = { big: BIG[at], unit: at < 6 ? 'metres to go' : '', undo: (m.log || []).length > 0, g, goal: g };
      if (miss.length && !(miss.length > 2 && ack)) g.f = Math.min(3, n - 1, miss.length);
      if (miss.length && !ack) {
        const c = miss.length, a = miss[0], can = miss.find((x) => x.now), name = a.yday ? 'Yesterday' : a.day;
        o.big = String(c); o.unit = c === 1 ? 'session missed' : 'sessions missed'; o.undo = false; g.l = 0;
        const back = ['Didn’t train', () => keep({ ack: a.date })];
        if (c > 2) { Object.assign(g, { s: .1, m: 1, d: .4, g: 0 }); return Object.assign(o, { top: cap(c < 10 ? ['three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][c - 3] : String(c)) + ' sessions in a row', q: 'Where are you, ' + hi + '?', sub: 'Tell me what’s in the way and we’ll fix it.', a: ['I’m back', () => keep({ ack: a.date, back: 1 })], b: ['Message me', () => A.message('Hi Josh, I have missed a few sessions. ')] }); }
        Object.assign(g, { s: S[0], m: c === 1 ? .62 : .8, d: .22 });
        o.top = name === 'Yesterday' ? 'Before you start today' : 'Since your last session';
        o.q = c === 1 ? name + ' is empty.' : 'Two are empty.';
        o.sub = (c === 1 ? '' : miss[1].day + ' and ' + a.day + '. ') + (can ? (c === 1 ? 'Trained but forgot to log it? Do it now and the letter stands up again.' : 'Trained but forgot to log it? Do it now and the letters stand up again.') : 'Last week is closed. Start again today.');
        if (can) { o.a = ['Log ' + (can.yday ? 'yesterday' : can.day), () => A.train(can.n)]; o.b = back; } else o.a = ['Start today', back[1]];
        return o;
      }
      const about = sess ? sess.name + ', about ' + sess.mins + ' minutes.' : '';
      if (!left.length) return Object.assign(o, { top: 'Good work, ' + hi, q: 'Full day.', sub: sess ? 'Everything is in. Go again tomorrow.' : 'Rest day. Easy walk, mobility and sleep.', a: ['My progress', () => A.progress()], b: ['Change answers', () => wipe()] });
      const fin = ['Finish my day', () => keep({ eve: 'on' })];
      if (sess && !done && h >= 17 && m.eve !== 'on') {
        const late = h >= 20.5; Object.assign(g, late || m.eve === 'off' ? { m: .45, d: .6 } : { m: .3, d: .34 });
        if (m.eve === 'off') return Object.assign(o, { undo: false, top: 'Closed for tonight', q: 'Rest up.', sub: 'Changed your mind? It’s open until midnight.', a: fin });
        if (late) return Object.assign(o, { top: 'Before you switch off', q: 'Don’t stop on the ' + BIG[at] + '.', sub: cap(list(left.map((x) => OPEN[x]))) + (left.length > 1 ? ' are' : ' is') + ' still open.', a: fin, b: ['Not today', () => keep({ eve: 'off' })] });
        return Object.assign(o, { top: k ? 'Your session is still open' : 'Nothing logged yet today', q: 'Still to train?', sub: about, a: ['Open my session', () => A.train(tn)], b: ['Not yet', () => keep({ eve: 'on' })] });
      }
      const hr = t.getHours(), hello = (sess ? (hr < 12 ? 'Morning, ' : hr < 17 ? 'Afternoon, ' : 'Evening, ') : 'Rest day, ') + hi;
      o.top = m.back && !k ? 'Good to have you back' : k ? (sess ? ['', 'One in, five to go', 'Two in, four to go', 'Half way there', 'Four in, two to go', 'Last one'][k] : 'One in, one to go') : hello;
      const yes = (x, val) => () => { if (x === 'sleep') A.setReady('sleep', val); else if (x === 'body') A.setReady('legs', val); else keep({ [x]: val }); keep({ log: (mem().log || []).concat(x) }); };
      const x = left[0], later = ['Not yet', () => { wait = true; }];
      const Q = {
        sleep: ['Slept well?', m.back && !k ? 'Forget the days you missed. Today is what counts.' : 'Last night, honestly.', ['Slept well', yes('sleep', 4)], ['Not great', yes('sleep', 2)]],
        body: ['How’s the body?', sess ? 'Be honest, it goes with your workout.' : 'Rest day. Easy walk, mobility and sleep.', ['Ready to go', yes('body', 4)], ['Heavy legs', yes('body', 2)]],
        warm: ['Warm up done?', 'About 10 minutes, before your first set.', ['Done', yes('warm', 1)], later],
        session: ['Session done?', about + ' Submit it and I’ll bring you closer.', ['Open my session', () => A.train(tn)], ['Not yet', later[1]]],
        hard: ['How hard was it?', 'The whole session, honestly.', ['Hard, but good', yes('hard', 1)], ['Too much', yes('hard', 2)]],
        cool: ['Cooled down?', '5 minutes, then you’re finished.', ['Done', yes('cool', 1)], ['Skipped it', yes('cool', 2)]],
      }[x];
      return Object.assign(o, { q: Q[0], sub: wait ? 'No rush. It stays here until it’s done.' : Q[1], a: Q[2], b: Q[3] });
    }
    function wipe() { A.setReady('sleep', 0); A.setReady('legs', 0); keep({ warm: 0, hard: 0, cool: 0, log: [] }); }
    function undo() { const l = (mem().log || []).slice(), x = l.pop(); if (!x) return; if (x === 'sleep') A.setReady('sleep', 0); else if (x === 'body') A.setReady('legs', 0); else keep({ [x]: 0 }); keep({ log: l }); wait = false; paint(); }

    /* ---------- the screen ---------- */
    function build() {
      const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      const f = document.createElement('link'); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@800&family=Barlow:wght@600;700&display=swap'; document.head.appendChild(f);
      root = document.createElement('div'); root.id = 'ph'; root.setAttribute('role', 'region'); root.setAttribute('aria-label', 'Your home screen');
      root.innerHTML = '<div class="ph-in"><canvas role="img"></canvas><header><p class="ph-big"></p><p class="ph-who"></p></header><main><p class="ph-top"><span></span><button type="button" class="ph-undo">Undo</button></p><h1 aria-live="polite"></h1><p class="ph-sub"></p><div class="ph-b"><button type="button" class="go"></button><button type="button"></button></div></main><nav aria-label="App"></nav></div>';
      cv = root.querySelector('canvas'); cv.setAttribute('aria-label', P.alt || P.name);
      root.querySelector('.ph-who').textContent = P.pos + (P.no ? ', ' + P.no : '');
      root.querySelector('.ph-undo').addEventListener('click', undo);
      const bs = root.querySelectorAll('.ph-b button'); let hot = 0;
      bs.forEach((b, i) => b.addEventListener('click', () => { const x = V && (i ? V.b : V.a); if (!x || Date.now() - hot < 320) return; hot = Date.now(); const w = wait; wait = false; x[1](); if (w && wait) wait = true; paint(); }));
      const nav = root.querySelector('nav'), N = [['Today', null], ['Train', () => A.train(0)]].concat(A.food ? [['Food', A.food]] : [], [['Progress', A.progress], ['Moves', A.moves]]);
      N.forEach(([t, go]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (go) b.addEventListener('click', go); else b.setAttribute('aria-current', 'page'); nav.appendChild(b); });
      window.addEventListener('resize', () => { if (open) kick(); });
      document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (shown !== A.dayOf() && A.free()) show(); else if (open) paint(); });
      setInterval(() => { if (open && !document.hidden) paint(); }, 60000);
    }
    function paint() {
      if (!open) return; V = look(); shown = A.dayOf();
      const $ = (s) => root.querySelector(s), big = $('.ph-big'); big.textContent = V.big; if (V.unit) { const s = document.createElement('span'); s.textContent = V.unit; big.appendChild(s); }
      $('.ph-top span').textContent = V.top; $('.ph-undo').hidden = !V.undo; const h1 = $('h1'); if (h1.textContent !== V.q) h1.textContent = V.q; $('.ph-sub').textContent = V.sub;
      const b = root.querySelectorAll('.ph-b button'); b[0].textContent = V.a[0]; b[1].hidden = !V.b; b[1].textContent = V.b ? V.b[0] : ''; $('.ph-b').classList.toggle('one', !V.b);
      kick();
    }
    function show() {
      if (!root) build(); if (!root.isConnected) document.body.appendChild(root);
      open = true; wait = false; document.documentElement.classList.add('ph-on'); window.scrollTo(0, 0); v.s = .12; v.g = 0; paint();
    }
    function hide() { if (!open) return; open = false; document.documentElement.classList.remove('ph-on'); root.remove(); window.dispatchEvent(new Event('resize')); }

    /* ---------- the picture ---------- */
    function kick() { if (on || !im || !open) return; on = true; last = 0; requestAnimationFrame(loop); }
    function loop(t) {
      if (!open) { on = false; return; }
      const dt = last ? Math.min(40, t - last) : 16; last = t; const g = V.goal, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; let busy = false;
      for (const [k, tau] of [['s', 420], ['m', 480], ['d', 480], ['g', 200], ['l', 300]]) { const d = g[k] - v[k]; if (still || Math.abs(d) < .003) v[k] = g[k]; else { v[k] += d * (1 - Math.exp(-dt / tau)); busy = true; } }
      lag = Math.min(1, Math.abs(g.s - v.s) * 5);
      for (let k = 0; k < n; k++) {
        const down = k >= n - g.f;
        if (still) { L[k] = down ? 1 : 0; continue; }
        if (down) {
          if (L[k] === 0 && Sp[k] === 0) { W[k] += dt; if (W[k] < 520 + (n - 1 - k) * 230) { busy = true; continue; } } // the last letter goes first
          if (L[k] < 1 || Sp[k]) { Sp[k] += .0000105 * dt * (.25 + L[k]); let b = L[k] + Sp[k] * dt; if (b > 1) { b = 1; if (Sp[k] > .0009) puff(k); Sp[k] *= -.26; if (Math.abs(Sp[k]) < .0005) Sp[k] = 0; } L[k] = b; busy = true; }
        } else { W[k] = 0; if (L[k] > 0) { Sp[k] = 0; const b = L[k] - Math.max(.0006, L[k] * .0052) * dt; L[k] = b < .004 ? 0 : b; busy = true; } else Sp[k] = 0; }
      }
      if (lag > .15 && v.g > .5 && Math.random() < .8) { const y = 371 + 516 * v.s; for (let i = 0; i < 2; i++) bits.push({ x: 197 + (Math.random() - .5) * 120 * v.s, y, vx: (Math.random() - .5) * .22 * v.s, vy: -(.12 + Math.random() * .3) * v.s, s: (2 + Math.random() * 5) * v.s, a: 0, l: 420 + Math.random() * 300, c: ['#5E7A22', '#8CA83A', '#4A3A1E'][Math.random() * 3 | 0] }); }
      bits = bits.filter((b) => (b.a += dt) < b.l); bits.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += .0009 * dt; });
      const box = cv.parentElement.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.round(box.width * dpr), h = Math.round(box.height * dpr);
      if (w && h) { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const x = cv.getContext('2d'), z = w / 390; x.setTransform(z, 0, 0, z, 0, 0); draw(x, t, h / z); }
      if (busy || bits.length) requestAnimationFrame(loop); else on = false;
    }
    function puff(k) { const cx = 16 + (k + .5) * 358 / n; for (let i = 0; i < 16; i++) bits.push({ x: cx + (Math.random() - .5) * 76, y: 400, vx: (Math.random() - .5) * .16, vy: -.05 - Math.random() * .16, s: 2 + Math.random() * 4, a: 0, l: 380 + Math.random() * 300, c: ['#7E9A35', '#5E7A22', '#54452A'][i % 3] }); }
    function draw(x, t, H) {
      const [field, cut] = im, hz = 371, s = v.s, T = Array.from(P.name), ss = Math.max(0, Math.min(1, (s - .17) / .82)), z = 1 + .13 * ss, ks = 1 / (1 + .125 * ss), lift = Math.max(0, (s - .8) / .19), e = lift * lift * (3 - 2 * lift), base = 404 - 112 * e;
      const up0 = -Math.max(0, Math.min(150, (844 - H) * .8)); // a short phone shows the same picture, moved up a little
      x.fillStyle = '#0D1114'; x.fillRect(0, 0, 390, H); x.save(); x.translate(0, up0);
      x.save(); x.translate(195, hz); x.scale(z, z); x.translate(-195, -hz); x.drawImage(field, -3, 0, 395.8, 844); x.fillStyle = 'rgba(13,17,20,.16)'; x.fillRect(-5, 0, 400, hz);
      x.font = '800 196px "Barlow Condensed", Arial, sans-serif'; x.textBaseline = 'alphabetic'; x.textAlign = 'center';
      const nat = T.map((c) => x.measureText(c).width), full = nat.reduce((a, b) => a + b, 0), sx = Math.min(1, 358 / full), wd = nat.map((a) => a * sx * ks); let px = 195 - full * sx * ks / 2;
      const X = wd.map((w) => { const c = px + w / 2; px += w; return c; }), put = (k, cx, y, hy, col) => { x.save(); x.translate(cx, y); x.scale(sx * ks, ks * hy); x.fillStyle = col; x.fillText(T[k], 0, 0); x.restore(); };
      const g = x.createLinearGradient(0, -138, 0, 0); g.addColorStop(0, '#FF8A72'); g.addColorStop(.45, '#FF6A50'); g.addColorStop(1, '#E24F38');
      X.forEach((cx, k) => {
        const a = L[k], hy = Math.max(.2, Math.cos(a * 1.33)), up = 1 - a;
        x.save(); x.globalAlpha = .34 * up * (1 - e * .7); x.translate(cx + 6, 407); x.transform(1, 0, -.16, -.42, 0, 0); x.scale(sx * ks, ks); x.fillStyle = '#0C1405'; x.fillText(T[k], 0, 0); x.restore();
        if (a > .02) { x.save(); x.globalAlpha = .5 * a; x.fillStyle = '#0C1405'; x.beginPath(); x.ellipse(cx, base + 7, wd[k] * .56, 9, 0, 0, 7); x.fill(); x.restore(); }
        const D = Math.round(12 * up + 9 * a);
        for (let i = D; i > 0; i--) { const q = i / D; if (a > .5) put(k, cx, base + 8 - (D - i) * .95 * a, hy, q > .4 ? '#5E1D12' : '#8A3021'); else put(k, cx - (cx - 195) * i * .0032, base - i * .75 * up, hy * (1 - i * .0032), q > .75 ? '#5E1D12' : q > .4 ? '#7E2A1C' : '#9A3725'); }
        put(k, cx, base - (a > .5 ? a : 0), hy, g); if (a > .02) put(k, cx, base - (a > .5 ? a : 0), hy, 'rgba(40,14,8,' + .34 * a + ')');
      });
      [1, 2, 3, 4].forEach((i) => { const y = 516 * S[i] / z + hz, d = y - hz, h = d * .042, lit = Math.max(0, Math.min(1, (v.l - i + .25) * 4)); const line = (c, a) => { x.globalAlpha = a; x.fillStyle = c; x.fillRect(-10, y - h / 2, 420, h); x.save(); x.translate(352 - d * .2, y - h * 1.1); x.scale(1, .55); x.font = '800 ' + d * .5 + 'px "Barlow Condensed", Arial, sans-serif'; x.fillText(BIG[i], 0, 0); x.restore(); }; if (lit < 1) line('#F4F7E8', .42 * (1 - lit)); if (lit > 0) line('#FF6A50', .74 * lit); });
      x.globalAlpha = 1; x.restore();
      if (v.g > .01) {
        const fy = hz + 516 * s, bob = Math.abs(Math.sin(t * .0125)) * 15 * s * lag, cx = 195 + Math.max(2, 78 - s * 95), sh = x.createRadialGradient(0, 0, 1, 0, 0, 100); sh.addColorStop(0, 'rgba(8,14,2,' + .72 * v.g + ')'); sh.addColorStop(1, 'rgba(8,14,2,0)');
        x.save(); x.translate(cx - 30 * s, fy - 6 * s); x.scale(2.3 * s, .34 * s); x.fillStyle = sh; x.beginPath(); x.arc(0, 0, 100, 0, 7); x.fill(); x.restore();
        x.save(); x.globalAlpha = v.g; x.translate(cx, fy - bob); x.rotate(Math.sin(t * .0125) * .022 * lag); x.drawImage(cut, -P.cx * s, (-715 - P.head) * s, P.w * s, P.h * s); x.restore();
      }
      bits.forEach((b) => { x.globalAlpha = Math.min(1, (b.l - b.a) / 200); x.fillStyle = b.c; x.fillRect(b.x, b.y, b.s, b.s * .7); }); x.globalAlpha = 1; x.restore();
      const over = (mode, col, a) => { if (a < .01) return; x.globalCompositeOperation = mode; x.globalAlpha = a; x.fillStyle = col; x.fillRect(0, 0, 390, H); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; };
      over('saturation', '#808080', v.m); over('multiply', '#1C2434', v.d);
      const a = x.createLinearGradient(0, 0, 0, 170); a.addColorStop(0, 'rgba(13,17,20,.7)'); a.addColorStop(1, 'rgba(13,17,20,0)'); x.fillStyle = a; x.fillRect(0, 0, 390, 170);
      const y0 = H - 364, b = x.createLinearGradient(0, y0, 0, y0 + 210); b.addColorStop(0, 'rgba(13,17,20,0)'); b.addColorStop(.6, 'rgba(13,17,20,.82)'); b.addColorStop(1, 'rgba(13,17,20,.97)'); x.fillStyle = b; x.fillRect(0, y0, 390, 364);
    }
    const pic = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
    return Promise.all([pic(P.field), pic(P.cut)]).then((a) => {
      im = a;
      const font = () => document.fonts && document.fonts.load('800 100px "Barlow Condensed"').then(() => { if (open) kick(); }).catch(() => 0);
      return { show: () => { show(); font(); setTimeout(font, 1200); }, hide, refresh: paint, isOpen: () => open };
    });
  }
  G.PetroPlayerHome = { mount };
})(window);
