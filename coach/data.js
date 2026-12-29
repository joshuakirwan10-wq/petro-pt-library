/* Petro CRM tabs, read live from Google Sheets. Each loader turns a tab into rows. */

dash.loader('today', {
  description: 'Finds the Client header row on the Today tab, turns each row under it into a client row, and keeps the sheet line that says when it last updated.',
  fn: ({answer, items}) => {
    let a = answer;
    if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = null; } }
    if (!a || !a.values) {
      const hit = (items || []).map((x) => (typeof x === 'string' ? (() => { try { return JSON.parse(x); } catch (e) { return null; } })() : x)).find((x) => x && x.values);
      a = hit || a;
    }
    const values = (a && a.values) || [];
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const head = values.findIndex((r) => r && String(r[0]).trim() === 'Client');
    if (head < 0) throw new Error('The Today tab has no Client header row');
    const cols = values[head].map((c) => String(c).trim());
    const nums = ['Blank run'];
    const rows = values.slice(head + 1).filter((r) => r && r[0]).map((r) => {
      const o = {};
      cols.forEach((c, i) => {
        let v = r[i] === undefined ? '' : r[i];
        if (nums.includes(c)) { const n = parseFloat(String(v).replace(/[^0-9.\-]/g, '')); v = v === '' || isNaN(n) ? null : n; }
        o[c] = v;
      });
      return o;
    });
    const note = values.map((r) => (r && r[0]) || '').find((s) => /^Updated /.test(String(s))) || '';
    const when = (String(note).match(/^Updated (.*?)\./) || [])[1] || '';
    return {data: rows, columns: cols, meta: [{label: 'Updated', value: when}]};
  },
});

dash.loader('clients', {
  description: 'Turns the Clients tab into one row per client, skipping the hint row under the headers. Number columns become numbers, and each client keeps its sheet row number so an edit can be saved back to the same row, plus the letter of the Phone column (the next empty column until there is one).',
  fn: ({answer, items}) => {
    let a = answer;
    if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = null; } }
    if (!a || !a.values) {
      const hit = (items || []).map((x) => (typeof x === 'string' ? (() => { try { return JSON.parse(x); } catch (e) { return null; } })() : x)).find((x) => x && x.values);
      a = hit || a;
    }
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const values = (a && a.values) || [];
    const head = values.findIndex((r) => r && String(r[0]).trim() === 'Client');
    if (head < 0) throw new Error('The Clients tab has no Client header row');
    const cols = values[head].map((c) => String(c).trim());
    const nums = ['Weeks', 'Habit target', 'Start weight', 'Target weight', 'Calories', 'Protein', 'Price'];
    const letter = (n) => (n >= 26 ? String.fromCharCode(64 + Math.floor(n / 26)) : '') + String.fromCharCode(65 + (n % 26));
    const phoneAt = cols.indexOf('Phone');
    const rows = [];
    values.forEach((r, idx) => {
      if (idx <= head || !r || !r[0] || r[0] === 'First name, unique') return;
      const o = {};
      cols.forEach((c, i) => {
        let v = r[i] === undefined ? '' : r[i];
        if (nums.includes(c)) { const n = parseFloat(String(v).replace(/[^0-9.\-]/g, '')); v = v === '' || isNaN(n) ? null : n; }
        o[c] = v;
      });
      o.Row = idx + 1;
      o.PhoneCol = letter(phoneAt < 0 ? cols.length : phoneAt);
      o.PhoneNew = phoneAt < 0 ? 'Yes' : 'No';
      rows.push(o);
    });
    return {data: rows, columns: cols.concat(['Row', 'PhoneCol', 'PhoneNew'])};
  },
});

dash.loader('log', {
  description: 'Turns the Log tab into one row per logged day, using its header row. Number columns become numbers.',
  fn: ({answer, items}) => {
    let a = answer;
    if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = null; } }
    if (!a || !a.values) {
      const hit = (items || []).map((x) => (typeof x === 'string' ? (() => { try { return JSON.parse(x); } catch (e) { return null; } })() : x)).find((x) => x && x.values);
      a = hit || a;
    }
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const values = (a && a.values) || [];
    const head = values.findIndex((r) => r && String(r[0]).trim() === 'Client');
    if (head < 0) throw new Error('The Log tab has no Client header row');
    const cols = values[head].map((c) => String(c).trim());
    const nums = ['Day key', 'Week', 'Score', 'Out of', 'Amount', 'Weight'];
    const rows = values.slice(head + 1).filter((r) => r && r[0]).map((r) => {
      const o = {};
      cols.forEach((c, i) => {
        let v = r[i] === undefined ? '' : r[i];
        if (nums.includes(c)) { const n = parseFloat(String(v).replace(/[^0-9.\-]/g, '')); v = v === '' || isNaN(n) ? null : n; }
        o[c] = v;
      });
      return o;
    });
    return {data: rows, columns: cols};
  },
});

dash.loader('weekly', {
  description: 'Turns the Weekly tab into one row per client week, using its header row. Number columns become numbers, and Adherence becomes a whole percent (0.39 reads as 39).',
  fn: ({answer, items}) => {
    let a = answer;
    if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = null; } }
    if (!a || !a.values) {
      const hit = (items || []).map((x) => (typeof x === 'string' ? (() => { try { return JSON.parse(x); } catch (e) { return null; } })() : x)).find((x) => x && x.values);
      a = hit || a;
    }
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const values = (a && a.values) || [];
    const head = values.findIndex((r) => r && String(r[0]).trim() === 'Client');
    if (head < 0) throw new Error('The Weekly tab has no Client header row');
    const cols = values[head].map((c) => String(c).trim());
    const nums = ['Week', 'Days logged', 'Days in week', 'Adherence', 'Habit', 'Habit target', 'Longest run', 'Weight', 'Four week avg'];
    const rows = values.slice(head + 1).filter((r) => r && r[0]).map((r) => {
      const o = {};
      cols.forEach((c, i) => {
        let v = r[i] === undefined ? '' : r[i];
        if (nums.includes(c)) {
          const pct = /%/.test(String(v));
          let n = parseFloat(String(v).replace(/[^0-9.\-]/g, ''));
          if (c === 'Adherence' && !isNaN(n)) n = pct || n > 1 ? Math.round(n) : Math.round(n * 100);
          v = v === '' || isNaN(n) ? null : n;
        }
        o[c] = v;
      });
      return o;
    });
    return {data: rows, columns: cols};
  },
});

dash.loader('checkins', {
  description: 'Turns the Check ins tab into one row per weekly check in, using its header row. Number columns become numbers.',
  fn: ({answer, items}) => {
    let a = answer;
    if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = null; } }
    if (!a || !a.values) {
      const hit = (items || []).map((x) => (typeof x === 'string' ? (() => { try { return JSON.parse(x); } catch (e) { return null; } })() : x)).find((x) => x && x.values);
      a = hit || a;
    }
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const values = (a && a.values) || [];
    const head = values.findIndex((r) => r && String(r[0]).trim() === 'Client');
    if (head < 0) throw new Error('The Check ins tab has no Client header row');
    const cols = values[head].map((c) => String(c).trim());
    const nums = ['Week', '7 day average', 'Last week average', 'Weight', 'Week rating', 'Energy', 'Sleep', 'Hunger', 'Stress'];
    const rows = values.slice(head + 1).filter((r) => r && r[0]).map((r) => {
      const o = {};
      cols.forEach((c, i) => {
        let v = r[i] === undefined ? '' : r[i];
        if (nums.includes(c)) { const n = parseFloat(String(v).replace(/[^0-9.\-]/g, '')); v = v === '' || isNaN(n) ? null : n; }
        o[c] = v;
      });
      return o;
    });
    return {data: rows, columns: cols};
  },
});

dash.loader('sessions', {
  description: 'Turns the Sessions tab into one row per finished app session, using its header row. Number columns become numbers. The app saves a session again each time sets are added (testing days most of all), so only the last save of each client, date, day and session is kept.',
  fn: ({answer, items}) => {
    let a = answer;
    if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = null; } }
    if (!a || !a.values) {
      const hit = (items || []).map((x) => (typeof x === 'string' ? (() => { try { return JSON.parse(x); } catch (e) { return null; } })() : x)).find((x) => x && x.values);
      a = hit || a;
    }
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const values = (a && a.values) || [];
    const head = values.findIndex((r) => r && String(r[0]).trim() === 'Submitted');
    if (head < 0) throw new Error('The Sessions tab has no Submitted header row');
    const cols = values[head].map((c) => String(c).trim());
    const nums = ['Week', 'Moves done', 'Sets', 'Total kg', 'Average RPE', 'Squat est max', 'Bench est max', 'Deadlift est max'];
    const rows = values.slice(head + 1).filter((r) => r && r[1]).map((r) => {
      const o = {};
      cols.forEach((c, i) => {
        let v = r[i] === undefined ? '' : r[i];
        if (nums.includes(c)) { const n = parseFloat(String(v).replace(/[^0-9.\-]/g, '')); v = v === '' || isNaN(n) ? null : n; }
        o[c] = v;
      });
      return o;
    });
    // The app saves a session again each time sets are added, so keep the last save of each client, date, day and session.
    const latest = new Map();
    rows.forEach((o) => {
      const k = [o.Client, o.Date, o.Day, o.Session].join('|');
      const prev = latest.get(k);
      if (!prev || String(o.Submitted) >= String(prev.Submitted)) latest.set(k, o);
    });
    const kept = rows.filter((o) => latest.get([o.Client, o.Date, o.Day, o.Session].join('|')) === o);
    return {data: kept, columns: cols};
  },
});

dash.loader('notes', {
  description: 'Turns the Coach notes tab into one row per weekly note, using its header row, and keeps each note\'s sheet row number so an edit can be written back to the same row.',
  fn: ({answer, items}) => {
    let a = answer;
    if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = null; } }
    if (!a || !a.values) {
      const hit = (items || []).map((x) => (typeof x === 'string' ? (() => { try { return JSON.parse(x); } catch (e) { return null; } })() : x)).find((x) => x && x.values);
      a = hit || a;
    }
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const values = (a && a.values) || [];
    const head = values.findIndex((r) => r && String(r[0]).trim() === 'Client');
    if (head < 0) throw new Error('The Coach notes tab has no Client header row');
    const cols = values[head].map((c) => String(c).trim());
    const rows = [];
    values.forEach((r, idx) => {
      if (idx <= head || !r || !r[0]) return;
      const o = {};
      cols.forEach((c, i) => { o[c] = r[i] === undefined ? '' : r[i]; });
      o.Row = idx + 1;
      rows.push(o);
    });
    return {data: rows, columns: cols.concat(['Row'])};
  },
});

/* Worked out numbers. Josh and Petro are Joshua's own rows, so they sit under Me and stay out of client totals. */

