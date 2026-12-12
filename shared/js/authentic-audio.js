/* Plays Chris's authentic recorded clips (letter names, "vine", isolated sounds) inside existing activities, without opening the Chrisler bubble.
   Used by Sound Lab: Angolon.authentic.play(text) returns true only if an authentic recording exists for exactly that text and playback started; otherwise the caller keeps its existing behaviour.
   Reads audio/chrisler/library.json (tracks with voice "authentic" and a word / letter-name / phoneme target). One clip at a time. Nothing autoplays. */
(function(){
  const root = (document.documentElement.getAttribute('data-root') || './').replace(/\/?$/, '/'); let lib = null, a = null, cb = null;
  const base = root + 'audio/chrisler/';
  const ready = Promise.all([fetch(base + 'library.json').then(r => r.ok ? r.json() : null).catch(() => null),
    fetch(base + 'edu-plus.json').then(r => r.ok ? r.json() : null).catch(() => null)]) /* website patch R01: member-only list of existing approved clips (403 for visitors: ignored) */
    .then(([j, m]) => { lib = j; if (lib && m && Array.isArray(m.tracks)) { const have = new Set(lib.tracks.map(t => t.id)); lib.tracks = lib.tracks.concat(m.tracks.filter(t => !have.has(t.id))); } }).catch(() => {});
  const find = (type, key) => { if (!lib) return null; key = String(key || '').trim(); return lib.tracks.find(t => t.status !== 'superseded' && /authentic/i.test(t.voice || '') && (t.targets || []).some(g => g.type === type && String(g.key) === key)) || lib.tracks.find(t => t.status !== 'superseded' && /authentic/i.test(t.voice || '') && (t.targets || []).some(g => g.type === type && String(g.key).toLowerCase() === key.toLowerCase() && key.length > 1)); };
  function play(text, onEnd, type){
    const t = find(type || 'word', text) || (type !== 'letter-name' ? findEdu(text) : null) || (/^[A-Za-z]$/.test(String(text).trim()) ? find('letter-name', text) : null); if (!t) return false;
    try { if (a) a.pause(); } catch(e){} try { speechSynthesis.cancel(); } catch(e){} clearTimeout(seqTimer);
    a = new Audio(base + t.src); a.onended = () => { onEnd && onEnd(); }; a.onerror = () => { onEnd && onEnd(); };
    a.play().catch(() => { onEnd && onEnd(); }); return true;
  }
  /* R05.20: play one specific recording, and play whatever authentic recording is bound to a target (type + key). Used by the independent assessment, which binds listening items by item id so that no script text has to appear in any public file. Same single audio element, same stop rules. */
  function playTrack(t, onEnd, onError){
    if (!t) return false;
    try { if (a) a.pause(); } catch(e){} try { speechSynthesis.cancel(); } catch(e){} clearTimeout(seqTimer);
    playClip(t, onEnd, onError || onEnd); return true;
  }
  const playTarget = (type, key, onEnd) => playTrack(find(type, key), onEnd);
  /* Spelling: "A, N, N, A" plays the recorded letter names one after another (never a synthetic voice reading letters). Returns true only if every letter has a recording. */
  let seqTimer = null;
  function playSeq(text, onEnd){
    const L = String(text || '').split(/[\s,.\-]+/).filter(Boolean); if (!L.length || !L.every(x => /^[A-Za-z]$/.test(x))) return false;
    const ts = L.map(x => find('letter-name', x)); if (ts.some(t => !t)) return false;
    try { if (a) a.pause(); } catch(e){} try { speechSynthesis.cancel(); } catch(e){} clearTimeout(seqTimer);
    let i = 0; const step = () => { if (i >= ts.length) { onEnd && onEnd(); return; } a = new Audio(base + ts[i++].src); a.onended = () => { seqTimer = setTimeout(step, 320); }; a.onerror = () => { onEnd && onEnd(); }; a.play().catch(() => { onEnd && onEnd(); }); };
    step(); return true;
  }
  /* Warm the cache for the 26 letter clips (about 0.6 MB) so a tap plays at once. */
  function warm(){ ready.then(() => { if (!lib) return; 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(c => { const t = find('letter-name', c); if (t) { const x = new Audio(); x.preload = 'auto'; x.src = base + t.src; } }); }); }
  /* Educational Voice A clips (word targets) for Sound Lab vocabulary: only approved ones, or review ones when ?audioreview=1 is on. Authentic recordings always win (play() is tried first by the caller). */
  const reviewOn = () => { try { if (/[?&]audioreview=1\b/.test(location.search)) localStorage.setItem('angolon.audio.review', '1'); if (/[?&]audioreview=0\b/.test(location.search)) localStorage.removeItem('angolon.audio.review'); return localStorage.getItem('angolon.audio.review') === '1'; } catch(e){ return false; } };
  /* Text resolver: any English string, matched by normalised text, authentic first, then Voice A (approved, or review with ?audioreview=1). Silent playback, no bubble, no caption.
     Multi-sentence strings play as a sequence when every sentence has a recording; otherwise the caller falls back (browser voice) as before. */
  const nrm = s => String(s || '').toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d"]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9' -]+/g, ' ').replace(/\s+/g, ' ').trim();
  let tidx = null;
  const buildIdx = () => { tidx = new Map(); if (!lib) return; const on = reviewOn(); const ok = t => t.status !== 'superseded' && (!t.edu || t.status === 'approved' || on);
    const put = (k, t, pri) => { k = nrm(k); if (!k) return; const o = tidx.get(k); if (!o || pri > o.pri) tidx.set(k, {t, pri}); };
    lib.tracks.filter(ok).forEach(t => { const au = /authentic/i.test(t.voice || ''); (t.targets || []).forEach(g => { if (g.type === 'word' || g.type === 'letter-name') put(g.key, t, au ? 3 : 2); }); if (t.edu && t.title && t.title.en) put(t.title.en, t, 1); }); };
  const findText = text => { if (!lib) return null; if (!tidx) buildIdx(); const o = tidx.get(nrm(text)); return o ? o.t : null; };
  /* Long texts: split into clause units (after . ! ? ; : ,) and find the shortest chain of consecutive spans that each have a recording (dynamic programming), so a paragraph plays as a sequence of recorded sentences/clauses. */
  const units = text => (String(text || '').replace(/(\d),(?=\d)/g, '$1\u0001').match(/[^.!?;:,]+[.!?;:,]*/g) || []).map(x => x.replace(/\u0001/g, ',').trim()).filter(Boolean);
  const plan = text => { const w = findText(text); if (w) return [w]; const u = units(text); if (u.length < 2) return null; const n = u.length, best = new Array(n + 1).fill(null); best[0] = [];
    for (let i = 0; i < n; i++) { if (!best[i]) continue; let acc = ''; for (let j = i; j < Math.min(n, i + 8); j++) { acc = (acc + ' ' + u[j]).trim(); const t = findText(acc); if (t && (!best[j + 1] || best[j + 1].length > best[i].length + 1)) best[j + 1] = best[i].concat([t]); } }
    return best[n]; };
  function playClip(track, onEnd, onError){
    const clip = a = new Audio(base + track.src);
    let settled = false;
    const finish = callback => {
      if (settled || a !== clip) return;
      settled = true;
      callback?.();
    };
    clip.onended = () => finish(onEnd);
    clip.onerror = () => finish(onError);
    clip.play().catch(() => finish(onError));
  }
  function playEdu(text, onEnd, onError){ const ts = plan(text); if (!ts) return false; try { if (a) a.pause(); } catch(e){} try { speechSynthesis.cancel(); } catch(e){} clearTimeout(seqTimer);
    let i = 0; const step = () => { playClip(ts[i++], () => { if (i < ts.length) seqTimer = setTimeout(step, 260); else onEnd?.(); }, onError || onEnd); }; step(); return true; }
  const findEdu = text => { const ts = plan(text); return ts ? ts[0] : null; };
  ready.then(() => { tidx = null; });
  window.addEventListener('pagehide', () => { try { a && a.pause(); } catch(e){} });
  window.AngolonAuthentic = {play, playSeq, playEdu, findEdu, playTrack, playTarget, hasText: text => !!plan(text), nrm, warm, ready: () => ready, loaded: () => !!lib, find, has: (text, type) => !!find(type || 'word', text), stop: () => { clearTimeout(seqTimer); try { a && a.pause(); } catch(e){} a = null; }};
  (window.Angolon = window.Angolon || {}).authentic = window.AngolonAuthentic;
})();
