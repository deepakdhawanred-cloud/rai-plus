/* Scheduling engine: clash checks, timetable generator, substitute (cover) ranking. */
(function () {
  const VS = window.VS;

  /* ================= Clash checking ================= */
  function classOff(tt, classId) {
    const c = VS.klass(classId);
    const extra = (tt.rules.classes[classId] || {}).timeOff || [];
    return (c.timeOff || []).concat(extra);
  }
  function teacherRule(tt, id) { return tt.rules.teachers[id] || {}; }
  function has(list, d, p) { return (list || []).some((x) => x[0] === d && x[1] === p); }

  /** Why a lesson cannot sit at (day, period). Returns [] when it can. */
  VS.conflicts = function (tt, lesson, day, period, ignore) {
    ignore = ignore || [];
    const out = [];
    if (!tt.bell.days.includes(day)) out.push('Not a teaching day');
    if (has(tt.rules.closed, day, period)) out.push('Closed to everyone');
    lesson.classes.forEach((c) => { if (has(classOff(tt, c), day, period)) out.push(VS.klass(c).name + ' has time off'); });
    lesson.teachers.forEach((t) => { if (has(teacherRule(tt, t).timeOff, day, period)) out.push(VS.staff(t).name + ' has time off'); });
    tt.placements.forEach((p) => {
      if (p.day !== day || p.period !== period || p.id === lesson.id || ignore.includes(p.id)) return;
      p.teachers.forEach((t) => { if (lesson.teachers.includes(t)) out.push(VS.staff(t).name + ' is teaching ' + VS.subject(p.subject).name + ' to ' + VS.names(p.classes, VS.klass)); });
      p.classes.forEach((c) => { if (lesson.classes.includes(c)) out.push(VS.klass(c).name + ' already has ' + VS.subject(p.subject).name); });
    });
    return out;
  };

  /** Whole-timetable problem scan (used by "View Detailed Analysis"). */
  VS.analyse = function (tt) {
    const problems = [];
    const periods = VS.periodSlots(tt).length;
    const slots = tt.bell.days.length * periods;
    const perClass = {}, perTeacher = {};
    tt.plan.forEach((l) => {
      l.classes.forEach((c) => (perClass[c] = (perClass[c] || 0) + l.perWeek));
      l.teachers.forEach((t) => (perTeacher[t] = (perTeacher[t] || 0) + l.perWeek));
      if (!l.teachers.length) problems.push({ level: 'warn', text: VS.subject(l.subject).name + ' for ' + VS.names(l.classes, VS.klass) + ' has no teacher' });
    });
    Object.entries(perClass).forEach(([c, n]) => {
      const free = slots - classOff(tt, c).length;
      if (n > free) problems.push({ level: 'error', text: VS.klass(c).name + ' needs ' + n + ' periods but only ' + free + ' are open' });
    });
    Object.entries(perTeacher).forEach(([t, n]) => {
      const free = slots - (teacherRule(tt, t).timeOff || []).length;
      if (n > free) problems.push({ level: 'error', text: VS.staff(t).name + ' is planned for ' + n + ' periods but is available for ' + free });
    });
    tt.plan.forEach((l) => {
      const placed = tt.placements.filter((p) => p.line === l.id).length;
      if (placed < l.perWeek) problems.push({ level: 'info', text: (l.perWeek - placed) + ' period(s) of ' + VS.subject(l.subject).name + ' · ' + VS.names(l.classes, VS.klass) + ' not placed' });
    });
    return problems;
  };

  /* ================= Generator ================= */
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  /**
   * Builds a full week from the teaching plan. Locked lessons stay where they are.
   * Returns { placements, unscheduled, stats }.
   */
  VS.generate = function (tt, opts) {
    opts = opts || {};
    const budgetMs = opts.budgetMs || 2500;
    const days = tt.bell.days.slice();
    const periods = VS.periodSlots(tt).map((s) => s.n);
    const locked = tt.placements.filter((p) => p.locked);
    const t0 = performance.now();
    let best = null;
    let attempt = 0;
    while (attempt < 3 || performance.now() - t0 < budgetMs) {
      const res = runOnce(tt, days, periods, locked, rng(1234 + attempt * 7919));
      const score = res.unscheduled.length * 1000 + res.spreadBreaks;
      if (!best || score < best.score) best = Object.assign(res, { score, attempt });
      attempt++;
      if (best.unscheduled.length === 0 && best.spreadBreaks === 0) break;
      if (attempt > 400) break;
    }
    best.stats = { attempts: attempt, ms: Math.round(performance.now() - t0) };
    return best;
  };

  function runOnce(tt, days, periods, locked, rand) {
    const tBusy = {}, cBusy = {};
    const key = (d, p) => d * 100 + p;
    const mark = (pl, on) => {
      pl.teachers.forEach((t) => { (tBusy[t] = tBusy[t] || {})[key(pl.day, pl.period)] = on ? pl : undefined; });
      pl.classes.forEach((c) => { (cBusy[c] = cBusy[c] || {})[key(pl.day, pl.period)] = on ? pl : undefined; });
    };
    const out = locked.map((p) => Object.assign({}, p));
    out.forEach((p) => mark(p, true));
    const lineDay = {}; // line -> day -> count
    const tDay = {};
    const bump = (pl, n) => {
      (lineDay[pl.line] = lineDay[pl.line] || {})[pl.day] = ((lineDay[pl.line] || {})[pl.day] || 0) + n;
      pl.teachers.forEach((t) => { (tDay[t] = tDay[t] || {})[pl.day] = ((tDay[t] || {})[pl.day] || 0) + n; });
    };
    out.forEach((p) => bump(p, 1));

    const blocked = (line, d, p) => {
      if (has(tt.rules.closed, d, p)) return true;
      if (line.classes.some((c) => has(classOff(tt, c), d, p))) return true;
      if (line.teachers.some((t) => has(teacherRule(tt, t).timeOff, d, p))) return true;
      return false;
    };
    const busy = (line, d, p) => line.teachers.some((t) => tBusy[t] && tBusy[t][key(d, p)]) || line.classes.some((c) => cBusy[c] && cBusy[c][key(d, p)]);
    const maxDay = (line) => Math.ceil(line.perWeek / days.length);
    const teacherCap = (t) => teacherRule(tt, t).maxPerDay || 99;

    // units to place
    const units = [];
    tt.plan.forEach((line) => {
      const have = out.filter((p) => p.line === line.id).length;
      for (let i = have; i < line.perWeek; i++) units.push(line);
    });
    const openCount = (line) => { let n = 0; days.forEach((d) => periods.forEach((p) => { if (!blocked(line, d, p)) n++; })); return n; };
    const diff = {};
    tt.plan.forEach((l) => (diff[l.id] = openCount(l) - l.perWeek * 2 - (l.teachers.length + l.classes.length) * 3));
    units.sort((a, b) => diff[a.id] - diff[b.id] || rand() - 0.5);

    const unscheduled = [];
    let spreadBreaks = 0;
    let n = 0;
    const place = (line, d, p) => {
      const pl = { id: 'G' + (++n) + '_' + line.id, line: line.id, day: d, period: p, subject: line.subject, teachers: line.teachers.slice(), classes: line.classes.slice(), locked: false };
      out.push(pl); mark(pl, true); bump(pl, 1); return pl;
    };
    const unplace = (pl) => { out.splice(out.indexOf(pl), 1); mark(pl, false); bump(pl, -1); };
    const scoreSlot = (line, d, p, strict) => {
      const onDay = (lineDay[line.id] || {})[d] || 0;
      if (strict && tt.rules.spreadOverWeek && onDay >= maxDay(line)) return null;
      if (line.teachers.some((t) => ((tDay[t] || {})[d] || 0) >= teacherCap(t))) return null;
      let s = onDay * 50;
      line.teachers.forEach((t) => (s += ((tDay[t] || {})[d] || 0) * 2));
      // keep the same subject at a steady period across the week
      const same = out.filter((x) => x.line === line.id);
      if (same.length && !same.some((x) => x.period === p)) s += 3;
      return s + rand() * 6;
    };

    units.forEach((line) => {
      let bestSlot = null;
      for (const strict of [true, false]) {
        days.forEach((d) => periods.forEach((p) => {
          if (blocked(line, d, p) || busy(line, d, p)) return;
          const s = scoreSlot(line, d, p, strict);
          if (s != null && (!bestSlot || s < bestSlot.s)) bestSlot = { d, p, s };
        }));
        if (bestSlot) { if (!strict) spreadBreaks++; break; }
      }
      if (bestSlot) { place(line, bestSlot.d, bestSlot.p); return; }
      // repair: move one blocking lesson somewhere else
      let fixed = false;
      const order = [];
      days.forEach((d) => periods.forEach((p) => { if (!blocked(line, d, p)) order.push([d, p, rand()]); }));
      order.sort((a, b) => a[2] - b[2]);
      for (const [d, p] of order) {
        const blockers = new Set();
        line.teachers.forEach((t) => { const b = tBusy[t] && tBusy[t][key(d, p)]; if (b) blockers.add(b); });
        line.classes.forEach((c) => { const b = cBusy[c] && cBusy[c][key(d, p)]; if (b) blockers.add(b); });
        if (blockers.size !== 1) continue;
        const b = [...blockers][0];
        if (b.locked) continue;
        const bl = tt.plan.find((l) => l.id === b.line) || Object.assign({}, b, { id: b.line });
        unplace(b);
        let moved = null;
        for (const d2 of days) {
          for (const p2 of periods) {
            if ((d2 === d && p2 === p) || blocked(bl, d2, p2) || busy(bl, d2, p2)) continue;
            moved = [d2, p2]; break;
          }
          if (moved) break;
        }
        if (moved) {
          const np = place(bl, moved[0], moved[1]); np.id = b.id;
          place(line, d, p); fixed = true; break;
        }
        out.push(b); mark(b, true); bump(b, 1);
      }
      if (!fixed) unscheduled.push(line);
    });
    return { placements: out, unscheduled, spreadBreaks };
  }

  /* ================= Cover / substitutes ================= */
  const W = [0, 1, 2, 3]; // off, low, medium, high

  VS.coverKey = (date, placementId, absent) => date + '|' + placementId + '|' + absent;
  VS.coverFor = function (date, pl, absent) {
    return VS.state.covers.find((c) => c.date === date && c.absent === absent && (c.placement === pl.id || (!c.placement && c.period === pl.period && c.subject === pl.subject && c.classes.some((k) => pl.classes.includes(k)))));
  };

  /** Lessons on a date whose teacher is out. */
  VS.needsCover = function (date) {
    const items = [];
    VS.lessonsOn(date).forEach((pl) => {
      pl.teachers.forEach((t) => {
        if (VS.isAbsent(t, date, pl.period)) items.push({ date, pl, absent: t, cover: VS.coverFor(date, pl, t) });
      });
    });
    items.sort((a, b) => a.pl.period - b.pl.period);
    return items;
  };

  function override(t) { return VS.state.substitute.teacherOverrides[t] || {}; }
  VS.subOverride = override;

  function teachingAt(t, date, period) {
    return VS.lessonsOn(date).some((p) => p.period === period && p.teachers.includes(t) && !VS.isAbsent(t, date, period));
  }
  function coversOn(t, date) { return VS.state.covers.filter((c) => c.substitute === t && c.date === date); }
  function periodsOn(t, date) { return VS.lessonsOn(date).filter((p) => p.teachers.includes(t) && !VS.isAbsent(t, date, p.period)).map((p) => p.period); }

  /** Ranked substitutes for one lesson, best first, with flags. */
  VS.candidates = function (item) {
    const { date, pl } = item;
    const tt = VS.published(date);
    const S = VS.state.substitute;
    const lim = S.limits;
    const bandOf = (c) => VS.klass(c).band;
    const bands = new Set(pl.classes.map(bandOf));
    const ws = VS.weekStart(date);
    const week = VS.range(ws, VS.addDays(ws, 6));
    const slot = VS.periodSlots(tt).find((s) => s.n === pl.period);
    const out = [];
    VS.state.staff.forEach((s) => {
      if (!s.active || pl.teachers.includes(s.id)) return;
      const o = override(s.id);
      const canSub = o.canSubstitute != null ? o.canSubstitute : s.canSubstitute;
      if (!canSub) return;
      if (VS.isAbsent(s.id, date, pl.period)) return;
      if (teachingAt(s.id, date, pl.period)) return;
      if (VS.state.covers.some((c) => c.substitute === s.id && c.date === date && c.period === pl.period && c !== item.cover)) return;
      if (o.from && slot && (VS.mins(slot.start) < VS.mins(o.from) || VS.mins(slot.end) > VS.mins(o.to || '23:59'))) return;

      // level of match
      const mine = tt.placements.filter((p) => p.teachers.includes(s.id));
      const sameSubj = mine.filter((p) => p.subject === pl.subject);
      const cross = S.crossLevel.includes(s.id);
      const inBand = (p) => cross || p.classes.some((c) => bands.has(bandOf(c)));
      let level = 6;
      if (sameSubj.some((p) => p.classes.some((c) => pl.classes.includes(c)))) level = 1;
      else if (sameSubj.some(inBand)) level = 2;
      else if (mine.some((p) => p.classes.some((c) => pl.classes.includes(c)))) level = 3;
      else if (mine.some(inBand)) level = 4;
      else if (sameSubj.length) level = 5;

      const dayPeriods = periodsOn(s.id, date);
      const dayCovers = coversOn(s.id, date).filter((c) => c !== item.cover);
      const weekCovers = VS.state.covers.filter((c) => c.substitute === s.id && week.includes(c.date) && c !== item.cover);
      const weekPeriods = week.reduce((n, d) => n + periodsOn(s.id, d).length, 0);
      const dailyLoad = dayPeriods.length + dayCovers.length;
      // consecutive run if they take this lesson
      const taken = new Set(dayPeriods.concat(dayCovers.map((c) => c.period), [pl.period]));
      let run = 1, p = pl.period - 1; while (taken.has(p)) { run++; p--; } p = pl.period + 1; while (taken.has(p)) { run++; p++; }

      const flags = [];
      const check = (name, value, rule, ov, label) => {
        const limit = ov != null ? ov : rule.limit;
        if (rule.mode === 'off' || limit == null || limit === '') return;
        if (value > +limit) flags.push({ mode: rule.mode, text: label + ' ' + value + '/' + limit });
      };
      check('maxPerDay', dailyLoad + 1, lim.maxPerDay, o.maxPerDay, 'Periods today');
      check('coverPerDay', dayCovers.length + 1, lim.coverPerDay, o.coverPerDay, 'Cover today');
      check('coverPerWeek', weekCovers.length + 1, lim.coverPerWeek, o.coverPerWeek, 'Cover this week');
      check('maxConsecutive', run, lim.maxConsecutive, o.maxConsecutive, 'In a row');

      const tb = S.tiebreak;
      const balance = W[tb.dailyWorkload] * dailyLoad / 9 + W[tb.weeklyWorkload] * weekPeriods / 54 + W[tb.dailyCover] * dayCovers.length / 3 + W[tb.weeklyCover] * weekCovers.length / 10;
      out.push({
        id: s.id, name: s.name, level, flags, balance,
        restricted: flags.some((f) => f.mode === 'restrict'),
        autoOff: o.autoAssign === false,
        dailyLoad, dayCovers: dayCovers.length, weekCovers: weekCovers.length,
      });
    });
    out.sort((a, b) => (a.flags.length ? 1 : 0) - (b.flags.length ? 1 : 0) || a.level - b.level || a.balance - b.balance || a.name.localeCompare(b.name));
    return out;
  };

  VS.levelText = ['', 'Teaches this subject to this class', 'Teaches this subject to a same-level class', 'Teaches this class', 'Teaches a same-level class', 'Teaches this subject at another level', 'Available to supervise'];

  VS.assignCover = function (item, subId, mode) {
    const existing = item.cover;
    if (existing) VS.state.covers.splice(VS.state.covers.indexOf(existing), 1);
    if (!subId) { item.cover = null; return null; }
    const lvl = (VS.candidates(item).find((c) => c.id === subId) || {}).level || 6;
    const rec = {
      id: VS.uid('C'), date: item.date, placement: item.pl.id, absent: item.absent, substitute: subId, period: item.pl.period,
      subject: item.pl.subject, classes: item.pl.classes.slice(), mode: mode || 'manual', by: VS.state.currentUser, kind: lvl === 6 ? 'supervision' : 'teaching',
    };
    VS.state.covers.push(rec);
    item.cover = rec;
    VS.notify('subAssignedPush', [subId], 'You are covering ' + VS.subject(rec.subject).name + ' for ' + VS.names(rec.classes, VS.klass) + ' in Period ' + rec.period + ' on ' + VS.fmtDate(rec.date), '#/absence/my-cover');
    return rec;
  };

  /** Fills every lesson that still needs cover on a date. Returns how many were arranged. */
  VS.autoAssign = function (date) {
    let n = 0;
    VS.needsCover(date).forEach((item) => {
      if (item.cover) return;
      const pick = VS.candidates(item).find((c) => !c.restricted && !c.autoOff);
      if (pick) { VS.assignCover(item, pick.id, 'auto'); n++; }
    });
    return n;
  };

  VS.ease = function (item) {
    const c = VS.candidates(item);
    const good = c.filter((x) => !x.flags.length);
    if (!c.length) return { label: 'Nobody free', cls: 'bad', free: 0, best: null };
    return { label: good.length >= 3 ? 'Easy to arrange' : good.length ? 'Tight' : 'Only over the limits', cls: good.length >= 3 ? 'ok' : 'warn', free: c.length, best: c[0] };
  };
})();