dash.calc('blocks', {
  title: 'Block dates and weight change per client',
  description: 'Joins Clients and Today: client type, Phase (Running, Starting when an active client\'s start date is still ahead, Draft, Paused or Finished), block end date from start date and weeks, the week of the block (calendar weeks from the start date for active clients, Sunday to Saturday or Monday to Sunday by their schedule, the way the CRM counts them), weeks left, check in day from the training schedule, and kg change from start weight to last weight (ChangeSize with ChangeWord down or up).',
  inputs: ['clients', 'today'],
  fn: (clients, today) => {
    const me = ['Josh', 'Petro'];
    const mon = {Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11};
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const parse = (s) => {
      const m = String(s || '').match(/(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})/);
      return m && mon[m[2]] !== undefined ? new Date(Date.UTC(+m[3], mon[m[2]], +m[1])) : null;
    };
    const fmt = (d) => (d ? days[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + Object.keys(mon)[d.getUTCMonth()] + ' ' + d.getUTCFullYear() : '');
    return clients.map((c) => {
      const t = today.find((r) => r.Client === c.Client) || {};
      const wk = String(t.Week || '').match(/(\d+)\s*of\s*(\d+)/);
      const start = parse(c['Start date']);
      const bhNow = new Date(Date.now() + 3 * 3600e3);
      const day0 = Date.UTC(bhNow.getUTCFullYear(), bhNow.getUTCMonth(), bhNow.getUTCDate());
      const firstDay = c.Schedule === 'Mon to Fri' ? 1 : 0;
      const weekOf = (ms) => ms - ((new Date(ms).getUTCDay() - firstDay + 7) % 7) * 864e5;
      const startsIn = start ? Math.round((start.getTime() - day0) / 864e5) : null;
      const st = c.Status || t.Status || '';
      const phase = st === 'Active' ? (startsIn != null && startsIn > 0 ? 'Starting' : 'Running') : st;
      const fromStart = start && c.Weeks && st === 'Active' ? Math.min(c.Weeks, Math.max(1, Math.round((weekOf(day0) - weekOf(start.getTime())) / (7 * 864e5)) + 1)) : null;
      const now = fromStart != null ? fromStart : wk ? +wk[1] : null;
      const total = fromStart != null ? c.Weeks : wk ? +wk[2] : (c.Weeks == null ? null : c.Weeks);
      const end = start && c.Weeks ? new Date(start.getTime() + (c.Weeks * 7 - 1) * 864e5) : null;
      const last = parseFloat(String(t['Last weight'] || '').replace(/[^0-9.]/g, ''));
      const startKg = typeof c['Start weight'] === 'number' ? c['Start weight'] : null;
      const rugby = c.Track === 'Rugby' || c.Goal === 'Performance';
      return {
        Client: c.Client,
        Me: me.includes(c.Client) ? 'Yes' : 'No',
        Type: rugby ? 'Rugby' : (c.Goal || 'Fat loss'),
        Status: st,
        Phase: phase,
        Starts: start ? fmt(start).replace(/ \d{4}$/, '') : '',
        StartsIn: startsIn,
        WeekNow: now,
        WeeksTotal: total,
        WeeksLeft: now != null && total != null ? total - now : null,
        Ends: fmt(end),
        EndsDate: end ? end.toISOString().slice(0, 10) : '',
        CheckinDay: c.Schedule === 'Mon to Fri' ? 'Sunday' : 'Saturday',
        StartKg: startKg,
        LatestKg: isNaN(last) ? null : last,
        ChangeKg: startKg != null && !isNaN(last) ? Math.round((last - startKg) * 10) / 10 : null,
        ChangeSize: startKg != null && !isNaN(last) ? Math.abs(Math.round((last - startKg) * 10) / 10) : null,
        ChangeWord: startKg != null && !isNaN(last) ? (last < startKg ? 'down' : last > startKg ? 'up' : 'level') : '',
      };
    });
  },
});

dash.calc('todayx', {
  title: 'Today, with app sessions added',
  description: 'The Today tab, one row per client, with their app sessions from the Sessions tab added: sessions today, sessions this training week, the last session date and the training days missed since. Rugby players are coached on one habit, the workout: for an active rugby player Next action is On track when he trained today or on the last training day, and Remind to log workout otherwise (never a call). His Habit and This week are the days he trained out of the 6 day rugby week, and the food log columns (plan days, weights) are left empty. Training days are Monday to Friday for a Sunday check in and Sunday to Thursday for a Saturday check in. A client whose start date is still ahead shows Starts and the day, and is never chased. For fat loss clients the Today tab stands, and a session today counts as logged today.',
  inputs: ['today', 'sessions', 'blocks'],
  fn: (today, sessions, blocks) => {
    const bh = new Date(Date.now() + 3 * 3600e3);
    const day0 = Date.UTC(bh.getUTCFullYear(), bh.getUTCMonth(), bh.getUTCDate());
    const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
    const todayIso = iso(day0);
    const toMs = (s) => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : null; };
    return today.map((r) => {
      const b = blocks.find((x) => x.Client === r.Client) || {};
      const sat = b.CheckinDay === 'Saturday';
      const isTrainingDay = (ms) => { const wd = new Date(ms).getUTCDay(); return sat ? wd <= 4 : wd >= 1 && wd <= 5; };
      const weekStart = (() => { const wd = new Date(day0).getUTCDay(); const back = sat ? wd : (wd + 6) % 7; return day0 - back * 864e5; })();
      const mine = sessions.filter((s) => s.Client === r.Client && toMs(s.Date) != null);
      const dates = [...new Set(mine.map((s) => iso(toMs(s.Date))))].sort();
      const last = dates.length ? dates[dates.length - 1] : '';
      let missed = null;
      if (last) {
        missed = 0;
        for (let ms = toMs(last) + 864e5; ms < day0; ms += 864e5) if (isTrainingDay(ms)) missed += 1;
      }
      const appToday = mine.filter((s) => iso(toMs(s.Date)) === todayIso).length;
      const weekDays = dates.filter((d) => toMs(d) >= weekStart && toMs(d) <= day0).length;
      const out = Object.assign({}, r, {
        Week: b.WeekNow != null && b.WeeksTotal != null && r.Status === 'Active' ? b.WeekNow + ' of ' + b.WeeksTotal : r.Week,
        AppToday: appToday,
        AppWeek: mine.filter((s) => toMs(s.Date) >= weekStart && toMs(s.Date) <= day0).length,
        LastSession: last ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(toMs(last)).getUTCDay()] + ' ' + (+last.slice(8, 10)) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+last.slice(5, 7) - 1] : '',
        LastSessionDate: last,
        MissedDays: missed,
        LogNextAction: r['Next action'] || '',
        ActionFrom: 'Today tab',
        Focus: 'Accountability',
      });
      out.Phase = b.Phase || r.Status;
      if (b.Phase === 'Starting') {
        out['Next action'] = 'Starts ' + b.Starts;
        out.ActionFrom = 'Clients tab';
        if (b.Type === 'Rugby') { out.Focus = 'Workouts'; out['This week'] = weekDays + ' of 6'; out.Adherence = ''; }
      } else if (b.Type === 'Rugby' && r.Status === 'Active') {
        out.ActionFrom = 'Sessions tab';
        out['Next action'] = appToday || missed === 0 ? 'On track' : 'Remind to log workout';
        out.Today = appToday ? 'Trained' : 'Not yet';
        out['Blank run'] = missed == null ? '' : missed;
        out['This week'] = weekDays + ' of 6';
        out.Habit = weekDays + ' of 6 workouts';
        out.Adherence = '';
        out['Last weight'] = '';
        out['Four week avg'] = '';
        out.Focus = 'Workouts';
      } else if (appToday && (!r.Today || r.Today === 'Not yet')) {
        out.Today = 'Trained';
      }
      return out;
    });
  },
});

dash.calc('summary', {
  title: 'Headline client counts',
  description: 'Counts for clients in a running block (started, and Active on the Clients tab), leaving out Josh and Petro, from the Today tab with app sessions added (rugby players go by their sessions): on track, call today, need a message, logged today (a daily log or an app session today), and the average of this week\'s Adherence where a client has one, which leaves rugby players out since they have no plan days.',
  inputs: ['todayx'],
  fn: (today) => {
    const me = ['Josh', 'Petro'];
    const act = today.filter((r) => r.Phase === 'Running' && !me.includes(r.Client));
    const action = (r) => String(r['Next action'] || '');
    const pcts = act.map((r) => parseFloat(String(r.Adherence || '').replace(/[^0-9.]/g, ''))).filter((n) => !isNaN(n));
    const asShare = pcts.map((n) => (n > 1 ? n / 100 : n));
    return [{
      active: act.length,
      onTrack: act.filter((r) => action(r) === 'On track').length,
      call: act.filter((r) => /call/i.test(action(r))).length,
      message: act.filter((r) => action(r) && action(r) !== 'On track' && !/call/i.test(action(r))).length,
      logged: act.filter((r) => r.Today && r.Today !== 'Not yet').length,
      adherence: asShare.length ? Math.round((asShare.reduce((s, n) => s + n, 0) / asShare.length) * 100) : null,
      adherenceFrom: asShare.length,
    }];
  },
});

dash.calc('board', {
  title: 'Check in board',
  description: 'For each active client, leaving out Josh and Petro: their check in day (Saturday for Sunday to Thursday training weeks, Sunday for Monday to Friday), the next one due, and where their latest Coach notes row stands.',
  inputs: ['blocks', 'notes'],
  fn: (blocks, notes) => {
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const bh = new Date(Date.now() + 3 * 3600e3);
    const today = new Date(Date.UTC(bh.getUTCFullYear(), bh.getUTCMonth(), bh.getUTCDate()));
    const nextDay = (dow) => new Date(today.getTime() + ((dow - today.getUTCDay() + 7) % 7) * 864e5);
    const iso = (d) => d.toISOString().slice(0, 10);
    const fmt = (d) => days[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + mon[d.getUTCMonth()];
    return blocks.filter((b) => (b.Phase === 'Running' || b.Phase === 'Starting' || b.Phase === 'Draft') && b.Me !== 'Yes').map((b) => {
      const due = nextDay(b.CheckinDay === 'Sunday' ? 0 : 6);
      const mine = notes.filter((n) => n.Client === b.Client).sort((x, y) => String(y['Show from']).localeCompare(String(x['Show from'])));
      const last = mine[0];
      const ready = last && String(last.Ready).toUpperCase() === 'TRUE';
      const drafted = last && String(last['Show from']) >= iso(new Date(due.getTime() - 2 * 864e5));
      return {
        Client: b.Client,
        CheckinDay: b.CheckinDay,
        NextDue: fmt(due),
        ThisWeek: drafted ? (ready ? 'Drafted and ready' : 'Drafted, not marked ready') : 'To draft',
        LastNote: last ? String(last['Show from']) : '',
        LastReady: last ? (ready ? 'Ready' : 'Not ready') : 'No note yet',
      };
    });
  },
});

dash.calc('lifts', {
  title: 'Estimated max per client',
  description: 'From the Sessions tab: sessions done and total kg per client, the estimated squat, bench and deadlift max from testing sessions, the best estimate since, and the gain between them.',
  inputs: ['sessions', 'blocks'],
  fn: (sessions, blocks) => {
    const names = [...new Set(sessions.map((s) => s.Client).filter(Boolean))];
    const lifts = [['Squat', 'Squat est max'], ['Bench', 'Bench est max'], ['Deadlift', 'Deadlift est max']];
    return names.map((name) => {
      const mine = sessions.filter((s) => s.Client === name);
      const tests = mine.filter((s) => /^testing/i.test(String(s.Session || '')));
      const b = blocks.find((x) => x.Client === name) || {};
      const row = {
        Client: name,
        Type: b.Type || '',
        Me: b.Me || 'No',
        Sessions: mine.length,
        TotalKg: Math.round(mine.reduce((s, x) => s + (x['Total kg'] || 0), 0)),
        LastDate: mine.map((s) => String(s.Date || '')).sort().slice(-1)[0] || '',
      };
      lifts.forEach(([k, col]) => {
        const all = mine.map((s) => s[col]).filter((n) => typeof n === 'number');
        const fromTests = tests.map((s) => s[col]).filter((n) => typeof n === 'number');
        const when = (s) => String(s.Date || '') + ' ' + String(s.Submitted || '').slice(11);
        const firstSeen = mine.filter((s) => typeof s[col] === 'number').sort((x, y) => when(x).localeCompare(when(y)))[0];
        const test = fromTests.length ? Math.max(...fromTests) : (firstSeen ? firstSeen[col] : null);
        const best = all.length ? Math.max(...all) : null;
        row['Test' + k] = test;
        row['Best' + k] = best;
        row['Gain' + k] = test != null && best != null ? Math.round((best - test) * 10) / 10 : null;
      });
      return row;
    });
  },
});

/* Benchmarks against national numbers */

dash.loader('benchmarks', {
  description: 'Turns the Benchmarks tab into one row per test and position. Target stays as written, so a Bronco target like 4:57 keeps its minutes and seconds.',
  fn: ({answer, items}) => {
    let a = answer;
    if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = null; } }
    if (!a || !a.values) {
      const hit = (items || []).map((x) => (typeof x === 'string' ? (() => { try { return JSON.parse(x); } catch (e) { return null; } })() : x)).find((x) => x && x.values);
      a = hit || a;
    }
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const values = (a && a.values) || [];
    const head = values.findIndex((r) => r && String(r[0]).trim() === 'Test');
    if (head < 0) throw new Error('The Benchmarks tab has no Test header row');
    const cols = ['Test', 'Position', 'Target', 'Unit', 'Better is', 'Source'];
    const rows = values.slice(head + 1).filter((r) => r && r[0] && r[1]).map((r) => {
      const o = {};
      cols.forEach((c, i) => { o[c] = r[i] === undefined ? '' : String(r[i]).trim(); });
      return o;
    });
    return {data: rows, columns: cols};
  },
});

