/* The fat loss front page and the end of a workout. The client's name stands on the gym floor and a man or a woman lifts the bar a bit
   higher with every answer and every tick. Miss a session and the last letter of the name falls over. index.html loads this file only for a client on the new training screen who isn't a rugby player.
   P = first name and man or woman, A = what it needs from the app. The letters are pictures of single letters (lift/abc), so any name works. */
(function (G) {
  'use strict';
  const HK = 'petro-home', W0 = 858, H0 = 1540, F0 = H0 / 2 / Math.tan(17 * Math.PI / 180), TILT = Math.atan(.2 / 6.6), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const calm = () => !!(G.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CSS = `
  html.fh-on, html.fh-on body { overflow: hidden; background: #0A0C0E; } html.fh-on body > *:not(#fh) { display: none !important; }
  #fh { position: fixed; inset: 0; z-index: 50; background: #0A0C0E; color: #F4F6F7; font: 500 16px/1.35 Barlow, Arial, sans-serif; -webkit-text-size-adjust: 100%; }
  #fh * { box-sizing: border-box; } #fh [hidden] { display: none !important; } #fh p, #fh h1, #fh ul { margin: 0; padding: 0; }
  #fh button, #fh input { font: inherit; color: inherit; } #fh button { cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; } #fh button:focus-visible, #fh input:focus-visible { outline: 3px solid #FFFFFF; outline-offset: 2px; }
  #fh .in { position: relative; height: 100%; max-width: 480px; margin: 0 auto; overflow: hidden; }
  #fh .box { position: absolute; left: 0; top: 0; width: 100%; aspect-ratio: 39/70; transform-origin: 50% 0; transition: transform .7s cubic-bezier(.3,.9,.3,1); }
  #fh .box canvas, #fh .nm { position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: block; }
  #fh .nm { -webkit-mask: linear-gradient(transparent,#000 16%), linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent); -webkit-mask-composite: source-in; mask: linear-gradient(transparent,#000 16%), linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent); mask-composite: intersect; }
  #fh .nm:not(.on) { visibility: hidden; }
  #fh .nm { transition: filter .8s; } #fh .k1 .nm { filter: brightness(.72) saturate(.8); } #fh .k2 .nm { filter: brightness(.45) saturate(.7); } #fh .k3 .nm { filter: grayscale(1) brightness(1.15); }
  #fh .man { opacity: 0; transition: opacity .5s; touch-action: pan-y; } #fh .man.on { opacity: 1; }
  #fh .in::after { content: ""; position: absolute; z-index: 1; left: 0; right: 0; top: 0; height: calc(150px + env(safe-area-inset-top)); background: linear-gradient(rgba(10,12,14,.94) 35%,rgba(10,12,14,0)); pointer-events: none; }
  #fh .hd { position: absolute; z-index: 2; left: 20px; right: 20px; top: calc(16px + env(safe-area-inset-top)); display: flex; justify-content: space-between; gap: 14px; font-weight: 700; } #fh .hd b { font: 800 76px/.78 "Barlow Condensed", Arial, sans-serif; } #fh .hd b span { font: 700 18px Barlow, Arial, sans-serif; margin-left: 8px; } #fh .hd p { text-align: right; }
  #fh .mu { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 15px; } #fh .mu span { display: flex; align-items: center; gap: 8px; } #fh .mu i { width: 12px; height: 12px; border-radius: 50%; background: #FF6A50; } #fh .hd .ed { flex: none; border: 0; background: none; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; padding: 10px 0 10px 12px; margin: -10px 0; }
  #fh .pan { position: absolute; left: 0; right: 0; bottom: 0; z-index: 3; padding: 0 20px calc(4px + env(safe-area-inset-bottom)); max-height: 100%; } #fh .end { padding-bottom: calc(14px + env(safe-area-inset-bottom)); }
  #fh .pan::before { content: ""; position: absolute; z-index: -1; left: 0; right: 0; bottom: 0; top: -70px; background: linear-gradient(rgba(10,12,14,0),rgba(10,12,14,.9) 80px,#0A0C0E 150px); pointer-events: none; }
  #fh .tp { display: flex; justify-content: space-between; align-items: center; min-height: 24px; font-weight: 700; color: #D3DBE0; } #fh .un { border: 0; background: none; color: #FFFFFF; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; padding: 10px 0 10px 18px; margin: -10px 0; }
  #fh h1 { font: 800 clamp(40px,13vw,56px)/.98 "Barlow Condensed", Arial, sans-serif; letter-spacing: 0; text-transform: none; color: #FFFFFF; text-wrap: balance; } #fh .end h1 { font-size: clamp(36px,11.8vw,48px); } #fh .sb { font-weight: 600; font-size: 17px; margin: 4px 0 14px; color: #FFFFFF; }
  #fh .bt { display: grid; grid-template-columns: 1.25fr 1fr; gap: 10px; } #fh .bt.one { grid-template-columns: 1fr; } #fh .bt button { min-height: 60px; border-radius: 30px; font-weight: 700; font-size: 18px; border: 2px solid #FFFFFF; background: rgba(13,17,20,.35); padding: 0 10px; } #fh .bt .go, #fh .big { border-color: #FF6A50; background: #FF6A50; color: #14181B; }
  #fh .kg { display: grid; grid-template-columns: 56px 1fr 56px; align-items: center; margin: 0 0 12px; background: rgba(43,53,60,.92); border-radius: 30px; height: 60px; padding: 2px; } #fh .kg button { width: 54px; height: 54px; border-radius: 50%; border: 0; background: #3B4850; font-size: 26px; line-height: 1; } #fh .kg label { display: flex; justify-content: center; align-items: baseline; gap: 4px; font-weight: 600; font-size: 17px; } #fh .kg input { width: 3.1em; border: 0; background: none; padding: 0; text-align: right; font: 800 34px/1.3 "Barlow Condensed", Arial, sans-serif; border-radius: 8px; }
  #fh .ti { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-bottom: 8px; } #fh .ti button { display: flex; align-items: center; gap: 9px; min-height: 44px; padding: 4px 12px; border: 0; border-radius: 14px; background: rgba(43,53,60,.94); font-weight: 700; text-align: left; line-height: 1.1; } #fh .ti i { flex: none; width: 22px; height: 22px; border-radius: 50%; border: 2px solid #94A2AB; display: grid; place-items: center; } #fh .ti svg { width: 12px; height: 12px; display: none; } #fh .ti [aria-pressed=true] { background: #FF6A50; color: #14181B; } #fh .ti [aria-pressed=true] i { border-color: #14181B; background: #14181B; } #fh .ti [aria-pressed=true] svg { display: block; }
  #fh .pc { width: 100%; min-height: 46px; border: 2px solid #FFFFFF; border-radius: 23px; background: none; font-weight: 700; } #fh .ti .pc { min-height: 0; border: 2px solid #FFFFFF; border-radius: 14px; background: none; justify-content: center; }
  #fh nav { display: flex; padding-top: 4px; } #fh nav button { flex: 1; min-height: 46px; border: 0; background: none; font-weight: 600; color: #C9D2D7; padding: 0; } #fh nav button[aria-current] { color: #FFFFFF; font-weight: 700; }
  #fh .sm { font: 800 25px/1.1 "Barlow Condensed", Arial, sans-serif; margin: 2px 0 8px; color: #FF8E78; } #fh .mv { list-style: none; overflow-y: auto; -webkit-overflow-scrolling: touch; max-height: 38vh; } #fh .mv li { display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 35px; padding: 4px 0; border-top: 1px solid rgba(255,255,255,.14); font-weight: 600; line-height: 1.15; } #fh .mv b { font: 800 23px/1 "Barlow Condensed", Arial, sans-serif; white-space: nowrap; } #fh .mv em { font: 700 14px/1 Barlow, Arial, sans-serif; color: #14181B; background: #FF6A50; border-radius: 10px; padding: 3px 9px; margin-left: 6px; white-space: nowrap; } #fh .mv small { font: 600 14px/1.2 Barlow, Arial, sans-serif; color: #FF8E78; display: block; }
  #fh .nt { width: 100%; height: 48px; border: 0; border-radius: 24px; background: rgba(43,53,60,.94); padding: 0 18px; margin: 10px 0; font-weight: 600; } #fh .nt::placeholder { color: #C3CDD3; opacity: 1; } #fh .big { width: 100%; min-height: 60px; border: 0; border-radius: 30px; font-weight: 700; font-size: 19px; }
  #fh .ps { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 0 0 12px; } #fh .ps.one { grid-template-columns: 56%; justify-content: center; } #fh .ps button { border: 0; padding: 0; background: none; text-align: left; font-weight: 700; } #fh .ps img { display: block; width: 100%; aspect-ratio: 9/13; object-fit: cover; object-position: 50% 42%; border-radius: 14px; margin-bottom: 6px; background: #1F272C; }
  @media (max-height: 700px) { #fh h1 { font-size: 38px; } #fh .sb { margin-bottom: 10px; } #fh .bt button, #fh .big { min-height: 52px; } #fh nav button { min-height: 40px; } #fh .hd b { font-size: 56px; } #fh .ti { gap: 5px; } #fh .ti button { min-height: 38px; font-size: 15px; } #fh .kg { height: 54px; } #fh .kg button { width: 48px; height: 48px; } #fh .ps img { aspect-ratio: 9/11; } }
  @media (max-width: 359px) { #fh .ti button { padding: 4px 9px; font-size: 14px; gap: 7px; } #fh .sm { font-size: 21px; } }
  @media (prefers-reduced-motion: reduce) { #fh * { transition: none !important; } }`;

  function mount(P, A) {
    let root, V = null, open = '', on = false, last = 0, v = 0, u = 0, shown = '', wOpen = false, kg = 0, kept = '', E = null, sending = false, hot = 0, spin = 0, yaw = -.6, drag = 0, LT = null, down = 0, busyL = 0, gone = false;
    const name = String(P.name || '').normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 12), woman = P.who === 'woman', $ = (s) => root.querySelector(s);
    const mem = () => { const r = A.get(HK, {}); return r.date === A.dayOf() ? r : { date: A.dayOf(), ack: r.ack || '' }; }, keep = (f) => A.put(HK, Object.assign(mem(), f));

    /* ---------- where the day is ---------- */
    const DAYN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
    function missed() { // sessions in a row, the newest first. A rest day never counts, and nothing before the day this screen first opened (A.from)
      const out = [], now = new Date(); now.setHours(12, 0, 0, 0);
      for (let i = 1; i <= 21; i++) {
        const x = new Date(now); x.setDate(x.getDate() - i); if (A.from && A.dayOf(x) < A.from) break;
        const p = A.slot(x); if (p === null || A.trained(A.dayOf(x))) break; if (!p) continue; if (A.done(p.week, p.n)) break;
        out.push({ date: A.dayOf(x), day: DAYN[x.getDay()], n: p.n, now: p.now, yday: i === 1 });
      }
      return out;
    }
    function look() {
      const m = mem(), t = new Date(), hr = t.getHours() + t.getMinutes() / 60, tn = A.today(), sess = tn ? A.session(tn) : null, rd = A.ready(), done = !!sess && A.doneToday(tn), off = !done && !!sess && m.eve === 'off';
      const rows = A.list(tn).slice(), wt = rows.find((x) => x.id === 'weight'), st = sess && !done ? A.state(tn) : null;
      if (sess) rows.unshift({ id: '', name: 'Warm up', on: done || (st && st.warm === 0) }, { id: '', name: 'Workout', on: done, go: () => (done ? A.train(tn) : A.start(tn)) });
      // once he's training it's too late to ask how he slept, so an unanswered question drops out of the count
      const late = done || !!(st && st.sets), all = rows.map((x) => !!x.on).concat(['sleep', 'legs'].filter((k) => rd[k] || !late).map((k) => !!rd[k])), n = all.filter(Boolean).length, o = { n, of: all.length, u: n / all.length, undo: (m.log || []).length > 0 };
      // a missed session comes first. The letters stay down until the next workout is in, or after three missed until he says he's back
      const miss = done ? [] : missed(), ack = !!miss.length && m.ack === miss[0].date, eveng = sess && !done && !off && !(st && st.sets); o.fall = miss.length && !(miss.length > 2 && ack) ? Math.min(3, Math.max(0, name.length - 1), miss.length) : 0;
      if (eveng && hr >= 17) o.dark = hr >= 20.5 ? 2 : 1;
      if (miss.length && !ack && !late) {
        const c = miss.length, a = miss[0], can = miss.find((x) => x.now), back = ['Didn’t train', () => keep({ ack: a.date })]; o.big = c; o.unit = c === 1 ? 'session missed' : 'sessions missed'; o.undo = false; o.u = 0; o.dark = 0;
        if (c > 2) return Object.assign(o, { gone: 1, top: cap(c < 10 ? ['three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][c - 3] : String(c)) + ' sessions in a row', q: 'Where are you, ' + P.name + '?', sub: 'Tell me what’s in the way and we’ll fix it.', a: ['I’m back', () => keep({ ack: a.date, back: 1 })], b: ['Message me', () => A.message('Hi Josh, I have missed a few sessions. ')] });
        Object.assign(o, { top: a.yday ? (sess ? 'Before you start today' : 'Before anything else today') : 'Since your last session', q: c === 1 ? (a.yday ? 'Yesterday' : a.day) + ' is empty.' : 'Two are empty.', sub: (c === 1 ? '' : miss[1].day + ' and ' + a.day + '. ') + (can ? 'Trained but forgot to log it? Do it now and the letter' + (c === 1 ? ' stands' : 's stand') + ' up again.' : 'Last week is closed. Start again today.') });
        return can ? Object.assign(o, { a: ['Log ' + (can.yday ? 'yesterday' : can.day), () => A.train(can.n)], b: back }) : Object.assign(o, { a: ['Start today', back[1]] });
      }
      const hello = (sess ? (hr < 12 ? 'Morning, ' : hr < 17 ? 'Afternoon, ' : 'Evening, ') : 'Rest day, ') + P.name, yes = (k, val) => () => { A.setReady(k, val); keep({ log: (mem().log || []).concat(k) }); };
      if (wOpen && wt) return Object.assign(o, { undo: false, kg: 1, top: 'After the toilet, before food', q: 'Your weight?', sub: 'We only look at the 7 day average.', a: ['Save', saveKg], b: ['Not now', () => { wOpen = false; keep({ later: 1 }); }] });
      if (!rd.sleep && !late) return Object.assign(o, { top: m.back && !n ? 'Good to have you back' : hello, q: 'Slept well?', sub: m.back && !n ? 'Forget the days you missed. Today is what counts.' : 'Last night, honestly.', a: ['Slept well', yes('sleep', 4)], b: ['Not great', yes('sleep', 2)] });
      if (!rd.legs && !late) return Object.assign(o, { top: hello, q: 'How’s the body?', sub: sess ? 'Be honest, it goes with your workout.' : 'Rest day. Easy walk, good food and sleep.', a: ['Ready to go', yes('legs', 4)], b: ['A bit sore', yes('legs', 2)] });
      if (wt && !wt.on && !m.later && !late && hr < 12) { wOpen = true; return look(); }
      if (sess && !done && !off) {
        const eve = hr >= 17, full = st.sets > 0 && st.sets >= st.of;
        if (full) return Object.assign(o, { undo: false, top: 'All your sets are in', q: 'Send it to me.', sub: 'Check your numbers, then submit.', a: ['Finish workout', () => finish()], b: ['See the moves', () => A.train(tn)] });
        return Object.assign(o, { undo: o.undo && !st.sets, top: st.sets ? 'Your workout is still open' : hr >= 20.5 ? 'Before you switch off' : eve ? 'Still to train' : 'Today, about ' + sess.mins + ' minutes', q: sess.name.replace(/ [AB]$/, '').replace(/^./, (c) => c.toUpperCase()), sub: st.sets ? st.sets + ' of ' + st.of + ' sets in.' : st.moves + (st.moves === 1 ? ' move. ' : ' moves. ') + (st.warm ? 'Starts with your warm up.' : 'Warm up is done.'),
          a: [st.sets ? 'Carry on' : st.warm ? 'Start warm up' : 'Start lifting', () => A.start(tn), 1], b: eve && !st.sets ? ['Not today', () => keep({ eve: 'off' })] : ['See the moves', () => A.train(tn)] });
      }
      const left = rows.filter((x) => !x.on).length; o.list = rows; o.undo = false; o.pic = done && !!A.pics().length;
      if (!left) return Object.assign(o, { top: 'Good work, ' + P.name, q: 'Full day.', sub: 'Everything is in. Go again tomorrow.' });
      return Object.assign(o, { top: done ? (A.pending() ? 'Saved. It sends when you have signal' : 'I have your workout') : sess ? 'No session today' : 'Rest day', q: done ? 'Now the rest.' : 'Tick off your day.', sub: left === 1 ? 'One thing left today.' : 'Tap each one when it’s done.' });
    }
    function readKg() { const i = $('.kg input'); return i ? parseFloat(String(i.value).replace(',', '.')) : kg; }
    function saveKg() { const x = readKg(); if (!(x > 25 && x < 350)) { $('.kg input').focus(); return; } A.weigh(Math.round(x * 10) / 10); wOpen = false; }
    function undo() { const l = (mem().log || []).slice(), k = l.pop(); if (k) A.setReady(k, 0); keep({ log: l, later: 0 }); wOpen = false; paint(); }

    /* ---------- the page ---------- */
    function build() {
      const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      const f = document.createElement('link'); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@800&family=Barlow:wght@500;600;700&display=swap'; document.head.appendChild(f);
      root = document.createElement('div'); root.id = 'fh'; root.setAttribute('role', 'region');
      root.innerHTML = '<div class="in"><div class="box"><img class="nm d" alt=""><img class="nm l" alt=""></div><div class="hd"></div><div class="pan"></div></div>';
      $('.pan').addEventListener('click', tap); $('.hd').addEventListener('click', (ev) => { if (ev.target.closest('.ed')) A.train(0); });
      $('.pan').addEventListener('input', (ev) => { if (ev.target.classList.contains('nt')) A.note(ev.target.value); });
      $('.pan').addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.tagName === 'INPUT') { ev.target.blur(); if (V && V.kg && open === 'home') { saveKg(); paint(); } } });
      const B = $('.box'); B.addEventListener('pointerdown', (ev) => { drag = open === 'end' ? ev.clientX || 1 : 0; }); addEventListener('pointermove', (ev) => { if (drag) { yaw += (ev.clientX - drag) * .012; drag = ev.clientX; spin = 0; kick(); } }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { drag = 0; });
      addEventListener('resize', () => { if (open) { place(); kick(); } }); document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (shown && shown !== A.dayOf() && A.free()) { wOpen = false; show(); } else if (open) { if (open === 'home') paint(); kick(); } });
      setInterval(() => { if (open === 'home' && !document.hidden && !wOpen) paint(); }, 60000); letters();
    }
    const TICK = '<svg viewBox="0 0 14 14" fill="none" stroke="#FF6A50" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 7.5l3.4 3.5L12 3.5"/></svg>';
    const NAV = () => [['Today'], ['Train', () => A.train(0)]].concat(A.food ? [['Food', A.food]] : [], [['Progress', A.progress], ['Moves', A.moves]]);
    function paint() {
      if (open !== 'home') return; V = look(); shown = A.dayOf(); u = V.u; const pan = $('.pan'); pan.classList.remove('end'); mood(V.dark || 0, !!V.gone); fall(V.fall);
      $('.hd').innerHTML = '<b>' + (V.big || V.n) + '<span>' + (V.unit || 'of ' + V.of + ' done') + '</span></b><p>' + esc(A.week()) + '</p>';
      const h = '<p class="tp"><span>' + esc(V.top) + '</span>' + (V.undo ? '<button type="button" class="un">Undo</button>' : '') + '</p><h1 aria-live="polite">' + esc(V.q) + '</h1><p class="sb">' + esc(V.sub) + '</p>' +
        (V.kg ? '<div class="kg"><button type="button" data-kg="-.1" aria-label="Less">−</button><label><input inputmode="decimal" autocomplete="off" aria-label="Weight in kg" value="' + (kg || (kg = A.lastKg())).toFixed(1) + '">kg</label><button type="button" data-kg=".1" aria-label="More">+</button></div>' : '') +
        (V.list ? '<div class="ti" role="group" aria-label="Your day">' + V.list.map((x, i) => '<button type="button" data-i="' + i + '" aria-pressed="' + !!x.on + '"><i>' + TICK + '</i>' + esc(x.name) + '</button>').join('') + (V.pic && V.list.length % 2 ? '<button type="button" class="pc">My pictures</button>' : '') + '</div>' + (V.pic && !(V.list.length % 2) ? '<button type="button" class="pc">My workout pictures</button>' : '') : '<div class="bt' + (V.b ? '' : ' one') + '"><button type="button" class="go">' + esc(V.a[0]) + '</button>' + (V.b ? '<button type="button" class="no">' + esc(V.b[0]) + '</button>' : '') + '</div>') +
        '<nav aria-label="App">' + NAV().map((x, i) => '<button type="button" data-n="' + i + '"' + (i ? '' : ' aria-current="page"') + '>' + x[0] + '</button>').join('') + '</nav>';
      if (h !== kept) { const f = document.activeElement, i = f && f.dataset && root.contains(f) ? f.dataset.i : null; pan.innerHTML = h; kept = h; if (i != null) { const b = $('[data-i="' + i + '"]'); if (b) b.focus({ preventScroll: true }); } } place(); kick();
    }
    function tap(ev) {
      const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.kg) { const x = readKg(); kg = Math.round(((x > 25 && x < 350 ? x : kg) + +d.kg) * 10) / 10; $('.kg input').value = kg.toFixed(1); return; }
      if (Date.now() - hot < 300 && !d.i) return; hot = Date.now();
      if (b.classList.contains('un')) return undo();
      if (d.n) { const x = NAV()[+d.n]; if (x[1]) x[1](); return; }
      if (d.i) { const x = V.list && V.list[+d.i]; if (!x) return; if (x.id === 'weight') { wOpen = true; kg = A.lastKg(); return paint(); } if (x.go) return x.go(); if (x.id) { A.tick(x.id, !x.on); buzz(); paint(); } return; }
      if (b.classList.contains('pc')) return finish();
      if (d.share) return A.share(d.share);
      if (d.send) { if (sending) return; sending = true; b.textContent = 'Sending'; buzz(); const n = $('.nt'); return A.submit(n ? n.value : ''); }
      if (d.day) return show();
      const x = V && (b.classList.contains('go') ? V.a : V.b); if (!x) return; if (x[2]) { b.textContent = 'Opening'; return x[1](); } buzz(); x[1](); paint();
    }
    const buzz = () => { try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {} };

    /* ---------- the end of a workout: what he did, submit, the two pictures ---------- */
    function finish() {
      if (!root) build(); if (!root.isConnected) document.body.appendChild(root); const was = open; open = 'end'; document.documentElement.classList.add('fh-on'); G.scrollTo(0, 0); E = A.end(); sending = false; kept = ''; if (was !== 'end') { yaw = -.6 + (E.p1.filter((x) => /back|lats|rear|glute|ham|calves|tri|trap/i.test(x)).length * 2 > E.p1.length ? Math.PI : 0); spin = 26; } v = Math.max(v, .82); u = .82; mood(0, false); fall(0); shown = A.dayOf(); const pan = $('.pan'); pan.classList.add('end');
      $('.hd').innerHTML = '<div class="mu">' + E.muscles.slice(0, 3).map((m) => '<span><i></i>' + esc(m) + '</span>').join('') + '</div>' + (E.sent ? '' : '<button type="button" class="ed">Change a set</button>');
      if (E.sent) { const p = A.pics(), wait = A.pending();
        pan.innerHTML = '<h1>' + (wait ? 'Saved.' : 'I have it.') + '</h1><p class="sb">' + (wait ? 'It sends to me by itself when you have signal.' : 'Good work today.' + (p.length ? ' Share ' + (p.length > 1 ? 'one of these.' : 'your picture.') : '')) + '</p>' + (p.length ? '<div class="ps' + (p.length > 1 ? '' : ' one') + '">' + p.map((x) => '<button type="button" data-share="' + x.k + '"><img src="' + x.url + '" alt="' + esc(x.alt) + '">Share ' + esc(x.name) + '</button>').join('') + '</div>' : '') + '<button type="button" class="big" data-day="1">Tick off your day</button>';
      } else pan.innerHTML = '<h1>' + esc(E.title) + '</h1><p class="sm">' + esc([E.total > 0 ? Math.round(E.total).toLocaleString('en-US') + ' kg moved' : '', E.sets ? E.sets + (E.sets === 1 ? ' set' : ' sets') : E.moves.length + ' moves done', E.rpe ? 'RPE ' + E.rpe : ''].filter(Boolean).join(', ')) + '</p><ul class="mv" tabindex="0" aria-label="Your moves">' + E.moves.map((m) => '<li><span>' + esc(m.name) + (m.pb ? ' <em>New best</em>' : m.up ? '<small>' + esc(m.say) + '</small>' : '') + '</span><b>' + esc(m.load) + '</b></li>').join('') + '</ul><input class="nt" aria-label="Anything I should know?" placeholder="Anything I should know?" value="' + esc(E.note) + '"><button type="button" class="big" data-send="1">Submit workout</button>';
      for (const i of pan.querySelectorAll('img')) i.onload = place; place(); if (G3) { G3.set = ''; if (E.sent && was === 'end') G3.st.bump(30); } kick();
    }

    /* ---------- the picture: his name on the floor, and the lifter in front of it ---------- */
    function place() {
      const B = $('.box'), H = $('.in').clientHeight, h = B.offsetHeight, foot = $('.pan').offsetHeight, free = H - foot;
      if (open === 'end') { const z = clamp((free - 20) / (h * .5), .3, 1.32); B.style.transform = 'translateY(' + (free - h * .8 * z + 26) + 'px) scale(' + z + ')'; }
      else { const z = clamp((free - 96) / (h * .612), .3, 1); B.style.transform = 'translateY(' + Math.min(26, free - h * .815 * z) + 'px) scale(' + z + ')'; }
    }
    // where a point of the scene lands in the picture, for a camera 1.25 m up and 6.6 m back
    const at = (x, y, z) => { const dy = y - 1.25, dz = 6.6 - z, c = Math.cos(TILT), s = Math.sin(TILT), k = F0 / (dz * c - dy * s); return [W0 / 2 + x * k, H0 / 2 - (dy * c + dz * s) * k, k]; };
    async function letters() {
      try {
        const pic = (n) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = A.at('abc/' + n); }), M = await (await fetch(A.at('abc/abc.json'))).json(), gap = .05, L = [...name].filter((c) => M[c + 1]); if (!L.length) return;
        const raw = L.reduce((a, c) => a + M[c + 1].w, 0) + gap * (L.length - 1), k = Math.min(1.35, 2.46 / raw); let x = -raw * k / 2; const T = L.map((c) => { const w = M[c + 1].w * k, X = x + w / 2; x += w + gap * k; return { c, X, w, k, p: X < -.42 ? 0 : X > .42 ? 2 : 1 }; });
        const keys = [...new Set(T.map((t) => t.c + t.p))], I = {}; let fl; await Promise.all(keys.map(async (q) => { I[q] = await pic(q + '.webp'); }).concat(pic('floor.jpg').then((i) => { fl = i; })));
        for (const q of keys) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = I[q].width; c.height = I[q].height; g.drawImage(I[q], 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(14,6,5,.62)'; g.fillRect(0, 0, c.width, c.height); I[q + 'd'] = c; }
        LT = { T, M, I, fl, base: at(0, 0, -.968)[1] }; const n = V ? V.fall || 0 : 0; down = V && V.big ? 0 : n; await letterPic(down); kick(); if (n !== down) setTimeout(() => fall(V && open === 'home' ? V.fall : 0), 500);
      } catch (e) { /* no letters this time: the page works without them */ }
    }
    const sheet = () => { const c = document.createElement('canvas'); c.width = W0; c.height = H0; return c; }, far = (L) => L.slice().sort((a, b) => Math.abs(b.X) - Math.abs(a.X));
    const stand = (g, t) => { const { M, I, base } = LT, m = M[t.c + t.p], i = I[t.c + t.p], a = at(t.X - t.w / 2, 0, -.968)[0], b = at(t.X + t.w / 2, 0, -.968)[0], s = (b - a) / (m.x1 - m.x0); g.drawImage(i, a - m.x0 * s, base - m.y1, i.width * s, i.height); };
    // a letter tipped back over its heel, q from standing (0) to flat on the floor (1): N slices for the thickness, each in R strips that get smaller further back
    function tip(g, t, q, N, R) {
      const m = LT.M[t.c + t.p], th = q * Math.PI / 2, c = Math.cos(th), s = Math.sin(th), D = .3, top = 6, w = m.x1 - m.x0, z0 = -.968 - D, p = (l, d) => at(0, l * c + d * s, z0 - l * s + d * c);
      for (let n = 0; n <= N; n++) { const i = LT.I[t.c + t.p + (n < N ? 'd' : '')], d = D * n / N;
        for (let e = R - 1; e >= 0; e--) { const a = p(2.42 * e / R, d), b = p(2.42 * (e + 1) / R, d), k = (a[2] + b[2]) / 2, y0 = Math.min(a[1], b[1]), h = Math.abs(a[1] - b[1]), sh = (m.y1 - top) / R; if (h > .2) g.drawImage(i, m.x0, m.y1 - sh * (e + 1), w, sh, W0 / 2 + (t.X - t.w / 2) * k, y0 - .5, t.w * k, h + 1); } }
    }
    // the shine of the standing letters in the floor
    function shine(L) {
      const c = sheet(), g = c.getContext('2d'), r = sheet(), y = r.getContext('2d'), base = LT.base; far(L).forEach((t) => stand(g, t)); y.save(); y.translate(0, base * 2 - 8); y.scale(1, -1); for (const [dx, dy] of [[0, 0], [-7, 9], [7, 18], [-4, 30], [5, 44]]) { y.globalAlpha = .13; y.drawImage(c, dx, dy); } y.restore(); y.globalCompositeOperation = 'destination-in'; const f = y.createLinearGradient(0, base, 0, base + 330); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); y.fillStyle = f; y.fillRect(0, 0, W0, H0); c.width = c.height = 0; return r;
    }
    // the whole floor: Q says how far each letter has tipped, S is the shine, off how dark it is
    function floor(z, Q, S, off, N, R) {
      const { T, fl, base } = LT; z.globalCompositeOperation = 'source-over'; z.globalAlpha = 1; z.drawImage(fl, 0, 0, W0, H0); for (const [r, a] of S) { z.globalAlpha = a; z.drawImage(r, 0, 0); } z.globalAlpha = .55;
      T.forEach((t, i) => { const zf = -.968 - .3 * (Q[i] > .5 ? 1 : 0), a = at(t.X - t.w / 2, 0, zf), b = at(t.X + t.w / 2, 0, zf)[0], y = a[1], sh = z.createLinearGradient(0, y - 6, 0, y + 34); sh.addColorStop(0, 'rgba(0,0,0,.9)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); z.fillStyle = sh; z.fillRect(a[0], y - 6, b - a[0], 40); }); z.globalAlpha = 1;
      const L = T.map((t, i) => [t, Q[i]]); L.filter((x) => x[1] > 0).sort((a, b) => Math.abs(b[0].X) - Math.abs(a[0].X)).forEach((x) => tip(z, x[0], x[1], N, R)); far(L.filter((x) => !(x[1] > 0)).map((x) => x[0])).forEach((t) => stand(z, t));
      if (off > 0) { z.globalCompositeOperation = 'source-atop'; z.fillStyle = 'rgba(9,10,12,' + .6 * off + ')'; z.fillRect(0, 0, W0, H0); }
    }
    const under = (h) => { for (const q of ['.nm.l', '.nm.d']) $(q).style.visibility = h ? 'hidden' : ''; }; // the still picture steps aside while the letters move, or it shows through at the soft edges
    const upTo = (n) => LT.T.slice(0, LT.T.length - n);
    async function letterPic(n) {
      const S = [[shine(upTo(n)), 1]], Q = LT.T.map((t, i) => (i >= LT.T.length - n ? 1 : 0));
      for (const lit of [0, 1]) { const q = sheet(); floor(q.getContext('2d'), Q, S, 1 - lit, 24, 90);
        // shown as a picture, because Safari stops drawing a masked canvas once it has been hidden
        const im = $(lit ? '.nm.l' : '.nm.d'), old = im.src; im.src = await new Promise((ok) => q.toBlob((b) => ok(b ? URL.createObjectURL(b) : q.toDataURL('image/jpeg', .92)), 'image/jpeg', .92)); try { await im.decode(); } catch (e) {} im.classList.add('on'); q.width = q.height = 0; if (/^blob:/.test(old)) URL.revokeObjectURL(old); }
      S[0][0].width = 0;
    }
    // letters go down one after the other, or stand up again
    async function fall(n) {
      n = n || 0; if (!LT || busyL || n === down || !root.isConnected) return; busyL = 1; const from = down; down = n;
      try {
        if (!calm() && !document.hidden) {
          const c = sheet(), z = c.getContext('2d'), len = LT.T.length, A0 = shine(upTo(from)), A1 = shine(upTo(n)), lo = Math.min(from, n), hi = Math.max(from, n), T1 = .8, gap = .28, all = T1 + gap * (hi - lo - 1) + (n > from ? .25 : 0); c.className = 'nm on fl'; let t0 = 0, hit = 0;
          await new Promise((ok) => { const step = (t) => { if (!t0) t0 = t; const s = (t - t0) / 1000; if (!open || document.hidden) return ok();
            const Q = LT.T.map((x, i) => { const r = len - 1 - i; if (r < lo) return 1; if (r >= hi) return 0; const p = clamp((s - gap * (n > from ? r - lo : hi - 1 - r)) / T1, 0, 1); if (n < from) return Math.pow(1 - p, 2.4); const q = Math.pow(p, 2.6); if (p === 1) { const w = s - T1 - gap * (r - lo); return 1 - Math.max(0, .045 * Math.sin(Math.min(1, w / .22) * Math.PI)); } return q; });
            const k = clamp(s / all, 0, 1); floor(z, Q, [[A0, 1 - k], [A1, k]], 1 - Math.pow(v, 1.3), 6, 18); if (!c.isConnected) { $('.nm.l').after(c); under(1); } const h = Math.floor(clamp((s - T1) / gap + 1, 0, hi - lo)); if (n > from && h > hit) { hit = h; buzz(); if (G3) { G3.st.bump(26); kick(); } }
            if (s < all) requestAnimationFrame(step); else ok(); }; requestAnimationFrame(step); });
          await letterPic(n); under(0); c.remove(); c.width = 0; A0.width = A1.width = 0;
        } else await letterPic(n);
      } catch (e) { under(0); const c = $('.fl'); if (c) c.remove(); } busyL = 0; if (open === 'home' && V && V.fall !== down) fall(V.fall); else if (open === 'end' && down) fall(0);
    }
    function mood(k, away) { gone = away; const b = $('.box').classList; for (const i of [1, 2, 3]) b.toggle('k' + i, (away ? 3 : k) === i); }
    let G3 = null, asked = false;
    async function gym() {
      if (asked) return; asked = true;
      try {
        await A.kit(); const cv = document.createElement('canvas'); cv.className = 'man'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', woman ? 'A woman lifting a loaded bar' : 'A man lifting a loaded bar'); Kit3D.look(1); Kit3D.who(woman ? 'woman' : 'man'); const st = new Kit3D.Stage(cv); $('.box').appendChild(cv); G3 = { st, cv, set: '', f: {} }; if (gone) v = 0;
        cv.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); cv.remove(); G3 = null; }); kick();
      } catch (e) { G3 = null; }
    }
    const EX = (n) => (G.EXERCISES || []).find((e) => e.name === n);
    function pose() { // the right lifter for this screen: the deadlift on the front page, the muscles of today at the end
      const key = open === 'end' ? 'end|' + E.p1.join() : 'home'; if (G3.set === key) return; G3.set = key; Kit3D.who(woman ? 'woman' : 'man'); let f = G3.f[key];
      if (!f) {
        const dl = EX('Barbell deadlift'), ex = open === 'end' ? Object.assign({}, dl, { id: 'day-done', primary: E.p1, secondary: E.p2, _pairs: null, _hl: null }) : dl; f = new Kit3D.Lifter(G3.st); f.use(ex, { k: 'bar', kg: woman ? 60 : 100, step: 5, list: null }); f.rate = 0;
        let lo = 9, hi = -9, a = 0, b = 0; const T = f.tl.total, y = (i) => { f.pose(T * (i % 60) / 60); return f.loadAt.position.y; }; for (let i = 0; i <= 60; i++) { const q = y(i); if (q < lo - .001) { lo = q; a = i; } } for (let i = 0; i <= 60; i++) { const q = y(a + i); if (q > hi + .001) { hi = q; b = i; } } f.up = (q) => T * (((a + b * q) % 60) / 60); f.first = true; f.done(0); if (open === 'end') { for (const k in G3.f) if (k !== 'home') delete G3.f[k]; } G3.f[key] = f;
      }
      G3.st.show(f);
    }
    function shoot(dt) {
      const st = G3.st, c = st.cam, W = $('.box').offsetWidth, H = $('.box').offsetHeight; if (st.w !== W || st.h !== H) { st.w = W; st.h = H; st.r.setSize(W, H, false); }
      st.shake = Math.max(0, st.shake - dt * 3.4); st.rk = 1; st.on.tick(dt); const sh = st.shake * st.shake * .03; c.fov = 34; c.aspect = W / H; c.clearViewOffset(); c.position.set((Math.random() - .5) * sh, 1.25 + (Math.random() - .5) * sh, 6.6); c.lookAt(0, 1.05, 0); c.updateProjectionMatrix();
      st.key.position.set(-2.2, 4.4, 3.4); st.key.target.position.set(0, .9, 0); const q = st.key.shadow.camera; q.left = q.bottom = -1.9; q.right = q.top = 1.9; q.near = .1; q.far = 12; q.updateProjectionMatrix(); st.rim.position.set(1.5, 2.6, -4); st.rim.target.position.set(0, 1, 0); st.pool.scale.setScalar(4); st.pool.material.opacity = .5; st.ring.material.opacity = 0; st.r.render(st.scene, c); G3.cv.classList.add('on');
    }
    let still = 0; // frames left to draw once nothing moves, so plates and light settle
    function kick() { still = 40; if (on || !open) return; on = true; last = 0; requestAnimationFrame(loop); }
    function loop(t) {
      if (!open || document.hidden) { on = false; return; }
      const dt = last ? Math.min(.04, (t - last) / 1000) : .016, was = v; last = t; v += (u - v) * (calm() ? 1 : 1 - Math.exp(-dt * 3.2)); if (Math.abs(u - v) < .001) v = u; $('.nm.l').style.opacity = Math.pow(v, 1.3);
      let busy = v !== u || drag; if (G3) { pose(); const f = G3.st.on; if (open === 'end') { if (spin > 0 && !drag && !calm()) { spin -= dt; yaw += dt * .55 * Math.min(1, spin); busy = true; } f.g.rotation.y = yaw; f.t = f.up(1); f.done(E.sent ? 1 : .4); } else { f.g.rotation.y = -.72; f.t = f.up(v); if (f.skin) f.skin.o.visible = f.body.visible = !gone; f.lit = Math.max(0, .08 + v * .92 - dt * 2.2); if (was < 1 && v === 1) G3.st.bump(20); } shoot(dt); if (G3.st.shake > 0) busy = true; }
      if (busy) still = 40; else still--; if (still > 0) requestAnimationFrame(loop); else on = false;
    }
    function show() {
      if (!root) build(); if (!root.isConnected) document.body.appendChild(root); if (open !== 'home') { kept = ''; if (!open) v = 0; } open = 'home'; document.documentElement.classList.add('fh-on'); G.scrollTo(0, 0); paint(); gym();
    }
    function hide() { if (!open) return; open = ''; drag = 0; document.documentElement.classList.remove('fh-on'); root.remove(); if (G3) { G3.st.w = 0; G3.st.r.setSize(2, 2, false); } G.dispatchEvent(new Event('resize')); } // the hidden page gives its picture memory back while he trains
    // the app has new data, or an answer about a workout that was sent
    function refresh() { if (open === 'home') { const f = document.activeElement; if (!(f && f.tagName === 'INPUT' && root.contains(f))) paint(); } else if (open === 'end' && A.end().sent) finish(); }
    build(); return { show, hide, finish: () => { finish(); gym(); }, refresh, isOpen: () => !!open, where: () => open };
  }
  G.PetroFatHome = { mount };
})(window);
