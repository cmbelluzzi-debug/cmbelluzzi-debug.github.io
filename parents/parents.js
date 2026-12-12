/* Parent introduction + recovered Angolon Prime questionnaires (static version).
   Answers are kept ONLY in this browser (localStorage "angolon.parentq") until the parent chooses to email, copy or print them.
   Nothing is sent automatically; there is no server. No child name is asked for (the original portal matched names on a server). */
(function(){
  const A = window.Angolon, Q = window.PRIME_Q; if (!A || !Q) return;
  const KEY = 'angolon.parentq';
  let data = {}; try { data = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch(e){}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch(e){} };
  const $ = id => document.getElementById(id);
  const INT = {
    eng:{lessons:['AP-C-01','AP-G-01','AP-C-02'], link:['make/','nav.make']},
    build:{lessons:['AP-B-01','AP-C-03','AP-B-BL3'], link:['make/','nav.make']},
    tech:{lessons:['AP-D-02','AP-B-BL2','AP-B-BL4'], link:['make/','nav.make']},
    games:{lessons:['AP-E-02','AP-D-01'], link:['worlds/','nav.worlds']},
    stories:{lessons:['AP-E-02','AP-A-02'], link:['create/','nav.create']},
    art:{lessons:['AP-D-01','AP-X-01'], link:['create/','nav.create']},
    music:{lessons:['AP-A-02'], link:['create/','nav.create']},
    sport:{lessons:['AP-C-01','AP-G-01'], link:['camps/','nav.camps']},
    nature:{lessons:['AP-B-01'], link:['flowpoint/','nav.flowpoint']},
    biz:{lessons:['AP-F-01','AP-B-BL5'], link:['plus/','nav.plus']},
    travel:{lessons:['AP-A-01','AP-A-02'], link:['words/','nav.words']},
    people:{lessons:['AP-E-02','AP-A-02'], link:['flowpoint/','nav.flowpoint']}
  };
  const LEVELS = ['A1','A2','B1','B2','C1'];
  function qBlock(def, prefix, box){
    box.innerHTML = '';
    def.questions.forEach((q, i) => {
      const id = prefix + q.key, wrap = document.createElement('div'); wrap.style.margin = '0 0 16px';
      wrap.innerHTML = `<label for="${id}">${i+1}. <span data-q="${q.key}"></span></label><textarea id="${id}" rows="3"></textarea>`;
      const ta = wrap.querySelector('textarea'); ta.value = data[id] || ''; ta.placeholder = A.t('parents.skip');
      ta.addEventListener('input', () => { data[id] = ta.value; save(); });
      box.append(wrap);
    });
  }
  function texts(){
    const L = A.lang();
    const P = Q.parent, St = Q.student;
    $('pq-title').textContent = L === 'hu' ? P.titleHu : P.titleEn; $('pq-intro').textContent = L === 'hu' ? P.introHu : P.introEn;
    $('sq-title').textContent = L === 'hu' ? St.titleHu : St.titleEn; $('sq-intro').textContent = L === 'hu' ? St.introHu : St.introEn;
    document.querySelectorAll('#pq-questions [data-q]').forEach(s => { const q = P.questions.find(x => x.key === s.dataset.q); s.textContent = L === 'hu' ? q.hu : q.en; });
    document.querySelectorAll('#sq-questions [data-q]').forEach(s => { const q = St.questions.find(x => x.key === s.dataset.q); s.textContent = L === 'hu' ? q.hu : q.en; });
    document.querySelectorAll('#pq textarea').forEach(t => t.placeholder = A.t('parents.skip'));
    levelLine(); recs();
  }
  function level(){ try { return localStorage.getItem('angolon.level') || data.level || ''; } catch(e){ return data.level || ''; } }
  function levelLine(){
    const lv = level(); $('level-line').textContent = lv ? A.t('parents.level.have', {level: lv}) : A.t('parents.level.none');
    const pick = $('level-pick'); pick.innerHTML = '';
    LEVELS.forEach(l => { const lab = document.createElement('label'); lab.innerHTML = `<input type="radio" name="lv" value="${l}"${l===lv?' checked':''}> ${l}`;
      lab.querySelector('input').onchange = () => { data.level = l; save(); try { localStorage.setItem('angolon.level', l); } catch(e){} levelLine(); recs(); }; pick.append(lab); });
  }
  function chosen(){ return [...document.querySelectorAll('input[name=int]:checked')].map(i => i.value); }
  function recs(){
    const out = $('rec-out'); out.innerHTML = '';
    const IDX = (window.ANGOLON_INDEX || {lessons: []}).lessons; const ints = chosen(); const lv = level();
    const ids = []; ints.forEach(k => (INT[k] || {lessons: []}).lessons.forEach(id => { if (!ids.includes(id)) ids.push(id); }));
    if (!ints.length) { out.innerHTML = `<div class="note">${A.esc(A.t('parents.rec.none'))}</div>`; return; }
    const card = (href, title, text, tag) => `<a class="card" href="${A.href(href)}"><span class="tag ${tag[0]}">${A.esc(tag[1])}</span><h3>${A.esc(title)}</h3><p>${A.esc(text)}</p><span class="go">${A.esc(A.t('ui.open'))}</span></a>`;
    let html = '';
    if (!lv) html += card('test/', A.t('nav.test'), A.t('parents.rec.test'), ['ok', A.t('parents.rec.first')]);
    ids.slice(0, 5).forEach(id => { const l = IDX.find(x => x.id === id); if (l) html += card(l.href, l.title, l.subtitle || '', ['', A.t('parents.rec.lesson') + ' · ' + (l.cefr || '')]); });
    const seen = new Set(); ints.forEach(k => { const lk = (INT[k] || {}).link; if (lk && !seen.has(lk[0])) { seen.add(lk[0]); html += card(lk[0], A.t(lk[1]), A.t('parents.rec.area'), ['demo', A.t('parents.rec.project')]); } });
    html += card('words/', 'Angolon Words', A.t('parents.rec.words'), ['', A.t('nav.words')]);
    out.innerHTML = html;
  }
  function summary(){
    const L = A.lang(), lines = ['Angolon — ' + (L === 'hu' ? 'Szülői és diák kérdőív' : 'Parent and student questionnaire'), ''];
    const add = (def, prefix) => { lines.push('== ' + (L === 'hu' ? def.titleHu : def.titleEn) + ' =='); def.questions.forEach(q => { const v = (data[prefix + q.key] || '').trim(); if (v) { lines.push('• ' + (L === 'hu' ? q.hu : q.en)); lines.push('  ' + v); } }); lines.push(''); };
    add(Q.parent, 'p_'); add(Q.student, 's_');
    const ints = chosen().map(k => A.t('int.' + k)); if (ints.length) lines.push((L === 'hu' ? 'Érdeklődés: ' : 'Interests: ') + ints.join(', '));
    if (level()) lines.push((L === 'hu' ? 'Angol szint (becslés): ' : 'English level (estimate): ') + level());
    return lines.join('\n');
  }
  function init(){
    qBlock(Q.parent, 'p_', $('pq-questions')); qBlock(Q.student, 's_', $('sq-questions'));
    document.querySelectorAll('input[name=int]').forEach(i => { i.checked = (data.int || []).includes(i.value); i.onchange = () => { data.int = chosen(); save(); recs(); }; });
    texts(); window.addEventListener('angolon:lang', texts);
    const email = (A.config.contact || {}).email; const mb = $('b-mail');
    if (email) mb.onclick = () => { location.href = 'mailto:' + email + '?subject=' + encodeURIComponent(A.t('parents.mail.subject')) + '&body=' + encodeURIComponent(summary().slice(0, 1800)); };
    else { mb.disabled = true; mb.title = A.t('ui.notConfigured'); }
    $('b-copy').onclick = e => A.copy(summary(), e.currentTarget);
    $('b-print').onclick = () => print();
    $('b-clear').onclick = () => { if (confirm(A.t('parents.send.clear.q'))) { data = {}; save(); try{localStorage.removeItem(KEY);}catch(e){} location.reload(); } };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.Angolon.parentQ = {summary};
})();
