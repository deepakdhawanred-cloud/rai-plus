/* The Counsellor AI shell ↔ Rai Plus bridge.
   Loaded after Rai Plus's own scripts and before boot(): follows the shell's
   class picker, opens a chapter on request, and adds a "Games & Lab" link to
   the chapter menu when Quick Revise has the same chapter. */
(function(){
  const T = () => { try { return window.parent !== window && window.parent.TCA ? window.parent.TCA : null; } catch(e){ return null; } };
  const q = new URLSearchParams(location.search);
  if (q.get('embed') != null) document.body.classList.add('tca-embed');
  if (q.get('class')){ try { homeCls = String(q.get('class')); monCls = String(q.get('class')); } catch(e){} }
  window.rpSetClass = c => { try { homeCls = String(c); monCls = String(c); } catch(e){} if (!location.hash || location.hash === '#home') route(); else location.hash = 'home'; };
  window.rpOpenFor = (cls, subject, ch) => {
    const p = packFor(String(cls), subject, String(ch));
    if (p){ location.hash = 'ch-' + p.key + '-learn'; return true; }
    try { homeCls = String(cls); OPEN.add('h|' + subject); } catch(e){}
    if (location.hash === '#home' || !location.hash) route(); else location.hash = 'home';
    setTimeout(() => {
      const d = [...document.querySelectorAll('details.sub')].find(x => x.dataset.subj === subject); if (!d) return;
      d.open = true; const r = [...d.querySelectorAll('tbody tr')].find(r => r.firstElementChild && r.firstElementChild.textContent.trim() === String(ch));
      (r || d).scrollIntoView({block:'center'}); if (r) r.classList.add('tca-hit');
    }, 350);
    return false;
  };
  function link(){
    const t = T(), m = (location.hash || '').match(/^#ch-([a-z0-9]+)-/); let a = document.getElementById('tcaQR');
    const p = m && window.RP && RP.packs[m[1]], k = t && p && t.qrFor(p.cls, p.title, p.subject);
    if (!k){ if (a) a.hidden = true; return; }
    if (!a){ a = document.createElement('a'); a.id = 'tcaQR'; a.href = '#'; a.className = 'tca-qr'; a.textContent = '🎮 Games & Lab'; const nav = document.getElementById('chnav'); if (!nav) return; nav.appendChild(a); }
    a.hidden = false; a.onclick = e => { e.preventDefault(); t.go('qr', {lab:k}); };
  }
  window.addEventListener('hashchange', () => setTimeout(link, 40));
  const iv = setInterval(() => { if (document.querySelector('#portal .hrow2') || !document.getElementById('player').hidden){ link(); clearInterval(iv); } }, 300);
  setTimeout(() => clearInterval(iv), 30000);
})();
