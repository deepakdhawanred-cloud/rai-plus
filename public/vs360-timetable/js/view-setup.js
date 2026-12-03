/* Setup (staff, classes, subjects, organisation) and Settings. */
(function () {
  const VS = window.VS;
  const E = VS.esc;
  const LV = ['Off', 'Low', 'Medium', 'High'];

  /* ================= Staff ================= */
  VS.views.staff = function (tab) {
    if (!VS.can('staff.view')) return VS.noAccess();
    const ed = VS.can('set.org');
    const tabs = VS.tabs([['#/staff', 'Staff'], ['#/staff/types', 'Staff Types']], tab === 'types' ? '#/staff/types' : '#/staff');
    if (tab === 'types') {
      return VS.top('Staff Types', 'The types of people your timetable can schedule.') + tabs + '<div class="card"><table class="t"><tr><th>Name</th><th>Staff</th><th>Teaches</th><th>Supervises alone</th></tr>' +
        VS.state.staffTypes.map((t) => '<tr><td><b>' + E(t.name) + '</b> (' + E(t.short) + ')</td><td>' + VS.state.staff.filter((s) => s.staffType === t.id).length + '</td><td>' + (t.teaches ? 'Teaching' : 'Non-teaching') + '</td><td>' + (t.supervisesAlone ? 'Yes' : 'No') + '</td></tr>').join('') + '</table></div>';
    }
    const rows = VS.state.staff.slice().sort((a, b) => a.name.localeCompare(b.name));
    return VS.top('Staff', 'Everyone who works here: teachers, support and office staff.', ed ? '<button class="btn pri" data-act="staffEdit">Add Staff</button>' : '') + tabs +
      '<div class="card"><table class="t"><tr><th>Name</th><th>Designation</th><th>Staff type</th><th>Role</th><th class="num">Periods/week</th><th>Status</th><th></th></tr>' + rows.map((s) => {
        const tt = VS.published(VS.today()) || VS.state.timetables[0];
        const n = tt.placements.filter((p) => p.teachers.includes(s.id)).length;
        return '<tr><td><b>' + E(s.name) + '</b> <span class="muted small">' + E(s.short) + '</span></td><td>' + E(s.designation || '') + '</td><td>' + E((VS.state.staffTypes.find((t) => t.id === s.staffType) || {}).name || '') + '</td><td><span class="pill ' + (s.role === 'owner' ? 'pri' : '') + '">' + E((VS.state.roles.find((r) => r.id === s.role) || {}).name || s.role) + '</span></td><td class="num">' + (n || '') + '</td><td>' + (s.active ? '<span class="pill ok">Active</span>' : '<span class="pill">Left</span>') + '</td><td class="num">' +
          (ed ? '<button class="btn sm" data-act="staffEdit" data-id="' + s.id + '">Edit</button>' : '') + '</td></tr>';
      }).join('') + '</table></div>';
  };
  VS.on('staffEdit', (d) => {
    const s = d.id ? VS.staff(d.id) : { name: '', short: '', designation: '', role: 'member', staffType: 'teacher', canSubstitute: true, active: true, phone: '' };
    VS.modal(d.id ? 'Edit ' + s.name : 'Add Staff', '<div class="grid2"><label class="f"><span>Name</span><input type="text" name="name" value="' + E(s.name) + '"></label><label class="f"><span>Short name</span><input type="text" name="short" value="' + E(s.short) + '" maxlength="5"></label>' +
      '<label class="f"><span>Designation</span><input type="text" name="designation" value="' + E(s.designation || '') + '"></label><label class="f"><span>Mobile (for WhatsApp)</span><input type="text" name="phone" value="' + E(s.phone || '') + '"></label>' +
      '<label class="f"><span>Staff type</span><select name="staffType">' + VS.opts(VS.state.staffTypes, s.staffType) + '</select></label><label class="f"><span>Role</span><select name="role">' + VS.opts(VS.state.roles, s.role) + '</select></label></div>' +
      '<label class="row"><input type="checkbox" name="canSubstitute"' + (s.canSubstitute ? ' checked' : '') + '> Can be a substitute</label><label class="row"><input type="checkbox" name="active"' + (s.active ? ' checked' : '') + '> Active (untick when someone leaves)</label>',
      [{ label: 'Cancel' }, { label: 'Save', cls: 'pri', onClick: (f) => {
        const v = VS.formData(f); if (!v.name.trim()) { VS.toast('Name is required', 'bad'); return false; }
        const owners = VS.state.staff.filter((x) => x.role === 'owner' && x.id !== s.id && x.active);
        if (s.role === 'owner' && v.role !== 'owner' && !owners.length) { VS.toast('Keep at least one owner', 'bad'); return false; }
        Object.assign(s, { name: v.name.trim(), short: (v.short || v.name.slice(0, 3)).toUpperCase(), designation: v.designation, phone: v.phone, staffType: v.staffType, role: v.role, canSubstitute: v.canSubstitute, active: v.active });
        if (!d.id) { s.id = VS.uid('S'); VS.state.staff.push(s); }
        VS.save(); VS.render();
      } }]);
  });

  /* ================= Classes ================= */
  VS.views.classes = function () {
    if (!VS.can('cls.view')) return VS.noAccess();
    const ed = VS.can('cls.manage');
    return VS.top('Classes', 'The groups or grade levels learners are assigned to.', ed ? '<button class="btn pri" data-act="clsEdit">Add Class</button>' : '') +
      '<div class="card"><table class="t"><tr><th>Class</th><th>Short</th><th>Class teacher</th><th>Cover level</th><th>Time off</th><th></th></tr>' + VS.state.classes.map((k) => '<tr><td><b>' + E(k.name) + '</b></td><td>' + E(k.short) + '</td><td>' + E(k.classTeacher ? VS.staff(k.classTeacher).name : '—') + '</td><td>Level ' + (k.band || '—') + '</td><td>' + ((k.timeOff || []).length ? k.timeOff.length + ' periods' : '—') + '</td><td class="num">' +
        (ed ? '<button class="btn sm" data-act="clsEdit" data-id="' + k.id + '">Edit</button> <button class="btn sm danger" data-act="clsDel" data-id="' + k.id + '">✕</button>' : '') + '</td></tr>').join('') + '</table></div>';
  };
  VS.on('clsEdit', (d) => {
    const k = d.id ? VS.klass(d.id) : { name: '', short: '', classTeacher: null, band: 1, timeOff: [] };
    VS.modal(d.id ? 'Edit ' + k.name : 'Add Class', '<div class="grid2"><label class="f"><span>Name</span><input type="text" name="name" value="' + E(k.name) + '"></label><label class="f"><span>Short name</span><input type="text" name="short" value="' + E(k.short) + '"></label>' +
      '<label class="f"><span>Class teacher</span><select name="ct">' + VS.opts(VS.teachers(), k.classTeacher, 'None') + '</select></label><label class="f"><span>Cover level (classes taught by the same core teachers)</span><input type="number" name="band" min="1" value="' + (k.band || 1) + '"></label></div>',
      [{ label: 'Cancel' }, { label: 'Save', cls: 'pri', onClick: (f) => {
        const v = VS.formData(f); if (!v.name.trim()) { VS.toast('Name is required', 'bad'); return false; }
        Object.assign(k, { name: v.name.trim(), short: v.short || v.name.slice(0, 3).toUpperCase(), classTeacher: v.ct || null, band: +v.band || 1 });
        if (!d.id) { k.id = VS.uid('K'); VS.state.classes.push(k); }
        VS.save(); VS.render();
      } }]);
  });
  VS.on('clsDel', (d) => {
    const used = VS.state.timetables.some((t) => VS.cur(t).plan.some((l) => l.classes.includes(d.id)));
    if (used) { VS.toast('This class is in a teaching plan. Remove it there first.', 'bad'); return; }
    VS.confirm('Delete class', 'Delete ' + E(VS.klass(d.id).name) + '?', 'Delete', () => { VS.state.classes = VS.state.classes.filter((k) => k.id !== d.id); VS.save(); VS.render(); }, 'danger');
  });

  /* ================= Subjects ================= */
  VS.views.subjects = function () {
    if (!VS.can('sub.view')) return VS.noAccess();
    const ed = VS.can('sub.manage');
    const tt = VS.published(VS.today()) || VS.state.timetables[0];
    return VS.top('Subjects', 'The subjects taught at your institution.', ed ? '<button class="btn pri" data-act="subEdit">Add Subject</button>' : '') +
      '<div class="card"><table class="t"><tr><th>Subject</th><th>Short</th><th>Colour</th><th class="num">Periods/week</th><th></th></tr>' + VS.state.subjects.map((s) => '<tr><td>' + VS.subjChip(s.id) + '</td><td>' + E(s.short) + '</td><td><span class="pill" style="background:' + s.color + ';color:#fff">' + s.color + '</span></td><td class="num">' + (tt.placements.filter((p) => p.subject === s.id).length || '') + '</td><td class="num">' +
        (ed ? '<button class="btn sm" data-act="subEdit" data-id="' + s.id + '">Edit</button> <button class="btn sm danger" data-act="subDel" data-id="' + s.id + '">✕</button>' : '') + '</td></tr>').join('') + '</table></div>';
  };
  VS.on('subEdit', (d) => {
    const s = d.id ? VS.subject(d.id) : { name: '', short: '', color: '#6366f1' };
    VS.modal(d.id ? 'Edit ' + s.name : 'Add Subject', '<label class="f"><span>Name</span><input type="text" name="name" value="' + E(s.name) + '"></label><div class="grid2"><label class="f"><span>Short name</span><input type="text" name="short" value="' + E(s.short) + '"></label><label class="f"><span>Colour</span><input type="color" name="color" value="' + s.color + '"></label></div>',
      [{ label: 'Cancel' }, { label: 'Save', cls: 'pri', onClick: (f) => {
        const v = VS.formData(f); if (!v.name.trim()) { VS.toast('Name is required', 'bad'); return false; }
        Object.assign(s, { name: v.name.trim(), short: v.short || v.name.slice(0, 3).toUpperCase(), color: v.color });
        if (!d.id) { s.id = VS.uid('SB'); VS.state.subjects.push(s); }
        VS.save(); VS.render();
      } }]);
  });
  VS.on('subDel', (d) => {
    if (VS.state.timetables.some((t) => VS.cur(t).plan.some((l) => l.subject === d.id))) { VS.toast('This subject is in a teaching plan. Remove it there first.', 'bad'); return; }
    VS.confirm('Delete subject', 'Delete ' + E(VS.subject(d.id).name) + '?', 'Delete', () => { VS.state.subjects = VS.state.subjects.filter((s) => s.id !== d.id); VS.save(); VS.render(); }, 'danger');
  });

  /* ================= Organisation ================= */
  VS.views.org = function () {
    const o = VS.state.org; const ed = VS.can('set.org');
    const f = (k, l) => '<label class="f"><span>' + l + '</span><input type="text" value="' + E(o[k] || '') + '" data-change="orgF" data-k="' + k + '"' + (ed ? '' : ' disabled') + '></label>';
    return VS.top('Organisation', 'Your institution’s details, used on printouts and exports.') + '<div class="card"><div class="grid2">' + f('name', 'Institute name') + f('board', 'Affiliation / board') + f('city', 'City') + f('state', 'State') + f('phone', 'Phone') + f('email', 'Email') + '</div></div>';
  };
  VS.onChange('orgF', (d, el) => { VS.state.org[d.k] = el.value; VS.save(); });

  /* ================= Settings ================= */
  const SECTIONS = [
    ['Organisation', [['sessions', 'Academic Sessions', 'Set up academic years and terms', 'set.sessions'], ['labels', 'Labels & Terminology', 'What the app calls classes, teachers and more', 'set.labels'], ['notifications', 'Notifications', 'Which notifications are sent to your team', 'set.notif']]],
    ['Scheduling', [['absence', 'Absence & Cover', 'Leave types, leave requests and how a substitute is chosen', 'set.leave'], ['export', 'Export Defaults', 'What timetable printouts show by default', 'set.org']]],
    ['Access', [['roles', 'Roles & Permissions', 'Create custom roles and set their access', 'set.org'], ['data', 'Backup & Data', 'Download a backup, restore one, or reset to the TimetableMaster import', 'set.org']]],
  ];
  VS.views.settings = function (sec) {
    if (!sec) {
      return VS.top('Settings', 'Manage policies, permissions and preferences') + SECTIONS.map(([g, items]) => '<div class="card"><h3>' + g + '</h3><div class="grid3">' + items.map(([k, l, dsc, p]) => '<a class="stat" href="#/settings/' + k + '"' + (VS.can(p) ? '' : ' style="opacity:.5"') + '><b style="font-size:14px">' + l + '</b><span>' + dsc + '</span></a>').join('') + '</div></div>').join('');
    }
    const item = SECTIONS.flatMap((s) => s[1]).find((x) => x[0] === sec);
    if (!item) return VS.views.settings();
    if (!VS.can(item[3])) return VS.noAccess();
    return '<a href="#/settings" class="small">← Settings</a>' + { sessions, labels, notifications, absence, export: exportDefaults, roles, data }[sec]();
  };

  /* ---- sessions ---- */
  function sessions() {
    return VS.top('Academic Sessions', 'Organise timetables by academic year and terms', '<button class="btn pri" data-act="sesEdit">New Session</button>') +
      (VS.state.sessions.length ? '<div class="card"><table class="t"><tr><th>Session</th><th>From</th><th>To</th><th>Terms</th><th></th></tr>' + VS.state.sessions.map((s) => '<tr><td><b>' + E(s.name) + '</b></td><td>' + VS.fmtDate(s.from) + '</td><td>' + VS.fmtDate(s.to) + '</td><td class="small">' + E((s.terms || []).map((t) => t.name + ' (' + t.from + ' → ' + t.to + ')').join(', ')) + '</td><td class="num"><button class="btn sm" data-act="sesEdit" data-id="' + s.id + '">Edit</button> <button class="btn sm danger" data-act="sesDel" data-id="' + s.id + '">✕</button></td></tr>').join('') + '</table></div>'
        : '<div class="card empty-state">No academic sessions yet. Create 2026–27 and 2027–28 to organise timetables by year.</div>');
  }
  VS.on('sesEdit', (d) => {
    const s = d.id ? VS.state.sessions.find((x) => x.id === d.id) : { name: '2027-28', from: '2027-04-01', to: '2028-03-31', terms: [] };
    VS.modal(d.id ? 'Edit Session' : 'New Session', '<label class="f"><span>Name</span><input type="text" name="name" value="' + E(s.name) + '"></label><div class="grid2"><label class="f"><span>From</span><input type="date" name="from" value="' + s.from + '"></label><label class="f"><span>To</span><input type="date" name="to" value="' + s.to + '"></label></div>' +
      '<label class="f"><span>Terms — one per line as: Name, YYYY-MM-DD, YYYY-MM-DD</span><textarea name="terms">' + E((s.terms || []).map((t) => t.name + ', ' + t.from + ', ' + t.to).join('\n')) + '</textarea></label>',
      [{ label: 'Cancel' }, { label: 'Save', cls: 'pri', onClick: (f) => {
        const v = VS.formData(f);
        s.name = v.name; s.from = v.from; s.to = v.to;
        s.terms = v.terms.split('\n').map((l) => l.split(',').map((x) => x.trim())).filter((x) => x.length === 3 && x[0]).map(([name, from, to]) => ({ name, from, to }));
        if (!d.id) { s.id = VS.uid('SS'); VS.state.sessions.push(s); }
        VS.save(); VS.render();
      } }]);
  });
  VS.on('sesDel', (d) => { VS.state.sessions = VS.state.sessions.filter((s) => s.id !== d.id); VS.save(); VS.render(); });

  /* ---- labels ---- */
  function labels() {
    const L = VS.state.labels;
    return VS.top('Labels & Terminology', 'Choose what the app calls things on printouts') + '<div class="card"><div class="grid3">' + [['klass', 'Class'], ['teacher', 'Teacher'], ['subject', 'Subject'], ['room', 'Room'], ['period', 'Period']].map(([k, l]) => '<label class="f"><span>' + l + '</span><input type="text" value="' + E(L[k]) + '" data-change="lblF" data-k="' + k + '"></label>').join('') + '</div></div>';
  }
  VS.onChange('lblF', (d, el) => { VS.state.labels[d.k] = el.value; VS.save(); });

  /* ---- notifications ---- */
  function notifications() {
    const N = VS.state.notifications;
    const g = [['Timetables', [['ttPublished', 'Timetable Published', 'Notify all teachers when a timetable is published']]],
      ['Leave', [['leaveRequestedPush', 'Leave Requested', 'Notify owners and admins when someone applies for leave'], ['leaveDecidedPush', 'Leave Decided', 'Notify the applicant when their leave is approved or refused']]],
      ['Cover', [['subAssignedPush', 'Substitute Assigned', 'Notify a teacher when they are assigned as a substitute']]],
      ['Lesson Changes', [['lessonCancelled', 'Lesson Cancelled', 'Notify the teachers of a lesson when it is recorded as not held'], ['lessonChanged', 'Lesson Changed', 'Notify the teachers of a lesson when it moves']]],
      ['Calendar Events', [['eventChanged', 'Event Added or Changed', 'Notify the people an event applies to']]]];
    return VS.top('Notifications', 'Control which notifications are sent to your team (shown in each person’s Inbox)') + g.map(([h, items]) => '<div class="card"><h3>' + h + '</h3>' + items.map(([k, l, dsc]) => '<label class="row" style="margin-bottom:8px"><input type="checkbox" data-change="notifF" data-k="' + k + '"' + (N[k] !== false ? ' checked' : '') + '> <b>' + l + '</b> <span class="muted small">' + dsc + '</span></label>').join('') + '</div>').join('');
  }
  VS.onChange('notifF', (d, el) => { VS.state.notifications[d.k] = el.checked; if (d.k.endsWith('Push')) VS.state.notifications[d.k.replace('Push', 'Email')] = el.checked; VS.save(); });

  /* ---- absence & cover ---- */
  function absence() {
    const P = VS.state.leavePolicy; const S = VS.state.substitute;
    const levels = {};
    VS.state.classes.forEach((k) => (levels[k.band] = (levels[k.band] || []).concat(k.name)));
    const limitRow = (k, l, dsc) => {
      const r = S.limits[k];
      return '<tr><td><b>' + l + '</b><div class="muted small">' + dsc + '</div></td><td><input type="number" style="width:70px" value="' + (r.limit == null ? '' : r.limit) + '" data-change="limN" data-k="' + k + '"></td><td><div class="seg">' + ['off', 'prefer', 'restrict'].map((m) => '<button class="' + (r.mode === m ? 'on' : '') + '" data-act="limM" data-k="' + k + '" data-m="' + m + '">' + m[0].toUpperCase() + m.slice(1) + '</button>').join('') + '</div></td></tr>';
    };
    const ov = Object.entries(S.teacherOverrides);
    return VS.top('Absence & Cover', 'How leave works, and how a substitute is chosen when somebody is out.') +
      '<div class="card"><div class="row"><h3 style="margin:0">Leave</h3><span class="sp"></span><button class="btn sm pri" data-act="ltEdit">Add Leave Type</button></div>' +
      '<label class="row" style="margin:10px 0"><input type="checkbox" data-change="lpReq"' + (P.requestsEnabled ? ' checked' : '') + '> <b>Leave requests</b> <span class="muted small">Staff apply from My Leave; an owner or admin decides each application.</span></label>' +
      '<p class="b small">Working days (used to count leave days; a one-day leave always counts as 1)</p><div class="chips">' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((n, i) => '<span class="chip' + (P.workingDays.includes(i) ? ' on' : '') + '" data-act="lpDay" data-d="' + i + '">' + n + '</span>').join('') + '</div>' +
      '<table class="t" style="margin-top:12px"><tr><th>Leave type</th><th>Code</th><th>Description</th><th>Status</th><th></th></tr>' + VS.state.leaveTypes.map((l) => '<tr><td><b>' + E(l.name) + '</b>' + (l.builtin ? ' <span class="pill">Default</span>' : '') + '</td><td>' + E(l.short) + '</td><td class="muted small">' + E(l.description || '') + '</td><td>' + (l.active ? '<span class="pill ok">Active</span>' : '<span class="pill">Off</span>') + '</td><td class="num"><button class="btn sm" data-act="ltEdit" data-id="' + l.id + '">Edit</button></td></tr>').join('') + '</table></div>' +
      '<div class="card"><h3>Choosing a substitute</h3><p class="muted small">Suggestions are ranked by how well each teacher matches the lesson, best first (fixed order):</p><ol class="small">' + VS.levelText.slice(1).map((t) => '<li>' + t + '</li>').join('') + '</ol>' +
      '<p class="b">Tie-breakers (how to spread the load)</p><table class="t">' + [['dailyWorkload', 'Daily workload balance', 'Avoid overloading teachers on the same day'], ['weeklyWorkload', 'Weekly workload balance', 'Distribute workload evenly across the week'], ['dailyCover', 'Daily cover balance', 'Spread cover across teachers each day'], ['weeklyCover', 'Weekly cover balance', 'Balance cover over the week']].map(([k, l, dsc]) =>
        '<tr><td><b>' + l + '</b><div class="muted small">' + dsc + '</div></td><td><div class="seg">' + LV.map((x, i) => '<button class="' + (S.tiebreak[k] === i ? 'on' : '') + '" data-act="tbSet" data-k="' + k + '" data-v="' + i + '">' + x + '</button>').join('') + '</div></td></tr>').join('') + '</table></div>' +
      '<div class="card"><h3>Capability bands <small>classes staffed by the same core teachers</small></h3><p class="muted small">Substitutes are preferred from the same level. Change a class’s level in Classes.</p>' +
      Object.entries(levels).sort().map(([b, ns]) => '<p><b>Level ' + b + '</b> · ' + E(ns.join(', ')) + '</p>').join('') +
      '<p class="b small">Cross-level teachers (count as same level for every class)</p>' + VS.checks('cross', VS.teachers(), S.crossLevel).replace(/<input /g, '<input data-change="crossT" ') + '</div>' +
      '<div class="card"><h3>Eligibility rules</h3><p class="muted small">Auto-assign enforces these. Prefer = used only when nobody within the limit is free (flagged, ranked last). Restrict = never auto-assigned, still shown flagged in suggestions.</p><table class="t"><tr><th>Rule</th><th>Limit</th><th>Enforcement</th></tr>' +
      limitRow('maxConsecutive', 'Max consecutive periods', 'Back-to-back periods a substitute may be pushed into') + limitRow('maxPerDay', 'Max periods per day', 'Total teaching and cover periods in a day') +
      limitRow('coverPerDay', 'Max cover lessons per day', 'Lessons a teacher can take as the substitute in a day') + limitRow('coverPerWeek', 'Max cover lessons per week', 'Lessons a teacher can take as the substitute in a week') + '</table></div>' +
      '<div class="card"><div class="row"><h3 style="margin:0">Teacher settings <small>' + ov.length + ' configured</small></h3><span class="sp"></span><select data-change="ovAdd">' + VS.opts(VS.state.staff.filter((s) => !S.teacherOverrides[s.id]), '', '+ Configure a teacher…') + '</select></div>' +
      (ov.length ? '<table class="t" style="margin-top:8px"><tr><th>Teacher</th><th>Can substitute</th><th>Working hours</th><th>Periods/day</th><th>In a row</th><th>Cover/day</th><th>Cover/week</th><th>Auto-assign</th><th></th></tr>' + ov.map(([id, o]) => '<tr><td><b>' + E(VS.staff(id).name) + '</b></td><td>' + (o.canSubstitute === false ? 'No' : 'Yes') + '</td><td>' + (o.from ? o.from + '–' + o.to : 'Full time') + '</td><td>' + (o.maxPerDay || 'Default') + '</td><td>' + (o.maxConsecutive || 'Default') + '</td><td>' + (o.coverPerDay || 'Default') + '</td><td>' + (o.coverPerWeek || 'Default') + '</td><td>' + (o.autoAssign === false ? 'Not allowed' : 'Allowed') + '</td><td class="num"><button class="btn sm" data-act="ovEdit" data-id="' + id + '">Edit</button> <button class="btn sm danger" data-act="ovDel" data-id="' + id + '">✕</button></td></tr>').join('') + '</table>' : '<p class="muted small">Everyone uses the default limits above and is full time.</p>') + '</div>';
  }
  VS.onChange('lpReq', (d, el) => { VS.state.leavePolicy.requestsEnabled = el.checked; VS.save(); });
  VS.on('lpDay', (d) => { const w = VS.state.leavePolicy.workingDays; const n = +d.d; VS.state.leavePolicy.workingDays = w.includes(n) ? w.filter((x) => x !== n) : w.concat(n).sort(); VS.save(); VS.render(); });
  VS.on('tbSet', (d) => { VS.state.substitute.tiebreak[d.k] = +d.v; VS.save(); VS.render(); });
  VS.onChange('limN', (d, el) => { VS.state.substitute.limits[d.k].limit = el.value === '' ? null : +el.value; VS.save(); });
  VS.on('limM', (d) => { VS.state.substitute.limits[d.k].mode = d.m; VS.save(); VS.render(); });
  VS.onChange('crossT', (d, el) => { const c = VS.state.substitute.crossLevel; VS.state.substitute.crossLevel = el.checked ? c.concat(el.value) : c.filter((x) => x !== el.value); VS.save(); });
  VS.onChange('ovAdd', (d, el) => { if (!el.value) return; VS.state.substitute.teacherOverrides[el.value] = {}; VS.save(); VS.actions.ovEdit({ id: el.value }); VS.render(); });
  VS.on('ovDel', (d) => { delete VS.state.substitute.teacherOverrides[d.id]; VS.save(); VS.render(); });
  VS.on('ovEdit', (d) => {
    const o = VS.state.substitute.teacherOverrides[d.id] || {};
    VS.modal(VS.staff(d.id).name + ' — cover settings', '<label class="row"><input type="checkbox" name="can"' + (o.canSubstitute === false ? '' : ' checked') + '> Can be a substitute</label><label class="row"><input type="checkbox" name="auto"' + (o.autoAssign === false ? '' : ' checked') + '> Auto-assign may pick them</label>' +
      '<div class="grid2" style="margin-top:10px"><label class="f"><span>In the building from (blank = full time)</span><input type="time" name="from" value="' + (o.from || '') + '"></label><label class="f"><span>Until</span><input type="time" name="to" value="' + (o.to || '') + '"></label>' +
      '<label class="f"><span>Max periods per day</span><input type="number" name="maxPerDay" value="' + (o.maxPerDay || '') + '"></label><label class="f"><span>Max in a row</span><input type="number" name="maxConsecutive" value="' + (o.maxConsecutive || '') + '"></label>' +
      '<label class="f"><span>Max cover per day</span><input type="number" name="coverPerDay" value="' + (o.coverPerDay || '') + '"></label><label class="f"><span>Max cover per week</span><input type="number" name="coverPerWeek" value="' + (o.coverPerWeek || '') + '"></label></div>',
      [{ label: 'Cancel' }, { label: 'Save', cls: 'pri', onClick: (f) => {
        const v = VS.formData(f); const n = (x) => (x === '' ? null : +x);
        VS.state.substitute.teacherOverrides[d.id] = { canSubstitute: v.can, autoAssign: v.auto, from: v.from || null, to: v.to || null, maxPerDay: n(v.maxPerDay), maxConsecutive: n(v.maxConsecutive), coverPerDay: n(v.coverPerDay), coverPerWeek: n(v.coverPerWeek) };
        VS.save(); VS.render();
      } }]);
  });
  VS.on('ltEdit', (d) => {
    const l = d.id ? VS.leaveType(d.id) : { name: '', short: '', description: '', active: true };
    VS.modal(d.id ? 'Edit Leave Type' : 'Add Leave Type', '<label class="f"><span>Name</span><input type="text" name="name" value="' + E(l.name) + '"></label><label class="f"><span>Code</span><input type="text" name="short" value="' + E(l.short) + '"' + (l.builtin ? ' disabled' : '') + '></label><label class="f"><span>Description</span><input type="text" name="description" value="' + E(l.description || '') + '"></label><label class="row"><input type="checkbox" name="active"' + (l.active ? ' checked' : '') + '> Active</label>',
      [{ label: 'Cancel' }, { label: 'Save', cls: 'pri', onClick: (f) => {
        const v = VS.formData(f); if (!v.name.trim()) { VS.toast('Name is required', 'bad'); return false; }
        Object.assign(l, { name: v.name.trim(), description: v.description, active: v.active });
        if (!d.id) { l.short = (v.short || v.name.slice(0, 2)).toUpperCase(); l.id = l.short; if (VS.state.leaveTypes.some((x) => x.id === l.id)) { VS.toast('Code already used', 'bad'); return false; } VS.state.leaveTypes.push(l); }
        VS.save(); VS.render();
      } }]);
  });

  /* ---- export defaults ---- */
  function exportDefaults() {
    const X = VS.state.exportDefaults;
    const cb = (k, l) => '<label class="row" style="margin-bottom:6px"><input type="checkbox" data-change="xF" data-k="' + k + '"' + (X[k] ? ' checked' : '') + '> ' + l + '</label>';
    return VS.top('Export Defaults', 'What printed timetables show unless somebody changes it') + '<div class="card"><p class="b">Theme</p><div class="seg"><button class="' + (X.theme === 'colour' ? 'on' : '') + '" data-act="xTheme" data-v="colour">Colour</button><button class="' + (X.theme === 'bw' ? 'on' : '') + '" data-act="xTheme" data-v="bw">Black & White</button></div>' +
      '<p class="b">Short names</p>' + cb('shortTeacher', 'Teacher') + cb('shortClass', 'Class') + cb('shortSubject', 'Subject') + '<p class="b">Display</p>' + cb('showBreaks', 'Show breaks') + cb('showCoTeachers', 'Show co-teachers') + cb('showClassTeacher', 'Show class teacher name in the heading') + '</div>';
  }
  VS.onChange('xF', (d, el) => { VS.state.exportDefaults[d.k] = el.checked; VS.save(); });
  VS.on('xTheme', (d) => { VS.state.exportDefaults.theme = d.v; VS.save(); VS.render(); });

  /* ---- roles ---- */
  function roles() {
    const cat = VS.state.permissionCatalog;
    const total = cat.reduce((n, g) => n + g.items.length, 0);
    const card = (r) => '<div class="card"><div class="row"><h3 style="margin:0">' + E(r.name) + '</h3><span class="pill">' + (r.builtin ? 'Built-in' : 'Custom') + ' · ' + r.perms.length + '/' + total + ' permissions</span><span class="muted small">' + VS.state.staff.filter((s) => s.role === r.id).length + ' people</span><span class="sp"></span>' +
      (r.builtin ? '' : '<button class="btn sm" data-act="roleEdit" data-id="' + r.id + '">Edit</button><button class="btn sm danger" data-act="roleDel" data-id="' + r.id + '">Delete</button>') + '</div><p class="small muted" style="margin:8px 0 0">' +
      cat.map((g) => E(g.group) + ' (' + g.items.filter((i) => r.perms.includes(i.key)).length + '/' + g.items.length + ')').join(' · ') + '</p></div>';
    return VS.top('Roles & Permissions', 'Create custom roles and control what each role can access', '<button class="btn pri" data-act="roleEdit">New Role</button>') +
      '<h3>Built-in roles</h3>' + VS.state.roles.filter((r) => r.builtin).map(card).join('') + '<h3>Custom roles</h3>' + (VS.state.roles.filter((r) => !r.builtin).map(card).join('') || '<div class="card empty-state">No custom roles yet. For example: “Timetable In-charge” with Manage Timetables + Manage Calendar, or “Class Teacher” with View Leave + View Reports.</div>');
  }
  VS.on('roleEdit', (d) => {
    const r = d.id ? VS.state.roles.find((x) => x.id === d.id) : { name: '', perms: ['tt.view', 'cal.view'] };
    VS.modal(d.id ? 'Edit Role' : 'Create Role', '<label class="f"><span>Role name</span><input type="text" name="name" value="' + E(r.name) + '"></label>' + VS.state.permissionCatalog.map((g) => '<p class="b" style="margin:12px 0 4px">' + E(g.group) + '</p>' + g.items.map((i) => '<label class="row small" style="margin-bottom:4px"><input type="checkbox" data-multi="1" name="perms" value="' + i.key + '"' + (r.perms.includes(i.key) ? ' checked' : '') + '> <b>' + E(i.name) + '</b> <span class="muted">' + E(i.desc) + '</span></label>').join('')).join(''),
      [{ label: 'Cancel' }, { label: 'Save', cls: 'pri', onClick: (f) => {
        const v = VS.formData(f); if (!v.name.trim()) { VS.toast('Name the role', 'bad'); return false; }
        r.name = v.name.trim(); r.perms = v.perms || [];
        if (!d.id) { r.id = VS.uid('role-'); r.builtin = false; VS.state.roles.push(r); }
        VS.save(); VS.render();
      } }], true);
  });
  VS.on('roleDel', (d) => {
    if (VS.state.staff.some((s) => s.role === d.id)) { VS.toast('Move people off this role first (Staff → Edit)', 'bad'); return; }
    VS.state.roles = VS.state.roles.filter((r) => r.id !== d.id); VS.save(); VS.render();
  });

  /* ---- data ---- */
  function data() {
    return VS.top('Backup & Data', 'Everything is saved in this browser. Download a backup regularly, or move it to another computer.') +
      '<div class="card"><div class="row"><button class="btn pri" data-act="dataExport">Download Backup (JSON)</button><label class="btn">Restore from Backup<input type="file" accept=".json" data-change="dataImport" style="display:none"></label><span class="sp"></span><button class="btn danger" data-act="dataReset">Reset to TimetableMaster import</button></div>' +
      '<p class="muted small">The import was taken from TimetableMaster on 3 Dec 2026: ' + VS.state.staff.length + ' staff, ' + VS.state.classes.length + ' classes, ' + VS.state.subjects.length + ' subjects, the November 2026 timetable (v5), 31 cover records and the pending leave request.</p></div>';
  }
  VS.on('dataExport', () => VS.download('vs360-timetable-backup-' + VS.today() + '.json', VS.exportJSON(), 'application/json'));
  VS.onChange('dataImport', (d, el) => {
    const f = el.files[0]; if (!f) return;
    f.text().then((t) => { try { VS.importJSON(t); VS.toast('Backup restored'); VS.render(); } catch (e) { VS.toast(e.message, 'bad'); } });
  });
  VS.on('dataReset', () => VS.confirm('Reset all data', 'Replace everything in this browser with the original TimetableMaster import? Download a backup first if you want to keep your changes.', 'Reset', () => { VS.resetToSeed(); VS.render(); }, 'danger'));
})();
