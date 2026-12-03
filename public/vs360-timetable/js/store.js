/* Virat Student 360 — Timetable & Staff Operations: state, persistence, shared helpers. */
(function () {
  const KEY = 'vs360.timetable.v2-opt';
  const VS = (window.VS = window.VS || {});

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const qSchool = new URLSearchParams(location.search).get('school');
        if (qSchool && parsed.org) parsed.org.name = qSchool;
        return parsed;
      }
    } catch (e) { /* storage unavailable: fall back to seed */ }
    const seeded = clone(window.VS_SEED);
    const qSchool = new URLSearchParams(location.search).get('school');
    if (qSchool && seeded.org) seeded.org.name = qSchool;
    return seeded;
  }

  VS.state = load();
  VS.save = function () {
    try { localStorage.setItem(KEY, JSON.stringify(VS.state)); } catch (e) { console.warn('Could not save', e); }
  };
  VS.resetToSeed = function () { VS.state = clone(window.VS_SEED); VS.save(); };
  VS.exportJSON = function () { return JSON.stringify(VS.state, null, 2); };
  VS.importJSON = function (txt) { const d = JSON.parse(txt); if (!d.staff || !d.timetables) throw new Error('Not a VS360 timetable backup'); VS.state = d; VS.save(); };

  /* ---------- lookups ---------- */
  const by = (arr, id) => arr.find((x) => x.id === id);
  VS.staff = (id) => by(VS.state.staff, id) || { id, name: id, short: id };
  VS.klass = (id) => by(VS.state.classes, id) || { id, name: id, short: id };
  VS.subject = (id) => by(VS.state.subjects, id) || { id, name: id, short: id, color: '#64748b' };
  VS.leaveType = (id) => by(VS.state.leaveTypes, id) || { id, name: id, short: id };
  VS.names = (ids, fn) => ids.map((i) => fn(i).name).join(', ');
  VS.teachers = () => VS.state.staff.filter((s) => s.active && s.staffType === 'teacher');

  VS.published = function (dateStr) {
    const list = VS.state.timetables.filter((t) => t.status === 'published' && t.effectiveFrom && (!dateStr || t.effectiveFrom <= dateStr) && (!t.effectiveTo || !dateStr || t.effectiveTo >= dateStr));
    list.sort((a, b) => (a.effectiveFrom < b.effectiveFrom ? 1 : -1));
    return list[0] || (dateStr ? null : VS.state.timetables.find((t) => t.status === 'published') || null);
  };
  VS.tt = (id) => by(VS.state.timetables, id);

  /* ---------- dates ---------- */
  VS.today = function () { const d = new Date(); return VS.iso(d); };
  VS.iso = function (d) { const z = (n) => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
  VS.parse = function (s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  VS.addDays = function (s, n) { const d = VS.parse(s); d.setDate(d.getDate() + n); return VS.iso(d); };
  VS.weekday = function (s) { return (VS.parse(s).getDay() + 6) % 7; }; // Mon=0
  VS.fmtDate = function (s, opts) { return VS.parse(s).toLocaleDateString('en-IN', opts || { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); };
  VS.weekStart = function (s) { return VS.addDays(s, -VS.weekday(s)); };
  VS.range = function (from, to) { const out = []; let d = from; while (d <= to) { out.push(d); d = VS.addDays(d, 1); } return out; };
  VS.mins = function (hhmm) { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

  VS.periodSlots = function (tt) { return tt.bell.slots.filter((s) => s.type === 'period'); };
  VS.periodTime = function (tt, n) { const s = VS.periodSlots(tt).find((x) => x.n === n); return s ? s.start + '–' + s.end : ''; };

  VS.isHoliday = function (date) { return VS.state.holidays.find((h) => h.date === date && h.kind !== 'makeup'); };
  VS.isSchoolDay = function (date) {
    const mk = VS.state.holidays.find((h) => h.date === date && h.kind === 'makeup');
    if (mk) return true;
    if (VS.isHoliday(date)) return false;
    return VS.state.leavePolicy.workingDays.includes(VS.weekday(date));
  };
  /* Day of the timetable used on a date (a make-up day may follow another weekday's timetable). */
  VS.ttDayFor = function (date) {
    const mk = VS.state.holidays.find((h) => h.date === date && h.kind === 'makeup');
    return mk && mk.followsDay != null ? +mk.followsDay : VS.weekday(date);
  };

  /* ---------- lessons on a date (with cover applied) ---------- */
  VS.lessonsOn = function (date) {
    const tt = VS.published(date);
    if (!tt || !VS.isSchoolDay(date)) return [];
    const day = VS.ttDayFor(date);
    return tt.placements.filter((p) => p.day === day);
  };

  VS.isAbsent = function (staffId, date, period) {
    return VS.state.absences.some((a) => a.staff === staffId && a.status === 'approved' && a.from <= date && a.to >= date && (a.allDay || (a.periods || []).includes(period)));
  };
  VS.absenceOf = function (staffId, date) { return VS.state.absences.filter((a) => a.staff === staffId && a.status === 'approved' && a.from <= date && a.to >= date); };

  /* ---------- leave day counting ---------- */
  VS.leaveDays = function (from, to) {
    if (from === to) return 1;
    return VS.range(from, to).filter((d) => VS.state.leavePolicy.workingDays.includes(VS.weekday(d)) && !VS.isHoliday(d)).length;
  };

  /* ---------- permissions ---------- */
  VS.me = function () { return VS.staff(VS.state.currentUser); };
  VS.can = function (perm) {
    const me = VS.me();
    const role = VS.state.roles.find((r) => r.id === me.role) || { perms: [] };
    return role.perms.includes(perm);
  };

  /* ---------- notifications (in-app feed, respecting settings) ---------- */
  VS.notify = function (setting, to, text, link) {
    if (setting && VS.state.notifications[setting] === false) return;
    VS.state.inbox.unshift({ id: 'N' + Date.now() + Math.random().toString(36).slice(2, 6), at: new Date().toISOString(), to, text, link: link || '', read: false });
    VS.state.inbox = VS.state.inbox.slice(0, 300);
  };
  VS.admins = function () { return VS.state.staff.filter((s) => s.role === 'owner' || s.role === 'admin').map((s) => s.id); };

  /* ---------- misc ---------- */
  VS.uid = function (p) { return (p || 'X') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  VS.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); };
  VS.csv = function (rows) { return rows.map((r) => r.map((c) => { const s = String(c == null ? '' : c); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\n'); };
  VS.download = function (name, text, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/csv' }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
  };
  VS.toast = function (msg, kind) {
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.classList.add('show'), 10);
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, 3200);
  };
})();
