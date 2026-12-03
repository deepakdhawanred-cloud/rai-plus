/* Small UI toolkit: modal, option lists, delegated actions. */
(function () {
  const VS = window.VS;
  const E = VS.esc;
  VS.actions = {};
  VS.changes = {};
  VS.views = {};

  VS.on = function (name, fn) { VS.actions[name] = fn; };
  VS.onChange = function (name, fn) { VS.changes[name] = fn; };

  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]');
    if (!a) return;
    const fn = VS.actions[a.dataset.act];
    if (fn) { e.preventDefault(); fn(a.dataset, a, e); }
  });
  document.addEventListener('change', (e) => {
    const a = e.target.closest('[data-change]');
    if (!a) return;
    const fn = VS.changes[a.dataset.change];
    if (fn) fn(a.dataset, a, e);
  });

  /** Opens a modal. buttons: [{label, cls, onClick(form) -> return false to keep open}] */
  VS.modal = function (title, body, buttons, wide) {
    const mask = document.createElement('div');
    mask.className = 'mask';
    mask.innerHTML = '<div class="modal ' + (wide ? 'wide' : '') + '"><header>' + E(title) + '<span class="sp"></span><a href="#" data-x>✕</a></header><form class="body" onsubmit="return false">' + body + '</form><footer></footer></div>';
    const close = () => mask.remove();
    mask.querySelector('[data-x]').onclick = (e) => { e.preventDefault(); close(); };
    mask.addEventListener('mousedown', (e) => { if (e.target === mask) close(); });
    const form = mask.querySelector('form');
    const foot = mask.querySelector('footer');
    (buttons || [{ label: 'Close' }]).forEach((b) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn ' + (b.cls || '');
      btn.textContent = b.label;
      btn.onclick = () => { const r = b.onClick ? b.onClick(form, mask) : true; if (r !== false) close(); };
      foot.appendChild(btn);
    });
    document.body.appendChild(mask);
    const first = form.querySelector('input,select,textarea');
    if (first) first.focus();
    return { mask, form, close };
  };
  VS.confirm = function (title, text, label, fn, cls) {
    VS.modal(title, '<p>' + text + '</p>', [{ label: 'Cancel' }, { label: label || 'Confirm', cls: cls || 'pri', onClick: fn }]);
  };
  VS.formData = function (form) {
    const o = {};
    form.querySelectorAll('[name]').forEach((el) => {
      if (el.type === 'checkbox') {
        if (el.dataset.multi) { o[el.name] = o[el.name] || []; if (el.checked) o[el.name].push(el.value); } else o[el.name] = el.checked;
      } else if (el.multiple) o[el.name] = [...el.selectedOptions].map((x) => x.value);
      else o[el.name] = el.value;
    });
    return o;
  };

  VS.opts = function (list, sel, empty) {
    return (empty != null ? '<option value="">' + E(empty) + '</option>' : '') + list.map((x) => '<option value="' + E(x.id) + '"' + ((Array.isArray(sel) ? sel.includes(x.id) : sel === x.id) ? ' selected' : '') + '>' + E(x.name) + '</option>').join('');
  };
  VS.checks = function (name, list, sel) {
    return '<div class="chips">' + list.map((x) => '<label class="chip"><input type="checkbox" data-multi="1" name="' + name + '" value="' + E(x.id) + '"' + ((sel || []).includes(x.id) ? ' checked' : '') + '> ' + E(x.name) + '</label>').join('') + '</div>';
  };
  VS.subjChip = function (id) { const s = VS.subject(id); return '<span class="pill" style="background:' + s.color + '22;color:' + s.color + '">' + E(s.name) + '</span>'; };

  /** Range selector used by reports: Today / This Week / This Month / Last Month / Last 3 Months / custom */
  VS.rangeBar = function (key, r) {
    const presets = [['today', 'Today'], ['week', 'This Week'], ['month', 'This Month'], ['lastmonth', 'Last Month'], ['3m', 'Last 3 Months']];
    return '<div class="row">' + presets.map(([k, l]) => '<button class="btn sm' + (r.preset === k ? ' pri' : '') + '" data-act="range" data-key="' + key + '" data-preset="' + k + '">' + l + '</button>').join('') +
      '<span class="muted small">From</span><input type="date" value="' + r.from + '" data-change="rangeFrom" data-key="' + key + '"><span class="muted small">To</span><input type="date" value="' + r.to + '" data-change="rangeTo" data-key="' + key + '"></div>';
  };
  VS.ranges = {};
  VS.getRange = function (key, preset) {
    if (!VS.ranges[key]) VS.ranges[key] = VS.presetRange(preset || 'month');
    return VS.ranges[key];
  };
  VS.presetRange = function (p) {
    const t = VS.today();
    const d = VS.parse(t);
    if (p === 'today') return { preset: p, from: t, to: t };
    if (p === 'week') return { preset: p, from: VS.weekStart(t), to: VS.addDays(VS.weekStart(t), 6) };
    if (p === 'month') return { preset: p, from: VS.iso(new Date(d.getFullYear(), d.getMonth(), 1)), to: t };
    if (p === 'lastmonth') return { preset: p, from: VS.iso(new Date(d.getFullYear(), d.getMonth() - 1, 1)), to: VS.iso(new Date(d.getFullYear(), d.getMonth(), 0)) };
    return { preset: p, from: VS.iso(new Date(d.getFullYear(), d.getMonth() - 3, d.getDate())), to: t };
  };
  VS.on('range', (d) => { VS.ranges[d.key] = VS.presetRange(d.preset); VS.render(); });
  VS.onChange('rangeFrom', (d, el) => { VS.getRange(d.key).from = el.value; VS.getRange(d.key).preset = ''; VS.render(); });
  VS.onChange('rangeTo', (d, el) => { VS.getRange(d.key).to = el.value; VS.getRange(d.key).preset = ''; VS.render(); });

  VS.top = function (title, sub, right) {
    return '<div class="top"><div><h1>' + E(title) + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div><div class="row">' + (right || '') + '</div></div>';
  };
  VS.tabs = function (items, cur) {
    return '<div class="tabs">' + items.map(([href, label, badge]) => '<a href="' + href + '" class="' + (cur === href ? 'on' : '') + '">' + E(label) + (badge ? ' <span class="pill warn">' + badge + '</span>' : '') + '</a>').join('') + '</div>';
  };
  VS.noAccess = function () { return '<div class="card empty-state">Your role does not have access to this page. Ask an owner to change your role in Settings → Roles & Permissions.</div>'; };
})();
