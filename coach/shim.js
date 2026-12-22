/* PPT Coach on the phone: runs the same dashboard code as the sidebar, with the data coming through Joshua's own private script. */
(function () {
  const API = window.PPT_API || '';
  const KEY = 'ppt-coach-key', CACHE = 'ppt-coach-data';
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* full or blocked: the app still works, it just loads each time */ } },
    del: (k) => { try { localStorage.removeItem(k); } catch (e) { /* nothing to remove */ } },
  };
  const loaders = {}, calcs = {}, draws = {}, state = new WeakMap();
  let sheets = null, cache = {}, gone = false;

  const post = async (body, ms) => {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms || 45000);
    try {
      // text/plain keeps this a simple request, which is the only kind Google's script pages answer.
      const r = await fetch(API, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify(body), redirect: 'follow', signal: ctl.signal});
      return await r.json();
    } finally { clearTimeout(t); }
  };

  const data = (id) => {
    if (cache[id]) return cache[id];
    let out;
    if (!sheets) return {status: gone ? 'error' : 'loading', data: [], meta: []};
    try {
      if (loaders[id]) { const r = loaders[id].fn({answer: sheets[id], items: []}); out = {status: 'ok', data: r.data, meta: r.meta || []}; }
      else if (calcs[id]) {
        const parts = calcs[id].inputs.map(data);
        out = parts.every((p) => p.status === 'ok') ? {status: 'ok', data: calcs[id].fn(...parts.map((p) => p.data)), meta: []} : {status: 'error', data: [], meta: []};
      } else out = {status: 'missing', data: [], meta: []};
    } catch (e) { console.error(id, e); out = {status: 'error', data: [], meta: []}; }
    return (cache[id] = out);
  };
  const paint = (name) => {
    const spec = draws[name];
    if (!spec) return;
    document.querySelectorAll('[data-draw="' + name + '"]').forEach((el) => {
      if (el.closest('[hidden]')) return;
      try {
        if (typeof spec === 'function') spec(el);
        else { if (!state.has(el)) state.set(el, spec.mount ? spec.mount(el) : {}); spec.update(el, state.get(el)); }
      } catch (e) { console.error(name, e); }
    });
  };
  const paintAll = () => Object.keys(draws).forEach(paint);
  window.dash = {
    loader: (id, o) => { loaders[id] = o; }, calc: (id, o) => { calcs[id] = o; }, data,
    draw: (name, spec) => { if (spec) draws[name] = spec; else paint(name); },
    refresh: () => load(true), onData: () => {}, setLink: () => {}, colors: [],
  };
  window.claude = {use: async (what) => (what === 'mcp' ? {callTool: async (server, tool, args) => {
    let r;
    try { r = await post({a: 'write', key: store.get(KEY), tool, range: args.range, values: args.values}); }
    catch (e) { const x = new Error('no answer'); x.code = 'server_unavailable'; throw x; }
    if (r.ok) return r;
    if (r.error === 'signed_out') signedOut();
    throw new Error(r.error === 'signed_out' ? 'you were signed out' : r.error === 'not_allowed' ? 'the app can\'t change that cell' : 'the sheet didn\'t take it');
  }} : null)};

  const $ = (id) => document.getElementById(id);
  const line = (text, bad) => { const e = $('pc-status'); if (e) { e.textContent = text || ''; e.classList.toggle('is-bad', !!bad); e.hidden = !text; } };
  let loading = null, last = 0;
  const load = (quiet) => {
    if (loading) return loading;
    const spin = $('pc-refresh');
    if (spin) spin.classList.add('is-busy');
    loading = (async () => {
      try {
        const r = await post({a: 'data', key: store.get(KEY)});
        if (r.error === 'signed_out') { signedOut(); return; }
        if (!r.ok) throw new Error(r.error);
        sheets = r.sheets; cache = {}; gone = false; last = Date.now();
        store.set(CACHE, JSON.stringify({at: r.at, sheets: r.sheets}));
        line('');
      } catch (e) {
        gone = !sheets;
        line(sheets ? 'No connection, so this is the last copy on your phone.' : 'The Petro CRM didn\'t load. Check your connection, then tap refresh.', true);
      } finally {
        loading = null;
        if (spin) spin.classList.remove('is-busy');
        const a = document.activeElement;
        // Don't redraw under his thumbs while he is typing in a box.
        if (!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) || quiet) paintAll();
      }
    })();
    return loading;
  };

  const gate = (on, step) => {
    document.body.classList.toggle('is-gate', on);
    $('pc-gate').hidden = !on;
    $('dash-root').hidden = on;
    if (on) { $('pc-s1').hidden = step === 2; $('pc-s2').hidden = step !== 2; }
  };
  const say = (t, bad) => { $('pc-msg').textContent = t || ''; $('pc-msg').classList.toggle('is-bad', !!bad); };
  function signedOut() { store.del(KEY); store.del(CACHE); sheets = null; cache = {}; gate(true, 1); say('Sign in again to open your clients.'); }
  const ERR = {too_many: 'Too many codes this hour. Try again later.', expired: 'That code has run out. Ask for a new one.', failed: 'Something went wrong on the sheet side. Try again in a minute.'};

  window.PPTCoach = {
    boot: () => {
      ['show', 'setTab'].forEach((fn) => { const was = window.PPT[fn]; window.PPT[fn] = (...a) => { const out = was(...a); paintAll(); return out; }; });
      document.querySelectorAll('.ppt-nav [data-go]').forEach((b) => b.addEventListener('click', () => window.scrollTo(0, 0)));
      $('pc-refresh').addEventListener('click', () => load());
      $('pc-send').addEventListener('click', async () => {
        const b = $('pc-send'); b.disabled = true; say('Sending your code');
        try { const r = await post({a: 'start'}); if (r.ok) { gate(true, 2); say('Check your email for the code.'); $('pc-code').value = ''; $('pc-code').focus(); } else say(ERR[r.error] || ERR.failed, true); }
        catch (e) { say('No connection. Try again.', true); }
        b.disabled = false;
      });
      const enter = async () => {
        const code = $('pc-code').value.replace(/\D/g, '');
        if (code.length !== 6) { say('The code has 6 digits.', true); return; }
        const b = $('pc-in'); b.disabled = true; say('Checking');
        try {
          const r = await post({a: 'verify', code});
          if (r.ok) { store.set(KEY, r.key); say(''); gate(false); paintAll(); load(); }
          else { say(r.error === 'wrong_code' ? 'That code isn\'t right. ' + r.left + (r.left === 1 ? ' try left.' : ' tries left.') : ERR[r.error] || ERR.failed, true); if (r.error === 'expired') gate(true, 1); }
        } catch (e) { say('No connection. Try again.', true); }
        b.disabled = false;
      };
      $('pc-in').addEventListener('click', enter);
      $('pc-code').addEventListener('input', () => { if ($('pc-code').value.replace(/\D/g, '').length === 6) enter(); });
      $('pc-again').addEventListener('click', () => { gate(true, 1); say(''); });
      $('pc-out').addEventListener('click', async () => { const k = store.get(KEY); signedOut(); say('Signed out on this phone.'); try { await post({a: 'signout', key: k}); } catch (e) { /* the key also runs out by itself */ } });
      document.addEventListener('visibilitychange', () => { if (!document.hidden && store.get(KEY) && Date.now() - last > 120e3) load(); });
      let w = window.innerWidth;
      window.addEventListener('resize', () => { if (window.innerWidth !== w) { w = window.innerWidth; paintAll(); } });
      if (!store.get(KEY)) { gate(true, 1); return; }
      try { const c = JSON.parse(store.get(CACHE) || 'null'); if (c && c.sheets) sheets = c.sheets; } catch (e) { sheets = null; }
      gate(false); paintAll(); load();
    },
  };
})();
