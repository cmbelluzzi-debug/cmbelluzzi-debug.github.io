/* Chrisler's speaking bubble.
   - Plays ONLY the recordings listed in audio/chrisler/library.json (Voice A, frozen identity, produced by Codex). No other voice, no browser speech.
   - A tap starts the recording at once (the library is loaded in advance so playback begins inside the tap).
   - The words appear as he speaks (timing file per recording; estimated alignment, replaced when Codex supplies word timings).
   - Compact bubble near him: pause, stop, replay, close, follow-up questions and a "More from Chrisler" library menu. Never a full-screen panel.
   - New recordings: add a file and an entry to library.json (a track may be a whole file or a start/end range of one file). No code change.
   Reusable audio layer (library schema v3): every recording has an id, a kind (greeting, story, vocabulary, pronunciation, grammar, assessment-intro, mini-lesson...), an optional slot (fixed place on the site) and optional targets (the word, grammar point or assessment item it speaks).
   Any page can ask for Chrisler without new code:
     <button data-chrisler-open="track-id">          plays that recording in the bubble
     <button data-chrisler-slot="assessment-start">   plays whatever recording is assigned to that slot
     <span data-chrisler-chip="assessment-start">     is replaced by a ready-made "Listen to Chrisler" chip (hidden if the slot has no recording)
     Angolon.voice.find({type:'word', key:'stapler'}) / .say({...}) look up and play a recording by what it says; no recording means silence, never another voice.
   One audio engine: starting Chrisler pauses any other media on the page, starting other media pauses Chrisler, and leaving the page or hiding the tab pauses him.
   Public API: Angolon.chrisler.open([trackId]), .play(id), .slot(name), .close(), .state(), .tracks() */
