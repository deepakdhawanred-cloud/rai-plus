/* Reports & Analytics: teacher/class summary, lesson delivery tracker, cover history, leave, trends. */
(function () {
  const VS = window.VS;
  const E = VS.esc;
  const STATUS = { taught: 'Taught as planned', other: 'Another subject', supervision: 'Supervision only', cancelled: "Didn't take place" };

  const TABS = [['teachers', 'Teacher Summary'], ['classes', 'Class Summary'], ['delivery', 'Lesson Delivery'], ['cover', 'Cover History'], ['leave', 'Leave'], ['trends', 'Trends'], ['changes', 'Cancelled & Modified']];
  VS.views.reports = function (tab) {
    if (!VS.can('rep.view')) return VS.noAccess();
    tab = tab || 'teachers';
    const r = VS.getRange('rep', 'month');
    const body = { teachers, classes, delivery, cover, leave, trends, changes }[tab](r);
    return VS.top('Reports & Analytics', 'What was planned, what happened, who was away and who covered.') + VS.tabs(TABS.map(([k, l]) => ['#/reports/' + k, l]), '#/reports/' + tab) +
      '<div class="card noprint">' + VS.rangeBar('rep', r) + '</div>' + body;
  };

  /* iterate lessons in a date range */
  function each(r, fn) {
    VS.range(r.from, r.to).forEach((date) => VS.lessonsOn(date).forEach((pl) => fn(date, pl)));
  }
  function inRange(r, d) { return d >= r.from && d <= r.to; }
  function absInRange(r) { return VS.state.absences.filter((a) => a.status === 'approved' && a.to >= r.from && a.from <= r.to); }
  function stats(r) {
    const ab = absInRange(r);
    const cov = VS.state.covers.filter((c) => inRange(r, c.date));
    const days = ab.reduce((n, a) => n + VS.leaveDays(a.from < r.from ? r.from : a.from, a.to > r.to ? r.to : a.to), 0);
    return '<div class="grid4" style="margin-bottom:14px"><div class="stat"><span>Total leaves</span><b>' + ab.filter((a) => a.kind === 'leave').length + '</b></div><div class="stat"><span>Total cover lessons</span><b>' + cov.length + '</b></div>' +
      '<div class="stat"><span>Leave days</span><b>' + days.toFixed(1) + '</b></div><div class="stat"><span>Faculty on leave</span><b>' + new Set(ab.map((a) => a.staff)).size + '</b></div></div>';
  }

  /* ---------- teacher summary ---------- */
  function teachers(r) {
    const tt = VS.published(r.to) || VS.state.timetables[0];
    const rows = {};
    VS.teachers().forEach((t) => (rows[t.id] = { t, periods: 0, days: new Set(), mins: 0, absent: 0, cover: 0, leaves: 0 }));
    each(r, (date, pl) => pl.teachers.forEach((t) => {
      const x = rows[t]; if (!x) return;
      x.periods++; x.days.add(date);
      const s = VS.periodSlots(VS.published(date)).find((y) => y.n === pl.period); if (s) x.mins += VS.mins(s.end) - VS.mins(s.start);
      if (VS.isAbsent(t, date, pl.period)) x.absent++;
    }));
    VS.state.covers.filter((c) => inRange(r, c.date)).forEach((c) => { if (rows[c.substitute]) rows[c.substitute].cover++; });
    absInRange(r).forEach((a) => { if (rows[a.staff] && a.kind === 'leave') rows[a.staff].leaves++; });
    const list = Object.values(rows).filter((x) => x.periods || x.cover || x.leaves).sort((a, b) => b.periods - a.periods);
    const tot = list.reduce((o, x) => ({ p: o.p + x.periods, l: o.l + x.leaves, a: o.a + x.absent, c: o.c + x.cover }), { p: 0, l: 0, a: 0, c: 0 });
    VS._rep = [['Teacher', 'Periods', 'Days', 'Avg/Day', 'Hrs/Day', 'Leaves', 'Absent', 'Cover Given']].concat(list.map((x) => [x.t.name, x.periods, x.days.size, (x.periods / (x.days.size || 1)).toFixed(1), (x.mins / 60 / (x.days.size || 1)).toFixed(1), x.leaves, x.absent, x.cover]));
    return stats(r) + '<div class="card"><div class="row"><h3 style="margin:0">Teacher Summary</h3><span class="sp"></span><button class="btn sm" data-act="repCsv" data-n="teacher-summary">Export</button></div>' +
      '<div class="grid4" style="margin:12px 0"><div class="stat blue"><span>Total periods</span><b>' + tot.p + '</b></div><div class="stat amber"><span>Total leaves</span><b>' + tot.l + '</b></div><div class="stat red"><span>Periods missed</span><b>' + tot.a + '</b></div><div class="stat green"><span>Cover given</span><b>' + tot.c + '</b></div></div>' +
      '<table class="t"><tr>' + VS._rep[0].map((h, i) => '<th' + (i ? ' class="num"' : '') + '>' + h + '</th>').join('') + '</tr>' + VS._rep.slice(1).map((row) => '<tr>' + row.map((c, i) => '<td' + (i ? ' class="num"' : '') + '>' + (i ? c : '<b>' + E(c) + '</b>') + '</td>').join('') + '</tr>').join('') + '</table>' +
      '<p class="muted small">Periods: scheduled in the published timetable · Absent: periods needing a substitute · Cover Given: periods taken as the substitute.</p></div>';
  }
  VS.on('repCsv', (d) => VS.download(d.n + '.csv', VS.csv(VS._rep)));

  /* ---------- class summary ---------- */
  function classes(r) {
    const rows = {};
    VS.state.classes.forEach((k) => (rows[k.id] = { k, p: 0, covered: 0, missed: 0, other: 0 }));
    each(r, (date, pl) => pl.classes.forEach((c) => {
      const x = rows[c]; x.p++;
      const rec = VS.state.delivery[date + '|' + pl.id];
      if (rec && rec.status === 'cancelled') x.missed++;
      if (rec && rec.status === 'other') x.other++;
      if (pl.teachers.some((t) => VS.isAbsent(t, date, pl.period))) x.covered++;
    }));
    VS._rep = [['Class', 'Planned', 'Taught by a substitute', 'Another subject', "Didn't take place", 'Delivered %']].concat(Object.values(rows).map((x) => [x.k.name, x.p, x.covered, x.other, x.missed, x.p ? Math.round((x.p - x.missed) / x.p * 100) : 100]));
    return '<div class="card"><div class="row"><h3 style="margin:0">Class Summary</h3><span class="sp"></span><button class="btn sm" data-act="repCsv" data-n="class-summary">Export</button></div><table class="t" style="margin-top:10px"><tr>' + VS._rep[0].map((h, i) => '<th' + (i ? ' class="num"' : '') + '>' + h + '</th>').join('') + '</tr>' +
      VS._rep.slice(1).map((row) => '<tr>' + row.map((c, i) => '<td' + (i ? ' class="num"' : '') + '>' + (i ? c + (i === 5 ? '%' : '') : '<b>' + E(c) + '</b>') + '</td>').join('') + '</tr>').join('') + '</table></div>';
  }

  /* ---------- lesson delivery tracker ---------- */
  VS.delState = VS.delState || { by: 'teacher', date: VS.today(), who: '' };
  function delivery(r) {
    const D = VS.delState;
    const agg = {};
    const keyOf = (pl, t) => (D.by === 'teacher' ? [t] : D.by === 'subject' ? [pl.subject] : pl.classes);
    const nameOf = (k) => (D.by === 'teacher' ? VS.staff(k).name : D.by === 'subject' ? VS.subject(k).name : VS.klass(k).name);
    let planned = 0, mins = 0; const tot = { taught: 0, other: 0, supervision: 0, cancelled: 0, notrec: 0 };
    const cov = { n: 0, teach: 0, sup: 0 };
    each(r, (date, pl) => {
      const rec = VS.state.delivery[date + '|' + pl.id];
      const st = rec ? rec.status : 'taught';
      const s = VS.periodSlots(VS.published(date)).find((y) => y.n === pl.period);
      const m = s ? VS.mins(s.end) - VS.mins(s.start) : 0;
      const ks = D.by === 'teacher' ? pl.teachers : keyOf(pl);
      ks.forEach((k) => {
        const a = agg[k] || (agg[k] = { planned: 0, mins: 0, taught: 0, other: 0, supervision: 0, cancelled: 0, notrec: 0 });
        a.planned++; a.mins += m; a[st]++; if (!rec) a.notrec++;
      });
      planned++; mins += m; tot[st]++; if (!rec) tot.notrec++;
      pl.teachers.forEach((t) => { if (VS.isAbsent(t, date, pl.period)) { const c = VS.coverFor(date, pl, t); if (c) { cov.n++; if (c.kind === 'supervision') cov.sup++; else cov.teach++; } } });
    });
    const rows = Object.entries(agg).sort((a, b) => nameOf(a[0]).localeCompare(nameOf(b[0])));
    VS._rep = [[D.by[0].toUpperCase() + D.by.slice(1), 'Planned', 'Hours', 'Taught as Planned', 'Not Recorded', 'Another Subject', 'Supervision', "Didn't Take Place", 'Delivered']].concat(rows.map(([k, a]) => [nameOf(k), a.planned, (a.mins / 60).toFixed(1), a.taught, a.notrec, a.other, a.supervision, a.cancelled, Math.round((a.planned - a.cancelled) / a.planned * 100) + '%']));
    return '<div class="grid4" style="grid-template-columns:repeat(5,1fr);margin-bottom:14px"><div class="stat blue"><span>Planned</span><b>' + planned + '</b><span>' + (mins / 60).toFixed(1) + ' h</span></div><div class="stat green"><span>Taught as planned</span><b>' + tot.taught + '</b><span>' + tot.notrec + ' not recorded</span></div>' +
      '<div class="stat amber"><span>Another subject</span><b>' + tot.other + '</b></div><div class="stat"><span>Supervision only</span><b>' + tot.supervision + '</b></div><div class="stat red"><span>Didn’t take place</span><b>' + tot.cancelled + '</b></div></div>' +
      recorder() +
      '<div class="card"><div class="row"><h3 style="margin:0">Planned against what happened</h3><span class="muted small">Anything not recorded counts as taught as planned.</span><span class="sp"></span><div class="seg">' + [['teacher', 'By Teacher'], ['subject', 'By Subject'], ['class', 'By Class']].map(([k, l]) => '<button class="' + (D.by === k ? 'on' : '') + '" data-act="delBy" data-v="' + k + '">' + l + '</button>').join('') + '</div><button class="btn sm" data-act="repCsv" data-n="lesson-delivery">Export</button></div>' +
      '<table class="t" style="margin-top:10px"><tr>' + VS._rep[0].map((h, i) => '<th' + (i ? ' class="num"' : '') + '>' + h + '</th>').join('') + '</tr>' + VS._rep.slice(1).map((row) => '<tr>' + row.map((c, i) => '<td' + (i ? ' class="num"' : '') + '>' + (i ? c : '<b>' + E(c) + '</b>') + '</td>').join('') + '</tr>').join('') + '</table></div>' +
      '<div class="card"><h3>Cover</h3><div class="grid4"><div class="stat"><span>Lessons with cover</span><b>' + cov.n + '</b></div><div class="stat"><span>Planned as teaching</span><b>' + cov.teach + '</b></div><div class="stat"><span>Planned as supervision</span><b>' + cov.sup + '</b></div></div></div>';
  }
  function recorder() {
    const D = VS.delState;
    const ls = VS.lessonsOn(D.date).filter((p) => !D.who || p.teachers.includes(D.who) || p.classes.includes(D.who)).sort((a, b) => a.period - b.period);
    const canRec = VS.can('cal.manage') || true; // every teacher can record their own lessons
    const mine = (p) => VS.can('cal.manage') || p.teachers.includes(VS.state.currentUser);
    return '<div class="card"><div class="row"><h3 style="margin:0">Record what happened</h3><input type="date" value="' + D.date + '" data-change="delDate"><select data-change="delWho"><option value="">Everyone</option><optgroup label="Teachers">' + VS.opts(VS.teachers(), D.who) + '</optgroup><optgroup label="Classes">' + VS.opts(VS.state.classes, D.who) + '</optgroup></select><span class="sp"></span>' +
      (VS.can('cal.manage') ? '<button class="btn sm" data-act="delAll" data-v="taught">Mark all taught</button>' : '') + '</div>' +
      (ls.length ? '<div style="max-height:340px;overflow:auto;margin-top:10px"><table class="t"><tr><th>P</th><th>Subject</th><th>Class</th><th>Teacher</th><th>What happened</th><th>Note</th></tr>' + ls.map((p) => {
        const rec = VS.state.delivery[D.date + '|' + p.id] || {};
        const dis = mine(p) && canRec ? '' : ' disabled';
        return '<tr><td>' + p.period + '</td><td>' + VS.subjChip(p.subject) + '</td><td class="small">' + E(VS.names(p.classes, VS.klass)) + '</td><td class="small">' + E(VS.names(p.teachers, VS.staff)) + '</td><td><select data-change="delSet" data-p="' + p.id + '"' + dis + '><option value="">Not recorded</option>' +
          Object.entries(STATUS).map(([k, l]) => '<option value="' + k + '"' + (rec.status === k ? ' selected' : '') + '>' + l + '</option>').join('') + '</select>' + (rec.status === 'other' ? ' <select data-change="delOther" data-p="' + p.id + '"' + dis + '>' + VS.opts(VS.state.subjects, rec.subject, 'Which subject?') + '</select>' : '') + '</td>' +
          '<td><input type="text" value="' + E(rec.note || '') + '" placeholder="Topic covered / reason" data-change="delNote" data-p="' + p.id + '"' + dis + '></td></tr>';
      }).join('') + '</table></div>' : '<p class="muted">No lessons on ' + VS.fmtDate(D.date) + '.</p>') + '</div>';
  }
  const rec = (pid) => { const k = VS.delState.date + '|' + pid; return VS.state.delivery[k] || (VS.state.delivery[k] = { by: VS.state.currentUser }); };
  VS.on('delBy', (d) => { VS.delState.by = d.v; VS.render(); });
  VS.onChange('delDate', (d, el) => { VS.delState.date = el.value; VS.render(); });
  VS.onChange('delWho', (d, el) => { VS.delState.who = el.value; VS.render(); });
  VS.onChange('delSet', (d, el) => {
    const k = VS.delState.date + '|' + d.p;
    if (!el.value) delete VS.state.delivery[k]; else { const x = rec(d.p); x.status = el.value; x.at = new Date().toISOString(); }
    if (el.value === 'cancelled') { const p = VS.lessonsOn(VS.delState.date).find((x) => x.id === d.p); if (p) VS.notify('lessonCancelled', p.teachers, VS.subject(p.subject).name + ' for ' + VS.names(p.classes, VS.klass) + ' on ' + VS.fmtDate(VS.delState.date) + ' P' + p.period + ' did not take place'); }
    VS.save(); VS.render();
  });
  VS.onChange('delOther', (d, el) => { rec(d.p).subject = el.value; VS.save(); });
  VS.onChange('delNote', (d, el) => { rec(d.p).note = el.value; VS.save(); });
  VS.on('delAll', (d) => { VS.lessonsOn(VS.delState.date).forEach((p) => { const x = rec(p.id); if (!x.status) x.status = d.v; }); VS.save(); VS.render(); });

  /* ---------- cover history ---------- */
  VS.covFilter = VS.covFilter || { away: '', sub: '' };
  function cover(r) {
    const F = VS.covFilter;
    const list = VS.state.covers.filter((c) => inRange(r, c.date) && (!F.away || c.absent === F.away) && (!F.sub || c.substitute === F.sub)).sort((a, b) => (a.date + String(a.period).padStart(2, '0') < b.date + String(b.period).padStart(2, '0') ? 1 : -1));
    const all = VS.state.covers.filter((c) => inRange(r, c.date));
    const awayIds = [...new Set(all.map((c) => c.absent))], subIds = [...new Set(all.map((c) => c.substitute))];
    VS._rep = [['Date', 'Original', 'Substitute', 'Period', 'Subject', 'Class', 'Changed By', 'Mode']].concat(list.map((c) => [c.date, VS.staff(c.absent).name, VS.staff(c.substitute).name, c.period, VS.subject(c.subject).name, VS.names(c.classes, VS.klass), VS.staff(c.by).name, c.mode]));
    return '<div class="grid3" style="margin-bottom:14px"><div class="stat blue"><span>Lessons with cover</span><b>' + all.length + '</b></div><div class="stat red"><span>Teachers away</span><b>' + awayIds.length + '</b></div><div class="stat green"><span>Substitutes</span><b>' + subIds.length + '</b></div></div>' +
      '<div class="card"><div class="row"><select data-change="covF" data-k="away"><option value="">All teachers away (' + awayIds.length + ')</option>' + VS.opts(awayIds.map(VS.staff), F.away) + '</select><select data-change="covF" data-k="sub"><option value="">All substitutes (' + subIds.length + ')</option>' + VS.opts(subIds.map(VS.staff), F.sub) + '</select><span class="sp"></span><button class="btn sm" data-act="repCsv" data-n="cover-history">Export</button></div>' +
      '<table class="t" style="margin-top:10px"><tr><th>Date</th><th>Original</th><th>Substitute</th><th>Period</th><th>Subject</th><th>Class</th><th>Changed by</th><th></th></tr>' + list.map((c) => '<tr><td>' + VS.fmtDate(c.date) + '</td><td style="color:#dc2626">' + E(VS.staff(c.absent).name) + '</td><td style="color:#059669">' + E(VS.staff(c.substitute).name) + '</td><td>P' + c.period + '</td><td>' + E(VS.subject(c.subject).name) + '</td><td class="small">' + E(VS.names(c.classes, VS.klass)) + '</td><td class="small">' + E(VS.staff(c.by).name) + (c.mode === 'auto' ? ' <span class="pill pri">Auto</span>' : '') + '</td><td>' +
        (VS.can('cal.manage') ? '<button class="btn sm danger" data-act="covDel" data-id="' + c.id + '">✕</button>' : '') + '</td></tr>').join('') + '</table>' + (list.length ? '' : '<p class="muted">No cover in this range.</p>') + '</div>';
  }
  VS.onChange('covF', (d, el) => { VS.covFilter[d.k] = el.value; VS.render(); });
  VS.on('covDel', (d) => VS.confirm('Remove cover', 'Remove this cover assignment?', 'Remove', () => { VS.state.covers = VS.state.covers.filter((c) => c.id !== d.id); VS.save(); VS.render(); }, 'danger'));

  /* ---------- leave ---------- */
  function leave(r) {
    const ab = absInRange(r).sort((a, b) => (a.from < b.from ? 1 : -1));
    const byType = {}; const byStaff = {};
    ab.forEach((a) => {
      const days = VS.leaveDays(a.from < r.from ? r.from : a.from, a.to > r.to ? r.to : a.to) * (a.allDay ? 1 : 0.5);
      const t = a.kind === 'duty' ? 'Duty' : VS.leaveType(a.leaveType).name;
      byType[t] = (byType[t] || 0) + days;
      const s = byStaff[a.staff] || (byStaff[a.staff] = {}); s[t] = (s[t] || 0) + days;
    });
    const types = Object.keys(byType);
    const max = Math.max(1, ...Object.values(byType));
    VS._rep = [['Staff'].concat(types, ['Total days'])].concat(Object.entries(byStaff).map(([s, o]) => [VS.staff(s).name].concat(types.map((t) => o[t] || 0), [Object.values(o).reduce((a, b) => a + b, 0)])));
    return stats(r) + '<div class="grid2"><div class="card"><h3>Leave type breakdown</h3>' + (types.length ? types.map((t) => '<div style="margin-bottom:8px"><div class="row"><span>' + E(t) + '</span><span class="sp"></span><b>' + byType[t] + ' days</b></div><div class="bar"><i style="width:' + Math.round(byType[t] / max * 100) + '%;background:#6366f1"></i></div></div>').join('') : '<p class="muted">No leave data for the selected period.</p>') + '</div>' +
      '<div class="card"><div class="row"><h3 style="margin:0">Leave by staff</h3><span class="sp"></span><button class="btn sm" data-act="repCsv" data-n="leave-by-staff">Export</button></div><table class="t" style="margin-top:8px"><tr>' + VS._rep[0].map((h) => '<th>' + E(h) + '</th>').join('') + '</tr>' + VS._rep.slice(1).map((row) => '<tr>' + row.map((c) => '<td>' + E(c) + '</td>').join('') + '</tr>').join('') + '</table></div></div>' +
      '<div class="card"><h3>All leave and duty in range</h3><table class="t"><tr><th>Who</th><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Source</th></tr>' + ab.map((a) => '<tr><td>' + E(VS.staff(a.staff).name) + '</td><td>' + (a.kind === 'duty' ? 'Duty' : E(VS.leaveType(a.leaveType).name)) + '</td><td>' + VS.fmtDate(a.from) + '</td><td>' + VS.fmtDate(a.to) + '</td><td>' + VS.leaveDays(a.from, a.to) + '</td><td class="muted small">' + (a.source === 'request' ? 'Leave request' : 'Recorded') + '</td></tr>').join('') + '</table></div>';
  }

  /* ---------- trends ---------- */
  function trends(r) {
    const weeks = [];
    let w = VS.weekStart(r.from);
    while (w <= r.to) { weeks.push(w); w = VS.addDays(w, 7); }
    const data = weeks.map((ws) => {
      const we = VS.addDays(ws, 6);
      return { ws, leave: VS.state.absences.filter((a) => a.status === 'approved' && a.to >= ws && a.from <= we).length, cover: VS.state.covers.filter((c) => c.date >= ws && c.date <= we).length, cancelled: Object.entries(VS.state.delivery).filter(([k, v]) => k.slice(0, 10) >= ws && k.slice(0, 10) <= we && v.status === 'cancelled').length };
    });
    const max = Math.max(1, ...data.map((d) => Math.max(d.leave, d.cover, d.cancelled)));
    const bar = (v, c) => '<div class="bar" style="width:100%"><i style="width:' + Math.round(v / max * 100) + '%;background:' + c + '"></i></div>';
    return '<div class="card"><h3>Week by week</h3><table class="t"><tr><th>Week of</th><th>Absences</th><th></th><th>Cover lessons</th><th></th><th>Lessons not held</th><th></th></tr>' + data.map((d) => '<tr><td>' + VS.fmtDate(d.ws, { day: 'numeric', month: 'short' }) + '</td><td class="num">' + d.leave + '</td><td style="width:18%">' + bar(d.leave, '#ef4444') + '</td><td class="num">' + d.cover + '</td><td style="width:18%">' + bar(d.cover, '#f59e0b') + '</td><td class="num">' + d.cancelled + '</td><td style="width:18%">' + bar(d.cancelled, '#64748b') + '</td></tr>').join('') + '</table></div>';
  }

  /* ---------- cancelled & modified ---------- */
  function changes(r) {
    const list = Object.entries(VS.state.delivery).filter(([k, v]) => inRange(r, k.slice(0, 10)) && v.status && v.status !== 'taught').map(([k, v]) => {
      const [date, pid] = k.split('|'); const tt = VS.published(date); const p = tt && tt.placements.find((x) => x.id === pid);
      return { date, p, v };
    }).filter((x) => x.p).sort((a, b) => (a.date < b.date ? 1 : -1));
    VS._rep = [['Date', 'Period', 'Subject', 'Class', 'Teacher', 'What happened', 'Instead', 'Note', 'Recorded by']].concat(list.map((x) => [x.date, x.p.period, VS.subject(x.p.subject).name, VS.names(x.p.classes, VS.klass), VS.names(x.p.teachers, VS.staff), STATUS[x.v.status], x.v.subject ? VS.subject(x.v.subject).name : '', x.v.note || '', VS.staff(x.v.by).name]));
    return '<div class="card"><div class="row"><h3 style="margin:0">Cancelled & modified lessons</h3><span class="sp"></span><button class="btn sm" data-act="repCsv" data-n="cancelled-modified">Export</button></div>' + (list.length ? '<table class="t" style="margin-top:10px"><tr>' + VS._rep[0].map((h) => '<th>' + h + '</th>').join('') + '</tr>' + VS._rep.slice(1).map((row) => '<tr>' + row.map((c, i) => '<td>' + (i === 0 ? VS.fmtDate(c) : E(c)) + '</td>').join('') + '</tr>').join('') + '</table>' : '<p class="muted">Nothing recorded as cancelled, swapped for another subject or supervision only. Record it on the Lesson Delivery tab.</p>') + '</div>';
  }
})();
