/* Assessment-to-learning mapping. Pure functions, no network, no persistence. Consumes exports from the early-learner and diagnostic
   pages plus explicit teacher verdicts keyed by item id (incorrect | partial | correct). Links are site-root relative: resolve with Angolon.href().
   Unanswered or pending-review items are never treated as errors. At most three priorities, each with evidence ids. Lesson suitability is thematic. */
(function(root){
  const base = 'learn/textbook/index.html#/';
  const lesson = id => ({kind:'lesson', id, href: base + 'lesson/' + id});
  const R = {
    fixit: {kind:'fixit', href: base + 'fixit'}, lab: {kind:'lab', href: base + 'lab'}, sound: {kind:'sound', href: base + 'sound'}, words: {kind:'words', href: 'words/'},
    practice: cat => ({kind:'practice', cat, href: base + 'practice/' + cat})
  };
  const CATS = ['natural','prepositions','verbs','nouns','hungarian','questions','vocab','everyday','professional','think','pronunciation'];
  const EARLY = {colors:'Practice naming and finding colors using household objects.', animals:'Match animal pictures to spoken names, then name them independently.', food:'Use real food or pictures to practice naming and requests.', objects:'Find and name everyday objects.', body:'Touch and name body parts in a game, for example Simon says.', numerals:'Match numerals to written and spoken numbers.', quantities:'Count real objects and match each quantity to a numeral.', letters:'Match spoken letter names to uppercase and lowercase letters; assess letter sounds separately.', sounds:'Play first-sound games with everyday words; assess in person.', instructions:'Practise simple spoken instructions in a game.'};
  const TAG = {g3:'prepositions',g6:'prepositions',g7:'verbs',g9:'questions',g12:'verbs',g16:'hungarian',g17:'nouns',g20:'verbs',v1:'prepositions',v3:'natural',v4:'hungarian',v5:'nouns',v6:'prepositions',v7:'hungarian',v10:'prepositions',v11:'vocab',v13:'prepositions',v14:'hungarian',v18:'professional',v19:'vocab',v20:'vocab',v21:'professional',c61:'questions',c62:'nouns',c63:'vocab',c64:'professional',c65:'think',c66:'think'};
  const LESSONS = {reading:['B-STORY-01','B-AI-01'], writing:['B-COMM-02','B-STORY-02'], speaking:['B-COMM-02','AP-A-02'], professional:['B-COMM-01','B-MONEY-01'], vocab:['B-LIFE-01','B-LIFE-02'], listening:['AP-A-01','AP-D-02'], grammar:['B-COMM-02'], natural:['B-COMM-01'], questions:['B-COMM-01'], verbs:['B-LIFE-01'], nouns:['B-LIFE-02'], prepositions:['B-LIFE-02'], hungarian:['B-COMM-02'], think:['AP-D-02','B-AI-01'], advanced:['AP-D-02','B-AI-01']};
  const EXTRA = {reading:[R.lab], writing:[R.fixit], grammar:[R.lab, R.fixit], vocab:[R.words], listening:[R.sound], pronunciation:[R.sound]};
  const NAMECAT = {'Verb forms':'verbs','Grammar':'verbs','Tense and aspect':'verbs','Nouns and articles':'nouns','Countability':'nouns','Articles and determiners':'nouns','Prepositions':'prepositions','Questions and word order':'questions','Word order':'questions','Hungarian interference':'hungarian','Professional English':'professional','Pragmatics':'professional','Register':'professional','Vocabulary precision':'vocab','Vocabulary':'vocab','Everyday expressions':'everyday','Conversational English':'everyday'};
  const r2cat = id => { const W = root.ANGOLON_WEAKNESS, m = W && W.matched[id], t = m && W.targets && W.targets[m.teaching_target_id]; return (t && NAMECAT[t.cat]) || 'natural'; };
  function adult(report, review, level, confirmed){
    const gaps = {}, pending = [], evidence = {};
    for (const x of report.items) {
      const v = review[x.id];
      if (x.status === 'unanswered' || !(x.response || '').trim()) continue;
      if (!v && x.status !== 'exact match') pending.push(x.id);
      if (v !== 'incorrect' && v !== 'partial') continue;
      const tag = TAG[x.id] || (/^r2-/.test(x.id) ? r2cat(x.id) : null) || ({r:'reading', w:'writing', g:'grammar', v:'vocab', l:'listening', c:'think', a:'grammar', s:'grammar', x:'grammar'}[x.id[0]]) || 'teacher-defined';
      (gaps[tag] = gaps[tag] || []).push(x.id); evidence[x.id] = v;
    }
    // R2 targeted layer: teaching-target priorities first (needs teacher-confirmed targets for reading/writing); legacy thematic links fill the rest
    const T = root.AngolonTargeted, W = root.ANGOLON_WEAKNESS, targeted = (T && W) ? T.recommendTargeted(report, {verdicts: review}, W, confirmed || {}) : [], covered = new Set(targeted.flatMap(t => t.evidence.map(e => e.assessment_item_id)));
    Object.keys(gaps).forEach(tag => { gaps[tag] = gaps[tag].filter(id => !covered.has(id)); if (!gaps[tag].length) delete gaps[tag]; });
    const adv = (level === 'C1' || level === 'C2' || report.mode === 'advanced challenge');
    const tp = targeted.map(t => { const info = (W.targets && W.targets[t.teaching_target_id]) || {}; return {tag: info.point || info.key || t.teaching_target_id, target: t.teaching_target_id, items: t.evidence.map(e => e.assessment_item_id), resources: [{kind:'target', id: t.teaching_target_id, n: t.practice.length, href: base + 'fixit/t-' + t.teaching_target_id}, R.fixit], reviewRequired: true, practice: t.practice}; });
    const priorities = tp.concat(Object.entries(gaps).sort((a,b) => b[1].length - a[1].length).map(([tag, ids]) => {
      const res = [(LESSONS[tag] || []).map(lesson), CATS.includes(tag) ? [R.practice(tag)] : [], EXTRA[tag] || []].flat();
      if (adv) res.unshift(...LESSONS.advanced.map(id => Object.assign(lesson(id), {variant: level || 'C1'})));
      return {tag, items: ids, resources: res, reviewRequired: true};
    })).slice(0,3);
    return {kind:'adult', route: report.route, provisional: true, pending, priorities, unassessed: ['listening','speaking','sound discrimination'].filter(s => s === 'sound discrimination' || !report[s] || String(report[s]).startsWith('Not assessed'))};
  }
  function early(report){
    return {kind:'parent', groups: Object.keys(EARLY).map(g => {
      const items = report.items.filter(x => x.group === g);
      const valid = items.filter(x => x.attempted && ['recorded','adult','browser speech'].includes(x.promptMode));
      const indep = valid.filter(x => x.promptMode === 'recorded'), asst = valid.filter(x => x.promptMode !== 'recorded');
      return {group: g, items: items.length, independent: {recognized: indep.filter(x => x.correct === true).map(x => x.target), practice: indep.filter(x => x.correct === false).map(x => x.target)},
        adultAssisted: {recognized: asst.filter(x => x.correct === true).map(x => x.target), practice: asst.filter(x => x.correct === false).map(x => x.target)}, notAssessed: items.length - valid.length, activity: EARLY[g], resource: g === 'colors' || g === 'letters' || g === 'objects' ? {kind:'words', href:'words/', note:'General vocabulary resource; exact child activity not verified'} : null, production: 'Not assessed'};
    }).filter(g => g.items)};
  }
  function recommend(report, review, level, confirmed){
    if (!report || !Array.isArray(report.items)) throw Error('Invalid report');
    review = review || {};
    return report.pathway === 'early learner' ? early(report) : adult(report, review, level, confirmed);
  }
  root.AngolonRecommendations = {recommend, resources: R, categories: CATS};
  if (typeof module !== 'undefined') module.exports = root.AngolonRecommendations;
})(typeof window === 'undefined' ? globalThis : window);
