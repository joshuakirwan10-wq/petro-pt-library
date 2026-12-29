/* PPT client dashboard: navigation and drawings. */
(function () {
  const ME = ['Josh', 'Petro'];
  const RED = '#C9361F', CORAL = '#FF6A50', PEACH = '#F4A68E', GREEN = '#2E8B62', GREY = '#9AA6AF', SLATE = '#1F2A33';
  const P = (window.PPT = window.PPT || {sel: null, tab: 'ov', sec: 'home', actFilter: 'all', focus: 'ontrack'});
  const SECS = ['home', 'clients', 'actions', 'checkins', 'renewals', 'fatloss', 'rugby', 'results', 'focus', 'client', 'present'];
  const CLIENT_DRAWS = ['chead', 'crisk', 'blockedit', 'cv', 'cweight', 'cadh', 'cweeks', 'cdays', 'cbench', 'csess', 'csesstable', 'ccheckins', 'cnotes', 'clinks', 'phero', 'pstats', 'pweight', 'pscore', 'pbench', 'pwork', 'pnote', 'cact', 'cstrip', 'cstory', 'cphone', 'cwhere', 'ctrack', 'cweekly', 'crings', 'cticks', 'cadded', 'ckg', 'musclemap'];

  const enc = (s) => String(s).replace(/%/g, '%25').replace(/&/g, '%26').replace(/=/g, '%3D');
  const status = (...ids) => {
    const ss = ids.map((id) => dash.data(id).status);
    if (ss.includes('error')) return 'error';
    if (ss.includes('loading')) return 'loading';
    if (ss.every((s) => s === 'ok')) return 'ok';
    return 'wait';
  };
  const msg = (el, kind) => {
    const card = el.closest('.ppt-card, .ppt-rsec');
    if (!card) return;
    card.querySelectorAll('[data-msg]').forEach((p) => { p.hidden = p.dataset.msg !== kind; });
  };
  const notReady = (el, s) => {
    el.replaceChildren();
    el.classList.toggle('dash-skeleton', s === 'loading');
    if (s === 'loading') { el._pptSkel = true; el._pptWaiting = true; }
    msg(el, s === 'error' ? 'error' : 'none');
  };
  // Every drawing goes through this, so a placeholder put up while the sheet loads comes off once the drawing has its data.
  const settle = (el) => { if (el._pptSkel && !el._pptWaiting) { el.classList.remove('dash-skeleton'); el._pptSkel = false; } };
  const draw = (name, spec) => {
    if (typeof spec === 'function') return dash.draw(name, (el) => { el._pptWaiting = false; const out = spec(el); settle(el); return out; });
    return dash.draw(name, Object.assign({}, spec, {update: (el, ...rest) => { el._pptWaiting = false; const out = spec.update(el, ...rest); settle(el); return out; }}));
  };
  const mk = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = String(text);
    return e;
  };
  const mark = (e, src, where, field) => {
    e.setAttribute('data-source', src);
    if (where) e.setAttribute('data-where', where);
    e.setAttribute('data-field', field);
    return e;
  };
  const val = (tag, cls, text, src, where, field) => mark(mk(tag, cls, text), src, where, field);
  const lostOf = (name) => (dash.data('lost').data || []).find((x) => x.Client === name);
  const lostWord = (r) => (r.LostKg === 0 ? 'Level' : Math.abs(r.LostKg) + ' kg ' + (r.LostKg > 0 ? 'down' : 'up'));
  // A morning weight sits in the Weight column, or in Amount for a client whose daily question asks for it.
  const kgIn = (r, name) => {
    if (typeof r.Weight === 'number' && r.Weight > 20) return r.Weight;
    const c = (dash.data('clients').data || []).find((x) => x.Client === name) || {};
    return /weight/i.test(String(c['Habit amount question'] || '')) && typeof r.Amount === 'number' && r.Amount > 30 && r.Amount < 250 ? r.Amount : null;
  };
  const isMine = (client, name) => client === name || String(client).startsWith(name + ' block');
  const initials = (name) => {
    const parts = String(name).trim().split(/\s+/);
    return (parts.length > 1 ? parts[0][0] + parts[1][0] : parts[0].slice(0, 2)).toUpperCase();
  };
  const rank = (r) => {
    const a = String(r['Next action'] || '');
    if (/call/i.test(a)) return 0;
    if (a === 'On track') return 4;
    if (/ask/i.test(a)) return 1;
    return 2;
  };
  const stateOf = (r) => {
    if (!r) return 'paused';
    if (r.Status === 'Finished') return 'done';
    if (r.Status === 'Paused') return 'paused';
    if (r.Phase === 'Starting' || r.Status === 'Draft') return 'next';
    const a = String(r['Next action'] || '');
    if (/call/i.test(a)) return 'call';
    if (a === 'On track') return 'ok';
    return 'ask';
  };
  const face = (name, state, type, big) => {
    const f = mk('div', 'ppt-face s-' + state + (big ? ' big' : ''), initials(name));
    if (type) {
      const rugby = type === 'Rugby';
      f.appendChild(mk('span', 'ppt-badge ' + (rugby ? 'b-rugby' : 'b-fat'), rugby ? 'R' : 'F'));
    }
    f.setAttribute('aria-hidden', 'true');
    return f;
  };
  const dayKeyDate = (k) => {
    const s = String(Math.round(k));
    return new Date(Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8)));
  };
  const fmtDay = d3.utcFormat('%a %-d %b');
  const isoDay = (s) => {
    const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
  };
  const num = (v) => (v == null || v === '' ? '' : Number.isInteger(v) ? d3.format(',')(v) : String(v));

  /* Navigation */
  let resizing = 0;
  window.addEventListener('resize', () => { clearTimeout(resizing); resizing = setTimeout(() => { if (P.sec === 'fatloss') dash.draw('mornings'); }, 150); });
  P.show = (id) => {
    if (!SECS.includes(id)) id = 'home';
    if ((id === 'client' || id === 'present') && !P.sel) id = 'home';
    const root = document.getElementById('ppt');
    if (root) root.classList.toggle('is-present', id === 'present');
    P.sec = id;
    if (id === 'fatloss' && P.ready) setTimeout(() => dash.draw('mornings'), 0);
    SECS.forEach((s) => { const e = document.getElementById(s); if (e) e.hidden = s !== id; });
    document.querySelectorAll('.ppt-nav [data-go]').forEach((b) => {
      const on = b.dataset.go === id || (id === 'client' && b.dataset.go === 'clients') || ((id === 'focus' || id === 'actions') && b.dataset.go === 'home');
      b.classList.toggle('is-on', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    dash.setLink(id);
  };
  P.setTab = (t) => {
    P.tab = t;
    document.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== t; });
    document.querySelectorAll('[data-tab]').forEach((b) => {
      const on = b.dataset.tab === t;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    CLIENT_DRAWS.forEach((n) => dash.draw(n));
  };
  P.open = (name) => {
    if (P.cancelNote) P.cancelNote();
    if (P.resetAddNote && P.sel !== name) P.resetAddNote();
    if (P.sec !== 'client' && P.sec !== 'present') P.back = P.sec;
    P.sel = name;
    const b = (dash.data('blocks').data || []).find((x) => x.Client === name);
    P.show('client');
    const rugby = !!(b && b.Type === 'Rugby');
    const cl = document.getElementById('client');
    if (cl) cl.classList.toggle('is-rugby', rugby);
    P.setTab(rugby ? 'ov' : 'wt');
    const top = document.getElementById('top');
    if (top && top.scrollIntoView) top.scrollIntoView({block: 'start'});
  };
  P.openAt = (name, tab) => { P.open(name); P.setTab(tab); };
  P.setActFilter = (f) => {
    P.actFilter = f;
    document.querySelectorAll('[data-actfilter]').forEach((b) => {
      const on = b.dataset.actfilter === f;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    dash.draw('actions');
  };
  P.setFocus = (f) => {
    P.focus = f;
    document.querySelectorAll('[data-focus]').forEach((d) => { d.hidden = d.dataset.focus !== f; });
    dash.draw('focus');
  };
  const kpiGo = (go) => {
    const [where, what] = String(go).split(':');
    if (where === 'actions') { P.show('actions'); P.setActFilter(what); }
    else if (where === 'focus') { P.show('focus'); P.setFocus(what); }
    else P.show(where);
    const top = document.getElementById('top');
    if (top && top.scrollIntoView) top.scrollIntoView({block: 'start'});
  };
  document.querySelectorAll('[data-kpi-go]').forEach((k) => {
    k.addEventListener('click', () => kpiGo(k.dataset.kpiGo));
    k.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); kpiGo(k.dataset.kpiGo); } });
  });
  document.querySelectorAll('[data-actfilter]').forEach((b) => b.addEventListener('click', () => P.setActFilter(b.dataset.actfilter)));
  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.go === 'actions') P.setActFilter('all');
    P.show(b.dataset.go);
    if (b.dataset.go === 'present' || b.dataset.go === 'client') {
      CLIENT_DRAWS.forEach((n) => dash.draw(n));
      const top = document.getElementById('top');
      if (top && top.scrollIntoView) top.scrollIntoView({block: 'start'});
    }
  }));
  document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => {
    P.show(P.back || 'clients');
    const top = document.getElementById('top');
    if (top && top.scrollIntoView) top.scrollIntoView({block: 'start'});
  }));
  document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => P.setTab(b.dataset.tab)));
  document.querySelectorAll('[data-pdf]').forEach((b) => b.addEventListener('click', () => P.savePdf()));
  document.querySelectorAll('[data-note-edit]').forEach((b) => b.addEventListener('click', () => P.editNote()));
  document.querySelectorAll('[data-note-save]').forEach((b) => b.addEventListener('click', () => P.saveNote()));
  document.querySelectorAll('[data-note-cancel]').forEach((b) => b.addEventListener('click', () => P.cancelNote()));
  document.querySelectorAll('[data-note-add]').forEach((b) => b.addEventListener('click', () => P.saveAddNote()));
  document.querySelectorAll('[data-note-addcancel]').forEach((b) => b.addEventListener('click', () => P.resetAddNote()));
  const start = (location.hash || '').slice(1);
  P.show(SECS.includes(start) ? start : 'home');
  window.addEventListener('beforeprint', () => {
    SECS.forEach((s) => { const e = document.getElementById(s); if (e && s !== 'client') e.hidden = false; });
  });
  window.addEventListener('afterprint', () => P.show(P.sec));

  const openRow = (e, name) => {
    e.classList.add('ppt-click');
    e.tabIndex = 0;
    e.addEventListener('click', () => P.open(name));
    e.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') P.open(name); });
  };

  /* Header */
  draw('updated', (el) => {
    const d = dash.data('today');
    if (d.status !== 'ok') { el.textContent = ''; el.classList.toggle('dash-skeleton', d.status === 'loading'); return; }
    el.classList.remove('dash-skeleton');
    const m = (d.meta || []).find((x) => x.label === 'Updated');
    el.textContent = m && m.value ? m.value : 'today';
  });

  /* Home */
  draw('kpi', (el) => {
    const d = dash.data('summary');
    const unit = el.nextElementSibling;
    if (d.status !== 'ok' || !d.data || !d.data[0]) {
      el.textContent = '';
      el.classList.toggle('dash-skeleton', d.status === 'loading');
      return;
    }
    el.classList.remove('dash-skeleton');
    const v = d.data[0][el.dataset.field];
    el.textContent = v == null ? '' : String(v);
    if (unit && unit.classList.contains('ppt-kpi-u')) unit.hidden = v == null;
  });

  draw('grid', (el) => {
    const group = el.dataset.group;
    const s = status('todayx', 'blocks');
    const errP = document.getElementById('home-err');
    const panel = el.closest('.ppt-hpanel');
    if (s !== 'ok') {
      el.replaceChildren();
      el.classList.toggle('dash-skeleton', s === 'loading');
      if (errP && group === 'rugby') errP.hidden = s !== 'error';
      return;
    }
    el.classList.remove('dash-skeleton');
    if (errP && group === 'rugby') errP.hidden = true;
    const blocks = dash.data('blocks').data;
    const typeOf = (name) => (blocks.find((x) => x.Client === name) || {}).Type;
    const active = group === 'rugby' || group === 'fat';
    const rows = dash.data('todayx').data.filter((r) => {
      const me = ME.includes(r.Client);
      if (group === 'me') return me;
      if (me) return false;
      if (group === 'rugby') return r.Phase === 'Running' && typeOf(r.Client) === 'Rugby';
      if (group === 'fat') return r.Phase === 'Running' && typeOf(r.Client) !== 'Rugby';
      if (group === 'next') return r.Phase === 'Starting' || r.Status === 'Draft';
      if (group === 'finished') return r.Status === 'Finished';
      if (group === 'paused') return r.Status === 'Paused';
      return false;
    }).sort((a, b) => (active ? rank(a) - rank(b) : 0) || String(a.Client).localeCompare(String(b.Client)));
    if (panel) panel.style.display = rows.length ? '' : 'none';
    el.replaceChildren(...rows.map((r) => {
      const b = blocks.find((x) => x.Client === r.Client) || {};
      const where = 'Client=' + enc(r.Client);
      const btn = mk('button', 'ppt-av');
      btn.type = 'button';
      btn.setAttribute('aria-label', r.Client + ', ' + (r['Next action'] || r.Status || ''));
      btn.appendChild(face(r.Client, stateOf(r), b.Type, false));
      btn.appendChild(val('span', 'ppt-av-name', r.Client, 'todayx', where, 'Client'));
      const sub = mk('span', 'ppt-av-sub');
      if (group === 'next') { if (r.Status === 'Draft') sub.append('Not live yet'); else { sub.append('Starts '); sub.appendChild(val('span', '', String(b.Starts).replace(/^\w+ /, ''), 'blocks', where, 'Starts')); } }
      else if (r.Week) { sub.append('Week '); sub.appendChild(val('span', '', r.Week, 'todayx', where, 'Week')); }
      btn.appendChild(sub);
      const pl = group !== 'next' && dash.data('place').status === 'ok' ? dash.data('place').data.find((x) => x.Client === r.Client) : null;
      if (pl && pl.Day != null) {
        const dy = mk('span', 'ppt-av-sub');
        dy.append('Day ', val('span', '', pl.Day, 'place', where, 'Day'), ' of ', val('span', '', pl.DayOf, 'place', where, 'DayOf'));
        btn.appendChild(dy);
      }
      if (r.Focus === 'Workouts' && r.Phase === 'Running') {
        const wk = mk('span', 'ppt-av-sub ppt-av-wk');
        wk.appendChild(val('span', '', r['This week'], 'todayx', where, 'This week'));
        wk.append(' workouts');
        btn.appendChild(wk);
      }
      btn.addEventListener('click', () => P.open(r.Client));
      return btn;
    }));
  });

  draw('gcount', (el) => {
    const d = dash.data('homegroups');
    const row = d.status === 'ok' ? (d.data || []).find((r) => r.Group === el.dataset.group) : null;
    if (!row) { el.replaceChildren(); return; }
    el.replaceChildren(val('span', '', row.Clients, 'homegroups', 'Group=' + enc(row.Group), 'Clients'));
  });

  /* Actions */
  draw('actions', (el) => {
    if (P.actFilter === 'risk') {
      const rs = status('risk', 'blocks');
      if (rs !== 'ok') return notReady(el, rs);
      const list = dash.data('risk').data.filter((r) => r.Level !== 'OK').sort((a, b) => b.Signs - a.Signs || a.Client.localeCompare(b.Client));
      msg(el, list.length ? 'none' : 'empty');
      el.replaceChildren(...list.map((r) => {
        const w = 'Client=' + enc(r.Client);
        const wrap = mk('div', 'ppt-row-wrap');
        const row = mk('button', 'ppt-row');
        row.type = 'button';
        row.appendChild(face(r.Client, r.Level === 'At risk' ? 'call' : 'ask', r.Type, false));
        const main = mk('div', 'ppt-row-main');
        main.appendChild(val('span', 'ppt-row-name', r.Client, 'risk', w, 'Client'));
        const sub = mk('span', 'ppt-row-sub');
        sub.appendChild(val('span', 'ppt-pill ' + (r.Level === 'At risk' ? 'p-call' : 'p-ask'), r.Level, 'risk', w, 'Level'));
        sub.append('  ');
        sub.appendChild(val('span', '', r.Reasons, 'risk', w, 'Reasons'));
        main.appendChild(sub);
        row.appendChild(main);
        row.addEventListener('click', () => P.open(r.Client));
        wrap.append(row, waLink(r.Client, riskText(r.Client), 'Send message', 'Send ' + r.Client + ' a WhatsApp check in message'));
        return wrap;
      }));
      return;
    }
    const s = status('todayx', 'blocks');
    if (s !== 'ok') return notReady(el, s);
    el.classList.remove('dash-skeleton');
    const blocks = dash.data('blocks').data;
    const rows = dash.data('todayx').data
      .filter((r) => r.Phase === 'Running' && !ME.includes(r.Client) && r['Next action'] && r['Next action'] !== 'On track')
      .filter((r) => (P.actFilter === 'call' ? /call/i.test(r['Next action']) : P.actFilter === 'message' ? !/call/i.test(r['Next action']) : true))
      .sort((a, b) => rank(a) - rank(b) || (b['Blank run'] || 0) - (a['Blank run'] || 0));
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((r) => {
      const where = 'Client=' + enc(r.Client);
      const b = blocks.find((x) => x.Client === r.Client) || {};
      const st = stateOf(r);
      const row = mk('button', 'ppt-row');
      row.type = 'button';
      row.appendChild(face(r.Client, st, b.Type, false));
      const main = mk('div', 'ppt-row-main');
      main.appendChild(val('span', 'ppt-row-name', r.Client, 'todayx', where, 'Client'));
      const sub = mk('span', 'ppt-row-sub');
      sub.appendChild(val('span', 'ppt-pill ' + (st === 'call' ? 'p-call' : 'p-ask'), r['Next action'], 'todayx', where, 'Next action'));
      sub.append('  ');
      const rugby = r.Focus === 'Workouts';
      if (rugby) {
        sub.append(r.LastSession ? 'Last workout ' : 'No workout logged yet');
        if (r.LastSession) sub.appendChild(val('span', '', r.LastSession, 'todayx', where, 'LastSession'));
      } else {
        sub.appendChild(val('span', '', r['Blank run'] == null ? 0 : r['Blank run'], 'todayx', where, 'Blank run'));
        sub.append(r['Blank run'] === 1 ? ' day without a log' : ' days without a log');
      }
      main.appendChild(sub);
      row.appendChild(main);
      const side = mk('div', 'ppt-row-side');
      side.appendChild(val('span', '', r['This week'], 'todayx', where, 'This week'));
      side.append(rugby ? ' workouts' : ' days logged');
      side.appendChild(mk('br'));
      side.append('Week ');
      side.appendChild(val('span', '', r.Week, 'todayx', where, 'Week'));
      row.appendChild(side);
      row.addEventListener('click', () => P.open(r.Client));
      if (r.Focus !== 'Workouts') return row;
      const wrap = mk('div', 'ppt-row-wrap');
      const text = r.LastSession
        ? 'Hey ' + r.Client + ', I can\'t see a workout in the app since ' + r.LastSession + '. If you trained, log it so I can track your progress. If not, get today\'s session done and log it.'
        : 'Hey ' + r.Client + ', I can\'t see any workouts in the app yet. Get today\'s session done and log it in the app so I can track your progress.';
      const wa = waLink(r.Client, text, 'Send reminder', 'Send ' + r.Client + ' a WhatsApp reminder to log his workout');
      wrap.append(row, wa);
      return wrap;
    }));
  });


  /* At risk, renewals and money */
  draw('riskn', (el) => {
    const d = dash.data('riskcount');
    if (d.status !== 'ok' || !d.data || !d.data[0]) { el.textContent = ''; el.classList.toggle('dash-skeleton', d.status === 'loading'); return; }
    el.classList.remove('dash-skeleton');
    el.textContent = String(d.data[0].atRisk);
  });
  draw('moneyn', (el) => {
    const d = dash.data('moneysum');
    if (d.status !== 'ok' || !d.data || !d.data[0]) { el.textContent = ''; el.classList.toggle('dash-skeleton', d.status === 'loading'); return; }
    el.classList.remove('dash-skeleton');
    const v = d.data[0][el.dataset.field];
    el.textContent = v == null ? 'none yet' : String(v);
    const unit = el.nextElementSibling;
    if (unit && unit.classList.contains('ppt-kpi-u')) unit.hidden = v == null;
  });
  draw('crisk', (el) => {
    const d = dash.data('risk');
    const r = P.sel && d.status === 'ok' ? d.data.find((x) => x.Client === P.sel) : null;
    if (!r || r.Level === 'OK') { el.className = 'ppt-riskline ppt-gone'; el.replaceChildren(); return; }
    const w = 'Client=' + enc(r.Client);
    el.className = 'ppt-riskline ' + (r.Level === 'At risk' ? 'is-risk' : 'is-watch');
    el.replaceChildren(val('b', '', r.Level, 'risk', w, 'Level'), ': ', val('span', '', r.Reasons, 'risk', w, 'Reasons'));
  });
  const riskText = (name) => 'Hey ' + name + ', checking in on how this week is going. I can see things have been harder to keep up with. What\'s getting in the way? Tell me and we\'ll change the plan so it fits your days.';
  const phoneOf = (name) => {
    const c = (dash.data('clients').data || []).find((x) => x.Client === name) || {};
    const d = String(c.Phone || '').replace(/\D/g, '').replace(/^00/, '');
    return d.length >= 8 && d.length <= 15 ? d : '';
  };
  // With a number on the Clients tab the chat opens straight away, without one WhatsApp asks who to send it to.
  const waLink = (name, text, label, aria, done) => {
    const a = mk('a', 'ppt-remind', label || 'Send message');
    a.href = 'https://wa.me/' + phoneOf(name) + '?text=' + encodeURIComponent(text);
    a.target = '_blank';
    a.rel = 'noopener';
    a.setAttribute('aria-label', aria);
    if (done) a.addEventListener('click', done);
    return a;
  };
  P.payState = {};
  const STAGES = ['Not asked', 'Offered', 'Renewed', 'Lost', 'Free proof'];
  P.setStage = async (name, row, value) => {
    P.payState[name] = {state: 'saving', value};
    dash.draw('paying');
    try {
      await sheetCall('update_values', {range: 'Clients!AF' + row, values: [[value]]});
      P.payState[name] = {state: 'saved', value};
      try { await dash.refresh('clients'); } catch (e) { /* the list catches up on the next load */ }
    } catch (e) {
      P.payState[name] = {state: 'failed', value, text: failText(e)};
      noteProblem('renewal stage refused', e);
    }
    dash.draw('paying');
  };
  draw('paying', (el) => {
    const s = status('money');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('money').data.filter((m) => m.Price > 0)
      .sort((a, b) => (a.Status === 'Active' ? 0 : 1) - (b.Status === 'Active' ? 0 : 1) || (a.DaysLeft == null ? 999 : a.DaysLeft) - (b.DaysLeft == null ? 999 : b.DaysLeft));
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((m) => {
      const w = 'Client=' + enc(m.Client);
      const wrap = mk('div', 'ppt-row-wrap');
      const row = mk('button', 'ppt-row');
      row.type = 'button';
      const st = m.Risk === 'At risk' ? 'call' : m.Risk === 'Watch' ? 'ask' : m.Status === 'Active' ? 'ok' : m.Status === 'Paused' ? 'paused' : 'done';
      const b = (dash.data('blocks').data || []).find((x) => x.Client === m.Client) || {};
      row.appendChild(face(m.Client, st, b.Type, false));
      const main = mk('div', 'ppt-row-main');
      main.appendChild(val('span', 'ppt-row-name', m.Client, 'money', w, 'Client'));
      const sub = mk('span', 'ppt-row-sub');
      sub.appendChild(val('span', '', m.Price, 'money', w, 'Price'));
      sub.append(' BD a block');
      if (m.Ends) {
        sub.append(m.DaysLeft != null && m.DaysLeft < 0 ? ', ended ' : ', ends ');
        sub.appendChild(val('span', '', m.Ends, 'money', w, 'Ends'));
        if (m.DaysLeft != null && m.DaysLeft >= 0) { sub.append(' ('); sub.appendChild(val('span', '', m.DaysLeft, 'money', w, 'DaysLeft')); sub.append(m.DaysLeft === 1 ? ' day)' : ' days)'); }
      }
      if (m.Risk && m.Risk !== 'OK') { sub.append('  '); sub.appendChild(val('span', 'ppt-pill ' + (m.Risk === 'At risk' ? 'p-call' : 'p-ask'), m.Risk, 'money', w, 'Risk')); }
      main.appendChild(sub);
      row.appendChild(main);
      row.addEventListener('click', () => P.open(m.Client));
      const side = mk('div', 'ppt-stage');
      const ps = P.payState[m.Client];
      const sel = mk('select', 'dash-select');
      sel.setAttribute('aria-label', 'Renewal stage for ' + m.Client);
      STAGES.forEach((o) => { const op = mk('option', '', o); op.value = o; sel.appendChild(op); });
      sel.value = ps && ps.state === 'saving' ? ps.value : m.Renewal;
      sel.disabled = !!(ps && ps.state === 'saving') || !m.Row;
      sel.addEventListener('change', () => P.setStage(m.Client, m.Row, sel.value));
      side.appendChild(sel);
      if (ps && ps.state !== 'saved') side.appendChild(mk('span', 'ppt-stage-msg' + (ps.state === 'failed' ? ' is-bad' : ''), ps.state === 'saving' ? 'Saving' : ps.text));
      wrap.append(row, side);
      return wrap;
    }));
  });


  /* Edit block: start date, weeks, app program start, price and renewal, saved to the Clients tab */
  P.blockDraft = {};
  P.blockState = {};
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const toIso = (s) => {
    const m = String(s || '').match(/(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})/);
    if (!m || MONTHS.indexOf(m[2]) < 0) return '';
    return m[3] + '-' + String(MONTHS.indexOf(m[2]) + 1).padStart(2, '0') + '-' + String(+m[1]).padStart(2, '0');
  };
  const serial = (iso) => { const p = iso.split('-').map(Number); return (Date.UTC(p[0], p[1] - 1, p[2]) - Date.UTC(1899, 11, 30)) / 864e5; };
  const endText = (iso, weeks) => {
    if (!iso || !weeks) return '';
    const p = iso.split('-').map(Number);
    const d = new Date(Date.UTC(p[0], p[1] - 1, p[2]) + (weeks * 7 - 1) * 864e5);
    return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
  };
  const blockValues = (c, b) => {
    const d = P.blockDraft[c.Client] || {};
    return {
      start: d.start != null ? d.start : toIso(c['Start date']),
      weeks: d.weeks != null ? d.weeks : (c.Weeks == null ? '' : String(c.Weeks)),
      program: d.program != null ? d.program : toIso(c['Block start']),
      price: d.price != null ? d.price : (c.Price == null ? '0' : String(c.Price)),
      renewal: d.renewal != null ? d.renewal : (c.Renewal || (c.Price > 0 ? 'Not asked' : 'Free proof')),
      rugby: b.Type === 'Rugby',
    };
  };
  P.saveBlock = async (name) => {
    const c = (dash.data('clients').data || []).find((x) => x.Client === name);
    const b = (dash.data('blocks').data || []).find((x) => x.Client === name) || {};
    if (!c || !c.Row) return;
    const v = blockValues(c, b);
    const weeks = parseInt(v.weeks, 10);
    const price = parseFloat(v.price);
    if (!v.start || !weeks || weeks < 1 || isNaN(price) || price < 0) { P.blockState[name] = {state: 'failed', text: 'Fill in a start date, a block length of at least 1 week and a price (0 if free).'}; dash.draw('blockedit'); return; }
    P.blockState[name] = {state: 'saving'};
    dash.draw('blockedit');
    try {
      const r = c.Row;
      await sheetCall('update_values', {range: 'Clients!D' + r + ':E' + r, values: [[serial(v.start) + 0.5, weeks]]});
      if (v.rugby && v.program) await sheetCall('update_values', {range: 'Clients!AA' + r, values: [[serial(v.program)]]});
      await sheetCall('update_values', {range: 'Clients!AE' + r + ':AF' + r, values: [[price, v.renewal]]});
      delete P.blockDraft[name];
      P.blockState[name] = {state: 'saved'};
      try { await dash.refresh('clients'); } catch (e) { /* the page catches up on the next load */ }
    } catch (e) {
      P.blockState[name] = {state: 'failed', text: failText(e)};
      noteProblem('block edit refused', e);
    }
    dash.draw('blockedit');
  };
  const field = (label, input) => { const l = mk('label', 'ppt-bfield'); l.append(mk('span', 'ppt-bfield-l', label), input); return l; };
  const blockRow = (c, b, compact) => {
    const v = blockValues(c, b);
    const name = c.Client;
    const st = P.blockState[name];
    const box = mk('div', compact ? 'ppt-brow' : 'ppt-bedit');
    const draft = (k, val) => { P.blockDraft[name] = Object.assign({}, P.blockDraft[name] || {}, {[k]: val}); if (P.blockState[name] && P.blockState[name].state !== 'saving') delete P.blockState[name]; dash.draw('blockedit'); };
    if (compact) {
      const who = mk('button', 'ppt-brow-who');
      who.type = 'button';
      who.appendChild(face(name, b.Status === 'Active' ? 'ok' : b.Status === 'Paused' ? 'paused' : 'done', b.Type, false));
      const nm = mk('span', 'ppt-brow-name');
      nm.appendChild(val('span', 'ppt-row-name', name, 'clients', 'Client=' + enc(name), 'Client'));
      nm.appendChild(val('span', 'ppt-row-sub', b.Status, 'blocks', 'Client=' + enc(name), 'Status'));
      who.appendChild(nm);
      who.addEventListener('click', () => P.open(name));
      box.appendChild(who);
    }
    const start = mk('input');
    start.type = 'date'; start.value = v.start; start.setAttribute('aria-label', 'Start date for ' + name);
    start.addEventListener('change', () => draft('start', start.value));
    const weeks = mk('input');
    weeks.type = 'number'; weeks.min = '1'; weeks.max = '52'; weeks.value = v.weeks; weeks.setAttribute('aria-label', 'Weeks in the block for ' + name);
    weeks.addEventListener('change', () => draft('weeks', weeks.value));
    const price = mk('input');
    price.type = 'number'; price.min = '0'; price.step = '1'; price.value = v.price; price.setAttribute('aria-label', 'Price per block in BD for ' + name);
    price.addEventListener('change', () => draft('price', price.value));
    const ren = mk('select', 'dash-select');
    STAGES.forEach((o) => { const op = mk('option', '', o); op.value = o; ren.appendChild(op); });
    ren.value = v.renewal; ren.setAttribute('aria-label', 'Renewal stage for ' + name);
    ren.addEventListener('change', () => draft('renewal', ren.value));
    const fields = mk('div', 'ppt-bfields');
    fields.append(field('Start date', start), field('Weeks', weeks));
    if (v.rugby) {
      const prog = mk('input');
      prog.type = 'date'; prog.value = v.program; prog.setAttribute('aria-label', 'Program start in the app for ' + name);
      prog.addEventListener('change', () => draft('program', prog.value));
      fields.appendChild(field('Program start in the app', prog));
    }
    fields.append(field('Price, BD', price), field('Renewal', ren));
    const endsNow = endText(v.start, parseInt(v.weeks, 10));
    const ends = mk('span', 'ppt-bends', endsNow ? 'Ends ' + endsNow : 'Set a start date and weeks');
    const save = mk('button', 'ppt-btn ppt-btn-red', st && st.state === 'saving' ? 'Saving' : 'Save');
    save.type = 'button';
    save.disabled = !!(st && st.state === 'saving') || !c.Row;
    save.addEventListener('click', () => P.saveBlock(name));
    const bar = mk('div', 'ppt-bbar');
    bar.append(ends, save);
    if (P.blockDraft[name]) bar.appendChild(mk('span', 'ppt-bnote', 'Not saved yet'));
    if (st && st.state === 'saved') bar.appendChild(mk('span', 'ppt-bnote is-ok', 'Saved to the Clients tab'));
    if (st && st.state === 'failed') bar.appendChild(mk('span', 'ppt-bnote is-bad', st.text));
    box.append(fields, bar);
    return box;
  };
  draw('blockedit', (el) => {
    const s = status('clients', 'blocks');
    if (s !== 'ok') return notReady(el, s);
    const clients = dash.data('clients').data;
    const blocks = dash.data('blocks').data;
    if (el.dataset.where === 'one') {
      const c = clients.find((x) => x.Client === P.sel);
      const b = blocks.find((x) => x.Client === P.sel) || {};
      el.replaceChildren(...(c ? [blockRow(c, b, false)] : []));
      return;
    }
    const order = {Active: 0, Paused: 1, Finished: 2};
    const rows = blocks.filter((b) => b.Me !== 'Yes').sort((a, b) => (order[a.Status] ?? 3) - (order[b.Status] ?? 3) || a.Client.localeCompare(b.Client));
    msg(el, 'none');
    el.replaceChildren(...rows.map((b) => { const c = clients.find((x) => x.Client === b.Client); return c ? blockRow(c, b, true) : null; }).filter(Boolean));
  });

  /* Lists behind the headline numbers */
  draw('focus', (el) => {
    const s = status('todayx', 'blocks');
    if (s !== 'ok') return notReady(el, s);
    el.classList.remove('dash-skeleton');
    const blocks = dash.data('blocks').data;
    const pct = (r) => { const n = parseFloat(String(r.Adherence || '').replace(/[^0-9.]/g, '')); return isNaN(n) ? null : n; };
    const logged = (r) => r.Today && r.Today !== 'Not yet';
    let rows = dash.data('todayx').data.filter((r) => r.Phase === 'Running' && !ME.includes(r.Client));
    if (P.focus === 'ontrack') rows = rows.filter((r) => r['Next action'] === 'On track').sort((a, b) => a.Client.localeCompare(b.Client));
    else if (P.focus === 'logged') rows = rows.sort((a, b) => (logged(a) ? 1 : 0) - (logged(b) ? 1 : 0) || a.Client.localeCompare(b.Client));
    else rows = rows.sort((a, b) => (pct(a) == null ? 1 : 0) - (pct(b) == null ? 1 : 0) || (pct(a) || 0) - (pct(b) || 0) || a.Client.localeCompare(b.Client));
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((r) => {
      const where = 'Client=' + enc(r.Client);
      const b = blocks.find((x) => x.Client === r.Client) || {};
      const row = mk('button', 'ppt-row');
      row.type = 'button';
      row.appendChild(face(r.Client, stateOf(r), b.Type, false));
      const main = mk('div', 'ppt-row-main');
      main.appendChild(val('span', 'ppt-row-name', r.Client, 'todayx', where, 'Client'));
      const sub = mk('span', 'ppt-row-sub');
      const side = mk('div', 'ppt-row-side');
      if (P.focus === 'logged') {
        sub.appendChild(val('span', 'ppt-pill ' + (logged(r) ? 'p-ready' : 'p-todo'), r.Today || 'Not yet', 'todayx', where, 'Today'));
        side.appendChild(val('b', '', r['Blank run'] == null ? 0 : r['Blank run'], 'todayx', where, 'Blank run'));
        side.append(r['Blank run'] === 1 ? ' day without a log' : ' days without a log');
      } else if (P.focus === 'adherence') {
        sub.appendChild(val('span', '', r['This week'], 'todayx', where, 'This week'));
        sub.append(' days logged, week ');
        sub.appendChild(val('span', '', r.Week, 'todayx', where, 'Week'));
        if (pct(r) == null) side.append('No plan days yet');
        else {
          const big = val('span', 'ppt-big ' + (pct(r) < 70 ? 'ppt-bad' : 'ppt-good'), r.Adherence, 'todayx', where, 'Adherence');
          side.appendChild(big);
        }
      } else {
        sub.append('Week ');
        sub.appendChild(val('span', '', r.Week, 'todayx', where, 'Week'));
        side.appendChild(val('span', '', r['This week'], 'todayx', where, 'This week'));
        side.append(' days logged');
        if (pct(r) != null) {
          side.appendChild(mk('br'));
          side.appendChild(val('span', '', r.Adherence, 'todayx', where, 'Adherence'));
          side.append(' plan days');
        }
      }
      main.appendChild(sub);
      row.appendChild(main);
      row.appendChild(side);
      row.addEventListener('click', () => P.open(r.Client));
      return row;
    }));
  });

  /* Check in board */
  draw('due', (el) => {
    const d = dash.data('board');
    if (d.status !== 'ok') { el.textContent = ''; el.classList.toggle('dash-skeleton', d.status === 'loading'); return; }
    el.classList.remove('dash-skeleton');
    const r = (d.data || []).find((x) => x.CheckinDay === el.dataset.day);
    el.setAttribute('data-where', 'CheckinDay=' + el.dataset.day);
    el.textContent = r ? r.NextDue : '';
  });
  draw('board', (el) => {
    const s = status('board');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('board').data.filter((r) => r.CheckinDay === el.dataset.day)
      .sort((a, b) => (a.ThisWeek === 'To draft' ? 0 : 1) - (b.ThisWeek === 'To draft' ? 0 : 1) || a.Client.localeCompare(b.Client));
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((r) => {
      const tr = mk('tr');
      tr.appendChild(mk('td', '', r.Client));
      const t2 = mk('td');
      t2.appendChild(mk('span', 'ppt-pill ' + (r.ThisWeek === 'Drafted and ready' ? 'p-ready' : 'p-todo'), r.ThisWeek));
      tr.appendChild(t2);
      const d = isoDay(r.LastNote);
      tr.appendChild(mk('td', '', d ? fmtDay(d) + ', ' + r.LastReady.toLowerCase() : r.LastReady));
      openRow(tr, r.Client);
      return tr;
    }));
  });

  /* Renewals */
  draw('renew', (el) => {
    const s = status('blocks');
    if (s !== 'ok') return notReady(el, s);
    const kind = el.dataset.kind;
    const rows = dash.data('blocks').data.filter((b) => {
      if (b.Me === 'Yes') return false;
      if (kind === 'ending') return b.Status === 'Active' && b.WeeksLeft != null && b.WeeksLeft <= 2;
      if (kind === 'finished') return b.Status === 'Finished';
      if (kind === 'paused') return b.Status === 'Paused';
      return false;
    }).sort((a, b) => (a.WeeksLeft || 0) - (b.WeeksLeft || 0) || a.Client.localeCompare(b.Client));
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((b) => {
      const where = 'Client=' + enc(b.Client);
      const row = mk('button', 'ppt-row');
      row.type = 'button';
      row.appendChild(face(b.Client, kind === 'ending' ? 'ask' : kind === 'finished' ? 'done' : 'paused', b.Type, false));
      const main = mk('div', 'ppt-row-main');
      main.appendChild(val('span', 'ppt-row-name', b.Client, 'blocks', where, 'Client'));
      const sub = mk('span', 'ppt-row-sub');
      sub.appendChild(val('span', '', b.Type, 'blocks', where, 'Type'));
      if (b.Ends) {
        sub.append(kind === 'ending' ? ', ends ' : kind === 'finished' ? ', ended ' : ', block ran to ');
        sub.appendChild(val('span', '', b.Ends, 'blocks', where, 'Ends'));
      }
      main.appendChild(sub);
      row.appendChild(main);
      if (kind === 'ending') {
        const side = mk('div', 'ppt-row-side');
        side.appendChild(val('b', '', b.WeeksLeft, 'blocks', where, 'WeeksLeft'));
        side.append(b.WeeksLeft === 1 ? ' week left' : ' weeks left');
        row.appendChild(side);
      }
      row.addEventListener('click', () => P.open(b.Client));
      return row;
    }));
  });

  /* Rugby */
  draw('rugby', (el) => {
    const s = status('lifts');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('lifts').data.filter((r) => r.Type === 'Rugby' && r.Me !== 'Yes').sort((a, b) => b.TotalKg - a.TotalKg);
    msg(el, rows.length ? 'none' : 'empty');
    const cell = (v) => mk('td', 'num', v == null ? 'Not yet' : num(v));
    el.replaceChildren(...rows.map((r) => {
      const tr = mk('tr');
      tr.appendChild(mk('td', '', r.Client));
      tr.appendChild(cell(r.Sessions));
      tr.appendChild(cell(r.TotalKg));
      ['Squat', 'Bench', 'Deadlift'].forEach((k) => { tr.appendChild(cell(r['Test' + k])); tr.appendChild(cell(r['Best' + k])); });
      openRow(tr, r.Client);
      return tr;
    }));
  });
  draw('rugbywait', (el) => {
    const s = status('blocks', 'lifts');
    if (s !== 'ok') return notReady(el, s);
    const have = new Set(dash.data('lifts').data.map((r) => r.Client));
    const rows = dash.data('blocks').data.filter((b) => b.Type === 'Rugby' && b.Status === 'Active' && b.Me !== 'Yes' && !have.has(b.Client));
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((b) => {
      const where = 'Client=' + enc(b.Client);
      const row = mk('button', 'ppt-row');
      row.type = 'button';
      row.appendChild(face(b.Client, 'ask', b.Type, false));
      const main = mk('div', 'ppt-row-main');
      main.appendChild(val('span', 'ppt-row-name', b.Client, 'blocks', where, 'Client'));
      const sub = mk('span', 'ppt-row-sub');
      if (b.WeekNow != null) {
        sub.append('Week ');
        sub.appendChild(val('span', '', b.WeekNow, 'blocks', where, 'WeekNow'));
        sub.append(' of ');
        sub.appendChild(val('span', '', b.WeeksTotal, 'blocks', where, 'WeeksTotal'));
        sub.append(', testing week still to log');
      }
      main.appendChild(sub);
      row.appendChild(main);
      row.addEventListener('click', () => P.open(b.Client));
      return row;
    }));
  });

  /* Results */
  draw('resweight', {
    mount: (el) => ({}),
    update: (el) => {
      const s = status('lost');
      if (s !== 'ok') return notReady(el, s);
      const rows = dash.data('lost').data.filter((r) => r.Phase !== 'Paused')
        .map((r) => ({Client: r.Client, ChangeSize: Math.abs(r.LostKg), ChangeWord: r.LostKg > 0 ? 'down' : r.LostKg < 0 ? 'up' : 'level'}));
      msg(el, rows.length ? 'none' : 'empty');
      if (!rows.length) { el.replaceChildren(); return; }
      const W = Math.max(280, el.clientWidth || 600);
      const bar = 26, gap = 8, left = 90, right = 110;
      const H = rows.length * (bar + gap) + 26;
      const x = d3.scaleLinear().domain([0, Math.max(1, d3.max(rows, (r) => r.ChangeSize))]).nice().range([left, W - right]);
      const svg = d3.create('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('height', H).attr('role', 'img')
        .attr('aria-label', 'Kilos down or up this block for each client');
      svg.append('g').attr('transform', `translate(0,${H - 22})`).call(d3.axisBottom(x).ticks(Math.max(2, Math.floor((W - left - right) / 80))).tickSizeOuter(0));
      const g = svg.append('g').selectAll('g').data(rows).join('g').attr('transform', (d, i) => `translate(0,${i * (bar + gap)})`);
      g.append('text').attr('x', left - 8).attr('y', bar / 2).attr('dy', '0.35em').attr('text-anchor', 'end')
        .style('font-family', 'var(--ppt-cond)').style('font-size', '15px').style('font-weight', 700).style('fill', 'var(--color-fg)').text((d) => d.Client);
      g.append('rect').attr('x', left).attr('height', bar).attr('rx', 5)
        .attr('width', (d) => Math.max(2, x(d.ChangeSize) - left))
        .style('fill', (d) => (d.ChangeWord === 'down' ? GREEN : d.ChangeWord === 'up' ? GREY : SLATE));
      g.append('text').attr('x', (d) => x(d.ChangeSize) + 6).attr('y', bar / 2).attr('dy', '0.35em')
        .style('font-size', '13px').style('fill', 'var(--color-fg)')
        .text((d) => `${d.ChangeSize} kg ${d.ChangeWord}`);
      el.replaceChildren(svg.node());
    },
  });
  /* Benchmarks */
  const GROUP_ORDER = ['Prop', 'Hooker', 'Lock', 'Loose forward', 'Inside back', 'Outside back', ''];
  const BENCH_COLS = ['Body weight', 'Bench press', 'Bench press relative', 'Back squat', 'Back squat relative', '10 m sprint', '40 m sprint', 'Bronco'];
  const statusClass = (s) => ({Meets: 'b-meets', Close: 'b-close', Short: 'b-short', 'Check timing': 'b-check', 'Not tested': 'b-none'}[s] || '');

  const TEST_GROUPS = [['Strength', ['Bench press', 'Bench press relative', 'Back squat', 'Back squat relative']], ['Speed', ['10 m sprint', '40 m sprint']], ['Engine', ['Bronco']]];
  const SHORT_LABEL = {'Bench press': 'Bench', 'Bench press relative': 'Bench for his size', 'Back squat': 'Squat', 'Back squat relative': 'Squat for his size', '10 m sprint': '10 m', '40 m sprint': '40 m', 'Bronco': 'Bronco'};
  const UNIT_SUFFIX = {'kg': ' kg', 'x body weight': ' x BW', 'seconds': ' s', 'min:sec': ''};
  draw('squad', (el) => {
    const d = dash.data('squad');
    if (d.status !== 'ok' || !d.data || !d.data[0]) { el.textContent = ''; el.classList.toggle('dash-skeleton', d.status === 'loading'); return; }
    el.classList.remove('dash-skeleton');
    el.textContent = String(d.data[0][el.dataset.field]);
  });
  /* Results tab: rugby benchmark wall, ranked by tests at the Springbok standard */
  const WALL_TESTS = ['Bench press', 'Bench press relative', 'Back squat', 'Back squat relative', '10 m sprint', '40 m sprint', 'Bronco'];
  const WALL_LABEL = {'Bench press': 'Bench', 'Bench press relative': 'Bench BW', 'Back squat': 'Squat', 'Back squat relative': 'Squat BW', '10 m sprint': '10 m', '40 m sprint': '40 m', 'Bronco': 'Bronco'};
  const wallClass = (s) => ({Meets: 'w-meets', Close: 'w-close', Short: 'w-short', 'Check timing': 'w-check'}[s] || 'w-none');
  draw('wallsum', (el) => {
    const d = dash.data('squad');
    if (d.status !== 'ok' || !d.data || !d.data[0]) { el.replaceChildren(); return; }
    const q = d.data[0];
    const total = q.onTarget + q.close + q.short;
    el.replaceChildren();
    const b = val('b', '', q.onTarget, 'squad', null, 'onTarget');
    b.setAttribute('data-row', '0');
    el.append(b, ' of ' + total + ' tested results across the squad are at the standard, ');
    const c = val('b', '', q.toTest, 'squad', null, 'toTest');
    c.setAttribute('data-row', '0');
    el.append(c, ' tests still to do.');
  });
  draw('benchwall', (el) => {
    const s = status('benchscore', 'bench');
    if (s !== 'ok') return notReady(el, s);
    const bench = dash.data('bench').data;
    const score = dash.data('benchscore').data;
    const rows = score.map((p) => {
      const any = bench.find((r) => r.Client === p.Client) || {};
      return Object.assign({}, p, {Position: any.Position || '', Me: any.Me === 'Yes'});
    }).sort((a, b) => (a.Me ? 1 : 0) - (b.Me ? 1 : 0) || b.OnTarget - a.OnTarget || b.Close - a.Close || a.Short - b.Short || (b.Scored ? 1 : 0) - (a.Scored ? 1 : 0) || a.Client.localeCompare(b.Client));
    msg(el, rows.length ? 'none' : 'empty');
    let rank = 0;
    el.replaceChildren(...rows.map((p) => {
      const pw = 'Client=' + enc(p.Client);
      const tile = mk('button', 'ppt-wtile' + (p.Me ? ' is-coach' : ''));
      tile.type = 'button';
      tile.addEventListener('click', () => { P.open(p.Client); P.setTab('tr'); });
      const top = mk('div', 'ppt-wtile-top');
      if (!p.Me && p.Scored) rank += 1;
      const badge = mk('span', 'ppt-wrank' + (!p.Me && p.Scored && rank <= 3 ? ' r' + rank : ''), p.Me ? 'Coach' : p.Scored ? '#' + rank : '?');
      top.appendChild(badge);
      const who = mk('div', 'ppt-wwho');
      who.appendChild(val('span', 'ppt-wname', p.Client, 'benchscore', pw, 'Client'));
      who.appendChild(mk('span', 'ppt-wpos', p.Position || 'Position not set'));
      top.appendChild(who);
      tile.appendChild(top);
      const sc = mk('div', 'ppt-wscore');
      if (p.Scored) {
        const big = mk('span', 'ppt-wbig');
        big.appendChild(val('span', '', p.OnTarget, 'benchscore', pw, 'OnTarget'));
        big.appendChild(mk('span', 'ppt-wof', '/'));
        big.appendChild(val('span', 'ppt-wden', p.Scored, 'benchscore', pw, 'Scored'));
        sc.appendChild(big);
        sc.appendChild(mk('span', 'ppt-wcap', 'tested results at the standard'));
      } else {
        sc.appendChild(mk('span', 'ppt-wbig ppt-wbig-none', 'To test'));
        sc.appendChild(mk('span', 'ppt-wcap', 'no scored tests yet'));
      }
      tile.appendChild(sc);
      const strip = mk('div', 'ppt-wstrip');
      const chips = mk('div', 'ppt-wchips');
      WALL_TESTS.forEach((t) => {
        const r = bench.find((x) => x.Client === p.Client && x.Test === t);
        const st = r ? r.Status : 'Not tested';
        strip.appendChild(mk('i', wallClass(st)));
        const chip = mk('span', 'ppt-wchip ' + wallClass(st));
        chip.appendChild(mk('span', 'ppt-wchip-l', WALL_LABEL[t]));
        if (r && st !== 'Not tested') {
          const where = 'Client=' + enc(r.Client) + '&Test=' + enc(r.Test);
          const v = mk('span', 'ppt-wchip-v');
          v.appendChild(val('span', '', r.RetestText || r.Week1Text, 'bench', where, r.RetestText ? 'RetestText' : 'Week1Text'));
          if (r.Unit === 'kg') v.append(' kg'); else if (r.Unit === 'seconds') v.append(' s'); else if (r.Unit === 'x body weight') v.append('x');
          chip.appendChild(v);
          chip.title = WALL_LABEL[t] + ': ' + (r.RetestText || r.Week1Text) + (r.TargetText ? ', target ' + r.TargetText : '') + (st === 'Check timing' ? ', check the timing' : '');
        } else {
          chip.appendChild(mk('span', 'ppt-wchip-v', 'open'));
          chip.title = WALL_LABEL[t] + ': not tested yet';
        }
        chips.appendChild(chip);
      });
      tile.appendChild(strip);
      tile.appendChild(chips);
      return tile;
    }));
  });
  draw('benchcards', (el) => {
    const s = status('bench');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('bench').data;
    const tested = (n) => rows.some((r) => r.Client === n && r.Target != null && r.Better !== 'Reference' && r.Status !== 'Not tested') ? 0 : 1;
    const players = [...new Set(rows.map((r) => r.Client))].map((n) => rows.find((r) => r.Client === n))
      .sort((a, b) => (a.Me === 'Yes' ? 1 : 0) - (b.Me === 'Yes' ? 1 : 0) || tested(a.Client) - tested(b.Client) || GROUP_ORDER.indexOf(a.Group) - GROUP_ORDER.indexOf(b.Group) || a.Client.localeCompare(b.Client));
    msg(el, players.length ? 'none' : 'empty');
    el.replaceChildren(...players.map((p) => {
      const mine = rows.filter((r) => r.Client === p.Client);
      const scored = mine.filter((r) => r.Target != null && r.Better !== 'Reference' && r.Status !== 'Not tested' && r.Status !== 'Check timing');
      const on = scored.filter((r) => r.Status === 'Meets').length;
      const worst = scored.some((r) => r.Status === 'Short') ? 'call' : scored.some((r) => r.Status === 'Close') ? 'ask' : scored.length ? 'ok' : 'paused';
      const card = mk('button', 'ppt-pcard');
      card.type = 'button';
      const head = mk('div', 'ppt-pcard-head');
      const f = face(p.Client, worst, 'Rugby', false);
      head.appendChild(f);
      const who = mk('div', 'ppt-row-main');
      who.appendChild(val('span', 'ppt-row-name', p.Client, 'bench', 'Client=' + enc(p.Client) + '&Test=Body%20weight', 'Client'));
      const pos = mk('span', 'ppt-row-sub');
      pos.appendChild(val('span', '', p.Position, 'bench', 'Client=' + enc(p.Client) + '&Test=Body%20weight', 'Position'));
      const bw = mine.find((r) => r.Test === 'Body weight');
      if (bw && bw.Status !== 'Not tested') {
        const bwWhere = 'Client=' + enc(p.Client) + '&Test=Body%20weight';
        pos.append(', ');
        pos.appendChild(val('span', '', bw.RetestText || bw.Week1Text, 'bench', bwWhere, bw.RetestText ? 'RetestText' : 'Week1Text'));
        pos.append(' kg');
      }
      if (p.Me === 'Yes') pos.append(', you');
      who.appendChild(pos);
      head.appendChild(who);
      head.appendChild(mk('span', 'ppt-pill ' + (scored.length ? (on === scored.length ? 'p-ready' : 'p-done') : 'p-paused'), scored.length ? on + ' of ' + scored.length + ' on target' : 'Not tested yet'));
      card.appendChild(head);
      const todo = [];
      TEST_GROUPS.forEach(([gname, tests]) => {
        const have = tests.map((t) => mine.find((r) => r.Test === t)).filter((r) => r && r.Status !== 'Not tested');
        tests.forEach((t) => { const r = mine.find((x) => x.Test === t); if (!r || r.Status === 'Not tested') todo.push(SHORT_LABEL[t]); });
        if (!have.length) return;
        card.appendChild(mk('div', 'ppt-tgroup', gname));
        have.forEach((r) => {
          const where = 'Client=' + enc(r.Client) + '&Test=' + enc(r.Test);
          const row = mk('div', 'ppt-trow ' + statusClass(r.Status));
          const left = mk('div', 'ppt-trow-l');
          left.appendChild(mk('span', 'ppt-trow-name', SHORT_LABEL[r.Test] || r.Test));
          let note = r.Status === 'Meets' ? 'On target' : r.Status === 'Check timing' ? 'Check the timing' : String(r.GapText).replace(/ short$/, ' to go').replace(/ slower$/, ' to find');
          left.appendChild(mk('span', 'ppt-trow-note', note));
          row.appendChild(left);
          const right = mk('div', 'ppt-trow-r');
          const v = mk('span', 'ppt-trow-v');
          v.appendChild(val('span', '', r.RetestText || r.Week1Text, 'bench', where, r.RetestText ? 'RetestText' : 'Week1Text'));
          v.append(UNIT_SUFFIX[r.Unit] || '');
          right.appendChild(v);
          if (r.TargetText) {
            const t = mk('span', 'ppt-trow-t');
            t.append('target ');
            t.appendChild(val('span', '', r.TargetText, 'bench', where, 'TargetText'));
            right.appendChild(t);
          }
          row.appendChild(right);
          card.appendChild(row);
        });
      });
      if (todo.length) card.appendChild(mk('div', 'ppt-todo', (scored.length ? 'Still to test: ' : 'Testing week not logged yet: ') + todo.join(', ')));
      card.addEventListener('click', () => P.open(p.Client));
      return card;
    }));
  });
  draw('benchtable', (el) => {
    const s = status('bench');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('bench').data;
    const players = [...new Set(rows.map((r) => r.Client))].map((n) => rows.find((r) => r.Client === n))
      .sort((a, b) => (a.Me === 'Yes' ? 1 : 0) - (b.Me === 'Yes' ? 1 : 0) || GROUP_ORDER.indexOf(a.Group) - GROUP_ORDER.indexOf(b.Group) || a.Client.localeCompare(b.Client));
    msg(el, players.length ? 'none' : 'empty');
    el.replaceChildren(...players.map((p) => {
      const tr = mk('tr', p.Me === 'Yes' ? 'is-me' : '');
      const first = mk('td');
      first.appendChild(val('span', 'ppt-row-name', p.Client, 'bench', 'Client=' + enc(p.Client) + '&Test=Body%20weight', 'Client'));
      first.appendChild(val('span', 'ppt-pos', p.Position + (p.Me === 'Yes' ? ', you' : ''), 'bench', 'Client=' + enc(p.Client) + '&Test=Body%20weight', 'Position'));
      tr.appendChild(first);
      BENCH_COLS.forEach((test) => {
        const r = rows.find((x) => x.Client === p.Client && x.Test === test) || {};
        const where = 'Client=' + enc(p.Client) + '&Test=' + enc(test);
        const td = mk('td', 'num ' + statusClass(r.Status));
        const useRetest = r.RetestText !== '' && r.RetestText != null;
        if (r.Status === 'Not tested' || !r.Status) td.appendChild(mk('div', 'bv', 'Not yet'));
        else td.appendChild(val('div', 'bv', useRetest ? r.RetestText : r.Week1Text, 'bench', where, useRetest ? 'RetestText' : 'Week1Text'));
        if (r.TargetText) {
          const t = mk('div', 'bt');
          t.append(r.Better === 'Reference' ? 'avg ' : 'target ');
          t.appendChild(val('span', '', r.TargetText, 'bench', where, 'TargetText'));
          td.appendChild(t);
        }
        if (r.Status === 'Check timing') td.appendChild(mk('div', 'bt', 'check timing'));
        td.title = test + (r.Status ? ': ' + r.Status : '') + (r.GapText ? ', ' + r.GapText : '');
        tr.appendChild(td);
      });
      openRow(tr, p.Client);
      return tr;
    }));
  });
  draw('benchtargets', (el) => {
    const s = status('benchmarks');
    if (s !== 'ok') return notReady(el, s);
    el.replaceChildren(...dash.data('benchmarks').data.map((r) => {
      const tr = mk('tr');
      tr.setAttribute('data-key', enc(r.Test) + ',' + enc(r.Position));
      tr.appendChild(mk('td', 'nw', r.Test));
      tr.appendChild(mk('td', 'nw', r.Position));
      tr.appendChild(mk('td', 'num', r.Target));
      tr.appendChild(mk('td', 'nw', r.Unit));
      tr.appendChild(mk('td', 'nw', r['Better is']));
      tr.appendChild(mk('td', 'wrap', r.Source));
      return tr;
    }));
  });
  draw('cbench', (el) => {
    if (!P.sel) { el.replaceChildren(); return; }
    const s = status('bench');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('bench').data.filter((r) => r.Client === P.sel);
    const card = el.closest('.ppt-card');
    if (card) card.style.display = rows.length ? '' : 'none';
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((r) => {
      const tr = mk('tr');
      tr.setAttribute('data-key', enc(r.Client) + ',' + enc(r.Test));
      tr.appendChild(mk('td', 'nw', r.Test));
      tr.appendChild(mk('td', 'num', r.Week1Text));
      tr.appendChild(mk('td', 'num', r.RetestText));
      tr.appendChild(mk('td', 'num', r.TargetText));
      tr.appendChild(mk('td', 'nw', r.GapText));
      const st = mk('td');
      const cls = {Meets: 'p-ready', Close: 'p-ask', Short: 'p-call'}[r.Status] || 'p-paused';
      st.appendChild(mk('span', 'ppt-pill ' + cls, r.Status));
      tr.appendChild(st);
      return tr;
    }));
  });

  /* Client view: what the client sees, no coach notes */
  const AREA = {'Bench press': 'Upper body strength', 'Bench press relative': 'Upper body strength for your size', 'Back squat': 'Lower body strength', 'Back squat relative': 'Lower body strength for your size', '10 m sprint': 'Acceleration', '40 m sprint': 'Top speed', 'Bronco': 'Engine'};
  const stat = (label, valueEl, unit) => {
    const d = mk('div', 'ppt-stat');
    d.appendChild(mk('span', 'l', label));
    const n = mk('span', 'n');
    n.appendChild(valueEl);
    if (unit) n.appendChild(mk('span', 'ppt-u', unit));
    d.appendChild(n);
    return d;
  };
  draw('rsub', (el) => {
    el.textContent = P.sel ? P.sel + '  |  ' + d3.timeFormat('%-d %b %Y')(new Date()) : '';
  });
  draw('phero', (el) => {
    if (!P.sel) { el.replaceChildren(); return; }
    const s = status('todayx', 'blocks', 'clients');
    if (s !== 'ok') { el.replaceChildren(); el.classList.toggle('dash-skeleton', s === 'loading'); return; }
    el.classList.remove('dash-skeleton');
    const name = P.sel, where = 'Client=' + enc(name);
    const r = dash.data('todayx').data.find((x) => x.Client === name) || {};
    const b = dash.data('blocks').data.find((x) => x.Client === name) || {};
    const c = dash.data('clients').data.find((x) => x.Client === name) || {};
    const meta = mk('div', 'ppt-rmeta');
    const bits = [];
    if (c.Position) bits.push(val('span', '', c.Position, 'clients', where, 'Position'));
    else if (c.Goal) bits.push(val('span', '', c.Goal, 'clients', where, 'Goal'));
    if (r.Week) { const w = mk('span'); w.append('Week '); w.appendChild(val('span', '', r.Week, 'todayx', where, 'Week')); bits.push(w); }
    if (b.Ends) { const e = mk('span'); e.append('Block ends '); e.appendChild(val('span', '', b.Ends, 'blocks', where, 'Ends')); bits.push(e); }
    bits.forEach((bit, i) => { if (i) meta.appendChild(mk('span', 'ppt-rsep', '|')); meta.appendChild(bit); });
    el.replaceChildren(val('div', 'ppt-rbig', name, 'todayx', where, 'Client'), meta);
  });
  draw('pstats', (el) => {
    if (!P.sel) { el.replaceChildren(); return; }
    const s = status('todayx', 'blocks', 'lifts');
    if (s !== 'ok') return notReady(el, s);
    const name = P.sel, where = 'Client=' + enc(name);
    const r = dash.data('todayx').data.find((x) => x.Client === name) || {};
    const b = dash.data('blocks').data.find((x) => x.Client === name) || {};
    const l = dash.data('lifts').data.find((x) => x.Client === name);
    const out = [];
    if (b.StartKg != null) out.push(stat('Start weight', val('span', '', b.StartKg, 'blocks', where, 'StartKg'), ' kg'));
    if (b.LatestKg != null) out.push(stat('Latest weight', val('span', '', b.LatestKg, 'blocks', where, 'LatestKg'), ' kg'));
    const ls = b.LatestKg == null ? lostOf(name) : null;
    if (ls) { out.push(stat('Latest weight', val('span', '', ls.NowKg, 'lost', where, 'NowKg'), ' kg')); out.push(stat('Change so far', mk('span', '', lostWord(ls)))); }
    if (b.ChangeSize != null) {
      const v = mk('span');
      v.appendChild(val('span', '', b.ChangeSize, 'blocks', where, 'ChangeSize'));
      v.append(' kg ');
      v.appendChild(val('span', '', b.ChangeWord, 'blocks', where, 'ChangeWord'));
      out.push(stat('Change so far', v));
    }
    if (r.Adherence) out.push(stat('Plan days this week', val('span', '', r.Adherence, 'todayx', where, 'Adherence')));
    if (r['This week']) out.push(stat('Days logged this week', val('span', '', r['This week'], 'todayx', where, 'This week')));
    if (l) {
      out.push(stat('Sessions done', val('span', '', l.Sessions, 'lifts', where, 'Sessions')));
      out.push(stat('Kilos lifted', val('span', '', d3.format(',')(l.TotalKg), 'lifts', where, 'TotalKg'), ' kg'));
      if (l.BestSquat != null) out.push(stat('Best squat estimate', val('span', '', l.BestSquat, 'lifts', where, 'BestSquat'), ' kg'));
      if (l.BestBench != null) out.push(stat('Best bench estimate', val('span', '', l.BestBench, 'lifts', where, 'BestBench'), ' kg'));
    }
    msg(el, out.length ? 'none' : 'empty');
    el.replaceChildren(...out);
  });
  draw('pweight', {
    mount: () => ({}),
    update: (el) => {
      const wrap = el.closest('.ppt-pchart');
      const s = status('log', 'clients');
      if (s === 'ok' && P.sel) {
        const has = dash.data('log').data.some((r) => isMine(r.Client, P.sel) && kgIn(r, P.sel) != null);
        if (wrap) wrap.style.display = has ? '' : 'none';
        if (!has) { el.replaceChildren(); return; }
      }
      weightChart(el, {labels: true});
    },
  });
  const SRC_TAG = (src) => (/springbok/i.test(src) ? 'Springbok minimum' : /SA Rugby/i.test(src) ? 'SA Rugby national' : /Super Rugby/i.test(src) ? 'Super Rugby average' : /elite|brazier/i.test(src) ? 'Elite pro average' : 'Benchmark');
  draw('pscore', (el) => {
    if (!P.sel) { el.replaceChildren(); return; }
    const d = dash.data('benchscore');
    if (d.status !== 'ok') { el.replaceChildren(); return; }
    const r = (d.data || []).find((x) => x.Client === P.sel);
    if (!r) { el.replaceChildren(); return; }
    const where = 'Client=' + enc(r.Client);
    const big = mk('div', 'ppt-rscore');
    big.appendChild(val('span', '', r.OnTarget, 'benchscore', where, 'OnTarget'));
    big.appendChild(mk('span', 'ppt-rscore-of', ' / '));
    big.appendChild(val('span', '', r.Scored, 'benchscore', where, 'Scored'));
    const lbl = mk('div', 'ppt-rscore-lbl', 'TESTS AT STANDARD');
    const out = [big, lbl];
    if (r.ToTest) {
      const tt = mk('div', 'ppt-rscore-todo');
      tt.appendChild(val('span', '', r.ToTest, 'benchscore', where, 'ToTest'));
      tt.append(r.ToTest === 1 ? ' test still to do' : ' tests still to do');
      out.push(tt);
    }
    el.replaceChildren(...out);
  });
  draw('pbench', (el) => {
    const card = el.closest('.ppt-rsec');
    if (!P.sel) { el.replaceChildren(); return; }
    const s = status('bench');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('bench').data.filter((r) => r.Client === P.sel && r.Target != null && r.Better !== 'Reference');
    if (card) card.style.display = rows.length ? '' : 'none';
    el.replaceChildren(...rows.map((r) => {
      const where = 'Client=' + enc(r.Client) + '&Test=' + enc(r.Test);
      const latest = r.Retest != null ? r.Retest : r.Week1;
      const row = mk('div', 'ppt-rrow ' + statusClass(r.Status));
      const top = mk('div', 'ppt-rrow-top');
      top.appendChild(mk('span', 'ppt-rrow-area', AREA[r.Test] || r.Test));
      const nums = mk('span', 'ppt-rrow-nums');
      if (r.Status === 'Not tested') nums.append('Not tested yet');
      else {
        nums.append('You ');
        nums.appendChild(val('b', '', r.RetestText || r.Week1Text, 'bench', where, r.RetestText ? 'RetestText' : 'Week1Text'));
        nums.append('    Standard ');
        nums.appendChild(val('b', '', r.TargetText, 'bench', where, 'TargetText'));
      }
      top.appendChild(nums);
      row.appendChild(top);
      const bar = mk('div', 'ppt-rbar');
      const fill = mk('div', 'ppt-bar-fill ' + statusClass(r.Status));
      let pctv = 0;
      if (latest != null && r.Status !== 'Check timing') pctv = r.Better === 'Lower' ? r.Target / latest : latest / r.Target;
      fill.style.width = Math.max(3, Math.min(100, Math.round(pctv * 100))) + '%';
      bar.appendChild(fill);
      row.appendChild(bar);
      const foot = mk('div', 'ppt-rrow-foot');
      let badge = r.Status === 'Meets' ? 'At the standard' : r.Status === 'Check timing' ? 'Retest with proper timing' : r.Status === 'Not tested' ? 'Test this to see where you stand' : String(r.GapText).replace(/ short$/, ' to go').replace(/ slower$/, ' to find');
      foot.appendChild(mk('span', 'ppt-rrow-badge', badge));
      foot.appendChild(mk('span', 'ppt-rrow-src', r.Test + ', ' + SRC_TAG(r.Source)));
      row.appendChild(foot);
      return row;
    }));
  });
  draw('pwork', (el) => {
    if (!P.sel) { el.replaceChildren(); return; }
    const s = status('bench', 'weekly');
    if (s !== 'ok') return notReady(el, s);
    const name = P.sel;
    const items = [];
    dash.data('bench').data.filter((r) => r.Client === name && (r.Status === 'Short' || r.Status === 'Close') && r.Target)
      .map((r) => {
        const latest = r.Retest != null ? r.Retest : r.Week1;
        const gapPct = r.Better === 'Lower' ? latest / r.Target - 1 : 1 - latest / r.Target;
        return {r, gapPct};
      })
      .sort((a, b) => b.gapPct - a.gapPct)
      .forEach(({r}) => {
        if (items.some((i) => i.area === (AREA[r.Test] || r.Test).replace(' for your size', ''))) return;
        const where = 'Client=' + enc(r.Client) + '&Test=' + enc(r.Test);
        const area = (AREA[r.Test] || r.Test).replace(' for your size', '');
        const line = mk('span', 'ppt-row-sub');
        line.append(r.Test + ': ');
        line.appendChild(val('b', '', r.RetestText || r.Week1Text, 'bench', where, r.RetestText ? 'RetestText' : 'Week1Text'));
        line.append(' now, target ');
        line.appendChild(val('b', '', r.TargetText, 'bench', where, 'TargetText'));
        items.push({area, line});
      });
    const weeks = dash.data('weekly').data.filter((w) => w.Client === name && w.Adherence != null).sort((a, b) => b.Week - a.Week);
    const w = weeks[0];
    if (w) {
      const where = 'Client=' + enc(w.Client) + '&Week=' + w.Week;
      if (w.Adherence < 70) {
        const line = mk('span', 'ppt-row-sub');
        line.append('Last full week (week ');
        line.appendChild(val('span', '', w.Week, 'weekly', where, 'Week'));
        line.append('): ');
        line.appendChild(val('b', '', w.Adherence, 'weekly', where, 'Adherence'));
        line.append(' percent of days on plan. Aim for 70 percent or more.');
        items.push({area: 'Days on plan', line});
      }
      if (w.Habit != null && w['Habit target'] != null && w.Habit < w['Habit target']) {
        const line = mk('span', 'ppt-row-sub');
        line.appendChild(val('b', '', w.Habit, 'weekly', where, 'Habit'));
        line.append(' of ');
        line.appendChild(val('b', '', w['Habit target'], 'weekly', where, 'Habit target'));
        line.append(' sessions last full week.');
        items.push({area: 'Training sessions', line});
      }
      if (w['Days logged'] != null && w['Days in week'] != null && w['Days logged'] < w['Days in week']) {
        const line = mk('span', 'ppt-row-sub');
        line.appendChild(val('b', '', w['Days logged'], 'weekly', where, 'Days logged'));
        line.append(' of ');
        line.appendChild(val('b', '', w['Days in week'], 'weekly', where, 'Days in week'));
        line.append(' days logged last full week. Log every day, even the off ones.');
        items.push({area: 'Daily logging', line});
      }
    }
    const top = items.slice(0, 4);
    msg(el, top.length ? 'none' : 'empty');
    el.replaceChildren(...top.map((it, i) => {
      const row = mk('div', 'ppt-rwork-row');
      row.appendChild(mk('div', 'ppt-work-n', String(i + 1)));
      const main = mk('div', 'ppt-row-main');
      main.appendChild(mk('span', 'ppt-row-name', it.area));
      main.appendChild(it.line);
      row.appendChild(main);
      return row;
    }));
  });
  /* From Josh this week: latest note on the Coach notes tab, editable from the client view */
  const SHEET_ID = '1cJbozSNBWiR_SzwbX8oksFYvJOmfjvj-lJJOkVaadGY';
  P.noteEdits = {};
  try { P.noteEdits = JSON.parse(localStorage.getItem('ppt-note-edits') || '{}') || {}; } catch (e) { P.noteEdits = {}; }
  const keepEdits = () => { try { localStorage.setItem('ppt-note-edits', JSON.stringify(P.noteEdits)); } catch (e) { /* page memory only */ } };
  const sheetNote = (name, readyOnly) => {
    const d = dash.data('notes');
    if (!d || d.status !== 'ok') return null;
    return (d.data || []).filter((r) => r.Client === name && (!readyOnly || String(r.Ready).toUpperCase() === 'TRUE'))
      .sort((a, b) => String(b['Show from']).localeCompare(String(a['Show from'])))[0] || null;
  };
  const noteFor = (name) => {
    const crm = sheetNote(name, true);
    const ed = P.noteEdits[name];
    if (ed && (crm ? String(crm['Note to client']) === ed.base : !ed.base)) return {text: ed.text, local: true};
    if (crm) return {text: crm['Note to client'], where: 'Client=' + enc(crm.Client) + '&Show from=' + enc(crm['Show from'])};
    return null;
  };
  draw('pnote', (el) => {
    if (!P.sel) { el.replaceChildren(); return; }
    if (status('notes') !== 'ok') { el.replaceChildren(); return; }
    const n = noteFor(P.sel);
    msg(el, n ? 'none' : 'empty');
    if (!n) { el.replaceChildren(); return; }
    el.replaceChildren(n.local ? mk('p', 'ppt-text', n.text) : val('p', 'ppt-text', n.text, 'notes', n.where, 'Note to client'));
  });
  const noteSay = (k) => document.querySelectorAll('[data-notemsg]').forEach((m) => { m.hidden = m.dataset.notemsg !== k; });
  const noteEditing = (on) => {
    document.querySelectorAll('.ppt-noteedit').forEach((b) => { b.hidden = !on; });
    document.querySelectorAll('#p-note .ppt-rquote, [data-note-edit]').forEach((b) => { b.hidden = on; });
    document.querySelectorAll('[data-note-save], [data-note-cancel], #p-note .ppt-notearea').forEach((b) => { b.disabled = false; });
  };
  P.editNote = () => {
    if (!P.sel) return;
    const n = noteFor(P.sel);
    document.querySelectorAll('#p-note .ppt-notearea').forEach((ta) => { ta.value = n ? n.text : ''; });
    noteSay('none');
    noteEditing(true);
    const ta = document.querySelector('#p-note .ppt-notearea');
    if (ta) ta.focus();
  };
  P.cancelNote = () => { noteEditing(false); noteSay('none'); };
  const noteProblem = (what, e) => { setTimeout(() => { throw new Error('Note save: ' + what + ' ' + ((e && e.code) || '') + ' ' + ((e && e.message) || '')); }, 0); };
  const FAIL_TEXT = {
    needs_reauth: 'Google Sheets needs reconnecting. Reconnect it in claude.ai Settings, Connectors, then save again.',
    server_not_connected: 'Google Sheets isn\'t connected for you. Add it in claude.ai Settings, Connectors, then save again.',
    selection_required: 'Pick which Google Sheets connection to use when claude.ai asks, then save again.',
    not_in_manifest: 'This dashboard isn\'t allowed to write to Google Sheets for you. Allow Google Sheets for this dashboard when claude.ai asks, then save again.',
    blocked_by_policy: 'Your organisation blocks this dashboard from writing to Google Sheets.',
    approval_required: 'Your organisation needs each Google Sheets write approved, which a dashboard can\'t do yet.',
    server_unavailable: 'Google Sheets didn\'t answer. Check the Coach notes tab before saving again, it may already be there.',
    no_mcp: 'Writing to Google Sheets isn\'t available in this view. Open the dashboard on claude.ai and save again.',
  };
  const failText = (e) => FAIL_TEXT[e && e.code] || ('Google Sheets didn\'t accept it' + (e && e.message ? ': ' + String(e.message).slice(0, 160) : '.'));
  const sheetCall = async (tool, args) => {
    const mcp = await Promise.race([window.claude.use('mcp'), new Promise((r) => setTimeout(() => r(null), 12000))]);
    if (!mcp) { const e = new Error('no mcp'); e.code = 'no_mcp'; throw e; }
    return mcp.callTool('Google Sheets', tool, Object.assign({spreadsheetId: SHEET_ID}, args));
  };
  const todayIso = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
  draw('notefail', (el) => { el.textContent = P.noteFail || ''; });
  draw('addfail', (el) => { el.textContent = P.addFail || ''; });
  P.saveNote = async () => {
    if (!P.sel) return;
    const ta = document.querySelector('#p-note .ppt-notearea');
    const text = ta ? ta.value.trim() : '';
    if (!text) { noteSay('blank'); return; }
    const name = P.sel;
    document.querySelectorAll('[data-note-save], [data-note-cancel], #p-note .ppt-notearea').forEach((b) => { b.disabled = true; });
    noteSay('saving');
    const row = sheetNote(name, false);
    let inSheet = false;
    P.noteFail = '';
    if (row && row.Row) {
      try {
        await sheetCall('update_values', {range: "'Coach notes'!E" + row.Row + ':F' + row.Row, values: [[text, true]]});
        inSheet = true;
      } catch (e) { P.noteFail = failText(e); noteProblem('sheet write refused', e); }
    }
    if (inSheet) {
      delete P.noteEdits[name];
      try { await dash.refresh('notes'); } catch (e) { /* the redraw below still runs */ }
    } else {
      const crm = sheetNote(name, true);
      P.noteEdits[name] = {text, base: crm ? String(crm['Note to client']) : ''};
    }
    keepEdits();
    noteEditing(false);
    noteSay(inSheet ? 'crm' : (row ? 'local' : 'norow'));
    dash.draw('pnote');
    dash.draw('notefail');
  };

  /* Notes tab: add a new note, or edit one, straight into the Coach notes tab */
  P.ntEdit = null;
  const addSay = (k) => document.querySelectorAll('[data-addmsg]').forEach((m) => { m.hidden = m.dataset.addmsg !== k; });
  const addMode = (edit) => {
    document.querySelectorAll('[data-addmode]').forEach((h) => { h.hidden = h.dataset.addmode !== (edit ? 'edit' : 'add'); });
    document.querySelectorAll('[data-note-addcancel]').forEach((b) => { b.hidden = !edit; });
  };
  const addField = (id) => document.getElementById(id);
  P.resetAddNote = () => {
    P.ntEdit = null;
    P.addFail = '';
    if (addField('nt-text')) addField('nt-text').value = '';
    if (addField('nt-date')) addField('nt-date').value = todayIso();
    if (addField('nt-ready')) addField('nt-ready').checked = true;
    addMode(false);
    addSay('none');
    dash.draw('addfail');
  };
  if (addField('nt-date')) addField('nt-date').value = todayIso();
  P.editAddNote = (r) => {
    P.ntEdit = {Row: r.Row, Client: r.Client};
    P.addFail = '';
    addField('nt-text').value = String(r['Note to client'] || '');
    const d = isoDay(r['Show from']);
    addField('nt-date').value = d ? d.toISOString().slice(0, 10) : String(r['Show from'] || '');
    addField('nt-ready').checked = String(r.Ready).toUpperCase() === 'TRUE';
    addMode(true);
    addSay('none');
    dash.draw('addfail');
    const card = document.getElementById('nt-add');
    if (card && card.scrollIntoView) card.scrollIntoView({block: 'start', behavior: 'smooth'});
    addField('nt-text').focus();
  };
  P.saveAddNote = async () => {
    if (!P.sel) return;
    const text = addField('nt-text').value.trim();
    if (!text) { addSay('blank'); return; }
    const name = P.sel;
    const day = addField('nt-date').value || todayIso();
    const ready = !!addField('nt-ready').checked;
    const editing = P.ntEdit && P.ntEdit.Client === name ? P.ntEdit : null;
    const btns = document.querySelectorAll('[data-note-add], [data-note-addcancel], #nt-text, #nt-date, #nt-ready');
    btns.forEach((b) => { b.disabled = true; });
    P.addFail = '';
    dash.draw('addfail');
    addSay('saving');
    try {
      if (editing) {
        await sheetCall('update_values', {range: "'Coach notes'!D" + editing.Row + ':F' + editing.Row, values: [[day, text, ready]]});
      } else {
        const prev = sheetNote(name, false);
        const c = (dash.data('clients').data || []).find((x) => x.Client === name) || {};
        const b = (dash.data('blocks').data || []).find((x) => x.Client === name) || {};
        const group = prev && prev.Group ? prev.Group : (b.Type === 'Rugby' ? 'SA, Sunday' : 'Bahrain, Saturday');
        const code = prev && prev.Code ? prev.Code : (c.Code || '');
        await sheetCall('append_values', {range: "'Coach notes'!A1:F1", values: [[name, code, group, day, text, ready]]});
      }
      if (editing && P.noteEdits[name]) { delete P.noteEdits[name]; keepEdits(); }
      btns.forEach((x) => { x.disabled = false; });
      const was = editing ? 'updated' : 'added';
      P.resetAddNote();
      addSay(was);
      try { await dash.refresh('notes'); } catch (e) { /* the list catches up on the next load */ }
    } catch (e) {
      btns.forEach((x) => { x.disabled = false; });
      addSay('none');
      P.addFail = failText(e);
      dash.draw('addfail');
      noteProblem(editing ? 'note edit refused' : 'new note refused', e);
    }
  };

  /* PDF report of the client view */
  const PDFW = 595, PDFH = 842, M = 40;
  const hex = (h) => { const n = parseInt(h.replace('#', ''), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255].map((v) => v.toFixed(3)).join(' '); };
  const winAnsi = (s) => String(s == null ? '' : s)
    .replace(/[‘’‚′]/g, "'").replace(/[“”„″]/g, '"')
    .replace(/[‐-―−]/g, ' ').replace(/…/g, '...').replace(/[ ]/g, ' ')
    .replace(/[^\x20-\x7E\xA1-\xFF]/g, '');
  const pdfEsc = (s) => winAnsi(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const measureCtx = (() => { try { return document.createElement('canvas').getContext('2d'); } catch (e) { return null; } })();
  const textW = (s, size, bold) => {
    if (!measureCtx) return String(s).length * size * 0.52;
    measureCtx.font = (bold ? 'bold ' : '') + size + 'px Helvetica, Arial, sans-serif';
    return measureCtx.measureText(winAnsi(s)).width;
  };
  const wrap = (s, size, width, bold) => {
    const words = winAnsi(s).split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    words.forEach((w) => {
      const t = line ? line + ' ' + w : w;
      if (textW(t, size, bold) > width && line) { lines.push(line); line = w; } else line = t;
    });
    if (line) lines.push(line);
    return lines;
  };
  const makePdf = () => {
    const pages = [];
    let ops = null;
    const Y = (y) => (PDFH - y).toFixed(2);
    const api = {
      y: 0,
      page() { ops = []; pages.push(ops); api.y = M; return api; },
      rect(x, y, w, h, color) { ops.push(`${hex(color)} rg ${x.toFixed(2)} ${Y(y + h)} ${w.toFixed(2)} ${h.toFixed(2)} re f`); },
      line(x1, y1, x2, y2, color, width, dash) { ops.push(`${hex(color)} RG ${width} w ${dash ? '[4 3] 0 d' : '[] 0 d'} ${x1.toFixed(2)} ${Y(y1)} m ${x2.toFixed(2)} ${Y(y2)} l S`); },
      poly(pts, color, width) {
        if (pts.length < 2) return;
        ops.push(`${hex(color)} RG ${width} w [] 0 d 1 j ${pts[0][0].toFixed(2)} ${Y(pts[0][1])} m ` + pts.slice(1).map((p) => `${p[0].toFixed(2)} ${Y(p[1])} l`).join(' ') + ' S');
      },
      dot(cx, cy, r, color) {
        const k = 0.5523 * r, x = cx, y = PDFH - cy;
        ops.push(`${hex(color)} rg ${(x + r).toFixed(2)} ${y.toFixed(2)} m ${(x + r).toFixed(2)} ${(y + k).toFixed(2)} ${(x + k).toFixed(2)} ${(y + r).toFixed(2)} ${x.toFixed(2)} ${(y + r).toFixed(2)} c ${(x - k).toFixed(2)} ${(y + r).toFixed(2)} ${(x - r).toFixed(2)} ${(y + k).toFixed(2)} ${(x - r).toFixed(2)} ${y.toFixed(2)} c ${(x - r).toFixed(2)} ${(y - k).toFixed(2)} ${(x - k).toFixed(2)} ${(y - r).toFixed(2)} ${x.toFixed(2)} ${(y - r).toFixed(2)} c ${(x + k).toFixed(2)} ${(y - r).toFixed(2)} ${(x + r).toFixed(2)} ${(y - k).toFixed(2)} ${(x + r).toFixed(2)} ${y.toFixed(2)} c f`);
      },
      text(x, y, s, size, bold, color, align) {
        let xx = x;
        if (align === 'right') xx = x - textW(s, size, bold);
        else if (align === 'center') xx = x - textW(s, size, bold) / 2;
        ops.push(`BT /F${bold ? 2 : 1} ${size} Tf ${hex(color || '#14181B')} rg ${xx.toFixed(2)} ${Y(y)} Td (${pdfEsc(s)}) Tj ET`);
      },
      image(x, y, w, h) { ops.push(`q ${w} 0 0 ${h} ${x.toFixed(2)} ${Y(y + h)} cm /Im1 Do Q`); },
      build(jpeg) {
        const chunks = [];
        let len = 0;
        const offs = [];
        const add = (c) => { chunks.push(c); len += typeof c === 'string' ? c.length : c.length; };
        add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
        const nPages = pages.length;
        const imgId = 5;
        const firstPage = jpeg ? 6 : 5;
        const obj = (id, body) => { offs[id] = len; add(`${id} 0 obj\n`); body(); add('\nendobj\n'); };
        const kids = pages.map((_, i) => `${firstPage + i * 2} 0 R`).join(' ');
        obj(1, () => add('<< /Type /Catalog /Pages 2 0 R >>'));
        obj(2, () => add(`<< /Type /Pages /Kids [${kids}] /Count ${nPages} >>`));
        obj(3, () => add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'));
        obj(4, () => add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'));
        if (jpeg) obj(imgId, () => { add(`<< /Type /XObject /Subtype /Image /Width ${jpeg.w} /Height ${jpeg.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.bytes.length} >>\nstream\n`); add(jpeg.bytes); add('\nendstream'); });
        pages.forEach((p, i) => {
          const pid = firstPage + i * 2, cid = pid + 1;
          const res = `<< /Font << /F1 3 0 R /F2 4 0 R >>${jpeg ? ` /XObject << /Im1 ${imgId} 0 R >>` : ''} >>`;
          obj(pid, () => add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PDFW} ${PDFH}] /Resources ${res} /Contents ${cid} 0 R >>`));
          const stream = p.join('\n');
          obj(cid, () => add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`));
        });
        const total = firstPage + nPages * 2;
        const xref = len;
        let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
        for (let i = 1; i < total; i++) x += String(offs[i] || 0).padStart(10, '0') + ' 00000 n \n';
        add(x);
        add(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
        const out = new Uint8Array(len);
        let o = 0;
        chunks.forEach((c) => {
          if (typeof c === 'string') { for (let i = 0; i < c.length; i++) out[o++] = c.charCodeAt(i) & 255; }
          else { out.set(c, o); o += c.length; }
        });
        return out;
      },
    };
    return api;
  };
  const logoJpeg = () => {
    try {
      const img = document.querySelector('.ppt-logo');
      if (!img || !img.complete || !img.naturalWidth) return null;
      const c = document.createElement('canvas');
      c.width = 192; c.height = 192;
      const g = c.getContext('2d');
      g.fillStyle = '#14181B'; g.fillRect(0, 0, 192, 192);
      g.drawImage(img, 0, 0, 192, 192);
      const b64 = c.toDataURL('image/jpeg', 0.92).split(',')[1];
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return {bytes, w: 192, h: 192};
    } catch (e) { return null; }
  };
  const reportData = (name) => {
    const get = (id) => (dash.data(id).status === 'ok' ? dash.data(id).data || [] : []);
    const r = get('todayx').find((x) => x.Client === name) || {};
    const b = get('blocks').find((x) => x.Client === name) || {};
    const c = get('clients').find((x) => x.Client === name) || {};
    const l = get('lifts').find((x) => x.Client === name);
    const stats = [];
    if (b.StartKg != null) stats.push(['Start weight', b.StartKg + ' kg']);
    const ls = b.LatestKg == null ? lostOf(name) : null;
    if (b.LatestKg != null) stats.push(['Latest weight', b.LatestKg + ' kg']);
    else if (ls) stats.push(['Latest weight', ls.NowKg + ' kg']);
    if (b.ChangeSize != null) stats.push(['Change so far', b.ChangeSize + ' kg ' + b.ChangeWord]);
    else if (ls) stats.push(['Change so far', lostWord(ls)]);
    if (r.Adherence) stats.push(['Plan days this week', r.Adherence]);
    if (r['This week']) stats.push(['Days logged this week', r['This week']]);
    if (l) {
      stats.push(['Sessions done', String(l.Sessions)]);
      stats.push(['Kilos lifted', d3.format(',')(l.TotalKg) + ' kg']);
      if (l.BestSquat != null) stats.push(['Best squat estimate', l.BestSquat + ' kg']);
      if (l.BestBench != null) stats.push(['Best bench estimate', l.BestBench + ' kg']);
    }
    const pts = get('log').filter((x) => isMine(x.Client, name) && kgIn(x, name) != null && x['Day key'])
      .map((x) => ({date: dayKeyDate(x['Day key']), kg: kgIn(x, name), now: x.Client === name})).sort((a, z) => a.date - z.date);
    pts.forEach((p) => { const win = pts.filter((q) => q.now === p.now && q.date <= p.date && p.date - q.date < 7 * 864e5); p.avg = d3.mean(win, (q) => q.kg); });
    const bench = get('bench').filter((x) => x.Client === name && x.Target != null && x.Better !== 'Reference').map((x) => {
      const latest = x.Retest != null ? x.Retest : x.Week1;
      let pct = 0;
      if (latest != null && x.Status !== 'Check timing') pct = x.Better === 'Lower' ? x.Target / latest : latest / x.Target;
      let note = x.Status === 'Meets' ? 'On target' : x.Status === 'Check timing' ? 'Retest this one with proper timing' : x.Status === 'Not tested' ? 'Test this to see where you stand' : String(x.GapText).replace(/ short$/, ' to go').replace(/ slower$/, ' to find');
      return {area: AREA[x.Test] || x.Test, test: x.Test, source: SRC_TAG(x.Source), you: x.RetestText || x.Week1Text, target: x.TargetText, status: x.Status, pct: Math.max(0.03, Math.min(1, pct)), note};
    });
    const work = [];
    get('bench').filter((x) => x.Client === name && (x.Status === 'Short' || x.Status === 'Close') && x.Target)
      .map((x) => { const v = x.Retest != null ? x.Retest : x.Week1; return {x, g: x.Better === 'Lower' ? v / x.Target - 1 : 1 - v / x.Target}; })
      .sort((a, z) => z.g - a.g)
      .forEach(({x}) => {
        const area = (AREA[x.Test] || x.Test).replace(' for your size', '');
        if (work.some((w) => w.area === area)) return;
        work.push({area, text: x.Test + ': ' + (x.RetestText || x.Week1Text) + ' now, target ' + x.TargetText + '.'});
      });
    const w = get('weekly').filter((x) => x.Client === name && x.Adherence != null).sort((a, z) => z.Week - a.Week)[0];
    if (w) {
      if (w.Adherence < 70) work.push({area: 'Days on plan', text: 'Last full week (week ' + w.Week + '): ' + w.Adherence + ' percent of days on plan. Aim for 70 percent or more.'});
      if (w.Habit != null && w['Habit target'] != null && w.Habit < w['Habit target']) work.push({area: 'Training sessions', text: w.Habit + ' of ' + w['Habit target'] + ' sessions last full week.'});
      if (w['Days logged'] != null && w['Days in week'] != null && w['Days logged'] < w['Days in week']) work.push({area: 'Daily logging', text: w['Days logged'] + ' of ' + w['Days in week'] + ' days logged last full week. Log every day, even the off ones.'});
    }
    const note = noteFor(name);
    return {
      name, tag: c.Position || c.Goal || '', week: r.Week || '', ends: b.Ends || '',
      stats, pts, target: typeof c['Target weight'] === 'number' ? c['Target weight'] : null,
      bench, work: work.slice(0, 4), note: note ? note.text : '',
    };
  };
  const buildReport = (d, hasLogo) => {
    const pdf = makePdf();
    pdf.hasLogo = hasLogo;
    const W = PDFW - 2 * M;
    const today = d3.timeFormat('%-d %b %Y')(new Date());
    const header = (first) => {
      pdf.page();
      pdf.rect(0, 0, PDFW, first ? 96 : 46, '#14181B');
      if (first) {
        if (pdf.hasLogo) pdf.image(M, 20, 56, 56);
        const tx = pdf.hasLogo ? M + 70 : M;
        pdf.text(tx, 38, 'PETRO PERSONAL TRAINING', 8.5, true, '#F4A68E');
        pdf.text(tx, 64, 'Training report', 22, true, '#FFFFFF');
        pdf.text(tx, 82, d.name + '  |  ' + today, 10, false, '#B9C3CA');
        pdf.y = 124;
      } else {
        pdf.text(M, 29, 'PETRO PERSONAL TRAINING  |  ' + d.name, 9, true, '#F4A68E');
        pdf.y = 72;
      }
    };
    const need = (h) => { if (pdf.y + h > PDFH - 50) header(false); };
    const heading = (t) => {
      need(40);
      pdf.rect(M, pdf.y - 9, 14, 5, '#C9361F');
      pdf.text(M + 22, pdf.y, t.toUpperCase(), 12, true, '#14181B');
      pdf.y += 18;
    };
    header(true);
    const meta = [d.tag, d.week ? 'Week ' + d.week : '', d.ends ? 'Block ends ' + d.ends : ''].filter(Boolean).join('   |   ');
    pdf.text(M, pdf.y, d.name, 26, true, '#14181B');
    pdf.y += 18;
    if (meta) { pdf.text(M, pdf.y, meta, 10.5, false, '#59636B'); pdf.y += 26; }
    if (d.bench.length) {
      const scored = d.bench.filter((b) => b.status === 'Meets' || b.status === 'Close' || b.status === 'Short');
      const on = scored.filter((b) => b.status === 'Meets').length;
      const toDo = d.bench.length - scored.length;
      need(120);
      const top = pdf.y;
      pdf.rect(M, top, W, 92, '#0B3D2A');
      pdf.rect(M, top + 92, W, 4, '#FFB612');
      pdf.text(M + 18, top + 24, 'YOUR BENCHMARK', 9, true, '#FFB612');
      pdf.text(M + 18, top + 52, 'MEASURED AGAINST THE', 20, true, '#FFFFFF');
      pdf.text(M + 18, top + 76, 'SPRINGBOK STANDARD', 20, true, '#FFFFFF');
      pdf.text(M + W - 18, top + 56, on + ' / ' + scored.length, 34, true, '#FFFFFF', 'right');
      pdf.text(M + W - 18, top + 74, 'TESTS AT STANDARD', 8.5, true, '#FFB612', 'right');
      if (toDo) pdf.text(M + W - 18, top + 86, toDo + (toDo === 1 ? ' test' : ' tests') + ' still to do', 8, false, '#D7E4DD', 'right');
      pdf.y = top + 116;
      d.bench.forEach((bn) => {
        need(50);
        pdf.text(M, pdf.y, bn.area, 12, true, '#14181B');
        pdf.text(M + W, pdf.y, bn.status === 'Not tested' ? 'Not tested yet' : 'You ' + bn.you + '    Standard ' + bn.target, 10.5, true, '#14181B', 'right');
        pdf.y += 7;
        pdf.rect(M, pdf.y, W, 10, '#E5E9EC');
        const col = bn.status === 'Meets' ? '#2E8B62' : bn.status === 'Close' ? '#F4A68E' : bn.status === 'Short' ? '#C9361F' : '#C9D0D5';
        pdf.rect(M, pdf.y, W * bn.pct, 10, col);
        pdf.y += 22;
        const badge = bn.status === 'Meets' ? 'AT THE STANDARD' : bn.note.toUpperCase();
        pdf.text(M, pdf.y, badge, 9, true, bn.status === 'Meets' ? '#2E8B62' : bn.status === 'Short' ? '#C9361F' : '#59636B');
        pdf.text(M + W, pdf.y, bn.test + ', ' + bn.source, 8, false, '#59636B', 'right');
        pdf.y += 18;
      });
      pdf.y += 4;
      pdf.text(M, pdf.y, 'Standards: Springbok minimums (2007 World Cup era), SA Rugby national U19 and U20 norms, elite pro squat average, Super Rugby Bronco average.', 7.5, false, '#59636B');
      pdf.y += 26;
    }
    if (d.stats.length) {
      heading('Your progress');
      const cols = 3, cw = W / cols, ch = 40;
      d.stats.forEach((s, i) => {
        const col = i % cols;
        if (col === 0 && i) pdf.y += ch + 8;
        if (col === 0) need(ch + 8);
        const x = M + col * cw;
        pdf.rect(x, pdf.y, cw - 8, ch, '#F1F3F4');
        pdf.text(x + 10, pdf.y + 14, s[0].toUpperCase(), 7.5, true, '#59636B');
        pdf.text(x + 10, pdf.y + 32, s[1], 15, true, '#14181B');
      });
      pdf.y += ch + 22;
    }
    if (d.pts.length > 1) {
      need(190);
      pdf.text(M, pdf.y, 'MORNING WEIGHT AND YOUR 7 DAY AVERAGE', 8.5, true, '#59636B');
      pdf.y += 10;
      const top = pdf.y, h = 150, left = M + 34, right = M + W;
      const vals = d.pts.map((p) => p.kg).concat(d.target != null ? [d.target] : []);
      const ys = d3.scaleLinear().domain([d3.min(vals) - 0.6, d3.max(vals) + 0.6]).nice().range([top + h, top]);
      const xs = d3.scaleUtc().domain(d3.extent(d.pts, (p) => p.date)).range([left, right]);
      ys.ticks(4).forEach((t) => { pdf.line(left, ys(t), right, ys(t), '#DCE1E5', 0.5); pdf.text(left - 6, ys(t) + 3, String(t), 8, false, '#59636B', 'right'); });
      xs.ticks(5).forEach((t) => pdf.text(xs(t) - 12, top + h + 14, d3.utcFormat('%-d %b')(t), 8, false, '#59636B'));
      if (d.target != null) pdf.line(left, ys(d.target), right, ys(d.target), '#2E8B62', 1.2, true);
      [false, true].forEach((now) => {
        const set = d.pts.filter((p) => p.now === now);
        set.forEach((p) => pdf.dot(xs(p.date), ys(p.kg), 1.8, now ? '#F4A68E' : '#C9D0D5'));
        pdf.poly(set.map((p) => [xs(p.date), ys(p.avg)]), now ? '#C9361F' : '#9AA6AF', 1.8);
      });
      pdf.y = top + h + 24;
      pdf.text(M, pdf.y, 'Dots are morning weigh ins. The red line is the 7 day average.' + (d.target != null ? ' The green line is your target.' : ''), 8.5, false, '#59636B');
      pdf.y += 24;
    }
    heading('Your work areas');
    if (!d.work.length) { pdf.text(M, pdf.y, 'Nothing is short right now. Keep doing exactly what you are doing.', 10, false, '#14181B'); pdf.y += 22; }
    d.work.forEach((wk, i) => {
      const lines = wrap(wk.text, 9.5, W - 34);
      need(20 + lines.length * 12);
      pdf.dot(M + 10, pdf.y - 3, 10, '#C9361F');
      pdf.text(M + 10, pdf.y + 1, String(i + 1), 10, true, '#FFFFFF', 'center');
      pdf.text(M + 28, pdf.y, wk.area, 11, true, '#14181B');
      pdf.y += 13;
      lines.forEach((ln) => { pdf.text(M + 28, pdf.y, ln, 9.5, false, '#59636B'); pdf.y += 12; });
      pdf.y += 8;
    });
    if (d.note) {
      const lines = wrap(d.note, 10, W - 20);
      heading('From Josh this week');
      need(lines.length * 14 + 16);
      pdf.rect(M, pdf.y - 12, 4, lines.length * 14 + 8, '#C9361F');
      lines.forEach((ln) => { pdf.text(M + 14, pdf.y, ln, 10, false, '#14181B'); pdf.y += 14; });
    }
    return pdf;
  };
  P._report = (name) => { const jpeg = logoJpeg(); return buildReport(reportData(name), !!jpeg).build(jpeg); };
  const pdfReport = (m) => setTimeout(() => { throw new Error('PDF button: ' + m); }, 0);
  P.savePdf = async () => {
    const say = (k) => document.querySelectorAll('[data-pdfmsg]').forEach((m) => { m.hidden = m.dataset.pdfmsg !== k; });
    if (!P.sel) return;
    say('working');
    let doc;
    try {
      const d = reportData(P.sel);
      const jpeg = logoJpeg();
      doc = buildReport(d, !!jpeg).build(jpeg);
    } catch (e) {
      say('error');
      pdfReport('build failed: ' + (e && (e.stack || e.message) || e));
      return;
    }
    const filename = P.sel + ' training report ' + d3.timeFormat('%-d %b %Y')(new Date()) + '.pdf';
    let dl = null;
    try {
      dl = await Promise.race([window.claude.use('downloads'), new Promise((res) => setTimeout(() => res('timeout'), 12000))]);
    } catch (e) { pdfReport('use(downloads) threw: ' + (e && (e.code || e.message) || e)); }
    if (dl && dl !== 'timeout') {
      try {
        const res = await dl.save({filename, data: new Blob([doc], {type: 'application/pdf'})});
        say(res && res.status === 'delivered' ? 'none' : 'saved');
        return;
      } catch (e) {
        const code = e && e.code;
        if (code === 'declined') { say('declined'); return; }
        pdfReport('save refused: ' + code + ' ' + (e && e.message));
      }
    } else {
      pdfReport('downloads is ' + (dl === 'timeout' ? 'not answering' : 'not available') + ' in this view');
    }
    try {
      P.pdfUrl = URL.createObjectURL(new Blob([doc], {type: 'application/pdf'}));
      P.pdfName = filename;
      dash.draw('pdflink');
      say('opened');
    } catch (e) {
      say('error');
    }
  };

  draw('pdflink', (el) => {
    el.replaceChildren();
    if (!P.pdfUrl) return;
    const a = mk('a', 'ppt-btn ppt-btn-line', 'Open the PDF');
    a.href = P.pdfUrl;
    a.target = '_blank';
    a.rel = 'noopener';
    el.appendChild(a);
  });

  /* One client */
  draw('chead', (el) => {
    const s = status('todayx', 'blocks');
    if (!P.sel) { el.replaceChildren(); return; }
    if (s !== 'ok') { el.replaceChildren(); el.classList.toggle('dash-skeleton', s === 'loading'); return; }
    el.classList.remove('dash-skeleton');
    const name = P.sel;
    const where = 'Client=' + enc(name);
    const isRugby = ((dash.data('blocks').data || []).find((x) => x.Client === name) || {}).Type === 'Rugby';
    const cl = el.closest('#client');
    if (cl) cl.classList.toggle('is-rugby', isRugby);
    if (isRugby && ['wt', 'lg'].includes(P.tab)) setTimeout(() => P.setTab('ov'), 0);
    const r = dash.data('todayx').data.find((x) => x.Client === name);
    const b = dash.data('blocks').data.find((x) => x.Client === name) || {};
    const st = stateOf(r);
    const main = mk('div', 'ppt-chead-main');
    main.appendChild(val('h2', 'ppt-cname', name, 'todayx', where, 'Client'));
    const meta = mk('div', 'ppt-cmeta');
    if (b.Type) meta.appendChild(val('span', 'ppt-pill p-done', b.Type, 'blocks', where, 'Type'));
    if (r && r.Status) meta.appendChild(val('span', 'ppt-pill ' + (r.Status === 'Active' ? 'p-ready' : 'p-paused'), r.Status, 'todayx', where, 'Status'));
    main.appendChild(meta);
    if (r && r['Next action']) {
      const a = mk('div', 'ppt-cmeta');
      a.appendChild(val('span', 'ppt-pill ' + (st === 'call' ? 'p-call' : st === 'ok' ? 'p-ready' : st === 'ask' ? 'p-ask' : 'p-paused'), r['Next action'], 'todayx', where, 'Next action'));
      main.appendChild(a);
    }
    el.replaceChildren(face(name, st, b.Type, true), main);
  });

  draw('cv', (el) => {
    const src = el.dataset.source, f = el.dataset.field, name = P.sel;
    const unit = el.nextElementSibling && el.nextElementSibling.classList.contains('ppt-u') ? el.nextElementSibling : null;
    if (!name) { el.textContent = ''; return; }
    const d = dash.data(src);
    if (d.status !== 'ok') {
      el.textContent = '';
      el.classList.toggle('dash-skeleton', d.status === 'loading');
      if (unit) unit.hidden = true;
      return;
    }
    el.classList.remove('dash-skeleton');
    const row = (d.data || []).find((x) => x.Client === name);
    if (row) el.setAttribute('data-where', 'Client=' + enc(name)); else el.removeAttribute('data-where');
    const v = row ? row[f] : null;
    let txt = v == null || v === '' ? '' : el.dataset.fmt === 'int' ? d3.format(',')(v) : String(v);
    if (txt === '') {
      el.textContent = el.dataset.empty != null ? el.dataset.empty : (src === 'lifts' ? 'Not yet' : 'Not set');
      if (unit) unit.hidden = true;
    } else {
      el.textContent = txt;
      if (unit) unit.hidden = false;
    }
  });

  const weightChart = (el, opts = {}) => {
      if (!P.sel) { el.replaceChildren(); return; }
      const s = status('log', 'clients');
      if (s !== 'ok') return notReady(el, s);
      const name = P.sel;
      const c = dash.data('clients').data.find((x) => x.Client === name) || {};
      const pts = dash.data('log').data
        .filter((r) => isMine(r.Client, name) && kgIn(r, name) != null && r['Day key'])
        .map((r) => ({date: dayKeyDate(r['Day key']), kg: kgIn(r, name), now: r.Client === name}))
        .sort((a, b) => a.date - b.date);
      msg(el, pts.length ? 'none' : 'empty');
      if (!pts.length) { el.replaceChildren(); return; }
      pts.forEach((p) => {
        const win = pts.filter((q) => q.now === p.now && q.date <= p.date && p.date - q.date < 7 * 864e5);
        p.avg = Math.round((d3.mean(win, (q) => q.kg)) * 10) / 10;
      });
      const target = typeof c['Target weight'] === 'number' ? c['Target weight'] : null;
      const W = Math.max(280, el.clientWidth || 600), H = 240;
      const all = pts.map((p) => p.kg).concat(target != null ? [target] : []);
      const y = d3.scaleLinear().domain([d3.min(all) - 0.6, d3.max(all) + 0.6]).nice();
      const yt = y.ticks(5);
      const left = 14 + d3.max(yt, (t) => String(t).length) * 7.5;
      const m = {top: 10, right: 28, bottom: 26, left};
      const x = d3.scaleUtc().domain(d3.extent(pts, (p) => p.date)).range([m.left, W - m.right]);
      if (pts.length === 1) x.domain([new Date(pts[0].date - 3 * 864e5), new Date(+pts[0].date + 3 * 864e5)]);
      y.range([H - m.bottom, m.top]);
      const svg = d3.create('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('height', H).attr('role', 'img')
        .attr('aria-label', `${name} morning weigh ins with the 7 day average`);
      svg.append('g').attr('transform', `translate(${m.left},0)`).call(d3.axisLeft(y).tickValues(yt).tickSize(-(W - m.left - m.right)))
        .call((g) => g.select('.domain').remove()).call((g) => g.selectAll('.tick line').attr('stroke-opacity', 0.5));
      svg.append('g').attr('transform', `translate(0,${H - m.bottom})`)
        .call(d3.axisBottom(x).ticks(Math.max(2, Math.floor(W / 110))).tickFormat(d3.utcFormat('%-d %b')).tickSizeOuter(0));
      if (target != null) {
        svg.append('line').attr('x1', m.left).attr('x2', W - m.right).attr('y1', y(target)).attr('y2', y(target))
          .style('stroke', GREEN).style('stroke-width', 2).style('stroke-dasharray', '6 4');
      }
      [true, false].forEach((now) => {
        const set = pts.filter((p) => p.now === now);
        if (!set.length) return;
        svg.append('g').selectAll('circle').data(set).join('circle')
          .attr('cx', (p) => x(p.date)).attr('cy', (p) => y(p.kg)).attr('r', 3.5)
          .style('fill', now ? PEACH : GREY).style('opacity', 0.9);
        svg.append('path').datum(set).attr('d', d3.line().x((p) => x(p.date)).y((p) => y(p.avg)))
          .style('fill', 'none').style('stroke', now ? RED : GREY).style('stroke-width', 2.5);
      });
      if (opts.labels) {
        const cur = pts.filter((p) => p.now);
        const first = cur[0], last = cur[cur.length - 1];
        const lab = [];
        [last, first, d3.least(cur, (p) => p.kg), d3.greatest(cur, (p) => p.kg), ...cur].forEach((p) => { if (p && !lab.some((q) => Math.abs(x(p.date) - x(q.date)) < 50)) lab.push(p); });
        svg.append('g').selectAll('text').data(lab).join('text')
          .attr('x', (p) => x(p.date)).attr('y', (p) => Math.max(m.top + 9, y(p.kg) - 9))
          .attr('text-anchor', (p) => (x(p.date) < m.left + 24 ? 'start' : x(p.date) > W - m.right - 24 ? 'end' : 'middle'))
          .style('font-size', '11px').style('font-weight', 600).style('fill', SLATE)
          .text((p) => p.kg + ' kg');
        if (last) {
          svg.append('text').attr('x', x(last.date)).attr('y', Math.min(H - m.bottom - 3, Math.max(y(last.avg), y(last.kg)) + 16))
            .attr('text-anchor', 'end').style('font-size', '11px').style('fill', RED)
            .text('7 day avg ' + last.avg + ' kg');
        }
        if (target != null) {
          const clash = last && Math.abs(y(target) - y(last.kg)) < 26;
          svg.append('text').attr('x', W - m.right).attr('y', clash ? y(target) + 14 : y(target) - 5)
            .attr('text-anchor', 'end').style('font-size', '11px').style('font-weight', 600).style('fill', GREEN)
            .text('Target ' + target + ' kg');
        }
      }
      const tip = mk('div', 'ppt-tip');
      tip.hidden = true;
      const focus = svg.append('circle').attr('r', 6).style('fill', 'none').style('stroke', RED).style('stroke-width', 2).style('display', 'none');
      svg.append('rect').attr('x', m.left).attr('y', m.top).attr('width', W - m.left - m.right).attr('height', H - m.top - m.bottom)
        .style('fill', 'transparent')
        .on('pointermove', (ev) => {
          const [mx] = d3.pointer(ev);
          const t = x.invert(mx);
          const p = pts.reduce((best, q) => (Math.abs(q.date - t) < Math.abs(best.date - t) ? q : best), pts[0]);
          focus.style('display', null).attr('cx', x(p.date)).attr('cy', y(p.kg));
          tip.hidden = false;
          tip.replaceChildren(mk('div', '', fmtDay(p.date) + (p.now ? '' : ', earlier block')));
          const l2 = mk('div');
          l2.appendChild(mk('b', '', p.kg + ' kg'));
          l2.append('  7 day avg ' + p.avg);
          tip.appendChild(l2);
          const px = (x(p.date) / W) * el.clientWidth;
          tip.style.left = Math.min(Math.max(0, px - 70), el.clientWidth - 160) + 'px';
          tip.style.top = Math.max(0, (y(p.kg) / H) * el.clientHeight - 58) + 'px';
        })
        .on('pointerleave', () => { tip.hidden = true; focus.style('display', 'none'); });
      el.replaceChildren(svg.node(), tip);
  };
  draw('cweight', {mount: () => ({}), update: weightChart});

  draw('cadh', {
    mount: () => ({}),
    update: (el) => {
      if (!P.sel) { el.replaceChildren(); return; }
      const s = status('weekly');
      if (s !== 'ok') return notReady(el, s);
      const name = P.sel;
      const rows = dash.data('weekly').data.filter((r) => isMine(r.Client, name) && r.Adherence != null)
        .sort((a, b) => ((a.Client === name ? 1 : 0) - (b.Client === name ? 1 : 0)) || String(a.Client).localeCompare(String(b.Client)) || a.Week - b.Week)
        .map((r) => ({...r, key: r.Client + '|' + r.Week, now: r.Client === name}));
      msg(el, rows.length ? 'none' : 'empty');
      if (!rows.length) { el.replaceChildren(); return; }
      const W = Math.max(280, el.clientWidth || 600), H = 220;
      const m = {top: 10, right: 10, bottom: 26, left: 40};
      const x = d3.scaleBand().domain(rows.map((r) => r.key)).range([m.left, W - m.right]).padding(0.2);
      const y = d3.scaleLinear().domain([0, 100]).range([H - m.bottom, m.top]);
      const svg = d3.create('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('height', H).attr('role', 'img')
        .attr('aria-label', `${name} plan days percent by week`);
      svg.append('g').attr('transform', `translate(${m.left},0)`).call(d3.axisLeft(y).tickValues([0, 25, 50, 75, 100]).tickFormat((t) => t + '%').tickSize(-(W - m.left - m.right)))
        .call((g) => g.select('.domain').remove()).call((g) => g.selectAll('.tick line').attr('stroke-opacity', 0.5));
      const every = Math.ceil(rows.length / Math.max(1, Math.floor((W - m.left) / 34)));
      svg.append('g').attr('transform', `translate(0,${H - m.bottom})`)
        .call(d3.axisBottom(x).tickFormat((k, i) => (i % every === 0 ? 'W' + k.split('|')[1] : '')).tickSizeOuter(0));
      svg.append('g').selectAll('rect').data(rows).join('rect')
        .attr('x', (r) => x(r.key)).attr('width', x.bandwidth()).attr('rx', 3)
        .attr('y', (r) => y(Math.min(100, r.Adherence))).attr('height', (r) => y(0) - y(Math.min(100, r.Adherence)))
        .style('fill', (r) => (r.now ? RED : GREY));
      svg.append('line').attr('x1', m.left).attr('x2', W - m.right).attr('y1', y(70)).attr('y2', y(70))
        .style('stroke', GREEN).style('stroke-width', 2).style('stroke-dasharray', '6 4');
      const tip = mk('div', 'ppt-tip');
      tip.hidden = true;
      svg.selectAll('rect').on('pointerenter', (ev, r) => {
        tip.hidden = false;
        tip.replaceChildren(mk('div', '', 'Week ' + r.Week + (r.To ? ', ending ' + r.To : '') + (r.now ? '' : ', earlier block')));
        const l2 = mk('div');
        l2.appendChild(mk('b', '', r.Adherence + '%'));
        l2.append('  ' + (r['Days logged'] == null ? 0 : r['Days logged']) + ' of ' + (r['Days in week'] || 7) + ' days logged');
        tip.appendChild(l2);
        const px = ((x(r.key) + x.bandwidth() / 2) / W) * el.clientWidth;
        tip.style.left = Math.min(Math.max(0, px - 80), el.clientWidth - 200) + 'px';
        tip.style.top = '0px';
      }).on('pointerleave', () => { tip.hidden = true; });
      el.replaceChildren(svg.node(), tip);
    },
  });

  draw('cweeks', (el) => {
    if (!P.sel) { el.replaceChildren(); return; }
    const s = status('weekly');
    if (s !== 'ok') return notReady(el, s);
    const name = P.sel;
    const rows = dash.data('weekly').data.filter((r) => isMine(r.Client, name))
      .sort((a, b) => ((b.Client === name ? 1 : 0) - (a.Client === name ? 1 : 0)) || String(b.Client).localeCompare(String(a.Client)) || b.Week - a.Week);
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((r) => {
      const tr = mk('tr');
      tr.setAttribute('data-key', enc(r.Client) + ',' + r.Week);
      if (r.Client !== name) { tr.style.color = 'var(--color-fg-muted)'; tr.title = r.Client; }
      tr.appendChild(mk('td', '', r.Week));
      tr.appendChild(mk('td', 'nw', r.To));
      tr.appendChild(mk('td', 'num', r['Days logged'] == null ? '' : r['Days logged']));
      tr.appendChild(mk('td', 'num', r.Adherence == null ? '' : r.Adherence));
      tr.appendChild(mk('td', 'num', r.Habit == null ? '' : r.Habit));
      tr.appendChild(mk('td', 'num', r['Longest run'] == null ? '' : r['Longest run']));
      tr.appendChild(mk('td', 'wrap', r.Verdict));
      return tr;
    }));
  });

  draw('cdays', (el) => {
    if (!P.sel) { el.replaceChildren(); return; }
    const s = status('log');
    if (s !== 'ok') return notReady(el, s);
    const name = P.sel;
    const rows = dash.data('log').data.filter((r) => r.Client === name).sort((a, b) => (b['Day key'] || 0) - (a['Day key'] || 0)).slice(0, 14);
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((r) => {
      const tr = mk('tr');
      tr.setAttribute('data-key', enc(r.Client) + ',' + r['Day key']);
      tr.appendChild(mk('td', 'nw', r.Day));
      tr.appendChild(mk('td', 'num', r.Score == null ? '' : r.Score));
      tr.appendChild(mk('td', 'num', r['Out of'] == null ? '' : r['Out of']));
      tr.appendChild(mk('td', 'num', r.Weight == null ? '' : r.Weight));
      tr.appendChild(mk('td', 'wrap', r.Ticked));
      tr.appendChild(mk('td', 'wrap', r.Note));
      return tr;
    }));
  });

  draw('csess', {
    mount: () => ({}),
    update: (el) => {
      if (!P.sel) { el.replaceChildren(); return; }
      const s = status('sessions');
      if (s !== 'ok') return notReady(el, s);
      const name = P.sel;
      const when = (r) => String(r.Date || '') + ' ' + String(r.Submitted || '').slice(11);
      const rows = dash.data('sessions').data.filter((r) => r.Client === name && r['Total kg'] != null)
        .sort((a, b) => when(a).localeCompare(when(b))).map((r, i) => ({...r, i}));
      msg(el, rows.length ? 'none' : 'empty');
      if (!rows.length) { el.replaceChildren(); return; }
      const W = Math.max(280, el.clientWidth || 600), H = 220;
      const y = d3.scaleLinear().domain([0, d3.max(rows, (r) => r['Total kg'])]).nice();
      const yt = y.ticks(4);
      const m = {top: 10, right: 10, bottom: 26, left: 14 + d3.max(yt, (t) => d3.format(',')(t).length) * 7.5};
      y.range([H - m.bottom, m.top]);
      const x = d3.scaleBand().domain(rows.map((r) => r.i)).range([m.left, W - m.right]).padding(0.2);
      const svg = d3.create('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('height', H).attr('role', 'img')
        .attr('aria-label', `${name} total kilos lifted in each app session`);
      svg.append('g').attr('transform', `translate(${m.left},0)`).call(d3.axisLeft(y).tickValues(yt).tickFormat(d3.format(',')).tickSize(-(W - m.left - m.right)))
        .call((g) => g.select('.domain').remove()).call((g) => g.selectAll('.tick line').attr('stroke-opacity', 0.5));
      const every = Math.max(1, Math.ceil(rows.length / Math.max(1, Math.floor((W - m.left) / 50))));
      svg.append('g').attr('transform', `translate(0,${H - m.bottom})`)
        .call(d3.axisBottom(x).tickFormat((i) => {
          const d = isoDay(rows[i].Date);
          const firstOfDay = i === 0 || rows[i - 1].Date !== rows[i].Date;
          return firstOfDay && i % every === 0 && d ? d3.utcFormat('%-d %b')(d) : '';
        }).tickSizeOuter(0));
      svg.append('g').selectAll('rect').data(rows).join('rect')
        .attr('x', (r) => x(r.i)).attr('width', x.bandwidth()).attr('rx', 3)
        .attr('y', (r) => y(r['Total kg'])).attr('height', (r) => y(0) - y(r['Total kg']))
        .style('fill', (r) => (/^testing/i.test(String(r.Session)) ? CORAL : SLATE));
      const tip = mk('div', 'ppt-tip');
      tip.hidden = true;
      svg.selectAll('rect').on('pointerenter', (ev, r) => {
        tip.hidden = false;
        const d = isoDay(r.Date);
        tip.replaceChildren(mk('div', '', (d ? fmtDay(d) + ', ' : '') + r.Session));
        const l2 = mk('div');
        l2.appendChild(mk('b', '', d3.format(',')(r['Total kg']) + ' kg'));
        if (r['Average RPE'] != null) l2.append('  average RPE ' + r['Average RPE']);
        tip.appendChild(l2);
        const px = ((x(r.i) + x.bandwidth() / 2) / W) * el.clientWidth;
        tip.style.left = Math.min(Math.max(0, px - 90), el.clientWidth - 240) + 'px';
        tip.style.top = '0px';
      }).on('pointerleave', () => { tip.hidden = true; });
      el.replaceChildren(svg.node(), tip);
    },
  });

  draw('csesstable', (el) => {
    if (!P.sel) { el.replaceChildren(); return; }
    const s = status('sessions');
    if (s !== 'ok') return notReady(el, s);
    const name = P.sel;
    const when = (r) => String(r.Date || '') + ' ' + String(r.Submitted || '').slice(11);
    const rows = dash.data('sessions').data.filter((r) => r.Client === name).sort((a, b) => when(b).localeCompare(when(a)));
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((r) => {
      const tr = mk('tr');
      tr.setAttribute('data-key', enc(r.Submitted));
      const d = isoDay(r.Date);
      tr.appendChild(mk('td', 'nw', d ? fmtDay(d) : r.Date));
      tr.appendChild(mk('td', '', r.Session));
      tr.appendChild(mk('td', 'num', r.Sets == null ? '' : r.Sets));
      tr.appendChild(mk('td', 'num', r['Total kg'] == null ? '' : num(r['Total kg'])));
      tr.appendChild(mk('td', 'num', r['Average RPE'] == null ? '' : r['Average RPE']));
      tr.appendChild(mk('td', 'wrap', String(r.Lifts || '').split('; ').join('\n')));
      tr.lastChild.style.whiteSpace = 'pre-line';
      return tr;
    }));
  });

  draw('ccheckins', (el) => {
    if (!P.sel) { el.replaceChildren(); return; }
    const s = status('checkins');
    if (s !== 'ok') return notReady(el, s);
    const name = P.sel;
    const rows = dash.data('checkins').data.map((r, i) => ({r, i})).filter((x) => isMine(x.r.Client, name)).reverse().map((x) => x.r);
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((r) => {
      const where = 'Client=' + enc(r.Client) + '&Week=' + r.Week;
      const card = mk('div', 'ppt-note');
      const top = mk('div', 'ppt-note-top');
      top.append('Week ');
      top.appendChild(val('b', '', r.Week, 'checkins', where, 'Week'));
      top.append(', ending ');
      top.appendChild(val('span', '', r['Week ending'], 'checkins', where, 'Week ending'));
      if (r.Client !== name) top.appendChild(val('span', 'ppt-pill p-paused', r.Client, 'checkins', where, 'Client'));
      card.appendChild(top);
      const scores = mk('div', 'ppt-scores');
      [['Week rating', 'Week /10'], ['Energy', 'Energy'], ['Sleep', 'Sleep'], ['Hunger', 'Hunger'], ['Stress', 'Stress'], ['7 day average', '7 day avg']].forEach(([f, label]) => {
        if (r[f] == null) return;
        const sc = mk('span', 'ppt-score');
        sc.appendChild(val('b', '', r[f], 'checkins', where, f));
        sc.appendChild(mk('small', '', label));
        scores.appendChild(sc);
      });
      card.appendChild(scores);
      const dl = mk('dl', 'ppt-ci');
      [['Win', 'Win'], ['Hardest moment', 'Hardest moment'], ['Got in the way', 'Got in the way'], ['Coming up', 'Coming up'], ['Needs from you', 'Needs from you']].forEach(([f, label]) => {
        if (!r[f]) return;
        const d = mk('div');
        d.appendChild(mk('dt', '', label));
        d.appendChild(val('dd', '', r[f], 'checkins', where, f));
        dl.appendChild(d);
      });
      card.appendChild(dl);
      return card;
    }));
  });

  draw('cnotes', (el) => {
    if (!P.sel) { el.replaceChildren(); return; }
    const s = status('notes');
    if (s !== 'ok') return notReady(el, s);
    const name = P.sel;
    const rows = dash.data('notes').data.filter((r) => r.Client === name)
      .sort((a, b) => String(b['Show from']).localeCompare(String(a['Show from'])));
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((r) => {
      const where = 'Client=' + enc(r.Client) + '&Show from=' + enc(r['Show from']);
      const ready = String(r.Ready).toUpperCase() === 'TRUE';
      const card = mk('div', 'ppt-note');
      const top = mk('div', 'ppt-note-top');
      const d = isoDay(r['Show from']);
      top.append('Shows from ');
      top.appendChild(val('b', '', d ? fmtDay(d) : r['Show from'], 'notes', where, 'Show from'));
      top.appendChild(val('span', '', r.Group, 'notes', where, 'Group'));
      top.appendChild(mk('span', 'ppt-pill ' + (ready ? 'p-ready' : 'p-todo'), ready ? 'Ready' : 'Not marked ready'));
      if (r.Row) {
        const eb = mk('button', 'ppt-linkbtn ppt-note-editbtn', 'Edit');
        eb.type = 'button';
        eb.setAttribute('aria-label', 'Edit the note that shows from ' + (d ? fmtDay(d) : r['Show from']));
        eb.addEventListener('click', () => P.editAddNote(r));
        top.appendChild(eb);
      }
      card.appendChild(top);
      card.appendChild(val('p', 'ppt-text', r['Note to client'], 'notes', where, 'Note to client'));
      return card;
    }));
  });

  draw('clinks', (el) => {
    if (!P.sel) { el.replaceChildren(); return; }
    const s = status('clients');
    if (s !== 'ok') return notReady(el, s);
    const c = dash.data('clients').data.find((x) => x.Client === P.sel) || {};
    const where = 'Client=' + enc(P.sel);
    const links = [['Tracker', 'Private tracker'], ['Form link', 'Daily form'], ['Training link', 'Client app']]
      .filter(([f]) => /^https:\/\//.test(String(c[f] || '')));
    msg(el, links.length ? 'none' : 'empty');
    el.replaceChildren(...links.map(([f, label]) => {
      const a = mark(mk('a', 'ppt-btn ppt-btn-line', label), 'clients', where, f);
      a.href = c[f];
      a.target = '_blank';
      a.rel = 'noopener';
      return a;
    }));
  });

  /* Today: do this first */
  const DONE_KEY = 'ppt-done';
  P.done = {day: '', names: {}};
  try { P.done = JSON.parse(localStorage.getItem(DONE_KEY) || 'null') || P.done; } catch (e) { /* page memory only */ }
  const bhDay = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
  const isDone = (name) => P.done.day === bhDay() && !!(P.done.names || {})[name];
  P.setDone = (name, on) => {
    if (P.done.day !== bhDay()) P.done = {day: bhDay(), names: {}};
    if (on) P.done.names[name] = 1; else delete P.done.names[name];
    try { localStorage.setItem(DONE_KEY, JSON.stringify(P.done)); } catch (e) { /* page memory only */ }
    dash.draw('todo');
    dash.draw('todon');
  };
  const SHEET_URL = 'https://docs.google.com/spreadsheets/d/1cJbozSNBWiR_SzwbX8oksFYvJOmfjvj-lJJOkVaadGY/edit';
  const todoText = (r) => {
    const n = r.Client;
    if (r.Kind === 'Call') return 'Hey ' + n + ', it\'s been ' + (r.Quiet ? r.Quiet + ' days' : 'a while') + ' since your last log, so I\'d rather talk than text. What time can I call you today?';
    if (r.Kind === 'Talk to them') return riskText(n);
    if (r.Kind === 'Remind' && r.Type === 'Rugby') {
      return r.Last
        ? 'Hey ' + n + ', I can\'t see a workout in the app since ' + r.Last + '. If you trained, log it so I can track your progress. If not, get today\'s session done and log it.'
        : 'Hey ' + n + ', I can\'t see any workouts in the app yet. Get today\'s session done and log it in the app so I can track your progress.';
    }
    if (r.Kind === 'Remind' && /next block/i.test(r.Why)) return 'Hey ' + n + ', you\'ve reached the end of your block. I want to show you what\'s changed since you started and plan the next one with you. When can we sit down for 15 minutes?';
    if (r.Kind === 'Remind' && /in the way/i.test(r.Why)) return 'Hey ' + n + ', what\'s getting in the way this week? Tell me and we\'ll change the plan so it fits your days.';
    if (r.Kind === 'Remind') return 'Hey ' + n + ', I haven\'t seen a log from you' + (r.Quiet > 1 ? ' for ' + r.Quiet + ' days' : ' yet') + '. Log today, even if it wasn\'t a perfect day. It takes a minute and it shows me where to help.';
    if (r.Kind === 'Renewal') return 'Hey ' + n + ', your block ends ' + r.EndsOn + '. I want to show you what\'s changed since you started and plan the next one with you. When can we sit down for 15 minutes?';
    return 'Hey ' + n + ', thanks for your check in. I\'ve read it.';
  };
  const ICONS = {check: 'M20 6 9 17l-5-5', chat: 'M4 5h16v11H10l-4.5 4v-4H4z', open: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5', note: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4'};
  const icon = (name) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', ICONS[name]);
    s.appendChild(p);
    return s;
  };
  const KIND_CLASS = {Call: 'p-call', 'Talk to them': 'p-call', 'Go live': 'p-done', 'Check in to answer': 'p-ask', Remind: 'p-ask', Renewal: 'p-ready'};
  const KIND_STATE = {Call: 'call', 'Talk to them': 'call', 'Go live': 'next', 'Check in to answer': 'ask', Remind: 'ask', Renewal: 'ok'};
  draw('todon', (el) => {
    const d = dash.data('todo');
    if (d.status !== 'ok') { el.textContent = ''; el.classList.toggle('dash-skeleton', d.status === 'loading'); return; }
    el.classList.remove('dash-skeleton');
    const total = d.data.length, done = d.data.filter((r) => isDone(r.Client)).length;
    el.textContent = !total ? 'All clear' : done ? done + ' of ' + total + ' done' : total + (total === 1 ? ' client' : ' clients');
  });
  draw('todo', (el) => {
    const s = status('todo', 'clients');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('todo').data.slice().sort((a, b) => (isDone(a.Client) ? 1 : 0) - (isDone(b.Client) ? 1 : 0));
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((r) => {
      const w = 'Client=' + enc(r.Client);
      const done = isDone(r.Client);
      const box = mk('div', 'ppt-do' + (done ? ' is-done' : ''));
      const tick = mk('button', 'ppt-tick', done ? '\u2713' : '');
      tick.type = 'button';
      tick.setAttribute('aria-pressed', done ? 'true' : 'false');
      tick.setAttribute('aria-label', (done ? 'Mark not done: ' : 'Mark done: ') + r.Client);
      tick.addEventListener('click', () => P.setDone(r.Client, !done));
      const who = mk('button', 'ppt-do-main');
      who.type = 'button';
      who.appendChild(face(r.Client, KIND_STATE[r.Kind], '', false));
      const txt = mk('span', 'ppt-do-txt');
      const top = mk('span', 'ppt-do-top');
      top.appendChild(val('span', 'ppt-row-name', r.Client, 'todo', w, 'Client'));
      top.appendChild(val('span', 'ppt-pill ' + KIND_CLASS[r.Kind], r.Kind, 'todo', w, 'Kind'));
      txt.appendChild(top);
      txt.appendChild(val('span', 'ppt-do-why', r.Why, 'todo', w, 'Why'));
      if (r.Also) txt.appendChild(val('span', 'ppt-do-also', r.Also, 'todo', w, 'Also'));
      who.appendChild(txt);
      who.addEventListener('click', () => (r.Kind === 'Check in to answer' ? P.openAt(r.Client, 'ci') : r.Kind === 'Renewal' ? P.openAt(r.Client, 'ov') : P.open(r.Client)));
      let act;
      if (r.Kind === 'Go live') {
        act = mk('a', 'ppt-remind is-dark', 'Open the CRM');
        act.href = SHEET_URL; act.target = '_blank'; act.rel = 'noopener';
        act.setAttribute('aria-label', 'Open the Petro CRM to put ' + r.Client + ' live');
      } else if (r.Kind === 'Check in to answer') {
        act = mk('button', 'ppt-remind is-dark', 'Write the note');
        act.type = 'button';
        act.addEventListener('click', () => P.openAt(r.Client, 'nt'));
      } else act = waLink(r.Client, todoText(r), 'WhatsApp', 'Message ' + r.Client + ' on WhatsApp', () => setTimeout(() => P.setDone(r.Client, true), 400));
      const label = mk('span', 'ppt-act-l');
      label.textContent = act.textContent;
      act.replaceChildren(icon(act.tagName === 'BUTTON' ? 'note' : r.Kind === 'Go live' ? 'open' : 'chat'), label);
      act.classList.add('has-icon');
      box.append(tick, who, act);
      return box;
    }));
  });

  /* Where everyone is: week and day of the block */
  const placeBar = (p) => {
    const bar = mk('span', 'ppt-pbar');
    const fill = mk('i', p.DaysLeft != null && p.DaysLeft <= 14 ? 'is-late' : '');
    fill.style.width = (p.Day != null ? Math.max(2, p.Done) : 0) + '%';
    bar.appendChild(fill);
    return bar;
  };
  const wherePart = (p, w) => {
    const f = document.createDocumentFragment();
    if (p.Day == null) { f.append(val('span', '', p.Where, 'place', w, 'Where')); return f; }
    f.append('Week ', val('b', '', p.Week, 'place', w, 'Week'), ' of ', val('span', '', p.WeekOf, 'place', w, 'WeekOf'), ', day ', val('b', '', p.Day, 'place', w, 'Day'), ' of ', val('span', '', p.DayOf, 'place', w, 'DayOf'));
    return f;
  };
  draw('where', (el) => {
    const s = status('place');
    if (s !== 'ok') return notReady(el, s);
    const all = dash.data('place').data.filter((p) => p.Me !== 'Yes');
    const run = all.filter((p) => p.Phase === 'Running').sort((a, b) => a.DaysLeft - b.DaysLeft || a.Client.localeCompare(b.Client));
    const next = all.filter((p) => p.Phase === 'Draft' || p.Phase === 'Starting').sort((a, b) => a.StartsIn - b.StartsIn || a.Client.localeCompare(b.Client));
    msg(el, run.length + next.length ? 'none' : 'empty');
    const line = (p) => {
      const w = 'Client=' + enc(p.Client);
      const row = mk('button', 'ppt-wrow');
      row.type = 'button';
      row.appendChild(val('span', 'ppt-sname', p.Client, 'place', w, 'Client'));
      const mid = mk('span', 'ppt-wmid');
      const t = mk('span', 'ppt-wtxt');
      t.appendChild(wherePart(p, w));
      mid.append(t, placeBar(p));
      row.appendChild(mid);
      const side = mk('span', 'ppt-wside');
      if (p.Phase === 'Draft') side.appendChild(mk('span', 'ppt-pill p-done', 'Not live'));
      else if (p.DaysLeft != null) { side.appendChild(val('b', p.DaysLeft <= 14 ? 'is-late' : '', p.DaysLeft, 'place', w, 'DaysLeft')); side.append(p.DaysLeft === 1 ? ' day left' : ' days left'); }
      else if (p.StartsIn != null) { side.append('in '); side.appendChild(val('b', '', p.StartsIn, 'place', w, 'StartsIn')); side.append(p.StartsIn === 1 ? ' day' : ' days'); }
      row.appendChild(side);
      row.addEventListener('click', () => P.open(p.Client));
      return row;
    };
    el.replaceChildren(...run.map(line), ...(next.length ? [mk('div', 'ppt-sgroup', 'Starting soon or not live')] : []), ...next.map(line));
  });
  draw('cwhere', (el) => {
    const p = P.sel && status('place') === 'ok' ? dash.data('place').data.find((x) => x.Client === P.sel) : null;
    el.classList.toggle('ppt-gone', !p);
    if (!p) { el.replaceChildren(); return; }
    const w = 'Client=' + enc(P.sel);
    const big = mk('div', 'ppt-plbig');
    big.appendChild(wherePart(p, w));
    const sub = mk('div', 'ppt-plsub');
    if (p.Block) sub.appendChild(val('span', '', p.Block, 'place', w, 'Block'));
    if (p.DaysLeft != null) { const d = mk('span', 'ppt-wleft'); d.append(val('b', '', p.DaysLeft, 'place', w, 'DaysLeft'), p.DaysLeft === 1 ? ' day left' : ' days left'); sub.appendChild(d); }
    el.replaceChildren(...(p.Day != null ? [big, placeBar(p), sub] : [big, sub]));
  });
  draw('ctrack', (el) => {
    const s = status('place');
    if (!P.sel) { el.replaceChildren(); return; }
    if (s !== 'ok') return notReady(el, s);
    const p = dash.data('place').data.find((x) => x.Client === P.sel);
    if (!p || p.Type === 'Rugby') { el.replaceChildren(); return; }
    const w = 'Client=' + enc(P.sel);
    const rows = [['GoalLine', 'Goal'], ['StartLine', 'Start weight'], ['LatestLine', 'Latest weigh in'], ['CheckinLine', 'On their last check in'], ['ChangeLine', 'Since the start'], ['AverageLine', 'Four week average'], ['ToGoLine', 'Still to go'], ['ReadLine', 'How to read it']];
    el.replaceChildren(...rows.filter(([f]) => p[f] || f !== 'CheckinLine').map(([f, label]) => {
      const d = mk('div');
      d.appendChild(mk('dt', '', label));
      d.appendChild(p[f] ? val('dd', '', p[f], 'place', w, f) : mk('dd', 'is-none', f === 'StartLine' ? 'Not set' : 'No weigh in yet'));
      return d;
    }));
  });
  draw('cweekly', (el) => {
    const s = status('weighins', 'place');
    if (!P.sel) { el.replaceChildren(); return; }
    if (s !== 'ok') return notReady(el, s);
    const pts = dash.data('weighins').data.filter((r) => r.Client === P.sel);
    const p = dash.data('place').data.find((x) => x.Client === P.sel) || {};
    const c = (dash.data('clients').data || []).find((x) => x.Client === P.sel) || {};
    msg(el, pts.length ? 'none' : 'empty');
    if (!pts.length) { el.replaceChildren(); return; }
    const W = Math.max(260, el.clientWidth || 420), H = 250, m = {t: 22, r: 18, b: 40, l: 40};
    const all = [{Week: 0, Kg: c['Start weight'], start: true}].filter((d) => typeof d.Kg === 'number').concat(pts);
    const lo = d3.min(all, (d) => d.Kg), hi = d3.max(all, (d) => d.Kg), pad = Math.max(0.6, (hi - lo) * 0.25);
    const x = d3.scaleLinear([0, Math.max(p.WeekOf || 8, d3.max(pts, (d) => d.Week))], [m.l, W - m.r]);
    const y = d3.scaleLinear([lo - pad, hi + pad], [H - m.b, m.t]).nice(5);
    const svg = d3.create('svg').attr('viewBox', '0 0 ' + W + ' ' + H).attr('role', 'img').attr('aria-label', 'Weigh ins by week for ' + P.sel + ', from ' + all[0].Kg + ' to ' + all[all.length - 1].Kg + ' kg');
    svg.append('g').attr('transform', 'translate(' + m.l + ',0)').call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r))).call((g) => g.select('.domain').remove());
    svg.append('g').attr('transform', 'translate(0,' + (H - m.b) + ')').call(d3.axisBottom(x).ticks(Math.min(12, p.WeekOf || 8)).tickFormat((d) => (d === 0 ? 'Start' : d)).tickSize(0).tickPadding(8)).call((g) => g.select('.domain').remove());
    svg.append('text').attr('x', (m.l + W - m.r) / 2).attr('y', H - 4).attr('text-anchor', 'middle').text('Week of the block');
    svg.append('path').datum(all).attr('fill', 'none').attr('stroke', RED).attr('stroke-width', 2.5).attr('d', d3.line((d) => x(d.Week), (d) => y(d.Kg)));
    const g = svg.selectAll('g.pt').data(all).join('g').attr('transform', (d) => 'translate(' + x(d.Week) + ',' + y(d.Kg) + ')');
    g.append('circle').attr('r', 4.5).attr('fill', (d) => (d.start ? GREY : RED));
    g.append('text').attr('y', -10).attr('text-anchor', (d) => (d.Week === 0 ? 'start' : 'middle')).attr('class', 'ppt-ptlabel').text((d) => d.Kg);
    el.replaceChildren(svg.node());
  });

  /* Last 14 days, one line per client */
  const dayCells = (rows) => rows.map((r) => {
    const i = mk('i', 'ppt-day d-' + r.State.toLowerCase());
    i.title = r.Day + ': ' + ({Trained: 'trained', Full: 'logged, ' + (r.Score || 'full'), Part: 'logged' + (r.Score ? ', ' + r.Score : ''), Missed: 'nothing in', Rest: 'rest day', Open: 'nothing in yet', Before: 'before the block'})[r.State];
    return i;
  });
  draw('strip', (el) => {
    const s = status('strip', 'consist');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('strip').data, all = dash.data('consist').data;
    msg(el, all.length ? 'none' : 'empty');
    const out = [];
    const first = rows.length ? rows.filter((r) => r.Client === rows[0].Client) : [];
    const head = mk('div', 'ppt-srow ppt-srow-head');
    head.appendChild(mk('span', 'ppt-sname', ''));
    const hd = mk('span', 'ppt-sdays');
    first.forEach((r, i) => hd.appendChild(mk('b', i === first.length - 1 ? 'is-today' : '', r.Day.charAt(0))));
    head.append(hd, mk('span', 'ppt-spct', ''));
    out.push(head);
    [['Rugby', 'Rugby squad, workouts'], ['', 'Fat loss and recomp, daily logs']].forEach(([type, label]) => {
      const list = all.filter((c) => (type === 'Rugby') === (c.Type === 'Rugby')).sort((a, b) => (a.Pct == null ? 101 : a.Pct) - (b.Pct == null ? 101 : b.Pct) || a.Client.localeCompare(b.Client));
      if (!list.length) return;
      out.push(mk('div', 'ppt-sgroup', label));
      list.forEach((c) => {
        const w = 'Client=' + enc(c.Client);
        const row = mk('button', 'ppt-srow');
        row.type = 'button';
        row.setAttribute('aria-label', c.Client + ', ' + c.Done + ' of ' + c.Due + ' days in the last 14');
        row.appendChild(val('span', 'ppt-sname', c.Client, 'consist', w, 'Client'));
        const days = mk('span', 'ppt-sdays');
        days.append(...dayCells(rows.filter((r) => r.Client === c.Client)));
        const pct = mk('span', 'ppt-spct' + (c.Pct == null ? '' : c.Pct >= 70 ? ' is-good' : c.Pct < 50 ? ' is-bad' : ''));
        pct.appendChild(val('b', '', c.Done, 'consist', w, 'Done'));
        pct.append(' of ');
        pct.appendChild(val('span', '', c.Due, 'consist', w, 'Due'));
        row.append(days, pct);
        row.addEventListener('click', () => P.open(c.Client));
        out.push(row);
      });
    });
    el.replaceChildren(...out);
  });

  /* ---- Added 28 December 2026: rings, muscle map, fat loss page and the training pictures.
     Green is done or at the standard. Red is work lifted. Peach is under 70 percent or needs a look. ---- */
  const INK = 'var(--color-fg)', SOFT = 'var(--pl-soft)', DEEP = '#24704F';
  const tint = (c) => 'color-mix(in srgb, ' + c + ' 17%, transparent)';
  const ringSvg = (list, size, label) => {
    const s = d3.create('svg').attr('viewBox', '0 0 ' + size + ' ' + size);
    if (label) s.attr('role', 'img').attr('aria-label', label); else s.attr('aria-hidden', 'true');
    list.forEach(({r, w, p, c, t}) => {
      s.append('circle').attr('cx', size / 2).attr('cy', size / 2).attr('r', r).attr('fill', 'none').style('stroke', t || tint(c)).attr('stroke-width', w);
      const q = Math.max(0, Math.min(1, p || 0)), len = 2 * Math.PI * r;
      if (q > 0) s.append('circle').attr('cx', size / 2).attr('cy', size / 2).attr('r', r).attr('fill', 'none').style('stroke', c).attr('stroke-width', w).attr('stroke-linecap', 'round').attr('stroke-dasharray', (len * q).toFixed(1) + ' ' + (len + 1).toFixed(1)).attr('transform', 'rotate(-90 ' + size / 2 + ' ' + size / 2 + ')');
    });
    return s.node();
  };
  const ringBox = (o, size, label, big, small, cls) => {
    const b = mk('div', 'pl-ringbox' + (cls ? ' ' + cls : ''));
    const mid = mk('div', 'pl-ringmid');
    if (big != null) mid.appendChild(mk('b', '', big));
    if (small) mid.appendChild(mk('span', '', small));
    b.append(ringSvg([o], size, label), mid);
    return b;
  };
  const three = (list, label) => ringSvg(list.map(([p, c], i) => ({r: 128 - i * 32, w: 27, p, c})), 300, label);
  const row0 = (id) => { const d = dash.data(id); return d.status === 'ok' && d.data ? d.data[0] || {} : {}; };
  const barRow = (name, frac, right, color, onOpen) => {
    const row = mk(onOpen ? 'button' : 'div', 'pl-bar');
    if (onOpen) { row.type = 'button'; row.addEventListener('click', onOpen); }
    row.appendChild(name);
    const t = mk('span', 'pl-track'), f = mk('i');
    f.style.width = (Math.max(0, Math.min(1, frac)) * 100).toFixed(1) + '%';
    if (color) f.style.background = color;
    t.appendChild(f);
    row.append(t, right);
    return row;
  };
  const kilos = (v) => d3.format(',')(Math.round(v));
  const tonnes = (kg) => (kg / 1000).toFixed(1) + ' t';

  draw('one', (el) => {
    const d = dash.data(el.dataset.source);
    if (d.status !== 'ok' || !d.data || !d.data[0]) { el.textContent = ''; el.classList.toggle('dash-skeleton', d.status === 'loading'); return; }
    el.classList.remove('dash-skeleton');
    const v = d.data[0][el.dataset.field], f = el.dataset.fmt;
    el.textContent = v == null ? '0' : f === 'int' ? kilos(v) : f === 'pct' ? v + '%' : f === 't1' ? Number(v).toFixed(1) + ' t' : f === 'f1' ? Number(v).toFixed(1) : String(v);
  });
  draw('rings', (el) => {
    const s = status('training', 'summary');
    if (s !== 'ok') return notReady(el, s);
    msg(el, 'none');
    const t = row0('training'), q = row0('summary');
    el.replaceChildren(three([[(t.Pct || 0) / 100, GREEN], [(q.adherence || 0) / 100, CORAL], [q.active ? q.logged / q.active : 0, INK]],
      (t.Pct || 0) + ' percent of days done, ' + (q.adherence == null ? 'no' : q.adherence + ' percent') + ' plan days, ' + q.logged + ' of ' + q.active + ' in today'));
  });

  /* The body: a grey figure with every trained muscle laid over it, brighter the more sets it had. */
  const BODY = {"front":{"w":418,"h":788,"m":{"chest":[24,24,370,740,0,0],"obliques":[24,24,370,740,374,0],"abs":[24,24,370,740,748,0],"biceps":[24,24,370,740,0,744],"triceps":[24,24,370,740,374,744],"trapezius":[24,24,370,740,748,744],"deltoids":[24,24,370,740,0,1488],"adductors":[24,24,370,740,374,1488],"quadriceps":[24,24,370,740,748,1488],"calves":[24,24,370,740,0,2232],"forearm":[24,24,370,740,374,2232]}},"back":{"w":419,"h":788,"m":{"trapezius":[24,24,371,740,748,2232],"deltoids":[24,24,371,740,0,2976],"upper-back":[24,24,371,740,375,2976],"triceps":[24,24,371,740,750,2976],"lower-back":[24,24,371,740,0,3720],"forearm":[24,24,371,740,375,3720],"gluteal":[24,24,371,740,750,3720],"adductors":[24,24,371,740,0,4464],"hamstring":[24,24,371,740,375,4464],"calves":[24,24,371,740,750,4464]}}};
  const ATLAS = [1200, 5204];
  const figure = (side, rows) => {
    const B = BODY[side], top = d3.max(rows, (r) => r.Sets) || 1;
    const box = mk('div', 'pl-body is-' + side);
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', (side === 'front' ? 'Front' : 'Back') + ' of the body with the trained muscles lit up');
    rows.forEach((r) => {
      const m = B.m[r.Key], q = r.Sets / top;
      if (!m || q <= 0.1) return;
      const [x, y, w, h, ax, ay] = m, i = mk('i');
      i.style.left = ((x / B.w) * 100).toFixed(3) + '%'; i.style.top = ((y / B.h) * 100).toFixed(3) + '%';
      i.style.width = ((w / B.w) * 100).toFixed(3) + '%'; i.style.height = ((h / B.h) * 100).toFixed(3) + '%';
      i.style.backgroundSize = ((ATLAS[0] / w) * 100).toFixed(3) + '% ' + ((ATLAS[1] / h) * 100).toFixed(3) + '%';
      i.style.backgroundPosition = ((ax / (ATLAS[0] - w)) * 100).toFixed(3) + '% ' + ((ay / (ATLAS[1] - h)) * 100).toFixed(3) + '%';
      i.style.opacity = (0.24 + 0.76 * q).toFixed(2);
      i.title = r.Muscle + ', ' + r.Sets + ' sets';
      box.appendChild(i);
    });
    return box;
  };
  draw('musclemap', (el) => {
    const who = el.dataset.who === 'sel' ? P.sel : 'All';
    if (!who) { el.replaceChildren(); return; }
    const s = status('muscles');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('muscles').data.filter((r) => r.Client === who);
    const lone = el.closest('#tr-body');
    if (lone) lone.classList.toggle('ppt-gone', !rows.length);
    msg(el, rows.length ? 'none' : 'empty');
    const list = mk('div', 'pl-mlist');
    rows.slice(0, 8).forEach((r) => {
      const w = 'Client=' + enc(who) + '&Key=' + enc(r.Key), d = mk('div', 'pl-m'), t = mk('div', 'pl-m-top'), b = mk('span', 'pl-track'), f = mk('i');
      t.append(val('span', '', r.Muscle, 'muscles', w, 'Muscle'), val('b', '', r.Sets, 'muscles', w, 'Sets'));
      f.style.width = ((r.Sets / rows[0].Sets) * 100).toFixed(1) + '%';
      b.appendChild(f); d.append(t, b); list.appendChild(d);
    });
    el.classList.toggle('is-none', !rows.length);
    el.replaceChildren(figure('front', rows), figure('back', rows), list);
  });

  /* Upright bars that stretch with the card */
  const columns = (items, o = {}) => {
    const top = d3.max(items, (d) => d.v) || 1, box = mk('div', 'pl-columns');
    if (o.label) { box.setAttribute('role', 'img'); box.setAttribute('aria-label', o.label); }
    items.forEach((d) => {
      const c = mk('div', 'pl-col' + (d.cls ? ' ' + d.cls : '')), area = mk('div', 'pl-col-a'), b = mk('i');
      b.style.height = d.v ? Math.max(4, (d.v / top) * 100).toFixed(1) + '%' : '6px';
      if (!d.v) b.className = 'is-zero';
      if (d.t && (o.all || d.v === top)) area.appendChild(mk('b', '', d.t));
      area.appendChild(b);
      c.append(area, mk('span', '', d.l));
      if (d.tip) c.title = d.tip;
      box.appendChild(c);
    });
    return box;
  };
  draw('volume', (el) => {
    const s = status('days14');
    if (s !== 'ok') return notReady(el, s);
    msg(el, 'none');
    const rows = dash.data('days14').data;
    el.replaceChildren(columns(rows.map((r) => ({v: r.Kg, l: r.Day.charAt(0), t: (r.Kg / 1000).toFixed(1) + 't', tip: r.Day + ': ' + (r.Sessions ? kilos(r.Kg) + ' kg in ' + r.Sessions + (r.Sessions === 1 ? ' session' : ' sessions') : 'nothing logged')})), {label: 'Kilos lifted per day over the last 14 days'}));
  });
  draw('trend', (el) => {
    const t = row0('training');
    if (t.Change == null) { el.textContent = ''; el.className = 'pl-trend is-off'; return; }
    el.className = 'pl-trend ' + (t.Change >= 0 ? 'is-up' : 'is-down');
    el.textContent = 'Last week ' + (t.Change >= 0 ? 'up ' : 'down ') + Math.abs(t.Change) + '%';
    el.title = kilos(t.KgWeek) + ' kg last week, ' + kilos(t.KgBefore) + ' kg the week before';
  });
  const FEEL = ['Energy', 'Sleep', 'Hunger', 'Stress'];
  draw('feel', (el) => {
    const s = status('feel');
    if (s !== 'ok') return notReady(el, s);
    const r = row0('feel');
    msg(el, r.Checkins ? 'none' : 'empty');
    if (!r.Checkins) { el.replaceChildren(); return; }
    const box = mk('div', 'pl-f4');
    FEEL.forEach((k) => {
      const d = mk('div', 'pl-f'), segs = mk('div', 'pl-segs'), v = mk('div', 'pl-f-v'), n = val('b', '', r[k] == null ? 'None' : r[k].toFixed(1), 'feel', null, k);
      n.setAttribute('data-row', '0');
      v.append(n, mk('span', '', 'of 5'));
      for (let q = 0; q < 5; q += 1) { const g = mk('i'); g.style.setProperty('--p', Math.round(Math.max(0, Math.min(1, (r[k] || 0) - q)) * 100) + '%'); segs.appendChild(g); }
      d.append(mk('span', 'pl-f-l', k), v, segs);
      box.appendChild(d);
    });
    const wk = mk('div', 'pl-week');
    wk.appendChild(ringBox({r: 84, w: 17, p: (r.Rating || 0) / 10, c: RED}, 200, 'Average week ' + (r.Rating == null ? 'not rated' : r.Rating + ' out of 10'), r.Rating == null ? 'None' : r.Rating, 'week, of 10'));
    if (r.Best) {
      const p = mk('p', 'pl-week-s');
      p.append('Best: ', val('b', '', r.Best, 'feel', null, 'Best'), ', ' + r.BestRating + '.');
      if (r.Lowest) p.append(' Lowest: ', val('b', '', r.Lowest, 'feel', null, 'Lowest'), ', ' + r.LowestRating + '.');
      wk.appendChild(p);
    }
    el.replaceChildren(wk, box);
  });
  draw('strongest', (el) => {
    const s = status('lifts');
    if (s !== 'ok') return notReady(el, s);
    const all = dash.data('lifts').data.filter((l) => l.Me !== 'Yes');
    const cols = ['Squat', 'Bench', 'Deadlift'].map((k) => [k, all.filter((l) => l['Best' + k] != null).sort((a, z) => z['Best' + k] - a['Best' + k]).slice(0, 4)]).filter(([, l]) => l.length);
    msg(el, cols.length ? 'none' : 'empty');
    el.replaceChildren(...cols.map(([k, list]) => {
      const c = mk('div', 'pl-liftcol');
      c.appendChild(mk('h3', 'pl-h4', k));
      list.forEach((l, i) => {
        const w = 'Client=' + enc(l.Client), right = mk('span', 'pl-bar-r');
        const n = mk('b'); n.append(val('span', '', l['Best' + k], 'lifts', w, 'Best' + k), ' kg'); right.appendChild(n);
        if (l['Gain' + k] > 0) { const g = mk('span', 'pl-up'); g.append('+', val('span', '', l['Gain' + k], 'lifts', w, 'Gain' + k)); right.appendChild(g); }
        c.appendChild(barRow(val('span', 'pl-bar-n', l.Client, 'lifts', w, 'Client'), l['Best' + k] / list[0]['Best' + k], right, i ? null : 'var(--ppt-red)', () => P.openAt(l.Client, 'tr')));
      });
      return c;
    }));
  });

  /* Fat loss page */
  draw('fatrings', (el) => {
    const s = status('training', 'summary', 'tickrate');
    if (s !== 'ok') return notReady(el, s);
    msg(el, 'none');
    const t = row0('training'), q = row0('summary'), rate = (k) => dash.data('tickrate').data.find((r) => r.Item === k);
    const h = rate('Weekly habit'), st = rate('Steps') || rate('Water');
    const list = [['Days logged', t.FatPct, GREEN, t.FatDone + ' of ' + t.FatDue], ['Plan days', q.adherence, CORAL, 'this week'], ['Weekly habit', h ? h.Pct : null, INK, h ? h.Done + ' of ' + h.Logged + ' logs' : ''], [st ? st.Item : 'Steps', st ? st.Pct : null, PEACH, st ? st.Done + ' of ' + st.Logged + ' logs' : '']];
    el.replaceChildren(...list.map(([l, v, c, sub]) => {
      const d = mk('div', 'pl-r4');
      d.append(ringBox({r: 80, w: 20, p: (v || 0) / 100, c}, 200, l + ' ' + (v == null ? 'none yet' : v + ' percent'), v == null ? '0' : v + '%'), mk('b', '', l), mk('span', '', sub));
      return d;
    }));
  });
  draw('tickrate', (el) => {
    const s = status('tickrate');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('tickrate').data;
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((r) => {
      const w = 'Item=' + enc(r.Item), d = mk('div', 'pl-m'), t = mk('div', 'pl-m-top'), n = mk('span', 'pl-m-r'), b = mk('span', 'pl-track'), f = mk('i');
      n.append(val('b', '', r.Pct, 'tickrate', w, 'Pct'), mk('b', '', '%'), ', ', val('span', '', r.Done, 'tickrate', w, 'Done'), ' of ', val('span', '', r.Logged, 'tickrate', w, 'Logged'));
      t.append(val('span', '', r.Item, 'tickrate', w, 'Item'), n);
      f.style.width = r.Pct + '%'; f.style.background = r.Pct >= 70 ? GREEN : PEACH;
      b.appendChild(f); d.append(t, b);
      return d;
    }));
  });
  draw('planweeks', (el) => {
    const s = status('planweeks', 'blocks');
    if (s !== 'ok') return notReady(el, s);
    const all = dash.data('planweeks').data, names = [...new Set(all.map((r) => r.Client))];
    msg(el, names.length ? 'none' : 'empty');
    if (!names.length) { el.replaceChildren(); return; }
    const n = Math.max(d3.max(all, (r) => r.Weeks || 0), d3.max(all, (r) => r.Week));
    el.style.setProperty('--n', n);
    const head = mk('div', 'pl-wk pl-wk-h');
    head.appendChild(mk('span', '', ''));
    for (let i = 1; i <= n; i += 1) head.appendChild(mk('span', '', 'W' + i));
    el.replaceChildren(head, ...names.map((name) => {
      const row = mk('button', 'pl-wk');
      row.type = 'button';
      row.appendChild(mk('b', '', name));
      for (let i = 1; i <= n; i += 1) {
        const r = all.find((x) => x.Client === name && x.Week === i), w = 'Client=' + enc(name) + '&Week=' + i;
        const c = r && r.Pct != null ? val('span', r.Pct >= 70 ? 'is-good' : 'is-low', r.Pct + '%', 'planweeks', w, 'Pct') : mk('span', r ? 'is-none' : '', r ? '0 logs' : '');
        if (r) c.title = name + ', week ' + i + ': ' + r.Logged + ' of ' + r.Days + ' days logged';
        row.appendChild(c);
      }
      row.addEventListener('click', () => P.openAt(name, 'lg'));
      return row;
    }));
  });

  /* A weight line with the goal as a dashed line */
  const weightLine = (el, pts, goal, H) => {
    const W = Math.max(240, el.clientWidth || 420), m = {t: 26, r: 26, b: 28, l: 12};
    const near = goal != null && Math.abs(goal - d3.mean(pts, (p) => p.Kg)) <= 4;
    const v = pts.map((p) => p.Kg).concat(near ? [goal] : []), lo = d3.min(v), hi = d3.max(v), pad = Math.max(0.5, (hi - lo) * 0.2);
    const at = (d) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
    const x = d3.scaleLinear([at(pts[0].Date), Math.max(at(pts[pts.length - 1].Date), at(pts[0].Date) + 864e5)], [m.l + 12, W - m.r]);
    const y = d3.scaleLinear([lo - pad, hi + pad], [H - m.b, m.t]);
    const s = d3.create('svg').attr('viewBox', '0 0 ' + W + ' ' + H).attr('height', H).attr('role', 'img').attr('aria-label', 'Morning weight from ' + pts[0].Kg + ' kg to ' + pts[pts.length - 1].Kg + ' kg');
    const X = (p) => x(at(p.Date)), Y = (p) => y(p.Kg);
    if (near) {
      s.append('line').attr('x1', 0).attr('x2', W).attr('y1', y(goal)).attr('y2', y(goal)).attr('stroke', GREEN).attr('stroke-width', 2.5).attr('stroke-dasharray', '3 7').attr('stroke-linecap', 'round');
      s.append('text').attr('x', W).attr('y', y(goal) - 9).attr('text-anchor', 'end').attr('class', 'pl-t-ink').text('Goal ' + goal + ' kg');
    }
    if (pts.length > 1) {
      s.append('path').datum(pts).attr('fill', RED).attr('opacity', 0.1).attr('d', d3.area(X, H - m.b, Y).curve(d3.curveMonotoneX));
      s.append('path').datum(pts).attr('fill', 'none').attr('stroke', RED).attr('stroke-width', 3).attr('stroke-linecap', 'round').attr('d', d3.line(X, Y).curve(d3.curveMonotoneX));
    }
    const last = pts.length - 1;
    s.append('g').selectAll('circle').data(pts).join('circle').attr('cx', X).attr('cy', Y).attr('r', (p, i) => (i === last ? 6 : 3.5)).attr('fill', RED).append('title').text((p) => p.Day + ', ' + p.Kg + ' kg');
    const low = d3.minIndex(pts, (p) => p.Kg), high = d3.maxIndex(pts, (p) => p.Kg);
    [...new Set([0, low, high, last])].filter((i) => i === 0 || i === last || (Math.abs(X(pts[i]) - X(pts[0])) > 46 && Math.abs(X(pts[i]) - X(pts[last])) > 46)).forEach((i) => {
      s.append('text').attr('x', Math.min(W - 18, Math.max(18, X(pts[i])))).attr('y', Y(pts[i]) + (i === low && i !== high ? 24 : -14)).attr('text-anchor', 'middle').attr('class', 'pl-t-ink').text(pts[i].Kg);
    });
    const ticks = pts.length > 5 && W > 300 ? [0, Math.round(last / 2), last] : last ? [0, last] : [0];
    ticks.forEach((i) => s.append('text').attr('x', Math.min(W - 22, Math.max(22, X(pts[i])))).attr('y', H - 5).attr('text-anchor', 'middle').text(pts[i].Day.slice(4)));
    return s.node();
  };
  draw('mornings', (el) => {
    const s = status('mornings', 'clients');
    if (s !== 'ok') { el.replaceChildren(); return; }
    const by = d3.group(dash.data('mornings').data, (r) => r.Client);
    const names = [...by.keys()].filter((n) => by.get(n).length >= 4).sort((a, b) => by.get(b).length - by.get(a).length);
    msg(el, names.length ? 'none' : 'empty');
    el.replaceChildren(...names.map((n) => {
      const c = dash.data('clients').data.find((x) => x.Client === n) || {}, card = mk('button', 'pl-inner pl-morning');
      card.type = 'button';
      const h = mk('div', 'ppt-cardhead');
      h.append(mk('h3', 'pl-h4', n + ', morning weight'), mk('span', 'pl-rt', typeof c['Target weight'] === 'number' ? 'Goal ' + c['Target weight'] + ' kg' : ''));
      const ch = mk('div', 'pl-line');
      card.append(h, ch);
      card.addEventListener('click', () => P.openAt(n, 'wt'));
      return card;
    }));
    [...el.children].forEach((card, i) => { const ch = card.querySelector('.pl-line'), n = names[i], c = dash.data('clients').data.find((x) => x.Client === n) || {}; ch.replaceChildren(weightLine(ch, by.get(n), typeof c['Target weight'] === 'number' ? c['Target weight'] : null, 190)); });
  });

  /* Rugby page */
  draw('kgplayers', (el) => {
    const s = status('kg14');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('kg14').data.filter((r) => r.Type === 'Rugby').sort((a, z) => z.Kg - a.Kg || z.Sessions - a.Sessions || a.Client.localeCompare(z.Client));
    msg(el, rows.length ? 'none' : 'empty');
    const top = rows.length ? rows[0].Kg || 1 : 1;
    el.replaceChildren(...rows.map((r) => {
      const w = 'Client=' + enc(r.Client), right = mk('span', 'pl-bar-r');
      if (r.Sessions) { const b = mk('b'); b.append(val('span', '', kilos(r.Kg), 'kg14', w, 'Kg'), ' kg'); right.append(b, ', ', val('span', '', r.Sessions, 'kg14', w, 'Sessions'), r.Sessions === 1 ? ' session' : ' sessions'); }
      else right.append('Nothing yet');
      return barRow(val('span', 'pl-bar-n', r.Client, 'kg14', w, 'Client'), r.Kg / top, right, null, () => P.openAt(r.Client, 'tr'));
    }));
  });
  const RADAR = [['Bench press', 'Bench'], ['Bench press relative', 'Bench, size'], ['Back squat', 'Squat'], ['Back squat relative', 'Squat, size'], ['10 m sprint', '10 m'], ['40 m sprint', '40 m'], ['Bronco', 'Bronco']];
  const radarSvg = (rows, name) => {
    const N = RADAR.length, R = 100, cx = 200, cy = 158;
    const pt = (i, k) => [cx + R * k * Math.sin((2 * Math.PI * i) / N), cy - R * k * Math.cos((2 * Math.PI * i) / N)];
    const poly = (ks) => ks.map((k, i) => pt(i, k).map((v) => v.toFixed(1)).join(',')).join(' ');
    const ks = RADAR.map(([t]) => {
      const r = rows.find((x) => x.Test === t);
      if (!r || r.Status === 'Not tested' || r.Status === 'Check timing' || !r.Target) return 0;
      const got = r.Retest != null ? r.Retest : r.Week1;
      return got ? Math.min(1.25, r.Better === 'Lower' || /sprint|Bronco/.test(t) ? r.Target / got : got / r.Target) : 0;
    });
    const s = d3.create('svg').attr('viewBox', '0 0 400 306').attr('role', 'img').attr('aria-label', name + ': test results against the standard for his position. The dashed line is the standard.');
    [0.35, 0.68, 1.25].forEach((k) => s.append('polygon').attr('points', poly(Array(N).fill(k))).attr('fill', 'none').style('stroke', 'var(--color-border-line)').attr('stroke-width', 1.5));
    s.append('polygon').attr('points', poly(ks)).attr('fill', RED).attr('fill-opacity', 0.2).attr('stroke', RED).attr('stroke-width', 3.5).attr('stroke-linejoin', 'round');
    s.append('polygon').attr('points', poly(Array(N).fill(1))).attr('fill', 'none').style('stroke', INK).attr('stroke-width', 2.2).attr('stroke-dasharray', '4 6');
    RADAR.forEach(([, l], i) => {
      if (ks[i]) { const a = pt(i, ks[i]); s.append('circle').attr('cx', a[0]).attr('cy', a[1]).attr('r', 5).attr('fill', RED); }
      const b = pt(i, 1.44);
      s.append('text').attr('x', b[0]).attr('y', b[1] + (i === 0 ? 2 : 5)).attr('text-anchor', Math.abs(b[0] - cx) < 24 ? 'middle' : b[0] > cx ? 'start' : 'end').attr('class', ks[i] ? 'pl-t-ink' : '').text(l);
    });
    return s.node();
  };
  draw('radars', (el) => {
    const s = status('bench', 'benchscore');
    if (s !== 'ok') { el.replaceChildren(); return; }
    const bench = dash.data('bench').data;
    const rows = dash.data('benchscore').data.filter((r) => r.Scored > 0 && !ME.includes(r.Client)).sort((a, z) => z.OnTarget - a.OnTarget || z.Scored - a.Scored);
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((r) => {
      const w = 'Client=' + enc(r.Client), mine = bench.filter((x) => x.Client === r.Client), card = mk('button', 'pl-inner pl-radar');
      card.type = 'button';
      const h = mk('div', 'ppt-cardhead');
      h.append(val('h3', 'pl-h4', r.Client, 'benchscore', w, 'Client'), mk('span', 'pl-rt', (mine[0] || {}).Position || ''));
      const f = mk('p', 'pl-radar-f'), b = mk('b');
      b.append(val('span', '', r.OnTarget, 'benchscore', w, 'OnTarget'), ' of ', val('span', '', r.Scored, 'benchscore', w, 'Scored'));
      f.append(b, ' at the standard');
      card.append(h, radarSvg(mine, r.Client), f);
      card.addEventListener('click', () => P.openAt(r.Client, 'tr'));
      return card;
    }));
  });

  /* From the first log to the best: a dot at each end */
  const slopes = (rows, withName) => {
    const lo = d3.min(rows, (r) => r.From) * 0.8, hi = d3.max(rows, (r) => r.To), pos = (v) => ((v - lo) / (hi - lo)) * 100;
    return rows.map((r) => {
      const w = 'Client=' + enc(r.Client) + '&Lift=' + enc(r.Lift), row = mk(withName ? 'button' : 'div', 'pl-slope');
      if (withName) { row.type = 'button'; row.addEventListener('click', () => P.openAt(r.Client, 'tr')); }
      const who = mk('span', 'pl-slope-n'), sub = mk('span');
      sub.append(withName ? r.Lift + ', ' : '', val('span', '', r.From, 'added', w, 'From'), ' to ', val('span', '', r.To, 'added', w, 'To'), ' kg');
      who.append(val('b', '', withName ? r.Client : r.Lift, 'added', w, withName ? 'Client' : 'Lift'), sub);
      const t = mk('span', 'pl-slope-t'), i = mk('i');
      i.style.left = pos(r.From).toFixed(1) + '%'; i.style.right = (100 - pos(r.To)).toFixed(1) + '%';
      t.appendChild(i);
      const g = mk('b', 'pl-slope-g');
      g.append('+', val('span', '', r.Gain, 'added', w, 'Gain'));
      row.append(who, t, g);
      return row;
    });
  };
  draw('added', (el) => {
    const s = status('added');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('added').data;
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...(rows.length ? slopes(rows.slice(0, 8), true) : []));
  });
  draw('cadded', (el) => {
    if (!P.sel) { el.replaceChildren(); return; }
    const s = status('added');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('added').data.filter((r) => r.Client === P.sel);
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...(rows.length ? slopes(rows, false) : []));
  });
  draw('ckg', (el) => {
    if (!P.sel) { el.replaceChildren(); return; }
    const s = status('kgweeks');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('kgweeks').data.filter((r) => r.Client === P.sel);
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...(rows.length ? [columns(rows.map((r, i) => ({v: r.Kg, l: r.Label, t: r.Kg ? tonnes(r.Kg) : 'No kilos', cls: i === rows.length - 1 ? 'is-now' : 'is-old', tip: kilos(r.Kg) + ' kg in ' + r.Sessions + (r.Sessions === 1 ? ' session' : ' sessions')})), {all: true, label: 'Kilos lifted per week by ' + P.sel})] : []));
  });

  /* Where a client stands between the start weight and the goal */
  const goalBar = (r) => {
    const w = 'Client=' + enc(r.Client), box = mk('div', 'pl-goal'), top = mk('div', 'pl-goal-top'), n = mk('b'), t = mk('span', 'pl-track'), f = mk('i'), sub = mk('div', 'pl-goal-s');
    n.append(val('span', '', r.NowKg, 'lost', w, 'NowKg'), ' kg');
    top.appendChild(n);
    if (r.GoalKg != null) { const g = mk('span'); g.append('goal ', val('span', '', r.GoalKg, 'lost', w, 'GoalKg'), ' kg'); top.appendChild(g); }
    f.style.width = Math.max(r.Pct ? 4 : 0, r.Pct || 0) + '%';
    t.appendChild(f);
    sub.append('Started ', val('span', '', r.StartKg, 'lost', w, 'StartKg'), ' kg' + (r.LostKg === 0 ? ', level' : ', ' + Math.abs(r.LostKg) + ' kg ' + (r.LostKg > 0 ? 'down' : 'up')));
    box.append(top, t, sub);
    return box;
  };
  draw('goals', (el) => {
    const s = status('lost');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('lost').data.filter((r) => r.Phase === 'Running' && r.Type !== 'Rugby' && r.Pct != null).sort((a, z) => z.Pct - a.Pct);
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((r) => {
      const b = mk('button', 'pl-goalcard'), h = mk('span', 'pl-goalcard-h');
      b.type = 'button';
      h.append(face(r.Client, stateFor(r.Client), '', false), mk('b', '', r.Client));
      b.append(h, goalBar(r));
      b.addEventListener('click', () => P.open(r.Client));
      return b;
    }));
  });

  /* Blocks that end first, as rings that close */
  draw('ending', (el) => {
    const s = status('place', 'money', 'blocks');
    if (s !== 'ok') { el.replaceChildren(); return; }
    const money = dash.data('money').data;
    const rows = dash.data('place').data.filter((p) => p.Me !== 'Yes' && p.Phase === 'Running' && p.DaysLeft != null && p.DaysLeft <= 21).sort((a, z) => a.DaysLeft - z.DaysLeft);
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((p) => {
      const w = 'Client=' + enc(p.Client), m = money.find((x) => x.Client === p.Client) || {}, card = mk('div', 'pl-end'), bl = (dash.data('blocks').data || []).find((x) => x.Client === p.Client) || {}, over = !!bl.EndsDate && pptIso(pptDay0()) > bl.EndsDate;
      const c = p.DaysLeft <= 7 ? RED : CORAL;
      const box = ringBox({r: 108, w: 24, p: p.DayOf ? 1 - Math.max(0, p.DaysLeft) / p.DayOf : 1, c, t: SOFT}, 260, p.Client + ', ' + p.DaysLeft + ' days left', Math.max(0, p.DaysLeft), p.DaysLeft === 1 ? 'day left' : 'days left');
      const info = mk('div', 'pl-end-i'), a = mk('div'), b = mk('div');
      a.append(val('b', '', p.Client, 'place', w, 'Client'), mk('span', '', (over ? 'Ended ' : 'Ends ') + String(bl.Ends || '').replace(/^\w+ /, '').replace(/ \d{4}$/, '')));
      b.append(mk('b', '', m.Price > 0 ? m.Price + ' BD' : 'Free'), mk('span', '', m.Renewal === 'Free proof' ? 'Free proof client' : m.Renewal || 'Not asked'));
      info.append(a, b);
      const go = mk('button', 'ppt-btn ppt-btn-line', 'Plan the next block');
      go.type = 'button';
      go.addEventListener('click', () => P.openAt(p.Client, 'ov'));
      card.append(box, info, go);
      return card;
    }));
  });

  /* One client: rings, morning weight and the ticks day by day */
  draw('crings', (el) => {
    if (!P.sel) { el.replaceChildren(); return; }
    const s = status('consist', 'place', 'benchscore', 'planweeks', 'ticks');
    if (s !== 'ok') return notReady(el, s);
    const get = (id) => dash.data(id).data.find((x) => x.Client === P.sel), c = get('consist'), p = get('place') || {}, b = get('benchscore'), w = 'Client=' + enc(P.sel);
    const rugby = p.Type === 'Rugby', list = [];
    if (c && c.Due) list.push([c.Done / c.Due, GREEN, rugby ? 'Training days' : 'Days logged', [val('span', '', c.Done, 'consist', w, 'Done'), ' of ', val('span', '', c.Due, 'consist', w, 'Due')]]);
    if (rugby && b && b.Scored) list.push([b.OnTarget / b.Scored, CORAL, 'Tests at standard', [val('span', '', b.OnTarget, 'benchscore', w, 'OnTarget'), ' of ', val('span', '', b.Scored, 'benchscore', w, 'Scored')]]);
    if (!rugby) {
      const wk = dash.data('planweeks').data.filter((r) => r.Client === P.sel && r.Pct != null).slice(-1)[0];
      if (wk) list.push([wk.Pct / 100, CORAL, 'Plan days, week ' + wk.Week, [val('span', '', wk.Pct + '%', 'planweeks', w + '&Week=' + wk.Week, 'Pct')]]);
    }
    if (p.Day != null && p.DayOf) list.push([p.Day / p.DayOf, INK, 'Block', ['Day ', val('span', '', p.Day, 'place', w, 'Day'), ' of ', val('span', '', p.DayOf, 'place', w, 'DayOf')]]);
    const card = el.closest('.ppt-card');
    if (card) card.classList.toggle('is-off', !list.length);
    if (!list.length) { el.replaceChildren(mk('p', 'ppt-empty', 'Nothing to count yet. The rings fill once the block is running.')); return; }
    const leg = mk('div', 'pl-legend');
    list.forEach(([, col, label, nodes]) => { const d = mk('div', 'pl-lg'), i = mk('i'), v = mk('b'); i.style.background = col; v.append(...nodes); d.append(i, mk('span', '', label), v); leg.appendChild(d); });
    const box = mk('div', 'pl-rings');
    box.appendChild(three(list.map(([q, col]) => [q, col]), list.map(([q, , l]) => l + ' ' + Math.round(q * 100) + ' percent').join(', ')));
    el.replaceChildren(box, leg);
  });
  draw('cticks', (el) => {
    if (!P.sel) { el.replaceChildren(); return; }
    const s = status('ticks');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('ticks').data.filter((r) => r.Client === P.sel);
    msg(el, rows.length ? 'none' : 'empty');
    if (!rows.length) { el.replaceChildren(); return; }
    const first = rows.filter((r) => r.Order === 0), head = mk('div', 'pl-tk pl-tk-h');
    head.appendChild(mk('span', '', ''));
    first.forEach((r, i) => head.appendChild(mk('span', i === first.length - 1 ? 'is-today' : '', r.Date.slice(8).replace(/^0/, ''))));
    const lines = [...d3.group(rows, (r) => r.Order).values()].map((list) => {
      const row = mk('div', 'pl-tk'), n = mk('b', '', list[0].Short);
      n.title = list[0].Item;
      row.appendChild(n);
      list.forEach((r) => {
        const c = mk('i', 'tk-' + r.State.toLowerCase().replace(' ', ''));
        c.title = r.Day + ', ' + r.Item + ': ' + {Done: 'done', Missed: 'not ticked', 'No log': 'no log', Before: 'before the block'}[r.State];
        if (r.State === 'Done') c.appendChild(icon('check'));
        row.appendChild(c);
      });
      return row;
    });
    el.replaceChildren(head, ...lines);
  });
  const stateFor = (name) => stateOf((dash.data('todayx').data || []).find((x) => x.Client === name));
  draw('fatcards', (el) => {
    const s = status('todayx', 'blocks', 'consist', 'place', 'lost', 'planweeks', 'strip');
    if (s !== 'ok') return notReady(el, s);
    const get = (id, n) => (dash.data(id).data || []).find((x) => x.Client === n), blocks = dash.data('blocks').data;
    const rows = dash.data('todayx').data.filter((r) => r.Phase === 'Running' && !ME.includes(r.Client) && (blocks.find((b) => b.Client === r.Client) || {}).Type !== 'Rugby').sort((a, b) => rank(a) - rank(b) || a.Client.localeCompare(b.Client));
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((r) => {
      const w = 'Client=' + enc(r.Client), b = get('blocks', r.Client) || {}, pl = get('place', r.Client) || {}, cs = get('consist', r.Client) || {}, ls = get('lost', r.Client), st = stateOf(r);
      const wk = dash.data('planweeks').data.filter((x) => x.Client === r.Client).slice(-1)[0];
      const card = mk('button', 'pl-inner pl-fc'), top = mk('span', 'pl-fc-top'), who = mk('span', 'pl-fc-who'), sub = mk('span', 'pl-fc-sub'), side = mk('span', 'pl-fc-side');
      card.type = 'button';
      if (pl.Day != null) sub.append('Week ', val('b', '', pl.Week, 'place', w, 'Week'), ' of ', val('span', '', pl.WeekOf, 'place', w, 'WeekOf'), ', day ', val('b', '', pl.Day, 'place', w, 'Day'), ' of ', val('span', '', pl.DayOf, 'place', w, 'DayOf'));
      who.append(val('span', 'ppt-row-name', r.Client, 'todayx', w, 'Client'), sub);
      if (wk && wk.Pct != null) side.append(val('b', wk.Pct >= 70 ? 'ppt-good' : 'ppt-bad', wk.Pct + '%', 'planweeks', w + '&Week=' + wk.Week, 'Pct'), 'last week'); else side.append('No logs');
      top.append(face(r.Client, st, '', false), who, side);
      const heat = mk('span', 'pl-heat');
      heat.append(...dayCells(dash.data('strip').data.filter((x) => x.Client === r.Client)));
      const foot = mk('span', 'pl-fc-foot'), days = mk('span', 'pl-fc-days');
      foot.appendChild(val('span', 'ppt-pill ' + (st === 'call' ? 'p-call' : st === 'ok' ? 'p-ready' : 'p-ask'), r['Next action'], 'todayx', w, 'Next action'));
      if (cs.Due) { days.append(val('b', '', cs.Done, 'consist', w, 'Done'), ' of ', val('span', '', cs.Due, 'consist', w, 'Due'), ' days'); foot.appendChild(days); }
      card.append(top, ls ? goalBar(ls) : mk('span', 'pl-goal is-none', 'No weigh in yet.' + (b.StartKg != null ? ' Started at ' + b.StartKg + ' kg.' : '')), heat, foot);
      card.addEventListener('click', () => P.open(r.Client));
      return card;
    }));
  });
  draw('lostbars', (el) => {
    const s = status('lost');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('lost').data.filter((r) => r.LostKg > 0 && (el.dataset.scope !== 'fat' || (r.Phase === 'Running' && r.Type !== 'Rugby')));
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((r) => {
      const w = 'Client=' + enc(r.Client), right = mk('b', 'pl-bar-r');
      right.append(val('span', '', r.LostKg, 'lost', w, 'LostKg'), ' kg');
      const b = barRow(val('span', 'pl-bar-n', r.Client, 'lost', w, 'Client'), Math.max(0.06, r.LostKg / rows[0].LostKg), right, null, () => P.open(r.Client));
      b.classList.add('is-fat');
      b.title = r.Client + ': ' + r.StartKg + ' kg to ' + r.NowKg + ' kg';
      return b;
    }));
  });

  /* Things to check on the Clients tab */
  draw('crmfix', (el) => {
    const s = status('crmfix');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('crmfix').data;
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((r) => {
      const w = 'Client=' + enc(r.Client) + '&Check=' + enc(r.Check);
      const row = mk('button', 'ppt-fix');
      row.type = 'button';
      row.appendChild(val('b', '', r.Client, 'crmfix', w, 'Client'));
      row.appendChild(val('span', '', r.Problem, 'crmfix', w, 'Problem'));
      row.addEventListener('click', () => P.openAt(r.Client, 'ov'));
      return row;
    }));
  });

  /* Check in inbox */
  draw('inboxn', (el) => {
    const d = dash.data('todocount');
    if (d.status !== 'ok' || !d.data || !d.data[0]) { el.textContent = ''; el.classList.toggle('dash-skeleton', d.status === 'loading'); return; }
    el.classList.remove('dash-skeleton');
    el.textContent = String(d.data[0][el.dataset.field]);
  });
  draw('inbox', (el) => {
    const s = status('inbox', 'clients');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('inbox').data;
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((r) => {
      const w = 'Client=' + enc(r.Client);
      const card = mk('div', 'ppt-ibox' + (r.State === 'Needs a note' || r.State === 'Note not ready' ? ' is-open' : r.State === 'Not sent' ? ' is-none' : ''));
      const top = mk('div', 'ppt-ibox-top');
      const who = mk('button', 'ppt-do-main');
      who.type = 'button';
      who.appendChild(face(r.Client, r.State === 'Note sent' ? 'ok' : r.State === 'Not sent' ? 'paused' : r.LookFirst === 'Yes' ? 'call' : 'ask', '', false));
      const txt = mk('span', 'ppt-do-txt');
      const line = mk('span', 'ppt-do-top');
      line.appendChild(val('span', 'ppt-row-name', r.Client, 'inbox', w, 'Client'));
      line.appendChild(val('span', 'ppt-pill ' + (r.State === 'Note sent' ? 'p-ready' : r.State === 'Not sent' ? 'p-paused' : r.State === 'Note not ready' ? 'p-ask' : 'p-call'), r.State, 'inbox', w, 'State'));
      txt.appendChild(line);
      const sub = mk('span', 'ppt-do-also');
      if (r.State === 'Not sent') { sub.append('Nothing in for '); sub.appendChild(val('span', '', r.Due, 'inbox', w, 'Due')); }
      else { sub.append('Sent '); sub.appendChild(val('span', '', r.Sent, 'inbox', w, 'Sent')); if (r.Behind === 'Yes') { sub.append(', nothing in for '); sub.appendChild(val('span', '', r.Due, 'inbox', w, 'Due')); } }
      txt.appendChild(sub);
      who.appendChild(txt);
      who.addEventListener('click', () => P.openAt(r.Client, 'ci'));
      top.appendChild(who);
      if (r.State === 'Not sent') top.appendChild(waLink(r.Client, 'Hey ' + r.Client + ', your check in for ' + r.Due + ' isn\'t in yet. It takes two minutes and I use it to plan your week. Can you send it today?', 'WhatsApp', 'Ask ' + r.Client + ' for the check in on WhatsApp'));
      else {
        const b = mk('button', 'ppt-remind is-dark', r.State === 'Note sent' ? 'See the note' : r.State === 'Note not ready' ? 'Finish the note' : 'Write the note');
        b.type = 'button';
        b.addEventListener('click', () => P.openAt(r.Client, 'nt'));
        top.appendChild(b);
      }
      card.appendChild(top);
      if (r.State === 'Not sent') return card;
      const scores = mk('div', 'pl-five');
      [['Rating', 'Week', 10], ['Energy', 'Energy', 5], ['Sleep', 'Sleep', 5], ['Hunger', 'Hunger', 5], ['Stress', 'Stress', 5]].forEach(([f, label, max]) => {
        if (r[f] == null || r[f] === '') return;
        const low = f === 'Rating' && r[f] <= 4, d = mk('div', low ? 'is-low' : '');
        d.append(ringBox({r: 40, w: 11, p: r[f] / max, c: low ? RED : f === 'Rating' ? GREEN : CORAL}, 100, label + ' ' + r[f] + ' of ' + max, r[f]), mk('span', '', label + (max === 10 ? '/10' : '')));
        scores.appendChild(d);
      });
      if (scores.childNodes.length) card.appendChild(scores);
      const dl = mk('dl', 'ppt-ci');
      [['Needs', 'Needs from you'], ['Hardest', 'Hardest moment'], ['InTheWay', 'Got in the way'], ['Win', 'Win'], ['ComingUp', 'Coming up']].forEach(([f, label]) => {
        if (!r[f]) return;
        const d = mk('div', f === 'Needs' ? 'is-need' : '');
        d.appendChild(mk('dt', '', label));
        d.appendChild(val('dd', '', r[f], 'inbox', w, f));
        dl.appendChild(d);
      });
      if (dl.childNodes.length) card.appendChild(dl);
      return card;
    }));
  });

  /* Client page: message button, last 14 days, story and WhatsApp number */
  draw('cact', (el) => {
    if (!P.sel || status('clients', 'todo') !== 'ok') { el.classList.add('ppt-gone'); el.replaceChildren(); return; }
    el.classList.remove('ppt-gone');
    const name = P.sel;
    const r = dash.data('todo').data.find((x) => x.Client === name);
    const useful = r && !['Go live', 'Check in to answer'].includes(r.Kind);
    const wa = waLink(name, useful ? todoText(r) : 'Hey ' + name + ', ', 'WhatsApp', 'Message ' + name + ' on WhatsApp', useful ? () => setTimeout(() => P.setDone(name, true), 400) : null);
    const nt = mk('button', 'ppt-btn ppt-btn-line', 'Write a note');
    nt.type = 'button';
    nt.addEventListener('click', () => P.setTab('nt'));
    el.replaceChildren(wa, nt);
  });
  draw('cstrip', (el) => {
    const s = status('strip', 'consist');
    const card = el.closest('.ppt-card');
    if (!P.sel) { el.replaceChildren(); return; }
    if (s !== 'ok') return notReady(el, s);
    const c = dash.data('consist').data.find((x) => x.Client === P.sel);
    if (card) card.classList.toggle('ppt-gone', !c);
    if (!c) { el.replaceChildren(); return; }
    const w = 'Client=' + enc(P.sel);
    const rows = dash.data('strip').data.filter((r) => r.Client === P.sel);
    const days = mk('div', 'ppt-sdays is-big');
    const cells = dayCells(rows);
    rows.forEach((r, i) => {
      const box = mk('span', 'ppt-dcol' + (i === rows.length - 1 ? ' is-today' : ''));
      box.append(cells[i], mk('b', '', r.Day.charAt(0)));
      days.appendChild(box);
    });
    const line = mk('p', 'ppt-sline');
    line.appendChild(val('b', '', c.Done, 'consist', w, 'Done'));
    line.append(' of ');
    line.appendChild(val('span', '', c.Due, 'consist', w, 'Due'));
    line.append(c.Type === 'Rugby' ? ' training days done' : ' days logged');
    if (c.Run > 1) { line.append(', '); line.appendChild(val('b', '', c.Run, 'consist', w, 'Run')); line.append(' in a row right now'); }
    el.replaceChildren(days, line);
  });
  draw('cstory', (el) => {
    if (!P.sel) { el.replaceChildren(); return; }
    const s = status('events');
    if (s !== 'ok') return notReady(el, s);
    const rows = dash.data('events').data.filter((r) => r.Client === P.sel).slice(0, 60);
    msg(el, rows.length ? 'none' : 'empty');
    el.replaceChildren(...rows.map((r) => {
      const item = mk('div', 'ppt-ev e-' + r.Kind.toLowerCase().replace(/\s/g, ''));
      item.appendChild(mk('span', 'ppt-ev-day', r.Day));
      const t = mk('div', 'ppt-ev-txt');
      t.appendChild(mk('b', '', r.Title));
      if (r.Text) t.appendChild(mk('span', '', r.Text));
      item.appendChild(t);
      return item;
    }));
  });
  P.phoneState = {};
  P.savePhone = async (name, raw) => {
    const c = (dash.data('clients').data || []).find((x) => x.Client === name);
    const d = String(raw || '').replace(/\D/g, '').replace(/^00/, '');
    if (!c || !c.Row || c.PhoneNew === 'Yes') return;
    if (d && (d.length < 8 || d.length > 15 || d.charAt(0) === '0')) { P.phoneState[name] = {bad: true, text: 'Start with the country code, 973 for Bahrain or 27 for South Africa.'}; dash.draw('cphone'); return; }
    P.phoneState[name] = {text: 'Saving', busy: true, value: d};
    dash.draw('cphone');
    try {
      await sheetCall('update_values', {range: 'Clients!' + c.PhoneCol + c.Row, values: [[d ? d.slice(0, 3) + ' ' + d.slice(3) : '']]});
      P.phoneState[name] = {text: 'Saved to the Clients tab'};
      try { await dash.refresh('clients'); } catch (e) { /* the page catches up on the next load */ }
    } catch (e) { P.phoneState[name] = {bad: true, text: failText(e)}; noteProblem('phone refused', e); }
    dash.draw('cphone');
  };
  draw('cphone', (el) => {
    const card = el.closest('.ppt-card');
    const c = P.sel && status('clients') === 'ok' ? dash.data('clients').data.find((x) => x.Client === P.sel) : null;
    if (card) card.classList.toggle('ppt-gone', !(c && c.PhoneNew === 'No'));
    if (!c || c.PhoneNew === 'Yes') { el.replaceChildren(); return; }
    const st = P.phoneState[P.sel] || {};
    const input = mk('input');
    input.type = 'tel'; input.value = st.busy ? st.value : String(c.Phone || ''); input.placeholder = '973 33334444';
    input.setAttribute('aria-label', 'WhatsApp number for ' + P.sel);
    const save = mk('button', 'ppt-btn ppt-btn-red', 'Save');
    save.type = 'button'; save.disabled = !!st.busy;
    save.addEventListener('click', () => P.savePhone(P.sel, input.value));
    const bar = mk('div', 'ppt-bbar');
    bar.append(field('Country code first', input), save);
    if (st.text) bar.appendChild(mk('span', 'ppt-bnote' + (st.bad ? ' is-bad' : ' is-ok'), st.text));
    el.replaceChildren(bar);
  });
  P.ready = true;
})();