dash.loader('tests', {
  description: 'Turns the Tests tab (a formula that pulls every Test: row from Workouts) into one row per logged set, with Week, Kg and Reps as numbers and the result Note as written.',
  fn: ({answer, items}) => {
    let a = answer;
    if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = null; } }
    if (!a || !a.values) {
      const hit = (items || []).map((x) => (typeof x === 'string' ? (() => { try { return JSON.parse(x); } catch (e) { return null; } })() : x)).find((x) => x && x.values);
      a = hit || a;
    }
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const values = (a && a.values) || [];
    const head = values.findIndex((r) => r && r.map((c) => String(c).trim()).includes('Move'));
    if (head < 0) throw new Error('The Tests tab has no header row with Move');
    const cols = values[head].map((c) => String(c).trim());
    const iMove = cols.indexOf('Move'), iClient = cols.indexOf('Client');
    const nums = ['Week', 'Set', 'Kg', 'Reps', 'RPE'];
    const rows = values.slice(head + 1).filter((r) => r && r[iClient] && /^test:/i.test(String(r[iMove] || ''))).map((r) => {
      const o = {};
      cols.forEach((c, i) => {
        let v = r[i] === undefined ? '' : r[i];
        if (nums.includes(c)) { const n = parseFloat(String(v).replace(/[^0-9.\-]/g, '')); v = v === '' || isNaN(n) ? null : n; }
        o[c] = v;
      });
      return o;
    });
    return {data: rows, columns: cols};
  },
});

dash.calc('bench', {
  title: 'Rugby players against the benchmarks',
  description: 'For every client with a Position on the Clients tab: each test result from testing week (weeks 1 to 9) and the retest (week 10 on), against the Benchmarks tab target for their position group. Bench and squat are the estimated max from Testing sessions on the Sessions tab; relative strength divides that by test body weight. Body weight, sprints, broad jump, pull ups and Bronco are read from the Tests tab, best effort kept. Meets is at or past the target, Close is within 5 percent, Short is further. A 10 m under 1.45 s or a 40 m under 4.2 s is marked Check timing and not scored.',
  inputs: ['clients', 'tests', 'sessions', 'benchmarks'],
  fn: (clients, tests, sessions, benchmarks) => {
    const me = ['Josh', 'Petro'];
    const groupOf = (p) => {
      const s = String(p || '').toLowerCase().trim();
      if (!s) return '';
      if (/prop/.test(s)) return 'Prop';
      if (/hooker/.test(s)) return 'Hooker';
      if (/lock|second row/.test(s)) return 'Lock';
      if (/back row|loose|flank|number 8|no 8|eighth/.test(s)) return 'Loose forward';
      if (/scrum|fly|inside centre|^centre|halfback|inside back/.test(s)) return 'Inside back';
      if (/wing|outside centre|full ?back|outside back/.test(s)) return 'Outside back';
      return '';
    };
    const mmss = (s) => {
      const p = String(s || '').trim().split(':');
      if (p.length < 2) { const n = parseFloat(s); return isNaN(n) ? null : n; }
      const m = parseInt(p[0], 10), sec = parseInt(p[1], 10);
      return isNaN(m) || isNaN(sec) ? null : m * 60 + sec;
    };
    const showTime = (sec) => Math.floor(sec / 60) + ':' + String(Math.round(sec % 60)).padStart(2, '0');
    const r2 = (n) => Math.round(n * 100) / 100;
    const noteNum = (note, label) => {
      const m = String(note || '').match(new RegExp(label + '[^:]*:\\s*([0-9]+(?:\\.[0-9]+)?)', 'i'));
      return m ? parseFloat(m[1]) : null;
    };
    const tests_order = ['Body weight', 'Bench press', 'Bench press relative', 'Back squat', 'Back squat relative', '10 m sprint', '40 m sprint', 'Bronco', 'Broad jump', 'Pull ups'];
    const units = {'Body weight': 'kg', 'Bench press': 'kg', 'Bench press relative': 'x body weight', 'Back squat': 'kg', 'Back squat relative': 'x body weight', '10 m sprint': 'seconds', '40 m sprint': 'seconds', 'Bronco': 'min:sec', 'Broad jump': 'cm', 'Pull ups': 'reps'};
    const out = [];
    clients.filter((c) => String(c.Position || '').trim()).forEach((c) => {
      const name = c.Client;
      const group = groupOf(c.Position);
      const mine = tests.filter((t) => t.Client === name);
      const phases = {week1: mine.filter((t) => (t.Week || 1) < 10), retest: mine.filter((t) => (t.Week || 0) >= 10)};
      const sess = sessions.filter((s) => s.Client === name && /^testing/i.test(String(s.Session || '')));
      const sessPhase = {week1: sess.filter((s) => (s.Week || 1) < 10), retest: sess.filter((s) => (s.Week || 0) >= 10)};
      const res = {week1: {}, retest: {}};
      ['week1', 'retest'].forEach((ph) => {
        const T = phases[ph];
        const best = (move, pick, lowerBetter) => {
          const vals = T.filter((t) => String(t.Move).toLowerCase() === move).map(pick).filter((v) => v != null && !isNaN(v));
          return vals.length ? (lowerBetter ? Math.min(...vals) : Math.max(...vals)) : null;
        };
        const bw = best('test: body weight', (t) => t.Kg, false);
        res[ph]['Body weight'] = bw;
        const est = (col) => { const v = sessPhase[ph].map((s) => s[col]).filter((n) => typeof n === 'number'); return v.length ? Math.max(...v) : null; };
        res[ph]['Bench press'] = est('Bench est max');
        res[ph]['Back squat'] = est('Squat est max');
        res[ph]['10 m sprint'] = best('test: 10 m and 40 m sprint', (t) => noteNum(t.Note, 'Best 10 m'), true);
        res[ph]['40 m sprint'] = best('test: 10 m and 40 m sprint', (t) => noteNum(t.Note, 'Best 40 m'), true);
        res[ph]['Broad jump'] = best('test: broad jump', (t) => noteNum(t.Note, 'Best jump'), false);
        res[ph]['Pull ups'] = best('test: pull ups', (t) => noteNum(t.Note, 'Strict reps'), false);
        res[ph]['Bronco'] = best('test: bronco', (t) => mmss((String(t.Note || '').match(/([0-9]{1,2}:[0-9]{2})/) || [])[1]), true);
      });
      if (res.week1['Body weight'] == null && typeof c['Start weight'] === 'number') res.week1['Body weight'] = c['Start weight'];
      ['week1', 'retest'].forEach((ph) => {
        const bw = res[ph]['Body weight'] != null ? res[ph]['Body weight'] : res.week1['Body weight'];
        res[ph]['Bench press relative'] = res[ph]['Bench press'] != null && bw ? r2(res[ph]['Bench press'] / bw) : null;
        res[ph]['Back squat relative'] = res[ph]['Back squat'] != null && bw ? r2(res[ph]['Back squat'] / bw) : null;
      });
      tests_order.forEach((test) => {
        const b = benchmarks.find((x) => x.Test === test && x.Position === group);
        const better = b ? b['Better is'] : (test === 'Broad jump' || test === 'Pull ups' ? 'Higher' : '');
        const isTime = test === 'Bronco';
        const target = b ? (isTime ? mmss(b.Target) : parseFloat(b.Target)) : null;
        const show = (v) => (v == null ? '' : isTime ? showTime(v) : String(Math.round(v * 100) / 100));
        const w1 = res.week1[test], rt = res.retest[test];
        const latest = rt != null ? rt : w1;
        const silly = (test === '10 m sprint' && latest != null && latest < 1.45) || (test === '40 m sprint' && latest != null && latest < 4.2);
        let status, gap = '';
        if (latest == null) status = 'Not tested';
        else if (silly) status = 'Check timing';
        else if (target == null || isNaN(target)) status = 'Tracked';
        else if (better === 'Reference') {
          status = 'Reference';
          const d = Math.round((latest - target) * 10) / 10;
          gap = d === 0 ? 'on it' : Math.abs(d) + ' kg ' + (d > 0 ? 'over' : 'under');
        } else {
          const lower = better === 'Lower';
          const meets = lower ? latest <= target : latest >= target;
          const close = lower ? latest <= target * 1.05 : latest >= target * 0.95;
          status = meets ? 'Meets' : close ? 'Close' : 'Short';
          const d = Math.abs(latest - target);
          const unit = units[test];
          if (isTime) gap = Math.round(d) + ' s ' + (meets ? 'faster' : 'slower');
          else if (unit === 'seconds') gap = (Math.round(d * 100) / 100) + ' s ' + (meets ? 'faster' : 'slower');
          else gap = (Math.round(d * 100) / 100) + (unit === 'kg' ? ' kg ' : unit === 'x body weight' ? ' x BW ' : ' ') + (meets ? 'over' : 'short');
        }
        out.push({
          Client: name,
          Me: me.includes(name) ? 'Yes' : 'No',
          Position: c.Position,
          Group: group,
          Test: test,
          Unit: units[test],
          Better: better,
          Target: target,
          TargetText: target == null || isNaN(target) ? '' : show(target),
          Source: b ? b.Source : '',
          Week1: w1,
          Week1Text: show(w1),
          Retest: rt,
          RetestText: show(rt),
          Status: status,
          GapText: gap,
        });
      });
    });
    return out;
  },
});

