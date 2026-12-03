/* App shell: sidebar, router, dashboard, inbox. */
(function () {
  const VS = window.VS;
  const E = VS.esc;

  function sidebar(route) {
    const pending = VS.state.requests.filter((r) => r.status === 'pending').length;
    const unread = VS.state.inbox.filter((n) => !n.read && n.to.includes(VS.state.currentUser)).length;
    const toCover = VS.can('cal.manage') ? VS.needsCover(VS.today()).filter((i) => !i.cover).length : 0;
    const link = (href, label, badge, perm) => (perm && !VS.can(perm) ? '' : '<a href="' + href + '" class="' + (route === href.split('/')[1] ? 'on' : '') + '">' + label + (badge ? '<span class="pill warn">' + badge + '</span>' : '') + '</a>');
    return '<div class="brand"><div class="logo">360</div><div>Virat Student 360<small>Timetable & Staff</small></div></div><nav class="nav">' +
      '<h6>Main</h6>' + link('#/', 'Dashboard') + link('#/inbox', 'Inbox', unread ? '<span class="inbox-dot">' + unread + '</span>' : '') + link('#/timetables', 'Timetables', '', 'tt.view') + link('#/calendar', VS.can('cal.view') ? 'Calendar' : 'My Timetable') +
      link('#/absence', 'Absence & Cover', (VS.can('leave.approve') ? pending : 0) + toCover || '') + link('#/reports', 'Reports & Analytics', '', 'rep.view') +
      '<h6>Set up</h6>' + link('#/org', 'Organisation', '', 'set.org') + link('#/staff', 'Staff', '', 'staff.view') + link('#/classes', 'Classes', '', 'cls.view') + link('#/subjects', 'Subjects', '', 'sub.view') + link('#/settings', 'Settings', '', 'set.org') +
      '</nav><div class="me">Signed in as<select data-change="meSwitch">' + VS.opts(VS.state.staff.filter((s) => s.active).map((s) => ({ id: s.id, name: s.name + ' · ' + s.role })), VS.state.currentUser) + '</select>' +
      '<div class="small" style="margin-top:6px">Switch person to see what each role sees. Hook this to Virat Student 360 login.</div></div>';
  }
  VS.onChange('meSwitch', (d, el) => { VS.state.currentUser = el.value; VS.save(); VS.render(); });

  /* ---------- dashboard ---------- */
  VS.views.dashboard = function () {
    const me = VS.me(); const t = VS.today();
    const h = new Date().getHours();
    const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    const pend = VS.can('leave.approve') ? VS.state.requests.filter((r) => r.status === 'pending') : [];
    const nc = VS.can('cal.manage') ? VS.needsCover(t) : [];
    const todo = nc.filter((i) => !i.cover);
    const myLessons = VS.lessonsOn(t).filter((p) => p.teachers.includes(me.id)).sort((a, b) => a.period - b.period);
    const myCover = VS.state.covers.filter((c) => c.substitute === me.id && c.date === t).sort((a, b) => a.period - b.period);
    const away = VS.state.absences.filter((a) => a.status === 'approved' && a.from <= t && a.to >= t);
    const myReq = VS.state.requests.filter((r) => r.staff === me.id && (r.status === 'pending' || r.to >= t));
    const ev = VS.state.events.filter((e) => (e.to || e.date) >= t).sort((a, b) => (a.date < b.date ? -1 : 1)).slice(0, 5);
    const hol = VS.state.holidays.filter((x) => x.date >= t).sort((a, b) => (a.date < b.date ? -1 : 1)).slice(0, 3);
    const tt = VS.published(t);
    const needs = pend.map((r) => '<div class="row" style="margin-bottom:6px"><span>Leave request: <b>' + E(VS.staff(r.staff).name) + '</b> (' + VS.fmtDate(r.from) + ')</span><span class="sp"></span><a class="btn sm" href="#/absence/requests">Review</a></div>').join('') +
      (todo.length ? '<div class="row"><span><b>' + todo.length + '</b> lesson' + (todo.length > 1 ? 's need' : ' needs') + ' a substitute today</span><span class="sp"></span><a class="btn sm pri" href="#/absence/cover">Arrange</a></div>' : '');
    return '<div class="top"><div><h1>' + greet + ', ' + E(me.name.split(' ')[0]) + '</h1><p>' + E(VS.state.org.name) + ' · ' + VS.fmtDate(t, { weekday: 'long', day: 'numeric', month: 'long' }) + (VS.isSchoolDay(t) ? '' : ' · <b>' + (VS.isHoliday(t) ? E(VS.isHoliday(t).name) : 'No school today') + '</b>') + '</p></div><div class="row"><span class="pill pri">' + E((VS.state.roles.find((r) => r.id === me.role) || {}).name) + '</span>' + (VS.state.leavePolicy.requestsEnabled ? '<button class="btn" data-act="leaveApply">Apply for Leave</button>' : '') + '</div></div>' +
      (needs ? '<div class="card" style="border-color:#fde68a"><h3>Needs you</h3>' + needs + '</div>' : '') +
      '<div class="grid4" style="margin-bottom:14px"><div class="stat blue"><span>Timetable running</span><b style="font-size:16px">' + (tt ? E(tt.name) + ' v' + tt.version : 'None published') + '</b></div><div class="stat red"><span>Staff away today</span><b>' + away.length + '</b></div>' +
      '<div class="stat green"><span>Cover arranged today</span><b>' + (VS.can('cal.manage') ? nc.filter((i) => i.cover).length + '/' + nc.length : myCover.length) + '</b></div><div class="stat amber"><span>Lessons today (school)</span><b>' + VS.lessonsOn(t).length + '</b></div></div>' +
      '<div class="grid2"><div class="card"><h3>My day <small>' + myLessons.length + ' lessons' + (myCover.length ? ' + ' + myCover.length + ' cover' : '') + '</small></h3>' +
      (myLessons.length || myCover.length ? '<table class="t">' + myLessons.map((p) => {
        const rec = VS.state.delivery[t + '|' + p.id];
        const away1 = VS.isAbsent(me.id, t, p.period);
        return '<tr><td>P' + p.period + '<div class="muted small">' + VS.periodTime(tt, p.period) + '</div></td><td>' + VS.subjChip(p.subject) + '</td><td>' + E(VS.names(p.classes, VS.klass)) + '</td><td>' + (away1 ? '<span class="pill bad">You are away</span>' : rec ? '<span class="pill ok">' + E({ taught: 'Taught', other: 'Another subject', supervision: 'Supervision', cancelled: 'Not held' }[rec.status]) + '</span>' : '<button class="btn sm" data-act="dashMark" data-p="' + p.id + '">Mark taught</button>') + '</td></tr>';
      }).join('') + myCover.map((c) => '<tr style="background:#fffbeb"><td>P' + c.period + '</td><td>' + VS.subjChip(c.subject) + '</td><td>' + E(VS.names(c.classes, VS.klass)) + '</td><td><span class="pill warn">Cover for ' + E(VS.staff(c.absent).name) + '</span></td></tr>').join('') + '</table>' : '<p class="muted">No lessons for you today.</p>') +
      '<p class="small"><a href="#/reports/delivery">Record topics or changes →</a></p></div>' +
      '<div class="card"><h3>Away today</h3>' + (away.length ? away.map((a) => '<p style="margin:4px 0"><b>' + E(VS.staff(a.staff).name) + '</b> <span class="muted small">' + (a.kind === 'duty' ? 'On duty' : E(VS.leaveType(a.leaveType).name)) + (a.allDay ? '' : ' · P' + a.periods.join(',')) + '</span></p>').join('') : '<p class="muted">Everyone is in.</p>') +
      '<h3 style="margin-top:16px">My leave</h3>' + (myReq.length ? myReq.map((r) => '<p style="margin:4px 0">' + E(VS.leaveType(r.leaveType).name) + ', ' + VS.fmtDate(r.from) + ' <span class="pill ' + (r.status === 'approved' ? 'ok' : r.status === 'pending' ? 'warn' : 'bad') + '">' + r.status + '</span></p>').join('') : '<p class="muted">No leave coming up.</p>') +
      '<h3 style="margin-top:16px">Coming up</h3>' + (ev.length || hol.length ? hol.map((x) => '<p style="margin:4px 0"><span class="pill bad">' + (x.kind === 'makeup' ? 'Make-up day' : 'Holiday') + '</span> ' + E(x.name) + ' · ' + VS.fmtDate(x.date) + '</p>').join('') + ev.map((e) => '<p style="margin:4px 0"><span class="pill pri">' + E(e.type) + '</span> ' + E(e.title) + ' · ' + VS.fmtDate(e.date) + '</p>').join('') : '<p class="muted">Nothing scheduled. Add events and holidays in Calendar.</p>') + '</div></div>';
  };
  VS.on('dashMark', (d) => { VS.state.delivery[VS.today() + '|' + d.p] = { status: 'taught', by: VS.state.currentUser, at: new Date().toISOString() }; VS.save(); VS.render(); });

  /* ---------- inbox ---------- */
  VS.views.inbox = function () {
    const me = VS.state.currentUser;
    const list = VS.state.inbox.filter((n) => n.to.includes(me));
    return VS.top('Inbox', 'Notifications for ' + E(VS.me().name), list.length ? '<button class="btn" data-act="inboxRead">Mark all read</button>' : '') +
      '<div class="card">' + (list.length ? list.map((n) => '<div class="row" style="padding:8px 0;border-bottom:1px solid #f1f5f9">' + (n.read ? '' : '<span class="inbox-dot">•</span>') + '<span>' + E(n.text) + '</span><span class="sp"></span><span class="muted small">' + new Date(n.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) + '</span>' + (n.link ? '<a class="btn sm" href="' + n.link + '">Open</a>' : '') + '</div>').join('') : '<p class="muted">Nothing here yet. Leave decisions, cover assignments and timetable publishes appear here.</p>') + '</div>';
  };
  VS.on('inboxRead', () => { VS.state.inbox.forEach((n) => { if (n.to.includes(VS.state.currentUser)) n.read = true; }); VS.save(); VS.render(); });

  /* ---------- router ---------- */
  VS.render = function () {
    const parts = (location.hash || '#/').slice(2).split('/');
    const r = parts[0] || '';
    let html;
    try {
      switch (r) {
        case '': html = VS.views.dashboard(); break;
        case 'inbox': html = VS.views.inbox(); break;
        case 'timetables': html = VS.views.timetables(); break;
        case 'tt': html = VS.views.tt(parts[1], parts[2]); break;
        case 'calendar': html = VS.views.calendar(); break;
        case 'absence': html = VS.views.absence(parts[1]); break;
        case 'reports': html = VS.views.reports(parts[1]); break;
        case 'staff': html = VS.views.staff(parts[1]); break;
        case 'classes': html = VS.views.classes(); break;
        case 'subjects': html = VS.views.subjects(); break;
        case 'org': html = VS.views.org(); break;
        case 'settings': html = VS.views.settings(parts[1]); break;
        default: html = '<div class="card">Page not found. <a href="#/">Dashboard</a></div>';
      }
    } catch (e) {
      console.error(e);
      html = '<div class="card"><b>Something went wrong on this page.</b><pre class="small">' + E(e.stack || e) + '</pre></div>';
    }
    const scroll = document.querySelector('.ttgrid');
    const pos = scroll ? [scroll.scrollLeft, scroll.scrollTop] : null;
    const y = window.scrollY;
    document.getElementById('main').innerHTML = html;
    document.getElementById('side').innerHTML = sidebar(r === 'tt' ? 'timetables' : r);
    const s2 = document.querySelector('.ttgrid');
    if (s2 && pos && VS._lastRoute === location.hash) { s2.scrollLeft = pos[0]; s2.scrollTop = pos[1]; }
    if (VS._lastRoute === location.hash) window.scrollTo(0, y); else window.scrollTo(0, 0);
    VS._lastRoute = location.hash;
  };
  window.addEventListener('hashchange', VS.render);
  VS.render();
})();
