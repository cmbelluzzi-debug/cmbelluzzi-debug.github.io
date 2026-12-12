/* Angolon independent English level check (learner route). Standalone page, no teacher tools.
   Reuses: Level Test V2 routing and scoring engine (test/v2/engine.js, loaded unchanged) with V2 READING items only,
   the teacher vocabulary and scene pictures (bank.js), Mistake Library items (grammar), existing Chrisler Voice V2 clips (words, question prompts),
   recommend.js resources, Plus practice links. Listening comprehension uses ORIGINAL scripts (listening.js) that are shown only when a
   Chrisler Voice V2 recording of the exact script exists. No Speechify, no browser speech, no network, nothing leaves the device. */
(function(){
'use strict';
const A = window.Angolon, B = window.ANGOLON_INDEP_BANK, LB = window.ANGOLON_INDEP_LISTENING;
/* R05.21 secure mode: when the hosted build ships the stripped data (flag secure), there is no transcript and no answer key in the browser. Each answer is sent to /api/ia, which returns the score and classification of the chosen option; the engine records exactly what it always recorded. Without the flag (plain website tree) the original local scoring is used. */
const SEC = !!(LB && LB.secure && B && B.secure);
let ansBusy = false, ansErr = false;
const ask = async (i, o) => { try { const r = await fetch('/api/ia', {method:'POST', headers:{'Content-Type':'application/json'}, credentials:'same-origin', cache:'no-store', body:JSON.stringify({i, o})}); return r.ok ? await r.json() : null; } catch(e){ return null; } };
const KEY = 'angolon.indep.v1', VER = 1;
const root = document.getElementById('ind-root');
const lang = () => (A && A.lang && A.lang()) || 'hu';
const t = (en, hu) => lang() === 'en' ? en : hu;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function h(tag, attrs, ...kids){ const e = document.createElement(tag); Object.entries(attrs || {}).forEach(([k,v]) => { if (v === false || v == null) return; if (k.slice(0,2) === 'on') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }); kids.flat(9).forEach(k => { if (k == null || k === false) return; e.append(k.nodeType ? k : document.createTextNode(k)); }); return e; }
const nrm = s => String(s || '').toLowerCase().replace(/[^a-z0-9' ]+/g, '').replace(/\s+/g, ' ').trim();
const LV = ['A1','A2','B1','B2','C1','C2'];
const AGES = [['4-6','4–6'],['7-10','7–10'],['11-14','11–14'],['15-17','15–17'],['18+','18+']];
const CFG = {
  '4-6':   {stages:['scene','vocab','speak'], scenes:3, vblocks:2, vstart:0, cap:null, quick:false},
  '7-10':  {stages:['scene','vocab','gateway','quick','dict','write','speak'], scenes:2, vblocks:3, vstart:0, cap:'A2', gw:6, dict:3},
  '11-14': {stages:['vocab','gateway','quick','gram','dict','write','speak','self'], vblocks:2, vstart:1, cap:'B2', gw:8, dict:4},
  '15-17': {stages:['vocab','gateway','quick','gram','dict','write','speak','self'], vblocks:2, vstart:1, cap:null, gw:8, dict:4},
  '18+':   {stages:['vocab','gateway','quick','gram','dict','write','speak','self'], vblocks:2, vstart:1, cap:null, gw:8, dict:4}
};
const VCATS = {'4-6':['colors','animals','food','body','toys','household'], '7-10':['animals','food','clothes','classroom','weather','transport','places','toys','body'], 'adult':['jobs','sports','verbs','places','transport','household','fruitveg','furniture','clothes','shapes']};
const catsFor = age => VCATS[age] || VCATS.adult;
const PICK = {A1:['AP-A-01','AP-E-01','AP-X-01'],A2:['AP-A-01','AP-C-02','AP-G-01','AP-E-02'],B1:['AP-A-02','AP-C-01','AP-F-01','AP-D-02'],B2:['AP-B-BL3','AP-B-BL6','AP-D-01','AP-F-01'],C1:['AP-D-02','B-AI-01','B-COMM-01'],C2:['AP-D-02','B-AI-01','B-COMM-01']};
const QPLAN = {A1:{A1:[3,3],A2:[3,3]},A2:{A1:[1,1],A2:[3,3],B1:[2,2]},B1:{A2:[1,1],B1:[3,3],B2:[2,2]},B2:{B1:[1,1],B2:[3,3],C1:[2,2]},ADVANCED:{B2:[2,2],C1:[2,2],C2:[2,2]}};  /* same table as Level Test V2 engine QUICK_PLAN */
const ROUTES = ['A1','A2','B1','B2','ADVANCED'];

/* ---------- state ---------- */
let S = null, EN = null, audioReadyP = null, mr = null, stream = null, recTimer = null, view = {};
const blank = () => ({v:VER, id:'i' + Date.now().toString(36), seed:Math.random().toString(36).slice(2,10), phase:'lang', age:'', stages:[], si:0, q:[], i:0, res:{}, gw:{}, quick:{}, opt:{}, played:{}, route:null, vb:0, vrung:0, used:[], rec:{}, wr:{}, self:{}, gwIds:[], qIds:[], micOk:null, t0:Date.now()});
function load(){ try { const j = JSON.parse(localStorage.getItem(KEY)); return j && j.v === VER ? j : null; } catch(e){ return null; } }
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} }
function reset(){ try { localStorage.removeItem(KEY); } catch(e){} dbClear(); S = blank(); }

/* ---------- recordings on this device (IndexedDB) ---------- */
let dbp = null;
const db = () => dbp || (dbp = new Promise((ok, no) => { try { const r = indexedDB.open('angolon-indep', 1); r.onupgradeneeded = () => r.result.createObjectStore('rec'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch(e){ no(e); } }));
const dbPut = (k, v) => db().then(d => new Promise((ok, no) => { const x = d.transaction('rec', 'readwrite'); x.objectStore('rec').put(v, k); x.oncomplete = ok; x.onerror = () => no(x.error); })).catch(() => {});
const dbGet = k => db().then(d => new Promise(ok => { const x = d.transaction('rec').objectStore('rec').get(k); x.onsuccess = () => ok(x.result); x.onerror = () => ok(null); })).catch(() => null);
const dbClear = () => db().then(d => { d.transaction('rec', 'readwrite').objectStore('rec').clear(); }).catch(() => {});

/* ---------- audio: Chrisler Voice V2 recordings only (exact text), never browser speech ---------- */
const AU = () => window.AngolonAuthentic;
const hasAudio = text => { try { return !!(AU() && AU().loaded() && AU().hasText(text)); } catch(e){ return false; } };
/* R05.20: authentic recordings of the listening items are bound to the ITEM ID (library target type "assessment-item"), so no script text is needed in any public audio file; the older text lookup stays as a fallback. */
const itemTrack = it => { try { return (AU() && AU().loaded() && it && it.id) ? AU().find('assessment-item', it.id) : null; } catch(e){ return null; } };
const hasItemAudio = it => !!itemTrack(it) || (it.script ? hasAudio(it.script) : false);
/* R05.4: the opening sound check played the first colour with a recording, and the recording of "red" is defective (founder audit, 9 December). It now plays only a human recording the founder's audit passed ("vine", the V and W pair). If it is missing, the check says so and never falls back to another voice. Blocked pending a clean human "red" only for the colour task itself. */
const SOUND_CHECK_WORDS = ['vine'];
function say(text, onEnd, onError){ try { if (AU() && AU().playEdu(text, onEnd, onError)) return true; } catch(e){} return false; }
const stopAudio = () => { try { AU() && AU().stop(); } catch(e){} };

/* ---------- engine (Level Test V2, unchanged file, loaded in an isolated scope so its names cannot clash) ---------- */
async function loadEngine(){
  /* R05.4: loaded with a same-origin script tag instead of new Function(), because the hosted Content Security Policy forbids string evaluation.
     The engine file itself is unchanged; it reads these three names as globals and the page changes the routing set through setGw. */
  window.GATEWAY_ITEMS_RUNTIME = []; window.QUICK_ITEMS_RUNTIME = []; window.FULL_ONLY_ITEMS = [];
  if (typeof ANGOLON_ENGINE === 'undefined') await new Promise((resolve, reject) => { const s = document.createElement('script'); s.src = A.href('test/v2/engine.js'); s.onload = resolve; s.onerror = reject; document.head.append(s); });
  return { E: ANGOLON_ENGINE, setGw: list => { window.GATEWAY_ITEMS_RUNTIME = list; } };
}
const READ = () => B.reading;
const buildOrders = (items, seed, existing) => { if (!SEC) return EN.E.buildOptionOrders(items, seed, existing); const o = Object.assign({}, existing); items.forEach(it => { if (!o[it.id]) o[it.id] = EN.E.shuffle(it.options.map(x => x.id), seed + ':' + it.id + ':options'); }); return o; };
const LIST = () => LB.items.filter(i => hasItemAudio(i)).map(i => Object.assign({}, i, {audioReady:true}));
const ITEM = id => READ().find(i => i.id === id) || LB.items.find(i => i.id === id);
const shuf = (arr, tag) => EN.E.shuffle(arr, S.seed + ':' + tag);

/* ---------- task builders ---------- */
const uid = (k, n) => k + ':' + n;
function push(task){ task.uid = task.uid || uid(task.k, S.q.length); S.q.push(task); }
function stageScene(){
  const c = CFG[S.age], names = shuf(Object.keys(B.scenes), 'sc').slice(0, c.scenes);
  names.forEach((k, si) => { const sc = B.scenes[k]; shuf(sc.objs.filter(o => hasAudio(o.en)), 'obj' + k).slice(0, 2).forEach((o, n) => push({k:'scene', scene:k, target:o.en})); }); /* R05.28: only things that have a playable recording are asked */
}
// A shared dance pictogram cannot distinguish the two target words reliably.
const withheldPictureWords = new Set(['dance', 'dancing']);
function vocabBlock(){
  const cats = catsFor(S.age), r = S.vrung, pool = [];
  shuf(cats, 'vc' + S.vb + S.q.length).forEach(cat => (B.vocab[cat] || []).forEach(w => { if (w.tier === r && !withheldPictureWords.has(w.en) && !S.used.includes(w.en) && hasAudio(w.en)) pool.push(Object.assign({cat}, w)); })); /* R05.28: a word whose recording is withheld or missing is never asked, so a missing recording can never count against the learner */
  const pick = []; const seenCat = {};
  shuf(pool, 'vp' + S.q.length).forEach(w => { if (pick.length < 3 && !(seenCat[w.cat] >= 1)) { pick.push(w); seenCat[w.cat] = (seenCat[w.cat] || 0) + 1; } });
  pick.forEach((w, n) => { const pictures = [...new Set((B.vocab[w.cat] || []).map(x => x.pic).filter(pic => pic !== w.pic))];
    const others = shuf(pictures, 'vd' + w.en).slice(0, 3);
    S.used.push(w.en); push({k:'vocab', word:w.en, hu:w.hu, cat:w.cat, rung:r, last:n === 2, opts:shuf([w.pic, ...others], 'vo' + w.en), pic:w.pic}); });
}
function stageVocab(){ S.vrung = CFG[S.age].vstart; S.vb = CFG[S.age].vblocks - 1; vocabBlock(); }
function pickGateway(){
  const c = CFG[S.age], slots = [['A1','L'],['A1','L'],['A2','L'],['B1'],['B1'],['B2'],['C1'],['C2']].slice(0, c.gw), L = LIST(), R = READ(), used = new Set(), items = [];
  slots.forEach((s, n) => {
    const [band, pref] = s; let it = null;
    if (pref === 'L') it = shuf(L.filter(x => x.band === band && !used.has(x.id) && !items.some(y => y.audioGroup === x.audioGroup)), 'gl' + n)[0];
    if (!it) it = shuf(R.filter(x => x.band === band && !used.has(x.id)), 'gr' + n)[0];
    if (it) { used.add(it.id); items.push(it); }
  });
  return items;
}
function stageGateway(){
  const items = pickGateway(); S.gwIds = items.map(i => i.id); S.opt = buildOrders(items, S.seed + ':gw', S.opt);
  items.forEach(i => push({k:'v2', id:i.id, stage:'gw'}));
}
function stageQuick(){
  const gwItems = S.gwIds.map(id => Object.assign({}, ITEM(id), {audioReady:true}));
  EN.setGw(gwItems);
  let route = EN.E.gatewayRoute(S.gw, 0); const cap = CFG[S.age].cap; if (cap && ROUTES.indexOf(route) > ROUTES.indexOf(cap)) route = cap; S.route = route;
  const plan = QPLAN[route], L = LIST(), R = READ(), used = new Set(S.gwIds), seenScen = new Set(S.gwIds.map(i => (ITEM(i) || {}).scenarioKey).filter(Boolean)), out = [];
  LV.forEach(band => { if (!plan[band]) return;
    const rd = [], ls = [];
    shuf(R.filter(x => x.band === band && !used.has(x.id)), 'qr' + band).forEach(x => { if (rd.length < plan[band][0] && !(x.scenarioKey && seenScen.has(x.scenarioKey))) { rd.push(x); used.add(x.id); if (x.scenarioKey) seenScen.add(x.scenarioKey); } });
    const groups = shuf([...new Set(L.filter(x => x.band === band && !used.has(x.id)).map(x => x.audioGroup))], 'qg' + band);
    groups.forEach(g => { L.filter(x => x.audioGroup === g && !used.has(x.id)).forEach(x => { if (ls.length < plan[band][1]) { ls.push(x); used.add(x.id); } }); });
    const mix = []; while (rd.length || ls.length) { if (rd.length) mix.push(rd.shift()); if (ls.length) { const g = ls[0].audioGroup; while (ls.length && ls[0].audioGroup === g) mix.push(ls.shift()); } }
    out.push(...mix);
  });
  S.qIds = out.map(i => i.id); S.opt = buildOrders(out, S.seed + ':q', S.opt);
  out.forEach(i => push({k:'v2', id:i.id, stage:'quick'}));
}
function estimate(){   /* reads quick (+gateway) evidence; skills that were not measured are reported as such */
  if (!EN || !S.route) return null;
  const recs = S.quick, r = EN.E.computeQuickResult(recs, S.route), all = Object.assign({}, S.gw, S.quick);
  const n = sec => Object.values(all).filter(x => x.section === sec && x.evidenceEligible !== false).length;
  const nq = sec => Object.values(recs).filter(x => x.section === sec && x.evidenceEligible !== false).length;
  const bandOf = id => (ITEM(id) || {}).band;
  return {res:r, nR:n('Reading'), nL:n('Listening'), qR:nq('Reading'), qL:nq('Listening'), measuredR:nq('Reading') >= 4, measuredL:nq('Listening') >= 4};
}
function stageGram(){
  const est = estimate(); let lo = 'A2'; if (est) { const ranks = []; if (est.measuredR) ranks.push(est.res.readingRank); if (est.measuredL) ranks.push(est.res.listeningRank); if (ranks.length) lo = ranks.sort((a, b) => LV.indexOf(a) - LV.indexOf(b))[0]; }
  const c = Math.max(0, Math.min(4, LV.indexOf(lo))); const bands = [c - 1, c, c + 1].map(i => LV[Math.max(0, Math.min(4, i))]);
  const take = {}; bands.forEach(b => take[b] = (take[b] || 0) + 2);
  Object.entries(take).forEach(([b, n]) => shuf(B.grammar.filter(g => g.band === b), 'g' + b).slice(0, n).forEach(g => push({k:'gram', id:g.id, band:g.band, flip:EN.E.hashString(S.seed + g.id) % 2})));
}
function stageDict(){
  const est = estimate(), r = Math.min(2, Math.max(0, S.vrung)), n = CFG[S.age].dict;
  const pool = []; catsFor(S.age).forEach(cat => (B.vocab[cat] || []).forEach(w => { if (w.tier <= r && w.en.length >= 3 && /^[a-z ]+$/.test(w.en) && !S.used.includes(w.en) && hasAudio(w.en)) pool.push(w); }));
  shuf(pool, 'dict').slice(0, n).forEach(w => push({k:'dict', word:w.en, hu:w.hu}));
}
function bandNow(){ const est = estimate(); if (!est) return 'A1'; const ranks = []; if (est.measuredR) ranks.push(est.res.readingRank); if (est.measuredL) ranks.push(est.res.listeningRank); return ranks.length ? ranks.sort((a, b) => LV.indexOf(a) - LV.indexOf(b))[0] : 'A1'; }
function stageWrite(){
  if (S.age === '7-10') { const k = shuf(Object.keys(B.scenes), 'ws')[0]; push({k:'write', scene:k}); return; }
  const b = bandNow(), cands = B.prompts.write.filter(p => p.hasAudio && (LV.indexOf(p.band) <= LV.indexOf(b) + 1)), p = shuf(cands.length ? cands : B.prompts.write, 'wp')[0]; push({k:'write', prompt:p.text});
}
function stageSpeak(){
  const b = S.age === '4-6' ? 'A1' : bandNow(), cands = B.prompts.speak.filter(p => p.hasAudio && LV.indexOf(p.band) <= LV.indexOf(b) + 1);
  const bandPool = cands.filter(p => p.band === b), p1 = shuf(bandPool.length ? bandPool : cands, 'sp1')[0];
  push({k:'speak', prompt:p1.text, n:1});
  if (S.age !== '4-6') { const p2 = shuf(cands.filter(p => p.text !== p1.text && LV.indexOf(p.band) >= LV.indexOf(p1.band)), 'sp2')[0]; if (p2) push({k:'speak', prompt:p2.text, n:2}); }
}
function stageSelf(){ push({k:'self'}); }
const BUILD = {scene:stageScene, vocab:stageVocab, gateway:stageGateway, quick:stageQuick, gram:stageGram, dict:stageDict, write:stageWrite, speak:stageSpeak, self:stageSelf};
function nextStage(){
  for (;;) {
    if (S.vb > 0) { S.vb--; const blk = S.q.filter(x => x.k === 'vocab').slice(-3).map(x => S.res[x.uid]).filter(x => x && !x.audioUnavailable), ok = blk.filter(x => x.c === 1).length; S.vrung = ok >= 2 ? Math.min(2, S.vrung + 1) : Math.max(0, S.vrung - (ok === 0 && blk.length === 3 ? 1 : 0)); vocabBlock(); if (S.i < S.q.length) return; continue; }
    if (S.si >= S.stages.length) { S.phase = 'result'; stopAudio(); return; }
    const name = S.stages[S.si++]; BUILD[name](); if (S.i < S.q.length) return;
  }
}
/* R05.28 navigation. peek = an EARLIER question shown read-only (its saved answer is kept and cannot be changed, so scoring and routing stay as they were). The browser Back button steps through the same questions
   instead of leaving the page: every new question adds one history entry. Refresh and pause keep every answer (saved on this device) and resume at the current question. */
let peek = null;
const viewIdx = () => peek !== null ? peek : S.i;
function peekStep(d){ stopAudio(); halt(); const n = viewIdx() + d; peek = (n >= S.i) ? null : Math.max(0, n); render(); }
function advance(){ stopAudio(); halt(); peek = null; S.i++; if (S.i >= S.q.length) nextStage(); save(); try { history.pushState({ind:S.i, run:1}, ''); } catch(e){} render(); }
window.addEventListener('popstate', e => { if (S.phase !== 'run' || S.paused || !(e.state && typeof e.state.ind === 'number')) return; stopAudio(); halt(); peek = e.state.ind >= S.i ? null : e.state.ind; render(); });
function begin(){ S.phase = 'run'; S.stages = CFG[S.age].stages.slice(); S.si = 0; S.q = []; S.i = 0; peek = null; nextStage(); save(); try { history.replaceState({ind:0, run:1}, ''); } catch(e){} render(); }

/* ---------- Mini (scripted guidance, one line per screen) ---------- */
const mini = txt => h('div', {class:'ind-mini'}, h('img', {src:A.href('shared/img/mini-avatar.png'), alt:'Mini', width:54, height:54}), h('p', {}, txt));
const MINI = {
  lang: () => t('Hi, I am Mini! First choose the language for my instructions. The English questions stay in English.', 'Szia, Mini vagyok! Előbb válaszd ki, milyen nyelven olvasod az útmutatót. Az angol kérdések angolul maradnak.'),
  age: () => t('How old are you? I will pick tasks that suit you. Younger children: please ask a grown-up to sit with you.', 'Hány éves vagy? Olyan feladatokat adok, amik neked valók. Kisebb gyerekeknek: kérj meg egy felnőttet, hogy üljön melléd.'),
  intro: () => t('Take your time. If something is too hard, just try your best and carry on. There is no pass or fail.', 'Ráérsz. Ha valami nehéz, próbáld meg, és menj tovább. Nincs bukás és nincs átmenés.'),
  scene: () => t('Press Listen, then touch that thing in the picture.', 'Nyomd meg a Meghallgatom gombot, aztán érintsd meg a képen azt, amit hallottál.'),
  vocab: () => t('Press Listen, then choose the picture that matches the word.', 'Nyomd meg a Meghallgatom gombot, aztán válaszd ki a szóhoz illő képet.'),
  listening: () => t('Press Listen. You can listen again. Then choose the best answer.', 'Nyomd meg a Meghallgatom gombot. Újra is hallgathatod. Aztán válaszd ki a legjobb választ.'),
  reading: () => t('Read the text, then choose the best answer.', 'Olvasd el a szöveget, aztán válaszd ki a legjobb választ.'),
  gram: () => t('Choose the sentence that is correct English.', 'Válaszd ki azt a mondatot, amelyik helyes angolul.'),
  dict: () => t('Listen to the word and type it. Spelling counts a little, so do your best.', 'Hallgasd meg a szót, és gépeld be. A helyesírás számít egy kicsit, de a legjobbat nyújtsd.'),
  write: () => t('Write a few sentences in English. Nobody marks this on the spot; it is saved only on this device.', 'Írj néhány mondatot angolul. Ezt itt senki nem javítja ki azonnal; csak ezen az eszközön marad meg.'),
  speak: () => t('Listen to the question, press Record and answer out loud in English. Your recording stays on this device.', 'Hallgasd meg a kérdést, nyomd meg a Felvétel gombot, és válaszolj angolul hangosan. A felvétel csak ezen az eszközön marad.'),
  self: () => t('Last step: tell me what you feel you can do. This does not change your level.', 'Az utolsó lépés: mondd meg, mit érzel, mit tudsz. Ez nem változtatja meg a szintedet.'),
  result: () => t('Well done! Here is where I would start. It is an estimate, not an exam result.', 'Ügyes vagy! Itt kezdenék. Ez becslés, nem vizsgaeredmény.')
};

/* ---------- screens ---------- */
function frame(...kids){ root.replaceChildren(...kids.flat().filter(Boolean)); window.scrollTo(0, 0); }
const langBtns = () => h('div', {class:'ind-lang'}, [['hu','Magyar'],['en','English']].map(([l, n]) => h('button', {type:'button', class:'ind-btn big' + (lang() === l ? '' : ' alt'), 'aria-pressed':String(lang() === l), 'data-lang':l, onclick:() => { A.setLang(l); S.lang = l; save(); render(); }}, n)));
function screenLang(){
  frame(h('div', {class:'ind-card'}, h('span', {class:'ind-note'}, 'Angolon'), h('h1', {}, 'English level check · Angol szintfelmérő'), h('p', {class:'ind-lead'}, 'Magyar / English'), langBtns(), mini(MINI.lang()),
    h('p', {}, h('span', {'data-chrisler-chip':'assessment-start'})),
    h('div', {class:'ind-foot'}, h('button', {type:'button', class:'ind-btn big', id:'ind-go-age', onclick:() => { S.phase = 'age'; save(); render(); }}, t('Continue', 'Tovább') + ' →'))));
  try { A.chrisler && A.chrisler.chips && A.chrisler.chips(); } catch(e){}
}
function screenAge(){
  frame(h('div', {class:'ind-card'}, h('h1', {}, t('How old are you?', 'Hány éves vagy?')), mini(MINI.age()),
    h('div', {class:'ind-choices'}, AGES.map(([k, l]) => h('button', {type:'button', class:'ind-opt' + (S.age === k ? ' sel' : ''), 'data-age':k, 'aria-pressed':String(S.age === k), onclick:() => { S.age = k; save(); render(); }}, l + (k === '4-6' ? t(' · with a grown-up', ' · felnőttel') : '')))),
    h('div', {class:'ind-foot'}, h('button', {type:'button', class:'ind-btn alt', onclick:() => { S.phase = 'lang'; save(); render(); }}, '← ' + t('Back', 'Vissza')), h('button', {type:'button', class:'ind-btn big', id:'ind-go-intro', disabled:!S.age, onclick:() => { S.phase = 'intro'; save(); render(); }}, t('Continue', 'Tovább') + ' →'))));
}
function introText(){
  const a = S.age, ln = [];
  if (a === '4-6') ln.push(t('A grown-up sits next to the child. The grown-up helps with the buttons, not with the answers.', 'Egy felnőtt ül a gyerek mellett. A felnőtt a gombokban segít, a válaszokban nem.'), t('About 8 minutes. The child listens, touches pictures and says one answer out loud.', 'Kb. 8 perc. A gyerek hallgat, képeket érint meg, és egy választ hangosan is mond.'), t('Nothing needs reading. There is no level for this age, only a picture of what the child knows.', 'Olvasni nem kell. Ennél a korosztálynál nincs szint, csak kép arról, mit tud a gyerek.'));
  else if (a === '7-10') ln.push(t('About 15 minutes. You will listen, touch pictures, read short texts, type words and say one answer.', 'Kb. 15 perc. Hallgatsz, képeket érintesz meg, rövid szövegeket olvasol, szavakat gépelsz, és egy választ hangosan is mondasz.'), t('A grown-up can sit with you for the buttons. Answer the questions on your own.', 'Egy felnőtt melletted ülhet a gombokhoz. A kérdésekre egyedül válaszolj.'));
  else ln.push(t('About 25 minutes. You will listen, read, choose, type, write a short text and answer two questions out loud.', 'Kb. 25 perc. Hallgatsz, olvasol, választasz, gépelsz, rövid szöveget írsz, és két kérdésre hangosan válaszolsz.'), t('The tasks get harder when you do well and easier when you find them difficult.', 'A feladatok nehezebbek lesznek, ha jól megy, és könnyebbek, ha nehéz.'));
  ln.push(t('Please answer on your own. Do not use a translator or AI. You do not need an account or a password.', 'Kérlek, egyedül válaszolj. Ne használj fordítót vagy mesterséges intelligenciát. Fiók és jelszó nem kell.'));
  ln.push(SEC ? t('Your name, writing, recordings and result stay on this device. To mark each answer, the page sends only which option you chose, with no name, and nothing is stored on our side. You can stop and come back later.', 'A neved, az írásod, a felvételeid és az eredményed ezen az eszközön marad. A válaszok kiértékeléséhez az oldal csak azt küldi el, melyik lehetőséget választottad, név nélkül, és nálunk semmi nem tárolódik. Megállhatsz, és később folytathatod.') : t('Everything stays on this device. Nothing is sent anywhere. You can stop and come back later.', 'Minden ezen az eszközön marad. Semmit nem küldünk el sehova. Megállhatsz, és később folytathatod.'));
  ln.push(t('The questions are in English, because English is what we are checking. The result is an estimate to help you start, not an official certificate.', 'A kérdések angolul vannak, mert az angolt nézzük. Az eredmény becslés, ami segít elindulni; nem hivatalos bizonyítvány.'));
  return ln;
}
function screenIntro(){
  frame(h('div', {class:'ind-card'}, h('h1', {}, t('Before we start', 'Mielőtt elkezdjük')), mini(MINI.intro()), h('ul', {class:'ind-lead'}, introText().map(x => h('li', {}, x))),
    h('div', {class:'ind-foot'}, h('button', {type:'button', class:'ind-btn alt', onclick:() => { S.phase = 'age'; save(); render(); }}, '← ' + t('Back', 'Vissza')), h('button', {type:'button', class:'ind-btn big', id:'ind-go-check', onclick:() => { S.phase = 'check'; save(); render(); }}, t('I understand', 'Értem') + ' →'))));
}
function screenCheck(){
  const any = hasAudio('Welcome. This is a short English check. Listen carefully and do your best.') || SOUND_CHECK_WORDS.some(en => hasAudio(en));
  const status = h('p', {class:'ind-note', id:'ind-audio-status', role:'status'});
  frame(h('div', {class:'ind-card'}, h('h1', {}, t('Can you hear me?', 'Hallasz engem?')), mini(t('Turn the sound on. Press the button. You should hear one English word.', 'Kapcsold be a hangot. Nyomd meg a gombot. Egy angol szót kell hallanod.')),
    ins(INS.welcome), h('div', {class:'ind-audio'}, h('button', {type:'button', class:'ind-btn big', id:'ind-test-sound', onclick:() => { const w = SOUND_CHECK_WORDS.map(en => ({ en })).find(x => hasAudio(x.en)); if (!w || !say(w.en)) status.textContent = t('No recording is available here. You can still continue; tasks that need sound will be skipped.', 'Itt nincs elérhető felvétel. Folytathatod, de a hangot igénylő feladatok kimaradnak.'); else status.textContent = t('Playing a recording of Chrisler.', 'Chrisler felvétele szól.'); }}, '🔊 ' + t('Listen', 'Meghallgatom')), status),
    h('div', {class:'ind-foot'}, h('button', {type:'button', class:'ind-btn alt', onclick:() => { S.phase = 'intro'; save(); render(); }}, '← ' + t('Back', 'Vissza')), h('button', {type:'button', class:'ind-btn big', id:'ind-start', onclick:() => begin()}, t('I heard it. Start', 'Hallottam. Kezdjük') + ' →'))));
}
function progressBar(){
  const stageN = S.stages.length || 1, frac = Math.min(1, (S.si - 1 + (S.q.length ? S.i / Math.max(1, S.q.length) : 0)) / stageN);
  return h('div', {class:'ind-top'}, h('div', {class:'ind-bar', role:'progressbar', 'aria-valuemin':0, 'aria-valuemax':100, 'aria-valuenow':Math.round(frac * 100), 'aria-label':t('Progress', 'Haladás')}, h('i', {style:'width:' + Math.round(frac * 100) + '%'})),
    h('button', {type:'button', class:'ind-btn alt', id:'ind-pause', style:'min-height:44px;padding:6px 14px', onclick:() => { stopAudio(); halt(); S.paused = true; save(); screenPaused(); }}, '⏸ ' + t('Pause', 'Szünet')));
}
function screenPaused(){
  frame(h('div', {class:'ind-card'}, h('h1', {}, t('Paused', 'Szünet')), h('p', {class:'ind-lead'}, t('Your answers are saved on this device only. You can close this page and come back later on the same device and browser.', 'A válaszaid csak ezen az eszközön vannak elmentve. Bezárhatod az oldalt, és később ugyanezen az eszközön és böngészőben folytathatod.')),
    h('div', {class:'ind-foot'}, h('button', {type:'button', class:'ind-btn big', id:'ind-resume', onclick:() => { S.paused = false; save(); render(); }}, t('Continue', 'Folytatás') + ' →'), h('button', {type:'button', class:'ind-btn alt', id:'ind-erase', onclick:() => { if (confirm(t('Delete my answers and recordings from this device?', 'Törlöd a válaszaimat és a felvételeimet erről az eszközről?'))) { reset(); render(); } }}, t('Delete my data', 'Adataim törlése')))));
}
const answered = tk => !!S.res[tk.uid];
function setRes(tk, r){ S.res[tk.uid] = r; save(); }
const INS = {welcome:'Welcome. This is a short English check. Listen carefully and do your best.', listen:'Listen to the recording. Then choose the best answer. You can listen again if you need to.', read:'Read the text. Then choose the best answer.',
  tapPicture:'Listen to the word. Then tap the right picture.', tapScene:'Listen to the word. Then tap that thing in the big picture.', type:'Listen to the word. Then type it.', write:'Now write a few sentences in English. Take your time.',
  speak:'Now you will speak. Listen to the question, press record, and answer in English.', ready:'Press record when you are ready. Press stop when you have finished.', done:'Well done. You have finished. Let us look at your result.'};
const ins = text => { if (!hasAudio(text)) return null; const st = h('span', {class:'ind-note', role:'status'}); return h('div', {class:'ind-audio ind-ins'}, h('button', {type:'button', class:'ind-btn alt', 'data-ins':'1', onclick:() => { st.textContent = say(text, () => { st.textContent = ''; }) ? t('Playing…', 'Szól…') : ''; }}, '🔊 ' + t('Instruction', 'Útmutatás')), st); };
function footer(tk, opts){ opts = opts || {}; const done = answered(tk) || opts.skippable;
  const back = viewIdx() > 0 ? h('button', {type:'button', class:'ind-btn alt', id:'ind-prev', onclick:() => peekStep(-1)}, '← ' + t('Previous', 'Előző')) : null;
  return h('div', {class:'ind-foot'}, back, h('button', {type:'button', class:'ind-btn big', id:'ind-next', disabled:peek === null && !answered(tk), onclick:() => peek !== null ? peekStep(1) : advance()}, t('Next', 'Tovább') + ' →'),
    opts.skip ? h('button', {type:'button', class:'ind-btn alt', id:'ind-skip', onclick:opts.skip}, opts.skipLabel || t('Skip', 'Kihagyom')) : null); }
const heard = task => S.played['verified:' + task.uid] === 1;
function skipUnavailableAudio(task, item){
  if (task.k === 'v2' && task.stage === 'gw') {
    const used = new Set(S.q.filter(q => q.k === 'v2').map(q => q.id));
    const replacement = shuf(READ().filter(q => q.band === item.band && !used.has(q.id)), 'fallback:' + item.id)[0];
    if (replacement) {
      S.gwIds = S.gwIds.map(id => id === item.id ? replacement.id : id);
      task.id = replacement.id;
      S.opt = buildOrders([replacement], S.seed + ':gw', S.opt);
      save();
      stopAudio();
      render();
      return;
    }
  }
  setRes(task, {c:null, audioUnavailable:true});
  advance();
}
function listenBtn(text, task, item){
  const status = h('span', {class:'ind-note', role:'status'});
  const skip = h('button', {type:'button', class:'ind-btn alt', style:'display:none', 'data-skip-unavailable':'1',
    onclick:() => skipUnavailableAudio(task, item)}, t('Continue without this recording', 'Folytatás a felvétel nélkül'));
  const failed = () => {
    if (!status.isConnected) return;
    status.textContent = t('This recording could not play. Try again or continue without it.', 'Nem sikerült lejátszani a felvételt. Próbáld újra, vagy folytasd nélküle.');
    if (task && !answered(task) && !heard(task)) skip.style.removeProperty('display');
  };
  const completed = () => {
    if (!status.isConnected) return;
    status.textContent = '';
    skip.style.display = 'none';
    if (!task || heard(task)) return;
    S.played['verified:' + task.uid] = 1;
    save();
    document.querySelectorAll('#ind-task [data-locked]').forEach(control => {
      control.disabled = false;
      control.removeAttribute('aria-disabled');
      control.removeAttribute('data-locked');
    });
  };
  const play = () => {
    const track = item && itemTrack(item);
    status.textContent = t('Playing…', 'Szól…');
    if (!(track ? AU().playTrack(track, completed, failed) : text && say(text, completed, failed))) failed();
  };
  return h('div', {class:'ind-audio'}, h('button', {type:'button', class:'ind-btn', 'data-listen':'1', onclick:play}, '🔊 ' + t('Listen', 'Meghallgatom')), status, skip);
}
function taskScene(tk){
  const sc = B.scenes[tk.scene], target = sc.objs.find(o => o.en === tk.target), r = S.res[tk.uid];
  const locked = !r && !heard(tk);
  const img = h('img', {src:A.href('test/independent/' + sc.img), alt:t('A picture to look at', 'Egy kép, amit nézned kell'), draggable:'false'}), box = h('div', {class:'ind-scene', role:'button', tabindex:0, 'data-locked':locked ? '1' : null, 'aria-disabled':locked ? 'true' : null, 'aria-label':t('Touch the thing you heard', 'Érintsd meg, amit hallottál')}, img);
  if (r) box.append(h('i', {class:'dot', style:`left:${r.px}%;top:${r.py}%`}));
  const tap = (px, py) => { if (answered(tk) || !heard(tk)) return; let best = null, bd = 1e9; const ar = img.naturalHeight / Math.max(1, img.naturalWidth) || .66; sc.objs.forEach(o => { const d = Math.hypot(px - o.x, (py - o.y) * ar); if (d < bd) { bd = d; best = o; } });
    const ok = best && best.en === target.en && bd <= 13 ? 1 : 0; setRes(tk, {c:ok, px, py, pick:best && bd <= 13 ? best.en : null}); render(); };
  box.onclick = e => { const b = img.getBoundingClientRect(); tap((e.clientX - b.left) / b.width * 100, (e.clientY - b.top) / b.height * 100); };
  box.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(50, 50); } };
  return [mini(MINI.scene()), ins(INS.tapScene), listenBtn(target.en, tk), box, r && !r.audioUnavailable ? h('p', {class:'ind-note', role:'status'}, '✓ ' + t('Saved', 'Mentve')) : null, footer(tk)];
}
function taskVocab(tk){
  const r = S.res[tk.uid], locked = !r && !heard(tk);
  return [mini(MINI.vocab()), ins(INS.tapPicture), listenBtn(tk.word, tk), h('div', {class:'ind-choices'}, tk.opts.map(p => h('button', {type:'button', class:'ind-opt pic' + (r && r.pick === p ? ' sel' : ''), 'data-pic':p, disabled:!!r || locked, 'data-locked':locked ? '1' : null, 'aria-label':t('Picture', 'Kép'), onclick:() => { setRes(tk, {c:p === tk.pic ? 1 : 0, pick:p}); render(); } }, p))), footer(tk)];
}
function taskV2(tk){
  const item = ITEM(tk.id), rec = (tk.stage === 'gw' ? S.gw : S.quick)[item.id], listening = item.section === 'Listening';
  const opts = EN.E.presentedOptions(item, S.opt), locked = listening && !heard(tk) && !answered(tk);
  return [mini(listening ? MINI.listening() : MINI.reading()), ins(listening ? INS.listen : INS.read), listening ? listenBtn(item.script, tk, item) : h('div', {class:'ind-stim', lang:'en'}, item.stimulusText),
    h('h2', {lang:'en'}, item.prompt), h('div', {class:'ind-choices one', role:'group'}, opts.map(o => h('button', {type:'button', class:'ind-opt' + (rec && rec.optionId === o.id ? ' sel' : ''), 'data-opt':o.id, lang:'en', disabled:answered(tk) || locked, 'data-locked':locked ? '1' : null, onclick:async () => { const store = tk.stage === 'gw' ? S.gw : S.quick, stage = tk.stage === 'gw' ? 'gateway' : 'quick';
      if (SEC) { if (ansBusy) return; ansBusy = true; const r = await ask(item.id, o.id); ansBusy = false; if (!r) { ansErr = true; render(); return; } ansErr = false;
        const shadow = Object.assign({}, item, {audioReady:true, options:item.options.map(x => Object.assign({}, x, {score:x.id === o.id ? r.s : 0, classification:x.id === o.id ? r.c : 'INCORRECT'}))}); EN.E.recordFirstResponse(store, shadow, o.id, stage); }
      else EN.E.recordFirstResponse(store, Object.assign({}, item, {audioReady:true}), o.id, stage);
      S.res[tk.uid] = {c:store[item.id].score}; save(); render(); }}, h('b', {}, o.displayLabel), o.text))),
    ansErr ? h('p', {class:'ind-note', role:'alert'}, t('The answer could not be checked. Check your connection and tap it again.', 'A választ nem sikerült ellenőrizni. Ellenőrizd a kapcsolatot, és koppints rá újra.')) : null,
    locked ? h('p', {class:'ind-note'}, t('Press Listen first to unlock the answers.', 'Előbb nyomd meg a Meghallgatom gombot, így nyílnak meg a válaszok.')) : null, footer(tk)];
}
function taskGram(tk){
  const g = B.grammar.find(x => x.id === tk.id), r = S.res[tk.uid];
  if (SEC) return [mini(MINI.gram()), g.s.map((sent, n) => h('button', {type:'button', class:'ind-opt' + (r && r.pick === n ? ' sel' : ''), lang:'en', disabled:!!r, onclick:async () => { if (ansBusy) return; ansBusy = true; const a = await ask(g.id, n); ansBusy = false; if (!a) { ansErr = true; render(); return; } ansErr = false; setRes(tk, {c:a.s, pick:n}); render(); }}, h('b', {}, 'AB'[n]), sent)).reduce((box, b) => (box.append(b), box), h('div', {class:'ind-choices one'})), ansErr ? h('p', {class:'ind-note', role:'alert'}, t('The answer could not be checked. Check your connection and tap it again.', 'A választ nem sikerült ellenőrizni. Ellenőrizd a kapcsolatot, és koppints rá újra.')) : null, footer(tk)];
  const right = {s:g.right, ok:1}, wrong = {s:g.wrong, ok:0}, ord = tk.flip ? [wrong, right] : [right, wrong];
  return [mini(MINI.gram()), h('div', {class:'ind-choices one'}, ord.map((o, n) => h('button', {type:'button', class:'ind-opt' + (r && r.pick === n ? ' sel' : ''), lang:'en', 'data-ok':o.ok, disabled:!!r, onclick:() => { setRes(tk, {c:o.ok, pick:n}); render(); }}, h('b', {}, 'AB'[n]), o.s))), footer(tk)];
}
const lev = (a, b) => { const d = Array.from({length:a.length + 1}, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1)); return d[a.length][b.length]; };
function taskDict(tk){
  const r = S.res[tk.uid], locked = !r && !heard(tk), inp = h('input', {class:'ind-in', id:'ind-type', type:'text', lang:'en', autocomplete:'off', autocapitalize:'off', autocorrect:'off', spellcheck:'false', 'aria-label':t('Type the word you heard', 'Gépeld be a hallott szót'), value:r?.text ?? '', disabled:!!r || locked, 'data-locked':locked ? '1' : null});
  const ok = () => { const v = nrm(inp.value); if (!v) return; const d = lev(v, nrm(tk.word)); setRes(tk, {c:d === 0 ? 1 : d === 1 ? .5 : 0, text:inp.value.slice(0, 40)}); render(); };
  inp.onkeydown = e => { if (e.key === 'Enter') ok(); };
  return [mini(MINI.dict()), ins(INS.type), listenBtn(tk.word, tk), inp, h('p', {}, h('button', {type:'button', class:'ind-btn alt', id:'ind-save-type', disabled:!!r || locked, 'data-locked':locked ? '1' : null, onclick:ok}, t('Save answer', 'Válasz mentése'))), r && !r.audioUnavailable ? h('p', {class:'ind-note', role:'status'}, '✓ ' + t('Saved', 'Mentve')) : null, footer(tk, {skip:r ? null : () => { setRes(tk, {c:0, skipped:1}); render(); }})];
}
function taskWrite(tk){
  const r = S.wr[tk.uid] || '', ta = h('textarea', {class:'ind-ta', id:'ind-write', lang:'en', 'aria-label':t('Your text', 'A szöveged'), spellcheck:'false'}, r), wc = h('p', {class:'ind-note', id:'ind-wc'});
  const upd = () => { const n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0; wc.textContent = n + ' ' + t('words', 'szó'); S.wr[tk.uid] = ta.value.slice(0, 4000); save(); };
  ta.oninput = upd; setTimeout(upd, 0);
  const prompt = tk.scene ? h('div', {}, h('div', {class:'ind-scene', style:'cursor:default;max-width:520px'}, h('img', {src:A.href('test/independent/' + B.scenes[tk.scene].img), alt:t('A picture to write about', 'Egy kép, amiről írhatsz')})), h('h2', {}, t('Write one or two sentences about the picture, in English.', 'Írj egy-két mondatot a képről angolul.'))) : h('div', {}, h('h2', {lang:'en'}, tk.prompt), hasAudio(tk.prompt) ? listenBtn(tk.prompt) : null, h('p', {class:'ind-note'}, t('Answer in English, in two to five sentences.', 'Válaszolj angolul, két-öt mondatban.')));
  return [mini(MINI.write()), ins(INS.write), prompt, ta, wc, h('p', {class:'ind-note'}, h('span', {class:'ind-tag rec'}, t('Saved for review · not scored', 'Átnézésre elmentve · nem pontozott'))),
    h('div', {class:'ind-foot'}, h('button', {type:'button', class:'ind-btn big', id:'ind-next', onclick:() => { const txt = ta.value.trim(); setRes(tk, {c:null, w:txt ? txt.split(/\s+/).length : 0, skipped:txt ? 0 : 1}); advance(); }}, (ta.value.trim() ? t('Next', 'Tovább') : t('Skip', 'Kihagyom')) + ' →'))];
}
function halt(){ try { if (mr && mr.state !== 'inactive') mr.stop(); } catch(e){} try { stream && stream.getTracks().forEach(x => x.stop()); } catch(e){} clearInterval(recTimer); mr = null; stream = null; }
function taskSpeak(tk){
  const r = S.res[tk.uid], st = h('p', {class:'ind-note', id:'ind-rec-status', role:'status'}), box = h('div', {class:'ind-rec'});
  const mimeOk = typeof MediaRecorder !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
  const showSaved = async () => { const blob = await dbGet(tk.uid); box.replaceChildren(); if (blob && blob.blob) { const url = URL.createObjectURL(blob.blob); box.append(h('audio', {controls:true, src:url, id:'ind-play-rec'}), h('button', {type:'button', class:'ind-btn alt', id:'ind-rerec', onclick:() => { setRes(tk, null); delete S.res[tk.uid]; save(); render(); }}, t('Record again', 'Újra felveszem'))); } };
  async function start(){
    st.textContent = '';
    try { stream = await navigator.mediaDevices.getUserMedia({audio:true}); S.micOk = true; }
    catch(e){ S.micOk = false; setRes(tk, {c:null, denied:1, why:e && e.name}); st.textContent = (e && e.name === 'NotFoundError') ? t('No microphone was found. Speaking will be marked "not assessed".', 'Nem található mikrofon. A beszéd „nem értékelt” lesz.') : t('The microphone is not allowed. Speaking will be marked "not assessed". You can allow it in the browser and try again.', 'A mikrofon nincs engedélyezve. A beszéd „nem értékelt” lesz. A böngészőben engedélyezheted, és újra próbálhatod.'); render(); return; }
    const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'].find(m => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '', chunks = []; const t0 = Date.now();
    mr = type ? new MediaRecorder(stream, {mimeType:type}) : new MediaRecorder(stream); mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    mr.onstop = async () => { const blob = new Blob(chunks, {type:mr && mr.mimeType || type || 'audio/webm'}); stream && stream.getTracks().forEach(x => x.stop()); await dbPut(tk.uid, {blob, mime:blob.type, ms:Date.now() - t0}); setRes(tk, {c:null, rec:1, ms:Date.now() - t0, bytes:blob.size}); S.rec[tk.uid] = {ms:Date.now() - t0, mime:blob.type}; save(); render(); };
    mr.start(); setRes(tk, null); delete S.res[tk.uid]; st.replaceChildren(h('span', {class:'ind-dotrec'}), ' ' + t('Recording… press Stop when you have finished.', 'Felvétel… nyomd meg a Stop gombot, ha végeztél.'));
    box.replaceChildren(h('button', {type:'button', class:'ind-btn big', id:'ind-stop', onclick:() => { try { mr.stop(); } catch(e){} }}, '⏹ ' + t('Stop', 'Stop')));
  }
  if (!r && mimeOk) box.append(h('button', {type:'button', class:'ind-btn big', id:'ind-record', onclick:start}, '⏺ ' + t('Record', 'Felvétel')));
  if (!mimeOk && !r) { st.textContent = t('This browser cannot record. Speaking will be marked "not assessed".', 'Ez a böngésző nem tud felvenni. A beszéd „nem értékelt” lesz.'); }
  if (r && r.rec) showSaved();
  if (r && r.denied) st.textContent = t('Speaking: not assessed (no microphone permission).', 'Beszéd: nem értékelt (nincs mikrofonengedély).');
  return [mini(MINI.speak()), ins(INS.speak), h('h2', {lang:'en'}, tk.prompt), hasAudio(tk.prompt) ? listenBtn(tk.prompt) : null, ins(INS.ready), box, st, h('p', {class:'ind-note'}, h('span', {class:'ind-tag rec'}, t('Recorded for review · not scored · stays on this device', 'Átnézésre felvéve · nem pontozott · ezen az eszközön marad'))),
    footer(tk, {skip:r ? null : () => { setRes(tk, {c:null, skipped:1}); advance(); }, skipLabel:t('Skip speaking', 'Beszéd kihagyása')})];
}
const SELF = [['listening', 'I can understand people talking slowly about everyday things.', 'Meg tudom érteni, ha lassan beszélnek a mindennapi dolgokról.'], ['reading', 'I can read a short article and understand the main idea.', 'Egy rövid cikket el tudok olvasni, és megértem a lényeget.'], ['speaking', 'I can talk about my day and my plans.', 'Tudok beszélni a napomról és a terveimről.'], ['writing', 'I can write an email or a short message.', 'Tudok e-mailt vagy rövid üzenetet írni.'], ['vocabulary', 'I know the words I need for everyday life.', 'Ismerem a mindennapokhoz szükséges szavakat.'], ['grammar', 'I can use different tenses correctly most of the time.', 'Az igeidőket legtöbbször helyesen használom.']];
function taskSelf(tk){
  const cur = S.self || {};
  return [mini(MINI.self()), SELF.map(([k, en, hu]) => h('div', {class:'ind-card', style:'padding:12px'}, h('p', {style:'margin:0 0 6px'}, t(en, hu)), h('div', {class:'ind-choices', style:'margin:4px 0'}, [[0, 'Not yet', 'Még nem'], [1, 'With help', 'Segítséggel'], [2, 'Yes', 'Igen']].map(([v, e, hh]) => h('button', {type:'button', class:'ind-opt' + (cur[k] === v ? ' sel' : ''), 'data-self':k + v, onclick:() => { S.self[k] = v; save(); if (Object.keys(S.self).length === SELF.length) S.res[tk.uid] = {c:null}; save(); render(); }}, t(e, hh)))))),
    h('div', {class:'ind-foot'}, h('button', {type:'button', class:'ind-btn big', id:'ind-next', onclick:() => { setRes(tk, {c:null}); advance(); }}, t('See my result', 'Eredmény megtekintése') + ' →'))];
}
const TASKS = {scene:taskScene, vocab:taskVocab, v2:taskV2, gram:taskGram, dict:taskDict, write:taskWrite, speak:taskSpeak, self:taskSelf};
function screenRun(){
  const tk = S.q[viewIdx()]; if (!tk) { peek = null; nextStage(); save(); return render(); }
  frame(progressBar(), peek !== null ? h('p', {class:'ind-note', id:'ind-peek', role:'status'}, t('You are looking at an earlier question. Your answer is saved and cannot be changed.', 'Egy korábbi kérdést nézel. A válaszod el van mentve, és nem módosítható.')) : null, h('div', {class:'ind-card', id:'ind-task', 'data-kind':tk.k}, TASKS[tk.k](tk)));
}

/* ---------- result ---------- */
const pct = (a, n) => n ? Math.round(100 * a / n) : null;
function results(){
  const measurable = S.q.filter(x => !S.res[x.uid]?.audioUnavailable);
  const R = measurable.filter(x => x.k === 'vocab'), G = measurable.filter(x => x.k === 'gram'), D = measurable.filter(x => x.k === 'dict'), SC = measurable.filter(x => x.k === 'scene'), W = measurable.filter(x => x.k === 'write'), SP = measurable.filter(x => x.k === 'speak');
  const sum = L => L.reduce((a, x) => a + ((S.res[x.uid] && S.res[x.uid].c) || 0), 0), cnt = L => L.filter(x => S.res[x.uid] && !S.res[x.uid].skipped).length;
  const est = (S.route ? estimate() : null);
  const out = {age:S.age, v:S.id, level:null, rows:[], est};
  /* level */
  if (S.age === '4-6') out.level = {kind:'none'};
  else if (est) { const ranks = []; if (est.measuredR) ranks.push(est.res.readingRank); if (est.measuredL) ranks.push(est.res.listeningRank);
    if (!ranks.length) out.level = {kind:'insufficient'};
    else { ranks.sort((a, b) => LV.indexOf(a) - LV.indexOf(b)); const lo = ranks[0], hi = ranks[ranks.length - 1]; out.level = {kind:'est', lo, hi, adv:est.res.advancedRangeDetected && ranks.length === 2, clear:lo === hi && ranks.length === 2, onlyReading:ranks.length === 1}; } }
  /* skill rows */
  const row = (key, label, type, detail, score) => out.rows.push({key, label, type, detail, score});
  const lis = est ? {n:est.qL, ok:Object.values(S.quick).filter(x => x.section === 'Listening').reduce((a, x) => a + x.score, 0)} : {n:0, ok:0};
  const rea = est ? {n:est.qR, ok:Object.values(S.quick).filter(x => x.section === 'Reading').reduce((a, x) => a + x.score, 0)} : {n:0, ok:0};
  const listenCeiling = ['A1','A2','B1','B2','C1'].filter(b => LB.items.some(i => i.band === b && hasItemAudio(i))).pop() || null;
  if (S.age !== '4-6') {
    row('listening', t('Listening', 'Hallás utáni értés'), est && est.measuredL ? 'auto' : 'none', est && est.measuredL ? t(`${lis.ok} of ${lis.n} correct · up to ${est.res.listeningRank}${listenCeiling && listenCeiling !== 'C1' ? t(' (recordings for harder levels are not ready yet)', ' (a nehezebb szintek felvételei még nincsenek kész)') : ''}`, `${lis.ok} / ${lis.n} helyes · legfeljebb ${est.res.listeningRank}${listenCeiling && listenCeiling !== 'C1' ? ' (a nehezebb szintek felvételei még nincsenek kész)' : ''}`) : t('Not measured: the recordings for the listening questions are not ready yet.', 'Nem mértük: a hallás utáni kérdések felvételei még nincsenek kész.'));
    row('reading', t('Reading', 'Olvasás'), est && est.measuredR ? 'auto' : 'none', est ? t(`${rea.ok} of ${rea.n} correct · estimate ${est.res.readingRank}`, `${rea.ok} / ${rea.n} helyes · becslés: ${est.res.readingRank}`) : '–');
  }
  if (R.length) row('vocab', t('Vocabulary (recognizing words)', 'Szókincs (szavak felismerése)'), 'auto', t(`${sum(R)} of ${R.length} correct · highest group reached: ${['first words','everyday words','wider words'][S.vrung]}`, `${sum(R)} / ${R.length} helyes · elért csoport: ${['első szavak','mindennapi szavak','szélesebb szókincs'][S.vrung]}`));
  if (SC.length) row('scenes', t('Listening to single words (pictures)', 'Egyes szavak hallás utáni értése (képek)'), 'auto', t(`${sum(SC)} of ${SC.length} found`, `${sum(SC)} / ${SC.length} megtalálva`));
  if (D.length) row('spelling', t('Spelling words you hear', 'Hallott szavak helyesírása'), 'auto', t(`${sum(D)} of ${cnt(D)} correct (a one-letter slip counts as half)`, `${sum(D)} / ${cnt(D)} helyes (egy betű eltérés fél pont)`));
  if (G.length) row('grammar', t('Grammar (choose the correct sentence)', 'Nyelvtan (válaszd a helyes mondatot)'), 'auto', t(`${sum(G)} of ${G.length} correct · guessing alone gives about ${Math.round(G.length / 2)}`, `${sum(G)} / ${G.length} helyes · találgatással kb. ${Math.round(G.length / 2)} jön ki`));
  if (W.length) { const r = S.res[W[0].uid]; row('writing', t('Writing', 'Írás'), r && r.w ? 'rec' : 'none', r && r.w ? t(`${r.w} words saved on this device. It needs a person to read it; it has no score.`, `${r.w} szó elmentve ezen az eszközön. Embernek kell elolvasnia; nincs pontszáma.`) : t('Not done.', 'Nem készült el.')); }
  if (SP.length) { const n = SP.filter(x => S.res[x.uid] && S.res[x.uid].rec).length; row('speaking', t('Speaking', 'Beszéd'), n ? 'rec' : 'none', n ? t(`${n} recording${n > 1 ? 's' : ''} saved on this device. It needs a person to listen; it has no score.`, `${n} felvétel elmentve ezen az eszközön. Embernek kell meghallgatnia; nincs pontszáma.`) : t('Not assessed (no recording).', 'Nem értékelt (nincs felvétel).')); }
  if (S.age !== '4-6' && Object.keys(S.self || {}).length) { const v = Object.values(S.self), y = v.filter(x => x === 2).length, w = v.filter(x => x === 1).length; row('self', t('What you told me you can do', 'Amit te mondtál, hogy tudsz'), 'self', t(`You said yes to ${y} of ${v.length} statements and "with help" to ${w}. This does not change your level.`, `${v.length} állításból ${y}-ra igent, ${w}-ra „segítséggel” választ mondtál. Ez nem változtatja meg a szintedet.`)); }
  row('pron', t('Pronunciation and real conversation', 'Kiejtés és valódi beszélgetés'), 'none', t('Not assessed. A person needs to listen and talk with you.', 'Nem értékeltük. Ehhez embernek kell meghallgatnia és beszélgetnie veled.'));
  out.vocabScore = R.length ? sum(R) / R.length : null; out.gramScore = G.length ? sum(G) / G.length : null; out.rScore = rea.n ? rea.ok / rea.n : null; out.lScore = lis.n ? lis.ok / lis.n : null; out.dScore = D.length ? sum(D) / D.length : null;
  out.missed = [].concat(R.filter(x => S.res[x.uid] && S.res[x.uid].c === 0).map(x => ({en:x.word, hu:x.hu})), D.filter(x => S.res[x.uid] && S.res[x.uid].c === 0).map(x => ({en:x.word, hu:x.hu}))).filter(x => x.hu);
  return out;
}
const TAGNAME = {auto:['AUTO-SCORED', 'AUTOMATIKUSAN PONTOZVA'], rec:['RECORDED FOR REVIEW', 'ÁTNÉZÉSRE ELMENTVE'], self:['SELF-REPORTED', 'SAJÁT BECSLÉS'], none:['NOT ASSESSED', 'NEM ÉRTÉKELT']};
function levelBlock(o){
  const L = o.level;
  if (!L || L.kind === 'none') return h('div', {}, h('h1', {}, t('Your picture and word check', 'A kép- és szókincs-felmérésed')), h('p', {class:'ind-lead'}, t('For this age there is no level. This shows what the child recognized when listening and touching pictures. Recognizing is a good start; it is not the same as speaking or reading.', 'Ennél a korosztálynál nincs szint. Ez azt mutatja, mit ismert fel a gyerek hallás és képek alapján. A felismerés jó kezdet, de nem ugyanaz, mint a beszéd vagy az olvasás.')));
  if (L.kind === 'insufficient') return h('div', {}, h('h1', {}, t('Not enough evidence for a level', 'Nincs elég adat a szinthez')), h('p', {class:'ind-lead'}, t('The listening recordings are not ready and there were too few reading answers. Your skill table below shows what we could measure.', 'A hallás utáni felvételek még nincsenek kész, és kevés olvasási válasz született. Az alábbi táblázat mutatja, amit mérni tudtunk.')));
  const name = L.adv ? t('B2 or above', 'B2 vagy felette') : (L.lo === L.hi ? L.lo : L.lo + '–' + L.hi), key = L.lo.toLowerCase();
  const capNote = CFG[S.age].cap ? t(`This version of the check for your age group goes up to ${CFG[S.age].cap === 'A2' ? 'B1' : 'C1'}. A higher level is possible.`, `A korcsoportodnak szóló változat legfeljebb ${CFG[S.age].cap === 'A2' ? 'B1' : 'C1'} szintig mér. Magasabb szint is lehetséges.`) : null;
  return h('div', {}, h('p', {class:'ind-note'}, t('Your estimated starting level', 'A becsült kiindulási szinted')), h('div', {class:'ind-level', id:'ind-level'}, name), h('p', {class:'ind-lead'}, A.t ? A.t('lvl.' + key) : ''),
    h('p', {class:'ind-note'}, (L.onlyReading ? t('This estimate uses reading only, because the listening recordings are not ready yet. ', 'Ez a becslés csak az olvasásra épül, mert a hallás utáni felvételek még nincsenek kész. ') : '') + (L.clear ? t('Your reading and listening agree.', 'Az olvasásod és a hallás utáni értésed egyezik.') : (!L.onlyReading ? t('Your reading and listening are at different points, so this is a range.', 'Az olvasásod és a hallás utáni értésed nem ugyanott tart, ezért ez egy sáv.') : ''))), capNote ? h('p', {class:'ind-note'}, capNote) : null);
}
function recsBlock(o){
  const out = [], R = window.AngolonRecommendations, lo = o.level && o.level.kind === 'est' ? o.level.lo : 'A1';
  const lessons = (PICK[lo] || PICK.A1).map(id => (window.ANGOLON_INDEX && ANGOLON_INDEX.lessons || []).find(l => l.id === id)).filter(Boolean);
  const weak = [['vocab', o.vocabScore, R && R.resources.words, t('Practice words', 'Szavak gyakorlása')], ['reading', o.rScore, R && R.resources.lab, t('Reading practice', 'Olvasásgyakorlás')], ['listening', o.lScore, R && R.resources.sound, t('Sound Lab: listening and sounds', 'Hanglabor: hallás és hangok')], ['grammar', o.gramScore, R && R.resources.fixit, t('Mistake Library: fix the error', 'Hibatár: javítsd a hibát')], ['spelling', o.dScore, R && R.resources.sound, t('Sound Lab: sounds and spelling', 'Hanglabor: hangok és helyesírás')]].filter(x => x[1] != null && x[3] && x[2]).sort((a, b) => a[1] - b[1]).slice(0, 2);
  const items = [];
  if (lessons.length) items.push(h('div', {class:'ind-card'}, h('h2', {}, t('Start with these lessons', 'Kezdd ezekkel a leckékkel')), h('p', {}, lessons.slice(0, 3).map(l => h('a', {class:'ind-btn alt', href:A.href(l.href)}, l.title)))));
  if (weak.length) items.push(h('div', {class:'ind-card'}, h('h2', {}, t('Practice what to strengthen', 'Gyakorold, amit erősíteni érdemes')), h('p', {}, weak.map(w => h('a', {class:'ind-btn alt', href:A.href(w[2].href)}, w[3])))));
  const words = (o.missed || []).slice(0, 8).map(x => x.en.replace(/[|=&]/g, ' ') + '=' + x.hu.replace(/[|=&]/g, ' ')).join('|');
  const q = new URLSearchParams(); q.set('title', t('My first Angolon practice', 'Az első Angolon gyakorlásom')); if (words) q.set('words', words); if (lessons.length) q.set('lessons', lessons.map(l => l.id).join(','));
  items.push(h('div', {class:'ind-card'}, h('h2', {}, 'Angolon Plus'), h('p', {}, t('Make a personal practice page from your result. It contains no name and nothing about you except the words and lessons.', 'Készíts személyes gyakorlóoldalt az eredményedből. Nem tartalmaz nevet, csak a szavakat és a leckéket.')), h('a', {class:'ind-btn', id:'ind-plus', href:A.href('plus/practice.html') + '?' + q.toString()}, t('Open my practice page', 'Saját gyakorlóoldalam megnyitása')), h('a', {class:'ind-btn alt', href:A.href('plus/')}, t('About Angolon Plus', 'Az Angolon Plusról'))));
  const flow = o.level && o.level.kind === 'est' && LV.indexOf(o.level.lo) >= 2 && o.level.clear;
  items.push(h('div', {class:'ind-card'}, h('h2', {}, t('How to study', 'Hogyan tanulj')), h('p', {}, flow ? t('Suggestion: Flow (stories, conversation and bigger tasks), because your results are steady at this level.', 'Javaslat: Flow (történetek, beszélgetés és nagyobb feladatok), mert az eredményeid ezen a szinten egyenletesek.') : t('Suggestion: Straight (one clear step at a time), then move to Flow when it feels easy.', 'Javaslat: Straight (egyszerre egy világos lépés), aztán válts Flow-ra, ha könnyűnek érzed.')), h('a', {class:'ind-btn alt', href:A.href('learn/')}, t('Open Learn', 'Tanulás megnyitása'))));
  return items;
}
function exportData(o){ return {schema:'angolon.independent-result.v1', created:new Date().toISOString(), note:'Estimated starting level from an unvalidated practice diagnostic. Not a CEFR certificate. No personal data.', ageGroup:S.age, language:lang(), level:o.level, skills:o.rows.map(r => ({skill:r.key, evidence:r.type, detail:r.detail})), writing:Object.entries(S.wr || {}).map(([k, v]) => ({task:k, text:v})), recordings:Object.keys(S.rec || {}) }; }
function screenResult(){
  const o = results();
  const dl = (name, data, type) => { const u = URL.createObjectURL(new Blob([data], {type})); const a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1500); };
  frame(h('div', {class:'ind-card', id:'ind-result'}, mini(MINI.result()), ins(INS.done), levelBlock(o),
    h('table', {class:'ind-table'}, h('thead', {}, h('tr', {}, h('th', {}, t('Skill', 'Készség')), h('th', {}, t('What we found', 'Mit találtunk')), h('th', {}, t('How it was measured', 'Hogyan mértük')))), h('tbody', {}, o.rows.map(r => h('tr', {'data-skill':r.key}, h('td', {}, r.label), h('td', {}, r.detail), h('td', {}, h('span', {class:'ind-tag ' + r.type}, TAGNAME[r.type][lang() === 'en' ? 0 : 1])))))),
    h('p', {class:'ind-note'}, t('This is a practice diagnostic that has not been validated. It is not a CEFR certificate and not a school grade. Multiple-choice questions cannot show how well you speak or write.', 'Ez egy még nem validált gyakorló diagnosztika. Nem CEFR-bizonyítvány és nem iskolai jegy. A feleletválasztós kérdések nem mutatják meg, milyen jól beszélsz vagy írsz.'))),
    recsBlock(o),
    h('div', {class:'ind-card'}, h('h2', {}, t('Your data', 'Az adataid')), h('p', {class:'ind-note'}, (SEC ? t('Your result, writing and recordings are saved on this device only. Only the option you chose for each question was sent, without your name, to be marked; nothing is stored. If you want someone to read your writing or listen to your speaking, save the files below and give them to your teacher yourself.', 'Az eredményed, az írásod és a felvételeid csak ezen az eszközön vannak elmentve. Kérdésenként csak a választott lehetőséget küldtük el kiértékelésre, név nélkül; semmi nem tárolódik. Ha azt szeretnéd, hogy valaki elolvassa az írásod vagy meghallgassa a beszéded, mentsd el az alábbi fájlokat, és te magad add át a tanárodnak.') : t('Everything is saved on this device only. Nothing has been sent. If you want someone to read your writing or listen to your speaking, save the files below and give them to your teacher yourself.', 'Minden csak ezen az eszközön van. Semmit nem küldtünk el. Ha azt szeretnéd, hogy valaki elolvassa az írásod vagy meghallgassa a beszéded, mentsd el az alábbi fájlokat, és te magad add át a tanárodnak.'))),
      h('button', {type:'button', class:'ind-btn alt', id:'ind-save-file', onclick:() => dl('angolon-english-check.json', JSON.stringify(exportData(o), null, 2), 'application/json')}, t('Save my result as a file', 'Eredmény mentése fájlba')),
      h('button', {type:'button', class:'ind-btn alt', onclick:() => window.print()}, t('Print', 'Nyomtatás')),
      h('button', {type:'button', class:'ind-btn alt', id:'ind-save-rec', onclick:async () => { for (const k of Object.keys(S.rec || {})) { const r = await dbGet(k); if (r && r.blob) dl('angolon-recording-' + k.replace(/[^a-z0-9]+/gi, '-') + '.' + (/mp4/.test(r.mime) ? 'm4a' : /ogg/.test(r.mime) ? 'ogg' : 'webm'), r.blob, r.mime); } }}, t('Save my recordings', 'Felvételeim mentése')),
      h('button', {type:'button', class:'ind-btn alt', id:'ind-delete', onclick:() => { if (confirm(t('Delete my answers and recordings from this device?', 'Törlöd a válaszaimat és a felvételeimet erről az eszközről?'))) { reset(); render(); } }}, t('Delete my data', 'Adataim törlése'))));
}
function screenResume(){
  frame(h('div', {class:'ind-card'}, h('h1', {}, t('Welcome back', 'Üdv újra')), h('p', {class:'ind-lead'}, t('You have an unfinished check on this device. Would you like to continue?', 'Van egy befejezetlen felmérésed ezen az eszközön. Folytatod?')),
    h('div', {class:'ind-foot'}, h('button', {type:'button', class:'ind-btn big', id:'ind-continue', onclick:() => { S.paused = false; save(); render(); }}, t('Continue', 'Folytatás') + ' →'), h('button', {type:'button', class:'ind-btn alt', id:'ind-restart', onclick:() => { reset(); render(); }}, t('Start again', 'Újrakezdem')))));
}
let resumeAsked = false;
function render(){
  if (!EN) { frame(h('p', {}, '…')); return; }
  if (S.phase === 'run' && !resumeAsked) { resumeAsked = true; if (S.i > 0 || S.si > 1) return screenResume(); }
  if (S.paused && S.phase === 'run') return screenPaused();
  ({lang:screenLang, age:screenAge, intro:screenIntro, check:screenCheck, run:screenRun, result:screenResult}[S.phase] || screenLang)();
}
async function init(){
  S = load() || blank();
  if (S.phase === 'lang' && !S.age && S.lang) {}
  window.addEventListener('angolon:lang', () => { if (EN) render(); });
  window.addEventListener('pagehide', () => { stopAudio(); halt(); });
  window.__indep = {state:() => S, ready:false};
  try { EN = await loadEngine(); } catch(e){ frame(h('div', {class:'ind-card'}, h('h1', {}, t('Sorry', 'Elnézést')), h('p', {}, t('The check could not start. Please try again.', 'A felmérés nem tudott elindulni. Próbáld újra.')), h('button', {type:'button', class:'ind-btn big', id:'ind-retry', onclick:() => location.reload()}, t('Try again', 'Újra')))); return; }
  try { await (AU() && AU().ready); } catch(e){}
  window.__indep.ready = true; render();
}
const go = () => init();
if (A && A.root !== undefined && document.readyState !== 'loading') setTimeout(go, 0); else window.addEventListener('angolon:ready', go, {once:true});
})();