dash.calc('squad', {
  title: 'Rugby squad against the benchmarks',
  description: 'Counts from the benchmark comparison for every player except Josh and Petro, over the scored tests (bench, squat, sprints and Bronco, not body weight, broad jump or pull ups): on target, within 5 percent, short, and still to test.',
  inputs: ['bench'],
  fn: (bench) => {
    const scored = bench.filter((r) => r.Me !== 'Yes' && r.Target != null && r.Better !== 'Reference');
    return [{
      onTarget: scored.filter((r) => r.Status === 'Meets').length,
      close: scored.filter((r) => r.Status === 'Close').length,
      short: scored.filter((r) => r.Status === 'Short').length,
      toTest: scored.filter((r) => r.Status === 'Not tested' || r.Status === 'Check timing').length,
    }];
  },
});

dash.calc('benchscore', {
  title: 'Benchmark score per player',
  description: 'For each player with a Position: how many scored tests (bench, squat, sprints and Bronco, not body weight) meet the target, out of the tests he has a usable result for. Close is within 5 percent. Still to test counts tests not done or marked Check timing.',
  inputs: ['bench'],
  fn: (bench) => {
    const names = [...new Set(bench.map((r) => r.Client))];
    return names.map((n) => {
      const mine = bench.filter((r) => r.Client === n && r.Target != null && r.Better !== 'Reference');
      const scored = mine.filter((r) => r.Status === 'Meets' || r.Status === 'Close' || r.Status === 'Short');
      return {
        Client: n,
        OnTarget: scored.filter((r) => r.Status === 'Meets').length,
        Scored: scored.length,
        Close: scored.filter((r) => r.Status === 'Close').length,
        Short: scored.filter((r) => r.Status === 'Short').length,
        ToTest: mine.length - scored.length,
      };
    });
  },
});

dash.calc('homegroups', {
  title: 'Clients in each home page group',
  description: 'Counts the Today tab rows for each panel on the home page: rugby players and fat loss or recomp clients in a running block (by client type), clients starting soon or still a Draft, finished blocks and paused clients. Josh and Petro are counted on their own.',
  inputs: ['todayx', 'blocks'],
  fn: (today, blocks) => {
    const me = ['Josh', 'Petro'];
    const typeOf = (name) => (blocks.find((b) => b.Client === name) || {}).Type;
    const clients = today.filter((r) => !me.includes(r.Client));
    return [
      {Group: 'rugby', Clients: clients.filter((r) => r.Phase === 'Running' && typeOf(r.Client) === 'Rugby').length},
      {Group: 'fat', Clients: clients.filter((r) => r.Phase === 'Running' && typeOf(r.Client) !== 'Rugby').length},
      {Group: 'next', Clients: clients.filter((r) => r.Phase === 'Starting' || r.Status === 'Draft').length},
      {Group: 'finished', Clients: clients.filter((r) => r.Status === 'Finished').length},
      {Group: 'paused', Clients: clients.filter((r) => r.Status === 'Paused').length},
      {Group: 'me', Clients: today.filter((r) => me.includes(r.Client)).length},
    ];
  },
});

/* At risk check for fat loss clients */
const pptYearDate = (s, todayMs) => {
  const mon = {Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11};
  const m = String(s || '').match(/(\d{1,2})\s+([A-Za-z]{3})[a-z]*(?:\s+(\d{4}))?/);
  if (!m || mon[m[2]] === undefined) return null;
  if (m[3]) return Date.UTC(+m[3], mon[m[2]], +m[1]);
  const y = new Date(todayMs).getUTCFullYear();
  const d = Date.UTC(y, mon[m[2]], +m[1]);
  return d > todayMs + 8 * 864e5 ? Date.UTC(y - 1, mon[m[2]], +m[1]) : d;
};
dash.calc('risk', {
  title: 'At risk check, fat loss clients',
  description: 'For each active fat loss or recomp client (not rugby, not Josh or Petro), six warning signs from this block: logging dropped (last week 2 or more days below the two weeks before, or under 3 days), plan days falling (under 60% two weeks running, or 20 points lower than two weeks before), weight stalled (fat loss only: four week average not lower than 3 weeks before), check in missed (no Check ins row for the last check in day once the block is a week old), gone quiet (3 or more days in a row without a log, from the Today tab) and a rough week (a week rating of 4 or less out of 10, or something written under Needs from you, on a check in from the last 10 days). One sign is Watch, two or more is At risk.',
  inputs: ['weekly', 'checkins', 'todayx', 'blocks', 'clients'],
  fn: (weekly, checkins, todayx, blocks, clients) => {
    const bh = new Date(Date.now() + 3 * 3600e3);
    const day0 = Date.UTC(bh.getUTCFullYear(), bh.getUTCMonth(), bh.getUTCDate());
    const fmt = (ms) => { const d = new Date(ms); return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()]; };
    const empty = /^(no|nothing|none|n\/?a|nope|all good|good|-|\.)?\.?$/i;
    return blocks.filter((b) => b.Me !== 'Yes' && b.Phase === 'Running' && b.Type !== 'Rugby').map((b) => {
      const c = clients.find((x) => x.Client === b.Client) || {};
      const t = todayx.find((x) => x.Client === b.Client) || {};
      const start = pptYearDate(c['Start date'], day0);
      const weeks = weekly.filter((w) => w.Client === b.Client && (start == null || (pptYearDate(w.To, day0) || 0) >= start));
      const reasons = [];
      const f = {LoggingDropped: false, PlanDaysFalling: false, WeightStalled: false, CheckinMissed: false, GoneQuiet: false, RoughWeek: false};
      const w0 = weeks[weeks.length - 1], w1 = weeks[weeks.length - 2], w2 = weeks[weeks.length - 3];
      if (w0 && typeof w0['Days logged'] === 'number' && (w0['Days in week'] || 7) >= 4) {
        const prev = [w1, w2].filter((w) => w && typeof w['Days logged'] === 'number');
        const avg = prev.length ? prev.reduce((s, w) => s + w['Days logged'], 0) / prev.length : null;
        if (avg != null && w0['Days logged'] <= avg - 2) { f.LoggingDropped = true; reasons.push('Logging down from ' + Math.round(avg) + ' to ' + w0['Days logged'] + ' days a week'); }
        else if (w0['Days logged'] < 3) { f.LoggingDropped = true; reasons.push('Only ' + w0['Days logged'] + ' days logged last week'); }
      }
      const adh = (w) => (w && typeof w.Adherence === 'number' ? w.Adherence : null);
      if (adh(w0) != null && adh(w1) != null && adh(w0) < 60 && adh(w1) < 60) { f.PlanDaysFalling = true; reasons.push('Plan days under 60% two weeks running (' + adh(w1) + '% then ' + adh(w0) + '%)'); }
      else if (adh(w0) != null && adh(w2) != null && adh(w2) - adh(w0) >= 20) { f.PlanDaysFalling = true; reasons.push('Plan days down from ' + adh(w2) + '% to ' + adh(w0) + '%'); }
      if (b.Type === 'Fat loss') {
        const avgs = weeks.map((w) => w['Four week avg']).filter((n) => typeof n === 'number');
        if (avgs.length >= 4 && avgs[avgs.length - 1] >= avgs[avgs.length - 4]) { f.WeightStalled = true; reasons.push('Four week average not down in 3 weeks (' + avgs[avgs.length - 4] + ' to ' + avgs[avgs.length - 1] + ' kg)'); }
      }
      const ciDay = b.CheckinDay === 'Sunday' ? 0 : 6;
      let last = day0 - 864e5;
      while (new Date(last).getUTCDay() !== ciDay) last -= 864e5;
      const mine = checkins.filter((x) => x.Client === b.Client);
      if (start != null && start <= last - 6 * 864e5) {
        const got = mine.some((x) => { const d = pptYearDate(x['Week ending'], day0) || pptYearDate(x.Sent, day0); return d != null && d >= last - 864e5; });
        if (!got) { f.CheckinMissed = true; reasons.push('No check in for ' + fmt(last)); }
      }
      if (typeof t['Blank run'] === 'number' ? t['Blank run'] >= 3 : parseFloat(t['Blank run']) >= 3) { f.GoneQuiet = true; reasons.push(t['Blank run'] + ' days in a row without a log'); }
      const recent = mine.map((x) => ({x, d: pptYearDate(x['Week ending'], day0) || pptYearDate(x.Sent, day0)})).filter((o) => o.d != null && o.d >= day0 - 10 * 864e5).sort((a, z) => z.d - a.d)[0];
      if (recent) {
        const need = String(recent.x['Needs from you'] || '').trim();
        if (typeof recent.x['Week rating'] === 'number' && recent.x['Week rating'] <= 4) { f.RoughWeek = true; reasons.push('Rated their week ' + recent.x['Week rating'] + ' out of 10'); }
        else if (need && !empty.test(need)) { f.RoughWeek = true; reasons.push('Asked you for: ' + (need.length > 70 ? need.slice(0, 67) + '...' : need)); }
      }
      const signs = Object.values(f).filter(Boolean).length;
      return Object.assign({Client: b.Client, Type: b.Type, Level: signs >= 2 ? 'At risk' : signs === 1 ? 'Watch' : 'OK', Signs: signs, Reasons: reasons.join('; '), Price: typeof c.Price === 'number' ? c.Price : 0}, f);
    });
  },
});

/* Renewals and money */
dash.calc('money', {
  title: 'Renewals and money per client',
  description: 'One row per client (not Josh or Petro): price per block and renewal stage from the Clients tab, block end date and days left, and the at risk level for fat loss clients.',
  inputs: ['blocks', 'clients', 'risk'],
  fn: (blocks, clients, risk) => {
    const bh = new Date(Date.now() + 3 * 3600e3);
    const day0 = Date.UTC(bh.getUTCFullYear(), bh.getUTCMonth(), bh.getUTCDate());
    return blocks.filter((b) => b.Me !== 'Yes').map((b) => {
      const c = clients.find((x) => x.Client === b.Client) || {};
      const r = risk.find((x) => x.Client === b.Client);
      const end = b.EndsDate ? Date.parse(b.EndsDate + 'T00:00:00Z') : null;
      return {
        Client: b.Client, Status: b.Status, Type: b.Type,
        Price: typeof c.Price === 'number' ? c.Price : 0,
        Renewal: c.Renewal || (typeof c.Price === 'number' && c.Price > 0 ? 'Not asked' : 'Free proof'),
        Ends: b.Ends, EndsDate: b.EndsDate,
        DaysLeft: end != null ? Math.round((end - day0) / 864e5) : null,
        Risk: r ? r.Level : '',
        Row: c.Row || null,
      };
    });
  },
});
dash.calc('moneysum', {
  title: 'Money and retention',
  description: 'From the renewals rows: BD in active blocks, BD in active blocks ending in the next 30 days that are not yet renewed or lost, BD with clients at risk, the renewals to ask about (paid blocks ending within 14 days still at Not asked), and the retention rate, Renewed out of Renewed plus Lost.',
  inputs: ['money'],
  fn: (money) => {
    const act = money.filter((m) => m.Status === 'Active');
    const open = (m) => m.Renewal !== 'Renewed' && m.Renewal !== 'Lost' && m.Renewal !== 'Free proof';
    const ren = money.filter((m) => m.Renewal === 'Renewed').length, lost = money.filter((m) => m.Renewal === 'Lost').length;
    return [{
      activeBD: act.reduce((s, m) => s + m.Price, 0),
      paying: act.filter((m) => m.Price > 0).length,
      renewSoonBD: act.filter((m) => m.DaysLeft != null && m.DaysLeft <= 30 && m.Price > 0 && open(m)).reduce((s, m) => s + m.Price, 0),
      atRiskBD: act.filter((m) => m.Risk === 'At risk').reduce((s, m) => s + m.Price, 0),
      askSoon: act.filter((m) => m.DaysLeft != null && m.DaysLeft <= 14 && m.Price > 0 && m.Renewal === 'Not asked').length,
      retention: ren + lost ? Math.round((ren / (ren + lost)) * 100) : null,
      retentionFrom: ren + lost,
    }];
  },
});

