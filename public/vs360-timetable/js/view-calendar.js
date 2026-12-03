/* Calendar: everybody's lessons, cover, events and holidays. */
(function () {
  const VS = window.VS;
  const E = VS.esc;
  const C = (VS.calState = VS.calState || { who: 'me', id: null, view: 'week', date: VS.today() });
  const EVTYPES = ['Meeting', 'Exam', 'PTM', 'Assembly', 'Trip', 'Celebration', 'Training', 'Other'];
  const EVCOL = { Meeting: '#0ea5e9', Exam: '#ef4444', PTM: '#f59e0b', Assembly: '#10b981', Trip: '#8b5cf6', Celebration: '#ec4899', Training: '#14b8a6', Other: '#64748b' };

  function eventsOn(date, who, id) {
    return VS.state.events.filter((e) => e.date <= date && (e.to || e.date) >= date && (e.audience === 'all' || who === 'org' || (who === 'staff' && (e.staff || []).includes(id)) || (who === 'class' && (e.classes || []).includes(id))));
  }

  VS.views.calendar = function () {
    if (!VS.can('cal.view')) C.who = 'me'; // everyone sees their own calendar
    let who = C.who, id = C.id;
    if (who === 'me') { who = 'staff'; id = VS.state.currentUser; }
    if (who === 'staff' && !id) id = VS.teachers()[0].id;
    if (who === 'class' && !id) id = VS.state.classes[0].id;
    const picker = C.who === 'staff' ? '<select data-change="calId">' + VS.opts(VS.state.staff.filter((s) => s.active), id) + '</select>' : C.who === 'class' ? '<select data-change="calId">' + VS.opts(VS.state.classes, id) + '</select>' : '';
    const head = VS.top('Calendar', 'Everybody’s lessons, cover and events · India Standard Time', VS.can('cal.manage') ? '<button class="btn" data-act="evNew" data-kind="holiday">Holiday or Make-Up Day</button><button class="btn pri" data-act="evNew">New Event</button>' : '') +
      '<div class="tabs">' + [['me', 'My Calendar'], ['staff', 'Staff'], ['class', 'Classes'], ['org', 'Organisation']].filter((x) => x[0] === 'me' || VS.can('cal.view')).map(([k, l]) => '<a href="#" data-act="calWho" data-v="' + k + '" class="' + (C.who === k ? 'on' : '') + '">' + l + '</a>').join('') + '</div>' +
      '<div class="card"><div class="row"><button class="btn sm" data-act="calNav" data-v="0">Today</button><button class="btn sm" data-act="calNav" data-v="-1">‹</button><button class="btn sm" data-act="calNav" data-v="1">›</button>' + picker +
      '<b>' + (C.view === 'month' ? VS.parse(C.date).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : VS.fmtDate(VS.weekStart(C.date), { day: 'numeric', month: 'short' }) + ' – ' + VS.fmtDate(VS.addDays(VS.weekStart(C.date), 6), { day: 'numeric', month: 'short', year: 'numeric' })) + '</b><span class="sp"></span>' +
      '<div class="seg">' + [['week', 'Week'], ['month', 'Month'], ['agenda', 'Agenda']].map(([k, l]) => '<button class="' + (C.view === k ? 'on' : '') + '" data-act="calView" data-v="' + k + '">' + l + '</button>').join('') + '</div></div>' +
      '<div class="legend"><span><i style="background:#6366f1"></i>Lesson (subject colour)</span><span><i style="background:#0ea5e9"></i>Event</span><span><i style="background:#f59e0b"></i>Cover — a substitute is taking it</span><span><i style="background:#fecaca"></i>Holiday / away</span></div></div>';
    if (C.view === 'month') return head + month(who, id);
    if (C.view === 'agenda') return head + agenda(who, id);
    return head + (who === 'org' ? orgWeek() : week(who, id));
  };

  function cellFor(who, id, date, n) {
    const out = [];
    VS.lessonsOn(date).filter((p) => p.period === n && (who === 'staff' ? p.teachers.includes(id) : p.classes.includes(id))).forEach((p) => {
      const sj = VS.subject(p.subject);
      const awayT = p.teachers.filter((t) => VS.isAbsent(t, date, n));
      const del = VS.state.delivery[date + '|' + p.id];
      if (who === 'staff' && awayT.includes(id)) {
        const cv = VS.coverFor(date, p, id);
        out.push('<div class="les" style="background:#fecaca;color:#7f1d1d"><b>' + E(sj.name) + ' · away</b><span>' + (cv ? 'Covered by ' + E(VS.staff(cv.substitute).name) : 'Needs cover') + '</span></div>');
      } else {
        const covers = awayT.map((t) => VS.coverFor(date, p, t)).filter(Boolean);
        out.push('<div class="les' + (covers.length ? ' cover' : '') + '" style="background:' + (del && del.status === 'cancelled' ? '#94a3b8' : sj.color) + '"><b>' + E(sj.name) + (del && del.status === 'cancelled' ? ' (cancelled)' : '') + '</b><span>' +
          E(who === 'staff' ? VS.names(p.classes, VS.klass) : covers.length ? 'Sub: ' + VS.names(covers.map((c) => c.substitute), VS.staff) : VS.names(p.teachers, VS.staff)) + '</span></div>');
      }
    });
    if (who === 'staff') VS.state.covers.filter((c) => c.substitute === id && c.date === date && c.period === n).forEach((c) => {
      out.push('<div class="les" style="background:#f59e0b"><b>Cover: ' + E(VS.subject(c.subject).name) + '</b><span>' + E(VS.names(c.classes, VS.klass)) + ' for ' + E(VS.staff(c.absent).name) + '</span></div>');
    });
    eventsOn(date, who, id).filter((e) => e.allDay || (e.periods || []).includes(n)).forEach((e) => out.push('<div class="les" style="background:' + (EVCOL[e.type] || '#0ea5e9') + '" data-act="evEdit" data-id="' + e.id + '"><b>' + E(e.title) + '</b><span>' + E(e.type) + '</span></div>'));
    return out.join('');
  }

  function week(who, id) {
    const ws = VS.weekStart(C.date);
    const days = VS.range(ws, VS.addDays(ws, 6));
    const tt = VS.published(C.date) || VS.state.timetables[0];
    const ps = VS.periodSlots(tt);
    return '<div class="ttgrid"><table><thead><tr><th class="ent">Period</th>' + days.map((d) => {
      const h = VS.isHoliday(d);
      return '<th style="' + (d === VS.today() ? 'background:#eef2ff' : '') + '">' + VS.fmtDate(d, { weekday: 'short', day: 'numeric' }) + (h ? '<small style="color:#dc2626">' + E(h.name) + '</small>' : '') + (who === 'staff' && VS.absenceOf(id, d).length ? '<small style="color:#dc2626">Away</small>' : '') + '</th>';
    }).join('') + '</tr></thead><tbody>' + ps.map((s) => '<tr><th class="ent">P' + s.n + '<div class="muted small">' + s.start + '–' + s.end + '</div></th>' + days.map((d) => '<td style="min-width:120px;vertical-align:top"><div style="display:grid;gap:3px">' + cellFor(who, id, d, s.n) + '</div></td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  }

  function orgWeek() {
    const ws = VS.weekStart(C.date);
    const days = VS.range(ws, VS.addDays(ws, 6));
    return '<div class="card"><table class="t"><tr><th>Day</th><th class="num">Lessons</th><th>Away</th><th class="num">Cover arranged</th><th>Events</th></tr>' + days.map((d) => {
      const away = VS.state.absences.filter((a) => a.status === 'approved' && a.from <= d && a.to >= d);
      const nc = VS.needsCover(d);
      const h = VS.isHoliday(d);
      return '<tr><td><b>' + VS.fmtDate(d, { weekday: 'long', day: 'numeric', month: 'short' }) + '</b>' + (h ? ' <span class="pill bad">' + E(h.name) + '</span>' : '') + '</td><td class="num">' + VS.lessonsOn(d).length + '</td><td>' + E(away.map((a) => VS.staff(a.staff).name).join(', ') || '—') + '</td><td class="num">' + (nc.length ? nc.filter((i) => i.cover).length + '/' + nc.length : '—') + '</td><td>' +
        eventsOn(d, 'org').map((e) => '<a href="#" data-act="evEdit" data-id="' + e.id + '" class="pill pri">' + E(e.title) + '</a>').join(' ') + '</td></tr>';
    }).join('') + '</table></div>';
  }

  function month(who, id) {
    const d = VS.parse(C.date);
    const first = VS.iso(new Date(d.getFullYear(), d.getMonth(), 1));
    const start = VS.weekStart(first);
    const days = VS.range(start, VS.addDays(start, 41));
    return '<div class="cal">' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((x) => '<div class="h">' + x + '</div>').join('') + days.map((day) => {
      const h = VS.isHoliday(day); const mk = VS.state.holidays.find((x) => x.date === day && x.kind === 'makeup');
      const evs = eventsOn(day, who, id);
      const away = VS.state.absences.filter((a) => a.status === 'approved' && a.from <= day && a.to >= day && (who !== 'staff' || a.staff === id));
      const n = who === 'org' ? VS.lessonsOn(day).length : VS.lessonsOn(day).filter((p) => (who === 'staff' ? p.teachers.includes(id) : p.classes.includes(id))).length;
      return '<div class="d' + (VS.parse(day).getMonth() !== d.getMonth() ? ' out' : '') + (day === VS.today() ? ' today' : '') + (h ? ' hol' : '') + '"><b>' + VS.parse(day).getDate() + '</b>' +
        (h ? '<span class="ev" style="background:#dc2626" data-act="holEdit" data-id="' + h.id + '">' + E(h.name) + '</span>' : '') + (mk ? '<span class="ev" style="background:#059669" data-act="holEdit" data-id="' + mk.id + '">Make-up: ' + E(mk.name) + '</span>' : '') +
        evs.map((e) => '<span class="ev" style="background:' + (EVCOL[e.type] || '#0ea5e9') + '" data-act="evEdit" data-id="' + e.id + '">' + E(e.title) + '</span>').join('') +
        (away.length ? '<span class="ev" style="background:#fca5a5;color:#7f1d1d">' + (who === 'staff' ? 'Away' : away.length + ' away') + '</span>' : '') +
        (n ? '<div class="muted" style="margin-top:3px">' + n + ' lessons</div>' : '') + '</div>';
    }).join('') + '</div>';
  }

  function agenda(who, id) {
    const days = VS.range(C.date, VS.addDays(C.date, 13));
    return '<div class="card">' + days.map((d) => {
      const items = [];
      const h = VS.isHoliday(d); if (h) items.push('<span class="pill bad">Holiday: ' + E(h.name) + '</span>');
      eventsOn(d, who, id).forEach((e) => items.push('<a href="#" data-act="evEdit" data-id="' + e.id + '" class="pill pri">' + E(e.title) + ' · ' + E(e.type) + (e.allDay ? '' : ' · P' + e.periods.join(',')) + '</a>'));
      if (who === 'staff') VS.state.covers.filter((c) => c.substitute === id && c.date === d).forEach((c) => items.push('<span class="pill warn">Cover P' + c.period + ' ' + E(VS.names(c.classes, VS.klass)) + '</span>'));
      VS.state.absences.filter((a) => a.status === 'approved' && a.from <= d && a.to >= d && (who !== 'staff' || a.staff === id)).forEach((a) => items.push('<span class="pill bad">' + E(VS.staff(a.staff).name) + ' away</span>'));
      return items.length ? '<p><b>' + VS.fmtDate(d) + '</b><br>' + items.join(' ') + '</p>' : '';
    }).join('') + '<p class="muted small">Showing 14 days from ' + VS.fmtDate(C.date) + '. Lessons are on the Week view.</p></div>';
  }

  VS.on('calWho', (d) => { C.who = d.v; C.id = null; VS.render(); });
  VS.onChange('calId', (d, el) => { C.id = el.value; VS.render(); });
  VS.on('calView', (d) => { C.view = d.v; VS.render(); });
  VS.on('calNav', (d) => {
    if (+d.v === 0) C.date = VS.today();
    else if (C.view === 'month') { const x = VS.parse(C.date); C.date = VS.iso(new Date(x.getFullYear(), x.getMonth() + +d.v, 1)); }
    else C.date = VS.addDays(C.date, 7 * +d.v);
    VS.render();
  });

  /* ----- events ----- */
  function evForm(e) {
    const tt = VS.published(VS.today()) || VS.state.timetables[0];
    return '<label class="f"><span>Title</span><input type="text" name="title" value="' + E(e.title || '') + '"></label><div class="grid2"><label class="f"><span>Type</span><select name="type">' + EVTYPES.map((t) => '<option' + (e.type === t ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label>' +
      '<label class="f"><span>Applies to</span><select name="audience"><option value="all"' + (e.audience === 'all' ? ' selected' : '') + '>Whole school</option><option value="some"' + (e.audience !== 'all' ? ' selected' : '') + '>Chosen staff / classes</option></select></label>' +
      '<label class="f"><span>From</span><input type="date" name="date" value="' + (e.date || C.date) + '"></label><label class="f"><span>To</span><input type="date" name="to" value="' + (e.to || e.date || C.date) + '"></label></div>' +
      '<label class="row"><input type="checkbox" name="allDay"' + (e.allDay !== false ? ' checked' : '') + '> All day</label>' + VS.checks('periods', VS.periodSlots(tt).map((s) => ({ id: String(s.n), name: 'P' + s.n })), (e.periods || []).map(String)) +
      '<label class="f" style="margin-top:10px"><span>Staff</span>' + VS.checks('staff', VS.state.staff.filter((s) => s.active), e.staff || []) + '</label><label class="f"><span>Classes</span>' + VS.checks('classes', VS.state.classes, e.classes || []) + '</label>' +
      '<label class="f"><span>Notes</span><textarea name="notes">' + E(e.notes || '') + '</textarea></label>';
  }
  function saveEv(f, e) {
    const v = VS.formData(f);
    if (!v.title.trim()) { VS.toast('Give it a title', 'bad'); return false; }
    Object.assign(e, { title: v.title.trim(), type: v.type, audience: v.audience, date: v.date, to: v.to < v.date ? v.date : v.to, allDay: !!v.allDay, periods: (v.periods || []).map(Number), staff: v.staff || [], classes: v.classes || [], notes: v.notes });
    if (!VS.state.events.includes(e)) VS.state.events.push(e);
    VS.notify('eventChanged', e.audience === 'all' ? VS.state.staff.map((s) => s.id) : e.staff, 'Event: ' + e.title + ' on ' + VS.fmtDate(e.date), '#/calendar');
    VS.save(); VS.render();
  }
  VS.on('evNew', (d) => {
    if (d.kind === 'holiday') return holForm({});
    const e = { id: VS.uid('E'), audience: 'all', allDay: true };
    VS.modal('New Event', evForm(e), [{ label: 'Cancel' }, { label: 'Save', cls: 'pri', onClick: (f) => saveEv(f, e) }], true);
  });
  VS.on('evEdit', (d, el, ev) => {
    if (ev) ev.stopPropagation();
    const e = VS.state.events.find((x) => x.id === d.id); if (!e) return;
    if (!VS.can('cal.manage')) { VS.modal(e.title, '<p>' + E(e.type) + ' · ' + VS.fmtDate(e.date) + (e.to && e.to !== e.date ? ' – ' + VS.fmtDate(e.to) : '') + '</p><p>' + E(e.notes || '') + '</p>'); return; }
    VS.modal('Edit Event', evForm(e), [{ label: 'Delete', cls: 'danger', onClick: () => { VS.state.events = VS.state.events.filter((x) => x !== e); VS.save(); VS.render(); } }, { label: 'Cancel' }, { label: 'Save', cls: 'pri', onClick: (f) => saveEv(f, e) }], true);
  });
  function holForm(h) {
    VS.modal(h.id ? 'Edit Holiday / Make-Up Day' : 'Holiday or Make-Up Day', '<label class="f"><span>Name</span><input type="text" name="name" value="' + E(h.name || '') + '" placeholder="e.g. Diwali"></label>' +
      '<div class="grid2"><label class="f"><span>Kind</span><select name="kind"><option value="holiday"' + (h.kind !== 'makeup' ? ' selected' : '') + '>Holiday (no lessons)</option><option value="makeup"' + (h.kind === 'makeup' ? ' selected' : '') + '>Make-up day (school opens)</option></select></label>' +
      '<label class="f"><span>Follows the timetable of</span><select name="followsDay">' + ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((x, i) => '<option value="' + i + '"' + (+h.followsDay === i ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></label>' +
      '<label class="f"><span>From</span><input type="date" name="from" value="' + (h.date || C.date) + '"></label><label class="f"><span>To</span><input type="date" name="to" value="' + (h.date || C.date) + '"></label></div><p class="muted small">A holiday removes lessons and cover for those days. A make-up day runs the chosen weekday’s timetable.</p>',
      [h.id ? { label: 'Delete', cls: 'danger', onClick: () => { VS.state.holidays = VS.state.holidays.filter((x) => x.id !== h.id); VS.save(); VS.render(); } } : { label: 'Cancel' }, { label: 'Save', cls: 'pri', onClick: (f) => {
        const v = VS.formData(f); if (!v.name.trim()) { VS.toast('Give it a name', 'bad'); return false; }
        if (h.id) Object.assign(h, { name: v.name, kind: v.kind, followsDay: +v.followsDay, date: v.from });
        else VS.range(v.from, v.to < v.from ? v.from : v.to).forEach((d) => VS.state.holidays.push({ id: VS.uid('H'), name: v.name.trim(), kind: v.kind, followsDay: +v.followsDay, date: d }));
        VS.save(); VS.render();
      } }]);
  }
  VS.on('holEdit', (d, el, ev) => { if (ev) ev.stopPropagation(); if (VS.can('cal.manage')) holForm(VS.state.holidays.find((x) => x.id === d.id)); });
})();
