/* Timetables: list, setup steps, generator, editor, workload and free & busy. */
(function () {
  const VS = window.VS;
  const E = VS.esc;
  const DAYN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const DAYL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  /* ---------- draft handling ---------- */
  const FIELDS = ['bell', 'plan', 'placements', 'rules'];
  VS.cur = (tt) => tt.draft || tt; // what to show
  VS.mut = function (tt) { // what to change; a published timetable gets a draft first
    if (tt.status === 'published' && !tt.draft) {
      tt.draft = {};
      FIELDS.forEach((f) => (tt.draft[f] = JSON.parse(JSON.stringify(tt[f]))));
    }
    return tt.draft || tt;
  };
  const undo = {};
  function snapshot(tt) { const c = VS.cur(tt); (undo[tt.id] = undo[tt.id] || []).push(JSON.stringify(c.placements)); if (undo[tt.id].length > 30) undo[tt.id].shift(); }

  VS.publish = function (tt, from) {
    if (tt.draft) { FIELDS.forEach((f) => (tt[f] = tt.draft[f])); tt.draft = null; }
    const was = tt.status === 'published';
    tt.version = (tt.version || 0) + 1;
    tt.status = 'published';
    tt.effectiveFrom = from;
    tt.effectiveTo = null;
    // only one timetable runs at a time: end the others the day before
    VS.state.timetables.forEach((o) => {
      if (o !== tt && o.status === 'published' && o.effectiveFrom < from && (!o.effectiveTo || o.effectiveTo >= from)) o.effectiveTo = VS.addDays(from, -1);
    });
    tt.history = tt.history || [];
    const last = tt.history[tt.history.length - 1];
    if (was && last && !last.to) last.to = VS.addDays(from, -1);
    tt.history.push({ version: tt.version, from, to: null, note: 'Published by ' + VS.me().name, at: new Date().toISOString() });
    VS.notify('ttPublished', VS.teachers().map((t) => t.id), 'Timetable "' + tt.name + '" v' + tt.version + ' is published, effective ' + VS.fmtDate(from), '#/calendar');
    VS.save();
  };

  /* ================= list ================= */
  VS.views.timetables = function () {
    if (!VS.can('tt.view')) return VS.noAccess();
    const S = VS.state;
    const pub = S.timetables.filter((t) => t.status === 'published');
    const drafts = S.timetables.filter((t) => t.status !== 'published');
    const manage = VS.can('tt.manage');
    const card = (t) => {
      const c = VS.cur(t);
      const total = c.plan.reduce((n, l) => n + l.perWeek, 0);
      return '<div class="card"><div class="row"><h3 style="margin:0"><a href="#/tt/' + t.id + '/view">' + E(t.name) + '</a></h3>' +
        (t.status === 'published' ? '<span class="pill ok">Published v' + t.version + '</span>' : '<span class="pill">Draft</span>') +
        (t.draft ? '<span class="pill warn">Changes not published</span>' : '') + '<span class="sp"></span>' +
        (manage ? (t.status === 'published' ? '<button class="btn sm" data-act="ttUnpublish" data-id="' + t.id + '">Unpublish</button>' : '<button class="btn sm ok" data-act="ttPublish" data-id="' + t.id + '">Publish</button>') +
          '<button class="btn sm" data-act="ttDuplicate" data-id="' + t.id + '">Duplicate</button>' + (t.status !== 'published' ? '<button class="btn sm danger" data-act="ttDelete" data-id="' + t.id + '">Delete</button>' : '') : '') +
        '</div><p class="muted small" style="margin:8px 0 0">' + (t.effectiveFrom ? 'Effective from ' + VS.fmtDate(t.effectiveFrom) + (t.effectiveTo ? ' to ' + VS.fmtDate(t.effectiveTo) : ', until something replaces it') + ' · ' : '') +
        c.placements.length + ' of ' + total + ' periods placed · ' + c.plan.length + ' teaching lines · ' + VS.periodSlots(c).length + ' periods a day</p></div>';
    };
    const hist = pub.flatMap((t) => (t.history || []).map((h) => Object.assign({ name: t.name }, h))).sort((a, b) => (a.from < b.from ? 1 : -1));
    return VS.top('Timetables', 'Manage all timetables for your institution. Staff, classes and subjects are defined once and reused in every timetable.',
      manage ? '<button class="btn pri" data-act="ttNew">New Timetable</button>' : '') +
      '<div class="grid4" style="margin-bottom:14px">' +
      '<div class="stat"><span>Staff</span><b>' + S.staff.filter((s) => s.active).length + '</b></div><div class="stat"><span>Classes</span><b>' + S.classes.length + '</b></div>' +
      '<div class="stat"><span>Subjects</span><b>' + S.subjects.length + '</b></div><div class="stat"><span>Running today</span><b>' + (VS.published(VS.today()) ? E(VS.published(VS.today()).name) : '—') + '</b></div></div>' +
      '<div class="card"><h3>Published timeline <small>at most one runs at once</small></h3>' + (hist.length ? '<table class="t"><tr><th>Timetable</th><th>Version</th><th>From</th><th>To</th><th>Note</th></tr>' +
        hist.map((h) => '<tr><td>' + E(h.name) + '</td><td>v' + h.version + '</td><td>' + VS.fmtDate(h.from) + '</td><td>' + (h.to ? VS.fmtDate(h.to) : 'Running') + '</td><td class="muted">' + E(h.note || '') + '</td></tr>').join('') + '</table>' : '<p class="muted">Nothing published yet.</p>') + '</div>' +
      '<h3>Published</h3>' + (pub.map(card).join('') || '<p class="muted">None</p>') + '<h3>Drafts</h3>' + (drafts.map(card).join('') || '<p class="muted">None</p>');
  };

  VS.on('ttNew', () => {
    VS.modal('New Timetable', '<label class="f"><span>Name</span><input type="text" name="name" placeholder="e.g. Session 2027-28 Term 1" required></label>' +
      '<label class="f"><span>Start from</span><select name="from"><option value="">Blank — set up from scratch</option>' + VS.opts(VS.state.timetables.map((t) => ({ id: t.id, name: 'Copy of ' + t.name }))) + '</select></label>' +
      '<p class="muted small">Copying brings the bell schedule, teaching plan, rules and lessons. It starts as a draft.</p>',
      [{ label: 'Cancel' }, { label: 'Create', cls: 'pri', onClick: (f) => {
        const d = VS.formData(f);
        if (!d.name.trim()) { VS.toast('Give it a name', 'bad'); return false; }
        const src = d.from ? VS.cur(VS.tt(d.from)) : null;
        const base = VS.state.timetables[0];
        const t = { id: VS.uid('tt-'), name: d.name.trim(), mode: 'by class', status: 'draft', version: 0, effectiveFrom: null, effectiveTo: null, session: null, draft: null, history: [],
          bell: JSON.parse(JSON.stringify(src ? src.bell : base.bell)), plan: src ? JSON.parse(JSON.stringify(src.plan)) : [], placements: src ? JSON.parse(JSON.stringify(src.placements)) : [],
          rules: src ? JSON.parse(JSON.stringify(src.rules)) : { breakEndsRun: false, closed: [], spreadOverWeek: true, teachers: {}, classes: {} } };
        VS.state.timetables.push(t); VS.save(); location.hash = '#/tt/' + t.id + '/details';
      } }]);
  });
  VS.on('ttDuplicate', (d) => {
    const s = VS.tt(d.id); const c = VS.cur(s);
    const t = JSON.parse(JSON.stringify(Object.assign({}, s, { bell: c.bell, plan: c.plan, placements: c.placements, rules: c.rules })));
    Object.assign(t, { id: VS.uid('tt-'), name: s.name + ' (copy)', status: 'draft', version: 0, effectiveFrom: null, effectiveTo: null, draft: null, history: [] });
    VS.state.timetables.push(t); VS.save(); VS.render(); VS.toast('Duplicated as a draft');
  });
  VS.on('ttDelete', (d) => VS.confirm('Delete timetable', 'Delete "' + E(VS.tt(d.id).name) + '"? This cannot be undone.', 'Delete', () => {
    VS.state.timetables = VS.state.timetables.filter((t) => t.id !== d.id); VS.save(); VS.render();
  }, 'danger'));
  VS.on('ttPublish', (d) => {
    const t = VS.tt(d.id);
    VS.modal('Publish ' + t.name, '<label class="f"><span>Effective from</span><input type="date" name="from" value="' + VS.today() + '"></label><p class="muted small">The timetable running now keeps running until the day before. Teachers are notified.</p>',
      [{ label: 'Cancel' }, { label: 'Publish', cls: 'ok', onClick: (f) => { VS.publish(t, VS.formData(f).from || VS.today()); VS.toast('Published v' + t.version); VS.render(); } }]);
  });
  VS.on('ttUnpublish', (d) => VS.confirm('Unpublish', 'Stop using this timetable? Calendars and cover will no longer show its lessons.', 'Unpublish', () => {
    const t = VS.tt(d.id); t.status = 'draft'; const last = (t.history || [])[t.history.length - 1]; if (last && !last.to) last.to = VS.today(); VS.save(); VS.render();
  }));
  VS.on('ttDiscard', (d) => VS.confirm('Discard changes', 'Throw away every change since the last publish?', 'Discard', () => { VS.tt(d.id).draft = null; VS.save(); VS.render(); }, 'danger'));

  /* ================= one timetable ================= */
  const STEPS = [['details', 'Timetable Details'], ['bells', 'Bell Schedule'], ['plan', 'Teaching Plan'], ['rules', 'Rules'], ['generate', 'Generate']];
  const REPORTS = [['workload', 'Teacher Workload'], ['freebusy', 'Teacher Free & Busy'], ['classload', 'Class Summary']];

  VS.views.tt = function (id, step) {
    if (!VS.can('tt.view')) return VS.noAccess();
    const tt = VS.tt(id);
    if (!tt) return '<div class="card">Timetable not found. <a href="#/timetables">Back</a></div>';
    const c = VS.cur(tt);
    step = step || 'view';
    const total = c.plan.reduce((n, l) => n + l.perWeek, 0);
    const sub = {
      details: tt.name + ' · ' + tt.mode, bells: VS.periodSlots(c).length + ' periods · ' + c.bell.days.map((d) => DAYN[d]).join(', '),
      plan: c.plan.length + ' lines · ' + total + ' periods', rules: Object.keys(c.rules.teachers).length + ' teachers with their own',
      generate: c.placements.length + ' of ' + total + ' placed',
    };
    const banner = tt.draft ? '<div class="banner noprint">✎ You are editing a draft of ' + E(tt.name) + '. The published timetable keeps running until you publish your changes.<span class="sp"></span>' +
      '<button class="btn sm danger" data-act="ttDiscard" data-id="' + id + '">Discard Changes</button><button class="btn sm ok" data-act="ttPublish" data-id="' + id + '">Publish</button></div>' :
      (tt.status !== 'published' ? '<div class="banner warn noprint">This timetable is a draft. Publish it to make it the timetable in use.<span class="sp"></span><button class="btn sm ok" data-act="ttPublish" data-id="' + id + '">Publish</button></div>' : '');
    if (step === 'view') return banner + editor(tt);
    const body = { details, bells, plan, rules, generate, workload, freebusy, classload }[step](tt, VS.cur(tt));
    return '<div class="top"><div><a href="#/timetables" class="small">← Timetables</a><h1>' + E(tt.name) + '</h1></div><div class="row"><a class="btn pri" href="#/tt/' + id + '/view">Open Timetable</a></div></div>' + banner +
      '<div class="ttwrap"><nav class="steps"><h6>SET UP</h6>' + STEPS.map(([k, l], i) => '<a href="#/tt/' + id + '/' + k + '" class="' + (k === step ? 'on' : '') + '">' + (i + 1) + '. ' + l + '<small>' + E(sub[k]) + '</small></a>').join('') +
      '<h6>REPORTS</h6>' + REPORTS.map(([k, l]) => '<a href="#/tt/' + id + '/' + k + '" class="' + (k === step ? 'on' : '') + '">' + l + '</a>').join('') + '</nav><div>' + body + '</div></div>';
  };
  const canEdit = () => VS.can('tt.manage');

  /* ---------- details ---------- */
  function details(tt) {
    return '<div class="card"><h3>Timetable Details</h3><label class="f"><span>Name</span><input type="text" value="' + E(tt.name) + '" data-change="ttName" data-id="' + tt.id + '"' + (canEdit() ? '' : ' disabled') + '></label>' +
      '<label class="f"><span>Academic session (optional)</span><select data-change="ttSession" data-id="' + tt.id + '">' + VS.opts(VS.state.sessions, tt.session, 'No session') + '</select></label>' +
      '<label class="f"><span>How it is taught</span><select disabled><option>By class</option></select></label>' +
      '<p class="muted small">A published timetable with no end date is checked for clashes up to its session’s end; with no session, a year ahead. Add sessions in Settings → Academic Sessions.</p></div>';
  }
  VS.onChange('ttName', (d, el) => { VS.tt(d.id).name = el.value; VS.save(); });
  VS.onChange('ttSession', (d, el) => { VS.tt(d.id).session = el.value || null; VS.save(); });

  /* ---------- bell schedule ---------- */
  function bells(tt, c) {
    const ed = canEdit();
    let k = 0;
    return '<div class="card"><h3>How the week repeats</h3><div class="seg"><button class="on">Weekly</button><button disabled title="Not used at VIS">Fortnightly</button><button disabled>Day Rotation</button></div>' +
      '<h3 style="margin-top:16px">Days you teach</h3><div class="chips">' + DAYN.map((n, d) => '<span class="chip' + (c.bell.days.includes(d) ? ' on' : '') + '" ' + (ed ? 'data-act="bellDay" data-id="' + tt.id + '" data-d="' + d + '"' : '') + '>' + n + '</span>').join('') + '</div></div>' +
      '<div class="card"><div class="row"><h3 style="margin:0">Default schedule</h3><span class="muted small">' + VS.periodSlots(c).length + ' periods · ' + c.bell.slots[0].start + ' to ' + c.bell.slots[c.bell.slots.length - 1].end + '</span><span class="sp"></span>' +
      (ed ? '<button class="btn sm" data-act="bellQuick" data-id="' + tt.id + '">Quick Setup</button>' : '') + '</div><div style="margin-top:12px">' +
      c.bell.slots.map((s, i) => {
        const n = s.type === 'period' ? c.placements.filter((p) => p.period === s.n).length : 0;
        const label = s.type === 'period' ? 'Period ' + (++k) : (s.name || 'Break');
        return '<div class="slot' + (s.type === 'break' ? ' brk' : '') + '"><input type="time" value="' + s.start + '" data-change="bellTime" data-id="' + tt.id + '" data-i="' + i + '" data-f="start"' + (ed ? '' : ' disabled') + '> – <input type="time" value="' + s.end + '" data-change="bellTime" data-id="' + tt.id + '" data-i="' + i + '" data-f="end"' + (ed ? '' : ' disabled') + '>' +
          (s.type === 'break' ? '<input type="text" value="' + E(s.name) + '" data-change="bellName" data-id="' + tt.id + '" data-i="' + i + '"' + (ed ? '' : ' disabled') + '>' : '<b>' + label + '</b>') + '<span class="sp"></span><span class="muted small">' +
          (s.type === 'period' ? n + ' lessons' : (VS.mins(s.end) - VS.mins(s.start)) + ' min') + '</span>' + (ed ? '<button class="btn sm danger" data-act="bellDel" data-id="' + tt.id + '" data-i="' + i + '">Remove</button>' : '') + '</div>';
      }).join('') + '</div>' + (ed ? '<div class="row"><button class="btn sm" data-act="bellAdd" data-id="' + tt.id + '" data-type="period">+ Period</button><button class="btn sm" data-act="bellAdd" data-id="' + tt.id + '" data-type="break">+ Break</button></div>' : '') +
      '<p class="muted small">Changing a time or adding a period moves no lesson. Removing a period that has lessons sends them to Unscheduled in the editor.</p></div>';
  }
  const sortSlots = (b) => b.slots.sort((x, y) => VS.mins(x.start) - VS.mins(y.start));
  VS.on('bellDay', (d) => { const b = VS.mut(VS.tt(d.id)).bell; const n = +d.d; b.days = b.days.includes(n) ? b.days.filter((x) => x !== n) : b.days.concat(n).sort(); VS.save(); VS.render(); });
  VS.onChange('bellTime', (d, el) => { const b = VS.mut(VS.tt(d.id)).bell; b.slots[+d.i][d.f] = el.value; sortSlots(b); VS.save(); VS.render(); });
  VS.onChange('bellName', (d, el) => { VS.mut(VS.tt(d.id)).bell.slots[+d.i].name = el.value; VS.save(); });
  VS.on('bellAdd', (d) => {
    const c = VS.mut(VS.tt(d.id)); const last = c.bell.slots[c.bell.slots.length - 1];
    const st = last.end; const len = d.type === 'break' ? 15 : 35; const en = VS.mins(st) + len;
    const s = { type: d.type, start: st, end: String(Math.floor(en / 60)).padStart(2, '0') + ':' + String(en % 60).padStart(2, '0') };
    if (d.type === 'period') s.n = Math.max(0, ...VS.periodSlots(c).map((x) => x.n)) + 1; else s.name = 'Break';
    c.bell.slots.push(s); VS.save(); VS.render();
  });
  VS.on('bellDel', (d) => {
    const tt = VS.tt(d.id); const c = VS.cur(tt); const s = c.bell.slots[+d.i];
    const n = s.type === 'period' ? c.placements.filter((p) => p.period === s.n).length : 0;
    VS.confirm('Remove ' + (s.type === 'period' ? 'period' : 'break'), n ? n + ' lessons in this period will become unscheduled.' : 'Remove this slot?', 'Remove', () => {
      const m = VS.mut(tt); const sl = m.bell.slots[+d.i];
      m.bell.slots.splice(+d.i, 1); if (sl.type === 'period') m.placements = m.placements.filter((p) => p.period !== sl.n);
      VS.save(); VS.render();
    }, 'danger');
  });
  VS.on('bellQuick', (d) => {
    VS.modal('Quick Setup', '<div class="grid2"><label class="f"><span>First period starts</span><input type="time" name="st" value="09:05"></label><label class="f"><span>Each period lasts (min)</span><input type="number" name="len" value="35"></label>' +
      '<label class="f"><span>Periods a day</span><input type="number" name="n" value="9"></label><label class="f"><span>Gap between periods (min)</span><input type="number" name="gap" value="0"></label></div><p class="muted small">Fills the day with periods; add breaks afterwards with + Break. Lessons keep their period numbers.</p>',
      [{ label: 'Cancel' }, { label: 'Fill the Day', cls: 'pri', onClick: (f) => {
        const v = VS.formData(f); const c = VS.mut(VS.tt(d.id)); let t = VS.mins(v.st); const fmt = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
        c.bell.slots = []; for (let i = 1; i <= +v.n; i++) { c.bell.slots.push({ type: 'period', n: i, start: fmt(t), end: fmt(t + +v.len) }); t += +v.len + +v.gap; }
        c.placements = c.placements.filter((p) => p.period <= +v.n); VS.save(); VS.render();
      } }]);
  });

  /* ---------- teaching plan ---------- */
  VS.planGroup = VS.planGroup || 'class';
  function openSlots(c, classId) { return c.bell.days.length * VS.periodSlots(c).length - c.bell.days.length * 0 - ((VS.klass(classId).timeOff || []).length + ((c.rules.classes[classId] || {}).timeOff || []).length); }
  function plan(tt, c) {
    const ed = canEdit();
    const g = VS.planGroup;
    const groups = g === 'class' ? VS.state.classes.map((x) => ({ id: x.id, name: x.name, lines: c.plan.filter((l) => l.classes.includes(x.id)) }))
      : g === 'teacher' ? VS.teachers().map((x) => ({ id: x.id, name: x.name, lines: c.plan.filter((l) => l.teachers.includes(x.id)) }))
        : VS.state.subjects.map((x) => ({ id: x.id, name: x.name, lines: c.plan.filter((l) => l.subject === x.id) }));
    return '<div class="card"><div class="row"><h3 style="margin:0">Teaching Plan</h3><span class="muted small">Plan what each class studies, then assign the teachers.</span><span class="sp"></span>' +
      '<div class="seg">' + [['class', 'By Class'], ['subject', 'By Subject'], ['teacher', 'By Teacher']].map(([k, l]) => '<button class="' + (g === k ? 'on' : '') + '" data-act="planGroup" data-g="' + k + '">' + l + '</button>').join('') + '</div>' +
      (ed ? '<button class="btn pri" data-act="lineEdit" data-id="' + tt.id + '">Add Teaching</button>' : '') + '</div></div>' +
      groups.filter((x) => x.lines.length || g === 'class').map((x) => {
        const filled = x.lines.reduce((n, l) => n + l.perWeek, 0);
        return '<div class="card"><div class="row"><b>' + E(x.name) + '</b><span class="muted small">' + filled + (g === 'class' ? ' of ' + openSlots(c, x.id) + ' periods filled' : ' periods a week') + '</span><span class="sp"></span>' +
          (ed && g === 'class' ? '<button class="btn sm" data-act="lineEdit" data-id="' + tt.id + '" data-cls="' + x.id + '">+ Add</button><button class="btn sm" data-act="planCopy" data-id="' + tt.id + '" data-cls="' + x.id + '">Copy to Other Classes</button>' : '') + '</div>' +
          (x.lines.length ? '<table class="t" style="margin-top:8px"><tr><th>Subject</th><th>Per week</th><th>Teacher</th><th>Taught with</th><th></th></tr>' + x.lines.map((l) => {
            const others = l.classes.filter((k) => k !== x.id);
            return '<tr><td>' + VS.subjChip(l.subject) + '</td><td>' + l.perWeek + ' singles</td><td>' + E(VS.names(l.teachers, VS.staff) || '—') + '</td><td>' + (l.classes.length > 1 ? '<span class="pill pri">Joint</span> ' + E(VS.names(g === 'class' ? others : l.classes, VS.klass)) : '') + '</td><td class="num">' +
              (ed ? '<button class="btn sm" data-act="lineEdit" data-id="' + tt.id + '" data-line="' + l.id + '">Edit</button> <button class="btn sm danger" data-act="lineDel" data-id="' + tt.id + '" data-line="' + l.id + '">✕</button>' : '') + '</td></tr>';
          }).join('') + '</table>' : '<p class="muted small">Nothing planned yet.</p>') + '</div>';
      }).join('');
  }
  VS.on('planGroup', (d) => { VS.planGroup = d.g; VS.render(); });
  VS.on('lineEdit', (d) => {
    const tt = VS.tt(d.id); const c = VS.cur(tt); const l = d.line ? c.plan.find((x) => x.id === d.line) : { classes: d.cls ? [d.cls] : [], subject: '', teachers: [], perWeek: 6 };
    VS.modal(d.line ? 'Edit Teaching' : 'Add Teaching', '<label class="f"><span>Subject</span><select name="subject">' + VS.opts(VS.state.subjects, l.subject, 'Choose…') + '</select></label>' +
      '<label class="f"><span>Periods a week</span><input type="number" name="perWeek" min="1" max="54" value="' + l.perWeek + '"></label>' +
      '<label class="f"><span>Classes (pick more than one for a joint lesson)</span>' + VS.checks('classes', VS.state.classes, l.classes) + '</label>' +
      '<label class="f"><span>Teachers (more than one = co-teaching)</span>' + VS.checks('teachers', VS.teachers(), l.teachers) + '</label>',
      [{ label: 'Cancel' }, { label: 'Save', cls: 'pri', onClick: (f) => {
        const v = VS.formData(f);
        if (!v.subject || !v.classes.length) { VS.toast('Pick a subject and at least one class', 'bad'); return false; }
        const m = VS.mut(tt);
        if (d.line) {
          const x = m.plan.find((y) => y.id === d.line); Object.assign(x, { subject: v.subject, perWeek: +v.perWeek, classes: v.classes, teachers: v.teachers });
          m.placements.filter((p) => p.line === x.id).forEach((p) => Object.assign(p, { subject: x.subject, classes: x.classes.slice(), teachers: x.teachers.slice() }));
          const placed = m.placements.filter((p) => p.line === x.id);
          if (placed.length > x.perWeek) { const drop = placed.slice(x.perWeek).map((p) => p.id); m.placements = m.placements.filter((p) => !drop.includes(p.id)); }
        } else m.plan.push({ id: VS.uid('T'), subject: v.subject, perWeek: +v.perWeek, classes: v.classes, teachers: v.teachers });
        VS.save(); VS.render();
      } }]);
  });
  VS.on('lineDel', (d) => VS.confirm('Remove teaching', 'Remove this line and its placed lessons?', 'Remove', () => {
    const m = VS.mut(VS.tt(d.id)); m.plan = m.plan.filter((l) => l.id !== d.line); m.placements = m.placements.filter((p) => p.line !== d.line); VS.save(); VS.render();
  }, 'danger'));
  VS.on('planCopy', (d) => {
    VS.modal('Copy ' + VS.klass(d.cls).name + '’s plan', '<p class="muted">Adds the same subjects and periods (without teachers) to:</p>' + VS.checks('to', VS.state.classes.filter((x) => x.id !== d.cls), []),
      [{ label: 'Cancel' }, { label: 'Copy', cls: 'pri', onClick: (f) => {
        const to = VS.formData(f).to || []; const m = VS.mut(VS.tt(d.id));
        m.plan.filter((l) => l.classes.length === 1 && l.classes[0] === d.cls).forEach((l) => to.forEach((c) => m.plan.push({ id: VS.uid('T'), subject: l.subject, perWeek: l.perWeek, classes: [c], teachers: [] })));
        VS.save(); VS.render(); VS.toast('Copied to ' + to.length + ' classes');
      } }]);
  });

  /* ---------- rules ---------- */
  function slotPicker(c, sel) {
    const ps = VS.periodSlots(c);
    return '<table class="t"><tr><th></th>' + ps.map((s) => '<th>P' + s.n + '<br><span class="muted">' + s.start + '</span></th>').join('') + '</tr>' +
      c.bell.days.map((d) => '<tr><td>' + DAYN[d] + '</td>' + ps.map((s) => '<td><input type="checkbox" data-multi="1" name="off" value="' + d + ':' + s.n + '"' + ((sel || []).some((x) => x[0] === d && x[1] === s.n) ? ' checked' : '') + '></td>').join('') + '</tr>').join('') + '</table>';
  }
  const parseOff = (v) => (v || []).map((x) => x.split(':').map(Number));
  function rules(tt, c) {
    const ed = canEdit(); const R = c.rules;
    const tRows = Object.entries(R.teachers);
    return '<div class="card"><div class="row"><h3 style="margin:0">Bell Schedule</h3><span class="muted small">Times closed to everyone</span><span class="sp"></span>' + (ed ? '<button class="btn sm" data-act="ruleClosed" data-id="' + tt.id + '">Edit Closed Times</button>' : '') + '</div>' +
      '<p class="muted small">' + (R.closed.length ? R.closed.map((x) => DAYN[x[0]] + ' P' + x[1]).join(', ') : 'No times closed to everyone.') + '</p></div>' +
      '<div class="card"><div class="row"><h3 style="margin:0">Teachers</h3><span class="muted small">Each teacher’s time off, day and week</span><span class="sp"></span>' + (ed ? '<select data-change="ruleTeacherAdd" data-id="' + tt.id + '">' + VS.opts(VS.teachers().filter((t) => !R.teachers[t.id]), '', '+ Give a teacher their own settings') + '</select>' : '') + '</div>' +
      (tRows.length ? '<table class="t" style="margin-top:8px"><tr><th>Teacher</th><th>Time off</th><th>Most a day</th><th>In a row</th><th>Days off</th><th></th></tr>' + tRows.map(([id, r]) => '<tr><td><b>' + E(VS.staff(id).name) + '</b>' + (r.note ? '<div class="muted small">' + E(r.note) + '</div>' : '') + '</td><td>' + ((r.timeOff || []).length ? r.timeOff.length + ' periods' : 'None') + '</td><td>' + (r.maxPerDay || 'None') + '</td><td>' + (r.maxInRow || 'None') + '</td><td>' + (r.daysOff || 'None') + '</td><td class="num">' +
        (ed ? '<button class="btn sm" data-act="ruleTeacher" data-id="' + tt.id + '" data-t="' + id + '">Edit</button> <button class="btn sm danger" data-act="ruleTeacherDel" data-id="' + tt.id + '" data-t="' + id + '">✕</button>' : '') + '</td></tr>').join('') + '</table>' : '<p class="muted small">Nobody has their own settings.</p>') + '</div>' +
      '<div class="card"><h3>Classes <small>class teacher and time off</small></h3><table class="t"><tr><th>Class</th><th>Class teacher</th><th>Time off</th><th></th></tr>' + VS.state.classes.map((k) => {
        const off = (k.timeOff || []).length + ((R.classes[k.id] || {}).timeOff || []).length;
        return '<tr><td>' + E(k.name) + '</td><td>' + E(k.classTeacher ? VS.staff(k.classTeacher).name : 'None') + '</td><td>' + (off ? off + ' periods' : 'None') + '</td><td class="num">' + (ed ? '<button class="btn sm" data-act="ruleClass" data-id="' + tt.id + '" data-c="' + k.id + '">Edit</button>' : '') + '</td></tr>';
      }).join('') + '</table></div>' +
      '<div class="card"><h3>Subjects</h3><label class="row"><input type="checkbox" data-change="ruleSpread" data-id="' + tt.id + '"' + (R.spreadOverWeek ? ' checked' : '') + (ed ? '' : ' disabled') + '> Spread every subject over the week (no more than its fair share on one day)</label></div>';
  }
  VS.on('ruleClosed', (d) => {
    const tt = VS.tt(d.id);
    VS.modal('Times closed to everyone', slotPicker(VS.cur(tt), VS.cur(tt).rules.closed), [{ label: 'Cancel' }, { label: 'Save', cls: 'pri', onClick: (f) => { VS.mut(tt).rules.closed = parseOff(VS.formData(f).off); VS.save(); VS.render(); } }], true);
  });
  VS.onChange('ruleTeacherAdd', (d, el) => { if (!el.value) return; VS.mut(VS.tt(d.id)).rules.teachers[el.value] = { timeOff: [], maxPerDay: null, maxInRow: null, daysOff: null }; VS.save(); VS.actions.ruleTeacher({ id: d.id, t: el.value }); VS.render(); });
  VS.on('ruleTeacherDel', (d) => { delete VS.mut(VS.tt(d.id)).rules.teachers[d.t]; VS.save(); VS.render(); });
  VS.on('ruleTeacher', (d) => {
    const tt = VS.tt(d.id); const r = VS.cur(tt).rules.teachers[d.t] || {};
    VS.modal(VS.staff(d.t).name + ' — own settings', '<div class="grid3"><label class="f"><span>Most periods a day</span><input type="number" name="maxPerDay" value="' + (r.maxPerDay || '') + '"></label><label class="f"><span>Most in a row</span><input type="number" name="maxInRow" value="' + (r.maxInRow || '') + '"></label><label class="f"><span>Days off a week</span><input type="number" name="daysOff" value="' + (r.daysOff || '') + '"></label></div>' +
      '<p class="b">Time off (the generator will not place lessons here)</p>' + slotPicker(VS.cur(tt), r.timeOff),
      [{ label: 'Cancel' }, { label: 'Save', cls: 'pri', onClick: (f) => {
        const v = VS.formData(f); const m = VS.mut(tt); const x = m.rules.teachers[d.t] || (m.rules.teachers[d.t] = {});
        Object.assign(x, { timeOff: parseOff(v.off), maxPerDay: +v.maxPerDay || null, maxInRow: +v.maxInRow || null, daysOff: +v.daysOff || null }); delete x.note; VS.save(); VS.render();
      } }], true);
  });
  VS.on('ruleClass', (d) => {
    const tt = VS.tt(d.id); const k = VS.klass(d.c);
    VS.modal(k.name + ' — class settings', '<label class="f"><span>Class teacher</span><select name="ct">' + VS.opts(VS.teachers(), k.classTeacher, 'None') + '</select></label><p class="b">Time off (class unavailable)</p>' + slotPicker(VS.cur(tt), k.timeOff),
      [{ label: 'Cancel' }, { label: 'Save', cls: 'pri', onClick: (f) => { const v = VS.formData(f); k.classTeacher = v.ct || null; k.timeOff = parseOff(v.off); VS.save(); VS.render(); } }], true);
  });
  VS.onChange('ruleSpread', (d, el) => { VS.mut(VS.tt(d.id)).rules.spreadOverWeek = el.checked; VS.save(); });

  /* ---------- generate ---------- */
  VS.lastGen = {};
  function generate(tt, c) {
    const total = c.plan.reduce((n, l) => n + l.perWeek, 0);
    const probs = VS.analyse(c);
    const errs = probs.filter((p) => p.level === 'error');
    const g = VS.lastGen[tt.id];
    const unusedT = VS.teachers().filter((t) => !c.plan.some((l) => l.teachers.includes(t.id)));
    const unusedS = VS.state.subjects.filter((s) => !c.plan.some((l) => l.subject === s.id));
    return '<div class="card"><h3>' + (errs.length ? 'Fix these first' : 'Ready to Generate') + '</h3><p class="muted">' + VS.state.classes.length + ' classes · ' + total + ' periods to place · ' + new Set(c.plan.flatMap((l) => l.teachers)).size + ' teachers</p>' +
      (probs.length ? '<ul>' + probs.slice(0, 40).map((p) => '<li class="' + (p.level === 'error' ? 'b' : 'muted') + '">' + E(p.text) + '</li>').join('') + '</ul>' : '<p><span class="pill ok">No problems found.</span></p>') + '</div>' +
      '<div class="card"><h3>Your Timetable</h3><div class="bar"><i style="width:' + (total ? Math.round(c.placements.length / total * 100) : 0) + '%"></i></div><p>' + c.placements.length + ' of ' + total + ' periods placed.' +
      (g ? ' Last run: ' + g.placed + ' placed, ' + g.unscheduled + ' unscheduled, ' + g.attempts + ' attempts in ' + g.ms + ' ms.' : '') + '</p>' +
      '<div class="row">' + (canEdit() ? '<button class="btn pri" data-act="ttGenerate" data-id="' + tt.id + '"' + (errs.length ? ' disabled' : '') + '>' + (c.placements.length ? 'Generate Again' : 'Generate') + '</button>' : '') +
      '<a class="btn" href="#/tt/' + tt.id + '/view">Open Timetable</a></div><p class="muted small">Lessons you locked in the editor stay where they are. What cannot be placed goes to Unscheduled in the editor, where it can be placed by hand.</p></div>' +
      '<div class="card"><h3>Unused items <small>' + (unusedT.length + unusedS.length) + '</small></h3><p class="small"><b>Teachers with no lessons:</b> ' + (E(unusedT.map((t) => t.name).join(', ')) || 'none') + '</p><p class="small"><b>Subjects not taught:</b> ' + (E(unusedS.map((s) => s.name).join(', ')) || 'none') + '</p></div>';
  }
  VS.on('ttGenerate', (d) => {
    const tt = VS.tt(d.id);
    VS.confirm('Generate timetable', 'Rebuild every unlocked lesson from the teaching plan? You can undo in the editor.', 'Generate', () => {
      const m = VS.mut(tt); snapshot(tt);
      VS.toast('Generating…');
      setTimeout(() => {
        const r = VS.generate(m, { budgetMs: 2500 });
        m.placements = r.placements;
        VS.lastGen[tt.id] = { placed: r.placements.length, unscheduled: r.unscheduled.length, attempts: r.stats.attempts, ms: r.stats.ms };
        VS.save(); VS.render(); VS.toast(r.unscheduled.length ? r.unscheduled.length + ' lessons could not be placed — see Unscheduled' : 'Every period is placed');
      }, 30);
    });
  });

  /* ---------- reports ---------- */
  function workload(tt, c) {
    const rows = VS.teachers().map((t) => {
      const mine = c.placements.filter((p) => p.teachers.includes(t.id));
      const by = {};
      mine.forEach((p) => p.classes.forEach((k) => { (by[k] = by[k] || new Set()).add(VS.subject(p.subject).short); }));
      const ct = VS.state.classes.filter((k) => k.classTeacher === t.id).map((k) => k.short);
      return { t, n: mine.length, txt: Object.entries(by).map(([k, s]) => VS.klass(k).short + ' (' + (ct.includes(VS.klass(k).short) ? 'CT, ' : '') + [...s].join(', ') + ')').join(', ') };
    }).filter((r) => r.n).sort((a, b) => a.t.name.localeCompare(b.t.name));
    VS._wl = rows;
    const cap = c.bell.days.length * VS.periodSlots(c).length;
    return '<div class="card"><div class="row"><h3 style="margin:0">Teacher Workload</h3><span class="muted small">What each teacher teaches: subject, class and periods a week (CT = class teacher)</span><span class="sp"></span><button class="btn sm" data-act="wlCsv">Export CSV</button><button class="btn sm" onclick="print()">Print</button></div>' +
      '<table class="t" style="margin-top:10px"><tr><th>#</th><th>Name</th><th>Classes handling</th><th class="num">Periods a week</th><th style="width:140px">Load</th></tr>' +
      rows.map((r, i) => '<tr><td>' + (i + 1) + '</td><td><b>' + E(r.t.name) + '</b></td><td class="small">' + E(r.txt) + '</td><td class="num">' + r.n + '</td><td><div class="bar"><i style="width:' + Math.min(100, Math.round(r.n / cap * 100)) + '%;background:' + (r.n > 40 ? '#f59e0b' : '#10b981') + '"></i></div></td></tr>').join('') +
      '</table><p class="muted small">Based on ' + cap + ' periods a week. Counts lessons placed now, including editor changes.</p></div>';
  }
  VS.on('wlCsv', () => VS.download('teacher-workload.csv', VS.csv([['Name', 'Classes Handling', 'Periods a Week']].concat(VS._wl.map((r) => [r.t.name, r.txt, r.n])))));

  VS.fbDay = VS.fbDay == null ? 0 : VS.fbDay;
  function freebusy(tt, c) {
    const ps = VS.periodSlots(c);
    const d = VS.fbDay;
    const tRows = VS.teachers().filter((t) => c.placements.some((p) => p.teachers.includes(t.id)));
    const freeCount = ps.map(() => 0);
    const body = tRows.map((t) => {
      let busy = 0;
      const cells = ps.map((s, i) => {
        const p = c.placements.find((x) => x.day === d && x.period === s.n && x.teachers.includes(t.id));
        const off = ((c.rules.teachers[t.id] || {}).timeOff || []).some((x) => x[0] === d && x[1] === s.n);
        if (p) busy++; else if (!off) freeCount[i]++;
        return '<td class="' + (p ? 'busy' : off ? 'offc' : 'free') + '" title="' + (p ? E(VS.subject(p.subject).name + ' · ' + VS.names(p.classes, VS.klass)) : off ? 'Time off' : 'Free') + '"></td>';
      }).join('');
      return '<tr><td>' + E(t.name) + '</td>' + cells + '<td class="num">' + busy + '</td><td class="num">' + (ps.length - busy) + '</td></tr>';
    }).join('');
    return '<div class="card"><div class="row"><h3 style="margin:0">Teacher Free & Busy</h3><span class="sp"></span><div class="seg">' + c.bell.days.map((x) => '<button class="' + (x === d ? 'on' : '') + '" data-act="fbDay" data-d="' + x + '">' + DAYL[x] + '</button>').join('') + '</div></div>' +
      '<div class="legend"><span><i style="background:#6366f1"></i>Busy</span><span><i style="background:#ecfdf5;border:1px solid #a7f3d0"></i>Free</span><span><i style="background:#e2e8f0"></i>Time off</span></div>' +
      '<div style="overflow:auto"><table class="t fb"><tr><th>Name</th>' + ps.map((s) => '<th class="small">P' + s.n + '<br>' + s.start + '</th>').join('') + '<th>Busy</th><th>Free</th></tr>' + body +
      '<tr><td class="b">Free this period</td>' + freeCount.map((n) => '<td class="num b" style="background:#fff!important">' + n + '</td>').join('') + '<td></td><td></td></tr></table></div></div>';
  }
  VS.on('fbDay', (d) => { VS.fbDay = +d.d; VS.render(); });

  function classload(tt, c) {
    return '<div class="card"><h3>Class Summary</h3><table class="t"><tr><th>Class</th><th>Class teacher</th><th class="num">Periods a week</th><th>Subjects</th><th class="num">Free periods</th></tr>' + VS.state.classes.map((k) => {
      const mine = c.placements.filter((p) => p.classes.includes(k.id));
      const subj = {}; mine.forEach((p) => (subj[p.subject] = (subj[p.subject] || 0) + 1));
      return '<tr><td><b>' + E(k.name) + '</b></td><td>' + E(k.classTeacher ? VS.staff(k.classTeacher).name : '—') + '</td><td class="num">' + mine.length + '</td><td class="small">' + Object.entries(subj).map(([s, n]) => E(VS.subject(s).short) + ' ' + n).join(' · ') + '</td><td class="num">' + (openSlots(c, k.id) - mine.length) + '</td></tr>';
    }).join('') + '</table></div>';
  }

  /* ================= editor ================= */
  const ED = (VS.editorState = VS.editorState || { mode: 'class', q: '', sel: null, pick: null });
  function editor(tt) {
    const c = VS.cur(tt);
    const ed = canEdit();
    const ps = c.bell.slots;
    const ents = (ED.mode === 'class' ? VS.state.classes : VS.teachers().filter((t) => c.placements.some((p) => p.teachers.includes(t.id)) || c.plan.some((l) => l.teachers.includes(t.id))))
      .filter((e) => !ED.q || e.name.toLowerCase().includes(ED.q.toLowerCase()));
    const sel = ED.sel ? c.placements.find((p) => p.id === ED.sel) : null;
    const moving = sel || (ED.pick ? c.plan.find((l) => l.id === ED.pick) : null);
    const target = (e, d, n) => {
      if (!moving) return '';
      const inEnt = ED.mode === 'class' ? moving.classes.includes(e.id) : moving.teachers.includes(e.id);
      if (!inEnt) return '';
      if (sel && sel.day === d && sel.period === n) return '';
      const probe = sel || { id: '__new', classes: moving.classes, teachers: moving.teachers };
      const occ = c.placements.find((p) => p.day === d && p.period === n && (ED.mode === 'class' ? p.classes.includes(e.id) : p.teachers.includes(e.id)));
      const conf = VS.conflicts(c, probe, d, n, occ ? [occ.id] : []);
      if (conf.length) return ' no-drop" title="' + E(conf.join('; '));
      if (occ && sel) { const back = VS.conflicts(c, occ, sel.day, sel.period, [sel.id]); if (back.length) return ' no-drop" title="Swap blocked: ' + E(back.join('; ')); }
      if (occ && !sel) return ' no-drop" title="Occupied';
      return ' ok-drop';
    };
    let rows = '';
    ents.forEach((e, ei) => {
      c.bell.days.forEach((d, di) => {
        rows += '<tr class="' + (di === c.bell.days.length - 1 ? 'sep' : '') + '">' + (di === 0 ? '<th class="ent" rowspan="' + c.bell.days.length + '">' + E(e.name) + (ED.mode === 'class' && e.homeRoom ? '<div class="muted small" style="color:#1e3a8a;font-weight:700">' + E(e.homeRoom) + '</div>' : '') + (ED.mode === 'class' && e.classTeacher ? '<div class="muted small">CT: ' + E(VS.staff(e.classTeacher).name) + '</div>' : '') + '</th>' : '') + '<th class="day">' + DAYN[d] + '</th>';
        ps.forEach((s) => {
          if (s.type === 'break') { rows += '<td class="brk"></td>'; return; }
          const p = c.placements.find((x) => x.day === d && x.period === s.n && (ED.mode === 'class' ? x.classes.includes(e.id) : x.teachers.includes(e.id)));
          const off = ED.mode === 'class' ? (e.timeOff || []).concat((c.rules.classes[e.id] || {}).timeOff || []).some((x) => x[0] === d && x[1] === s.n)
            : ((c.rules.teachers[e.id] || {}).timeOff || []).some((x) => x[0] === d && x[1] === s.n);
          const cls = 'cell' + (p && p.id === ED.sel ? ' sel' : '') + target(e, d, s.n);
          let inner;
          if (p) {
            const sj = VS.subject(p.subject);
            const second = ED.mode === 'class' ? VS.names(p.teachers, VS.staff) : VS.names(p.classes, VS.klass);
            const roomTag = p.room ? '<small style="display:block;font-size:9.5px;opacity:.92;margin-top:1px">📍 ' + E(p.room) + '</small>' : '';
            inner = '<div class="les' + (p.locked ? ' lock' : '') + '" style="background:' + sj.color + '" title="' + E(sj.name + ' · ' + VS.names(p.classes, VS.klass) + ' · ' + VS.names(p.teachers, VS.staff) + (p.room ? ' · ' + p.room : '')) + '"><b>' + E(sj.name) + (p.classes.length > 1 && ED.mode === 'class' ? ' ⇄' : '') + '</b><span>' + E(second) + '</span>' + roomTag + '</div>';
          } else inner = off ? '<div class="off" title="Time off"></div>' : '<div class="empty"></div>';
          rows += '<td><div class="' + cls + '" data-act="cell" data-tt="' + tt.id + '" data-e="' + e.id + '" data-d="' + d + '" data-n="' + s.n + '"' + (p ? ' data-p="' + p.id + '"' : '') + '>' + inner + '</div></td>';
        });
        rows += '</tr>';
      });
    });
    // unscheduled
    const uns = [];
    c.plan.forEach((l) => { const n = l.perWeek - c.placements.filter((p) => p.line === l.id).length; for (let i = 0; i < n; i++) uns.push(l); });
    return '<div class="top noprint"><div><a href="#/timetables" class="small">← Timetables</a><h1>' + E(tt.name) + '</h1><p>' + (tt.status === 'published' ? 'Published v' + tt.version + ' · effective ' + VS.fmtDate(tt.effectiveFrom) : 'Draft') + '</p></div><div class="row">' +
      '<div class="seg"><button class="' + (ED.mode === 'class' ? 'on' : '') + '" data-act="edMode" data-m="class">Class</button><button class="' + (ED.mode === 'teacher' ? 'on' : '') + '" data-act="edMode" data-m="teacher">Teacher</button></div>' +
      '<input type="search" placeholder="Search…" value="' + E(ED.q) + '" data-change="edQ">' +
      (ed ? '<button class="btn" data-act="edUndo" data-tt="' + tt.id + '"' + ((undo[tt.id] || []).length ? '' : ' disabled') + '>↶ Undo</button>' : '') +
      '<a class="btn" href="#/tt/' + tt.id + '/generate">Set Up & Generate</a><button class="btn" data-act="edCsv" data-tt="' + tt.id + '">Export CSV</button><button class="btn" onclick="print()">Print</button></div></div>' +
      '<div class="legend noprint">' + (ed ? (moving ? '<b>Moving ' + E(VS.subject(moving.subject).name) + ' (' + E(VS.names(moving.classes, VS.klass)) + ')</b> — click a green cell to move or swap. <a href="#" data-act="edCancel">Cancel</a>' : 'Click a lesson to pick it up, then click a green cell to move or swap it. Double-click for details (lock, unschedule, change teacher). ⇄ = joint class.') : 'Read-only: your role cannot edit timetables.') + '</div>' +
      '<h2 class="only-print" style="display:none">' + E(tt.name) + '</h2>' +
      '<div class="ttgrid"><table><thead><tr><th class="ent">' + (ED.mode === 'class' ? 'Class' : 'Teacher') + ' (' + ents.length + ')</th><th class="day">Day</th>' +
      ps.map((s) => s.type === 'break' ? '<th class="brk" title="' + E(s.name) + ' ' + s.start + '–' + s.end + '">' + E((s.name || 'B')[0]) + '</th>' : '<th>P' + s.n + '<small>' + s.start + '–' + s.end + '</small></th>').join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="card noprint" style="margin-top:12px"><h3>Unscheduled lessons <small>' + uns.length + '</small></h3>' + (uns.length ? '<div class="chips">' + uns.map((l) => '<span class="chip' + (ED.pick === l.id ? ' on' : '') + '" data-act="edPick" data-line="' + l.id + '">' + E(VS.subject(l.subject).name + ' · ' + VS.names(l.classes, VS.klass) + ' · ' + (VS.names(l.teachers, VS.staff) || 'no teacher')) + '</span>').join('') + '</div><p class="muted small">Click one, then a green cell to place it.</p>' : '<p class="muted small">Every lesson in the teaching plan is placed.</p>') + '</div>';
  }
  VS.on('edMode', (d) => { ED.mode = d.m; ED.sel = null; ED.pick = null; VS.render(); });
  VS.onChange('edQ', (d, el) => { ED.q = el.value; VS.render(); });
  VS.on('edCancel', () => { ED.sel = null; ED.pick = null; VS.render(); });
  VS.on('edPick', (d) => { ED.pick = ED.pick === d.line ? null : d.line; ED.sel = null; VS.render(); });
  VS.on('edUndo', (d) => { const s = (undo[d.tt] || []).pop(); if (s) { VS.mut(VS.tt(d.tt)).placements = JSON.parse(s); VS.save(); VS.render(); } });
  let lastClick = { id: null, t: 0 };
  VS.on('cell', (d, el) => {
    const tt = VS.tt(d.tt);
    if (!canEdit()) { if (d.p) lessonInfo(tt, d.p); return; }
    const now = Date.now();
    if (d.p && lastClick.id === d.p && now - lastClick.t < 400) { ED.sel = null; lastClick = { id: null, t: 0 }; VS.render(); lessonInfo(tt, d.p); return; }
    lastClick = { id: d.p || null, t: now };
    const c = VS.cur(tt);
    const day = +d.d, n = +d.n;
    if (ED.pick) {
      if (!el.classList.contains('ok-drop')) { VS.toast(el.title || 'Cannot place here', 'bad'); return; }
      const l = c.plan.find((x) => x.id === ED.pick);
      snapshot(tt); VS.mut(tt).placements.push({ id: VS.uid('L'), line: l.id, day, period: n, subject: l.subject, teachers: l.teachers.slice(), classes: l.classes.slice(), locked: false });
      ED.pick = null; VS.save(); VS.render(); return;
    }
    if (!ED.sel) { if (d.p) { ED.sel = d.p; VS.render(); } return; }
    if (d.p === ED.sel) { ED.sel = null; VS.render(); return; }
    if (!el.classList.contains('ok-drop')) { VS.toast(el.title || 'Cannot move here', 'bad'); return; }
    snapshot(tt);
    const m = VS.mut(tt);
    const a = m.placements.find((p) => p.id === ED.sel);
    const b = d.p ? m.placements.find((p) => p.id === d.p) : null;
    if (a.locked || (b && b.locked)) { VS.toast('Unlock the lesson first', 'bad'); return; }
    if (b) { b.day = a.day; b.period = a.period; }
    a.day = day; a.period = n;
    ED.sel = null; VS.save(); VS.render();
    VS.notify('lessonChanged', a.teachers, VS.subject(a.subject).name + ' for ' + VS.names(a.classes, VS.klass) + ' moved to ' + DAYN[day] + ' P' + n + ' (draft of ' + tt.name + ')');
  });
  function lessonInfo(tt, pid) {
    const c = VS.cur(tt); const p = c.placements.find((x) => x.id === pid); if (!p) return;
    const ed = canEdit();
    VS.modal(VS.subject(p.subject).name, '<p><b>Classes:</b> ' + E(VS.names(p.classes, VS.klass)) + '<br><b>Teachers:</b> ' + E(VS.names(p.teachers, VS.staff)) + '<br><b>When:</b> ' + DAYL[p.day] + ', Period ' + p.period + ' (' + VS.periodTime(c, p.period) + ')</p>' +
      (ed ? '<label class="f"><span>Teachers for this lesson only</span>' + VS.checks('teachers', VS.teachers(), p.teachers) + '</label><label class="row"><input type="checkbox" name="locked"' + (p.locked ? ' checked' : '') + '> Lock (generator keeps it here)</label>' : ''),
      ed ? [{ label: 'Unschedule', cls: 'danger', onClick: () => { snapshot(tt); const m = VS.mut(tt); m.placements = m.placements.filter((x) => x.id !== pid); VS.save(); VS.render(); } },
        { label: 'Cancel' }, { label: 'Save', cls: 'pri', onClick: (f) => {
          const v = VS.formData(f); const conflictsT = (v.teachers || []).filter((t) => !p.teachers.includes(t) && c.placements.some((x) => x.id !== p.id && x.day === p.day && x.period === p.period && x.teachers.includes(t)));
          if (conflictsT.length) { VS.toast(VS.names(conflictsT, VS.staff) + ' is busy then', 'bad'); return false; }
          snapshot(tt); const m = VS.mut(tt); const x = m.placements.find((y) => y.id === pid); x.teachers = v.teachers; x.locked = v.locked; VS.save(); VS.render();
        } }] : [{ label: 'Close' }]);
  }
  VS.on('edCsv', (d) => {
    const c = VS.cur(VS.tt(d.tt));
    const rows = [['Day', 'Period', 'Time', 'Subject', 'Classes', 'Teachers', 'Locked']];
    c.placements.slice().sort((a, b) => a.day - b.day || a.period - b.period).forEach((p) => rows.push([DAYL[p.day], p.period, VS.periodTime(c, p.period), VS.subject(p.subject).name, VS.names(p.classes, VS.klass), VS.names(p.teachers, VS.staff), p.locked ? 'yes' : '']));
    VS.download(VS.tt(d.tt).name.replace(/\W+/g, '-') + '.csv', VS.csv(rows));
  });
})();