dash.calc('riskcount', {
  title: 'At risk count',
  description: 'How many active fat loss clients are At risk (two or more warning signs) and on Watch (one sign).',
  inputs: ['risk'],
  fn: (risk) => [{atRisk: risk.filter((r) => r.Level === 'At risk').length, watch: risk.filter((r) => r.Level === 'Watch').length}],
});

/* Coaching view: what to do first, the last 14 days, the check in inbox, the client story and CRM checks */
const pptDay0 = () => { const b = new Date(Date.now() + 3 * 3600e3); return Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate()); };
const pptIso = (ms) => new Date(ms).toISOString().slice(0, 10);
const pptShort = (ms) => { const d = new Date(ms); return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()]; };
const pptIsoMs = (s) => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : null; };
const pptAnyMs = (s, day0) => (pptIsoMs(s) != null ? pptIsoMs(s) : pptYearDate(s, day0));
const pptMine = (rowClient, name) => rowClient === name || String(rowClient).startsWith(name + ' block');
const pptNothing = /^(no|nothing|none|non|n\/?a|nope|all good|good|nothing really|-|\.)?[\s.!]*$/i;

dash.calc('strip', {
  title: 'Last 14 days, day by day',
  description: 'One row per client per day for the last 14 days, for running clients. Rugby players: Trained when the Sessions tab has a workout that day, Missed on a training day without one (Monday to Friday, or Sunday to Thursday for players on that week), Rest on the other two days. Everyone else: Full when the Log tab score is 70 percent or more of the plan, Part when the day was logged below that, Trained when only a workout came in, Missed when nothing did. Today with nothing yet is Open. Days before the block started are Before.',
  inputs: ['blocks', 'clients', 'log', 'sessions'],
  fn: (blocks, clients, log, sessions) => {
    const day0 = pptDay0();
    const out = [];
    blocks.filter((b) => b.Phase === 'Running' && b.Me !== 'Yes').forEach((b) => {
      const c = clients.find((x) => x.Client === b.Client) || {};
      const start = pptYearDate(c['Start date'], day0);
      const logs = {};
      log.filter((l) => pptMine(l.Client, b.Client)).forEach((l) => { logs[String(Math.round(l['Day key'] || 0))] = l; });
      const sess = new Set(sessions.filter((x) => x.Client === b.Client).map((x) => String(x.Date).slice(0, 10)));
      for (let i = 13; i >= 0; i -= 1) {
        const ms = day0 - i * 864e5, iso = pptIso(ms), wd = new Date(ms).getUTCDay();
        const l = logs[iso.replace(/-/g, '')];
        let state;
        if (b.Type === 'Rugby') state = sess.has(iso) ? 'Trained' : start != null && ms < start ? 'Before' : i === 0 ? 'Open' : (b.CheckinDay === 'Saturday' ? wd >= 5 : wd === 0 || wd === 6) ? 'Rest' : 'Missed';
        else if (l && l['Out of'] > 0 && l.Score != null) state = l.Score / l['Out of'] >= 0.7 ? 'Full' : 'Part';
        else if (l) state = 'Part';
        else if (sess.has(iso)) state = 'Trained';
        else state = start != null && ms < start ? 'Before' : i === 0 ? 'Open' : 'Missed';
        out.push({Client: b.Client, Type: b.Type, Date: iso, Day: pptShort(ms), State: state, Score: l && l.Score != null && l['Out of'] ? l.Score + ' of ' + l['Out of'] : ''});
      }
    });
    return out;
  },
});

dash.calc('consist', {
  title: 'Consistency over the last 14 days',
  description: 'From the day by day rows: days done (trained or logged), days that counted (today only once something is in, rest days and days before the block left out), the percentage, and the current run of days without a miss.',
  inputs: ['strip'],
  fn: (strip) => [...new Set(strip.map((r) => r.Client))].map((name) => {
    const rows = strip.filter((r) => r.Client === name);
    const hit = (r) => ['Trained', 'Full', 'Part'].includes(r.State);
    const due = rows.filter((r) => hit(r) || r.State === 'Missed');
    let run = 0;
    for (let i = rows.length - 1; i >= 0; i -= 1) { if (hit(rows[i])) run += 1; else if (rows[i].State === 'Missed' || rows[i].State === 'Before') break; }
    const done = due.filter(hit).length;
    return {Client: name, Type: rows[0].Type, Done: done, Due: due.length, Pct: due.length ? Math.round((done / due.length) * 100) : null, Run: run};
  }),
});

dash.calc('inbox', {
  title: 'Check in inbox',
  description: 'One row per running client who should have checked in on their last check in day (Saturday, or Sunday for players on Monday to Friday). It holds the newest check in from the last 10 days. State is Needs a note until a Ready coach note is dated on or after that check in\'s week ending, then Note sent. Note not ready means a coach note is written for it but not marked Ready. Behind is Yes when nothing newer came in for the last check in day. Not sent when no check in came for that day. Look first marks a week rated 4 or less out of 10, or something written under Needs from you.',
  inputs: ['blocks', 'clients', 'checkins', 'notes'],
  fn: (blocks, clients, checkins, notes) => {
    const day0 = pptDay0();
    return blocks.filter((b) => b.Phase === 'Running' && b.Me !== 'Yes').map((b) => {
      const c = clients.find((x) => x.Client === b.Client) || {};
      const start = pptYearDate(c['Start date'], day0);
      let due = day0;
      while (new Date(due).getUTCDay() !== (b.CheckinDay === 'Sunday' ? 0 : 6)) due -= 864e5;
      const mine = checkins.filter((x) => pptMine(x.Client, b.Client))
        .map((x) => ({x, end: pptYearDate(x['Week ending'], day0), sent: pptYearDate(x.Sent, day0)}))
        .filter((o) => (o.end || o.sent) != null && (o.sent || o.end) >= day0 - 10 * 864e5)
        .sort((a, z) => (z.sent || z.end) - (a.sent || a.end));
      const o = mine[0];
      if (!o && (start == null || start > due - 5 * 864e5)) return null;
      const base = {Client: b.Client, Type: b.Type, Day: b.CheckinDay, Due: pptShort(due)};
      if (!o) return Object.assign(base, {State: 'Not sent', LookFirst: 'No', Order: 2, Sent: '', Rating: null});
      const x = o.x, end = o.end || o.sent;
      const need = String(x['Needs from you'] || '').trim();
      const asks = !pptNothing.test(need);
      const after = notes.filter((n) => n.Client === b.Client && (pptAnyMs(n['Show from'], day0) || 0) >= end);
      const answered = after.some((n) => String(n.Ready).toUpperCase() === 'TRUE');
      const draft = !answered && after.length > 0;
      const low = typeof x['Week rating'] === 'number' && x['Week rating'] <= 4;
      return Object.assign(base, {
        State: answered ? 'Note sent' : draft ? 'Note not ready' : 'Needs a note', Behind: end < due - 864e5 ? 'Yes' : 'No', LookFirst: low || asks ? 'Yes' : 'No', Order: answered ? 3 : low || asks ? 0 : 1,
        Sent: pptShort(o.sent || end), CheckinClient: x.Client, Week: x.Week, WeekEnding: x['Week ending'],
        Rating: x['Week rating'], Energy: x.Energy, Sleep: x.Sleep, Hunger: x.Hunger, Stress: x.Stress,
        Win: x.Win || '', Hardest: x['Hardest moment'] || '', InTheWay: x['Got in the way'] || '', ComingUp: x['Coming up'] || '', Needs: asks ? need : '',
      });
    }).filter(Boolean).sort((a, z) => a.Order - z.Order || a.Client.localeCompare(z.Client));
  },
});

dash.calc('todo', {
  title: 'Do this first',
  description: 'One row per client who needs something from Joshua today, most urgent first: Call (the CRM says call), Talk to them (fat loss client at risk, two or more warning signs), Go live (a Draft whose start date is here), Check in to answer (low week or asked for something, no Ready note since), Remind (rugby player with no workout on the last training day, or a client the CRM says to message), Renewal (a block ending within 14 days that is not renewed). Why is the main reason and Also holds the rest.',
  inputs: ['todayx', 'blocks', 'risk', 'inbox', 'money', 'sessions'],
  fn: (todayx, blocks, risk, inbox, money, sessions) => {
    const day0 = pptDay0();
    const kinds = {Call: 0, 'Talk to them': 1, 'Go live': 2, 'Check in to answer': 3, Remind: 4, Renewal: 5};
    return blocks.filter((b) => b.Me !== 'Yes').map((b) => {
      const t = todayx.find((x) => x.Client === b.Client) || {};
      const items = [];
      if (b.Phase === 'Running') {
        const act = String(t['Next action'] || '');
        const quiet = typeof t['Blank run'] === 'number' ? t['Blank run'] : null;
        const r = risk.find((x) => x.Client === b.Client);
        const rugby = b.Type === 'Rugby';
        if (/call/i.test(act)) items.push(['Call', quiet ? quiet + ' days without a log' : act]);
        const why = r ? String(r.Reasons).split('; ').filter((x) => !/days in a row without a log/.test(x)).join('; ') : '';
        if (r && r.Level === 'At risk') items.push(['Talk to them', /call/i.test(act) && why ? why : r.Reasons]);
        if (!/call/i.test(act) && act && act !== 'On track') items.push(['Remind', rugby ? (t.LastSession ? 'Last workout ' + t.LastSession : 'No workout logged yet') : act + (quiet ? ', ' + quiet + (quiet === 1 ? ' day' : ' days') + ' without a log' : '')]);
        const ci = inbox.find((x) => x.Client === b.Client);
        if (ci && (ci.State === 'Needs a note' || ci.State === 'Note not ready') && ci.LookFirst === 'Yes') items.push(['Check in to answer', (ci.Rating != null ? 'Rated the week ' + ci.Rating + ' out of 10' : 'Check in from ' + ci.Sent) + (ci.Needs ? ', asked: ' + (ci.Needs.length > 70 ? ci.Needs.slice(0, 67) + '...' : ci.Needs) : '')]);
        const m = money.find((x) => x.Client === b.Client) || {};
        if (m.DaysLeft != null && m.DaysLeft <= 14 && m.Renewal !== 'Renewed' && m.Renewal !== 'Lost') items.push(['Renewal', (m.DaysLeft < 0 ? 'Block ended ' : 'Block ends ') + String(m.Ends).replace(/ \d{4}$/, '') + (m.Price > 0 ? ', ' + m.Price + ' BD, ' + m.Renewal.toLowerCase() : ', free client, plan what comes next')]);
      } else if (b.Phase === 'Draft' && b.StartsIn != null && b.StartsIn <= 3) {
        const n = sessions.filter((x) => x.Client === b.Client).length;
        items.push(['Go live', (b.StartsIn <= 0 ? 'Block started ' : 'Block starts ') + b.Starts + (n ? ', ' + n + (n === 1 ? ' session' : ' sessions') + ' already logged' : ', nothing logged yet')]);
      }
      if (!items.length) return null;
      items.sort((a, z) => kinds[a[0]] - kinds[z[0]]);
      return {Client: b.Client, Type: b.Type, Kind: items[0][0], Why: items[0][1], Also: items.slice(1).map((i) => (i[0] === 'Talk to them' ? '' : i[0] + ': ') + i[1]).join('. '), Items: items.length, Order: kinds[items[0][0]], Quiet: typeof t['Blank run'] === 'number' ? t['Blank run'] : 0, Last: t.LastSession || '', EndsOn: b.Ends ? b.Ends.replace(/ \d{4}$/, '') : '', Today: pptIso(day0)};
    }).filter(Boolean).sort((a, z) => a.Order - z.Order || z.Quiet - a.Quiet || a.Client.localeCompare(z.Client));
  },
});
dash.calc('todocount', {
  title: 'How many clients need something today',
  description: 'Rows on the Do this first list, and the check ins still waiting for a coach note.',
  inputs: ['todo', 'inbox'],
  fn: (todo, inbox) => [{todo: todo.length, inbox: inbox.filter((r) => r.State === 'Needs a note' || r.State === 'Note not ready').length, notsent: inbox.filter((r) => r.State === 'Not sent').length}],
});

