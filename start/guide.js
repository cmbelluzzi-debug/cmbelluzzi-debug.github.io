/* Mini guided start. Scripted, local only: choices are kept in localStorage (angolon.profile) and never sent anywhere. */
(function(){
  const A = window.Angolon, IDX = window.ANGOLON_INDEX || {lessons:[]};
  const LV = ['A1','A2','B1','B2','C1','C1+'];
  const INT = ['A','B','C','D','E','F','G','travel'];
  const GOALS = ['work','speak','travel','exam','fun'];
  const PREFS = ['games','sound','speak','daily','read','fix'];
  const AGES = {a:4,b:8,c:11};
  const KEY = 'angolon.profile';
  const ICON = {"self": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"7.5\" r=\"3.3\"/><path d=\"M5.5 20c.6-3.6 3.2-5.6 6.5-5.6s5.9 2 6.5 5.6\"/></svg>", "child": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"8.5\" cy=\"7\" r=\"2.8\"/><path d=\"M3 19.5c.4-3.2 2.6-5 5.5-5s5.1 1.8 5.5 5\"/><circle cx=\"17.5\" cy=\"11.5\" r=\"2\"/><path d=\"M14.8 19.5c.3-2.2 1.3-3.6 2.7-3.6s2.5 1.4 2.8 3.6\"/></svg>", "back": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4\"/><path d=\"M4 12h10M10 8l4 4-4 4\"/></svg>", "res": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M15.5 8.5l-2 5-5 2 2-5z\"/></svg>"};
  const root = document.getElementById('panel'), say = document.getElementById('say');
  let P = {who:null, level:null, age:null, ints:[], goal:null, prefs:[]}, step = 'who';
  const t = k => A.t(k), esc = s => A.esc(s);
  const href = h => A.href(h);
  function load(){ try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') { P = Object.assign(P, s); return true; } } catch(e){} return false; }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(P)); if (P.level) localStorage.setItem('angolon.level', P.level); } catch(e){} }
  function lvl(){ if (!P.level) { try { const l = localStorage.getItem('angolon.level'); if (LV.includes(l)) P.level = l; } catch(e){} } return P.level; }
  function btn(label, attrs, cls){ return '<button type="button" class="h5-opt '+(cls||'')+'" '+attrs+'>'+label+'</button>'; }
  function chips(list, name, keyf, selected, multi){
    return '<div class="h5-chips" role="group">' + list.map(v => '<button type="button" class="h5-chip'+(selected.includes(v)?' on':'')+'" data-'+name+'="'+v+'" aria-pressed="'+selected.includes(v)+'">'+esc(t(keyf+v))+'</button>').join('') + '</div>';
  }
  function nav(back, next, nextKey){
    return '<div class="h5-nav">'+(back?'<button type="button" class="btn btn-light" data-go="'+back+'">‹ '+esc(t('st.back'))+'</button>':'<span></span>')+(next?'<button type="button" class="btn btn-red" data-go="'+next+'">'+esc(t(nextKey||'st.next'))+' →</button>':'')+'</div>';
  }
  function setSay(k){ say.textContent = t(k); }

  function view(){
    if (step === 'who') { setSay('st.s0'); root.innerHTML =
      '<div class="h5-opts">'+
      ['self','child','back','res'].map((w,i)=>'<button type="button" class="h5-big" data-who="'+w+'"><span class="ic" aria-hidden="true">'+ICON[w]+'</span><span><b>'+esc(t('st.o.'+w))+'</b><small>'+esc(t('st.o.'+w+'.d'))+'</small></span><span class="arr" aria-hidden="true">→</span></button>').join('')+'</div>'; return; }
    if (step === 'back') { setSay('st.s.back'); const has = P.level || P.ints.length; root.innerHTML = '<h2>'+esc(t('st.back.h'))+'</h2>'+(has?'<p><button type="button" class="btn btn-red" data-go="result">'+esc(t('st.res.t'))+' →</button></p>':'')+'<div class="h5-grid">'+['hub','words','daily','games','fix','plus'].map(tile).join('')+'</div>'+nav('who'); return; }
    if (step === 'res') { setSay('st.res.lead'); root.innerHTML = '<h2>'+esc(t('st.res.title'))+'</h2>'+resources()+nav('who'); return; }
    if (step === 'level') {
      setSay(P.who === 'child' ? 'st.s1c' : 'st.s1');
      if (P.who === 'child') root.innerHTML = '<h2>'+esc(t('st.age.h'))+'</h2><div class="h5-chips">'+Object.keys(AGES).map(k=>'<button type="button" class="h5-chip'+(P.age===AGES[k]?' on':'')+'" data-age="'+k+'" aria-pressed="'+(P.age===AGES[k])+'">'+esc(t('st.age.'+k))+'</button>').join('')+'</div>'+
        '<p><a class="btn btn-light btn-small" href="'+href('test/')+'">'+esc(t('st.lvl.test'))+'</a></p>'+nav('who', P.age?'ints':null);
      else root.innerHTML = '<h2>'+esc(t('st.lvl.h'))+'</h2><div class="h5-chips">'+LV.map(l=>'<button type="button" class="h5-chip'+(P.level===l?' on':'')+'" data-lvl="'+l+'" aria-pressed="'+(P.level===l)+'">'+l+'</button>').join('')+'</div>'+
        '<p class="h5-row"><a class="btn btn-red" href="'+href('test/')+'">'+esc(t('st.lvl.test'))+' →</a><button type="button" class="h5-link" data-lvl="">'+esc(t('st.lvl.unsure'))+'</button></p>'+nav('who','ints');
      return; }
    if (step === 'ints') { setSay(P.who==='child'?'st.s2c':'st.s2'); root.innerHTML = '<h2>'+esc(t('st.int.h'))+'</h2>'+chips(INT,'int','st.i.',P.ints)+nav('level', P.who==='child'?'result':'goals','st.next'); if (P.who==='child') { root.querySelector('.h5-nav .btn-red').innerHTML = esc(t('st.show'))+' →'; } return; }
    if (step === 'goals') { setSay('st.s3'); root.innerHTML = '<h2>'+esc(t('st.goal.h'))+'</h2>'+chips(GOALS,'goal','st.g.',P.goal?[P.goal]:[])+'<h2>'+esc(t('st.pref.h'))+'</h2>'+chips(PREFS,'pref','st.p.',P.prefs)+'<div class="h5-nav"><button type="button" class="btn btn-light" data-go="ints">‹ '+esc(t('st.back'))+'</button><button type="button" class="btn btn-red" data-go="result">'+esc(t('st.show'))+' →</button></div>'; return; }
    if (step === 'result') { setSay('st.done'); root.innerHTML = result(); return; }
  }

  function range(c){ const p = (c||'').split(/[–-]/).map(s=>LV.indexOf(s.trim())); return [p[0]<0?0:p[0], (p[1]==null||p[1]<0)?5:p[1]]; }
  function lessons(){
    const pw = P.ints.filter(i => i !== 'travel'), l = lvl(), li = l ? LV.indexOf(l) : -1;
    const age = P.who === 'child' ? (P.age || 8) : 99;
    const out = [];
    IDX.lessons.forEach(x => {
      if (/adults only/.test(x.age) && P.who==='child') return;
      const minAge = parseInt(x.age, 10) || 0; if (minAge > age + 1 && P.who==='child') return;
      let s = 0, why = [];
      const [lo,hi] = range(x.cefr);
      if (li >= 0) { if (li >= lo && li <= hi) { s += 2; why.push(t('st.why.lvl')+' '+l); } else s -= 3; }
      pw.forEach(i => { if (x.pathways.includes(i)) { s += (x.pathways[0]===i?3:1); why.push(t('st.why.int')+' '+t('st.i.'+i).toLowerCase()); } });
      if (P.ints.includes('travel') && /B-LIFE-02|B-COMM-01|B-COMM-02/.test(x.id)) { s += 3; why.push(t('st.why.int')+' '+t('st.i.travel').toLowerCase()); }
      if (P.goal==='work' && /F|D/.test(x.pathways.join(''))) s += 1;
      if (P.goal==='speak' && /B-COMM|AP-A-02/.test(x.id)) s += 2;
      if (P.prefs.includes('daily') && /B-LIFE-01/.test(x.id)) s += 2;
      if (s > 1 || (!pw.length && s > 0)) out.push({x, s, why:[...new Set(why)].slice(0,2)});
    });
    return out.sort((a,b)=>b.s-a.s).slice(0,4);
  }
  const R = {hub:['learn/textbook/index.html#/hub','st.r.hub','🧭'],lab:['learn/textbook/index.html#/lab','st.r.lab','🔧'],sound:['learn/textbook/index.html#/sound','st.r.sound','🎧'],games:['learn/textbook/index.html#/games','st.r.games','🎲'],words:['words/','st.r.words','📚'],daily:['learn/textbook/index.html#/daily5','st.r.daily','📅'],dl:['learn/resources/','st.r.dl','📄'],fix:['learn/textbook/index.html#/fixit','st.r.fix','🛠️'],acts:['learn/textbook/index.html#/activities','st.r.acts','🤝'],plus:['plus/','st.r.plus','🎧'],make:['make/','st.r.make','🛠️'],create:['create/','st.r.create','📖'],method:['methodology/','st.r.method','📘']};
  function tile(k){ const r = R[k]; return '<a class="h5-tile" href="'+href(r[0])+'"><span class="i" aria-hidden="true">'+r[2]+'</span><span><b>'+esc(t(r[1]))+'</b></span></a>'; }
  function resources(){ return '<div class="h5-grid">'+Object.keys(R).map(tile).join('')+'</div>'; }
  function activities(){
    let ks = [];
    const m = {games:['games'],sound:['sound'],speak:['words','acts'],daily:['daily'],read:['hub'],fix:['fix','lab']};
    P.prefs.forEach(p => (m[p]||[]).forEach(k => ks.push(k)));
    if (P.who === 'child') ks = ['games','sound','create'].concat(ks);
    else if (P.goal==='speak') ks.push('words');
    ['hub','words','games'].forEach(k => ks.push(k));
    return [...new Set(ks)].slice(0,5);
  }
  function result(){
    const ls = lessons();
    let h = '<h2>'+esc(t('st.res.t'))+'</h2>';
    if (P.who==='child' && (P.age||8) < 7) h += '<p class="h5-note">'+esc(t('st.young'))+'</p>';
    h += '<h3>'+esc(t('st.res.l'))+'</h3>';
    h += ls.length ? '<div class="h5-list">'+ls.map(o=>'<a class="h5-tile" href="'+href(o.x.href)+'"><span class="i" aria-hidden="true">'+esc((IDX.pathways.find(p=>p.id===o.x.pathways[0])||{}).icon||'📖')+'</span><span><b>'+esc(o.x.title)+'</b><small>'+esc(o.x.cefr)+(o.why.length?' · '+esc(o.why.join(', ')):'')+'</small></span></a>').join('')+'</div>' : '<p class="h5-note">'+esc(t('st.res.none'))+'</p>';
    h += '<h3>'+esc(t('st.res.a'))+'</h3><div class="h5-grid">'+activities().map(tile).join('')+'</div>';
    h += '<div class="h5-nav"><button type="button" class="btn btn-light" data-go="'+(P.who==='child'?'ints':'goals')+'">‹ '+esc(t('st.back'))+'</button>'+
      (P.who==='child'?'<a class="btn btn-teal" href="'+href('parents/')+'">'+esc(t('st.parents'))+'</a>':'')+
      '<button type="button" class="btn btn-gold" data-ask>'+esc(t('st.ask'))+'</button></div><p class="caption">'+esc(t('st.ask.d'))+'</p>';
    return h;
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-who],[data-go],[data-lvl],[data-age],[data-int],[data-goal],[data-pref],[data-ask]'); if (!b) return;
    const d = b.dataset;
    if ('ask' in d) { if (A.titan) A.titan.open(); return; }
    if (d.who) { P.who = d.who; step = d.who==='res' ? 'res' : d.who==='back' ? 'back' : 'level'; }
    else if ('lvl' in d) { P.level = d.lvl || null; if (!d.lvl) { try { localStorage.removeItem('angolon.level'); } catch(e){} } }
    else if (d.age) P.age = AGES[d.age];
    else if (d.int) { const i = P.ints.indexOf(d.int); i<0 ? P.ints.push(d.int) : P.ints.splice(i,1); }
    else if (d.goal) P.goal = P.goal===d.goal ? null : d.goal;
    else if (d.pref) { const i = P.prefs.indexOf(d.pref); i<0 ? P.prefs.push(d.pref) : P.prefs.splice(i,1); }
    else if (d.go) step = d.go;
    save(); view(); const f = root.querySelector('h2'); if (f) { f.tabIndex = -1; if (d.go || d.who) f.focus({preventScroll:true}); }
  });
  document.getElementById('reset').onclick = () => { P = {who:null, level:null, age:null, ints:[], goal:null, prefs:[]}; step = 'who'; try { localStorage.removeItem(KEY); } catch(e){} view(); };
  function init(){
    const q = new URLSearchParams(location.search).get('for');
    const had = load(); lvl();
    if (['self','child','res','back'].includes(q)) { P.who = q; step = q==='res' ? 'res' : q==='back' ? 'back' : 'level'; }
    else if (had && P.who) { step = P.who==='res' ? 'res' : P.who==='back' ? 'back' : 'result'; if (P.who!=='res' && !P.ints.length && !P.level) step = 'level'; }
    view(); if (had && P.who && step==='result') setSay('st.saved');
  }
  let started = false;
  const go = () => { if (started) { view(); return; } started = true; init(); };
  window.addEventListener('angolon:ready', go); window.addEventListener('angolon:lang', () => { if (started) view(); });
  if (A.ready) go();
})();
