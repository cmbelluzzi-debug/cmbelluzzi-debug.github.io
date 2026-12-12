/* AngolOn global search. Public learning resources only (data/search-index.js, built by tools/build_search_index.py).
   English and Hungarian keywords, accent-insensitive, synonyms, small typo tolerance. No network, no AI service, no student data.
   API: Angolon.search.open(q) · Angolon.search.find(q, n) (sync once the index is loaded) · Angolon.search.load() -> Promise */
(function(){
  const A = window.Angolon = window.Angolon || {};
  if (A.search) return;
  const ROOT = A.root || document.documentElement.dataset.root || './';
  const L = () => (A.lang ? A.lang() : 'en');
  const tr = (en, hu) => L() === 'hu' ? hu : en;

  const CATS = {
    pron: ['Pronunciation', 'Kiejtés', 5], vocab: ['Vocabulary', 'Szókincs', 5], grammar: ['Grammar', 'Nyelvtan', 5], game: ['Game', 'Játék', 4],
    assess: ['Assessment', 'Felmérés', 4], tool: ['Tool', 'Eszköz', 3], lesson: ['Lesson', 'Lecke', 4], class: ['Classroom', 'Tanterem', 3],
    mistake: ['Mistakes', 'Hibatár', 4], page: ['Page', 'Oldal', 2]
  };
  /* Synonym groups (accent-free). Any word in a group also finds the others. */
  const SYN = [
    'alphabet abece abc letters letter betu betuk betuzes spelling spell',
    'pronunciation kiejtes ejtes sound sounds hang hangok phonics fonika say',
    'grammar nyelvtan tense igeido',
    'vocabulary szokincs words word szavak szo flashcards szokartya',
    'game games jatek jatekok play jatszani fun',
    'test tests teszt teszteld felmeres szintfelmero level szint exam vizsga assessment placement',
    'numbers number szamok szam counting',
    'colors colours color colour szin szinek',
    'time clock ora ido date datum',
    'parents parent szulo szulok family csalad',
    'kids children child gyerek gyerekek',
    'print printing 3d nyomtat nyomtatas maker muhely make',
    'help segitseg mini guide kalauz assistant asszisztens',
    'speaking speak beszed beszelgetes talk conversation',
    'listening listen hallas hallgat',
    'reading read olvasas olvas',
    'writing write iras ir',
    'classroom tanterem teacher tanar lesson lecke',
    'install telepites app',
    'mistakes mistake errors error hibak hiba fix javit correct',
    'price prices ar arak cost services szolgaltatas',
    'story stories tortenet mese',
    'v w'
  ].map(g => g.split(' '));
  const SYNMAP = {};
  SYN.forEach(g => g.forEach(w => { (SYNMAP[w] = SYNMAP[w] || new Set()); g.forEach(x => { if (x !== w) SYNMAP[w].add(x); }); }));
  /* The v/w pair is a pronunciation topic, not a synonym; keep it out of expansion. */
  delete SYNMAP.v; delete SYNMAP.w;

  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ő/g, 'o').replace(/ű/g, 'u').replace(/[^a-z0-9+]+/g, ' ').trim();
  const toks = s => norm(s).split(' ').filter(Boolean);

  /* Typo tolerance: Damerau-Levenshtein (a swapped pair counts as one edit). Allowed edits: 1 for words of 4+ letters, 2 for words of 8+ letters. */
  function ed(a, b, max){
    if (a === b) return 0; const la = a.length, lb = b.length; if (Math.abs(la - lb) > max) return max + 1;
    let p2 = null, p1 = Array.from({length: lb + 1}, (_, j) => j);
    for (let i = 1; i <= la; i++) {
      const cur = [i]; let rowMin = i;
      for (let j = 1; j <= lb; j++) {
        let v = Math.min(p1[j] + 1, cur[j - 1] + 1, p1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
        cur[j] = v; if (v < rowMin) rowMin = v;
      }
      if (rowMin > max) return max + 1; p2 = p1; p1 = cur;
    }
    return p1[lb];
  }
  const near = (t, w) => { const n = t.length >= 8 ? 2 : t.length >= 4 ? 1 : 0; return n > 0 && (t[0] === w[0] || t.length >= 6) && ed(t, w, n) <= n; };
  /* External destinations are written as "ext:key" (site.config.js external.*), as in Mini's links. */
  const extUrl = u => { const k = String(u).slice(4).split('.'); let v = (window.ANGOLON_CONFIG || {}).external || {}; k.forEach(x => v = v && v[x]); return typeof v === 'string' ? v : null; };

  let DATA = null, PREP = null, loading = null;
  function prep(){
    PREP = DATA.filter(e => !String(e[3]).startsWith('ext:') || extUrl(e[3])).map(e => { const ne = norm(e[1]), nh = norm(e[2]); return {e, te: toks(e[1]), th: toks(e[2]), tk: toks(e[4]), ne, nh, se: ne.replace(/ /g, ''), sh: nh.replace(/ /g, '')}; });
  }
  function load(){
    if (DATA) return Promise.resolve();
    if (window.ANGOLON_SEARCH) { DATA = window.ANGOLON_SEARCH; prep(); return Promise.resolve(); }
    if (loading) return loading;
    loading = new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = ROOT + 'data/search-index.js'; s.async = true;
      s.onload = () => { DATA = window.ANGOLON_SEARCH || []; prep(); res(); };
      s.onerror = () => { loading = null; rej(new Error('search index')); };
      document.head.append(s);
    });
    return loading;
  }

  function tokenScore(t, p, lang){
    // best score of one query word against one prepared entry; 0 = no match
    let best = 0;
    const own = lang === 'hu' ? p.th : p.te, other = lang === 'hu' ? p.te : p.th;
    for (const w of own) { if (w === t) best = Math.max(best, 12); else if (t.length > 1 && w.startsWith(t)) best = Math.max(best, 9); else if (t.length > 3 && w.includes(t)) best = Math.max(best, 5); }
    for (const w of other) { if (w === t) best = Math.max(best, 10); else if (t.length > 1 && w.startsWith(t)) best = Math.max(best, 7); else if (t.length > 3 && w.includes(t)) best = Math.max(best, 4); }
    for (const w of p.tk) { if (w === t) best = Math.max(best, 7); else if (t.length > 1 && w.startsWith(t)) best = Math.max(best, 5); else if (t.length > 3 && w.includes(t)) best = Math.max(best, 2); }
    if (!best && t.length >= 4) { for (const w of [...own, ...other, ...p.tk]) if (w.length >= 3 && near(t, w)) { best = 3; break; } }
    return best;
  }

  /* Whole-query score against the title with the spaces removed, so "soundlab", "sound lab" and "SoundLab" all reach Sound Lab. */
  function wholeScore(qj, p){
    if (qj.length < 4) return 0; let best = 0;
    for (const w of [p.se, p.sh]) {
      if (!w) continue;
      if (w === qj) best = Math.max(best, 40); else if (w.startsWith(qj)) best = Math.max(best, 26); else if (w.includes(qj)) best = Math.max(best, 16);
      else if (qj.length >= 6 && ed(qj, w, qj.length >= 8 ? 2 : 1) <= (qj.length >= 8 ? 2 : 1)) best = Math.max(best, 22);
      else if (qj.length >= 6 && w.length > qj.length && ed(qj, w.slice(0, qj.length), 1) <= 1) best = Math.max(best, 14);
    }
    return best;
  }
  function find(q, n){
    if (!PREP) return [];
    const qt = toks(q); if (!qt.length) return [];
    const lang = L(), out = [], qj = qt.join('');
    for (const p of PREP) {
      let total = 0, ok = true;
      for (const t of qt) {
        let s = tokenScore(t, p, lang);
        if (SYNMAP[t]) for (const x of SYNMAP[t]) s = Math.max(s, Math.floor(tokenScore(x, p, lang) * 0.8));
        if (!s) { ok = false; break; } total += s;
      }
      const whole = wholeScore(qj, p);
      if (!ok && !whole) continue;
      if (!ok) total = 0;
      const nq = qt.join(' ');
      if (p.ne === nq || p.nh === nq) total += 30; else if (p.ne.startsWith(nq) || p.nh.startsWith(nq)) total += 8; else if (p.ne.includes(nq) || p.nh.includes(nq)) total += 5;
      total = Math.max(total, whole + 8);
      total += (CATS[p.e[0]] || [0, 0, 0])[2] * 0.6 + (p.e[5] || 0);   /* optional 6th field: boost for hub pages */
      out.push({s: total, p});
    }
    out.sort((a, b) => b.s - a.s || (a.p.e[1].length - b.p.e[1].length));
    const seen = new Set(), res = [];
    for (const x of out) { const u = x.p.e[3]; if (seen.has(u)) continue; seen.add(u); res.push({cat: x.p.e[0], en: x.p.e[1], hu: x.p.e[2], url: u, score: x.s}); if (res.length >= (n || 12)) break; }
    return res;
  }

  /* ---------------------------------------------------------------- UI */
  let ov, input, list, status, lastFocus, sel = -1, shown = [];
  const SUG = [['alphabet', 'ábécé'], ['V or W', 'V vagy W'], ['numbers', 'számok'], ['test my English', 'szintfelmérő'], ['games', 'játékok'], ['grammar', 'nyelvtan'], ['classroom', 'tanterem'], ['3D printing', '3D nyomtatás']];
  function css(){
    if (document.getElementById('ag-search-css')) return;
    const l = document.createElement('link'); l.id = 'ag-search-css'; l.rel = 'stylesheet'; l.href = ROOT + 'shared/css/search.css'; document.head.append(l);
  }
  function href(u){ if (String(u).startsWith('ext:')) return extUrl(u) || '#'; return A.href ? A.href(u) : ROOT + u; }
  function title(r){ return L() === 'hu' ? (r.hu || r.en) : r.en; }
  function build(){
    css();
    ov = document.createElement('div'); ov.className = 'ag-sr'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<div class="ag-sr-box"><form class="ag-sr-form" role="search" autocomplete="off"><input class="ag-sr-in" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" class="ag-sr-x"></button></form><div class="ag-sr-sug"></div><p class="ag-sr-st" role="status" aria-live="polite"></p><ul class="ag-sr-list" role="listbox"></ul></div>';
    document.body.append(ov);
    input = ov.querySelector('.ag-sr-in'); list = ov.querySelector('.ag-sr-list'); status = ov.querySelector('.ag-sr-st');
    ov.addEventListener('mousedown', e => { if (e.target === ov) close(); });
    ov.querySelector('.ag-sr-x').addEventListener('click', close);
    ov.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const t = shown[sel < 0 ? 0 : sel]; if (t) go(t); });
    input.addEventListener('input', () => run(input.value));
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); mark(Math.min(shown.length - 1, sel + 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); mark(Math.max(0, sel - 1)); }
    });
    ov.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); close(); } if (e.key === 'Tab') trap(e); });
    labels();
  }
  function trap(e){
    const f = [...ov.querySelectorAll('input,button,a[href]')].filter(x => !x.closest('[hidden]') && x.offsetParent !== null); if (!f.length) return;
    const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }
  function labels(){
    if (ov) {
      ov.setAttribute('aria-label', tr('Search AngolOn', 'Keresés az AngolOnon'));
      input.placeholder = tr('Search: alphabet, games, grammar…', 'Keress: ábécé, játékok, nyelvtan…');
      input.setAttribute('aria-label', tr('Search AngolOn', 'Keresés az AngolOnon'));
      const x = ov.querySelector('.ag-sr-x'); x.textContent = tr('Close', 'Bezár'); x.setAttribute('aria-label', tr('Close search', 'Keresés bezárása'));
      const sg = ov.querySelector('.ag-sr-sug'); sg.innerHTML = '';
      SUG.forEach(s => { const b = document.createElement('button'); b.type = 'button'; b.textContent = tr(s[0], s[1]); b.addEventListener('click', () => { input.value = b.textContent; run(input.value); input.focus({preventScroll: true}); }); sg.append(b); });
    }
    document.querySelectorAll('[data-agsearch]').forEach(b => { b.setAttribute('aria-label', tr('Search', 'Keresés')); b.title = tr('Search (press /)', 'Keresés (nyomd meg: /)'); });
  }
  function mark(i){
    sel = i; [...list.children].forEach((li, k) => { const on = k === i; li.firstChild.classList.toggle('on', on); li.firstChild.setAttribute('aria-selected', String(on)); if (on) { const t = li.offsetTop - list.offsetTop; if (t < list.scrollTop) list.scrollTop = t; else if (t + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = t + li.offsetHeight - list.clientHeight; } });
  }
  function go(r){ close(true); if (String(r.url).startsWith('ext:')) { const u = extUrl(r.url); if (u) window.open(u, '_blank', 'noopener'); return; } location.href = href(r.url); }
  function run(q){
    list.innerHTML = ''; shown = []; sel = -1;
    const sg = ov.querySelector('.ag-sr-sug');
    if (!q.trim()) { sg.hidden = false; status.textContent = tr('Type a topic in English or Hungarian.', 'Írj be egy témát angolul vagy magyarul.'); return; }
    sg.hidden = true;
    if (!PREP) { status.textContent = tr('Loading…', 'Betöltés…'); return; }
    shown = find(q, 12);
    if (!shown.length) { status.textContent = tr('Nothing found. Try another word, or ask Mini.', 'Nincs találat. Próbálj másik szót, vagy kérdezd Minit.'); return; }
    status.textContent = shown.length + tr(' results', ' találat');
    shown.forEach((r, i) => {
      const li = document.createElement('li'); const a = document.createElement('a'); a.href = href(r.url); if (String(r.url).startsWith('ext:')) { a.target = '_blank'; a.rel = 'noopener'; } a.setAttribute('role', 'option'); a.setAttribute('aria-selected', 'false');
      const c = CATS[r.cat] || CATS.page, other = L() === 'hu' ? r.en : r.hu;
      a.innerHTML = '<span class="ag-sr-t"></span><span class="ag-sr-c"></span>' + (other && other !== title(r) ? '<span class="ag-sr-o"></span>' : '');
      a.querySelector('.ag-sr-t').textContent = title(r); a.querySelector('.ag-sr-c').textContent = tr(c[0], c[1]);
      const o = a.querySelector('.ag-sr-o'); if (o) o.textContent = other;
      a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(r); });
      a.addEventListener('mousemove', () => { if (sel !== i) mark(i); });
      li.append(a); list.append(li);
    });
    mark(0);
  }
  function open(q){
    if (!ov) build();
    lastFocus = document.activeElement; ov.hidden = false; document.body.classList.add('ag-sr-open'); labels();
    input.value = q || ''; run(input.value); input.focus({preventScroll: true});
    load().then(() => { if (!ov.hidden) run(input.value); }).catch(() => { status.textContent = tr('Search is unavailable offline right now.', 'A keresés most nem érhető el.'); });
  }
  function close(keep){
    if (!ov || ov.hidden) return; ov.hidden = true; document.body.classList.remove('ag-sr-open');
    if (keep !== true && lastFocus && lastFocus.focus) lastFocus.focus({preventScroll: true});
  }
  A.search = {open, close, find, load, ready: () => !!PREP, categories: CATS};

  document.addEventListener('click', e => { const b = e.target.closest('[data-agsearch]'); if (b) { e.preventDefault(); open(); } });
  document.addEventListener('keydown', e => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target; if (t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName))) return;
    if (ov && !ov.hidden) return; e.preventDefault(); open();
  });
  window.addEventListener('angolon:lang', () => { labels(); if (ov && !ov.hidden) run(input.value); });
  labels();
  if ('requestIdleCallback' in window) requestIdleCallback(() => load().catch(() => {}), {timeout: 4000}); else setTimeout(() => load().catch(() => {}), 2500);
})();