dash.calc('upnext', {
  title: 'Starting soon and not live',
  description: 'Clients who are Active with a start date still ahead, and clients still a Draft on the Clients tab, with their start day and any sessions already logged.',
  inputs: ['blocks', 'sessions'],
  fn: (blocks, sessions) => blocks.filter((b) => b.Me !== 'Yes' && (b.Phase === 'Starting' || b.Phase === 'Draft')).map((b) => ({
    Client: b.Client, Type: b.Type, Phase: b.Phase, Starts: b.Starts, StartsIn: b.StartsIn, Weeks: b.WeeksTotal,
    Sessions: sessions.filter((x) => x.Client === b.Client).length,
  })).sort((a, z) => (a.StartsIn == null ? 999 : a.StartsIn) - (z.StartsIn == null ? 999 : z.StartsIn) || a.Client.localeCompare(z.Client)),
});

dash.calc('events', {
  title: 'Client story',
  description: 'Everything that happened with each client in the last 60 days, newest first: app sessions, weekly check ins, coach notes marked Ready, the block start and the block end.',
  inputs: ['blocks', 'clients', 'sessions', 'checkins', 'notes'],
  fn: (blocks, clients, sessions, checkins, notes) => {
    const day0 = pptDay0(), from = day0 - 60 * 864e5;
    const out = [];
    const add = (name, ms, kind, title, text) => { if (ms != null && ms >= from && ms <= day0 + 7 * 864e5) out.push({Client: name, Date: pptIso(ms), Day: pptShort(ms), Kind: kind, Title: title, Text: text || ''}); };
    blocks.forEach((b) => {
      const c = clients.find((x) => x.Client === b.Client) || {};
      add(b.Client, pptYearDate(c['Start date'], day0), 'Block', 'Block started', b.WeeksTotal ? b.WeeksTotal + ' weeks, ends ' + b.Ends : '');
      if (b.EndsDate) add(b.Client, pptIsoMs(b.EndsDate), 'Block', b.EndsDate < pptIso(day0) ? 'Block ended' : 'Block ends', '');
      sessions.filter((x) => x.Client === b.Client).forEach((x) => add(b.Client, pptIsoMs(x.Date), 'Workout', x.Session || 'Workout', [x['Total kg'] ? Math.round(x['Total kg']).toLocaleString('en-GB') + ' kg lifted' : '', x['Average RPE'] ? 'RPE ' + x['Average RPE'] : '', x.Note || ''].filter(Boolean).join(', ')));
      checkins.filter((x) => pptMine(x.Client, b.Client)).forEach((x) => add(b.Client, pptYearDate(x.Sent, day0) || pptYearDate(x['Week ending'], day0), 'Check in', 'Check in' + (x['Week rating'] != null ? ', week rated ' + x['Week rating'] + ' out of 10' : ''), [x.Win ? 'Win: ' + x.Win : '', !pptNothing.test(String(x['Needs from you'] || '')) ? 'Needs: ' + x['Needs from you'] : ''].filter(Boolean).join('. ')));
      notes.filter((x) => x.Client === b.Client && String(x.Ready).toUpperCase() === 'TRUE').forEach((x) => add(b.Client, pptAnyMs(x['Show from'], day0), 'Note', 'Your note', String(x['Note to client'] || '')));
    });
    const order = {Block: 0, Note: 1, 'Check in': 2, Workout: 3};
    return out.sort((a, z) => z.Date.localeCompare(a.Date) || order[a.Kind] - order[z.Kind]);
  },
});

dash.calc('crmfix', {
  title: 'Things to fix in the CRM',
  description: 'Checks on the Clients tab for running, starting and Draft clients: a missing start date, block length, email, app code, price or renewal stage, a rugby player with no Position or whose Start date and Block start are more than 3 days apart, a fat loss or recomp client with no start weight, and an Active client whose block has already ended.',
  inputs: ['blocks', 'clients'],
  fn: (blocks, clients) => {
    const day0 = pptDay0();
    const out = [];
    blocks.filter((b) => b.Me !== 'Yes' && ['Running', 'Starting', 'Draft'].includes(b.Phase)).forEach((b) => {
      const c = clients.find((x) => x.Client === b.Client) || {};
      const add = (check, problem) => out.push({Client: b.Client, Type: b.Type, Check: check, Problem: problem});
      if (!c['Start date']) add('Start date', 'No start date');
      if (!c.Weeks) add('Weeks', 'No block length');
      if (!c.Email) add('Email', 'No email, so no log link or check in reaches them');
      if (!c.Code) add('Code', 'No app code');
      if (c.Price == null) add('Price', 'No price, so they\'re missing from your money numbers. Put 0 if free');
      else if (!c.Renewal) add('Renewal', 'No renewal stage');
      if (b.Type === 'Rugby') {
        if (!c.Position) add('Position', 'No position, so no benchmarks');
        const a = pptYearDate(c['Start date'], day0), z = pptYearDate(c['Block start'], day0);
        if (a != null && z != null && Math.abs(a - z) > 3 * 864e5) add('Dates', 'Start date is ' + pptShort(a) + ' but the app program starts ' + pptShort(z));
      } else if (c['Start weight'] == null && b.Phase === 'Running') add('Start weight', 'No start weight, so no weight change shows');
      if (b.Phase === 'Running' && b.EndsDate && b.EndsDate < pptIso(day0)) add('Status', 'Block ended ' + b.Ends + ' and still Active');
    });
    return out;
  },
});

dash.calc('weighins', {
  title: 'Weigh ins by week of the block',
  description: 'One row per block week with a weigh in, for fat loss and recomp clients in this block: the Weight on the Weekly tab, or where that week has none, the weight on the Log tab. A weigh in on the first morning of a new week counts for the week that just ended, the way the client trackers show it, so the day one weight is the start and not a week.',
  inputs: ['blocks', 'clients', 'weekly', 'log'],
  fn: (blocks, clients, weekly, log) => {
    const day0 = pptDay0();
    const out = [];
    blocks.filter((b) => b.Me !== 'Yes' && b.Type !== 'Rugby').forEach((b) => {
      const c = clients.find((x) => x.Client === b.Client) || {};
      const start = pptYearDate(c['Start date'], day0);
      const firstDay = c.Schedule === 'Mon to Fri' ? 1 : 0;
      const by = {};
      log.filter((l) => l.Client === b.Client && typeof l.Weight === 'number' && l.Weight > 20 && l.Week != null).forEach((l) => {
        const k = String(Math.round(l['Day key'] || 0));
        const ms = Date.UTC(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8));
        if (start != null && ms < start) return;
        const wk = new Date(ms).getUTCDay() === firstDay ? l.Week - 1 : l.Week;
        if (wk >= 1) by[wk] = l.Weight;
      });
      weekly.filter((w) => w.Client === b.Client && typeof w.Weight === 'number' && w.Weight > 20 && w.Week != null && (start == null || (pptYearDate(w.To, day0) || start) >= start)).forEach((w) => { by[w.Week] = w.Weight; });
      Object.keys(by).map(Number).sort((a, z) => a - z).forEach((wk) => out.push({Client: b.Client, Week: wk, Kg: Math.round(by[wk] * 10) / 10}));
    });
    return out;
  },
});

dash.calc('place', {
  title: 'Where each client is in the block',
  description: 'One row per client: the week and day of the block today (day 1 is the start date, the last day is weeks times 7), days left, the block dates, and for fat loss and recomp clients the same lines as their tracker: goal, start weight, latest weigh in and its date (Log tab, or the newest week on the Weekly tab when the log has none), the weight on a check in form when that is newer, the change since the start, the four week average and the kilos still to go.',
  inputs: ['blocks', 'clients', 'today', 'log', 'checkins', 'weighins'],
  fn: (blocks, clients, today, log, checkins, weighins) => {
    const day0 = pptDay0();
    const kg = (n) => String(Math.round(n * 10) / 10);
    return blocks.filter((b) => b.Client).map((b) => {
      const c = clients.find((x) => x.Client === b.Client) || {};
      const t = today.find((x) => x.Client === b.Client) || {};
      const start = pptYearDate(c['Start date'], day0);
      const total = c.Weeks ? c.Weeks * 7 : null;
      const live = b.Phase === 'Running' || b.Phase === 'Starting' || b.Phase === 'Draft';
      const day = live && start != null && total && day0 >= start ? Math.min(total, Math.round((day0 - start) / 864e5) + 1) : null;
      const firstDay = c.Schedule === 'Mon to Fri' ? 1 : 0;
      const weekOf = (ms) => ms - ((new Date(ms).getUTCDay() - firstDay + 7) % 7) * 864e5;
      const week = day != null ? Math.min(c.Weeks, Math.max(1, Math.round((weekOf(day0) - weekOf(start)) / (7 * 864e5)) + 1)) : null;
      const o = {
        Client: b.Client, Type: b.Type, Phase: b.Phase, Me: b.Me,
        Week: week, WeekOf: c.Weeks || null, Day: day, DayOf: total,
        Done: day != null ? Math.round((day / total) * 100) : 0,
        DaysLeft: day != null ? total - day : null, StartsIn: b.StartsIn, Starts: b.Starts,
        Where: day != null ? 'Week ' + week + ' of ' + c.Weeks + ', day ' + day + ' of ' + total : b.Phase === 'Starting' ? 'Starts ' + b.Starts : b.Phase === 'Draft' ? 'Not live yet' : b.Phase || '',
        Block: start != null && b.EndsDate ? pptShort(start) + ' to ' + pptShort(pptIsoMs(b.EndsDate)) + (b.Type !== 'Rugby' && c['Weigh day'] ? ', weighs in on ' + c['Weigh day'] + 's' : '') : '',
      };
      if (b.Type === 'Rugby') return o;
      const sw = c['Start weight'], tw = c['Target weight'];
      const logs = log.filter((l) => l.Client === b.Client && typeof l.Weight === 'number' && l.Weight > 20).map((l) => { const k = String(Math.round(l['Day key'] || 0)); return {ms: Date.UTC(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8)), kg: l.Weight}; });
      const cis = checkins.filter((x) => x.Client === b.Client && typeof x.Weight === 'number' && x.Weight > 20).map((x) => ({ms: pptYearDate(x['Week ending'], day0) || pptYearDate(x.Sent, day0), kg: x.Weight}));
      const inBlock = (x) => x.ms != null && (start == null || x.ms >= start);
      const newest = (list) => list.filter(inBlock).sort((a, z) => z.ms - a.ms)[0];
      const wks = weighins.filter((w) => w.Client === b.Client);
      const lastLog = newest(logs), lastCi = newest(cis), lastWk = wks[wks.length - 1];
      const last = lastLog ? {kg: lastLog.kg, line: kg(lastLog.kg) + ' kg on ' + pptShort(lastLog.ms)} : lastWk ? {kg: lastWk.Kg, line: kg(lastWk.Kg) + ' kg in week ' + lastWk.Week} : lastCi ? {kg: lastCi.kg, line: kg(lastCi.kg) + ' kg on ' + pptShort(lastCi.ms)} : null;
      const diff = last && typeof sw === 'number' ? Math.round((last.kg - sw) * 10) / 10 : null;
      const ciNewer = !!(lastCi && lastLog && lastCi.ms > lastLog.ms);
      const togo = (v) => {
        if (typeof tw !== 'number' || typeof v !== 'number') return '';
        const d = Math.round((v - tw) * 10) / 10;
        if (sw === tw) return Math.abs(d) <= 1 ? 'Holding' : kg(Math.abs(d)) + ' kg ' + (d > 0 ? 'above' : 'under') + ' ' + kg(tw) + ' kg';
        return d !== 0 && (d > 0) === (sw > tw) ? kg(Math.abs(d)) + ' kg to ' + kg(tw) + ' kg' : 'Target reached';
      };
      const togoNow = last ? togo(last.kg) : sw !== tw ? togo(sw) : '';
      const n = Math.min(4, wks.length);
      const avg = String(t['Four week avg'] || '');
      return Object.assign(o, {
        GoalLine: (c.Goal || 'Fat loss') + (typeof sw === 'number' && typeof tw === 'number' ? (sw === tw ? ', hold ' + kg(sw) + ' kg' : ', ' + kg(sw) + ' kg to ' + kg(tw) + ' kg') : ''),
        StartLine: typeof sw === 'number' ? kg(sw) + ' kg' : '',
        LatestLine: last ? last.line : '',
        CheckinLine: ciNewer ? kg(lastCi.kg) + ' kg on ' + pptShort(lastCi.ms) : '',
        ChangeLine: diff == null ? '' : diff === 0 ? 'Level' : kg(Math.abs(diff)) + ' kg ' + (diff < 0 ? 'down' : 'up'),
        AverageLine: /\d/.test(avg) ? avg.replace(/\s*kg$/, '') + ' kg' : 'Not yet, ' + n + ' of 4 weigh ins',
        ToGoLine: togoNow + (ciNewer && togo(lastCi.kg) !== togoNow ? ', ' + (/ to /.test(togoNow) ? togo(lastCi.kg).replace(/ to .*/, '') : togo(lastCi.kg)).toLowerCase() + ' on their check in' : ''),
        ReadLine: c.Goal === 'Recomp' ? 'Weight should hold while the strength numbers climb. Look at the four week average, not one morning.' : 'Watch the four week average come down. One weigh in can be off by a kilo.',
      });
    });
  },
});

