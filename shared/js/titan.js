/* Mini, the AngolOn guide. SCRIPTED guidance (no AI service, no API key, no cost):
   - answers come from shared/js/titan-kb.js (intents, EN+HU) and data/site-index.js (lessons, places)
   - speech output: pre-rendered natural voice clips for every fixed answer (shared/js/titan-audio.js, built by
     tools/build_titan_voice.py: EN Kokoro am_onyx, HU Piper hu_HU-imre). Any text WITHOUT an approved clip is shown as TEXT ONLY –
     browser speechSynthesis is never used (AngolOn audio standard V5.4, Chris t236u/t237u). Microphone: browser speech recognition (input only) where offered
   - optional: if ANGOLON_CONFIG.external.titanAiEndpoint is set later, a real backend can be wired in askBackend()
   Mini never claims to be a live AI. */
(function(){
  const A = window.Angolon; if (!A) return;
  const GUIDE_IMG = (A.config && A.config.guideImage) || 'shared/img/titan.webp';
  /* Image resilience (in-app browsers such as Messenger drop requests intermittently): small files, explicit size, one cache-busted retry, then a safe fallback. */
  function sturdy(img, fallback){
    if (!img) return img; let tries = 0; img.decoding = 'async';
    img.addEventListener('error', () => { tries++; const base = img.src.split('?')[0];
      if (tries === 1) setTimeout(() => { img.src = base + '?r=' + Date.now(); }, 600);
      else if (tries === 2 && fallback) img.src = A.root + fallback;
      else img.style.visibility = 'hidden'; });
    return img;
  }
  document.querySelectorAll('img[data-guide]').forEach(i => { sturdy(i, 'shared/img/cini-mini-guide.jpg'); i.src = A.root + GUIDE_IMG; });
  const KB = window.TITAN_KB || {intents:[]};
  const IDX = window.ANGOLON_INDEX || {lessons:[], places:[]};
  let panel, log, input, speakOn = true;

  const norm = s => (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  function score(q, words){ let s = 0; for (const w of words) if (q.includes(norm(w))) s += w.length > 4 ? 2 : 1; return s; }

  function answer(qRaw){
    const q = norm(qRaw), L = A.lang();
    let best = null, bs = 0;
    for (const it of KB.intents) { const s = score(q, it.keys); if (s > bs) { bs = s; best = it; } }
    // lesson search: words in question vs lesson keywords
    const hits = IDX.lessons.map(l => ({l, s: score(q, l.keywords)})).filter(x => x.s >= 2).sort((a,b)=>b.s-a.s).slice(0,3);
    /* Same public resource index as the global search (no AI service). Used when no scripted intent is a confident match. */
    const sr = (A.search && A.search.ready()) ? A.search.find(qRaw, 4) : [];
    const srLinks = () => sr.map(r => [(L === 'hu' ? (r.hu || r.en) : r.en), r.url]);
    if (sr.length && sr[0].score >= 14 && (!best || bs < 4)) return {text: A.t('titan.searchFound'), links: srLinks()};
    if (best && bs >= 2) {
      const out = {text: best[L] || best.en, links: (best.links||[]).slice(), prompt: best.prompt ? (best.prompt[L]||best.prompt.en) : null};
      if (best.withLessons && hits.length) hits.forEach(h => out.links.push([h.l.title, h.l.href]));
      return out;
    }
    if (sr.length) return {text: A.t('titan.searchFound'), links: srLinks()};
    if (hits.length) return {text: A.t('titan.found'), links: hits.map(h => [h.l.title, h.l.href])};
    return {text: A.t('titan.unknown'), links: [['t:pillar.test','test/'],['t:pillar.learn','learn/'],['t:pillar.play','play/'],['t:pillar.progress','progress/'],['t:fb2.open','#feedback'],['t:nav.contact','about/#contact']]};
  }

  function add(who, text, links, prompt){
    const m = document.createElement('div'); m.className = 'titan-msg ' + who; m.textContent = text;
    if (links && links.length) {
      const d = document.createElement('div'); d.className = 'links';
      links.forEach(([label, href]) => { const a = document.createElement('a');
        a.textContent = label.startsWith('t:') ? A.t(label.slice(2)) : label;
        if (href.startsWith('ext:')) { const k = href.slice(4).split('.'); let v = (window.ANGOLON_CONFIG||{}).external||{}; k.forEach(x => v = v && v[x]); if (!v) return; href = v; }
        if (/^#chrisler/.test(href)) { const cid = href.split(':')[1]; a.href = '#chrisler'; a.addEventListener('click', e => { e.preventDefault(); if (matchMedia('(max-width:640px)').matches && panel) toggle(false); if (window.Angolon.chrisler) window.Angolon.chrisler.open(cid); }); d.append(a); return; } if (href === '#mode:chrisler') { a.href = '#mode'; a.addEventListener('click', e => { e.preventDefault(); window.Angolon.setMode('chrisler'); a.textContent = '✓ ' + a.textContent; }); d.append(a); return; } if (href === '#practice') { a.href = '#practice'; a.addEventListener('click', e => { e.preventDefault(); window.Angolon.titan.practice(); }); d.append(a); return; } if (href === '#feedback') { a.href = '#feedback'; a.addEventListener('click', e => { e.preventDefault(); if (A.feedback) A.feedback.open(); }); d.append(a); return; } a.href = /^https?:/.test(href) ? href : A.href(href); if (/^https?:/.test(href)) { a.target='_blank'; a.rel='noopener'; } d.append(a); });
      m.append(d);
    }
    if (prompt) {
      const p = document.createElement('div'); p.className = 'prompt';
      p.innerHTML = `<b>${A.esc(A.t('titan.promptLabel'))}</b><div class="pt"></div>`; p.querySelector('.pt').textContent = prompt;
      const c = document.createElement('button'); c.className = 'btn btn-gold btn-small'; c.textContent = A.t('ui.copy'); c.style.marginTop='6px';
      c.onclick = () => A.copy(prompt, c); p.append(c); m.append(p);
    }
    log.append(m); if (who === 'bot' && log.children.length > 1) log.scrollTop = Math.max(0, m.offsetTop - log.offsetTop - 6); else if (log.children.length === 1) log.scrollTop = 0; else log.scrollTop = log.scrollHeight;
  }
  function ask(q){ if (!q.trim()) return; panel.classList.add('answering'); panel.classList.remove('sugg-open'); const mo = panel.querySelector('.titan-more'); if (mo) { mo.hidden = false; mo.setAttribute('aria-expanded','false'); } add('me', q); if (window.AngolonMiniTeach && window.AngolonMiniTeach.handle(q, {add, log: () => log})) return; const r = answer(q); setTimeout(() => add('bot', r.text, r.links, r.prompt), 200); }

  function build(){
    const fab = document.createElement('div'); fab.className = 'mini-pop'; fab.id = 'titan-fab';
    fab.innerHTML = `<div class="mini-bub" role="status" aria-live="polite"><div class="mb-tx"></div><div class="mb-ch"></div>
        <button type="button" class="mb-x" data-m="dismiss" aria-label="Dismiss Mini" title="Dismiss">✕</button></div>
      <button type="button" class="mini-img" data-m="open" aria-label="Ask Mini"><img src="${A.root}shared/img/mini-mascot-s.png" alt="Mini the cat, your AngolOn guide" width="320" height="339"></button>
      <button type="button" class="mini-chip" data-m="open"><span data-i18n="titan.ask">Ask Mini</span></button>`;
    panel = document.createElement('section'); panel.className = 'titan-panel'; panel.setAttribute('aria-label','Mini');
    panel.innerHTML = `<div class="titan-top"><img src="${A.root}shared/img/mini-avatar.png" alt="Mini" width="46" height="46">
        <div class="t"><b>Mini</b><small data-i18n="titan.role"></small></div>
        <button class="titan-x" data-act="close" aria-label="Close">✕</button></div>
      <div class="titan-log" aria-live="polite"></div>
      <button type="button" class="titan-more" hidden><span data-i18n="titan.more">More questions</span></button>
      <div class="titan-sugg"></div>
      <form class="titan-in"><input type="text" data-i18n-attr="placeholder:titan.placeholder;aria-label:titan.placeholder">
        <button type="button" class="mic" title="Microphone">🎤</button><button type="submit" data-i18n="titan.send">Ask</button></form>
      <div class="titan-foot"><span data-i18n="titan.disclaimer"></span></div>`;
    document.body.append(fab, panel);
    sturdy(fab.querySelector('.mini-img img'), 'shared/img/cini-mini-guide.jpg'); sturdy(panel.querySelector('.titan-top img'), 'shared/img/cini-mini-guide.jpg');
    const more = panel.querySelector('.titan-more'); more.onclick = () => { const o = panel.classList.toggle('sugg-open'); more.setAttribute('aria-expanded', o); };
    log = panel.querySelector('.titan-log'); input = panel.querySelector('input');
    wireMini(fab);
    panel.querySelector('[data-act=close]').onclick = () => toggle(false);
    panel.querySelector('form').onsubmit = e => { e.preventDefault(); ask(input.value); input.value=''; };
    const mic = panel.querySelector('.mic'); const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { mic.disabled = true; mic.title = A.t('titan.noMic'); mic.style.opacity=.4; }
    else mic.onclick = () => {
      const r = new SR(); r.lang = A.lang()==='hu' ? 'hu-HU' : 'en-GB'; r.interimResults = false;
      mic.classList.add('on'); r.onresult = e => { const t = e.results[0][0].transcript; input.value = t; ask(t); input.value=''; };
      r.onend = r.onerror = () => mic.classList.remove('on'); r.start();
    };
    A.apply(panel); A.apply(fab); renderSugg();
    window.addEventListener('angolon:lang', () => { renderSugg(); relang(); });
    document.querySelectorAll('[data-titan-ask]').forEach(b => b.addEventListener('click', () => { toggle(true); ask(b.dataset.titanAsk.startsWith('t:') ? A.t(b.dataset.titanAsk.slice(2)) : b.dataset.titanAsk); }));
    document.querySelectorAll('[data-titan-open]').forEach(b => b.addEventListener('click', () => toggle(true)));
  }
  const SK = 'angolon.mini.dismissed';
  function wireMini(fab){
    const tx = fab.querySelector('.mb-tx'), ch = fab.querySelector('.mb-ch');
    function tip(){ const pg = (A.page in (KB.greet||{})) ? A.page : 'home'; const t = A.t('titan.hello.' + pg); tx.textContent = t;
      ch.innerHTML = ''; ((KB.pageSuggestions||{})[A.page] || (KB.pageSuggestions||{}).home || []).slice(0,2).forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.textContent = A.t(k); b.onclick = () => { toggle(true); ask(b.textContent); }; ch.append(b); });}
    fab.addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (!m) return; const k = m.dataset.m;
      if (k === 'open') { fab.classList.remove('bub-on'); toggle(true); }
      else if (k === 'dismiss') { fab.classList.remove('bub-on'); try { sessionStorage.setItem(SK, '1'); } catch(_){} } });
    window.addEventListener('angolon:lang', tip); tip();
    let dis = false; try { dis = sessionStorage.getItem(SK) === '1'; } catch(_){}
    const phone = window.matchMedia && matchMedia('(max-width:640px)').matches, hasCard = !!document.querySelector('.titan-band');
    if (!dis && !phone && !hasCard && !document.body.classList.contains('cls')) setTimeout(() => { if (!panel.classList.contains('open')) fab.classList.add('bub-on'); }, 1200);
  }
  function renderSugg(){
    const s = panel.querySelector('.titan-sugg'); s.innerHTML = '';
    if (window.AngolonMiniTeach && window.AngolonMiniTeach.root) { window.AngolonMiniTeach.root().forEach(n => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n.label; b.onclick = () => { panel.classList.add('answering'); panel.classList.remove('sugg-open'); add('me', n.label); window.AngolonMiniTeach.choose(n.id, {add, log: () => log}); }; s.append(b); }); return; }
    const page = (KB.pageSuggestions||{})[A.page] || KB.pageSuggestions.home;
    page.forEach(k => { const b = document.createElement('button'); b.type='button'; b.textContent = A.t(k); b.onclick = () => ask(b.textContent); s.append(b); });
  }
  /* Messages, answers and follow-up choices already in the chat are fixed text in the old language: restart the chat in the new one so Mini never mixes languages. */
  function greet(){ add('bot', A.t('titan.hello.' + (A.page in (KB.greet||{}) ? A.page : 'home')), (window.Angolon.voice && window.Angolon.voice.has({id:'mini-intro'})) ? [[A.lang() === 'hu' ? '🔊 Chrisler bemutat engem' : '🔊 Hear Chrisler introduce me', '#chrisler:mini-intro']] : null); }
  function relang(){ if (!log || !log.children.length) return; log.innerHTML = ''; panel.classList.remove('answering', 'sugg-open'); if (window.AngolonMiniTeach && window.AngolonMiniTeach.reset) window.AngolonMiniTeach.reset(); greet(); }
  function toggle(open){
    panel.classList.toggle('open', open); const f = document.getElementById('titan-fab'); if (f) { f.classList.remove('min'); f.classList.toggle('hide', !!open); if (open) { f.classList.remove('bub-on'); } }
    if (open && !log.children.length) greet();
    if (open && !(window.matchMedia && matchMedia('(pointer:coarse)').matches)) input.focus(); else if (!open) A.stop();
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel && panel.classList.contains('open')) toggle(false); });
  window.Angolon.titan = {open: () => toggle(true), ask, answer, add, practice: () => { toggle(true); panel.classList.add('answering'); if (window.AngolonMiniTeach) window.AngolonMiniTeach.start({add, log: () => log}); }};
  window.addEventListener('angolon:ready', build);
  if (document.querySelector('.ag-header')) { build(); let n = 0; const pre = () => { if (A.search) A.search.load().catch(() => {}); else if (n++ < 20) setTimeout(pre, 500); }; setTimeout(pre, 600); }
})();
