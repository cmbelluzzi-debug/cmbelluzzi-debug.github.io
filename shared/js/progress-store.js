/* Angolon progress store: schema angolon.progress.v1 (version 1), same-origin localStorage, one learner per browser profile.
   evaluations {date, scores{Comprehension,Fluency,Grammar,Vocabulary,Pronunciation: null|int 0-10}, feedback}; ielts {date, skill, band(0-9 step .5), source}; activities {date,title,note}; goal {date,target}.
   Teacher entries are NOT authenticated and the data is not private from other users of the device. No student data ships with the site. No automatic bands. */
(function(){
  const K = 'angolon.progress.v1', SKILLS = ['Comprehension','Fluency','Grammar','Vocabulary','Pronunciation'], BANDS = ['Speaking','Writing','Listening','Reading'], SOURCES = ['Practice estimate','Mock estimate','Teacher estimate','Official result'];
  const blank = () => ({version:1, evaluations:[], ielts:[], activities:[], goal:{date:'', target:null}});
  const dateOK = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
  const num = (n, max, step = 1) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= max && Number.isInteger(Math.round(n / step * 1e6) / 1e6);
  const str = (s, max) => typeof s === 'string' && s.length <= max;
  function validate(x){
    if (!x || x.version !== 1 || !['evaluations','ielts','activities'].every(k => Array.isArray(x[k]) && x[k].length <= 5000) || !x.goal || !(x.goal.date === '' || dateOK(x.goal.date)) || !(x.goal.target === null || (num(x.goal.target, 9, .5) && x.goal.target >= 1))) throw Error('Invalid backup');
    if (!x.evaluations.every(e => e && dateOK(e.date) && str(e.feedback, 4000) && e.scores && SKILLS.every(k => e.scores[k] === null || (num(e.scores[k], 10) && Number.isInteger(e.scores[k]))))) throw Error('Invalid evaluation record');
    if (!x.ielts.every(e => e && dateOK(e.date) && BANDS.includes(e.skill) && num(e.band, 9, .5) && SOURCES.includes(e.source))) throw Error('Invalid IELTS record');
    if (x.reports !== undefined && (!Array.isArray(x.reports) || x.reports.length > 200 || !x.reports.every(r => r && typeof r.id === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(r.id) && dateOK(r.date) && Number.isInteger(r.rev) && r.rev >= 1 && JSON.stringify(r).length < 20000))) throw Error('Invalid results report record');
    if (!x.activities.every(e => e && dateOK(e.date) && str(e.title, 200) && str(e.note, 4000))) throw Error('Invalid activity record');
    return x;
  }
  function load(){ let raw = null; try { raw = localStorage.getItem(K); } catch(e){ return {state:blank(), error:'Browser storage is unavailable; export any new records before leaving.'}; }
    if (!raw) return {state:blank()}; try { return {state:validate(JSON.parse(raw))}; } catch(e){ return {state:blank(), error:'Stored data is not in the expected format; it was not changed. Export or clear it deliberately.', corrupt:true}; } }
  function save(next){ validate(next); localStorage.setItem(K, JSON.stringify(next)); return next; }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /* append with duplicate prevention; returns {state, added} */
  function add(kind, rec){
    const {state, corrupt} = load(); if (corrupt) throw Error('Existing progress data is not recognised; nothing was changed.');
    const dup = state[kind].some(x => same(x, rec)) || (kind === 'activities' && state.activities.some(a => a.date === rec.date && a.title === rec.title));
    if (dup) return {state, added:false}; const next = Object.assign({}, state, {[kind]: [...state[kind], rec]}); save(next); return {state:next, added:true};
  }
  /* Student results reports (schema angolon.student-report.v1, sanitised by /results/). Same id: a higher revision replaces, an equal or lower one is ignored. Each report also records its five teacher scores as a normal evaluation (existing duplicate rules). */
  function addReport(rep){
    const {state, corrupt} = load(); if (corrupt) throw Error('Existing progress data is not recognised; nothing was changed.');
    const list = (state.reports || []).slice(); const i = list.findIndex(r => r.id === rep.id);
    if (i >= 0 && list[i].rev >= rep.rev) return {state, added:false, replaced:false};
    const prevRep = i >= 0 ? list[i] : null; if (i >= 0) list[i] = rep; else list.push(rep); list.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
    const prev = prevRep, old = prev ? {date:prev.date, scores:prev.scores, feedback:prev.feedback} : null;
    let next = Object.assign({}, state, {reports:list, evaluations:old ? state.evaluations.filter(e => !same(e, old)) : state.evaluations}); save(next);
    const ev = {date:rep.date, scores:Object.assign({}, rep.scores), feedback:rep.feedback}; const r = add('evaluations', ev); return {state:r.state, added:i < 0, replaced:i >= 0, evaluationAdded:r.added};
  }
  window.AngolonProgress = {K, SKILLS, addReport, BANDS, SOURCES, blank, validate, load, save, add, dateOK};
})();
