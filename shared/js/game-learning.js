/* Angolon Game Learning: the shared educational layer for Angolon games (see docs/games/GAME_LEARNING_STANDARD.md).
   - Teaching targets and library exercises come from window.ANGOLON_GAME_TARGETS (generated from the Mistake Library).
   - A game tags an activity with a target only when the activity genuinely practises it (justified in the game's learning.json).
   - Typed corrections are checked leniently by rules, never by exact string match alone.
   - Results stay in this browser (localStorage 'angolon.game.learning.v1'). Nothing is sent anywhere, no CEFR level is computed,
     and nothing here touches the assessment system or My Progress. */
(function(){
  const KEY = 'angolon.game.learning.v1', D = window.ANGOLON_GAME_TARGETS || {targets:{}, exercises:{}};
  const A = window.Angolon;
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch(e){ return {}; } };
  const write = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch(e){} };
  const el = (tag, attrs, ...kids) => { const n = document.createElement(tag); for (const k in (attrs || {})) { const v = attrs[k]; if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v); } kids.flat().forEach(c => { if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(c)); }); return n; };
  const legacyNorm = s => String(s || '').toLowerCase().replace(/[‘’`´]/g, "'").replace(/[“”]/g, '"').replace(/[.!?,;:]+$/g, '').replace(/\s+/g, ' ').trim();
  const norm = s => (window.AngolonAnswer ? window.AngolonAnswer.key(s) : legacyNorm(s));
  const cleanIn = s => (window.AngolonAnswer ? window.AngolonAnswer.clean(s) : String(s || ''));
  const words = s => norm(s).replace(/[^\p{L}\p{N}' ]/gu, ' ').split(/\s+/).filter(Boolean);

  const GL = {
    version: 1,
    target: tid => D.targets[tid] ? Object.assign({id: tid, href: GL.practiceHref(tid)}, D.targets[tid]) : null,
    exercise: id => D.exercises[id] || null,
    practiceHref: tid => (A && A.href ? A.href('learn/textbook/') : '../learn/textbook/') + '#/fixit/t-' + tid,
    /* Result memory per game: {targetId: {ok, miss}} */
    record(game, tid, ok){ if (!D.targets[tid]) return; const all = read(); const g = all[game] = all[game] || {}; const t = g[tid] = g[tid] || {ok:0, miss:0}; ok ? t.ok++ : t.miss++; write(all); },
    summary(game){ const g = read()[game] || {}; return Object.keys(g).filter(t => D.targets[t]).map(t => Object.assign({}, GL.target(t), g[t])); },
    reset(game){ const all = read(); delete all[game]; write(all); },
    /* Targets worth revisiting: first those with misses, then others practised. Max n. */
    practiceList(game, n){ return GL.summary(game).sort((a, b) => (b.miss > 0) - (a.miss > 0) || b.miss - a.miss).slice(0, n || 3); },
    norm,
    /* Lenient check of a typed correction.
       item = {model, accept?:[full sentences], must?:[regex strings], mustNot?:[regex strings], text (the faulty original)}
       Passes when no forbidden pattern remains, every required pattern is present, and enough of the sentence is preserved. */
    check(input, item){
      input = cleanIn(input);
      const n = norm(input); if (!n) return {ok:false, why:'empty'};
      const accepts = [item.model].concat(item.accept || []).map(norm);
      if (accepts.includes(n)) return {ok:true};
      for (const r of item.mustNot || []) if (new RegExp(r, 'i').test(input)) return {ok:false, why:'forbidden'};
      for (const r of item.must || []) if (!new RegExp(r, 'i').test(input)) return {ok:false, why:'missing'};
      const have = new Set(words(input)), want = words(item.model); const kept = want.filter(w => have.has(w)).length;
      if (want.length && kept / want.length < 0.7) return {ok:false, why:'changed'};
      return {ok:(item.must || []).length > 0 || (item.mustNot || []).length > 0 ? true : false};
    },
    /* Renders a "fix the wording" step. opts: {game, items:[{id, target, text, model, accept, must, mustNot, note}], tr, intro, onDone(results)}
       Each item allows two tries, then shows the model sentence so the story never blocks. */
    renderFix(opts){
      const tr = opts.tr || ((en) => en), items = opts.items, results = [];
      const box = el('div', {class:'gl-fix'}); let i = 0;
      const show = () => {
        box.replaceChildren(); if (i >= items.length) { opts.onDone && opts.onDone(results); return; }
        const it = items[i]; let tries = 0;
        const input = el('textarea', {class:'gl-in', rows:'3', 'aria-label':tr('Rewrite the sentence correctly','Írd át helyesen a mondatot'), autocomplete:'off', autocapitalize:'off', spellcheck:'false'}, it.text);
        const fb = el('p', {class:'gl-fb', role:'status', 'aria-live':'polite'});
        const go = el('button', {type:'button', class:'btn btn-teal gl-go'}, tr('Check','Ellenőrzés'));
        const finish = ok => {
          GL.record(opts.game, it.target, ok && tries <= 1); results.push({id:it.id, target:it.target, ok, tries});
          input.disabled = true; go.replaceWith(el('button', {type:'button', class:'btn btn-teal gl-go', onclick:() => { i++; show(); }}, i + 1 < items.length ? tr('Next line','Következő sor') : tr('File the statement','Nyilatkozat lezárása')));
        };
        go.addEventListener('click', () => {
          if (input.disabled) return; tries++; const r = GL.check(input.value, it);
          if (r.ok) { fb.className = 'gl-fb ok'; fb.textContent = tr('Good. That reads correctly.','Jó. Ez helyesen hangzik.'); input.value = input.value.trim(); finish(true); showNote(); }
          else if (tries >= 2) { fb.className = 'gl-fb bad'; fb.textContent = tr('A clearer version: ','Egy jobb változat: ') + it.model; finish(false); showNote(); }
          else { fb.className = 'gl-fb bad'; fb.textContent = tr('Something still sounds wrong. Read it aloud and try once more.','Még mindig valami nem stimmel. Olvasd fel hangosan, és próbáld meg még egyszer.'); }
        });
        input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go.click(); } });
        const note = el('p', {class:'gl-note', hidden:true});
        const showNote = () => { const t = GL.target(it.target); note.hidden = false; note.replaceChildren(el('b', {}, tr('Language note: ','Nyelvi megjegyzés: ')), (it.note || (t && t.point) || ''), t ? [' ', el('a', {href:t.href}, tr('Practise this','Gyakorold ezt'))] : null); };
        box.append(el('div', {class:'mp-bar', 'aria-hidden':'true'}, el('i', {style:'width:' + Math.round(100 * (i + 1) / items.length) + '%'})),
          el('p', {class:'gl-count'}, tr('Line ','Sor ') + (i + 1) + '/' + items.length), opts.intro && i === 0 ? el('p', {}, opts.intro) : null,
          el('label', {class:'gl-lab'}, tr('Edit this line of the statement:','Javítsd ezt a sort a nyilatkozatban:'), input), go, fb, note);
        input.focus({preventScroll:true});
      };
      show(); return box;
    }
  };
  window.AngolonGameLearning = GL;
})();