/* Weight change that also counts clients whose last weight is only on the Weekly tab */
dash.calc('lost', {
  title: 'Weight change since the start weight',
  description: 'For clients with a Start weight: the last weight on the Today tab, or where that is empty the newest week on the Weekly tab. Lost is start minus now, so a minus number is a gain. Pct is how far they are to the target weight. Josh and Petro are left out.',
  inputs: ['blocks', 'clients', 'weighins'],
  fn: (blocks, clients, weighins) => blocks.filter((b) => b.Me !== 'Yes' && typeof b.StartKg === 'number').map((b) => {
    const c = clients.find((x) => x.Client === b.Client) || {};
    const wk = weighins.filter((w) => w.Client === b.Client).slice(-1)[0];
    const now = typeof b.LatestKg === 'number' ? b.LatestKg : wk ? wk.Kg : null;
    if (now == null) return null;
    const lost = Math.round((b.StartKg - now) * 10) / 10, goal = c['Target weight'];
    const way = typeof goal === 'number' ? b.StartKg - goal : 0;
    return {Client: b.Client, Type: b.Type, Phase: b.Phase, StartKg: b.StartKg, NowKg: now, GoalKg: typeof goal === 'number' ? goal : null, LostKg: lost, Pct: way ? Math.max(0, Math.min(100, Math.round((lost / way) * 100))) : null};
  }).filter(Boolean).sort((a, z) => z.LostKg - a.LostKg || a.Client.localeCompare(z.Client)),
});

/* ---- Added 28 December 2026: muscle map, training totals, plan ticks, weights ---- */
const pptMuscleMap = [
  [/rotational.*(throw|med)|med ball throw/, {obliques: 1, abs: 0.6}],
  [/pull apart/, {deltoids: 0.8, 'upper-back': 0.6}],
  [/squat|leg press|lunge|step up|sled|wall sit|leg extension/, {quadriceps: 1, gluteal: 0.6, adductors: 0.3}],
  [/romanian|hamstring|nordic|leg curl|good morning/, {hamstring: 1, gluteal: 0.5, 'lower-back': 0.3}],
  [/deadlift/, {gluteal: 1, hamstring: 0.7, 'lower-back': 0.6, trapezius: 0.4, quadriceps: 0.4, forearm: 0.3}],
  [/hip thrust|glute|bridge/, {gluteal: 1, hamstring: 0.4}],
  [/calf/, {calves: 1}],
  [/bench|push up|chest|dip|fly|crossover|incline|med ball/, {chest: 1, triceps: 0.6, deltoids: 0.4}],
  [/overhead|push press|shoulder|arm press|landmine|lateral raise|strict press|rotational press/, {deltoids: 1, triceps: 0.5, obliques: 0.3}],
  [/row|pull up|chin|pulldown|lat /, {'upper-back': 1, biceps: 0.6, forearm: 0.3}],
  [/face pull|rear delt/, {deltoids: 0.7, trapezius: 0.7, 'upper-back': 0.4}],
  [/clean|snatch|jump|bound/, {quadriceps: 0.7, gluteal: 0.8, trapezius: 0.5, calves: 0.4}],
  [/pallof|rollout|plank|abs|core|sit up|dead bug|leg raise|crunch|knee raise/, {abs: 1, obliques: 0.6}],
  [/curl/, {biceps: 1, forearm: 0.4}],
  [/tricep|skull|pushdown/, {triceps: 1}],
  [/farmer|carry|yoke/, {forearm: 1, trapezius: 0.8, abs: 0.4}],
  [/shrug/, {trapezius: 1}],
];
const pptMuscleName = {gluteal: 'Glutes', quadriceps: 'Quads', deltoids: 'Shoulders', chest: 'Chest', triceps: 'Triceps', 'upper-back': 'Back', trapezius: 'Traps', hamstring: 'Hamstrings', obliques: 'Obliques', calves: 'Calves', abs: 'Abs', biceps: 'Biceps', 'lower-back': 'Lower back', forearm: 'Forearms', adductors: 'Inner thighs'};
const pptLifts = (text) => String(text || '').split(';').map((p) => p.trim().match(/^(.+?) (\d+) (?:sets?|rounds?)(?:, top (.+))?$/)).filter(Boolean).map((m) => ({name: m[1], sets: +m[2], top: m[3] || ''}));
const pptMonday = (ms) => ms - ((new Date(ms).getUTCDay() + 6) % 7) * 864e5;

dash.calc('muscles', {
  title: 'Sets by muscle',
  description: 'Counts the sets in the Lifts column of the Sessions tab and shares each set over the muscles that lift works (the main muscle counts a full set, helpers count part of one). Client All is every client in the last 14 days. A client\'s own rows count every session in the app. Josh and Petro only have their own rows.',
  inputs: ['sessions', 'blocks'],
  fn: (sessions, blocks) => {
    const day0 = pptDay0();
    const me = (n) => (blocks.find((b) => b.Client === n) || {}).Me === 'Yes';
    const tot = {};
    const add = (who, k, v) => { tot[who] = tot[who] || {}; tot[who][k] = (tot[who][k] || 0) + v; };
    sessions.forEach((s) => {
      const ms = pptIsoMs(s.Date);
      const recent = ms != null && ms <= day0 && ms > day0 - 14 * 864e5 && !me(s.Client);
      pptLifts(s.Lifts).forEach((l) => {
        const hit = pptMuscleMap.find(([re]) => re.test(l.name.toLowerCase()));
        if (!hit) return;
        Object.keys(hit[1]).forEach((k) => { add(s.Client, k, l.sets * hit[1][k]); if (recent) add('All', k, l.sets * hit[1][k]); });
      });
    });
    const out = [];
    Object.keys(tot).forEach((who) => Object.keys(tot[who]).sort((a, z) => tot[who][z] - tot[who][a]).forEach((k) => out.push({Client: who, Key: k, Muscle: pptMuscleName[k], Sets: Math.round(tot[who][k])})));
    return out;
  },
});

dash.calc('days14', {
  title: 'Kilos lifted per day',
  description: 'Every day of the last 14 with the kilos, sets and sessions logged in the app by clients. Josh and Petro are left out.',
  inputs: ['sessions', 'blocks'],
  fn: (sessions, blocks) => {
    const day0 = pptDay0();
    const me = new Set(blocks.filter((b) => b.Me === 'Yes').map((b) => b.Client));
    return Array.from({length: 14}, (_, i) => {
      const ms = day0 - (13 - i) * 864e5, iso = pptIso(ms);
      const mine = sessions.filter((s) => !me.has(s.Client) && String(s.Date).slice(0, 10) === iso);
      return {Date: iso, Day: pptShort(ms), Kg: Math.round(mine.reduce((a, s) => a + (s['Total kg'] || 0), 0)), Sets: mine.reduce((a, s) => a + (s.Sets || 0), 0), Sessions: mine.length};
    });
  },
});

dash.calc('kg14', {
  title: 'Kilos and sessions per client, last 14 days',
  description: 'For every running client: kilos lifted and sessions logged in the app in the last 14 days.',
  inputs: ['sessions', 'blocks'],
  fn: (sessions, blocks) => {
    const from = pptIso(pptDay0() - 13 * 864e5);
    return blocks.filter((b) => b.Phase === 'Running' && b.Me !== 'Yes').map((b) => {
      const mine = sessions.filter((s) => s.Client === b.Client && String(s.Date).slice(0, 10) >= from);
      const kg = Math.round(mine.reduce((a, s) => a + (s['Total kg'] || 0), 0));
      return {Client: b.Client, Type: b.Type, Kg: kg, Tonnes: Math.round(kg / 100) / 10, Sessions: mine.length};
    }).sort((a, z) => z.Kg - a.Kg || a.Client.localeCompare(z.Client));
  },
});

