/* The gym in 3D: bar, plates, weight stack, dumbbells, kettlebell and the lifter himself.
   Every weight starts grey and turns orange when it goes on. The lifter plays any move in the exercise library. */
(function (G) {
  'use strict';
  const T = THREE, GREY = new T.Color('#5E6A72'), HOT = new T.Color('#FF5B3E'), WHITE = new T.Color('#F1F4F6'), INK = new T.Color('#1C0D08'), WARM = new T.Color('#D4563F'), SOFT = new T.Color('#FFA083');
  const BIG = [25, 20, 15, 10, 5, 2.5, 1.25], RAD = { 25: .225, 20: .225, 15: .2, 10: .17, 5: .106, 2.5: .088, 1.25: .073 }, THK = { 25: .062, 20: .052, 15: .044, 10: .036, 5: .028, 2.5: .022, 1.25: .018 };
  const still = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const V = (a) => new T.Vector3(a[0], a[1], a[2]);
  const split = (each) => { const o = []; let r = each; while (r > .6 && o.length < 9) { const p = BIG.find((k) => k <= r + .001); if (!p) break; o.push(p); r = Math.round((r - p) * 100) / 100; } return o; };

  /* ---------- materials ---------- */
  const std = (c, r, m, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m == null ? 0 : m }, o));
  const M = {
    steel: std('#C9D1D6', .28, .95), dark: std('#2A3238', .55, .5), frame: std('#39444B', .5, .45), pad: std('#1D2429', .7, .05), mat: std('#2C363C', .9),
    wood: std('#A98D68', .8), towel: std('#D8DEE2', .95), kitb: std('#48545C', .7), mini: std('#F4C542', .55), turf: std('#2C431D', 1), line: std('#8E9A88', 1), ballc: std('#E8E2D4', .8),
    skin: std('#87949C', .52, .06), shorts: std('#12171A', .75), shoe: std('#E4E9EC', .6), hair: std('#1B2226', .8),
  };
  // a material that can go from grey to orange. h runs 0 to 1
  function hotMat(rough, metal) { const m = std(GREY.clone(), rough == null ? .5 : rough, metal == null ? .15 : metal); m.emissive = new T.Color(0); return m; }
  function heat(m, h, from) { m.color.copy(from || GREY).lerp(HOT, h); if (m.emissive) m.emissive.copy(HOT).multiplyScalar(.16 * h); }

  /* ---------- shapes ---------- */
  const geo = {}, once = (k, f) => geo[k] || (geo[k] = f());
  const ball = () => once('ball', () => new T.SphereGeometry(1, 36, 26)), cyl = () => once('cyl', () => new T.CylinderGeometry(1, 1, 1, 28)), cube = () => once('cube', () => new T.BoxGeometry(2, 2, 2));
  function mesh(g, m, shadow) { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = shadow !== false; return o; }
  function tube(r, len, m) { const o = mesh(cyl(), m); o.scale.set(r, len, r); o.rotation.z = Math.PI / 2; return o; } // lies along x
  function slabGeo(w, h, d, b) { return once(['s', w, h, d, b].join(), () => { const s = new T.Shape(), x = w / 2 - b, y = h / 2 - b; s.moveTo(-x, -y - 0); s.absarc(x, -y, .0001, -Math.PI / 2, 0); s.lineTo(x, y); s.lineTo(-x, y); s.lineTo(-x, -y); const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3 }); g.translate(0, 0, -(d - 2 * b) / 2); return g; }); }
  function plateGeo(kg) {
    return once('p' + kg, () => {
      const r = RAD[kg], h = THK[kg] / 2, i = h * (kg >= 10 ? .7 : .82), b = .004, hub = Math.min(.06, r * .5), p = [];
      const at = (x, y) => p.push(new T.Vector2(x, y));
      const half = [[.026, h], [hub - b, h], [hub, h - b], [hub + b * 1.4, i], [r * .8, i], [r * .8 + b * 1.6, h - b * .4], [r * .8 + b * 3, h], [r - b * 2, h], [r - b * .5, h - b * .6], [r, h - b * 2.4]];
      half.forEach(([x, y]) => { at(x, y); }); half.slice().reverse().forEach(([x, y]) => at(x, -y)); at(.026, h);
      const g = new T.LatheGeometry(p, 72).toNonIndexed(); g.computeVertexNormals(); // hard edges on the profile, then smooth round the rim
      const P = g.attributes.position, N = g.attributes.normal, map = {};
      for (let k = 0; k < P.count; k++) { const x = P.getX(k), z = P.getZ(k), a = Math.atan2(z, x), rn = N.getX(k) * Math.cos(a) + N.getZ(k) * Math.sin(a), ny = N.getY(k), l = Math.hypot(rn, ny) || 1; N.setXYZ(k, rn / l * Math.cos(a), ny / l, rn / l * Math.sin(a)); void map; }
      g.rotateZ(-Math.PI / 2); return g;
    });
  }
  const tex = {};
  function face(kg) {
    if (tex[kg]) return tex[kg]; const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.translate(256, 256); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const big = kg >= 10;
    for (let k = 0; k < 2; k++) { x.save(); x.rotate(k * Math.PI); x.font = '800 ' + (big ? 108 : 122) + 'px "Barlow Condensed", Arial, sans-serif'; x.fillText(String(kg), 0, big ? -192 : -160); x.restore(); }
    if (big) for (let k = 0; k < 2; k++) { x.save(); x.rotate(Math.PI / 2 + k * Math.PI); x.font = '700 40px "Barlow Condensed", Arial, sans-serif'; x.fillText('PETRO PT', 0, -196); x.restore(); }
    const t = new T.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = T.SRGBColorSpace; return (tex[kg] = t);
  }
  function word(txt, w, h, size) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + size + 'px "Barlow Condensed", Arial, sans-serif'; x.fillText(txt, w / 2, h / 2 + size * .04); const t = new T.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = T.SRGBColorSpace; return t; }
  const decal = (t) => new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });

  /* ---------- plates going on and off a bar ---------- */
  /* three looks. c: colour of each plate once it is on. way: how a tapped plate gets there.
     1 black iron with an orange edge, every logged set fills it further  2 the colours plates have in a gym  3 orange, deeper as it gets heavier */
  const LOOKS = {
    1: { way: 'throw', c: {}, ink: () => WHITE },
    2: { way: 'spin', c: { 25: '#D3303A', 20: '#2C63DB', 15: '#F2BC1B', 10: '#2C9C57', 5: '#E6EBEE', 2.5: '#22292E', 1.25: '#A9B4BB' }, ink: (kg) => ([15, 5, 1.25].includes(kg) ? INK : WHITE) },
    3: { way: 'drop', c: { 25: '#B5300F', 20: '#DE4526', 15: '#FF6A50', 10: '#FF8B5E', 5: '#FFAB7A', 2.5: '#FFC9A3', 1.25: '#FFE2CF' }, ink: (kg) => (kg >= 20 ? WHITE : INK) },
  };
  let LOOK = 1; const IRON = new T.Color('#1D2327'), COL = {}; for (const l in LOOKS) { COL[l] = {}; for (const k in LOOKS[l].c) COL[l][k] = new T.Color(LOOKS[l].c[k]); }
  const ease = (x) => x * x * (3 - 2 * x), clamp1 = (x) => Math.max(0, Math.min(1, x));
  class Load {
    // at: where the collar is. sides: 1 right, -1 left
    constructor(o) { this.g = new T.Group(); this.at = o.at; this.sides = o.sides || [1, -1]; this.k = o.k || 1; this.L = []; this.hit = o.hit || (() => 0); this.pick = o.pick; this.full = 0; this.look = LOOK; }
    make(kg) {
      const lk = this.look, body = hotMat(.55, lk === 1 ? .35 : .08), txt = decal(face(kg)), r = RAD[kg], hi = THK[kg] / 2, h = hi * (kg >= 10 ? .7 : .82) + .0012, edge = lk === 1 ? hotMat(.4, .1) : null, fill = lk === 1 ? hotMat(.5, .1) : null, wave = new T.MeshBasicMaterial({ color: lk === 1 ? HOT : COL[lk][kg], transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }), W = [], FL = [];
      if (fill) { fill.polygonOffset = true; fill.polygonOffsetFactor = -1; heat(fill, 1); }
      const m = this.sides.map((s) => {
        const g = new T.Group(), p = mesh(plateGeo(kg), body); g.add(p);
        for (const d of [1, -1]) {
          const put = (geo0, mt, x) => { const f = new T.Mesh(geo0, mt); f.position.x = d * x; f.rotation.y = d * Math.PI / 2; f.receiveShadow = true; g.add(f); return f; };
          put(once('d' + kg, () => new T.CircleGeometry(r * .8, 48)), txt, h + .0008);
          if (edge) { put(once('e' + kg, () => new T.RingGeometry(r * .865, r * .955, 64)), edge, hi + .0009); FL.push(put(once('f', () => new T.CircleGeometry(1, 64)), fill, h)); }
        }
        if (edge) { const b = new T.Mesh(once('b' + kg, () => { const q = new T.CylinderGeometry(r + .0012, r + .0012, THK[kg] * .34, 72, 1, true); q.rotateZ(Math.PI / 2); return q; }), edge); g.add(b); }
        const w = new T.Mesh(once('w', () => new T.RingGeometry(.86, 1, 64)), wave); w.rotation.y = Math.PI / 2; w.visible = false; this.g.add(w); W.push(w);
        g.scale.set(1, this.k, this.k); g.rotation.x = kg * .7; this.g.add(g); if (this.pick) p.userData.tap = () => this.pick(q); return g;
      });
      const q = { kg, r, body, txt, edge, fill, FL, wave, W, wt: 1, m, x: 0, y: 0, v: 0, vy: 0, h: 0, a: 0, va: 0, f: 1, on: false, out: false, wait: 0 }; return q;
    }
    // from: gives the place on the screen where the plate was tapped, as a point in the gym
    set(list, now, from) {
      let i = 0; const live = this.L.filter((p) => !p.out); while (i < live.length && i < list.length && live[i].kg === list[i]) i++;
      live.slice(i).forEach((p) => { p.out = true; p.v = 0; });
      const way = LOOKS[this.look].way; let w = 0; list.slice(i).forEach((kg) => { const p = this.make(kg); p.wait = now ? 0 : w; w += from ? .1 : .16; p.way = way === 'throw' && !from ? 'spin' : way; p.from = from; if (p.way === 'throw') p.f = 0; this.L.push(p); });
      let x = .004; for (const p of this.L) if (!p.out) { p.to = x + THK[p.kg] / 2; x += THK[p.kg] + .003; if (!p.on && !p.placed) { p.placed = true; p.x = p.to + (p.way === 'throw' ? .34 : p.way === 'drop' ? .2 : .66); p.y = p.way === 'drop' ? .85 : 0; p.va = p.way === 'spin' ? 26 : 0; } if (now) { p.x = p.to; p.y = 0; p.f = 1; p.va = 0; p.on = true; p.h = 1; } }
      this.place();
    }
    busy() { return this.L.some((p) => !p.on && !p.out); }
    paint(p) {
      const l = this.look, k = this.full;
      if (l === 1) { p.body.color.copy(GREY).lerp(IRON, p.h).lerp(HOT, k > .98 ? 1 : 0); heat(p.edge, p.h); p.edge.emissiveIntensity = 1 + p.fl * 3; const a = .066 + (p.r * .795 - .066) * k; p.FL.forEach((f) => { f.visible = k > .01 && p.r * .795 > .066 || k > .98; f.scale.setScalar(Math.max(.001, k > .98 ? p.r * .795 : a)); }); p.txt.color.copy(WHITE).lerp(INK, k > .72 ? 1 : 0); p.body.emissive.copy(HOT).multiplyScalar(.16 * (k > .98 ? 1 : 0) + .35 * p.fl); return; }
      const c = COL[l][p.kg]; p.body.color.copy(GREY).lerp(c, p.h); p.body.emissive.copy(c).multiplyScalar(.14 * p.h + .8 * p.fl); p.txt.color.copy(WHITE).lerp(LOOKS[l].ink(p.kg), p.h);
      if (l === 2 && k > .98) { p.body.color.copy(HOT); p.body.emissive.copy(HOT).multiplyScalar(.16); p.txt.color.copy(INK); }
    }
    place() {
      for (const p of this.L) {
        p.fl = p.fl || 0; const fly = p.f < 1 && p.from, e = fly ? ease(p.f) : 1, st = fly ? this.g.worldToLocal(p.from()) : null;
        p.m.forEach((g, j) => {
          const s = this.sides[j], x = s * (this.at + p.x); g.visible = p.wait <= 0; g.rotation.x = p.kg * .7 + p.a;
          if (fly) { const u = 1 - e, up = Math.sin(e * Math.PI) * .28; g.position.set(st.x * u + x * e, st.y * u + up, st.z * u); g.rotation.y = s * (1 - e) * Math.PI * 1.5; const z = .45 + .55 * e; g.scale.set(z, z * this.k, z * this.k); }
          else { g.position.set(x, p.out ? -Math.max(0, p.x - p.to - .4) * 1.4 : p.y, 0); g.rotation.y = 0; const q = 1 + p.fl * .07; g.scale.set(1, this.k * q, this.k * q); }
          const w = p.W[j]; w.visible = p.wt < 1; if (w.visible) { w.position.set(s * (this.at + p.to + THK[p.kg] / 2 + .004), 0, 0); w.scale.setScalar(p.r * this.k * (1 + p.wt * 1.1)); }
        });
        p.wave.opacity = .85 * (1 - p.wt); this.paint(p);
      }
    }
    tick(dt) {
      let busy = false;
      for (const p of this.L) {
        if (p.wait > 0) { p.wait -= dt; busy = true; continue; }
        if (p.out) { p.h = Math.max(0, p.h - dt * 6); p.v += dt * 5; p.x += p.v * dt; p.a -= p.v * dt * 5; busy = true; if (p.x > p.to + .95) p.dead = true; continue; }
        if (p.f < 1) { p.f = Math.min(1, p.f + dt / .44); p.v = 1.2; busy = true; continue; }
        if (p.y > 0 || p.vy) { p.vy -= dt * 13; p.y += p.vy * dt; if (p.y <= 0) { p.y = 0; if (p.vy < -1.6) { this.hit(p.kg * .3); p.vy *= -.26; } else p.vy = 0; } busy = true; if (!p.on) continue; }
        if (!p.on) { p.v += dt * 9; p.x -= p.v * dt; busy = true; if (p.x <= p.to) { p.x = p.to; p.on = true; p.fl = 1; p.wt = 0; this.hit(p.kg); } } else if (Math.abs(p.x - p.to) > .0005) { p.x += (p.to - p.x) * Math.min(1, dt * 14); busy = true; }
        if (p.va) { p.a += p.va * dt; p.va *= Math.pow(p.on ? .004 : .5, dt); if (p.va < .15) p.va = 0; busy = true; }
        if (p.on && (p.h < 1 || p.fl > 0 || p.wt < 1)) { p.h = Math.min(1, p.h + dt * 5); p.fl = Math.max(0, p.fl - dt * 3.4); p.wt = Math.min(1, p.wt + dt * 2.6); busy = true; }
      }
      for (const p of this.L) if (p.dead) { p.m.concat(p.W).forEach((g) => this.g.remove(g)); [p.body, p.txt, p.wave, p.edge, p.fill].forEach((q) => q && q.dispose()); } this.L = this.L.filter((p) => !p.dead); if (busy || this.was !== this.full) { this.was = this.full; this.place(); } return busy;
    }
  }
  // the bar itself: grey steel. Every set you log runs orange in from both ends until it meets in the middle
  function bar(at, o) {
    o = o || {}; const g = new T.Group(), sl = o.sleeve || .43, half = at, fill = hotMat(.35, .4), runs = []; heat(fill, 1);
    const shaft = tube(.0145, half * 2, M.steel); g.add(shaft);
    const ends = o.one ? [1] : [1, -1];
    for (const s of ends) {
      const f = tube(.0152, 1, fill); f.userData.s = s; f.visible = false; runs.push(f); g.add(f);
      const c = tube(.042, .022, M.steel); c.position.x = s * (half - .012); g.add(c); const c2 = tube(.03, .05, M.steel); c2.position.x = s * (half - .045); g.add(c2);
      const e = tube(.0252, sl, M.steel); e.position.x = s * (half + sl / 2); g.add(e); const cap = tube(.0262, .012, M.dark); cap.position.x = s * (half + sl); g.add(cap);
    }
    g.userData.done = (k) => runs.forEach((f) => { const l = Math.max(.0001, half * (o.one ? 2 : 1) * k); f.visible = k > .001; f.scale.y = l; f.position.x = f.userData.s * (half - l / 2); });
    g.userData.done(0); return g;
  }
  /* a dumbbell: six sided heads, size follows the weight */
  function dumbbell() {
    const g = new T.Group(), body = hotMat(.5, .1), hand = hotMat(.3, .7), h = [], F = [];
    const st = tube(.016, .15, hand); g.add(st);
    for (const s of [1, -1]) { const m = mesh(once('hex', () => { const k = new T.Shape(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; k[i ? 'lineTo' : 'moveTo'](Math.cos(a) * .86, Math.sin(a) * .86); } k.closePath(); const q = new T.ExtrudeGeometry(k, { depth: 1.1, bevelEnabled: true, bevelSize: .14, bevelThickness: .2, bevelSegments: 4 }); q.translate(0, 0, -.55); q.rotateY(Math.PI / 2); return q; }), body); m.userData.s = s; g.add(m); h.push(m); const f = new T.Mesh(once('hexf', () => new T.PlaneGeometry(1.5, 1.5)), null); f.userData.s = s; g.add(f); F.push(f); }
    let kg0 = -1, mt = null;
    return { g, body, hand, kg(kg) { if (kg === kg0) return; kg0 = kg; const r = .038 + Math.min(1, kg / 45) * .05, w = r * .82; if (mt) mt.dispose(); mt = decal(word(String(kg), 256, 256, String(kg).length > 3 ? 120 : 150)); h.forEach((m) => { m.scale.set(w / 1.5, r, r); m.position.x = m.userData.s * (.066 + w / 2); }); F.forEach((f) => { f.material = mt; f.scale.setScalar(r * .98); f.position.x = f.userData.s * (.066 + w + .0012); f.rotation.y = f.userData.s * Math.PI / 2; }); this.txt = mt; }, hot(k, d) { heat(body, k); heat(hand, d, M.steel.color); if (mt) mt.color.copy(WHITE).lerp(INK, k); } };
  }
  function kettlebell() {
    const g = new T.Group(), body = hotMat(.45, .2), hand = hotMat(.4, .4), b = mesh(once('kb', () => new T.LatheGeometry([new T.Vector2(0, -.93), new T.Vector2(.5, -.93)].concat(new T.SplineCurve([[.56, -.9], [.86, -.55], [1, -.02], [.9, .45], [.62, .8], [.3, .95], [.001, .97]].map((p) => new T.Vector2(p[0], p[1]))).getPoints(40)), 64)), body); g.add(b);
    const crv = new T.CatmullRomCurve3([[-.52, .62, 0], [-.68, 1.08, 0], [-.5, 1.5, 0], [0, 1.62, 0], [.5, 1.5, 0], [.68, 1.08, 0], [.52, .62, 0]].map(V)); g.add(mesh(new T.TubeGeometry(crv, 40, .15, 14), hand));
    const f = new T.Mesh(new T.PlaneGeometry(1, 1), null); f.position.set(0, -.02, 1.02); g.add(f); let kg0 = -1, mt = null;
    return { g, kg(kg) { if (kg === kg0) return; kg0 = kg; const r = .072 + Math.min(1, kg / 40) * .045; g.scale.setScalar(r); if (mt) mt.dispose(); mt = decal(word(String(kg), 256, 256, 160)); f.material = mt; this.r = r; }, hot(k, d) { heat(body, k); heat(hand, d, M.steel.color); if (mt) mt.color.copy(WHITE).lerp(INK, k); } };
  }
  /* a weight stack. n plates of step kg, the pin sits in the one you pick and everything above it is orange */
  function stack(o) {
    const g = new T.Group(), mov = new T.Group(), P = [], w = o.w, hh = o.h, d = o.d, gap = hh * .1; g.add(mov); let N = 0, step = 0;
    const rods = [1, -1].map((s) => { const r = mesh(cyl(), M.steel); r.position.x = s * w * .34; g.add(r); return r; }), cab = mesh(cyl(), M.steel); mov.add(cab);
    const pin = new T.Group(), pb = tube(hh * .16, w * .3, M.steel), pk = mesh(ball(), std('#F4F6F7', .4)); pk.scale.set(hh * .3, hh * .34, hh * .34); pk.position.x = w * .16; pin.add(pb, pk); mov.add(pin);
    return {
      g, mov, P, cab, build(n, st) {
        if (n === N && st === step) return; N = n; step = st; P.forEach((p) => { p.g.parent.remove(p.g); p.body.dispose(); }); P.length = 0;
        for (let i = 0; i < n; i++) { const body = hotMat(.42, .35), pg = new T.Group(), m = mesh(slabGeo(w, hh, d, hh * .09), body), tx = decal(word(String((i + 1) * st), 256, 96, 82)); pg.add(m); const f = new T.Mesh(once('sf' + w + hh, () => new T.PlaneGeometry(hh * 2.4, hh * .9)), tx); f.position.set(-w * .3, 0, d / 2 + .0015); pg.add(f); pg.position.y = (n - 1 - i) * (hh + gap) + hh / 2; g.add(pg); if (o.pick) m.userData.tap = () => o.pick((i + 1) * st); P.push({ g: pg, body, tx, h: 0 }); }
        const H = n * (hh + gap); rods.forEach((r) => { r.scale.set(hh * .16, H + hh * 14, hh * .16); r.position.y = (H + hh * 14) / 2; r.position.z = 0; }); this.H = H;
      },
      sel: 0, set(kg) { this.sel = Math.round(kg / step); P.forEach((p, i) => { const top = i < this.sel; if ((p.g.parent === mov) !== top) (top ? mov : g).add(p.g); }); const p = P[this.sel - 1]; pin.visible = !!p; if (p) pin.position.set(w * .5 + w * .06, p.g.position.y, d * .2); cab.scale.set(hh * .12, 3, hh * .12); cab.position.y = (P[0] ? P[0].g.position.y : 0) + 1.5; },
      y() { const p = P[Math.max(0, this.sel - 1)]; return p ? p.g.position.y : 0; },
      tick(dt) { let b = false; P.forEach((p, i) => { const to = i < this.sel ? 1 : 0; if (p.h !== to) { p.h += Math.sign(to - p.h) * dt * 4.5; if ((to && p.h > 1) || (!to && p.h < 0)) p.h = to; b = true; } const k = p.h * (i === this.sel - 1 ? 1 : .82); heat(p.body, k); p.tx.color.copy(WHITE).lerp(INK, p.h); }); return b; },
    };
  }

  /* ---------- the exercise library, handed over as 3D ---------- */
  const F = G.PetroFig, PR = F.Props, v3 = F.v; let live3 = false;
  const H3 = G.PH, wrap = (k, f) => { const was = PR[k]; PR[k] = function () { return live3 ? f.apply(null, arguments) : was.apply(PR, arguments); }; };
  wrap('barbell', (l, r, o) => { o = o || {}; return [{ t: 'kit', k: 'bar', c: v3.mul(v3.add(l, r), .5), n: v3.norm(v3.sub(l, r)), at: o.plateAt || .6, pr: o.pr == null ? .2 : o.pr }]; });
  wrap('trapBar', (l, r) => [{ t: 'kit', k: 'trap', c: [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2 - .01, (l[2] + r[2]) / 2], n: [1, 0, 0], hx: Math.abs(l[0] - r[0]) / 2 }]);
  wrap('landmine', (a, h) => [{ t: 'kit', k: 'land', a, h }]);
  wrap('dumbbell', (c, n) => [{ t: 'kit', k: 'db', c, n: v3.norm(n) }]);
  wrap('kettlebell', (g, d, s) => [{ t: 'kit', k: 'kb', g, d: v3.norm(d || [0, -1, 0]), s: s || [1, 0, 0] }]);
  wrap('column', (x, z, o) => [{ t: 'kit', k: 'col', x, z, h: (o || {}).h || 2.1 }]);
  /* small corrections to library moves, found by looking at all 244 in 3D: arms and knees that went under the floor, a wall in front of the lifter, weights that were missing */
  const EX = (id, f) => { const x = (G.EXERCISES || []).find((e) => e.id === id); if (x) { f(x); x._pairs = null; } };
  const bx = (c, A) => ({ t: 'box', c, A: [[A[0], 0, 0], [0, A[1], 0], [0, 0, A[2]]], pal: 'iron', bias: 0, layer: 1 }), more = (x, f) => { const p = x.props; x.props = function (o) { return (p ? p.apply(this, arguments) : []).concat(f(o)); }; };
  ['glute-bridge', 'sliding-leg-curl', 'long-lever-bridge-hold'].forEach((id) => EX(id, (x) => { x.keys = x.keys.map((k) => Object.assign({}, k, { elbow: [1, 0, .3] })); }));
  ['burpee', 'fast-get-up'].forEach((id) => EX(id, (x) => { const n = x.keys.length, tl = []; x.keys = x.keys.concat([Object.assign({}, x.keys[2], { hip: [0, .4, -.2], pel: [76, 0, 0], nk: -20, hand: [.2, .035, .28] })]); x.tl.forEach((s, i) => { const was = i ? x.tl[i - 1][0] : 0; if ((s[0] === 2 && was === 1) || (s[0] === 1 && was === 2)) tl.push([n, .22]); tl.push(s); }); x.tl = tl; }));
  EX('supine-spinal-twist', (x) => { x.keys = x.keys.map((k) => Object.assign({}, k, { hand: [.72, .04, -.42] })); });
  EX('pigeon-stretch', (x) => { x.keys = x.keys.map((k) => Object.assign({}, k, { foot: { L: k.foot.L, R: [.12, .08, -.9] } })); });
  [['open-book', 115, 25], ['pallof-press', -42, 10], ['half-kneeling-cable-chop', -40, 12], ['dumbbell-lateral-raise', 22, 26], ['cable-lateral-raise', -30, 24], ['band-shoulder-abduction', 16, 26]].forEach((c) => EX(c[0], (x) => { x.cam = [c[1], c[2]]; }));
  EX('cable-crossover', (x) => more(x, () => [bx([.94, .42, -.05], [.03, .3, .13]), bx([-.94, .42, -.05], [.03, .3, .13])]));
  EX('machine-chest-fly', (x) => more(x, () => [bx([.36, .42, -.5], [.13, .36, .07])]));
  EX('back-extension', (x) => more(x, (o) => { const n = v3.norm(o.cz), c = v3.add(v3.mul(v3.add(o.hands.L, o.hands.R), .5), v3.mul(n, .05)); return [{ t: 'e', id: 'disc', pal: 'iron', bias: 0, c, A: [v3.mul(o.cx, .15), v3.mul(o.cy, .15), v3.mul(n, .022)] }]; }));
  EX('sandbag-bear-hug-carry', (x) => { const p = x.props; x.props = function () { return p.apply(this, arguments).map((r) => (r.pal === 'wood' ? Object.assign({}, r, { pal: 'iron' }) : r)); }; });
  /* the incline walk: heel down, flat, push off the ball, knee through, at 3.6 km/h on a 12% belt that moves at the same speed as his feet */
  EX('incline-walk', (x) => {
    const N = 36, T0 = 1.18, V0 = 1, ON = .62, TH = Math.atan(.12), DEG = TH * 180 / Math.PI, deck = .2, trip = V0 * T0, x0 = .35, R2 = Math.PI * 2;
    const y = (z) => deck + z * .12, mod = (u) => u - Math.floor(u), sm = (t) => t * t * (3 - 2 * t), cl = (t) => Math.max(0, Math.min(1, t));
    // where the ankle is over the belt when the foot is tipped by phi (toes down) about a point of the sole
    const over = (ref, a, phi) => { const f = phi * Math.PI / 180, c = Math.cos(f), n = Math.sin(f); return [ref + a - (a * c - .07 * n), a * n + .07 * c]; };
    const stand = (u) => { const ref = x0 - trip * u; if (u < .09) return [...over(ref, -.05, -17 * (1 - sm(u / .09))), -17 * (1 - sm(u / .09))]; if (u < .36) return [ref, .07, 0]; const p = 46 * Math.pow((u - .36) / (ON - .36), 1.6); return [...over(ref, .12, p), p]; };
    const foot = (u) => { if (u <= ON) return stand(u); const w = (u - ON) / (1 - ON), a = stand(ON), b = stand(0), d = trip * (1 - ON), h = (p, q) => (2 * w * w * w - 3 * w * w + 1) * p + (w * w * w - 2 * w * w + w) * -d + (-2 * w * w * w + 3 * w * w) * q + (w * w * w - w * w) * -d; const phi = w < .2 ? 46 + 10 * sm(w / .2) : w < .62 ? 56 - 58 * sm((w - .2) / .42) : -2 - 15 * sm((w - .62) / .38), lift = a[1] + (b[1] - a[1]) * sm(w) + .075 * Math.pow(Math.sin(Math.PI * cl(w)), 1.2); return [h(a[0], b[0]), Math.max(lift, over(0, phi > 0 ? .15 : -.05, phi)[1] + .012 * Math.sin(Math.PI * w)), phi]; };
    const at = (u, s) => { const [z, h, p] = foot(mod(u)); return { p: [.088, deck + z * Math.sin(TH) + h * Math.cos(TH), z * Math.cos(TH) - h * Math.sin(TH)], t: p - DEG }; };
    const arm = (f) => { const a = (-4 + 23 * f) * Math.PI / 180, e = (38 + 14 * (f + 1) / 2) * Math.PI / 180; return H3.sh(.05, -.29 * Math.cos(a) - .29 * Math.cos(a + e), .29 * Math.sin(a) + .29 * Math.sin(a + e)); };
    const keys = []; for (let i = 0; i <= N; i++) { const u = i / N, l = at(u), r = at(u + .5), f = Math.cos(R2 * (u + .02)), up = Math.cos(2 * R2 * (u - .33)); keys.push({ hip: [.014 * Math.sin(R2 * (u + .06)), y(0) + .893 + .016 * up, .015], pel: [9, -5 * f, 0], sp: [0, 0, 11 * f], nk: -6, knee: [.1, 0, 1], kneeH: 1, elbow: [.22, 0, -1], foot: { L: l.p, R: r.p }, toe: { L: l.t, R: r.t }, plant: 1, footYaw: 0, hand: { L: arm(-f), R: arm(f) }, ph: u }); }
    x.steps = ['Start the belt flat and slow, then bring it up to 12% and 3 to 4 km/h.', 'Land on your heel, roll through your whole foot and push off your toes.', 'Stand tall, lean in a little from your ankles and let your arms swing.', 'Keep going for 30 minutes. You should still be able to talk in full sentences.'];
    x.keys = keys; x.tl = keys.slice(1).map((k, i) => [i + 1, T0 / N, 'lin']); x._tl = null; x.cam = [106, 10];
    x.props = (o, p, P) => { const out = [...P.tilt([0, deck - .045, .05], 1.8, DEG, { w: .66, th: .08, pal: 'frame' }), ...P.tilt([0, deck - .004, .05], 1.68, DEG, { w: .5, th: .012, pal: 'pad' }), ...P.slab([0, .1, .74], [.6, .2, .34], 'frame'), ...P.slab([0, .03, -.7], [.62, .06, .16], 'frame')], sp = trip / 3, L = .8;
      for (let k = -4; k < 5; k++) { const z = k * sp - (p.ph || 0) * trip; for (const q of [z, z + trip]) if (q > -L + .05 && q < L + .05 && !out.some((b) => b.q === q)) { const b = P.slab([0, y(q) + .004, q], [.46, .004, .022], 'mat', 0, 1); b.forEach((m) => { m.q = q; }); out.push(...b); } }
      for (const s of [1, -1]) out.push(...P.post([s * .33, y(.84), .84], [s * .33, 1.24, .8], .025), ...P.post([s * .33, 1.13, .8], [s * .33, 1.12, .56], .02)); out.push(...P.slab([0, 1.32, .82], [.66, .2, .07], 'iron')); return out; };
  });
  /* two builds of body. The joints stay where the library puts them, only shoulder and hip width change, so every grip and stance still fits.
     Numbers are times the library's own oval: across, along, front to back */
  const SEX = {
    man: { shW: .2, hipW: .088, r: { chest: [1.1, 1.02, 1.06], pec: [1.2, 1.12, .74], lat: [1.1, 1.05, 1.08], trap: [1.12, 1.1, 1.05], uarm: [1.12, 1, 1.12], dcap: [1.14, 1.04, 1.12], dF: [1.12, 1, 1.12], dS: [1.14, 1, 1.12], dR: [1.12, 1, 1.12], bi: [1.16, 1, 1.18], tri: [1.16, 1, 1.18], elbow: [1.06, 1.06, 1.06], fore: [1.1, 1, 1.1], neck: [1.18, 1, 1.18], abdo: [1.02, 1, 1.02], jaw: [1.08, 1, 1.02], quad: [1.05, 1, 1.05], calf: [1.06, 1, 1.06], glute: [.98, .98, .94] }, at: { pec: [0, .012, -.012] } },
    woman: { shW: .163, hipW: .094, r: { chest: [.88, .98, .9], pec: [.84, .98, 1.12], lat: [.86, .96, .88], trap: [.8, .9, .85], rhom: [.88, 1, .9], abdo: [.84, 1, .9], abs: [.9, 1, .85], obl: [.84, 1, .88], erec: [.88, 1, .9], pelvis: [1.04, 1.04, 1.03], glute: [1.1, 1.06, 1.12], uarm: [.8, 1, .8], dcap: [.78, .92, .8], dF: [.78, .92, .8], dS: [.76, .92, .8], dR: [.78, .92, .8], bi: [.78, .96, .78], tri: [.8, .98, .8], elbow: [.82, .82, .82], fore: [.8, 1, .8], wrist: [.82, .9, .85], hand: [.86, .92, .9], neck: [.8, 1.04, .8], jaw: [.88, .96, .92], head: [.95, .97, .96], thigh: [1.02, 1, 1.02], shortleg: [1.04, 1, 1.03], quad: [.95, 1, .92], ham: [.98, 1, .98], knee: [.88, .9, .9], shin: [.88, 1, .88], calf: [.9, 1, .92], ankle: [.84, .95, .86], foot: [.86, .94, .9] }, at: { pec: [0, -.014, -.002] }, top: 1, bun: 1 },
  };
  let WHO = 'man';
  function hipf(ex, L) { const P = (ex.primary || []).includes('hipFlexors') ? 'p1' : (ex.secondary || []).includes('hipFlexors') ? 'p2' : ''; if (!P) return L; const out = []; let n = 0; for (const p of L) { out.push(p); if (p.id === 'thigh' && n++ < 2) { const x = v3.norm(p.A[0]), u = v3.norm(p.A[1]), z = v3.norm(p.A[2]); out.push({ t: 'e', id: 'hipf', pal: P, bias: 0, n: z, host: p, c: v3.add(p.c, v3.add(v3.mul(u, -.125), v3.mul(z, .058))), A: [v3.mul(x, .05), v3.mul(u, .1), v3.mul(z, .036)] }); } } return out; }
  const prims = (ex, t) => { const b = F.B, w = b.shW, h = b.hipW, S = SEX[WHO]; live3 = true; b.shW = S.shW; b.hipW = S.hipW; try { return hipf(ex, F.frame(ex, t)); } finally { live3 = false; b.shW = w; b.hipW = h; } };
  function dress(L) { // his or her shape over the bare ovals
    const S = SEX[WHO], out = [];
    for (const p of L) {
      const k = S.r[p.id], q = Object.assign({}, p);
      if (k) q.A = p.A.map((a, i) => v3.mul(a, k[i]));
      if (k && p.host) { const u = v3.norm(p.host.A[1]), d = v3.sub(p.c, p.host.c), al = v3.dot(d, u), f = (k[0] + k[2]) / 2; q.c = v3.add(p.host.c, v3.add(v3.mul(u, al), v3.mul(v3.sub(d, v3.mul(u, al)), S.r[p.host.id] ? (S.r[p.host.id][0] + S.r[p.host.id][2]) / 2 : f))); }
      const m = S.at && S.at[p.id]; if (m) m.forEach((x, i) => { q.c = v3.add(q.c, v3.mul(v3.norm(p.A[i]), x)); });
      if (S.top && (p.id === 'chest' || p.id === 'pec' || p.id === 'rhom' || p.id === 'lat') && p.pal === 'skin') q.pal = 'shorts';
      out.push(q); if (S.bun && p.id === 'hair') { const y = v3.norm(p.A[1]), z = v3.norm(p.A[2]); out.push(Object.assign({}, p, { c: v3.add(p.c, v3.add(v3.mul(y, .058), v3.mul(z, -.108))), A: [v3.mul(v3.norm(p.A[0]), .046), v3.mul(y, .044), v3.mul(z, .044)] })); }
    }
    return out;
  }

  /* One smooth skin over all his muscles. The engine gives about 80 separate ovals. The vertex shader pulls each oval out to
     the shared surface of the ones next to it, so shoulders run into arms and the colour of a muscle fades into the body. */
  const NB = 40;
  class Skin {
    constructor(n) {
      this.n = n; this.data = new Float32Array(n * 5 * 4); this.tex = new T.DataTexture(this.data, 5, n, T.RGBAFormat, T.FloatType); this.nb = new Float32Array(n * NB * 4); this.near = new T.DataTexture(this.nb, NB, n, T.RGBAFormat, T.FloatType);
      const m = this.m = new T.MeshStandardMaterial({ color: '#FFFFFF', roughness: .5, metalness: .05 }), U = { uE: { value: this.tex }, uN: { value: this.near } };
      m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, U);
        sh.vertexShader = 'uniform highp sampler2D uE, uN; varying vec3 vC; varying float vH;\n' + sh.vertexShader.replace('#include <beginnormal_vertex>', `
          mat3 im3 = mat3(instanceMatrix); vec3 wp = (instanceMatrix * vec4(position, 1.)).xyz, wn = vec3(0.); float cs = 0.; vC = vec3(0.); vH = 0.; const float K = .0125, KC = .0036;
          bool deep = false; vec3 w0 = wp; for (int it = 0; it < 4; it++) {
            float sw = 0.; vec3 g = vec3(0.); float dm = 1e3;
            for (int j = 0; j < ${NB}; j++) { float q = texelFetch(uN, ivec2(j, gl_InstanceID), 0).x; if (q < 0.) break; int e = int(q); vec3 d = wp - texelFetch(uE, ivec2(0, e), 0).xyz, a = texelFetch(uE, ivec2(1, e), 0).xyz, b = texelFetch(uE, ivec2(2, e), 0).xyz, c = texelFetch(uE, ivec2(3, e), 0).xyz; vec3 u = vec3(dot(d, a), dot(d, b), dot(d, c)); float k0 = max(length(u), 1e-4); vec3 gr = u.x * a + u.y * b + u.z * c; float k1 = max(length(gr), 1e-4), ds = k0 * (k0 - 1.) / k1; float w = exp(clamp(-ds / K, -40., 40.)); sw += w; g += w * gr / k1; dm = min(dm, ds);
              if (it == 3) { vec4 cl = texelFetch(uE, ivec2(4, e), 0); float wc = exp(clamp((texelFetch(uE, ivec2(0, e), 0).w - ds) / KC, -60., 60.)); cs += wc; vC += wc * cl.rgb; vH += wc * cl.a; } }
            g /= max(sw, 1e-20); float f = -K * log(max(sw, 1e-30)) + .006, gl = max(length(g), .5); if (it == 0 && dm < -.022) deep = true; if (it < 3 && !deep) wp -= clamp(f / gl, -.02, .02) * g / gl; wn = g;
          }
          vC /= max(cs, 1e-20); vH /= max(cs, 1e-20); wn = normalize(wn + 1e-6); vec3 ra = texelFetch(uE, ivec2(1, gl_InstanceID), 0).xyz, rb = texelFetch(uE, ivec2(2, gl_InstanceID), 0).xyz, rc = texelFetch(uE, ivec2(3, gl_InstanceID), 0).xyz; vec3 objectNormal = vec3(dot(wn, ra) * dot(im3[0], im3[0]), dot(wn, rb) * dot(im3[1], im3[1]), dot(wn, rc) * dot(im3[2], im3[2]));`)
          .replace('#include <begin_vertex>', 'if (deep) wp = instanceMatrix[3].xyz + (w0 - instanceMatrix[3].xyz) * .9; vec3 dd = wp - instanceMatrix[3].xyz; vec3 transformed = vec3(dot(dd, ra), dot(dd, rb), dot(dd, rc));');
        sh.fragmentShader = 'varying vec3 vC; varying float vH;\n' + sh.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = vC;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vC * .16 * vH;');
      };
      this.o = new T.InstancedMesh(once('sk', () => new T.SphereGeometry(1, 30, 20)), m, n); this.o.frustumCulled = false; this.o.castShadow = this.o.receiveShadow = true; this.set = false;
    }
    // which ovals may grow together: neighbours on the same limb, and where a limb joins the trunk. A hand never melts into a thigh
    link(L) {
      const TR = new Set(['pelvis', 'glute', 'abdo', 'abs', 'obl', 'erec', 'chest', 'pec', 'lat', 'trap', 'rhom', 'neck']), HD = new Set(['head', 'jaw', 'neck']), UP = new Set(['uarm', 'dcap', 'dF', 'dS', 'dR']), TO = new Set(['chest', 'pec', 'lat', 'trap', 'rhom']), TH = new Set(['thigh', 'hipf', 'shortleg', 'quad', 'ham', 'add']), HP = new Set(['pelvis', 'glute']);
      let arm = 0, leg = 0; const G0 = L.map((p) => { if (p.id === 'uarm') arm++; if (p.id === 'thigh') leg++; return p.id === 'hair' || p.id === 'foot' ? p.id + leg : HD.has(p.id) && p.id !== 'neck' ? 'head' : TR.has(p.id) ? 'trunk' : leg ? 'leg' + leg : 'arm' + arm; });
      const ok = (i, j) => { const a = L[i].id, b = L[j].id, g = G0[i], h = G0[j]; if (g === h) return true; if ((a === 'neck' && h === 'head') || (b === 'neck' && g === 'head')) return true; const t = (x, y, gx, gy) => gx === 'trunk' && ((gy.startsWith('arm') && UP.has(y) && TO.has(x)) || (gy.startsWith('leg') && TH.has(y) && HP.has(x))); return t(a, b, g, h) || t(b, a, h, g); };
      this.nb.fill(-1); L.forEach((p, i) => { const near = L.map((q, j) => [j, ok(i, j) ? v3.len(v3.sub(p.c, q.c)) - Math.max(v3.len(q.A[0]), v3.len(q.A[1]), v3.len(q.A[2])) : 9]).filter((x) => x[1] < 1).sort((a, b) => (a[0] === i ? -1 : b[0] === i ? 1 : a[1] - b[1])).slice(0, NB); near.forEach((x, k) => { this.nb[(i * NB + k) * 4] = x[0]; }); }); this.near.needsUpdate = true;
    }
    update(L, col) {
      if (!this.set) { this.link(L); this.set = true; } const m = new T.Matrix4(), D = this.data;
      L.forEach((p, i) => { const a = V(p.A[0]), b = V(p.A[1]), c = V(p.A[2]), l = c.length(); if (p.id !== 'foot') c.copy(a).cross(b).normalize().multiplyScalar(l); else if (a.clone().cross(b).dot(c) < 0) c.negate(); // always square, or a tight elbow goes flat
        this.o.setMatrixAt(i, m.makeBasis(a, b, c).setPosition(p.c[0], p.c[1], p.c[2])); const k = i * 20; D[k] = p.c[0]; D[k + 1] = p.c[1]; D[k + 2] = p.c[2]; const e = m.setPosition(0, 0, 0).invert().elements; for (let j = 0; j < 3; j++) { D[k + 4 + j * 4] = e[j]; D[k + 5 + j * 4] = e[4 + j]; D[k + 6 + j * 4] = e[8 + j]; } const [q, h] = col(p); D[k + 16] = q.r; D[k + 17] = q.g; D[k + 18] = q.b; D[k + 19] = h; D[k + 3] = p.pal === 'p1' ? (this.wide ? .032 : p.id === 'dS' ? .026 : .011) : p.pal === 'p2' ? .008 : 0; });
      this.tex.needsUpdate = true; this.o.instanceMatrix.needsUpdate = true;
    }
  }
  const BODY = new Set(['pelvis', 'glute', 'abdo', 'abs', 'obl', 'erec', 'chest', 'pec', 'lat', 'trap', 'rhom', 'neck', 'head', 'jaw', 'hair', 'uarm', 'dcap', 'dF', 'dS', 'dR', 'bi', 'tri', 'elbow', 'fore', 'wrist', 'hand', 'thigh', 'shortleg', 'quad', 'ham', 'add', 'hipf', 'knee', 'shin', 'ankle', 'calf', 'foot']);

  class Lifter {
    constructor(st) {
      this.st = st; this.g = new T.Group(); this.pool = { e: [], c: [], r: [], b: [], s: [] }; this.p1 = hotMat(.48, .06); this.p2 = hotMat(.48, .06); this.iron = hotMat(.5, .3); this.disc = hotMat(.5, .3); this.t = 0; this.lit = 0; this.beat = 0; this.muscle = 0; this.mT = 0; this.ih = 0; this.kitDone = 0; this.kitT = 0;
      this.body = new T.Group(); this.kit = new T.Group(); this.g.add(this.body, this.kit);
    }
    mat(p) { const P = p.pal; if (P === 'p1') return this.p1; if (P === 'p2') return this.p2; if (P === 'iron') return p.id === 'disc' ? this.disc : this.iron; return P === 'metal' ? M.steel : P === 'kit' ? M.kitb : M[P] || M.frame; }
    get(k, i, f) { const L = this.pool[k]; if (!L[i]) { L[i] = f(); this.body.add(L[i]); } L[i].visible = true; return L[i]; }
    use(ex, info) {
      this.ex = ex; this.info = info; this.t = 0; this.kit.clear(); this.K = {}; this.ih = 0; this.swing = 0; const k = info.k;
      this.lift0 = null; this.first = true; this.tl = F.timeline(ex);
      // which end of the cable moves: the weight stack rises by however much the hands pull
      if (k === 'stack') { let m = 1e9; for (let i = 0; i < 24; i++) { const L = this.cableLen(prims(ex, this.tl.total * i / 24)); if (L) m = Math.min(m, L); } this.cab0 = m; }
      this.fit(); this.pose(0);
    }
    cableLen(L) { for (const p of L) if (p.t === 'rod' && Math.abs(p.r - .004) < 1e-6) return Math.hypot(p.a[0] - p.b[0], p.a[1] - p.b[1], p.a[2] - p.b[2]); return 0; }
    fit() { // every point of the whole move, so nothing leaves the picture
      const lib = this.ex.cam || [62, 12], vw = ((G.PetroKit || {}).VIEW || {})[this.ex.id] || [0, {}], c = vw[0] ? [vw[0], lib[1]] : lib, pts = []; this.vw = vw; this.wide = !!vw[2]; const hub = (L) => { const h = L.find((p) => p.id === 'pelvis'); return h ? h.c : [0, 0, 0]; }, way = []; for (let i = 0; i < 14; i++) way.push(hub(prims(this.ex, this.tl.total * i / 14))); const far = (k) => Math.max(...way.map((c) => c[k])) - Math.min(...way.map((c) => c[k])); this.run = !!this.ex.follow || Math.max(far(0), far(2)) > 2.9; // he covers ground: the camera goes with him
      for (let i = 0; i < 14; i++) for (const p of prims(this.ex, this.tl.total * i / 14)) { if (p.t === 'e' && BODY.has(p.id)) { const r = Math.max(v3.len(p.A[0]), v3.len(p.A[1]), v3.len(p.A[2])) * .8; pts.push([p.c, r]); } else if (p.t === 'kit' && (p.k === 'bar')) { pts.push([v3.add(p.c, v3.mul(p.n, p.at * .78)), .1], [v3.add(p.c, v3.mul(p.n, -p.at * .78)), .1]); } else if (p.pal === 'iron' && ((p.t === 'box' && this.info.k === 'stack') || p.id === 'disc') && this.ex.id !== 'cable-crossover') pts.push([p.c, .12]); else if (p.t === 'kit' && p.k === 'kb') pts.push([v3.add(p.g, v3.mul(p.d, .2)), .1]); else if (p.t === 'kit' && p.k === 'db') pts.push([p.c, .1]); else if (p.t === 'kit' && p.k === 'trap') pts.push([v3.add(p.c, [.6, 0, 0]), .2], [v3.add(p.c, [-.6, 0, 0]), .2]); else if (this.info.k === 'cardio' && i < 2 && p.c && (p.pal === 'iron' || p.id === 'disc')) pts.push([p.c, .16]); }
      // a loaded bar is wide and a phone is narrow: stand a little further round so the near plates come at you
      const bar = this.info.k === 'bar' || this.info.k === 'trap', y = ((c[0] % 360) + 540) % 360 - 180; if (this.run) { const n = [], c0 = hub; for (let i = 0; i < 14; i++) { const L = prims(this.ex, this.tl.total * i / 14), h = c0(L); for (const p of L) if (p.t === 'e' && BODY.has(p.id) && v3.len(v3.sub([p.c[0], 0, p.c[2]], [h[0], 0, h[2]])) < 1.1) n.push([[p.c[0] - h[0], p.c[1], p.c[2] - h[2]], Math.max(v3.len(p.A[0]), v3.len(p.A[1]), v3.len(p.A[2])) * .8]); } pts.length = 0; pts.push(...n); } this.pts = pts; this.cam = vw[0] ? c : bar && Math.abs(y) < 44 ? [y < 0 ? -44 : 44, c[1] + 2] : bar && Math.abs(y) > 136 ? [y < 0 ? -136 : 136, c[1] + 2] : c;
    }
    pose(t) {
      const L = prims(this.ex, t); if (this.run) { const h = L.find((p) => p.id === 'pelvis'), was = this.off; this.off = h ? [h.c[0], 0, h.c[2]] : [0, 0, 0]; if (was && Math.hypot(was[0] - this.off[0], was[2] - this.off[2]) > .6) this.st.cur = null; }
      const  n = { e: 0, c: 0, r: 0, b: 0, s: 0 }, m4 = new T.Matrix4(), kn = {};
      const put = (o, p, x, y, z, c) => { m4.makeBasis(x, y, z).setPosition(c); o.matrixAutoUpdate = false; o.matrix.copy(m4); o.matrixWorldNeedsUpdate = true; };
      // the first ovals are always him. A second person in a move (a partner at a drill) stays as separate shapes
      const N0 = this.nBody || (this.nBody = (() => { let i = 0; while (i < L.length && L[i].t === 'e' && BODY.has(L[i].id)) i++; return i; })()), me = dress(L.slice(0, N0)); if (!this.skin || this.skin.n !== me.length) { if (this.skin) this.g.remove(this.skin.o); this.skin = new Skin(me.length); this.skin.wide = this.wide; this.g.add(this.skin.o); }
      const wear = new Set(SEX[WHO].top ? ['glute', 'hipf', 'chest', 'pec', 'lat', 'rhom'] : ['glute', 'hipf']), mh = this.beat, mg = this.glow; // a muscle under clothes glows through them
      this.skin.update(me, (p) => { const m = this.mat(p), one = m === this.p1; if ((one || m === this.p2) && wear.has(p.id)) return [M.shorts.color.clone().lerp(one ? HOT : SOFT, one ? .94 * mh : .5 * mh), one ? mg : mg * .3]; return [m.color, m === this.p1 ? mg : m === this.p2 ? mg * .3 : 0]; });
      // a partner in the move gets the same smooth body, without the working muscles lit
      const ma = L.filter((p) => p.mate); if (ma.length) { const m2 = dress(ma); if (!this.skin2) { this.skin2 = new Skin(m2.length); this.skin2.wide = true; this.g.add(this.skin2.o); } this.skin2.update(m2, (p) => [this.mat(p).color, 0]); }
      for (const p of L.slice(N0)) { if (p.mate) continue;
        if (p.t === 'e') { const disc = p.id === 'disc', o = this.get(disc ? 'c' : 'e', n[disc ? 'c' : 'e']++, () => mesh(disc ? cyl() : ball(), M.skin)); o.material = this.mat(p); if (disc) put(o, p, V(p.A[0]), V(p.A[2]).multiplyScalar(2), V(p.A[1]), V(p.c)); else put(o, p, V(p.A[0]), V(p.A[1]), V(p.A[2]), V(p.c)); }
        else if (p.t === 'rod') {
          const a = V(p.a), b = V(p.b), d = b.clone().sub(a), l = d.length() || .001; d.multiplyScalar(1 / l); const x = new T.Vector3(Math.abs(d.y) > .9 ? 1 : 0, Math.abs(d.y) > .9 ? 0 : 1, 0).cross(d).normalize(), z = x.clone().cross(d), mt = this.mat(p);
          const o = this.get('r', n.r++, () => mesh(cyl(), M.steel)); o.material = mt; put(o, p, x.multiplyScalar(p.r), d.clone().multiplyScalar(l), z.multiplyScalar(p.r), a.clone().add(b).multiplyScalar(.5));
          if (p.r > .012) for (const e of [a, b]) { const s = this.get('s', n.s++, () => mesh(ball(), M.steel)); s.material = mt; put(s, p, new T.Vector3(p.r, 0, 0), new T.Vector3(0, p.r, 0), new T.Vector3(0, 0, p.r), e); }
        } else if (p.t === 'box' && p.pal === 'iron' && this.info.k === 'stack') { const i = kn.sb = (kn.sb || 0) + 1; this.kitAt({ k: 'sb', c: p.c, A: p.A }, 'sb' + i, L); }
        else if (p.t === 'box') { const o = this.get('b', n.b++, () => mesh(cube(), M.pad)); o.material = this.mat(p); put(o, p, V(p.A[0]), V(p.A[1]), V(p.A[2]), V(p.c)); }
        else if (p.t === 'kit') { const i = kn[p.k] = (kn[p.k] || 0) + 1; this.kitAt(p, p.k + i, L); }
      }
      for (const k in n) for (let i = n[k]; i < this.pool[k].length; i++) this.pool[k][i].visible = false;
      for (const k in this.K) this.K[k].g.visible = !!this.K[k].seen, this.K[k].seen = false;
    }
    kitAt(p, id, L) {
      const kg = this.info.kg, k = this.info.k; let q = this.K[id];
      if (!q) {
        const g = new T.Group(); q = this.K[id] = { g }; this.kit.add(g);
        if (p.k === 'bar') { q.bar = bar(p.at, { sleeve: .36 }); g.add(q.bar); if (p.pr > 0) { q.load = new Load({ at: p.at, k: Math.min(1, p.pr / .2), hit: (kk) => this.st.bump(kk * .4) }); g.add(q.load.g); q.each = (w) => (w - (k === 'ez' ? 10 : 20)) / 2; } }
        if (p.k === 'trap') { const hx = p.hx, fz = .3, px = hx + .22, P = [[-hx, fz], [hx, fz], [px, 0], [hx, -fz], [-hx, -fz], [-px, 0]].map((a) => new T.Vector3(a[0], 0, a[1])); const seg = (a, b, r, m) => { const d = b.clone().sub(a), l = d.length(), o = mesh(cyl(), m || M.steel); o.scale.set(r, l + r, r); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); g.add(o); return o; }; q.hm = hotMat(.35, .4); for (let i = 0; i < 6; i++) seg(P[i], P[(i + 1) % 6], .017); for (const s of [1, -1]) { seg(new T.Vector3(s * hx, 0, fz), new T.Vector3(s * hx, 0, -fz), .017, q.hm); seg(new T.Vector3(s * px, 0, 0), new T.Vector3(s * (px + .4), 0, 0), .024); } q.load = new Load({ at: px + .03, hit: (kk) => this.st.bump(kk * .4) }); g.add(q.load.g); q.each = (w) => (w - 20) / 2; }
        if (p.k === 'land') { q.bar = bar(.9, { one: 1, sleeve: .3 }); g.add(q.bar); q.load = new Load({ at: .9, sides: [1], hit: (kk) => this.st.bump(kk * .4) }); g.add(q.load.g); q.each = (w) => w - 20; const b = mesh(cyl(), M.dark); b.scale.set(.12, .06, .12); b.position.set(-.93, 0, 0); g.add(b); }
        if (p.k === 'db') { q.o = dumbbell(); g.add(q.o.g); } if (p.k === 'kb') { q.o = kettlebell(); g.add(q.o.g); }
        if (p.k === 'col') { const H = p.h, up = (x, z, y, w, h, d) => { const o = mesh(cube(), M.frame); o.scale.set(w / 2, h / 2, d / 2); o.position.set(x, y, z); g.add(o); }; up(.19, .02, H / 2, .045, H, .08); up(-.19, .02, H / 2, .045, H, .08); up(0, .02, H - .03, .42, .07, .1); up(0, .02, .03, .46, .06, .34); q.st = stack({ w: .3, h: .034, d: .15 }); q.st.g.position.y = .07; g.add(q.st.g); }
        if (p.k === 'sb') { const a = v3.len(p.A[0]), b = v3.len(p.A[2]), s = this.info.step, N = q.N = Math.min(16, Math.max(12, Math.round(kg / s) + 4)); q.st = stack({ w: Math.max(a, b) * 2, h: v3.len(p.A[1]) * 2 / N / 1.1, d: Math.min(a, b) * 2 + .05 }); g.add(q.st.g); g.position.set(p.c[0], p.c[1] - v3.len(p.A[1]), p.c[2]); g.rotation.y = a < b ? (p.c[0] > 0 ? -1 : 1) * Math.PI / 2 : p.c[2] > .3 ? Math.PI : 0; }
        if (q.load) { q.kg = null; }
      }
      q.seen = true;
      if (p.k === 'bar' || p.k === 'trap') { q.g.position.set(...p.c); q.g.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), V(p.n)); }
      if (p.k === 'land') { const a = V(p.a), h = V(p.h), d = h.clone().sub(a), l = d.length() + .1; d.normalize(); const mid = a.clone().add(d.clone().multiplyScalar(l - .3 - .9)); q.g.position.copy(mid); q.g.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), d); }
      if (p.k === 'db') { q.g.position.set(...p.c); q.g.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), V(p.n)); }
      if (p.k === 'kb') { q.o.kg(kg || 12); const r = q.o.r, y = V(p.d).multiplyScalar(-1), x = V(p.s); x.addScaledVector(y, -x.dot(y)).normalize(); q.g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, x.clone().cross(y))); q.g.position.set(...p.g).addScaledVector(y, -r * 1.62); }
      if (p.k === 'col') { q.g.position.set(p.x, 0, p.z); q.g.rotation.y = p.z > 0 ? Math.PI : 0; if (k === 'stack') { const s = this.info.step, N = Math.min(26, Math.max(14, Math.round(kg / s) + 4)); q.st.build(N, s); q.st.set(kg); const l = this.cableLen(L); q.st.mov.position.y = l ? Math.min(.75, Math.max(0, l - this.cab0)) : 0; } else { q.st.build(14, 5); q.st.set(0); } }
      if (p.k === 'sb') { q.st.build(q.N, this.info.step); q.st.set(kg); q.st.cab.scale.y = .9; q.st.cab.position.y -= 1.05; const l = this.cableLen(L); q.st.mov.position.y = l ? Math.min(.6, Math.max(0, l - this.cab0)) : 0; }
      if (q.load) { const l = k === 'body' ? [] : this.info.list || split(Math.max(0, q.each(kg))), key = l.join(); if (q.kg !== key) { q.load.set(l, still(), this.from); q.kg = key; } this.load = q.load; this.loadAt = q.g; }
      if (q.o) { q.o.kg(kg || 5); }
    }
    kg(kg, from) { this.info.kg = kg; this.pulse = 1; this.from = from; this.pose(this.t); this.from = null; if (this.load && !still()) this.near = 1.15; }
    done(k) { this.mT = k; if (this.first) { this.muscle = k; this.kitDone = k; this.first = false; } }
    tick(dt) {
      if (!this.ex) return; const hold = still(); const T0 = this.tl.total;
      // while plates go on he finishes the rep and waits, and the camera goes in close on the end of the bar
      if (this.near > 0) { this.near -= dt; if (this.load && this.load.busy()) this.near = Math.max(this.near, .7); const e = Math.ceil(this.t / T0 - .0001) * T0; this.t = Math.min(e, this.t + dt * 3); } else this.t = hold ? this.tl.tl[0][1] * .98 : this.t + dt * (this.rate == null ? 1 : this.rate); this.pose(this.t);
      const go = (a, b, r) => (Math.abs(a - b) < .002 ? b : a + (b - a) * Math.min(1, dt * r)); this.muscle = go(this.muscle, this.mT, 3); this.kitDone = this.muscle; this.ih = go(this.ih, this.info.kg > 0 ? 1 : 0, 3.2);
      this.glowUp(dt); const base = M.skin.color; heat(this.iron, this.info.k === 'body' || this.info.k === 'stack' ? 0 : this.ih); heat(this.disc, this.info.k === 'body' ? 0 : this.ih);
      for (const id in this.K) { const q = this.K[id]; if (q.load) { q.load.full = this.kitDone; q.load.tick(dt); } if (q.bar) q.bar.userData.done(this.kitDone); if (q.hm) heat(q.hm, this.kitDone, M.steel.color); if (q.o) q.o.hot(this.ih, this.kitDone); if (q.st) q.st.tick(dt); }
    }
    // the muscles that work hardest are full orange, the helpers a softer one. They brighten in time with the rep, and a little more with every set logged
    glowUp(dt) {
      const T0 = this.tl.total, base = M.skin.color; this.lit = still() ? 1 : Math.min(1, this.lit + dt * 2.2); const l = 1 - Math.pow(1 - this.lit, 2), w = still() ? 1 : .5 - .5 * Math.cos(Math.PI * 2 * this.t / (T0 > 1.6 ? T0 : T0 * Math.ceil(1.6 / T0)));
      this.beat = l * (.84 + .16 * w); this.glow = l * (.35 + .9 * w + .5 * this.muscle); this.p1.color.copy(base).lerp(HOT, this.beat); this.p1.emissive.copy(HOT).multiplyScalar(.16 * this.glow); this.p2.color.copy(base).lerp(SOFT, .78 * this.beat); this.p2.emissive.copy(SOFT).multiplyScalar(.05 * this.glow);
    }
    dispose() { this.st.scene.remove(this.g); }
  }

  /* ---------- the kit close up ---------- */
  class Close {
    constructor(st, pick) { this.st = st; this.pick = pick; this.g = new T.Group(); this.up = 0; this.v = 0; this.phase = 0; this.d = 0; this.dT = 0; }
    use(info) {
      this.g.clear(); this.info = info; this.up = 0; this.phase = 0; this.h = 0; this.d = this.dT = 0; this.q = {}; const k = info.k, q = this.q; this.root = new T.Group(); this.g.add(this.root);
      const hit = (kg) => this.st.bump(kg), off = (p) => this.pick('plate', p.kg);
      if (['bar', 'ez', 'land'].includes(k)) { q.bar = bar(.62, { sleeve: .46 }); q.load = new Load({ at: .62, hit, pick: off }); this.root.add(q.bar, q.load.g); this.root.position.y = this.y0 = .2262; this.view = [[1.5, .52, .98], [.63, .235, 0], 23]; q.each = k === 'land' ? (w) => w - 20 : (w) => (w - (k === 'ez' ? 10 : 20)) / 2; if (k === 'land') { q.load.sides = [1]; } }
      else if (k === 'trap') { const pl = { t: 'kit', k: 'trap', c: [0, 0, 0], n: [1, 0, 0], hx: .3 }, f = new Lifter(this.st); f.info = info; f.K = {}; f.kitAt(pl, 'x', []); const x = f.K.x; x.load.pick = off; q.load = x.load; q.load.hit = hit; q.hm = x.hm; q.each = x.each; this.root.add(x.g); this.root.position.y = this.y0 = .2262; this.view = [[1.55, .8, 1.15], [.5, .2, 0], 30]; x.g.userData.fix = 1; }
      else if (k === 'stack') { q.st = stack({ w: .44, h: .05, d: .24, pick: (w) => this.pick('pin', w) }); this.root.add(q.st.g); const up = (x, y, w, h, d, z) => { const o = mesh(cube(), M.frame); o.scale.set(w / 2, h / 2, d / 2); o.position.set(x, y, z || 0); this.root.add(o); }; up(.3, 1.2, .06, 2.6, .12, -.05); up(-.3, 1.2, .06, 2.6, .12, -.05); this.y0 = 0; }
      else if (k === 'db' || k === 'db1') { q.o = dumbbell(); this.root.add(q.o.g); if (k === 'db') { q.o2 = dumbbell(); this.root.add(q.o2.g); } this.y0 = 0; this.view = k === 'db' ? [[.4, .34, .6], [0, .06, .0], 25] : [[.36, .28, .5], [0, .06, 0], 23]; }
      else if (k === 'kb') { q.o = kettlebell(); this.root.add(q.o.g); this.y0 = 0; this.view = [[.2, .24, .62], [0, .14, 0], 30]; }
      else { q.one = hotMat(.55, .1); const kg = info.kg, m = k === 'plate' || k === 'belt' ? mesh(plateGeo(20), q.one) : k === 'ball' ? mesh(ball(), q.one) : k === 'bag' ? mesh(once('cap', () => new T.CapsuleGeometry(.13, .42, 12, 28)), q.one) : mesh(cube(), q.one); void kg;
        if (k === 'plate' || k === 'belt') { m.position.y = .226; q.f = new T.Mesh(new T.CircleGeometry(.18, 40), null); q.f.position.set(.0194, .226, 0); q.f.rotation.y = Math.PI / 2; this.root.add(q.f); this.view = [[.95, .42, .5], [0, .2, 0], 30]; }
        else if (k === 'ball') { m.scale.setScalar(.15); m.position.y = .15; this.view = [[.3, .4, .75], [0, .15, 0], 32]; }
        else if (k === 'bag') { m.rotation.z = Math.PI / 2; m.position.y = .13; this.view = [[.5, .45, .95], [0, .13, 0], 34]; }
        else { m.scale.set(.3, .045, .45); m.position.y = .05; m.material = M.frame; q.load = new Load({ at: 0, sides: [1], hit, pick: off }); q.load.g.rotation.z = Math.PI / 2; q.load.g.position.y = .1; this.root.add(q.load.g); const po = mesh(cyl(), M.steel); po.scale.set(.022, .5, .022); po.position.y = .33; this.root.add(po); q.each = (w) => w; this.view = [[.95, .8, 1.15], [0, .2, 0], 34]; }
        this.root.add(m); this.y0 = 0; }
      if (this.root.position.y !== this.y0) this.root.position.y = this.y0; this.kg(info.kg, true);
    }
    kg(kg, first) {
      const q = this.q, i = this.info; i.kg = kg;
      if (q.load) q.load.set(i.list ? i.list : split(Math.max(0, q.each(kg))), still());
      if (q.st) { const n = Math.min(40, Math.max(12, Math.round(kg / i.step) + 5)); q.st.build(n, i.step); q.st.set(kg); const y = q.st.y() + .06; this.view = [[.46, y + .3, 1.2], [.02, y + .06, 0], 47]; this.st.look(this.view, !first); }
      if (q.o) { q.o.kg(kg); const r = i.k === 'kb' ? q.o.r : .038 + Math.min(1, kg / 45) * .05; q.o.g.position.set(0, i.k === 'kb' ? r * .94 : r * .98, i.k === 'db' ? r * 1.5 : 0); if (q.o2) { q.o2.kg(kg); q.o2.g.position.set(-.02, r * .98, -r * 1.5); q.o2.g.rotation.y = .12; } if (!first) { this.v = .5; this.st.bump(4); } }
      if (q.f) { if (q.f.material) q.f.material.dispose(); q.f.material = decal(face(kg)); }
      if (first) this.h = 0;
    }
    done(k) { this.dT = k; } jump(k) { this.d = this.dT = k; }
    rep() { if (still()) return; this.phase = 1; this.pt = 0; }
    tick(dt) {
      const q = this.q, go = (a, b, r) => (Math.abs(a - b) < .002 ? b : a + (b - a) * Math.min(1, dt * r)); this.d = go(this.d, this.dT, 3.5); this.h = Math.min(1, this.h + dt * 2.4);
      if (q.load) q.load.tick(dt); if (q.bar) q.bar.userData.done(this.d); if (q.hm) heat(q.hm, this.d, M.steel.color); if (q.st) q.st.tick(dt); if (q.o) { const hd = 1 - Math.pow(1 - this.d, 2.4); q.o.hot(this.h, hd); if (q.o2) q.o2.hot(this.h, hd); } if (q.one) heat(q.one, this.h); if (q.f && q.f.material) q.f.material.color.copy(WHITE).lerp(INK, this.h);
      // one rep: up, a beat at the top, then it drops and lands
      const top = q.st ? .13 : q.load ? .1 : .035; if (this.phase === 1) { this.pt += dt; const k = Math.min(1, this.pt / .38); this.up = top * (1 - Math.pow(1 - k, 3)); if (this.pt > .62) { this.phase = 2; this.v = 0; } } else if (this.up > 0 || this.v > 0) { this.v -= dt * (q.st ? 2.2 : 5.2); this.up += this.v * dt * (this.phase === 2 ? 1 : 1); if (this.up <= 0) { this.up = 0; if (this.v < -.35) { this.st.bump(q.load || q.st ? 22 : 8, true); this.v = -this.v * .26; } else { this.v = 0; this.phase = 0; } } }
      if (q.st) q.st.mov.position.y = this.up; else { this.root.position.y = this.y0 + this.up; this.root.rotation.z = q.load && !q.one ? this.up * .06 : 0; }
    }
  }

  /* ---------- lights, floor and camera ---------- */
  class Stage {
    constructor(cv) {
      this.cv = cv; const r = this.r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(2, G.devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NoToneMapping;
      const s = this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(30, .6, .05, 40);
      const es = new T.Scene(), pane = (x, y, z, w, h, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); }; es.background = new T.Color('#0E1316'); pane(0, 5, 1, 5, 3, '#FFFFFF', 5); pane(-5, 2, 2, 2, 4, '#DDE8F0', 3); pane(5, 1.5, 1, 1.2, 5, '#FFFFFF', 3.4); pane(0, 1, -5, 7, 1.4, '#FF8A70', 1.6); pane(0, -4, 0, 8, 8, '#20282D', 1);
      const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(es, .03).texture; pm.dispose();
      s.add(new T.HemisphereLight('#E8F0F5', '#1A2025', .85)); const k = this.key = new T.DirectionalLight('#FFFFFF', 2.5); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.bias = -.0006; k.shadow.normalBias = .012; k.shadow.radius = 5; s.add(k, k.target); const rim = this.rim = new T.DirectionalLight('#FFB09E', 1.1); s.add(rim, rim.target);
      const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(120,138,148,.30)'); gr.addColorStop(.45, 'rgba(96,112,122,.13)'); gr.addColorStop(1, 'rgba(96,112,122,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
      this.pool = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); this.pool.rotation.x = -Math.PI / 2; this.pool.position.y = .0005; s.add(this.pool);
      this.floor = new T.Mesh(new T.PlaneGeometry(14, 14), new T.ShadowMaterial({ opacity: .5 })); this.floor.rotation.x = -Math.PI / 2; this.floor.position.y = .001; this.floor.receiveShadow = true; s.add(this.floor);
      this.ring = new T.Mesh(new T.RingGeometry(.93, 1, 64), new T.MeshBasicMaterial({ color: HOT, transparent: true, opacity: 0, depthWrite: false })); this.ring.rotation.x = -Math.PI / 2; this.ring.position.y = .004; s.add(this.ring);
      this.shake = 0; this.yaw = 0; this.pit = 0; this.vy = 0; this.auto = 0; this.rk = 1; this.cur = null; this.drag();
    }
    drag() {
      let d = null; const cv = this.cv, ray = new T.Raycaster();
      cv.addEventListener('pointerdown', (e) => { d = { x: e.clientX, y: e.clientY, m: 0 }; this.auto = 0; this.go = null; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
      cv.addEventListener('pointermove', (e) => { if (!d) return; const x = e.clientX - d.x, y = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; d.m += Math.abs(x) + Math.abs(y); if (d.m > 5) { this.yaw -= x * .45; this.vy = -x * .45; this.pit = Math.max(-14, Math.min(38, this.pit + y * .25)); } });
      const end = (e) => { if (d && d.m <= 5 && e.type === 'pointerup' && this.on) { const b = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), this.cam); const h = ray.intersectObject(this.on.g, true).find((q) => q.object.userData.tap); if (h) h.object.userData.tap(); } d = null; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); this.held = () => !!d;
    }
    show(o) { if (this.on) this.scene.remove(this.on.g); this.on = o; this.scene.add(o.g); this.yaw = this.pit = this.vy = 0; this.go = null; this.cur = null; }
    bump(kg, floor) { if (still()) return; this.shake = Math.min(1, this.shake + .12 + kg / 40); if (floor) { this.rk = 0; } try { if (navigator.vibrate) navigator.vibrate(floor ? 18 : 9); } catch (e) {} }
    // a point behind a spot on the screen, for a plate that leaves its button
    from(x, y) { const n = new T.Vector2(x, y), ray = new T.Raycaster(); return () => { const b = this.cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((n.x - b.left) / b.width * 2 - 1, 1 - (n.y - b.top) / b.height * 2), this.cam); return ray.ray.at(this.cur ? this.cur.pos.distanceTo(this.cur.tar) * .7 : 1.6, new T.Vector3()); }; }
    // turn to an angle, the short way round
    turn(m) { const o = this.on; if (!(o instanceof Lifter) || !(m in o.vw[1])) return; const yaw = o.vw[1][m]; const d = (yaw - o.cam[0] - this.yaw) % 360; this.go = this.yaw + (d > 180 ? d - 360 : d < -180 ? d + 360 : d); this.vy = 0; }
    look(v, soft) { this.want = v; if (!soft) this.cur = null; }
    // top and foot: how much of the picture the words cover
    aim(dt, W, H, top, foot) {
      const o = this.on; let pos, tar, fov; const mid = (top + (H - foot)) / 2, free = Math.max(120, H - top - foot);
      if (o instanceof Lifter) {
        const y = (o.cam[0] + this.yaw) * Math.PI / 180, p = Math.max(2, Math.min(70, o.cam[1] + this.pit)) * Math.PI / 180, d = new T.Vector3(-Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)), r = new T.Vector3().crossVectors(d.clone().negate(), new T.Vector3(0, 1, 0)).normalize(), u = new T.Vector3().crossVectors(r, d.clone().negate()); let a = 1e9, b = -1e9, c = 1e9, e = -1e9, f = 1e9, g = -1e9;
        const of = o.off; for (const [q, s] of o.pts) { const w = of ? new T.Vector3(q[0] + of[0], q[1], q[2] + of[2]) : V(q), i = w.dot(r), j = w.dot(u), k = w.dot(d); a = Math.min(a, i - s); b = Math.max(b, i + s); c = Math.min(c, j - s); e = Math.max(e, j + s); f = Math.min(f, k); g = Math.max(g, k); }
        fov = 26; const t = Math.tan(fov * Math.PI / 360), dist = Math.max((e - c) / 2 / (t * free / H), (b - a) / 2 / (t * W / H)) * 1.05 + (g - f) * .4; tar = r.clone().multiplyScalar((a + b) / 2).addScaledVector(u, (c + e) / 2).addScaledVector(d, (f + g) / 2); pos = tar.clone().addScaledVector(d, dist);
        if (o.near > 0 && o.load) { // close on the end of the bar that faces you
          const G0 = o.loadAt, ax = new T.Vector3(1, 0, 0).applyQuaternion(G0.quaternion), L0 = o.load; let s = 1; if (L0.sides.length > 1 && ax.dot(d) < 0) s = -1; ax.multiplyScalar(s); const P0 = G0.position.clone().addScaledVector(ax, L0.at + .06), v = ax.clone().multiplyScalar(.95).addScaledVector(d, .62); v.y = Math.max(.12, v.y * .3 + .16); v.normalize();
          tar = P0; pos = P0.clone().addScaledVector(v, Math.max(.33 / (t * free / H), .33 / (t * W / H))); if (pos.y < .06) pos.y = .06;
        }
      } else { const w = o.view; tar = V(w[1]); const d = V(w[0]).sub(tar), s = new T.Spherical().setFromVector3(d); s.theta += -this.yaw * Math.PI / 180 * -1; s.phi = Math.max(.35, Math.min(1.5, s.phi - this.pit * Math.PI / 180)); fov = w[2]; s.radius *= Math.max(1, .56 / (W / free)) * Math.max(1, 0); pos = new T.Vector3().setFromSpherical(s).add(tar); fov = 2 * Math.atan(Math.tan(fov * Math.PI / 360) * H / free * .92) * 180 / Math.PI; }
      if (!this.cur) this.cur = { pos, tar, fov }; const k = Math.min(1, dt * (this.held() ? 30 : 9)); this.cur.pos.lerp(pos, k); this.cur.tar.lerp(tar, k); this.cur.fov += (fov - this.cur.fov) * k;
      const c = this.cam; c.fov = this.cur.fov; c.aspect = W / H; c.position.copy(this.cur.pos); c.lookAt(this.cur.tar); c.setViewOffset(W, H, 0, H / 2 - mid, W, H); const sh = this.shake * this.shake * .012 * this.cur.pos.distanceTo(this.cur.tar) / 2; if (sh > .00001) { c.position.x += (Math.random() - .5) * sh; c.position.y += (Math.random() - .5) * sh * 1.6; } c.updateProjectionMatrix();
      const D = this.cur.pos.distanceTo(this.cur.tar), z = o instanceof Lifter ? 1.5 : Math.max(.5, D * .55); this.key.position.copy(this.cur.tar).add(new T.Vector3(-1.1, 2.6, .5).multiplyScalar(z)).add(this.cur.pos.clone().sub(this.cur.tar).setY(0).normalize().multiplyScalar(z * 1.1)); this.key.target.position.copy(this.cur.tar); const S = this.key.shadow.camera; S.left = S.bottom = -z * 1.05; S.right = S.top = z * 1.05; S.near = .1; S.far = z * 6; S.updateProjectionMatrix(); this.rim.position.copy(this.cur.tar).multiplyScalar(2).sub(this.cur.pos).setY(this.cur.tar.y + D * .5); this.rim.target.position.copy(this.cur.tar);
      this.pool.scale.setScalar(z * 3.4); this.pool.position.x = this.cur.tar.x; this.pool.position.z = this.cur.tar.z; this.ring.position.x = this.cur.tar.x; this.ring.position.z = this.cur.tar.z; this.ring.scale.setScalar(z * (.25 + this.rk * .9)); this.ring.material.opacity = Math.max(0, .55 * (1 - this.rk));
    }
    // an older phone gets a softer picture before it gets a slow one
    easier() { const q = this.r.getPixelRatio(); if (q <= 1) return; this.r.setPixelRatio(Math.max(1, q - .5)); this.w = 0; }
    draw(dt, W, H, top, foot) {
      if (!this.on || !W || !H) return; if (this.w !== W || this.h !== H) { this.w = W; this.h = H; this.r.setSize(W, H, false); }
      if (this.go != null) { const d = this.go - this.yaw; this.yaw += still() ? d : d * Math.min(1, dt * 5); if (Math.abs(d) < .4) this.go = null; }
      if (!this.held()) { this.yaw += this.vy; this.vy *= Math.pow(.03, dt); if (Math.abs(this.vy) < .02) this.vy = 0; } this.shake = Math.max(0, this.shake - dt * 3.4); this.rk = Math.min(1, this.rk + dt * 1.7);
      this.on.tick(dt); this.aim(dt, W, H, top, foot); this.r.render(this.scene, this.cam);
    }
  }
  G.Kit3D = { who: (w) => { if (w && w !== WHO) { WHO = w; (G.EXERCISES || []).forEach((e) => { e._pairs = null; }); } return WHO; }, look: (n) => { if (n) LOOK = n; return LOOK; }, room: (l) => l.reduce((a, k) => a + THK[k] + .003, .004) <= .345, LOOKS, Stage, Lifter, Close, split, still };
})(window);
