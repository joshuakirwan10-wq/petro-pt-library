/* The 3D training screen. It takes the session from the app (the host in index.html) and writes every set back to the same log.
   Black iron plates: tap a plate, it flies on to the bar. Every logged set fills the plates and the muscles with more orange. */
(function (G) {
  'use strict';
  const { DATA, KIT, LIST } = G.PetroKit, K3 = G.Kit3D, by = {}; DATA.forEach((d) => { by[d[0]] = { k: d[3], m: d[4] }; });
  const BAR = { bar: 20, ez: 10, trap: 20, land: 20, sled: 0 }, PLATES = [25, 20, 15, 10, 5, 2.5, 1.25], fmt = (n) => Math.round(n * 100) / 100, esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const css = `
:host{--bg:#0D1114;--ink:#F4F6F7;--soft:#B7C2C9;--hot:#FF6A50;--dark:#14181B;--fill:#1F272C;--big:"Barlow Condensed","Arial Narrow",Arial,sans-serif;position:fixed;inset:0;z-index:2000;background:var(--bg);color:var(--ink);color-scheme:dark;font:500 16px/1.35 Barlow,Arial,sans-serif;-webkit-text-size-adjust:100%}
*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
#w{height:100%;max-width:520px;margin:0 auto;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top);color:var(--ink);font:500 16px/1.35 Barlow,Arial,sans-serif;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;-webkit-text-size-adjust:100%}
button,input{font:inherit;color:inherit}button{cursor:pointer;touch-action:manipulation}p,h1,h2,h3,ol{margin:0}
button:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
#bar{display:flex;align-items:center;gap:10px;padding:8px 12px 6px;flex:none}#bar button{min-height:44px;border:0;border-radius:22px;background:var(--fill);padding:0 16px;font-weight:700;white-space:nowrap}#bar p{flex:1;text-align:center;font-weight:600;color:var(--soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#app{flex:1;position:relative;overflow:hidden;display:flex;flex-direction:column;background:radial-gradient(120% 62% at 50% 34%,#29333A 0,#171E22 46%,#0D1114 78%)}
canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}#app>*:not(canvas){position:relative}
.top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:12px 20px 34px;margin-bottom:-26px;pointer-events:none;background:linear-gradient(rgba(13,17,20,.94) 40%,rgba(13,17,20,.72) 68%,rgba(13,17,20,0))}
.num{font:800 72px/.8 var(--big);display:flex;align-items:flex-end;gap:8px;white-space:nowrap}.num span{font:700 17px/1.05 Barlow,Arial,sans-serif;padding-bottom:2px}
.side{text-align:right;white-space:nowrap;font-weight:600;line-height:1.3}.side b{display:block;font-weight:700}.side .up{color:#FF8E78}
.mus{position:absolute!important;left:14px;top:100%;margin-top:-2px;display:flex;flex-direction:column;align-items:flex-start;gap:1px;pointer-events:none;z-index:1}.mus button{pointer-events:auto;border:0;border-radius:16px;background:rgba(13,17,20,.62);padding:4px 11px 4px 7px;min-height:33px;display:flex;align-items:center;gap:8px;font-weight:700;text-align:left}.mus i{flex:none;width:12px;height:12px;border-radius:50%;background:var(--hot)}.mus .b{font-size:14px;font-weight:600;color:#E3E8EB;min-height:30px;padding:3px 11px 3px 7px}.mus .b i{width:8px;height:8px;margin:0 2px;background:#FFA083}
.opts{display:flex;gap:6px;overflow-x:auto;margin:0 -16px 10px;padding:2px 16px;scrollbar-width:none}.opts::-webkit-scrollbar{display:none}.opts button{flex:1 0 auto;min-width:64px;height:46px;border:0;border-radius:23px;background:var(--fill);font-weight:700;padding:0 14px;white-space:nowrap}.opts button[aria-pressed=true]{background:#F4F6F7;color:var(--dark)}
.prog{height:6px;border-radius:3px;background:#3A464E;overflow:hidden;margin-bottom:12px}.prog i{display:block;height:100%;width:0;background:var(--hot)}.lines{list-style:none;margin:0 0 10px;padding:0;font-weight:600}.lines li{padding:3px 0}.rnd{width:100%;min-height:54px;border:0;border-radius:27px;background:var(--fill);font-weight:700;margin-bottom:8px}.num.wk{color:#FF8E78}
.foot{margin-top:auto;padding:26px 16px calc(12px + env(safe-area-inset-bottom));background:linear-gradient(rgba(13,17,20,0),rgba(13,17,20,.86) 26%,#0D1114 60%);pointer-events:none}.foot>*{pointer-events:auto}
.row{display:flex;align-items:flex-end;justify-content:space-between;gap:12px}
.kit{font-weight:600;color:var(--soft);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.lk{flex:none;border:0;background:none;padding:11px 0 11px 12px;margin:-11px 0;font-weight:700;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}.lk:disabled{visibility:hidden}#off{padding-top:3px;margin-top:-3px}
h1{font:800 34px/1 var(--big);text-wrap:balance}
.how{flex:none;width:44px;height:40px;margin:-3px 0;border-radius:20px;border:2px solid #4A575F;background:none;font:800 24px/1 var(--big)}
.subr{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:3px 0 10px;min-height:22px}.sub{white-space:pre-line}
.sets{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:5px;margin-bottom:10px}.sets i{height:6px;border-radius:3px;background:#3A464E;overflow:hidden}.sets i::after{content:"";display:block;height:100%;width:0;background:var(--hot);transition:width .5s}.sets i.on::after{width:100%}.sets i.now{background:#77858E}
.st{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}.st.one{grid-template-columns:1fr}
.step{display:grid;grid-template-columns:46px 1fr 46px;align-items:center;background:var(--fill);border-radius:28px;height:56px;padding:2px 4px}.step button{width:46px;height:46px;border:0;border-radius:50%;background:#36434B;font:600 26px/1 Barlow,Arial,sans-serif}
.step label{display:flex;align-items:baseline;justify-content:center;gap:3px;height:100%;line-height:52px}.step input{border:0;background:none;padding:0;text-align:right;font:800 27px/1 var(--big);height:48px;border-radius:8px;-webkit-user-select:text;user-select:text}.step small{font:600 14px Barlow,Arial,sans-serif;color:var(--soft)}
.go{width:100%;min-height:58px;border:0;border-radius:29px;background:var(--hot);color:var(--dark);font-weight:700;font-size:18px;padding:0 16px}.go.next{background:#F4F6F7}.btm{display:grid;gap:10px}.btm.two{grid-template-columns:1fr 1fr}.skp{min-height:58px;border:2px solid #F4F6F7;border-radius:29px;background:rgba(13,17,20,.4);font-weight:700;font-size:18px;padding:0 16px}
.tray{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-bottom:9px}.tray button{position:relative;border:0;background:none;padding:0;height:52px;display:grid;place-items:center;font:800 21px/1 var(--big)}
.tray span{width:51px;max-width:100%;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;color:#fff;background:radial-gradient(circle closest-side,#2B3338 0 70%,#14191C 73% 80%,var(--hot) 82% 94%,#14191C 96%);box-shadow:0 4px 9px rgba(0,0,0,.6);transition:transform .12s}.tray button:active span{transform:scale(.92)}
.tray button:nth-child(4) span{width:47px}.tray button:nth-child(5) span{width:44px}.tray button:nth-child(6) span{width:42px;font-size:18px}.tray button:nth-child(7) span{width:42px;font-size:17px}
.tray em{position:absolute;top:-5px;right:-1px;font:700 13px/20px Barlow,Arial,sans-serif;min-width:20px;height:20px;border-radius:10px;background:#F4F6F7;color:var(--dark);text-align:center;box-shadow:0 0 0 2px var(--bg)}
@keyframes up{0%{transform:none;opacity:1}38%{transform:translateY(-46px) scale(.8);opacity:0}39%{transform:translateY(16px) scale(.8);opacity:0}100%{transform:none;opacity:1}}.go1 span{animation:up .5s}
.rpe{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:8px}.rpe p{grid-column:1/-1;font:800 26px/1 var(--big);margin:2px 0 4px}.rpe button{height:74px;border:0;border-radius:18px;background:#36434B;font:800 32px/1 var(--big);padding:0}.rpe small{display:block;font:600 14px/1 Barlow,Arial,sans-serif;margin-top:5px;color:#DCE3E7}.rpe button[aria-pressed=true],.rpe button:active{background:var(--hot);color:var(--dark)}.rpe button[aria-pressed=true] small,.rpe button:active small{color:var(--dark)}
.go.quiet{background:none;color:var(--ink);min-height:46px;text-decoration:underline;text-underline-offset:3px;font-size:16px}
.best{list-style:none;margin:2px 0 14px;padding:0}.best li{display:grid;grid-template-columns:1fr auto;gap:0 14px;align-items:baseline;padding:9px 0;border-top:1px solid #2A343A}.best b{font-weight:700}.best strong{font:800 24px/1 var(--big);white-space:nowrap}.best small{grid-column:1/-1;font-size:15px;font-weight:600;color:var(--soft)}.best small.up{color:#FF8E78}
.sheet{position:absolute;inset:0;z-index:3;background:var(--bg);overflow-y:auto;-webkit-overflow-scrolling:touch}.sheet>div{max-width:520px;margin:0 auto;padding:calc(12px + env(safe-area-inset-top)) 18px calc(30px + env(safe-area-inset-bottom))}
.sheet .hd{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:6px}.sheet h2{font:800 32px/1 var(--big)}.sheet .hd button,.wide{min-height:46px;border:0;border-radius:23px;background:var(--fill);padding:0 18px;font-weight:700}.wide{display:flex;align-items:center;justify-content:center;width:100%;margin-top:12px;min-height:54px;border-radius:27px;color:var(--ink);text-decoration:none}
.sheet h3{font:800 22px/1 var(--big);margin:22px 0 6px}.sheet li{margin:0 0 8px}.sheet ol{padding-left:22px}.sheet p{margin-bottom:8px}
.mv{display:grid;grid-template-columns:30px 1fr auto;gap:8px;align-items:center;width:100%;min-height:54px;padding:6px 0;text-align:left;border:0;border-top:1px solid #2A343A;background:none;font-weight:600}.mv b{font:800 19px/1 var(--big);color:var(--soft)}.mv small{font-weight:600;font-size:15px;color:var(--soft);white-space:nowrap}.mv.on small{color:#FF8E78}.mv.now{color:#FF8E78}
@media (max-width:370px){.step{grid-template-columns:40px 1fr 40px;height:48px}.step button{width:40px;height:42px;border-radius:21px}.step input{font-size:22px;height:42px}.step small{font-size:13px}.rpe button{height:62px;font-size:27px}}
@media (max-height:680px){.num{font-size:58px}h1{font-size:30px}.kit{-webkit-line-clamp:1}}`;
  const html = `<div id="w"><div id="bar"><button type="button" id="x">Close</button><p id="ttl"></p><button type="button" id="mvs">Moves</button></div>
<div id="app"><canvas id="cv" role="img" aria-label="Your lift in 3D. Drag to turn it."></canvas>
<div class="top"><p class="num" id="num"></p><p class="side" id="side"></p><div class="mus" id="mus" role="group" aria-label="Muscles working. Tap one to see it"></div></div>
<div class="foot" id="foot"><div class="row" style="align-items:flex-start;margin-bottom:6px"><p class="kit" id="kit"></p><button type="button" class="lk" id="swap">Kit busy?</button></div>
<div class="row" style="align-items:center"><h1 id="name"></h1><button type="button" class="how" id="how" aria-label="How to do this move">?</button></div>
<div class="subr"><p class="sub" id="sub" aria-live="polite"></p><button type="button" class="lk" id="off"></button></div>
<ul class="best" id="best" hidden></ul><div class="sets" id="sets" role="img"></div><div class="rpe" id="rpe" role="group" aria-label="How hard was that set"></div><div class="tray" id="tray"></div><div class="opts" id="opts" role="group" aria-label="How long" hidden></div><div class="prog" id="prog" hidden><i></i></div><ul class="lines" id="lines" hidden></ul><button type="button" class="rnd" id="rnd" hidden></button><div class="st" id="steps"></div>
<div class="btm" id="btm"><button type="button" class="go" id="go"></button><button type="button" class="skp" id="skp" hidden>Skip</button></div></div></div></div><div class="sheet" id="sheet" role="dialog" hidden><div id="sh"></div></div>`;

  let H = null, root = null, $ = null, st = null, no3d = false, lift = null, on = false, raf = 0, sizes = null, was = 0, sec = 0, slow = 0, wake = null, said = '', hush = 0, last = '';
  // gi: group, j: move in it. ask: the set just logged that still needs an RPE. dr: a drop set being done. run: a timed set counting down
  let wm = null, gi = 0, pin = -1, once = false, ask = null, dr = null, run = null, seen = '', skip = {}, L = {}, Gs = [];
  const kindOf = (m) => (m.sled ? 'sled' : (by[m.id] || { k: 'body' }).k), big = (m) => ['body', 'band', 'cardio'].includes(kindOf(m)) && !/hold a (dumbbell|kettlebell|plate)|in each hand/i.test(m.note || ''), // no weight box, unless his note says to hold one
     loads = (k) => k in BAR;
  const stepOf = (m, k) => (k === 'stack' ? (/^leg-press/.test(m.id) ? 10 : 5) : k === 'sled' ? 10 : k === 'plate' ? 5 : 2.5);
  const per = (k, kg) => K3.split(Math.max(0, kg - BAR[k]) / (k === 'land' || k === 'sled' ? 1 : 2)), each = (k, l) => fmt(l.reduce((a, b) => a + b, 0) * (k === 'land' || k === 'sled' ? 1 : 2) + BAR[k]);
  function nudge(m, k, kg, d) { const A = LIST[k]; if (A) { let j = A.indexOf(kg); if (j < 0) { j = A.findIndex((x) => x > kg); if (j < 0) j = A.length - 1; else if (d > 0) return A[j]; } return A[Math.max(0, Math.min(A.length - 1, j + d))]; } const s = stepOf(m, k); return fmt(Math.max(loads(k) && k !== 'sled' ? 2.5 : s, Math.min(k === 'stack' ? s * 40 : 400, kg + d * s))); }
  // the first time there is no weight to start from: an empty bar, or the lightest one
  const first = (m, k) => (big(m) ? 0 : k === 'sled' ? (/^light-sled/.test(m.id) ? 10 : 152) : loads(k) ? BAR[k] : LIST[k] ? (LIST[k].find((x) => x >= 5) || LIST[k][0]) : stepOf(m, k));

  // where he is now: the move, the set and what is on the bar
  function here() {
    Gs = H.groups(); const g = Gs[gi]; if (!g) return null; let c = null;
    // a set just went in: stay on it until he says how hard it was
    if (dr) c = [dr.j, dr.i]; else if (ask && ask.gi === gi) c = [ask.j, ask.i]; else { if (pin >= 0 && g.moves[pin]) { const i = g.moves[pin].done.indexOf(false); if (i >= 0) c = [pin, i]; } if (!c) c = H.next(gi); }
    const full = !c, j = full ? (seen !== '' && g.moves[+seen] ? +seen : g.moves.length - 1) : c[0], i = full ? g.moves[j].n - 1 : c[1], m = g.moves[j], k = kindOf(m), x = m.rows ? m.rows[i] : null;
    const kg = dr ? dr.kg : x ? (x.kg === '' || x.kg == null ? first(m, k) : +x.kg) : 0, reps = dr ? dr.reps : x ? +x.reps || 10 : 0;
    const id = gi + '|' + j + '|' + m.name + (dr ? '|d' : ''); if (!L[id] || L[id].kg !== kg) L[id] = { kg, list: loads(k) ? per(k, kg) : [] };
    return { g, m, j, i, k, x, kg, reps, full, plates: L[id], id };
  }
  const setKg = (c, kg, list) => { L[c.id] = { kg, list: list || (loads(c.k) ? per(c.k, kg) : []) }; if (dr) dr.kg = kg; else H.kg(gi, c.j, c.i, kg); said = ''; };
  function mount(c, from) {
    const showKg = c.m.log && (!big(c.m) || c.kg > 0), info = { k: c.k, kg: showKg ? c.kg : 0, step: stepOf(c.m, c.k), list: loads(c.k) ? c.plates.list.slice() : null }, ex = c.m.id && H.ex(c.m.id), frac = c.full ? 1 : c.m.done.filter(Boolean).length / c.m.n;
    if (no3d || !ex) { lift = null; $('#cv').style.visibility = 'hidden'; last = ''; return; } $('#cv').style.visibility = '';
    const key = c.gi + c.id.replace('|d', '') + '|' + c.m.id, w = info.kg + '|' + (info.list || '').toString();
    if (key !== last) { if (lift) lift.dispose(); lift = new K3.Lifter(st); lift.use(ex, info); lift.done(frac); st.show(lift); last = key; lift.w = w; lift.f = frac; return; }
    if (lift.w !== w) { lift.info.list = info.list; lift.kg(info.kg, from); lift.w = w; } if (lift.f !== frac) { lift.done(frac); lift.f = frac; }
  }
  // the names of the muscles that are lit. Tap one and he turns to show it
  function muscles(id) {
    const e = id && H.ex(id), B = $('#mus'), key = lift && e ? id : ''; if (B.dataset.k === key) return; B.dataset.k = key; B.innerHTML = '';
    if (!key) return; const add = (list, c) => list.forEach((m) => { const b = document.createElement('button'); b.type = 'button'; b.className = c; b.dataset.m = m; b.innerHTML = '<i></i><span></span>'; b.lastChild.textContent = H.muscle(m); b.setAttribute('aria-label', H.muscle(m) + (c === 'a' ? ', works the most' : ', helps') + '. Tap to see it'); B.append(b); });
    add(e.primary || [], 'a'); add((e.secondary || []).slice(0, 3), 'b');
  }
  const works = (e) => ((e.primary || []).length ? '<h3>Muscles working</h3><p><b>' + esc(e.primary.map((m, i) => (i ? H.muscle(m).toLowerCase() : H.muscle(m))).join(', ').replace(/, ([^,]*)$/, ' and $1')) + '</b> ' + (e.primary.length > 1 ? 'do' : 'does') + ' most of the work.' + ((e.secondary || []).length ? ' ' + esc(e.secondary.map((m) => H.muscle(m).toLowerCase()).join(', ').replace(/^./, (q) => q.toUpperCase()).replace(/, ([^,]*)$/, ' and $1')) + (e.secondary.length > 1 ? ' help.' : ' helps.') : '') + '</p>' : '');
  const clock = (n) => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');

  /* ---------- cardio, and the timed blocks in a rugby plan: one clock that runs the whole session ----------
     cd: { id, name, text, p: the plan, ref: where it sits in the session or null, at: when it started, el: seconds done, i: step, rounds, done } */
  let cd = null;
  const openEnd = () => cd.p.type === 'stopwatch' || cd.p.type === 'runwalk', total = () => cd.p.steps.reduce((a, x) => a + x.sec, 0), spent = () => cd.el + (cd.at ? (Date.now() - cd.at) / 1000 : 0);
  function where(t) {
    if (openEnd()) { if (t < 10) return { i: 0, kind: 'ready', name: 'Get ready', left: 10 - t }; const q = t - 10; if (cd.p.type === 'stopwatch') return { i: 1, kind: 'work', name: '', up: q }; const r = q % (cd.p.run + cd.p.walk), n = Math.floor(q / (cd.p.run + cd.p.walk)); return r < cd.p.run ? { i: 1 + n * 2, kind: 'work', name: 'run', left: cd.p.run - r, tot: q } : { i: 2 + n * 2, kind: 'rest', name: 'walk', left: cd.p.run + cd.p.walk - r, tot: q }; }
    let q = t; for (let i = 0; i < cd.p.steps.length; i++) { const x = cd.p.steps[i]; if (q < x.sec) return { i, kind: x.kind, name: x.name, sub: x.sub, left: x.sec - q }; q -= x.sec; } return { i: cd.p.steps.length, end: 1 };
  }
  function cardio(id, k) { const e = H.ex(id); if (!e) return; if (wm) { wm = null; H.warmDone(); } if (!(cd && cd.id === id && !k && !cd.done && !cd.ref)) { cd = { id, name: e.name, p: H.plan(id, k), ref: null, at: 0, el: 0, i: -1, rounds: 0, done: '' }; } ask = dr = run = null; H.noRest(); $('#sheet').hidden = true; paint(); }
  function block(c) { cd = { id: c.m.id, name: c.m.name, text: c.m.text, p: { opts: [], type: 'plan', steps: [{ name: 'Get ready', sec: 10, kind: 'ready' }].concat(c.m.steps), sum: c.m.note, setup: c.m.text, list: null }, ref: { gi, j: c.j }, at: 0, el: 0, i: -1, rounds: 0, done: '' }; ask = dr = null; H.noRest(); paint(); }
  function cdGo() { if (cd.at) { cd.el = spent(); cd.at = 0; } else { cd.at = Date.now(); if (!cd.el) H.cue('tick'); stay(); } paint(); }
  function cdEnd() {
    const t = Math.max(0, openEnd() ? spent() - 10 : Math.min(spent(), total()) - 10), mins = Math.max(1, Math.round(t / 60)); cd.at = 0; cd.el = 0;
    if (cd.ref) { const { gi: g, j } = cd.ref, m = H.groups()[g].moves[j]; cd = null; gi = g; for (let i = 0; i < m.n; i++) if (!m.done[i]) H.log(g, j, i, true); return after(j, m.n - 1); }
    const mine = H.cardioDone(cd.id); let say1 = cd.p.type === 'amrap' ? cd.rounds + (cd.rounds === 1 ? ' round' : ' rounds') + ' in ' + mins + (mins === 1 ? ' minute' : ' minutes') + '. Beat it next time.' : mins + (mins === 1 ? ' minute' : ' minutes') + ' in.';
    if (cd.p.km && t >= 600) { const pb = H.ran(cd.id, t, cd.p.key); say1 = cd.p.km + ' km in ' + clock(Math.floor(t)) + ', ' + clock(Math.round(t / cd.p.km)) + ' per km.' + (pb ? ' Your best time.' : ''); }
    cd.done = say1 + (mine ? ' Ticked off as today\'s cardio.' : ''); cd.mine = mine; if (st) st.bump(6, true); paint();
  }
  function cdTick() {
    if (!cd || !cd.at) return; const t = spent(), w = where(t); if (w.end) { H.cue('end'); return cdEnd(); }
    if (w.i !== cd.i) { if (cd.i >= 0) H.cue(w.kind === 'work' ? 'work' : 'rest'); cd.i = w.i; cd.cue = -1; }
    const s = Math.ceil(w.left || 0), len = openEnd() ? 20 : cd.p.steps[w.i].sec; if (w.left && len >= 10 && s <= 3 && s >= 1 && s !== cd.cue) { cd.cue = s; H.cue('tick'); }
    paintCd();
  }
  function mountCd() {
    const ex = H.ex(cd.id); if (no3d || !ex) { lift = null; last = ''; $('#cv').style.visibility = 'hidden'; return; } $('#cv').style.visibility = '';
    const key = 'cd|' + cd.id; if (key !== last) { if (lift) lift.dispose(); lift = new K3.Lifter(st); lift.use(ex, { k: by[cd.id] ? by[cd.id].k : 'cardio', kg: 0, step: 5, list: null }); lift.done(0); st.show(lift); last = key; lift.w = lift.f = null; }
  }
  function paintCd() {
    mountCd(); muscles(cd.id); const w = where(cd.at || cd.el ? spent() : 0), on1 = cd.at || cd.el, fin = !!cd.done, p = cd.p, today = H.cardio().today, tx = (q, t) => { $(q).textContent = t; }, hide = (q, v) => { $(q).hidden = v; };
    if (lift) lift.rate = fin || !cd.at ? (on1 ? .0001 : 1) : w.kind === 'work' ? 1.12 : .5;
    tx('#ttl', cd.ref ? H.title() : 'Cardio'); tx('#mvs', cd.ref ? 'Moves' : 'All cardio');
    const label = (p.opts.find((o) => o[0] === p.key) || ['', ''])[1], num = fin ? ['Done', ''] : !on1 ? (cd.ref ? [clock(total() - 10), 'in total'] : openEnd() ? ['0:00', ''] : [clock(total() - 10), '']) : w.up != null ? [clock(Math.floor(w.up)), 'running'] : [clock(Math.ceil(w.left)), (w.name || '').length < 13 ? w.name.toLowerCase() : ''];
    tx('#num', num[0]); if (num[1]) { const q = document.createElement('span'); q.textContent = num[1]; $('#num').append(q); } $('#num').className = 'num' + (on1 && !fin && w.kind === 'work' && cd.at ? ' wk' : '');
    tx('#side', !cd.ref && today && today.id === cd.id && !fin ? (today.done ? 'Done today' : 'On your plan') : ''); tx('#kit', fin ? '' : on1 && w.kind !== 'ready' && (w.name || '').length >= 13 ? w.name : p.setup || ''); tx('#name', cd.name); hide('#how', false); hide('#swap', true);
    tx('#sub', fin ? cd.done : !on1 ? p.sum : !cd.at ? 'Paused.' : w.kind === 'ready' ? 'Starting soon.' : w.tot != null ? clock(Math.floor(w.tot)) + ' so far.' : w.up != null ? 'Tap Finish at ' + p.km + ' km.' : p.type === 'zone2' ? 'Easy pace. You can still talk in full sentences.' : w.sub || '');
    hide('#sets', true); hide('#rpe', true); hide('#tray', true); hide('#steps', true); hide('#best', true); skipBtn(!fin && !cd.ref); const O = $('#opts'); O.hidden = on1 || fin || p.opts.length < 2; const ok = cd.id + '|' + p.key; if (!O.hidden && O.dataset.k !== ok) { O.dataset.k = ok; O.innerHTML = p.opts.map((o) => '<button type="button" data-k="' + esc(o[0]) + '" aria-pressed="' + (o[0] === p.key) + '">' + esc(o[1]) + '</button>').join(''); }
    const L = $('#lines'); L.hidden = !p.list || fin; if (p.list && L.dataset.k !== ok) { L.dataset.k = ok; L.innerHTML = p.list.map((x) => '<li>' + esc(x) + '</li>').join(''); }
    hide('#prog', !on1 || fin || openEnd()); $('#prog i').style.width = Math.max(0, Math.min(100, (spent() - 10) / (total() - 10) * 100)) + '%';
    hide('#rnd', !(p.type === 'amrap' && on1 && !fin)); tx('#rnd', 'Round done, ' + cd.rounds + ' so far');
    const o = $('#off'); o.dataset.do = fin ? (cd.mine ? 'cdundo' : '') : on1 ? 'cdend' : cd.ref ? 'cdback' : ''; o.textContent = fin ? 'Undo' : on1 ? 'Finish' : 'Back'; o.disabled = !o.dataset.do; o.hidden = false;
    $('#go').className = 'go' + (fin ? ' next' : ''); const nx = Gs.length ? nextGroup() : -1; tx('#go', fin ? (nx >= 0 ? 'Back to your session' : 'Finish') : cd.at ? 'Pause' : cd.el ? 'Resume' : 'Start'); const h = $('#foot').offsetHeight; if (h !== cd.h) { cd.h = h; sizes = null; }
  }
  // cardio on its own: Pause or Resume on the left, Skip on the right. Skip leaves it unticked and moves on, Finish counts it
  function skipBtn(v) { $('#skp').hidden = !v; $('#btm').classList.toggle('two', v); }
  const back = () => (!Gs.length ? -1 : Gs[gi] && open1(Gs[gi]) ? gi : nextGroup()); // to where he left off, not the next one along
  function cdSkip() { if (!cd || cd.ref || cd.done) return; const n = back(); lifting(); n < 0 ? close(Gs.length ? 'end' : '') : goTo(n); }
  // back to the lifting screen: put back what the cardio screen hid
  function lifting() { cd = null; skipBtn(false); for (const q of ['#opts', '#prog', '#lines', '#rnd']) $(q).hidden = true; $('#num').className = 'num'; if (lift) lift.rate = 1; }

  /* ---------- the warm up: one move at a time, then straight into the first set ---------- */
  // wm: { L: the list, i: which one, end: when a timed one runs out }
  function warm() { const L = H.warm(); if (!L.length) return false; wm = { L, i: 0, end: 0 }; paint(); return true; }
  function wmOut() { wm = null; if (lift) lift.rate = 1; last = ''; H.warmDone(); paint(); }
  function wmNext() { const t = wm.L[wm.i].sec && wm.end; wm.end = 0; if (++wm.i >= wm.L.length) return wmOut(); if (t && wm.L[wm.i].sec) wm.end = Date.now() + wm.L[wm.i].sec * 1000; H.cue(wm.end ? 'work' : 'tick'); paint(); }
  function wmGo() { const x = wm.L[wm.i]; stay(); if (x.sec && !wm.end) { wm.end = Date.now() + x.sec * 1000; H.cue('work'); return paint(); } wmNext(); }
  function paintWm() {
    const x = wm.L[wm.i], ex = H.ex(x.id), k = (by[x.id] || { k: 'body' }).k, nx = wm.L[wm.i + 1], left = wm.end ? Math.max(0, Math.ceil((wm.end - Date.now()) / 1000)) : 0;
    if (no3d || !ex) { lift = null; last = ''; $('#cv').style.visibility = 'hidden'; } else { $('#cv').style.visibility = ''; const key = 'wm|' + x.id; if (key !== last) { if (lift) lift.dispose(); lift = new K3.Lifter(st); lift.use(ex, { k, kg: ['body', 'band', 'cardio'].includes(k) ? 0 : first({ id: x.id }, k), step: 5, list: loads(k) ? [] : null }); lift.done(0); st.show(lift); last = key; lift.w = lift.f = null; } }
    muscles(x.id); $('#ttl').textContent = H.title(); $('#mvs').textContent = 'Moves'; $('#side').textContent = '';
    $('#num').textContent = wm.end ? clock(left) : 'Warm up'; { const q = document.createElement('span'); q.textContent = (wm.i + 1) + ' of ' + wm.L.length; $('#num').append(q); }
    $('#kit').textContent = x.part; $('#name').textContent = x.name; $('#how').hidden = !x.id; $('#swap').hidden = true; $('#sub').textContent = x.dose;
    $('#sets').hidden = false; $('#sets').setAttribute('aria-label', wm.i + ' of ' + wm.L.length + ' done'); $('#sets').innerHTML = wm.L.map((y, n) => '<i class="' + (n < wm.i ? 'on' : n === wm.i ? 'now' : '') + '"></i>').join('');
    for (const q of ['#rpe', '#tray', '#steps', '#best']) $(q).hidden = true; const o = $('#off'); o.dataset.do = 'wmskip'; o.textContent = 'Skip warm up'; o.disabled = o.hidden = false;
    $('#go').className = 'go'; $('#go').textContent = x.sec && !wm.end ? 'Start ' + x.sec + ' seconds' : nx ? 'Next: ' + (nx.name.length > 26 ? nx.name.split(',')[0] : nx.name) : 'Warm up done, start lifting'; sizes = null;
  }

  function paint(from) {
    if (wm) return paintWm(); if (cd) return paintCd(); if (!$('#opts').hidden || !$('#prog').hidden || !$('#rnd').hidden || !$('#lines').hidden) lifting();
    const c = here(); if (!c) return; c.gi = gi; mount(c, from); muscles(c.m.id); const { g, m, k, x, full } = c, left = H.left(), all = Gs.flatMap((q) => q.moves.map((y, n) => [q.gi, n])), at = all.findIndex((q) => q[0] === gi && q[1] === c.j) + 1;
    if (run && !left && run.side < m.sides) { run.side++; H.timer(m.secs, 'rest'); H.cue('rest'); return paint(); }
    if (run && !left) { const r = run; run = null; H.log(r.gi, r.j, r.i, true); H.rest(r.gi, r.j, r.i); return after(r.j, r.i); }
    const asks = !!ask && !dr && !full, resting = left > 0 && !run && !full && !dr, showKg = m.log && (!big(m) || c.kg > 0) && !full, prev = m.log && !full && !dr ? H.last(gi, c.j, c.i) : null, up = prev && prev.kg > 0 ? fmt(c.kg - prev.kg) : 0;
    $('#ttl').textContent = H.title(); $('#mvs').textContent = 'Moves ' + at + '/' + all.length;
    const num = asks ? ['Set ' + (c.i + 1), 'done'] : run ? [clock(left), ''] : resting ? [clock(left), 'rest'] : full ? ['Done', ''] : dr ? ['Drop ' + (dr.n > 1 ? dr.k + 1 : 'set'), ''] : [(m.log ? 'Set ' : 'Round ') + (c.i + 1), 'of ' + m.n];
    $('#num').textContent = num[0]; if (num[1]) { const s = document.createElement('span'); s.textContent = num[1]; $('#num').append(s); }
    const side = $('#side'); side.textContent = ''; const add = (t, cl) => { const b = document.createElement('b'); b.textContent = t; if (cl) b.className = cl; side.append(b); };
    if (asks) { if (left > 0) { side.append('Rest'); add(clock(left)); } } else if (resting) add((m.log ? 'Set ' : 'Round ') + (c.i + 1) + ' of ' + m.n + ' next'); if (!asks && prev && (prev.kg > 0 || big(m))) { side.append('Last time ' + (prev.kg > 0 ? H.kgs(prev.kg) + '\u00a0kg x ' : '') + prev.reps + (prev.kg > 0 ? '' : ' reps')); if (up > 0) add(H.kgs(up) + ' kg more', 'up'); }
    $('#kit').textContent = full || asks ? '' : (m.order && g.moves.length > 1 ? m.order + '. ' : '') + (dr ? 'Straight in, no rest. Keep going until you have 1 rep left.' : m.text + (m.note ? '. ' + m.note : '')); $('#name').textContent = full ? (g.name.length > 1 ? g.name.split(',')[0] + ' done' : m.name + ' done') : m.name; $('#how').hidden = !m.id || full;
    let sub = ''; const l = c.plates.list, off = loads(k) && m.log && !full && each(k, l) !== c.kg;
    if (full) sub = m.log ? (g.moves.length > 1 ? 'Your heaviest set on each.' : 'Your heaviest set today.') : 'Good work.'; else if (asks) sub = (c.kg > 0 && x && x.kg !== '' ? H.kgs(c.kg) + ' kg x ' + c.reps : c.reps + (c.reps === 1 ? ' rep' : ' reps')) + ' is in. Tap your RPE.';
    else if (said) sub = said; else if (run) sub = m.sides === 2 ? (run.side === 1 ? 'First side.' : 'Switch. Other side now.') : m.sides > 2 ? 'Direction ' + run.side + ' of ' + m.sides + '.' : 'Keep going.'; else if (!m.log) sub = m.steps ? 'Tap start and the clock runs every part for you.' : m.secs ? m.sides === 2 ? 'Tap start. The clock does both sides.' : m.sides > 2 ? 'Tap start. Hold each direction, the clock counts all ' + m.sides + '.' : 'Tap start and hold until the clock runs out.' : 'Tap when you finish the round.';
    else if (!showKg) sub = 'Your own body weight.'; else if (/^light-sled/.test(m.id)) sub = c.kg > 30 ? 'Too heavy. 30 kg is the most on this one.' : 'On the sled. 10 to 30 kg.'; else if (k === 'sled') sub = c.kg < 152 ? 'The sled should be 152 kg or more.' : 'On the sled.'; else if (loads(k)) sub = c.kg < BAR[k] ? 'A lighter bar.' : l.length ? (k === 'land' ? 'on it' : 'each side') + (off ? ', about ' : ': ') + l.join(' + ') : 'Just the bar.';
    else sub = k === 'stack' ? 'Pin in ' + H.kgs(c.kg) + ' kg.' : k === 'db' ? H.kgs(c.kg) + ' kg in each hand.' : H.kgs(c.kg) + ' kg.';
    if (!full && !asks && !said && !dr && m.log && showKg && x && x.kg === '' && c.i === 0) sub = 'First time on this one. Start light.'; $('#sub').textContent = sub.replace(/^./, (q) => q.toUpperCase());
    const q = $('#sets'); q.setAttribute('aria-label', m.done.filter(Boolean).length + ' of ' + m.n + ' done'); q.innerHTML = full ? '' : m.done.map((d, n) => '<i class="' + (d ? 'on' : n === c.i ? 'now' : '') + '"></i>').join(''); q.hidden = full;
    const tray = !full && !run && m.log && loads(k) && k !== 'sled' && !!(lift && lift.load) && !ask; $('#tray').hidden = !tray;
    if (tray) { if (!$('#tray').children.length) $('#tray').innerHTML = PLATES.map((p) => '<button type="button" data-p="' + p + '"><span>' + p + '</span><em hidden></em></button>').join(''); for (const b of $('#tray').children) { const n = l.filter((p) => p === +b.dataset.p).length, e = b.lastElementChild; e.hidden = !n; e.textContent = n; b.setAttribute('aria-label', 'Add ' + b.dataset.p + ' kg' + (k === 'land' ? '' : ' each side') + (n ? ', ' + n + ' on now' : '')); } }
    // the link under the name: undo the set just logged, take a plate off, or leave the drop set
    const o = $('#off'); o.dataset.do = asks ? 'undo' : dr ? 'skip' : tray && l.length ? 'plate' : ''; o.textContent = asks ? 'Undo set' : dr ? 'Skip it' : 'Take one off'; o.disabled = !o.dataset.do; o.hidden = full; const cw = full && nextGroup() < 0 ? walk() : null; if (cw) { o.dataset.do = 'end'; o.textContent = 'Finish workout'; o.disabled = o.hidden = false; }
    $('#rpe').hidden = !asks; if (asks && !$('#rpe').children.length) $('#rpe').innerHTML = '<p>How hard was that set?</p>' + H.rpes.map((v) => '<button type="button" data-v="' + v + '" aria-label="RPE ' + v + ', ' + (10 - v || 'no') + ' more">' + v + '<small>' + (+v === 10 ? 'all out' : (10 - v) + ' left') + '</small></button>').join('');
    const BL = $('#best'); BL.hidden = !full; if (full) { const S1 = H.sum(gi); BL.innerHTML = S1.map((s) => '<li><b>' + esc(s.name) + '</b><strong>' + (s.kg ? H.kgs(s.kg) + ' kg x ' + s.reps : s.reps + ' reps') + '</strong><small class="' + (s.up ? 'up' : '') + '">' + esc(s.say) + '</small></li>').join(''); BL.hidden = !S1.length; if (!S1.length) $('#sub').textContent = 'Good work.'; }
    $('#swap').hidden = !m.swap || full || !!dr || asks; $('#swap').disabled = !!run;
    const shape = [m.log && !full && !run && !asks, showKg].join(), S = $('#steps'); if (S.dataset.s !== shape) { S.dataset.s = shape; const sp = (d, t, mode) => '<div class="step"><button type="button" data-s="' + d + '" data-d="-1" aria-label="Less ' + t + '">\u2212</button><label><input id="v-' + d + '" inputmode="' + mode + '" autocomplete="off" aria-label="' + t + '"><small>' + t + '</small></label><button type="button" data-s="' + d + '" data-d="1" aria-label="More ' + t + '">+</button></div>'; S.innerHTML = shape.startsWith('true') ? (showKg ? sp('kg', 'kg', 'decimal') : '') + sp('n', k === 'sled' ? 'push' : 'reps', 'numeric') : ''; S.className = 'st' + (showKg ? '' : ' one'); S.hidden = !shape.startsWith('true'); }
    const val = (d, v) => { const e = $('#v-' + d); if (e && root.activeElement !== e) { e.value = v; e.style.width = Math.max(1, String(v).length) * .47 + .25 + 'em'; } }; val('kg', H.kgs(c.kg)); val('n', c.reps);
    const nx = nextGroup(), b = $('#go'); b.className = 'go' + (full ? ' next' : asks ? ' quiet' : ''); b.textContent = asks ? 'Skip' : full ? (nx < 0 ? (cw ? 'Next: ' + cw.name : 'Finish workout') : 'Next: ' + (Gs[nx].name.length > 1 && Gs[nx].moves.length > 1 ? Gs[nx].name + ', ' + Gs[nx].moves[0].name : Gs[nx].moves[0].name)) : run ? 'Stop and log it' : dr ? 'Log drop set' : m.log ? 'Log set ' + (c.i + 1) : m.steps ? 'Start the timer' : m.secs ? 'Start ' + m.secs + ' seconds' + (m.sides === 2 ? ' each side' : m.sides > 2 ? ' each way' : '') : m.n > 1 ? 'Round ' + (c.i + 1) + ' done' : 'Done'; sizes = null;
  }
  // the daily walk, or the cardio on the plan, once the lifting is done
  const walk = () => { const t = H.cardio().today; return t && !t.done ? t : null; };
  const open1 = (g) => !g.test && g.moves.some((m) => m.done.includes(false));
  function nextGroup() { const a = Gs.findIndex((g, n) => n > gi && open1(g)); return a >= 0 ? a : Gs.findIndex((g, n) => n !== gi && open1(g)); }
  function goTo(g, j) { if (wm) { wm = null; H.warmDone(); } if (cd) lifting(); gi = g; pin = j == null ? -1 : j; ask = dr = run = null; seen = ''; H.noRest(); $('#sheet').hidden = true; paint(); }

  // a set is in: maybe a drop set, then rest or the next move
  function after(j, i) {
    seen = String(j); const m = H.groups()[gi].moves[j]; if (pin >= 0) pin = !once && m.done.includes(false) ? j : -1; once = false; if (st) st.bump(6, true);
    ask = m.log && !m.sled && H.rpes.length ? { gi, j, i, name: m.name } : null; if (!ask) $('#rpe').innerHTML = '';
    const ds = m.log && m.rows[i].drops || [], k = ds.findIndex((d) => !(+d.reps > 0));
    if (m.log && k >= 0 && !skip[gi + '|' + j + '|' + i]) { const b = +(k ? ds[k - 1].kg : m.rows[i].kg) || 0; H.noRest(); dr = { j, i, k, n: ds.length, kg: b ? Math.max(2.5, Math.round(b * .75 / 2.5) * 2.5) : 0, reps: +m.rows[i].reps || 8 }; } else dr = null;
    paint();
  }
  // a number still being typed counts first, then the tap
  const typed = () => { const e = root.activeElement; if (e && e.blur) e.blur(); };
  function press() {
    typed(); if (wm) return wmGo(); if (ask && !dr) { ask = null; $('#rpe').innerHTML = ''; return paint(); } if (cd) { if (!cd.done) return cdGo(); const n = back(); lifting(); return n < 0 ? close(Gs.length ? 'end' : '') : goTo(n); }
    const c = here(); if (!c) return;
    if (c.full) { const n = nextGroup(), w = n < 0 && walk(); return w ? cardio(w.id) : n < 0 ? close('end') : goTo(n); }
    if (c.m.steps) return block(c);
    if (run) { const r = run; run = null; H.noRest(); H.log(r.gi, r.j, r.i, true); H.rest(r.gi, r.j, r.i); return after(r.j, r.i); }
    if (dr) { const d = dr; H.drop(gi, d.j, d.i, d.k, d.kg, d.reps); dr = null; H.rest(gi, d.j, d.i); const keep = ask; after(d.j, d.i); if (keep) { ask = keep; paint(); } return; }
    if (c.m.log) { H.kg(gi, c.j, c.i, big(c.m) && !c.kg ? '' : c.kg); H.reps(gi, c.j, c.i, c.k === 'sled' ? 1 : c.reps); H.log(gi, c.j, c.i, true); }
    else if (c.m.secs) { H.noRest(); ask = null; run = { gi, j: c.j, i: c.i, side: 1 }; H.timer(c.m.secs, 'rest'); return paint(); } else H.log(gi, c.j, c.i, true);
    H.rest(gi, c.j, c.i); after(c.j, c.i);
  }
  const say = (t) => { said = t; paint(); clearTimeout(hush); hush = setTimeout(() => { said = ''; if (on) paint(); }, 2200); };

  function sheet(kind) {
    const c = cd || wm ? null : here(); let h = '';
    if (kind === 'moves') h = '<div class="hd"><h2>' + esc(Gs.length ? H.title() : 'All cardio') + '</h2><button type="button" data-x="1">Close</button></div>' + Gs.map((g) => (g.test ? '' : (g.name.length > 1 && g.moves.length > 1 ? '<h3>' + esc(g.name) + '</h3>' : '') + g.moves.map((m, j) => { const d = m.done.filter(Boolean).length; return '<button type="button" class="mv' + (d >= m.n ? ' on' : '') + (c && g.gi === gi && j === c.j ? ' now' : '') + '" data-g="' + g.gi + '" data-j="' + j + '"><b>' + esc(m.order) + '</b><span>' + esc(m.name) + '</span><small>' + (d >= m.n ? 'Done' : d ? d + ' of ' + m.n : m.n + (m.log ? ' sets' : m.n > 1 ? ' rounds' : ' round')) + '</small></button>'; }).join(''))).join('') + (Gs.length ? '<button type="button" class="wide" data-fix="1">Change a set I logged</button>' : '') + cardioList();
    else { const m = wm ? Object.assign({ text: wm.L[wm.i].dose, note: '' }, wm.L[wm.i]) : cd ? { id: cd.id, name: cd.name, text: cd.text || cd.p.sum, note: cd.ref ? cd.p.sum : cd.p.note } : c.m, e = H.ex(m.id) || {}, gd = wm ? null : cd ? cd.ref && H.groups()[cd.ref.gi].moves[cd.ref.j].guide : c.m.guide; h = '<div class="hd"><h2>' + esc(m.name) + '</h2><button type="button" data-x="1">Close</button></div>' + '<p>' + esc(m.text) + '</p>' + (m.note ? '<p>' + esc(m.note) + '</p>' : '') + (gd ? '<h3>How to run it</h3><ol>' + gd.map((s) => '<li>' + esc(s) + '</li>').join('') + '</ol>' : '') + works(e) + '<h3>How to do it</h3><ol>' + (e.steps || []).map((s) => '<li>' + esc(s) + '</li>').join('') + '</ol>' + ((e.cues || []).length ? '<h3>Think about this</h3>' + e.cues.map((s) => '<p>' + esc(s) + '</p>').join('') : '') + (e.mistake ? '<h3>Common mistake</h3><p>' + esc(e.mistake) + '</p>' : '') + '<a class="wide" target="_blank" rel="noopener" href="https://wa.me/27635028839?text=' + encodeURIComponent('Hi Josh, I have a question about the ' + m.name) + '">Ask me on WhatsApp</a>'; }
    $('#sh').innerHTML = h; $('#sheet').setAttribute('aria-label', kind === 'moves' ? 'Moves in this session' : 'How to do this move'); $('#sheet').hidden = false; $('#sheet').scrollTop = 0; $('#sh [data-x]').focus({ preventScroll: true });
  }
  function cardioList() {
    const C1 = H.cardio(), t = C1.today, row = (e, small, done) => '<button type="button" class="mv' + (done ? ' on' : '') + (cd && cd.id === e.id ? ' now' : '') + '" data-c="' + e.id + '"><b></b><span>' + esc(e.name) + '</span><small>' + esc(small) + '</small></button>';
    let h = '<h3 id="cdl"' + (Gs.length ? '' : ' hidden') + '>Cardio</h3>' + (t ? row(t, t.done ? 'Done' : t.text + ', every day', t.done) : ''); for (const e of C1.all) if (!t || e.id !== t.id) h += row(e, e.group, false); return h;
  }
  // straight to the cardio part of the list, under any moves
  function toCardio() { const go = () => { const q = $('#sheet'), h = $('#cdl'); if (h) q.scrollTop += h.getBoundingClientRect().top - q.getBoundingClientRect().top - 12; }; go(); requestAnimationFrame(go); }
  function build() {
    const host = document.createElement('div'); host.id = 'lift'; host.setAttribute('role', 'dialog'); host.setAttribute('aria-label', 'Your session'); document.body.appendChild(host); root = host.attachShadow({ mode: 'open' }); root.innerHTML = '<style>' + css + '</style>' + html; $ = (s) => root.querySelector(s);
    $('#x').addEventListener('click', () => close('')); $('#mvs').addEventListener('click', () => { sheet('moves'); if (cd && !cd.ref && Gs.length) toCardio(); });
    $('#mus').addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b && st) st.turn(b.dataset.m); });
    $('#opts').addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b && cd) cardio(cd.id, b.dataset.k); });
    $('#rnd').addEventListener('click', () => { if (cd) { cd.rounds++; H.cue('tick'); paint(); } }); $('#how').addEventListener('click', () => sheet('how')); $('#go').addEventListener('click', press); $('#skp').addEventListener('click', cdSkip);
    $('#swap').addEventListener('click', () => { const c = here(); if (!c || !c.m.swap || run) return; H.swap(gi, c.j); ask = null; L = {}; paint(); const n = here(); if (n) say('Swapped to ' + n.m.name.toLowerCase() + '.'); });
    $('#off').addEventListener('click', () => { typed(); { const d = $('#off').dataset.do; if (d === 'wmskip') return wmOut(); if (d === 'cdend') return cdEnd(); if (d === 'cdback') { lifting(); return paint(); } if (d === 'end') return close('end'); if (d === 'cdundo') { H.cardioUndo(); return cardio(cd.id, cd.p.key); } } const c = here(), d = $('#off').dataset.do; if (d === 'undo') { const a = ask; ask = dr = null; $('#rpe').innerHTML = ''; H.noRest(); H.log(a.gi, a.j, a.i, false); pin = a.j; once = true; return paint(); } if (d === 'skip') { const q = dr; skip[gi + '|' + q.j + '|' + q.i] = 1; dr = null; H.rest(gi, q.j, q.i); return paint(); } if (d === 'plate') { const l = c.plates.list.slice(0, -1); setKg(c, each(c.k, l), l); paint(); } });
    $('#tray').addEventListener('click', (ev) => {
      const b = ev.target.closest('button'); if (!b) return; typed(); const c = here(); if (!c) return; const p = +b.dataset.p, l = c.plates.list.concat([p]); if (!K3.room(l)) return say('The bar is full. Take one off first.');
      const r = b.getBoundingClientRect(); b.classList.remove('go1'); void b.offsetWidth; b.classList.add('go1'); setKg(c, each(c.k, l), l); paint(st ? st.from(r.left + r.width / 2, r.top) : null);
    });
    $('#rpe').addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (!b || !ask) return; H.rpe(ask.gi, ask.j, ask.i, b.dataset.v); b.setAttribute('aria-pressed', 'true'); const a = ask; setTimeout(() => { if (ask !== a || !on) return; ask = null; $('#rpe').innerHTML = ''; paint(); }, 280); });
    $('#steps').addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (!b) return; typed(); const c = here(); if (!c) return; const d = +b.dataset.d; if (b.dataset.s === 'kg') { const v = nudge(c.m, c.k, c.kg, d); if (v !== c.kg) setKg(c, v); } else { const v = Math.max(1, Math.min(100, c.reps + d)); if (dr) dr.reps = v; else H.reps(gi, c.j, c.i, v); } paint(); });
    $('#steps').addEventListener('focusin', (ev) => { const t = ev.target; if (t.select) setTimeout(() => t.select(), 0); });
    $('#steps').addEventListener('input', (ev) => { ev.target.style.width = Math.max(1, ev.target.value.length) * .47 + .25 + 'em'; });
    $('#steps').addEventListener('change', (ev) => { const c = here(), v = H.num(ev.target.value); if (!c) return; if (ev.target.id === 'v-kg') { if (v && v <= 500) setKg(c, fmt(v)); } else if (v && v <= 200) { if (dr) dr.reps = Math.round(v); else H.reps(gi, c.j, c.i, Math.round(v)); } ev.target.blur(); paint(); });
    $('#steps').addEventListener('keydown', (ev) => { if (ev.key === 'Enter') ev.target.blur(); });
    $('#sheet').addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.x) { $('#sheet').hidden = true; return; } if (b.dataset.fix) return close('list'); if (b.dataset.c) return cardio(b.dataset.c); goTo(+b.dataset.g, +b.dataset.j); });
    document.addEventListener('keydown', (ev) => { if (on && ev.key === 'Escape') { if (!$('#sheet').hidden) $('#sheet').hidden = true; else close(''); } }); addEventListener('resize', () => { sizes = null; }); document.addEventListener('visibilitychange', () => { if (on && !document.hidden) { stay(); paint(); } });
    $('#cv').addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); no3d = true; lift = null; last = ''; if (on) paint(); }); // the phone took the 3D away: the numbers keep working
  }
  const stay = async () => { try { if (navigator.wakeLock) wake = await navigator.wakeLock.request('screen'); } catch (e) {} };
  function frame(dt) {
    if (!sizes) { const a = $('#app'); sizes = [a.clientWidth, a.clientHeight, $('.top').offsetHeight - 22, $('#foot').offsetHeight - 22]; }
    if (st && lift && $('#sheet').hidden) st.draw(dt, ...sizes); const s = Math.floor(Date.now() / 250); if (s !== sec) { sec = s; if (wm) { if (wm.end) { const q = Math.ceil((wm.end - Date.now()) / 1000); if (q <= 0) return wmNext(); if (q <= 3 && q !== wm.c) { wm.c = q; H.cue('tick'); } paint(); } return; } if (cd) return cdTick(); const l = H.left(); if (l !== frame.l || run) { frame.l = l; paint(); } }
  }
  function loop(t) { if (!on) return; raf = requestAnimationFrame(loop); const gap = (t - was) / 1000 || .016; was = t; if (document.hidden) return; if (st) { slow = Math.max(0, slow + (gap > .036 && gap < .4 ? 1 : -.7)); if (slow > 45) { slow = 0; st.easier(); } } frame(Math.max(0, Math.min(.05, gap))); }
  function close(to) { on = false; wm = null; cancelAnimationFrame(raf); run = null; $('#sheet').hidden = true; root.host.hidden = true; root.host.style.display = 'none'; if (cd) { if (cd.ref) { cd = null; lifting(); } else if (cd.done) lifting(); else { cd.el = spent(); cd.at = 0; } } if (wake) { try { wake.release(); } catch (e) {} wake = null; } H.close(to, gi); }

  G.PetroLift = {
    async open(host, g, cardioId) {
      H = host; if (!document.getElementById('lift-f')) { const l = document.createElement('link'); l.id = 'lift-f'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Barlow:wght@500;600;700&display=swap'; document.head.appendChild(l); await new Promise((ok) => { l.onload = l.onerror = ok; setTimeout(ok, 1500); }); }
      if (document.fonts) await Promise.race([Promise.all([document.fonts.load('800 40px "Barlow Condensed"'), document.fonts.load('700 40px "Barlow Condensed"')]).catch(() => 0), new Promise((ok) => setTimeout(ok, 1500))]);
      if (!root) build(); root.host.hidden = false; root.host.style.display = ''; K3.who(H.who()); K3.look(1);
      if (!st && !no3d) { try { st = new K3.Stage($('#cv')); } catch (e) { no3d = true; } }
      const auto = g < 0 && !cardioId; wm = null; if (!cardioId) lifting(); Gs = H.groups(); if (g < 0 || !Gs[g]) g = Gs.findIndex(open1); if (g < 0) g = Math.max(0, Gs.length - 1); gi = g; pin = -1; ask = dr = run = null; seen = ''; skip = {}; L = {}; last = ''; $('#rpe').innerHTML = ''; on = true; was = performance.now(); sizes = null; if (cardioId === 'all') { const t = H.cardio(), k = cd || t.today || t.all[0]; cardio(k.id); sheet('moves'); if (Gs.length) toCardio(); } else if (cardioId) cardio(cardioId); else if (!auto || !warm()) paint(); stay(); raf = requestAnimationFrame(loop);
    },
    isOpen: () => on, _step: (dt) => frame(dt), _root: () => root, _stage: () => st,
  };
})(window);