dash.calc('training', {
  title: 'Training totals',
  description: 'One row. The last 14 days: kilos, tonnes, sets and sessions for all clients, then days done out of days due for everyone, for rugby and for fat loss and recomp. KgWeek is the last full week, Monday to Sunday, KgBefore the week before it, and Change the percent between them.',
  inputs: ['days14', 'sessions', 'blocks', 'consist', 'kg14'],
  fn: (days, sessions, blocks, consist, kg14) => {
    const mon = pptMonday(pptDay0());
    const me = new Set(blocks.filter((b) => b.Me === 'Yes').map((b) => b.Client));
    const week = (from) => sessions.filter((s) => { const ms = pptIsoMs(s.Date); return ms != null && !me.has(s.Client) && ms >= from && ms < from + 7 * 864e5; });
    const kg = (l) => Math.round(l.reduce((a, s) => a + (s['Total kg'] || 0), 0));
    const last = week(mon - 7 * 864e5), before = week(mon - 14 * 864e5);
    const sum = (l, f) => l.reduce((a, r) => a + (r[f] || 0), 0);
    const rug = consist.filter((c) => c.Type === 'Rugby'), fat = consist.filter((c) => c.Type !== 'Rugby');
    const pct = (a, b) => (b ? Math.round((a / b) * 100) : null);
    const kr = sum(kg14.filter((r) => r.Type === 'Rugby'), 'Kg');
    return [{
      Kg: sum(days, 'Kg'), Tonnes: Math.round(sum(days, 'Kg') / 100) / 10, Sets: sum(days, 'Sets'), Sessions: sum(days, 'Sessions'),
      KgWeek: kg(last), KgBefore: kg(before), SessionsWeek: last.length, Change: kg(before) ? Math.round((kg(last) / kg(before) - 1) * 100) : null,
      Done: sum(consist, 'Done'), Due: sum(consist, 'Due'), Pct: pct(sum(consist, 'Done'), sum(consist, 'Due')),
      RugbyTonnes: Math.round(kr / 100) / 10, RugbySessions: sum(kg14.filter((r) => r.Type === 'Rugby'), 'Sessions'), RugbyDone: sum(rug, 'Done'), RugbyDue: sum(rug, 'Due'), RugbyCount: rug.length,
      FatDone: sum(fat, 'Done'), FatDue: sum(fat, 'Due'), FatPct: pct(sum(fat, 'Done'), sum(fat, 'Due')), FatCount: fat.length,
    }];
  },
});

dash.calc('feel', {
  title: 'How they feel',
  description: 'One row: the average energy, sleep, hunger and stress (out of 5) and week rating (out of 10) from the newest check in of each running client in the last 10 days, with the highest and lowest week.',
  inputs: ['inbox'],
  fn: (inbox) => {
    const rows = inbox.filter((r) => typeof r.Rating === 'number');
    const avg = (f) => { const v = rows.map((r) => r[f]).filter((n) => typeof n === 'number'); return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : null; };
    const by = rows.slice().sort((a, z) => z.Rating - a.Rating);
    return [{Checkins: rows.length, Energy: avg('Energy'), Sleep: avg('Sleep'), Hunger: avg('Hunger'), Stress: avg('Stress'), Rating: avg('Rating'),
      Best: by.length ? by[0].Client : '', BestRating: by.length ? by[0].Rating : null, Lowest: by.length > 1 ? by[by.length - 1].Client : '', LowestRating: by.length > 1 ? by[by.length - 1].Rating : null}];
  },
});

dash.calc('ticks', {
  title: 'Plan items ticked, day by day',
  description: 'For running fat loss and recomp clients: every item in Daily items on the Clients tab, plus the weekly habit, for each of the last 14 days. Done when it was ticked on the Log tab, Missed when the day was logged without it, No log when nothing came in, Before for days before the block. Short is the item without the amount.',
  inputs: ['blocks', 'clients', 'log'],
  fn: (blocks, clients, log) => {
    const day0 = pptDay0();
    const short = (s) => {
      const t = String(s).toLowerCase();
      const hit = [['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['afternoon', 'Afternoon'], ['dinner', 'Dinner'], ['snack', 'Snack'], ['protein', 'Protein'], ['water', 'Water'], ['step', 'Steps'], ['sleep', 'Sleep'], ['prehab', 'Prehab']].find(([k]) => t.includes(k));
      const n = String(s).replace(/^plan\s+/i, '').trim();
      return hit ? hit[1] : n.charAt(0).toUpperCase() + n.slice(1);
    };
    const out = [];
    blocks.filter((b) => b.Phase === 'Running' && b.Me !== 'Yes' && b.Type !== 'Rugby').forEach((b) => {
      const c = clients.find((x) => x.Client === b.Client) || {};
      const start = pptYearDate(c['Start date'], day0);
      const items = String(c['Daily items'] || '').split(',').map((s) => s.trim()).filter(Boolean);
      const logs = {};
      log.filter((l) => pptMine(l.Client, b.Client)).forEach((l) => { logs[String(Math.round(l['Day key'] || 0))] = l; });
      const rows = items.map((i) => ({Item: i, Short: short(i)}));
      if (c['Weekly habit']) rows.push({Item: c['Weekly habit'], Short: /train/i.test(c['Weekly habit']) ? 'Trained' : c['Weekly habit'], habit: true});
      rows.forEach((it, n) => {
        for (let i = 13; i >= 0; i -= 1) {
          const ms = day0 - i * 864e5, iso = pptIso(ms), l = logs[iso.replace(/-/g, '')];
          const ticked = l ? String(l.Ticked || '').split(',').map((s) => s.trim().toLowerCase()) : [];
          const yes = l && (it.habit ? /^y/i.test(String(l.Habit || '')) || ticked.includes(it.Item.toLowerCase()) : ticked.includes(it.Item.toLowerCase()));
          out.push({Client: b.Client, Order: n, Item: it.Item, Short: it.Short, Habit: it.habit ? 'Yes' : 'No', Date: iso, Day: pptShort(ms), State: l ? (yes ? 'Done' : 'Missed') : start != null && ms < start ? 'Before' : 'No log'});
        }
      });
    });
    return out;
  },
});

dash.calc('tickrate', {
  title: 'What gets ticked',
  description: 'Over the last 14 days, for running fat loss and recomp clients together: how often each kind of plan item was ticked out of the days it was logged. The weekly habits count together as Habit unless they are all training.',
  inputs: ['ticks'],
  fn: (ticks) => {
    const by = {};
    ticks.filter((t) => t.State === 'Done' || t.State === 'Missed').forEach((t) => {
      const k = t.Habit === 'Yes' ? 'Weekly habit' : t.Short;
      by[k] = by[k] || {Item: k, Done: 0, Logged: 0};
      by[k].Logged += 1; if (t.State === 'Done') by[k].Done += 1;
    });
    return Object.values(by).map((r) => Object.assign(r, {Pct: Math.round((r.Done / r.Logged) * 100)})).sort((a, z) => z.Pct - a.Pct || z.Logged - a.Logged);
  },
});

dash.calc('planweeks', {
  title: 'Plan days by week of the block',
  description: 'For running fat loss and recomp clients: Adherence from the Weekly tab for each finished week of this block. Pct is empty when nothing was logged that week.',
  inputs: ['blocks', 'clients', 'weekly'],
  fn: (blocks, clients, weekly) => {
    const day0 = pptDay0();
    const out = [];
    blocks.filter((b) => b.Phase === 'Running' && b.Me !== 'Yes' && b.Type !== 'Rugby').forEach((b) => {
      const c = clients.find((x) => x.Client === b.Client) || {};
      const start = pptYearDate(c['Start date'], day0);
      weekly.filter((w) => w.Client === b.Client && w.Week != null && (start == null || (pptYearDate(w.To, day0) || start) >= start)).forEach((w) => out.push({Client: b.Client, Week: w.Week, Weeks: b.WeeksTotal, Pct: w['Days logged'] ? w.Adherence : null, Logged: w['Days logged'], Days: w['Days in week'], Habit: w.Habit, HabitTarget: w['Habit target']}));
    });
    return out.sort((a, z) => a.Client.localeCompare(z.Client) || a.Week - z.Week);
  },
});

dash.calc('mornings', {
  title: 'Morning weights this block',
  description: 'For running fat loss and recomp clients: every weight on the Log tab since the block started, from the Weight column or from the habit amount when the client\'s question asks for the morning weight.',
  inputs: ['blocks', 'clients', 'log'],
  fn: (blocks, clients, log) => {
    const day0 = pptDay0();
    const out = [];
    blocks.filter((b) => b.Phase === 'Running' && b.Me !== 'Yes' && b.Type !== 'Rugby').forEach((b) => {
      const c = clients.find((x) => x.Client === b.Client) || {};
      const start = pptYearDate(c['Start date'], day0);
      const asks = /weight/i.test(String(c['Habit amount question'] || ''));
      log.filter((l) => l.Client === b.Client).forEach((l) => {
        const kg = typeof l.Weight === 'number' && l.Weight > 20 ? l.Weight : asks && typeof l.Amount === 'number' && l.Amount > 30 && l.Amount < 250 ? l.Amount : null;
        const k = String(Math.round(l['Day key'] || 0));
        const ms = Date.UTC(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8));
        if (kg == null || isNaN(ms) || (start != null && ms < start)) return;
        out.push({Client: b.Client, Date: pptIso(ms), Day: pptShort(ms), Kg: Math.round(kg * 10) / 10});
      });
    });
    return out.sort((a, z) => a.Client.localeCompare(z.Client) || a.Date.localeCompare(z.Date));
  },
});

dash.calc('lostsum', {
  title: 'Weight lost in total',
  description: 'One row: kilos lost by every client who is down, and how many of them there are. Fat counts only fat loss and recomp clients in a running block.',
  inputs: ['lost'],
  fn: (lost) => {
    const down = lost.filter((r) => r.LostKg > 0), fat = down.filter((r) => r.Phase === 'Running' && r.Type !== 'Rugby');
    const sum = (l) => Math.round(l.reduce((a, r) => a + r.LostKg, 0) * 10) / 10;
    return [{Kg: sum(down), Clients: down.length, FatKg: sum(fat), FatClients: fat.length}];
  },
});

dash.calc('added', {
  title: 'Strength added',
  description: 'One row per client and lift that went up: the first estimated max in the app (testing week where there was one) against the best since. Trap bar and barbell deadlift count as Deadlift. Josh and Petro are left out.',
  inputs: ['lifts'],
  fn: (lifts) => {
    const out = [];
    lifts.filter((l) => l.Me !== 'Yes').forEach((l) => ['Squat', 'Bench', 'Deadlift'].forEach((k) => { if (l['Gain' + k] > 0) out.push({Client: l.Client, Type: l.Type, Lift: k, From: l['Test' + k], To: l['Best' + k], Gain: l['Gain' + k]}); }));
    return out.sort((a, z) => z.Gain - a.Gain);
  },
});

dash.calc('kgweeks', {
  title: 'Kilos lifted per week, per client',
  description: 'For each client with sessions in the app: kilos and sessions per calendar week, Monday to Sunday, for the last 8 weeks that have a session. Label is the Monday the week starts on.',
  inputs: ['sessions'],
  fn: (sessions) => {
    const by = {};
    sessions.forEach((s) => {
      const ms = pptIsoMs(s.Date);
      if (ms == null || !s.Client) return;
      const mon = pptMonday(ms), k = s.Client + '|' + mon;
      by[k] = by[k] || {Client: s.Client, Monday: pptIso(mon), Label: pptShort(mon).slice(4), Kg: 0, Sessions: 0};
      by[k].Kg += s['Total kg'] || 0; by[k].Sessions += 1;
    });
    const rows = Object.values(by).map((r) => Object.assign(r, {Kg: Math.round(r.Kg), Tonnes: Math.round(r.Kg / 100) / 10})).sort((a, z) => a.Client.localeCompare(z.Client) || a.Monday.localeCompare(z.Monday));
    return rows.filter((r) => rows.filter((x) => x.Client === r.Client && x.Monday > r.Monday).length < 8);
  },
});
