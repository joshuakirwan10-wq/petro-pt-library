/* A rugby player's own home screen: his photo on his own field, his name standing on the grass.
   Every answer brings him closer, from 50 metres out to a try. Miss sessions and his name starts to fall over.
   index.html loads this file only for a player who has a home screen. A = what it needs from the app, P = his name, number and pictures. */
(function (G) {
  'use strict';
  const HK = 'petro-home', S = [.17, .24, .335, .46, .61, .79, .99], BIG = ['50', '40', '30', '22', '10', '5', 'Try'];
  // a lock goes up in the lineout: metres off the ground instead of metres to the line
  const UP = ['1', '1.5', '2', '2.5', '3', '3.5', 'Won'];
  const DAYN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const CSS = `
  html.ph-on, html.ph-on body { overflow: hidden; background: #0D1114; }
  html.ph-on body > *:not(#ph) { display: none !important; }
  #ph { position: fixed; inset: 0; z-index: 50; background: #0D1114; color: #FFFFFF; font-family: Barlow, Arial, sans-serif; }
  #ph .ph-in { position: relative; height: 100%; max-width: 480px; margin: 0 auto; display: flex; flex-direction: column; overflow: hidden; }
  #ph canvas { position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: block; }
  #ph header { position: relative; display: flex; justify-content: space-between; align-items: flex-start; padding: calc(20px + env(safe-area-inset-top)) 22px 0; }
  #ph p, #ph h1 { margin: 0; }
  #ph .ph-big { font: 800 88px/.8 "Barlow Condensed", Arial, sans-serif; white-space: nowrap; }
  #ph .ph-big span { font: 700 18px Barlow, Arial, sans-serif; padding-left: 8px; }
  #ph .ph-who { font-size: 18px; font-weight: 700; text-align: right; }
  #ph .ph-who small { display: block; font-size: 13px; font-weight: 600; opacity: .85; padding-top: 3px; }
  #ph main { position: relative; margin: auto 0 0; padding: 0 22px 6px; width: auto; max-width: none; display: block; }
  #ph .ph-top { display: flex; justify-content: space-between; align-items: center; font-size: 16px; font-weight: 700; color: #C9D2D7; min-height: 24px; }
  #ph .ph-undo { border: 0; background: none; color: #FFFFFF; font: 700 16px Barlow, Arial, sans-serif; text-decoration: underline; text-underline-offset: 3px; padding: 10px 0 10px 16px; margin: -10px 0; cursor: pointer; }
  #ph h1 { font: 800 clamp(40px, 12.6vw, 54px)/1 "Barlow Condensed", Arial, sans-serif; letter-spacing: 0; text-transform: none; color: #FFFFFF; }
  #ph .ph-sub { margin: 3px 0 14px; font-size: 17px; font-weight: 600; line-height: 1.3; }
  #ph .ph-b { display: grid; grid-template-columns: 1.25fr 1fr; gap: 10px; }
  #ph .ph-b.one { grid-template-columns: 1fr; }
  #ph .ph-b button { min-height: 62px; border-radius: 31px; font: 700 18px Barlow, Arial, sans-serif; padding: 0 10px; cursor: pointer; border: 2px solid #FFFFFF; background: rgba(13,17,20,.35); color: #FFFFFF; }
  #ph .ph-b button.go { border-color: #FF6A50; background: #FF6A50; color: #14181B; }
  #ph .ph-l { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px; }
  #ph .ph-l button { display: flex; align-items: center; gap: 10px; min-height: 54px; padding: 6px 12px; border: 0; border-radius: 16px; background: rgba(43,53,60,.92); color: #FFFFFF; font: 700 17px/1.15 Barlow, Arial, sans-serif; text-align: left; cursor: pointer; }
  #ph .ph-l.many { grid-template-columns: 1fr 1fr 1fr; gap: 6px; } #ph .ph-l.many button { min-height: 48px; padding: 4px 9px; gap: 7px; font-size: 15px; border-radius: 14px; } #ph .ph-l.many button i { width: 20px; height: 20px; } #ph .ph-l.many button svg { width: 11px; height: 11px; }
  #ph .ph-l i { flex: none; width: 26px; height: 26px; border-radius: 50%; border: 2px solid #8C9AA3; display: grid; place-items: center; }
  #ph .ph-l svg { width: 14px; height: 14px; display: none; }
  #ph .ph-l [aria-pressed=true] { background: #FF6A50; color: #14181B; } #ph .ph-l [aria-pressed=true] i { background: #14181B; border-color: #14181B; } #ph .ph-l [aria-pressed=true] svg { display: block; }
  #ph .ph-list .ph-b button { min-height: 54px; border-color: #FFFFFF; background: rgba(13,17,20,.35); color: #FFFFFF; }
  #ph nav { position: relative; display: flex; padding: 6px 8px calc(8px + env(safe-area-inset-bottom)); }
  #ph nav button { flex: 1; min-height: 48px; border: 0; background: none; color: #C9D2D7; font: 600 16px Barlow, Arial, sans-serif; padding: 0; cursor: pointer; }
  #ph nav button[aria-current] { color: #FFFFFF; font-weight: 700; }
  #ph button:focus-visible { outline: 3px solid #FFFFFF; outline-offset: 2px; }
  @media (max-width: 359px) { #ph .ph-l.many { grid-template-columns: 1fr 1fr; } }
  @media (max-height: 640px) { #ph .ph-big { font-size: 68px; } #ph h1 { font-size: 40px; } #ph .ph-b button { min-height: 54px; } }`;
  const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  function mount(P, A) {
    const jump = P.act === 'lift', FLOOR = jump ? 528 : 404, TALL = jump ? 1.5 : 1, NUM = jump ? UP : BIG;
    let root, cv, V = null, im = null, on = false, last = 0, shown = '', open = false;
    const n = Array.from(P.name).length, L = Array(n).fill(0), Sp = Array(n).fill(0), W = Array(n).fill(0), v = { s: .12, m: 0, d: 0, g: 0, l: 0 };
    let bits = [], lag = 0, foot = 260;
    const mem = () => { const r = A.get(HK, {}); return r.date === A.dayOf() ? r : { date: A.dayOf(), ack: r.ack || '' }; };
    const keep = (f) => A.put(HK, Object.assign(mem(), f));

    /* ---------- where is he today ---------- */
    function missed() { // sessions in a row, the newest first. A rest day never counts, and nothing before the day he got this screen (P.from)
      const out = [], now = new Date(); now.setHours(12, 0, 0, 0);
      for (let i = 1; i <= 21; i++) {
        const x = new Date(now); x.setDate(x.getDate() - i);
        if (P.from && A.dayOf(x) < P.from) break; const p = A.slot(x); if (p === null || A.trained(A.dayOf(x))) break; if (!p) continue;
        if (A.done(p.week, p.n)) break;
        out.push({ date: A.dayOf(x), day: DAYN[x.getDay()], n: p.n, now: p.now, yday: i === 1 });
      }
      return out;
    }
    function look() {
      const m = mem(), t = new Date(), h = t.getHours() + t.getMinutes() / 60, tn = A.today(), sess = tn ? A.session(tn) : null, rd = A.ready();
      const done = !!sess && A.doneToday(tn), miss = done ? [] : missed(), ack = !!miss.length && m.ack === miss[0].date;
      // first two questions, then the workout. Once it's in, the rest of the day to tick off
      const day = A.list(tn), off = !done && !!sess && m.eve === 'off', has = { sleep: !!rd.sleep, body: !!rd.legs };
      if (sess) has.session = done; day.forEach((x) => { has['d|' + x.id] = x.on; });
      const keys = Object.keys(has), left = keys.filter((q) => !has[q]), k = keys.length - left.length;
      const at = left.length ? Math.min(5, Math.floor(6 * k / keys.length)) : 6, hi = P.hi, g = { s: S[at], m: 0, d: 0, g: 1, l: at, f: 0 };
      const o = { big: NUM[at], unit: at < 6 ? (jump ? (at ? 'metres up' : 'metre up') : 'metres to go') : '', undo: (m.log || []).length > 0, g, goal: g };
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
      const hr = t.getHours(), hello = (sess ? (hr < 12 ? 'Morning, ' : hr < 17 ? 'Afternoon, ' : 'Evening, ') : 'Rest day, ') + hi;
      const yes = (x, val) => () => { A.setReady(x === 'sleep' ? 'sleep' : 'legs', val); keep({ log: (mem().log || []).concat(x) }); };
      if (!has.sleep) return Object.assign(o, { top: m.back && !k ? 'Good to have you back' : hello, q: 'Slept well?', sub: m.back && !k ? 'Forget the days you missed. Today is what counts.' : 'Last night, honestly.', a: ['Slept well', yes('sleep', 4)], b: ['Not great', yes('sleep', 2)] });
      if (!has.body) return Object.assign(o, { top: hello, q: 'How’s the body?', sub: sess ? 'Be honest, it goes with your workout.' : 'Rest day. Easy walk, mobility and sleep.', a: ['Ready to go', yes('body', 4)], b: ['Heavy legs', yes('body', 2)] });
      if (sess && !done && !off) {
        const late = h >= 20.5, w = A.state(tn), eve = h >= 17; if (eve) Object.assign(g, late ? { m: .45, d: .6 } : { m: .3, d: .34 });
        return Object.assign(o, { undo: o.undo && !w.sets, top: w.sets ? 'Your workout is still open' : late ? 'Before you switch off' : eve ? 'Still to train' : 'Today, about ' + sess.mins + ' minutes', q: sess.name.replace(/^(gym|field):\s*/i, '').replace(/^./, (c) => c.toUpperCase()), sub: w.sets ? w.sets + ' of ' + w.of + ' sets in.' : w.moves + (w.moves === 1 ? ' move. ' : ' moves. ') + (w.warm ? 'Starts with your warm up.' : 'Warm up is done.'),
          a: [w.sets ? 'Carry on' : w.warm ? 'Start warm up' : 'Start lifting', () => A.start(tn), 1], b: eve && !w.sets ? ['Not today', () => keep({ eve: 'off' })] : ['See the moves', () => A.train(tn)] });
      }
      const rows = day.slice(); if (sess) rows.unshift({ id: '', name: 'Workout', on: done, go: () => (done ? A.train(tn) : A.start(tn)) }); if (sess && (done || A.state(tn).warm === 0)) rows.unshift({ id: '', name: 'Warm up', on: true });
      const pic = done && A.picture ? ['My workout picture', A.picture] : ['My progress', () => A.progress()], open = rows.filter((x) => !x.on).length; o.undo = false; o.list = rows;
      if (!left.length) return Object.assign(o, { top: 'Good work, ' + hi, q: 'Full day.', sub: sess ? 'Everything is in. Go again tomorrow.' : 'Rest day done. Go again tomorrow.', a: pic });
      return Object.assign(o, { top: done ? A.sent() : sess ? 'No session today' : 'Rest day', q: done ? 'Workout in.' : 'Tick off your day.', sub: done ? (open === 1 ? 'One thing left. Tap it when it’s done.' : 'Now tick off the rest of your day.') : 'Tap each one when it’s done.', a: pic });
    }
    function undo() { const l = (mem().log || []).slice(), x = l.pop(); if (!x) return; if (x === 'sleep') A.setReady('sleep', 0); else if (x === 'body') A.setReady('legs', 0); keep({ log: l }); paint(); }

    /* ---------- the screen ---------- */
    function build() {
      const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      const f = document.createElement('link'); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@800&family=Barlow:wght@600;700&display=swap'; document.head.appendChild(f);
      root = document.createElement('div'); root.id = 'ph'; root.setAttribute('role', 'region'); root.setAttribute('aria-label', 'Your home screen');
      root.innerHTML = '<div class="ph-in"><canvas role="img"></canvas><header><p class="ph-big"></p><p class="ph-who"></p></header><main><p class="ph-top"><span></span><button type="button" class="ph-undo">Undo</button></p><h1 aria-live="polite"></h1><p class="ph-sub"></p><div class="ph-l" role="group" aria-label="Your day"></div><div class="ph-b"><button type="button" class="go"></button><button type="button"></button></div></main><nav aria-label="App"></nav></div>';
      cv = root.querySelector('canvas'); cv.setAttribute('aria-label', P.alt || P.name);
      root.querySelector('.ph-who').textContent = P.pos + (P.no ? ', ' + P.no : ''); if (P.credit) { const c = document.createElement('small'); c.textContent = 'Photo: ' + P.credit; root.querySelector('.ph-who').appendChild(c); }
      root.querySelector('.ph-undo').addEventListener('click', undo);
      const bs = root.querySelectorAll('.ph-b button'); let hot = 0;
      bs.forEach((b, i) => b.addEventListener('click', () => { const x = V && (i ? V.b : V.a); if (!x || Date.now() - hot < 320) return; hot = Date.now(); if (x[2]) { b.textContent = 'Opening'; return x[1](); } x[1](); paint(); }));
      root.querySelector('.ph-l').addEventListener('click', (ev) => { const b = ev.target.closest('button'), x = b && V.list && V.list[+b.dataset.i]; if (!x) return; if (x.go) x.go(); else if (x.id) { A.tick(x.id, !x.on); paint(); } });
      const nav = root.querySelector('nav'), N = [['Today', null], ['Train', () => A.train(0)]].concat(A.food ? [[A.foodName || 'Food', A.food]] : [], [['Progress', A.progress], ['Moves', A.moves]]);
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
      const l = $('.ph-l'); l.hidden = !V.list; l.style.display = V.list ? '' : 'none'; l.classList.toggle('many', !!V.list && V.list.length > 6); root.querySelector('.ph-in').classList.toggle('ph-list', !!V.list); if (V.list) l.innerHTML = V.list.map((x, i) => '<button type="button" data-i="' + i + '" aria-pressed="' + !!x.on + '"><i><svg viewBox="0 0 14 14" fill="none" stroke="#FF6A50" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7.5l3.4 3.5L12 3.5"/></svg></i><span></span></button>').join(''); if (V.list) l.querySelectorAll('span').forEach((e, i) => { e.textContent = V.list[i].name; });
      foot = $('main').offsetHeight + root.querySelector('nav').offsetHeight;
      kick();
    }
    function show() {
      if (!root) build(); if (!root.isConnected) document.body.appendChild(root);
      open = true; document.documentElement.classList.add('ph-on'); window.scrollTo(0, 0); v.s = .12; v.g = 0; paint();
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
      if (!jump && lag > .15 && v.g > .5 && Math.random() < .8) { const y = 371 + 516 * v.s; for (let i = 0; i < 2; i++) bits.push({ x: 197 + (Math.random() - .5) * 120 * v.s, y, vx: (Math.random() - .5) * .22 * v.s, vy: -(.12 + Math.random() * .3) * v.s, s: (2 + Math.random() * 5) * v.s, a: 0, l: 420 + Math.random() * 300, c: ['#5E7A22', '#8CA83A', '#4A3A1E'][Math.random() * 3 | 0] }); }
      bits = bits.filter((b) => (b.a += dt) < b.l); bits.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += .0009 * dt; });
      const box = cv.parentElement.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.round(box.width * dpr), h = Math.round(box.height * dpr);
      if (w && h) { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const x = cv.getContext('2d'), z = w / 390; x.setTransform(z, 0, 0, z, 0, 0); draw(x, t, h / z, box.width / 390); }
      if (busy || bits.length) requestAnimationFrame(loop); else on = false;
    }
    function puff(k) { const cx = 16 + (k + .5) * 358 / n; for (let i = 0; i < 16; i++) bits.push({ x: cx + (Math.random() - .5) * 76, y: FLOOR - 4, vx: (Math.random() - .5) * .16, vy: -.05 - Math.random() * .16, s: 2 + Math.random() * 4, a: 0, l: 380 + Math.random() * 300, c: ['#7E9A35', '#5E7A22', '#54452A'][i % 3] }); }
    let low = 0; const up1 = (s) => 442 - (338 - low) * Math.max(0, (s - .17) / .82); // how high the ball is for a lock
    // the heights stand on the sky beside him and turn orange as he passes them
    function rule(x) {
      [4, 5].forEach((i) => { const y = up1(S[i]), lit = Math.max(0, Math.min(1, (v.l - i + .25) * 4)); x.font = '800 24px "Barlow Condensed", Arial, sans-serif'; x.textAlign = 'right'; const one = (c, a) => { if (a < .01) return; x.globalAlpha = a; x.fillStyle = c; x.fillRect(352, y - 1.5, 38, 3); x.fillText(UP[i], 346, y + 8); }; one('#FFFFFF', .8 * (1 - lit)); one('#FF6A50', lit); }); x.globalAlpha = 1; x.textAlign = 'center';
    }
    function draw(x, t, H, box0) {
      const [field, cut, ball] = im, hz = 371, s = v.s, T = Array.from(P.name), ss = Math.max(0, Math.min(1, (s - .17) / .82)), z = 1 + .13 * ss, ks = jump ? 1 : 1 / (1 + .125 * ss), lift = Math.max(0, (s - .8) / .19), e = V && V.list ? 0 : lift * lift * (3 - 2 * lift), base = FLOOR - (jump ? 0 : 112 * e);
      const up0 = -Math.max(0, Math.min(150, (844 - H) * .8)); // a short phone shows the same picture, moved up a little
      low = -up0; // so his hands stay under the big number
      x.fillStyle = '#0D1114'; x.fillRect(0, 0, 390, H); x.save(); x.translate(0, up0);
      x.save(); x.translate(195, hz); if (!jump) x.scale(z, z); x.translate(-195, -hz); x.drawImage(field, -3, 0, 395.8, 844); if (jump) rule(x); else { x.fillStyle = 'rgba(13,17,20,.16)'; x.fillRect(-5, 0, 400, hz); }
      x.font = '800 196px "Barlow Condensed", Arial, sans-serif'; x.textBaseline = 'alphabetic'; x.textAlign = 'center';
      const nat = T.map((c) => x.measureText(c).width), full = nat.reduce((a, b) => a + b, 0), sx = Math.min(1, 358 / full), wd = nat.map((a) => a * sx * ks); let px = 195 - full * sx * ks / 2;
      const X = wd.map((w) => { const c = px + w / 2; px += w; return c; }), put = (k, cx, y, hy, col) => { x.save(); x.translate(cx, y); x.scale(sx * ks, ks * hy * TALL); x.fillStyle = col; x.fillText(T[k], 0, 0); x.restore(); };
      const g = x.createLinearGradient(0, -138, 0, 0); g.addColorStop(0, '#FF8A72'); g.addColorStop(.45, '#FF6A50'); g.addColorStop(1, '#E24F38');
      X.forEach((cx, k) => {
        const a = L[k], hy = Math.max(.2, Math.cos(a * 1.33)), up = 1 - a;
        x.save(); x.globalAlpha = jump ? 0 : .34 * up * (1 - e * .7); x.translate(cx + 6, FLOOR + 3); x.transform(1, 0, -.16, -.42, 0, 0); x.scale(sx * ks, ks); x.fillStyle = '#0C1405'; x.fillText(T[k], 0, 0); x.restore();
        if (a > .02) { x.save(); x.globalAlpha = .5 * a; x.fillStyle = '#0C1405'; x.beginPath(); x.ellipse(cx, base + 7, wd[k] * .56, 9, 0, 0, 7); x.fill(); x.restore(); }
        const D = Math.round(12 * up + 9 * a);
        for (let i = D; i > 0; i--) { const q = i / D; if (a > .5) put(k, cx, base + 8 - (D - i) * .95 * a, hy, q > .4 ? '#5E1D12' : '#8A3021'); else put(k, cx - (cx - 195) * i * .0032, base - i * .75 * up, hy * (1 - i * .0032), q > .75 ? '#5E1D12' : q > .4 ? '#7E2A1C' : '#9A3725'); }
        put(k, cx, base - (a > .5 ? a : 0), hy, g); if (a > .02) put(k, cx, base - (a > .5 ? a : 0), hy, 'rgba(40,14,8,' + .34 * a + ')');
      });
      if (!jump) [1, 2, 3, 4].forEach((i) => { const y = 516 * S[i] / z + hz, d = y - hz, h = d * .042, lit = Math.max(0, Math.min(1, (v.l - i + .25) * 4)); const line = (c, a) => { x.globalAlpha = a; x.fillStyle = c; x.fillRect(-10, y - h / 2, 420, h); x.save(); x.translate(352 - d * .2, y - h * 1.1); x.scale(1, .55); x.font = '800 ' + d * .5 + 'px "Barlow Condensed", Arial, sans-serif'; x.fillText(BIG[i], 0, 0); x.restore(); }; if (lit < 1) line('#F4F7E8', .42 * (1 - lit)); if (lit > 0) line('#FF6A50', .74 * lit); });
      x.globalAlpha = 1; x.restore();
      if (v.g > .01 && jump) {
        const q = .72, top = up1(s); x.save(); x.globalAlpha = v.g; x.translate(200 + Math.sin(t * .011) * 1.6 * lag, top); x.drawImage(cut, -P.cx * q / P.z, -P.head * q / P.z, P.w * q / P.z, P.h * q / P.z); x.restore();
      } else if (v.g > .01) {
        const fy = hz + 516 * s, bob = Math.abs(Math.sin(t * .0125)) * 15 * s * lag, cx = 195 + Math.max(2, 78 - s * 95), sh = x.createRadialGradient(0, 0, 1, 0, 0, 100); sh.addColorStop(0, 'rgba(8,14,2,' + .72 * v.g + ')'); sh.addColorStop(1, 'rgba(8,14,2,0)');
        x.save(); x.translate(cx - 30 * s, fy - 6 * s); x.scale(2.3 * s, .34 * s); x.fillStyle = sh; x.beginPath(); x.arc(0, 0, 100, 0, 7); x.fill(); x.restore();
        x.save(); x.globalAlpha = v.g; x.translate(cx, fy - bob); x.rotate(Math.sin(t * .0125) * .022 * lag); x.drawImage(cut, -P.cx * s, (-715 - P.head) * s, P.w * s, P.h * s); x.restore();
        // the ball he has just passed: it comes past us as he gets closer
        if (ball) { const bx = cx + P.bx * s, by = fy + P.by * s, w = Math.max(0, Math.min(1, (s - .3) / .69)), k = w * w * (3 - 2 * w), px = Math.min(346, bx + (322 - bx) * k), py = by + (408 - by) * k, d = P.bd * s * (1 - k) + 122 * k; x.save(); x.globalAlpha = v.g; x.translate(px, py - bob); x.rotate(.5 * lag * Math.sin(t * .02) - .35 * (1 - k)); x.drawImage(ball, -d / 2, -d / 2, d, d); x.restore(); }
      }
      bits.forEach((b) => { x.globalAlpha = Math.min(1, (b.l - b.a) / 200); x.fillStyle = b.c; x.fillRect(b.x, b.y, b.s, b.s * .7); }); x.globalAlpha = 1; x.restore();
      const over = (mode, col, a) => { if (a < .01) return; x.globalCompositeOperation = mode; x.globalAlpha = a; x.fillStyle = col; x.fillRect(0, 0, 390, H); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; };
      over('saturation', '#808080', v.m); over('multiply', '#1C2434', v.d);
      const a = x.createLinearGradient(0, 0, 0, 170); a.addColorStop(0, 'rgba(13,17,20,.7)'); a.addColorStop(1, 'rgba(13,17,20,0)'); x.fillStyle = a; x.fillRect(0, 0, 390, 170);
      const y0 = H - foot / box0 - 104, b = x.createLinearGradient(0, y0, 0, y0 + 210); b.addColorStop(0, 'rgba(13,17,20,0)'); b.addColorStop(.6, 'rgba(13,17,20,.82)'); b.addColorStop(1, 'rgba(13,17,20,.97)'); x.fillStyle = b; x.fillRect(0, y0, 390, H - y0);
    }
    const pic = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
    return Promise.all([pic(P.field), pic(P.cut)].concat(P.ball ? [pic(P.ball)] : [])).then((a) => {
      im = a;
      const font = () => document.fonts && document.fonts.load('800 100px "Barlow Condensed"').then(() => { if (open) kick(); }).catch(() => 0);
      return { show: () => { show(); font(); setTimeout(font, 1200); }, hide, refresh: paint, isOpen: () => open };
    });
  }
  G.PetroPlayerHome = { mount };
})(window);
