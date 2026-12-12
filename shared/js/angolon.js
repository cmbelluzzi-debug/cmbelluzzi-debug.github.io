/* ANGOLON core: shared header, footer, EN/HU switching, return-to-portal, external links, audio.
   Every page sets <html data-root="../" data-page="words"> (data-root = relative path to the site root).
   Strings come from i18n/i18n.bundle.js (generated from i18n/en.json + i18n/hu.json). No network calls. */
(function(){
  const html = document.documentElement;
  const ROOT = html.dataset.root || './';
  const PAGE = html.dataset.page || 'home';
  const CFG = window.ANGOLON_CONFIG || {external:{}};
  const I18N = window.ANGOLON_I18N || {en:{},hu:{}};
  const LKEY = 'angolon.lang';
  const A = window.Angolon = window.Angolon || {};
  A.root = ROOT; A.page = PAGE; A.config = CFG;

  function getLang(){
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'en' || q === 'hu') return q;
    try { const s = localStorage.getItem(LKEY); if (s === 'en' || s === 'hu') return s; } catch(e){}
    return CFG.defaultLanguage || 'hu';
  }
  let lang = getLang();
  A.lang = () => lang;
  A.t = (key, vars) => {
    let s = (I18N[lang] && I18N[lang][key]) ?? (I18N.en && I18N.en[key]) ?? key;
    if (vars) for (const k in vars) s = s.split('{'+k+'}').join(vars[k]);
    return s;
  };
  A.setLang = (l) => {
    lang = l; try { localStorage.setItem(LKEY, l); localStorage.setItem('ap.lang', l); } catch(e){}
    apply(); window.dispatchEvent(new CustomEvent('angolon:lang', {detail:{lang:l}}));
  };
  function apply(root){
    root = root || document;
    html.lang = lang;
    root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = A.t(el.dataset.i18n); });
    root.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = A.t(el.dataset.i18nHtml); });
    root.querySelectorAll('[data-i18n-attr]').forEach(el => {
      el.dataset.i18nAttr.split(';').forEach(pair => { const [attr,key] = pair.split(':'); if (attr && key) el.setAttribute(attr.trim(), A.t(key.trim())); });
    });
    if (typeof applyMode === 'function' && document.body) applyMode();
    root.querySelectorAll('[data-lang-only]').forEach(el => { el.hidden = el.dataset.langOnly !== lang; });
    document.querySelectorAll('[data-setlang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setlang === lang)));
    const tk = html.dataset.titleKey; if (tk) document.title = A.t(tk) + ' · Angolon';
  }
  A.apply = apply;

  /* Navigation: the four main choices (Test my English, Learn and practise, Play and explore, My Progress), then Parents and Services. Everything else lives under More.
     The same menu is used on every page. Items marked 'chrisler' show only in Chrisler mode (a view, not a login). */
  const NAV = [
    ['home','','nav2.home'], ['learn','learn/','nav2.learn'], ['play','play/','nav2.games'], ['words','words/','nav2.words'], ['test','test/','nav2.tests'], ['plus','plus/','nav2.plus']
  ];
  /* Extra direct links that appear only when the header is wide enough (they are always in the drawer). */
  const NAVX = [['classroom','classroom/','nav.classroom','ag-nx0'], ['parents','parents/','nav.parents','ag-nx1'], ['services','services/','nav.services','ag-nx1'], ['methodology','methodology/','nav.methodology','ag-nx1'], ['about','about/','nav.about','ag-nx2']];
  /* The hamburger drawer lists every destination on the site, in groups. Items marked 'chrisler' are not hidden in the drawer, they simply say who they are for. */
  const DRAWER = [
    ['dr.g.class', [['classroom/','dr.class.hub'], ['classroom/#/picture','cls.n.pic'], ['classroom/#/words','cls.n.words'], ['classroom/#/numbers','cls.n.num'], ['classroom/#/vw','cls.n.vw'], ['classroom/#/usedto','cls.n.used'], ['classroom/#/talk','cls.n.talk']]],
        ['dr.g.learn', [['learn/#lessons-h','nav.lessons'], ['words/','nav.words'], ['learn/textbook/index.html#/fixit','pl.learn.fix'], ['learn/textbook/index.html#/sound','pl.learn.sound'], ['learn/textbook/index.html#/lab','pl.learn.lab'], ['plus/','nav.plus'], ['levels/','nav.levels'], ['start/','pl.learn.plan'], ['learn/textbook/index.html#/hub','nav.hub']]],
    ['dr.g.tests', [['test/','dr.test.main'], ['test/assessment/','dr.test.center'], ['test/assessment/teacher/','pl.test.chr'], ['test/assessment/early/','pl.test.early'], ['exam/','pl.test.exam'], ['progress/','pillar.progress']]],
    ['dr.g.play', [['play/','pillar.play'], ['worlds/','dr.worlds'], ['ext:lightOfNovara','pl.play.light'], ['ext:titanAwakensLatest','pl.play.titan'], ['ext:adventurePortal','nav.adventure'], ['novara-prime/','play.book.t'], ['lab/','dr.lab'], ['create/','dr.studio'], ['make/','nav.make'], ['media/','nav.media']]],
    ['dr.g.people', [['parents/','nav.parents'], ['prime-kids/','nav.primekids'], ['flowpoint/','nav.flowpoint'], ['camps/','nav.camps'], ['kids/','dr.kids'], ['adults/','dr.adults'], ['services/','nav.services']]],
    ['dr.g.about', [['about/','nav.about'], ['methodology/','nav.methodology'], ['contact/','nav.contact'], ['titan/','nav.titan'], ['install/','more.install']]]
  ];
  /* Pages that belong to a main choice keep that choice highlighted. */
  const GROUP = {worlds:'play', lab:'play', create:'play', make:'play', levels:'test', exam:'test', start:'test', results:'test', assessment:'test', progress:'learn'};
  const CURRENT = GROUP[PAGE] || PAGE;
  A.href = (p) => {
    const hash = p.includes('#') ? p.slice(p.indexOf('#')) : ''; const path = hash ? p.slice(0, p.indexOf('#')) : p;
    return ROOT + path + (location.protocol === 'file:' && (path.endsWith('/') || path === '') ? 'index.html' : '') + hash;
  };
  const FB_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4V10.5H7.8v3h2.6V21h3.1z"/></svg>';
  A.fbIcon = FB_SVG;
  function link(id, p, k, cls){
    return `<a class="${cls||''}" href="${A.href(p)}" ${id===CURRENT||id===PAGE?'aria-current="page"':''} data-i18n="${k}"></a>`;
  }
  function dlink(p, k){
    if (p.startsWith('ext:')) { const u = (CFG.external||{})[p.slice(4)]; return u ? `<a href="${u}" target="_blank" rel="noopener"><span data-i18n="${k}"></span> <span aria-hidden="true">↗</span></a>` : ''; }
    return `<a href="${A.href(p)}"><span data-i18n="${k}"></span></a>`;
  }
  function header(){
    if (!document.getElementById('ag-nav2-css')) { const l = document.createElement('link'); l.id = 'ag-nav2-css'; l.rel = 'stylesheet'; l.href = ROOT + 'shared/css/nav2.css'; document.head.append(l); }
    const h = document.createElement('header'); h.className = 'ag-header';
    const fb = (CFG.external||{}).facebook;
    h.innerHTML = `<a class="skip" href="#main" data-i18n="ui.skip">Skip to content</a><div class="wrap">
      <a class="ag-brand" href="${A.href('')}" aria-label="AngolOn"><img src="${ROOT}shared/media/angolon-logo-v3-sm.webp" alt="AngolOn" width="204" height="68"></a>
      <nav class="ag-nav" id="ag-nav" aria-label="Main">${NAV.map(([id,p,k]) => link(id,p,k,'ag-nl')).join('')}${NAVX.map(([id,p,k,c]) => link(id,p,k,'ag-nl ag-nx ' + c)).join('')}</nav>
      <div class="ag-top-actions">
        <button type="button" class="ag-search" data-agsearch aria-label="Search"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>
        <div class="ag-lang" role="group" aria-label="Language / Nyelv">
          <button data-setlang="en" aria-pressed="false" title="English">EN</button>
          <button data-setlang="hu" aria-pressed="false" title="Magyar">HU</button>
        </div>
        <button class="ag-menu" aria-expanded="false" aria-controls="ag-drawer" data-i18n-attr="aria-label:ui.menu"><span></span><span></span><span></span></button>
      </div></div>
      <div class="ag-scrim" hidden></div>
      <aside class="ag-drawer" id="ag-drawer" aria-label="All of AngolOn" hidden>
        <div class="ag-dr-head"><b data-i18n="dr.title"></b><button type="button" class="ag-dr-x" aria-label="Close menu">✕</button></div>
        <div class="ag-dr-main">${NAV.map(([id,p,k]) => link(id,p,k,'ag-dr-pri')).join('')}</div>
        <div class="ag-dr-grid">${DRAWER.map(([gk, items]) => `<section><h3 data-i18n="${gk}"></h3>${items.map(([p,k]) => dlink(p,k)).join('')}</section>`).join('')}</div>
        <div class="ag-dr-foot"><a class="ag-dr-fb" href="${fb||'#'}" target="_blank" rel="noopener">${FB_SVG}<span>Facebook</span></a></div>
      </aside>`;
    document.body.prepend(h);
    reviewPill();
    if (!document.getElementById('ag-account-js')) { const aj = document.createElement('script'); aj.id = 'ag-account-js'; aj.src = ROOT + 'shared/js/account.js'; aj.defer = true; document.head.append(aj); }  /* website patch R01: clear sign-in entry */
    if (!document.getElementById('ag-search-js')) { const sj = document.createElement('script'); sj.id = 'ag-search-js'; sj.src = ROOT + 'shared/js/search.js'; sj.defer = true; document.head.append(sj); }
    const m = h.querySelector('.ag-menu'), dr = h.querySelector('.ag-drawer'), sc = h.querySelector('.ag-scrim');
    document.body.append(sc, dr);  /* outside the header: its backdrop filter would otherwise clip fixed children */
    const setOpen = o => { dr.hidden = !o; sc.hidden = !o; m.setAttribute('aria-expanded', String(o)); document.body.classList.toggle('nav-open', o); if (o) { const f = dr.querySelector('a'); f && f.focus({preventScroll:true}); } else m.focus({preventScroll:true}); };
    A.drawer = {open: () => setOpen(true), close: () => setOpen(false)};
    m.addEventListener('click', () => setOpen(dr.hidden));
    sc.addEventListener('click', () => setOpen(false)); dr.querySelector('.ag-dr-x').addEventListener('click', () => setOpen(false));
    dr.addEventListener('click', e => { if (e.target.closest('a') && e.target.closest('a').getAttribute('href') === '#') e.preventDefault(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !dr.hidden) setOpen(false); });
  }
  /* Educational Voice A clips stay in review: they play only while this preview is on (?audioreview=1, remembered; ?audioreview=0 or the pill turns it off). */
  function reviewPill(){
    let on = false; try { const q = location.search; if (/[?&]audioreview=1\b/.test(q)) localStorage.setItem('angolon.audio.review', '1'); if (/[?&]audioreview=0\b/.test(q)) localStorage.removeItem('angolon.audio.review'); on = localStorage.getItem('angolon.audio.review') === '1'; } catch(e){}
    const old = document.getElementById('ag-review-pill'); if (old) old.remove(); if (!on || !document.body) return;
    const d = document.createElement('div'); d.id = 'ag-review-pill'; d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:1200;display:flex;align-items:center;gap:8px;background:#0F4A52;color:#fff;font:700 13px/1.2 system-ui,sans-serif;padding:7px 8px 7px 12px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.3);max-width:calc(100vw - 90px)';
    const t = document.createElement('span'); t.textContent = lang === 'hu' ? 'Hangpróba: Voice A (felülvizsgálat)' : 'Voice A review preview';
    const b = document.createElement('button'); b.type = 'button'; b.textContent = lang === 'hu' ? 'Kikapcs.' : 'Turn off'; b.style.cssText = 'min-height:32px;border-radius:999px;border:0;background:#fff;color:#0F4A52;font:700 13px system-ui,sans-serif;padding:0 12px;cursor:pointer';
    b.addEventListener('click', () => { try { localStorage.removeItem('angolon.audio.review'); } catch(e){} d.remove(); });
    d.append(t, b); document.body.append(d);
  }
  window.addEventListener('angolon:lang', () => reviewPill());
  function back(){
    if (PAGE === 'home' || document.querySelector('[data-no-back]')) return;
    const main = document.getElementById('main'); if (!main) return;
    const slot = main.querySelector('[data-back-slot]');
    const a = document.createElement('a'); a.className = 'ag-back'; a.href = A.href(''); a.dataset.i18n = 'ui.backHome'; a.textContent = 'Home';
    if (slot) { slot.prepend(a); return; }
    const w = document.createElement('div'); w.className = 'wrap'; w.append(a); main.prepend(w);
  }
  function footer(){
    const f = document.createElement('footer'); f.className = 'ag-footer';
    const ext = CFG.external || {}; const c = CFG.contact || {};
    const L = (p,k) => `<a href="${A.href(p)}" data-i18n="${k}"></a>`;
    const X = (u,k,t) => u ? `<a href="${u}" target="_blank" rel="noopener" ${k?`data-i18n="${k}"`:''}>${t||''}</a>` : '';
    f.innerHTML = `<div class="wrap cols">
      <div class="f-brand"><img src="${ROOT}shared/media/angolon-logo-v3-sm.webp" alt="AngolOn" width="204" height="68"><p data-i18n="brand.tagline3"></p>
        <p>${c.email ? `<a href="mailto:${c.email}">${c.email}</a><br>` : ''}${c.phone ? `<a href="tel:${c.phone.replace(/\s/g,'')}">${c.phone}</a>` : ''}</p>
        <a class="f-fb" href="${ext.facebook||'#'}" target="_blank" rel="noopener">${FB_SVG}<span data-i18n="ui.fbAngolon"></span></a></div>
      <div><b class="h" data-i18n="foot.learn"></b>${L('test/','nav.test')}${L('levels/','nav.levels')}${L('learn/#lessons-h','nav.lessons')}${L('learn/textbook/index.html#/hub','nav.hub')}${L('progress/','nav.skills')}${L('words/','nav.words')}${L('methodology/','nav.methodology')}${L('titan/','nav.titan')}</div>
      <div><b class="h" data-i18n="nav.services"></b>${L('services/','foot.allServices')}${L('plus/','nav.plus')}${L('camps/','nav.camps')}${L('prime-kids/','nav.primekids')}${L('flowpoint/','nav.flowpoint')}${L('parents/','nav.parents')}</div>
      <div><b class="h" data-i18n="nav.more"></b>${L('about/','nav.about')}${L('media/','nav.media')}${L('create/','nav.create')}${L('worlds/','nav.worlds')}${L('contact/','nav.contact')}</div>
      </div>
      <div class="wrap f-ext">${X(ext.facebook,'ui.fbAngolon')}${X(ext.flowpointFacebook,'ui.fbFlowpoint')}${X(ext.flowpointSite,null,'flowpointclub.hu')}${X(ext.primeKidsSite,null,'primeschool.hu')}</div>
      <div class="wrap"><p class="f-priv"><small data-i18n="ui.privacy"></small></p><p class="f-build"><small><a href="${ROOT}version/" data-build-id>Build …</a></small></p></div>`;
    document.body.append(f);
    fetch(ROOT + 'version.json', {cache:'no-store'}).then(r => r.ok ? r.json() : null).then(v => { const e = f.querySelector('[data-build-id]'); if (e && v) e.textContent = 'Build ' + v.build; }).catch(() => {});
  }
  /* Large recovered games live in a separate ZIP part. If that part was not unpacked, say so instead of a 404. */
  function partProbe(){
    document.querySelectorAll('[data-needs-part]').forEach(el => {
      const img = new Image(); img.onerror = () => { el.classList.add('part-missing'); const n = document.createElement('p'); n.className = 'note'; n.dataset.i18n = 'ui.partMissing'; n.textContent = A.t('ui.partMissing'); (el.querySelector('.body') || el).append(n); };
      img.src = ROOT + el.dataset.needsPart;
    });
  }
  function externalLinks(){
    document.querySelectorAll('[data-ext]').forEach(a => {
      const k = a.dataset.ext; const url = k.includes('.') ? k.split('.').reduce((o,x) => (o||{})[x], CFG) : (CFG.external||{})[k];
      if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
      else { a.removeAttribute('href'); a.classList.add('is-disabled'); a.setAttribute('aria-disabled','true');
             a.title = A.t('ui.notConfigured'); }
    });
    // internal links written as data-href="learn/" get root-relative paths that also work from file://
    document.querySelectorAll('[data-href]').forEach(a => { a.href = A.href(a.dataset.href); });
  }

  /* ---------- audio (V5.4 standard): approved recorded/generated files only. NO browser text-to-speech. ----------
     Lookup order: explicit file -> AUDIO ASSET REGISTRY (shared/js/audio-registry.js, exact text) -> "Audio coming soon". */
  let current = null;
  (function loadRegistry(){ if (window.ANGOLON_AUDIO || document.querySelector('script[data-angolon-audio]')) return; const sc = document.createElement('script'); sc.src = ROOT + 'shared/js/audio-registry.js'; sc.dataset.angolonAudio = 1; document.head.appendChild(sc); })();
  A.fnv = (s) => { let h = 0x811c9dc5; for (const x of new TextEncoder().encode(s)) { h ^= x; h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
  A.findAudio = (text, l) => { if (!text) return null; const m = window.ANGOLON_AUDIO || {}; const k = String(text).trim(); const f = m[A.fnv((l || 'en') + '|' + k)] || m[A.fnv('en|' + k)]; return f ? ROOT + f : null; };
  A.stop = () => { if (current) { current.pause(); current = null; } };
  A.soon = (btn) => { const msg = lang === 'hu' ? 'Hang hamarosan' : 'Audio coming soon'; if (btn) { const o = btn.textContent; btn.textContent = '🔇'; btn.title = msg; setTimeout(() => { btn.textContent = o; }, 1600); } let t = document.getElementById('ao-soon'); if (!t) { t = document.createElement('div'); t.id = 'ao-soon'; t.setAttribute('role', 'status'); t.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);background:#1d2b4f;color:#fff;padding:8px 14px;border-radius:10px;font:600 14px system-ui;z-index:9999'; document.body.appendChild(t); } t.textContent = '🔇 ' + msg; t.hidden = false; clearTimeout(A._soonT); A._soonT = setTimeout(() => { t.hidden = true; }, 1800); return false; };
  /* kept for compatibility: "speak" now means "play the registered clip for this exact text" */
  A.speak = (text, l, btn) => { return false; /* Emma playback removed site-wide; recordings stay archived */
     const f = A.findAudio(text, l || 'en'); if (!f) return A.soon(btn); A.play(f, null, btn); return true; };
  A.play = (src, fallbackText, btn) => {
    if (!/angolon-jingle/.test(String(src||''))) return null; /* only the brand jingle plays outside the Sound Studio */
    A.stop();
    if (!src) { const f = A.findAudio(fallbackText, 'en'); if (!f) { A.soon(btn); return null; } src = f; }
    const a = new Audio(src); current = a;
    a.play().catch(() => { const f = A.findAudio(fallbackText, 'en'); if (f && f !== src) { const b = new Audio(f); current = b; b.play().catch(() => A.soon(btn)); } else A.soon(btn); });
    if (btn) { btn.textContent = '■'; a.onended = a.onpause = () => { btn.textContent = '▶'; }; }
    return a;
  };
  function audioButtons(){
    document.querySelectorAll('[data-audio],[data-say]').forEach(el => {
      if (el.dataset.bound) return; el.dataset.bound = 1;
      el.addEventListener('click', () => {
        const b = el.querySelector('button') || el;
        if (current && !current.paused) { A.stop(); b.textContent='▶'; return; }
        const src = el.dataset.audio ? ROOT + el.dataset.audio : null;
        const say = el.dataset.sayKey ? A.t(el.dataset.sayKey) : el.dataset.say;
        A.play(src, say, b);
      });
    });
  }
  A.bindAudio = audioButtons;

  A.copy = (text, btn) => {
    const done = () => { if (btn) { const o = btn.textContent; btn.textContent = A.t('ui.copied'); setTimeout(()=>btn.textContent=o, 1400); } };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, () => fallback());
    else fallback();
    function fallback(){ const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); try{document.execCommand('copy');}catch(e){} t.remove(); done(); }
  };
  A.download = (name, text, type) => {
    const b = new Blob([text], {type: type || 'text/plain;charset=utf-8'}); const u = URL.createObjectURL(b);
    const a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u), 2000);
  };
  /* Symmetry helper: complete the last row of a dynamic grid with useful filler cards (never a lone orphan card). */
  A.fillGrid = (grid, fillers) => {
    grid.querySelectorAll('.filler').forEach(f => f.remove());
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
    const n = grid.children.length; let need = (cols - n % cols) % cols; let i = 0;
    while (need-- > 0 && i < fillers.length) { const f = fillers[i++](); f.classList.add('filler'); grid.append(f); }
  };
  A.esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* ===== Platform layer (modes, feedback, install, update, last visit). Everything is stored on this device only. ===== */
  const MODE_KEY = 'angolon.mode';
  /* Independent mode is the default. A mode is a view, never a login: private material is protected separately. */
  A.mode = () => { try { return localStorage.getItem(MODE_KEY) === 'chrisler' ? 'chrisler' : 'independent'; } catch(e){ return 'independent'; } };
  function applyMode(){
    const m = A.mode(); document.body.classList.toggle('mode-chrisler', m === 'chrisler'); document.body.classList.toggle('mode-independent', m !== 'chrisler');
    const b = document.getElementById('ag-mode'); if (b) { b.querySelector('b').textContent = A.t(m === 'chrisler' ? 'mode.chrisler' : 'mode.independent'); }
    document.querySelectorAll('[data-modeopt]').forEach(o => o.setAttribute('aria-pressed', String(o.dataset.modeopt === m)));
  }
  A.setMode = m => { try { localStorage.setItem(MODE_KEY, m); } catch(e){} applyMode(); window.dispatchEvent(new CustomEvent('angolon:mode', {detail:{mode:m}})); };
  function modeUi(){
    const top = document.querySelector('.ag-dr-foot'); if (!top || document.getElementById('ag-mode')) return;
    const wrap = document.createElement('div'); wrap.className = 'ag-modewrap';
    wrap.innerHTML = `<button type="button" class="ag-modebtn" id="ag-mode" aria-haspopup="true" aria-expanded="false"><span class="ml" data-i18n="mode.label"></span><b></b><span aria-hidden="true">▾</span></button>
      <div class="ag-modepop" role="menu"><button type="button" data-modeopt="independent" role="menuitemradio"><strong data-i18n="mode.ind.t"></strong><small data-i18n="mode.ind.d"></small></button><button type="button" data-modeopt="chrisler" role="menuitemradio"><strong data-i18n="mode.chr.t"></strong><small data-i18n="mode.chr.d"></small></button></div>`;
    top.prepend(wrap); wrap.classList.add('in-drawer'); const b = wrap.querySelector('#ag-mode');
    b.addEventListener('click', e => { e.stopPropagation(); const o = wrap.classList.toggle('open'); b.setAttribute('aria-expanded', String(o)); });
    wrap.querySelectorAll('[data-modeopt]').forEach(o => o.addEventListener('click', () => { A.setMode(o.dataset.modeopt); wrap.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); }));
    document.addEventListener('click', e => { if (!wrap.contains(e.target)) { wrap.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); } });
    A.apply(wrap); applyMode();
  }

  /* Shared-screen view: larger text and controls for a TV or projector. A display preference only, stored on this device. */
  const PRES_KEY = 'angolon.present';
  A.present = () => { try { return localStorage.getItem(PRES_KEY) === '1'; } catch(e){ return false; } };
  function applyPresent(){ const on = A.present(); document.documentElement.classList.toggle('present-view', on); const b = document.getElementById('ag-present'); if (b) { b.setAttribute('aria-pressed', String(on)); b.querySelector('span').textContent = A.t(on ? 'present.on' : 'present.off'); } }
  A.setPresent = on => { try { localStorage.setItem(PRES_KEY, on ? '1' : '0'); } catch(e){} applyPresent(); };
  function presentUi(){
    const foot = document.querySelector('.ag-dr-foot'); if (!foot || document.getElementById('ag-present')) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'ag-present'; b.className = 'ag-present'; b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg><span></span>';
    b.onclick = () => A.setPresent(!A.present()); foot.append(b); applyPresent();
  }
  /* Last visit and active days: kept in this browser only; used for "Continue where you left off" and the habits panel. No identifiers, nothing is sent. */
  function trackVisit(){
    try {
      const rootPath = new URL(ROOT, location.href).pathname, rel = location.pathname.slice(rootPath.length) + location.search + location.hash;
      if (PAGE !== 'home' && !/^(install|progress)\//.test(rel) && !/^test\/assessment\/teacher/.test(rel) && !/\/\/|\.\./.test(rel)) localStorage.setItem('angolon.last', JSON.stringify({rel, title:(document.title || '').replace(/ · Angolon$/, ''), t:Date.now()}));
      const d = new Date().toISOString().slice(0, 10), days = JSON.parse(localStorage.getItem('angolon.days') || '[]'); if (days.indexOf(d) < 0) { days.push(d); localStorage.setItem('angolon.days', JSON.stringify(days.slice(-90))); }
    } catch(e){}
  }
  /* Feedback: optional, contextual, stored on this device. It is only retrievable by someone if the user chooses Email or Copy. */
  const FBK = 'angolon.feedback.v1';
  const fbList = () => { try { return JSON.parse(localStorage.getItem(FBK) || '[]'); } catch(e){ return []; } };
  A.feedback = {
    list: fbList,
    clear(){ try { localStorage.removeItem(FBK); } catch(e){} },
    open(kind){
      if (document.getElementById('ag-fb')) return; const c = CFG.contact || {}; let chosen = kind || 'easy-yes';
      const box = document.createElement('div'); box.id = 'ag-fb'; box.className = 'ag-fb-modal'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
      const opts = [['easy-yes', 'fb2.yes'], ['easy-no', 'fb2.no'], ['help', 'fb2.help'], ['bug', 'fb2.bug'], ['idea', 'fb2.idea']];
      box.innerHTML = `<div class="ag-fb-bd" data-close></div><div class="ag-fb-panel"><div class="ag-fb-h"><b data-i18n="fb2.t"></b><button type="button" class="ag-fb-x" data-close aria-label="Close">✕</button></div>
        <p class="ag-fb-q" data-i18n="fb2.q"></p><div class="ag-fb-opts">${opts.map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === chosen}" data-i18n="${t}"></button>`).join('')}</div>
        <textarea rows="3" maxlength="600" data-i18n-attr="placeholder:fb2.ph" id="ag-fb-text"></textarea><p class="ag-fb-note" data-i18n="fb2.local"></p>
        <div class="ag-fb-act"><button type="button" class="btn btn-teal btn-small" data-save data-i18n="fb2.save"></button><a class="btn btn-light btn-small" data-mail data-i18n="fb2.mail"></a><button type="button" class="btn btn-light btn-small" data-copy data-i18n="fb2.copy"></button></div><p class="ag-fb-ok" role="status" id="ag-fb-ok"></p>
        <div class="ag-fb-mine" data-mode-only="chrisler"><b data-i18n="fb2.mine"></b><div id="ag-fb-list"></div><button type="button" class="btn btn-light btn-small" data-clear data-i18n="fb2.clear"></button></div></div>`;
      document.body.append(box); A.apply(box); applyMode(); const ta = box.querySelector('#ag-fb-text'), ok = box.querySelector('#ag-fb-ok');
      const entry = () => ({t:new Date().toISOString(), page:location.pathname + location.hash, mode:A.mode(), lang:A.lang(), kind:chosen, text:ta.value.trim(), device:/Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'phone' : 'computer'});
      const txt = e => `Angolon feedback (${e.kind})\nPage: ${e.page}\nMode: ${e.mode}, language: ${e.lang}, device: ${e.device}\nTime: ${e.t}\n\n${e.text}`;
      const show = () => { const l = fbList(); box.querySelector('#ag-fb-list').innerHTML = l.length ? l.slice(-8).reverse().map(e => `<p><small>${A.esc(e.t.slice(0, 16).replace('T', ' '))} · ${A.esc(e.kind)} · ${A.esc(e.page)}</small><br>${A.esc(e.text || '')}</p>`).join('') : `<p>${A.esc(A.t('fb2.none'))}</p>`; };
      show(); const close = () => box.remove();
      box.addEventListener('click', e => { const t = e.target.closest('button,a'); if (!t) return; if (t.hasAttribute('data-close')) close(); else if (t.dataset.k) { chosen = t.dataset.k; box.querySelectorAll('.ag-fb-opts button').forEach(b => b.setAttribute('aria-pressed', String(b === t))); }
        else if (t.hasAttribute('data-save')) { const l = fbList(); l.push(entry()); try { localStorage.setItem(FBK, JSON.stringify(l.slice(-60))); } catch(_){} ok.textContent = A.t('fb2.saved'); show(); }
        else if (t.hasAttribute('data-copy')) { A.copy(txt(entry()), t); ok.textContent = A.t('fb2.copied'); }
        else if (t.hasAttribute('data-clear')) { A.feedback.clear(); show(); } });
      const mail = box.querySelector('[data-mail]'); mail.addEventListener('click', () => { if (c.email) mail.href = 'mailto:' + c.email + '?subject=' + encodeURIComponent('Angolon feedback') + '&body=' + encodeURIComponent(txt(entry())); });
      if (!c.email) { mail.removeAttribute('href'); mail.hidden = true; } document.addEventListener('keydown', function esc(e){ if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } });
      ta.focus();
    }
  };
  function feedbackUi(){
    const f = document.querySelector('footer.ag-footer'); if (!f || f.querySelector('[data-feedback]')) return;
    const w = document.createElement('div'); w.className = 'wrap f-platform'; w.innerHTML = `<button type="button" class="f-linkbtn" data-feedback data-i18n="fb2.open"></button> · <a href="${A.href('install/')}" data-i18n="more.install"></a> · <a href="${A.href('progress/')}" data-i18n="pillar.progress"></a>`;
    f.append(w); w.querySelector('[data-feedback]').addEventListener('click', () => A.feedback.open()); A.apply(w);
    if (location.hash === '#feedback') A.feedback.open();
  }
  /* Installable app (PWA): manifest, icons, service worker, install prompt and a gentle update notice. No student data is ever cached by the service worker (it caches site files only). */
  let deferredInstall = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; window.dispatchEvent(new CustomEvent('angolon:installable')); });
  A.install = { available:() => !!deferredInstall, prompt(){ if (!deferredInstall) return Promise.resolve(false); const d = deferredInstall; deferredInstall = null; d.prompt(); return d.userChoice.then(r => r.outcome === 'accepted'); } };
  function pwa(){
    const add = (tag, attrs) => { const e = document.createElement(tag); for (const k in attrs) e.setAttribute(k, attrs[k]); document.head.append(e); };
    if (!document.querySelector('link[rel=manifest]')) { add('link', {rel:'manifest', href:ROOT + 'manifest.webmanifest'}); add('link', {rel:'apple-touch-icon', href:ROOT + 'shared/icons/apple-touch-icon.png'}); add('meta', {name:'apple-mobile-web-app-capable', content:'yes'}); add('meta', {name:'mobile-web-app-capable', content:'yes'}); add('meta', {name:'apple-mobile-web-app-title', content:'Angolon'}); add('meta', {name:'apple-mobile-web-app-status-bar-style', content:'default'}); }
    if (!document.querySelector('link[href*="platform.css"]')) add('link', {rel:'stylesheet', href:ROOT + 'shared/css/platform.css'});
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register(ROOT + 'sw.js').then(reg => { reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) updateToast(); }); }); }).catch(() => {});
    }
  }
  function updateToast(){
    if (document.getElementById('ag-update')) return; const t = document.createElement('div'); t.id = 'ag-update'; t.setAttribute('role', 'status'); t.innerHTML = `<span>${A.esc(A.t('pwa.update'))}</span> <button type="button">${A.esc(A.t('pwa.reload'))}</button>`;
    t.querySelector('button').onclick = () => location.reload(); document.body.append(t);
  }

  function init(){
    /* data-bare on <html>: an isolated page (the private teacher assessment) shows no site header, footer or back link. Other pages are unchanged. */
    A.bare = document.documentElement.hasAttribute('data-bare'); if (!A.bare) { header(); back(); footer(); modeUi(); presentUi(); feedbackUi(); } externalLinks(); partProbe(); applyMode(); pwa(); trackVisit();
    document.addEventListener('click', e => { const b = e.target.closest('[data-setlang]'); if (b) A.setLang(b.dataset.setlang); });
    apply(); audioButtons();
    window.dispatchEvent(new CustomEvent('angolon:ready', {detail:{lang}}));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