(function(){
  const A = window.Angolon; if (!A) return;
  const L = (en, hu) => A.lang() === 'hu' ? hu : en;
  const pick = o => o ? (o[A.lang()] || o.en || '') : '';
  const base = () => A.root + 'audio/chrisler/';
  /* Captions follow the interface language; the audio is always Chrisler's English. Hungarian captions are natural translations keyed by the exact English cue text (audio/chrisler/captions-hu.json); a cue without a translation shows its English. */
  let huCap = null; const loadHu = () => huCap ? Promise.resolve(huCap) : fetch(base() + 'captions-hu.json').then(r => r.ok ? r.json() : Promise.reject()).then(j => (huCap = j.captions || {})).catch(() => (huCap = {}));
  const ctext = c => { if (A.lang() !== 'hu' || !huCap) return c.text; const k = c.text.trim(); return huCap[k] || huCap[k.replace(/[’]/g, "'")] || c.text; };
  let lastUserScroll = 0, activeCue = -1, curCue = 0;
  /* Keep the spoken phrase in view by scrolling INSIDE the bubble (never the page). A manual scroll in the transcript pauses the following for a few seconds. */
  function keepVisible(i){
    curCue = i; const say = $('.cv-say'), now = $('.cv-now');
    if (say && say.scrollHeight > say.clientHeight + 1) { const top = now.offsetTop - say.offsetTop - 2, bottom = top + now.offsetHeight + 4; say.scrollTop = Math.max(0, now.offsetHeight > say.clientHeight - 4 ? bottom - say.clientHeight : top); }
    const f = $('.cv-full'); if (!f || f.hidden || i === activeCue) return; activeCue = i;
    f.querySelectorAll('.cv-cue.on').forEach(x => x.classList.remove('on')); const el = f.querySelector('.cv-cue[data-i="' + i + '"]'); if (!el) return; el.classList.add('on');
    if (Date.now() - lastUserScroll > 4000) { const fr = f.getBoundingClientRect(), er = el.getBoundingClientRect(), top = f.scrollTop + (er.top - fr.top) - Math.max(0, (f.clientHeight - er.height) / 3); f.scrollTop = Math.max(0, top); }
  }
  let lib = null, loadP = null, timing = {}, texts = {}, box, audio, cur = null, cues = [], raf = 0, ready = false, menu = null, showAll = false, opener = null, rangeEnd = 0, armed = false;
  const $ = s => box.querySelector(s);
  function load(){
    if (loadP) return loadP;
    loadP = fetch(base() + 'library.json', {cache:'no-cache'}).then(r => r.ok ? r.json() : Promise.reject()).then(j => { lib = j; return j; }).catch(() => { lib = {tracks:[], categories:[]}; return lib; });
    return loadP;
  }
  const getJson = (f) => timing[f] ? Promise.resolve(timing[f]) : fetch(base() + f).then(r => r.ok ? r.json() : Promise.reject()).then(j => (timing[f] = j)).catch(() => null);
  const getText = (f) => texts[f] ? Promise.resolve(texts[f]) : fetch(base() + f).then(r => r.ok ? r.text() : Promise.reject()).then(t => (texts[f] = t)).catch(() => null);
  /* Educational Voice A clips (edu:true) stay private-review until approved: they play only with ?audioreview=1 (remembered) or after status becomes "approved". */
  const reviewOn = () => { try { if (/[?&]audioreview=1\b/.test(location.search)) localStorage.setItem('angolon.audio.review', '1'); if (/[?&]audioreview=0\b/.test(location.search)) localStorage.removeItem('angolon.audio.review'); return localStorage.getItem('angolon.audio.review') === '1'; } catch(e){ return false; } };
  const gated = t => t.edu && t.status !== 'approved' && !reviewOn();
  const allTracks = () => ((lib && lib.tracks) || []).filter(t => !gated(t)), tracks = () => allTracks().filter(t => t.status !== 'superseded');   /* superseded = kept only as a fallback (e.g. the synthetic version of a recording that now has an authentic one) */
  const mTracks = () => tracks().filter(t => t.menu !== false);   /* menu:false = findable by id, slot or target but not listed (letters, isolated sounds) */
  const byId = id => allTracks().find(t => t.id === id), bySlot = n => n ? tracks().find(t => t.slot === n) : undefined;
  const nrm = x => String(x || '').toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d"]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9' -]+/g, ' ').replace(/\s+/g, ' ').trim();
  const target = (type, key) => { const k0 = String(key || '').trim().toLowerCase(); const exact = tracks().filter(t => (t.targets || []).some(x => x.type === type && String(x.key).trim().toLowerCase() === k0));
    const hit = exact.find(t => /authentic/i.test(t.voice || '')) || exact[0]; if (hit || type !== 'word') return hit;
    const k = nrm(key); if (!k) return hit; const c = tracks().filter(t => (t.targets || []).some(x => x.type === 'word' && nrm(x.key) === k) || (t.edu && t.title && nrm(t.title.en) === k)); return c.find(t => /authentic/i.test(t.voice || '')) || c[0]; };

  function build(){
    if (box) return;
    box = document.createElement('div'); box.className = 'cv-bubble'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Chrisler');
    box.innerHTML = `<div class="cv-top"><span class="cv-title"></span></div>
      <div class="cv-say" aria-live="off"><span class="cv-prev"></span> <span class="cv-now"></span></div>
      <div class="cv-prog" role="slider" tabindex="0" aria-label="Position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
      <div class="cv-ctl"><button type="button" class="cv-btn cv-pp" aria-label="Pause"></button><button type="button" class="cv-btn cv-stop" aria-label="Stop"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg></button><button type="button" class="cv-btn cv-rep" aria-label="Replay"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/></svg></button><span class="cv-time"></span><button type="button" class="cv-txbtn" aria-expanded="false"></button><button type="button" class="cv-btn cv-x" aria-label="Close"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <p class="cv-status" role="status"></p>
      <div class="cv-full" hidden tabindex="0"></div>
      <div class="cv-follow"></div>
      <div class="cv-menu" hidden></div>`;
    document.body.append(box);
    audio = new Audio(); audio.preload = 'auto'; audio.playsInline = true;
    $('.cv-x').onclick = close; $('.cv-pp').onclick = toggle; $('.cv-stop').onclick = stop; $('.cv-rep').onclick = replay;
    $('.cv-txbtn').onclick = () => { showAll = !showAll; paintFull(); };
    const pr = $('.cv-prog'); const seekTo = f => { if (!cur) return; const a = cur.start || 0, b = cur.end || audio.duration || 0; if (!b) return; try { audio.currentTime = a + Math.max(0, Math.min(.995, f)) * (b - a); } catch(e){} sync(audio.currentTime); };
    pr.addEventListener('click', e => { const r = pr.getBoundingClientRect(); seekTo((e.clientX - r.left) / r.width); });
    pr.addEventListener('keydown', e => { if (!cur) return; const a = cur.start || 0, b = cur.end || audio.duration || 1, f = (audio.currentTime - a) / (b - a); if (e.key === 'ArrowRight') { seekTo(f + 5 / (b - a)); e.preventDefault(); } else if (e.key === 'ArrowLeft') { seekTo(f - 5 / (b - a)); e.preventDefault(); } });
    audio.addEventListener('play', paint); audio.addEventListener('pause', paint);
    audio.addEventListener('error', () => { if (cur && cur.fallback && allTracks().some(x => x.id === cur.fallback) && !fbUsed) { fbUsed = true; play(cur.fallback, true); return; } $('.cv-status').textContent = L('This recording is not available right now. You can read the words below.', 'Ez a felvétel most nem érhető el. Az alábbi szöveget elolvashatod.'); showAll = true; paintFull(); paint(); });
    audio.addEventListener('waiting', () => { $('.cv-status').textContent = L('Loading…', 'Betöltés…'); }); audio.addEventListener('playing', () => { $('.cv-status').textContent = ''; });
    audio.addEventListener('loadedmetadata', () => { if (armed && cur) { try { audio.currentTime = cur.start || 0; } catch(e){} armed = false; } });
    /* one voice at a time: other media on the page pauses Chrisler; leaving or hiding the page pauses him */
    document.addEventListener('play', e => { if (e.target !== audio && audio && !audio.paused) { audio.pause(); } }, true);
    window.addEventListener('pagehide', () => { audio.pause(); stopQuiet(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { audio.pause(); stopQuiet(); } });
    document.addEventListener('keydown', e => { if (box.hidden) return; if (e.key === 'Escape') close(); });
    window.addEventListener('resize', place); window.addEventListener('scroll', place, {passive:true});
    ['wheel', 'touchmove'].forEach(ev => box.addEventListener(ev, e => { if (e.target.closest && e.target.closest('.cv-full')) lastUserScroll = Date.now(); }, {passive:true}));
    window.addEventListener('angolon:lang', () => { if (!box.hidden && cur) { loadHu().then(() => { renderStatic(); if (cues.length) sync(audio.currentTime || (cur.start || 0)); }); } });
  }
  const ICON_PLAY = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', ICON_PAUSE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
  function paint(){
    const on = audio && !audio.paused && !audio.ended; const b = $('.cv-pp'); b.innerHTML = on ? ICON_PAUSE : ICON_PLAY; b.setAttribute('aria-label', on ? L('Pause', 'Szünet') : L('Play', 'Lejátszás')); b.setAttribute('aria-pressed', String(on));
    $('.cv-stop').setAttribute('aria-label', L('Stop', 'Leállítás')); $('.cv-rep').setAttribute('aria-label', L('Replay', 'Újra')); $('.cv-x').setAttribute('aria-label', L('Close', 'Bezárás'));
    const h = document.getElementById('hv-chris'); if (h) h.classList.toggle('speaking', on);
    cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(tick);
  }
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function tick(){
    if (!cur || audio.paused) return;
    const t = audio.currentTime, end = rangeEnd;
    if (end && t >= end - 0.02) { audio.pause(); finish(); return; }
    sync(t); raf = requestAnimationFrame(tick);
  }
  function sync(t){
    if (!cues.length) return;
    let i = cues.findIndex(c => t < c.t1); if (i < 0) i = cues.length - 1;
    const c = cues[i], words = ctext(c).split(/\s+/), f = Math.max(0, Math.min(1, (t - c.t0) / Math.max(.3, c.t1 - c.t0 - .15)));
    $('.cv-now').textContent = words.slice(0, Math.max(1, Math.ceil(words.length * f))).join(' ');
    $('.cv-prev').textContent = i > 0 ? ctext(cues[i - 1]) : ''; keepVisible(i);
    const a = cur.start || 0, b = cur.end || audio.duration || 1; const pc = Math.max(0, Math.min(100, 100 * (t - a) / (b - a))); $('.cv-prog i').style.width = pc + '%'; $('.cv-prog').setAttribute('aria-valuenow', String(Math.round(pc))); $('.cv-time').textContent = fmt(Math.max(0, t - a)) + ' / ' + fmt(b - a);
  }
  function finish(){ const last = cues[cues.length - 1]; if (last) { $('.cv-now').textContent = ctext(last); $('.cv-prev').textContent = cues.length > 1 ? ctext(cues[cues.length - 2]) : ''; keepVisible(cues.length - 1); } $('.cv-prog i').style.width = '100%'; $('.cv-status').textContent = L('Finished. Pick something else, or replay.', 'Vége. Válassz mást, vagy játszd le újra.'); paint(); }
  function toggle(){ if (!cur) return; if (audio.paused) { if (rangeEnd && audio.currentTime >= rangeEnd - .05) return replay(); audio.play().catch(() => audio.dispatchEvent(new Event('error'))); } else audio.pause(); }
  function stop(){ if (!cur) return; audio.pause(); try { audio.currentTime = cur.start || 0; } catch(e){} cancelAnimationFrame(raf); $('.cv-status').textContent = ''; $('.cv-prog i').style.width = '0%'; if (cues.length) { $('.cv-now').textContent = ctext(cues[0]).split(/\s+/).slice(0, 1).join(' '); $('.cv-prev').textContent = ''; } paint(); }
  function replay(){ if (!cur) return; $('.cv-status').textContent = ''; try { audio.currentTime = cur.start || 0; } catch(e){} audio.play().catch(() => audio.dispatchEvent(new Event('error'))); }
  /* Cues: from the timing file (absolute seconds) restricted to the track range; otherwise the transcript text spread evenly over the range. */
  async function makeCues(t){
    let out = [];
    if (t.timing) { const j = await getJson(t.timing); if (j && j.cues) out = j.cues.filter(c => c.t1 > (t.start || 0) && c.t0 < (t.end || 1e9)).map(c => ({t0:c.t0, t1:c.t1, text:c.text})); }
    if (!out.length && t.transcript) { const x = await getText(t.transcript); if (x) { const ss = x.replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+/), a = t.start || 0, b = t.end || t.duration || 60, tw = ss.reduce((n, s) => n + s.split(' ').length, 0); let c = a; out = ss.map(s => { const d = (b - a) * s.split(' ').length / tw; const r = {t0:c, t1:c + d, text:s}; c += d; return r; }); } }
    return out;
  }
  function renderStatic(){
    $('.cv-title').textContent = pick(cur.title); $('.cv-txbtn').textContent = showAll ? L('Hide words', 'Elrejt') : L('Words', 'Szöveg'); $('.cv-txbtn').setAttribute('aria-expanded', String(showAll));
    paintFollow(); paintFull(); paint();
  }
  function paintFull(){ const f = $('.cv-full'); f.hidden = !showAll; box.classList.toggle('cv-words', showAll); $('.cv-txbtn').textContent = showAll ? L('Hide words', 'Elrejt') : L('Words', 'Szöveg'); $('.cv-txbtn').setAttribute('aria-expanded', String(showAll)); if (showAll) { f.innerHTML = ''; const p = document.createElement('p'); cues.forEach((c, i) => { const sp = document.createElement('span'); sp.className = 'cv-cue'; sp.dataset.i = i; sp.textContent = ctext(c) + ' '; p.append(sp); }); f.append(p); } place(); if (showAll) { activeCue = -1; keepVisible(curCue); } }
  function paintFollow(){
    const f = $('.cv-follow'); f.innerHTML = ''; const mk = (label, fn, cls) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'cv-chip' + (cls ? ' ' + cls : ''); b.textContent = label; b.onclick = fn; f.append(b); return b; };
    (cur.follow || []).map(byId).filter(Boolean).slice(0, 3).forEach(n => mk(pick(n.ask) || pick(n.title), () => play(n.id)));
    if (mTracks().length > 3) mk(L('More from Chrisler', 'Még Chrisler tollából') + ' ▾', () => toggleMenu(), 'cv-more');
  }
  function toggleMenu(cat){
    const m = $('.cv-menu'); if (!m.hidden && cat === undefined) { m.hidden = true; place(); return; }
    m.hidden = false; m.innerHTML = '';
    const cats = ((lib && lib.categories) || []).filter(c => mTracks().some(t => t.category === c.id && t.id !== 'full'));
    if (!cat) {
      cats.forEach(c => { const n = mTracks().filter(t => t.category === c.id && t.id !== 'full').length, b = document.createElement('button'); b.type = 'button'; b.className = 'cv-cat'; b.innerHTML = '<span></span><i></i>'; b.firstChild.textContent = pick(c.title); b.lastChild.textContent = n; b.onclick = () => toggleMenu(c.id); m.append(b); });
      const full = byId('full'); if (full) { const b = document.createElement('button'); b.type = 'button'; b.className = 'cv-cat'; b.innerHTML = '<span></span><i>▶</i>'; b.firstChild.textContent = pick(full.title); b.onclick = () => play('full'); m.append(b); }
      const s = document.createElement('p'); s.className = 'cv-soon'; s.textContent = L('More lessons are on the way: grammar, pronunciation, vocabulary and common mistakes.', 'További leckék érkeznek: nyelvtan, kiejtés, szókincs és gyakori hibák.'); m.append(s);
    } else {
      const back = document.createElement('button'); back.type = 'button'; back.className = 'cv-cat back'; back.textContent = '‹ ' + L('Back', 'Vissza'); back.onclick = () => toggleMenu(''); m.append(back);
      mTracks().filter(t => t.category === cat && t.id !== 'full').forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.className = 'cv-cat'; b.innerHTML = '<span></span><i>▶</i>'; b.firstChild.textContent = pick(t.title); b.onclick = () => play(t.id); m.append(b); });
    }
    place();
  }
  /* Place the bubble near Chrisler. Home page at the top: beside him (desktop) or between the button and his head (phone). Anywhere else: a compact card at the lower left. */
  function place(){
    if (!box || box.hidden) return; const W = innerWidth, H = innerHeight, ch = document.getElementById('hv-chris'), hero = document.getElementById('top');
    const cr = ch && ch.getBoundingClientRect(), inHero = cr && hero && hero.getBoundingClientRect().bottom > H * .55 && cr.bottom > 0 && cr.top < H;
    box.classList.remove('is-fixed', 'is-side', 'is-top'); box.style.cssText = ''; document.body.classList.remove('cv-near');
    if (!inHero) { box.classList.add('is-fixed'); return; }
    const ch2 = document.getElementById('hv-choice'); if (ch2 && !ch2.hidden) { ch2.hidden = true; const g = document.getElementById('hv-guide'); if (g) g.setAttribute('aria-expanded', 'false'); }
    const above = [document.getElementById('hv-guide')].filter(e => e && e.offsetParent !== null).map(e => e.getBoundingClientRect().bottom);
    const topY = Math.max(...above, 0) + 12;
    if (W <= 900) {
      /* On a phone, Chrisler and Mini step back a little while he speaks so the bubble fits between the button and his head. */
      document.body.classList.add('cv-near'); const c2 = ch.getBoundingClientRect(), limit = c2.top + 16, avail = limit - topY - 4;
      box.classList.add('is-top'); box.style.cssText = `left:10px;right:10px;top:${Math.round(topY)}px;max-height:none`; box.style.setProperty('--tail', Math.round(c2.left + c2.width * .42) + 'px');
      if (box.scrollHeight > avail + 6) { box.style.cssText = ''; box.classList.remove('is-top'); box.classList.add('is-fixed'); }
      else box.style.maxHeight = Math.round(avail + 6) + 'px';
      return;
    } else {
      const left = Math.round(cr.right - 56), w = Math.min(350, W - left - 16); if (w < 280) { box.classList.add('is-fixed'); return; }
      const maxH = H - topY - 14; box.classList.add('is-side'); box.style.cssText = `left:${left}px;top:${Math.round(Math.min(topY, H - 250))}px;width:${w}px;max-height:${Math.max(220, maxH)}px`;
    }
  }
  function quiet(){ try { if (qa) qa.pause(); } catch(e){} try { if (A.stop) A.stop(); } catch(e){} document.querySelectorAll('audio,video').forEach(m => { if (m !== audio && !m.paused) m.pause(); }); }
  let fbUsed = false, qa = null;
  /* Short clips (a word, a number, a short phrase: recordings of at most 4.5 seconds that are word/phrase targets) play directly with no bubble.
     The bubble with its controls is kept for longer recordings. One audio engine: a quiet clip stops the bubble audio and the other way round. */
  const isShortTrack = t => !!t && (t.edu || t.kind === 'word' || (t.targets || []).some(g => ['word', 'letter-name', 'phoneme'].includes(g.type))) && ((t.end ? t.end - (t.start || 0) : t.duration) || 99) <= 4.5;
  function stopQuiet(){ qa?.pause(); }
  function playQuiet(t){
    if (box && !box.hidden) close(false);
    stopQuiet();
    const clip = new Audio(base() + t.src);
    qa = clip;
    clip.playsInline = true;
    if (t.start) clip.addEventListener('loadedmetadata', () => { clip.currentTime = t.start; }, {once:true});
    if (t.end) clip.addEventListener('timeupdate', () => { if (clip.currentTime >= t.end) clip.pause(); });
    clip.play().catch(() => {}); return true;
  }
  async function play(id, isFb){ if (!isFb) fbUsed = false;
    build(); if (!lib) await load(); const t = byId(id) || bySlot(id) || bySlot('home-welcome') || byId('hello') || tracks()[0];
    if (isShortTrack(t)) return playQuiet(t);
    const wasHidden = box.hidden; box.hidden = false; document.body.classList.add('cv-open');
    if (!t) { cur = null; $('.cv-title').textContent = 'Chrisler'; $('.cv-status').textContent = L('No recording is available yet. New recordings will appear here.', 'Még nincs elérhető felvétel. Az új felvételek itt jelennek meg.'); $('.cv-follow').innerHTML = ''; place(); return; }
    cur = t; rangeEnd = t.end || 0; showAll = false; menu = null; $('.cv-menu').hidden = true;
    const url = base() + t.src, same = audio.src && audio.src.endsWith(t.src);
    /* start playback inside the tap: load the file and ask to play before any asynchronous work */
    if (!same) { audio.src = url; armed = true; audio.load(); } else { try { audio.currentTime = t.start || 0; } catch(e){} }
    $('.cv-status').textContent = ''; $('.cv-now').textContent = ''; $('.cv-prev').textContent = ''; $('.cv-prog i').style.width = '0%'; $('.cv-time').textContent = '0:00 / ' + fmt((t.end || 0) - (t.start || 0));
    quiet(); audio.play().catch(() => audio.dispatchEvent(new Event('error')));
    renderStatic(); place();
    cues = await makeCues(t); if (A.lang() === 'hu') await loadHu(); if (cur !== t) return; if (cues.length && audio.paused === false) sync(audio.currentTime); else if (cues.length) { $('.cv-now').textContent = ctext(cues[0]).split(/\s+/)[0]; }
    paintFull(); paint(); const pp = $('.cv-pp'); if (wasHidden) { opener = document.activeElement; }
  }
  function open(id){ return play(typeof id === 'string' ? id : undefined); }
  function close(restoreFocus = true){ if (!box || box.hidden) return; audio.pause(); cancelAnimationFrame(raf); box.hidden = true; document.body.classList.remove('cv-open', 'cv-near'); const h = document.getElementById('hv-chris'); if (h) h.classList.remove('speaking'); if (restoreFocus && opener && opener.focus) opener.focus({preventScroll:true}); }
  A.chrisler = {open, play: id => play(id), slot: n => play(n), close, tracks, find: (type, key) => target(type, key) || null, bySlot, state: () => audio ? {src: audio.src, duration: audio.duration, time: audio.currentTime, paused: audio.paused, error: !!audio.error, track: cur && cur.id, start: cur ? (cur.start || 0) : undefined, end: cur ? (cur.end || audio.duration) : undefined} : null};
  /* Declarative hooks: any element can ask for a recording, and chips are generated only when the slot has a recording. */
  A.voice = {
    find: o => (o && o.id && byId(o.id)) || (o && o.slot && bySlot(o.slot)) || (o && o.type && target(o.type, o.key)) || null,
    say: async o => { await load(); const t = A.voice.find(o); if (!t) return false; await play(t.id); return true; },
    playInline: async o => {
      if (!lib) await load();
      const t = A.voice.find(o);
      if (t) build();
      return t ? playQuiet(t) : false;
    },
    stopInline: stopQuiet,
    has: o => !!A.voice.find(o)
  };
  function chips(){
    document.querySelectorAll('[data-chrisler-chip]:not([data-cv-done])').forEach(el => {
      const t = bySlot(el.dataset.chrislerChip) || byId(el.dataset.chrislerChip); if (!t) return; el.dataset.cvDone = '1';
      const b = document.createElement('button'); b.type = 'button'; b.className = 'cv-listen'; b.dataset.chrislerOpen = t.id;
      b.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span></span>'; b.lastChild.textContent = el.dataset.label || L('Listen to Chrisler', 'Hallgasd Chrisler-t'); el.append(b);
    });
  }
  window.addEventListener('angolon:lang', () => document.querySelectorAll('.cv-listen span').forEach(s => { const w = s.closest('[data-chrisler-chip]'); if (w && !w.dataset.label) s.textContent = L('Listen to Chrisler', 'Hallgasd Chrisler-t'); }));
  load().then(() => { chips(); let q = 0; new MutationObserver(() => { if (!q) q = setTimeout(() => { q = 0; chips(); }, 60); }).observe(document.body, {childList:true, subtree:true}); });   /* ready before the first tap, so the tap itself can start the audio */
  document.addEventListener('click', e => { const b = e.target.closest('[data-chrisler-open],[data-chrisler-slot]'); if (b) { e.preventDefault(); open(b.dataset.chrislerOpen || b.dataset.chrislerSlot || undefined); } });
  if (!document.getElementById('cv-css')) { const l = document.createElement('link'); l.id = 'cv-css'; l.rel = 'stylesheet'; l.href = A.root + 'shared/css/chrisler-voice.css?v=3'; document.head.append(l); }
})();
