/* Absence & Cover: cover board, absences, leave requests, my leave, my cover. */
(function () {
  const VS = window.VS;
  const E = VS.esc;
  VS.coverDate = VS.coverDate || VS.today();
  VS.absFilter = VS.absFilter || { span: 'week', kind: 'all' };

  VS.views.absence = function (tab) {
    tab = tab || 'cover';
    const pending = VS.state.requests.filter((r) => r.status === 'pending').length;
    const tabs = [];
    if (VS.can('cal.manage')) tabs.push(['#/absence/cover', 'Cover']);
    if (VS.can('leave.view')) tabs.push(['#/absence/list', 'Absences']);
    if (VS.can('leave.approve')) tabs.push(['#/absence/requests', 'Requests', pending || '']);
    tabs.push(['#/absence/my-leave', 'My Leave'], ['#/absence/my-cover', 'My Cover']);
    if (!tabs.some((t) => t[0] === '#/absence/' + tab)) tab = 'my-leave';
    const body = { cover, list, requests, 'my-leave': myLeave, 'my-cover': myCover }[tab]();
    return VS.top('Absence & Cover', 'Who is out, on leave or on duty, and who is taking their lessons.', VS.can('leave.manage') ? '<button class="btn pri" data-act="absRecord">Record Absence</button>' : '') +
      VS.tabs(tabs, '#/absence/' + tab) + body;
  };

  /* ---------------- cover board ---------------- */
  function cover() {
    const date = VS.coverDate;
    const items = VS.needsCover(date);
    const done = items.filter((i) => i.cover).length;
    const away = [...new Set(items.map((i) => i.absent))];
    let html = '<div class="card"><div class="row"><button class="btn sm" data-act="covDate" data-v="today">Today</button><button class="btn sm" data-act="covDate" data-v="-1">‹</button><button class="btn sm" data-act="covDate" data-v="1">›</button>' +
      '<input type="date" value="' + date + '" data-change="covDatePick"><b>' + VS.fmtDate(date, { weekday: 'long', day: 'numeric', month: 'long' }) + '</b>' + (VS.isSchoolDay(date) ? '' : ' <span class="pill bad">' + (VS.isHoliday(date) ? 'Holiday: ' + E(VS.isHoliday(date).name) : 'Not a school day') + '</span>') +
      '<span class="sp"></span><button class="btn sm" data-act="covCsv">Export</button><button class="btn sm" data-act="covWa">Share on WhatsApp</button><button class="btn sm pri" data-act="covAuto"' + (items.length - done ? '' : ' disabled') + '>Auto-Assign All</button></div>' +
      '<div class="row" style="margin-top:8px"><span class="pill warn">' + (items.length - done) + ' to arrange</span><span class="pill ok">' + done + ' arranged</span>' + (away.length ? '<span class="muted small">Away: ' + E(VS.names(away, VS.staff)) + '</span>' : '') + '</div></div>';
    if (!items.length) return html + '<div class="card empty-state"><b>Nobody is out on ' + VS.fmtDate(date) + '</b><br>When somebody is marked on leave or on duty, their lessons appear here.</div>';
    html += '<div class="card"><table class="t"><tr><th>Period</th><th>Lesson</th><th>Away</th><th>Substitute</th><th>Match</th><th></th></tr>';
    items.forEach((it, i) => {
      const cands = VS.candidates(it);
      const cur = it.cover ? it.cover.substitute : '';
      const opt = cands.map((c) => '<option value="' + c.id + '"' + (c.id === cur ? ' selected' : '') + '>' + E(c.name) + ' — L' + c.level + (c.flags.length ? ' ⚠ ' + E(c.flags.map((f) => f.text).join(', ')) : '') + ' · ' + c.dailyLoad + ' today</option>').join('');
      const curC = cands.find((c) => c.id === cur);
      const keep = cur && !curC ? '<option value="' + cur + '" selected>' + E(VS.staff(cur).name) + ' (assigned)</option>' : '';
      html += '<tr><td><b>P' + it.pl.period + '</b><div class="muted small">' + VS.periodTime(VS.published(date), it.pl.period) + '</div></td><td>' + VS.subjChip(it.pl.subject) + '<div class="small">' + E(VS.names(it.pl.classes, VS.klass)) + '</div></td>' +
        '<td>' + E(VS.staff(it.absent).name) + '</td><td><select data-change="covPick" data-i="' + i + '"><option value="">— Choose substitute (' + cands.length + ' free) —</option>' + keep + opt + '</select>' +
        (it.cover ? '<div class="muted small">' + (it.cover.mode === 'auto' ? 'Auto-assigned' : 'Assigned') + ' by ' + E(VS.staff(it.cover.by).name) + '</div>' : '') + '</td>' +
        '<td class="small">' + (curC ? E(VS.levelText[curC.level]) : cands[0] ? '<span class="muted">Best: ' + E(cands[0].name) + '</span>' : '<span class="pill bad">Nobody free</span>') + '</td><td>' +
        (it.cover ? '<button class="btn sm" data-act="covClear" data-i="' + i + '">Clear</button>' : '') + '</td></tr>';
    });
    VS._covItems = items;
    return html + '</table><p class="muted small">Ranking: 1 teaches this subject to this class · 2 same subject, same-level class · 3 teaches this class · 4 teaches a same-level class · 5 teaches this subject elsewhere · 6 free to supervise. Ties are broken by workload and cover balance (Settings → Absence & Cover). ⚠ = over a limit.</p></div>';
  }
  VS.on('covDate', (d) => { VS.coverDate = d.v === 'today' ? VS.today() : VS.addDays(VS.coverDate, +d.v); VS.render(); });
  VS.onChange('covDatePick', (d, el) => { if (el.value) { VS.coverDate = el.value; VS.render(); } });
  VS.onChange('covPick', (d, el) => { const it = VS._covItems[+d.i]; VS.assignCover(it, el.value || null, 'manual'); VS.save(); VS.render(); if (el.value) VS.toast(VS.staff(el.value).name + ' is covering P' + it.pl.period); });
  VS.on('covClear', (d) => { VS.assignCover(VS._covItems[+d.i], null); VS.save(); VS.render(); });
  VS.on('covAuto', () => { const n = VS.autoAssign(VS.coverDate); VS.save(); VS.render(); VS.toast(n + ' lessons arranged'); });
  VS.on('covCsv', () => {
    const rows = [['Date', 'Period', 'Subject', 'Classes', 'Away', 'Substitute']];
    VS.needsCover(VS.coverDate).forEach((i) => rows.push([i.date, i.pl.period, VS.subject(i.pl.subject).name, VS.names(i.pl.classes, VS.klass), VS.staff(i.absent).name, i.cover ? VS.staff(i.cover.substitute).name : '']));
    VS.download('cover-' + VS.coverDate + '.csv', VS.csv(rows));
  });
  VS.on('covWa', () => {
    const items = VS.needsCover(VS.coverDate);
    const txt = '*Arrangement — ' + VS.fmtDate(VS.coverDate) + '*\n' + items.map((i) => 'P' + i.pl.period + ' ' + VS.names(i.pl.classes, VS.klass) + ' (' + VS.subject(i.pl.subject).name + '): ' + (i.cover ? VS.staff(i.cover.substitute).name : 'NOT ARRANGED') + ' in place of ' + VS.staff(i.absent).name).join('\n');
    window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank');
  });

  /* ---------------- record absence ---------------- */
  function absenceForm(a) {
    a = a || { staff: '', kind: 'leave', leaveType: 'CL', from: VS.today(), to: VS.today(), allDay: true, periods: [], reason: '' };
    const tt = VS.published(VS.today()) || VS.state.timetables[0];
    return '<label class="f"><span>Who</span><select name="staff">' + VS.opts(VS.state.staff.filter((s) => s.active), a.staff, 'Choose staff…') + '</select></label>' +
      '<div class="grid2"><label class="f"><span>Kind</span><select name="kind"><option value="leave"' + (a.kind === 'leave' ? ' selected' : '') + '>On leave</option><option value="duty"' + (a.kind === 'duty' ? ' selected' : '') + '>On duty (exam, trip, training)</option></select></label>' +
      '<label class="f"><span>Leave type</span><select name="leaveType">' + VS.opts(VS.state.leaveTypes.filter((l) => l.active), a.leaveType) + '</select></label>' +
      '<label class="f"><span>From</span><input type="date" name="from" value="' + a.from + '"></label><label class="f"><span>To</span><input type="date" name="to" value="' + a.to + '"></label></div>' +
      '<label class="row"><input type="checkbox" name="allDay"' + (a.allDay ? ' checked' : '') + '> All day</label><p class="muted small">Or only these periods (untick All day):</p>' +
      VS.checks('periods', VS.periodSlots(tt).map((s) => ({ id: String(s.n), name: 'P' + s.n })), (a.periods || []).map(String)) +
      '<label class="f" style="margin-top:10px"><span>Reason / note</span><textarea name="reason">' + E(a.reason) + '</textarea></label>';
  }
  function readAbs(f) {
    const v = VS.formData(f);
    if (!v.staff) { VS.toast('Choose who is away', 'bad'); return null; }
    if (v.to < v.from) { VS.toast('"To" is before "From"', 'bad'); return null; }
    if (!v.allDay && !(v.periods || []).length) { VS.toast('Tick All day or choose periods', 'bad'); return null; }
    return { staff: v.staff, kind: v.kind, leaveType: v.kind === 'duty' ? null : v.leaveType, from: v.from, to: v.to, allDay: !!v.allDay, periods: (v.periods || []).map(Number), reason: v.reason };
  }
  VS.on('absRecord', (d) => {
    const a = d.id ? VS.state.absences.find((x) => x.id === d.id) : null;
    VS.modal(a ? 'Edit Absence' : 'Record Absence', absenceForm(a), [{ label: 'Cancel' }, { label: 'Save', cls: 'pri', onClick: (f) => {
      const v = readAbs(f); if (!v) return false;
      if (a) Object.assign(a, v); else VS.state.absences.push(Object.assign({ id: VS.uid('A'), status: 'approved', source: 'recorded', by: VS.state.currentUser }, v));
      VS.save(); VS.coverDate = v.from; location.hash = '#/absence/cover'; VS.render();
      VS.toast('Recorded — lessons needing cover are on the Cover tab');
    } }]);
  });
  VS.on('absDel', (d) => VS.confirm('Remove absence', 'Remove this absence? Cover already arranged for it is also removed.', 'Remove', () => {
    const a = VS.state.absences.find((x) => x.id === d.id);
    VS.state.absences = VS.state.absences.filter((x) => x.id !== d.id);
    VS.state.covers = VS.state.covers.filter((c) => !(c.absent === a.staff && c.date >= a.from && c.date <= a.to));
    VS.save(); VS.render();
  }, 'danger'));

  /* ---------------- absences list ---------------- */
  function list() {
    const F = VS.absFilter; const t = VS.today();
    const span = { week: [VS.weekStart(t), VS.addDays(VS.weekStart(t), 6)], next: [VS.addDays(VS.weekStart(t), 7), VS.addDays(VS.weekStart(t), 13)], three: [t, VS.addDays(t, 21)], all: ['0000', '9999'] }[F.span];
    let rows = VS.state.absences.filter((a) => a.to >= span[0] && a.from <= span[1]);
    if (F.kind === 'leave') rows = rows.filter((a) => a.kind === 'leave'); if (F.kind === 'duty') rows = rows.filter((a) => a.kind === 'duty');
    rows.sort((a, b) => (a.from < b.from ? 1 : -1));
    const ed = VS.can('leave.manage');
    const needs = (a) => { let n = 0, done = 0; VS.range(a.from, a.to).forEach((d) => VS.needsCover(d).filter((i) => i.absent === a.staff).forEach((i) => { n++; if (i.cover) done++; })); return [n, done]; };
    return '<div class="card"><div class="row">' + [['week', 'This Week'], ['next', 'Next Week'], ['three', 'Next 3 Weeks'], ['all', 'All']].map(([k, l]) => '<button class="btn sm' + (F.span === k ? ' pri' : '') + '" data-act="absSpan" data-v="' + k + '">' + l + '</button>').join('') +
      '<span class="sp"></span>' + [['all', 'All'], ['leave', 'Leave'], ['duty', 'Duty']].map(([k, l]) => '<button class="btn sm' + (F.kind === k ? ' pri' : '') + '" data-act="absKind" data-v="' + k + '">' + l + '</button>').join('') + '</div></div>' +
      (rows.length ? '<div class="card"><table class="t"><tr><th>Who</th><th>When</th><th>Type</th><th>Days</th><th>Cover</th><th>Reason</th><th></th></tr>' + rows.map((a) => {
        const [n, done] = needs(a);
        return '<tr><td><b>' + E(VS.staff(a.staff).name) + '</b></td><td>' + VS.fmtDate(a.from) + (a.to !== a.from ? ' – ' + VS.fmtDate(a.to) : '') + '<div class="muted small">' + (a.allDay ? 'All day' : 'Periods ' + a.periods.join(', ')) + '</div></td><td>' + (a.kind === 'duty' ? '<span class="pill pri">Duty</span>' : '<span class="pill">' + E(VS.leaveType(a.leaveType).name) + '</span>') + '</td><td>' + VS.leaveDays(a.from, a.to) + '</td>' +
          '<td>' + (n ? '<span class="pill ' + (done === n ? 'ok' : 'warn') + '">' + done + '/' + n + ' arranged</span>' : '<span class="muted small">—</span>') + '</td><td class="small">' + E(a.reason || '') + '</td><td class="num">' +
          (ed ? '<button class="btn sm" data-act="absGo" data-d="' + a.from + '">Cover</button> <button class="btn sm" data-act="absRecord" data-id="' + a.id + '">Edit</button> <button class="btn sm danger" data-act="absDel" data-id="' + a.id + '">✕</button>' : '') + '</td></tr>';
      }).join('') + '</table></div>' : '<div class="card empty-state"><b>Nobody is out</b><br>Nobody is recorded out on these days.</div>');
  }
  VS.on('absSpan', (d) => { VS.absFilter.span = d.v; VS.render(); });
  VS.on('absKind', (d) => { VS.absFilter.kind = d.v; VS.render(); });
  VS.on('absGo', (d) => { VS.coverDate = d.d; location.hash = '#/absence/cover'; });

  /* ---------------- requests ---------------- */
  function lessonsAffected(r) {
    const out = [];
    VS.range(r.from, r.to).forEach((date) => VS.lessonsOn(date).filter((p) => p.teachers.includes(r.staff) && (r.allDay || r.periods.includes(p.period))).forEach((pl) => out.push({ date, pl, absent: r.staff, cover: null })));
    return out.sort((a, b) => (a.date + a.pl.period < b.date + b.pl.period ? -1 : 1));
  }
  function requests() {
    const pend = VS.state.requests.filter((r) => r.status === 'pending');
    const done = VS.state.requests.filter((r) => r.status !== 'pending').slice(-20).reverse();
    return pend.map((r) => {
      const aff = lessonsAffected(r);
      return '<div class="card" style="border-color:#fde68a"><div class="row"><span class="pill warn">Waiting for you</span><span class="muted small">' + E(VS.leaveType(r.leaveType).name) + ' · ' + (r.allDay ? 'all day' : 'P' + r.periods.join(', ')) + ' · asked ' + new Date(r.askedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) + '</span></div>' +
        '<p><b>' + E(VS.staff(r.staff).name) + '</b> asks for ' + E(VS.leaveType(r.leaveType).name) + ', ' + VS.fmtDate(r.from) + (r.to !== r.from ? ' – ' + VS.fmtDate(r.to) : '') + ' (' + VS.leaveDays(r.from, r.to) + ' day' + (VS.leaveDays(r.from, r.to) > 1 ? 's' : '') + ')</p>' +
        (r.reason ? '<p class="muted">“' + E(r.reason) + '”</p>' : '') +
        '<div class="row"><input type="text" placeholder="Add a note" data-change="reqNote" data-id="' + r.id + '" value="' + E(r.note || '') + '" style="flex:1"><button class="btn danger" data-act="reqDecide" data-id="' + r.id + '" data-v="declined">Decline</button><button class="btn" data-act="reqDecide" data-id="' + r.id + '" data-v="approved">Approve</button><button class="btn pri" data-act="reqDecide" data-id="' + r.id + '" data-v="approved" data-arrange="1">Approve and Arrange Cover</button></div>' +
        (aff.length ? '<p class="b" style="margin-top:12px">If you approve, ' + aff.length + ' lesson' + (aff.length > 1 ? 's need' : ' needs') + ' cover</p><table class="t">' + aff.map((i) => { const e = VS.ease(i); return '<tr><td>' + VS.fmtDate(i.date, { day: 'numeric', month: 'short' }) + '</td><td>P' + i.pl.period + ' ' + VS.periodTime(VS.published(i.date), i.pl.period) + '</td><td>' + E(VS.subject(i.pl.subject).name) + ' · ' + E(VS.names(i.pl.classes, VS.klass)) + '</td><td>' + e.free + ' free' + (e.best ? ' · best ' + E(e.best.name) : '') + '</td><td><span class="pill ' + e.cls + '">' + e.label + '</span></td></tr>'; }).join('') + '</table>' : '<p class="muted small">No lessons affected in the published timetable.</p>') + '</div>';
    }).join('') + (pend.length ? '' : '<div class="card empty-state">No leave requests waiting.</div>') +
      '<div class="card"><h3>Decided recently</h3>' + (done.length ? '<table class="t">' + done.map((r) => '<tr><td>' + E(VS.staff(r.staff).name) + '</td><td>' + E(VS.leaveType(r.leaveType).name) + '</td><td>' + VS.fmtDate(r.from) + (r.to !== r.from ? ' – ' + VS.fmtDate(r.to) : '') + '</td><td><span class="pill ' + (r.status === 'approved' ? 'ok' : 'bad') + '">' + r.status + '</span></td><td class="muted small">' + E(r.note || '') + (r.decidedBy ? ' — ' + E(VS.staff(r.decidedBy).name) : '') + '</td></tr>').join('') + '</table>' : '<p class="muted">Nothing decided yet.</p>') + '</div>';
  }
  VS.onChange('reqNote', (d, el) => { VS.state.requests.find((r) => r.id === d.id).note = el.value; VS.save(); });
  VS.on('reqDecide', (d) => {
    const r = VS.state.requests.find((x) => x.id === d.id);
    r.status = d.v; r.decidedBy = VS.state.currentUser; r.decidedAt = new Date().toISOString();
    const dup = VS.state.absences.some((a) => a.staff === r.staff && a.status === 'approved' && a.from <= r.from && a.to >= r.to && a.allDay);
    if (d.v === 'approved' && !dup) VS.state.absences.push({ id: VS.uid('A'), staff: r.staff, kind: 'leave', leaveType: r.leaveType, from: r.from, to: r.to, allDay: r.allDay, periods: r.periods, reason: r.reason, status: 'approved', source: 'request', request: r.id, by: VS.state.currentUser });
    VS.notify('leaveDecidedPush', [r.staff], 'Your ' + VS.leaveType(r.leaveType).name + ' for ' + VS.fmtDate(r.from) + ' was ' + d.v + (r.note ? ': ' + r.note : ''), '#/absence/my-leave');
    let n = 0;
    if (d.arrange) VS.range(r.from, r.to).forEach((date) => (n += VS.autoAssign(date)));
    VS.save(); VS.render();
    VS.toast(d.v === 'approved' ? 'Approved' + (d.arrange ? ' · ' + n + ' lessons arranged' : '') : 'Declined');
    if (d.arrange) { VS.coverDate = r.from; location.hash = '#/absence/cover'; }
  });

  /* ---------------- my leave / my cover ---------------- */
  function myLeave() {
    const me = VS.state.currentUser;
    const mine = VS.state.requests.filter((r) => r.staff === me).slice().reverse();
    const recorded = VS.state.absences.filter((a) => a.staff === me && a.source !== 'request');
    return '<div class="card"><div class="row"><h3 style="margin:0">My Leave</h3><span class="sp"></span>' + (VS.state.leavePolicy.requestsEnabled ? '<button class="btn pri" data-act="leaveApply">Apply for Leave</button>' : '<span class="muted small">Leave requests are switched off</span>') + '</div>' +
      (mine.length || recorded.length ? '<table class="t" style="margin-top:10px"><tr><th>Type</th><th>When</th><th>Days</th><th>Status</th><th>Note</th><th></th></tr>' +
        mine.map((r) => '<tr><td>' + E(VS.leaveType(r.leaveType).name) + '</td><td>' + VS.fmtDate(r.from) + (r.to !== r.from ? ' – ' + VS.fmtDate(r.to) : '') + '</td><td>' + VS.leaveDays(r.from, r.to) + '</td><td><span class="pill ' + ({ approved: 'ok', declined: 'bad', pending: 'warn', withdrawn: '' }[r.status]) + '">' + r.status + '</span></td><td class="small">' + E(r.note || '') + '</td><td>' + (r.status === 'pending' ? '<button class="btn sm" data-act="leaveWithdraw" data-id="' + r.id + '">Withdraw</button>' : '') + '</td></tr>').join('') +
        recorded.map((a) => '<tr><td>' + (a.kind === 'duty' ? 'Duty' : E(VS.leaveType(a.leaveType).name)) + '</td><td>' + VS.fmtDate(a.from) + (a.to !== a.from ? ' – ' + VS.fmtDate(a.to) : '') + '</td><td>' + VS.leaveDays(a.from, a.to) + '</td><td><span class="pill ok">recorded</span></td><td></td><td></td></tr>').join('') + '</table>' : '<p class="muted">No leave coming up.</p>') + '</div>';
  }
  VS.on('leaveApply', () => {
    const tt = VS.published(VS.today()) || VS.state.timetables[0];
    VS.modal('Apply for Leave', '<label class="f"><span>Leave type</span><select name="leaveType">' + VS.opts(VS.state.leaveTypes.filter((l) => l.active && l.id !== 'AB'), 'CL') + '</select></label>' +
      '<div class="grid2"><label class="f"><span>From</span><input type="date" name="from" value="' + VS.addDays(VS.today(), 1) + '"></label><label class="f"><span>To</span><input type="date" name="to" value="' + VS.addDays(VS.today(), 1) + '"></label></div>' +
      '<label class="row"><input type="checkbox" name="allDay" checked> All day</label>' + VS.checks('periods', VS.periodSlots(tt).map((s) => ({ id: String(s.n), name: 'P' + s.n })), []) +
      '<label class="f" style="margin-top:10px"><span>Reason</span><textarea name="reason" placeholder="Respected Sir/Ma\'am, …"></textarea></label>',
      [{ label: 'Cancel' }, { label: 'Send Request', cls: 'pri', onClick: (f) => {
        const v = VS.formData(f);
        if (v.to < v.from) { VS.toast('"To" is before "From"', 'bad'); return false; }
        const r = { id: VS.uid('R'), staff: VS.state.currentUser, leaveType: v.leaveType, from: v.from, to: v.to, allDay: !!v.allDay, periods: (v.periods || []).map(Number), reason: v.reason, status: 'pending', askedAt: new Date().toISOString(), note: '' };
        VS.state.requests.push(r);
        VS.notify('leaveRequestedPush', VS.admins(), VS.me().name + ' asks for ' + VS.leaveType(r.leaveType).name + ', ' + VS.fmtDate(r.from), '#/absence/requests');
        VS.save(); VS.render(); VS.toast('Request sent');
      } }]);
  });
  VS.on('leaveWithdraw', (d) => { VS.state.requests.find((r) => r.id === d.id).status = 'withdrawn'; VS.save(); VS.render(); });

  function myCover() {
    const me = VS.state.currentUser;
    const t = VS.today();
    const up = VS.state.covers.filter((c) => c.substitute === me && c.date >= VS.addDays(t, -30)).sort((a, b) => (a.date + a.period < b.date + b.period ? -1 : 1));
    return '<div class="card"><h3>My Cover <small>lessons you are taking for others (last 30 days and coming up)</small></h3>' + (up.length ? '<table class="t"><tr><th>Date</th><th>Period</th><th>Subject</th><th>Class</th><th>In place of</th></tr>' +
      up.map((c) => '<tr' + (c.date < t ? ' class="muted"' : '') + '><td>' + VS.fmtDate(c.date) + '</td><td>P' + c.period + '</td><td>' + E(VS.subject(c.subject).name) + '</td><td>' + E(VS.names(c.classes, VS.klass)) + '</td><td>' + E(VS.staff(c.absent).name) + '</td></tr>').join('') + '</table>' : '<p class="muted">No cover for you.</p>') + '</div>';
  }
})();
