/* Mini the companion: teaches, encourages and recommends. SCRIPTED and local: no AI service, no network, nothing is stored except a small practice tally on this device.
   Works inside Mini's chat (titan.js calls AngolonMiniTeach.handle first). American English is the default. Hungarian text is unreviewed.
   Follows the Angolon METHOD: keep the conversation going, mistakes are information, make English the habit over duty, start from what you like. */
(function(){
  const A = window.Angolon; if (!A) return;
  const L = o => (o && (o[A.lang()] || o.en)) || '';
  const FIX = 'learn/textbook/index.html#/fixit', SND = 'learn/textbook/index.html#/sound';
  /* Short multiple-choice items. a = index of the correct option. All answers are mirrored by a plain explanation. */
  const Q = [
    {t:'articles', q:{en:'I need ___ umbrella today.', hu:'Ma kell ___ esernyő.'}, o:['a','an','the','–'], a:1, why:{en:'Use "an" before a vowel sound: an umbrella, an hour, an idea.', hu:'Magánhangzós hang előtt "an": an umbrella, an hour, an idea.'}},
    {t:'past', q:{en:'Yesterday I ___ a great movie.', hu:'Tegnap ___ egy remek filmet.'}, o:['see','saw','seen','seeing'], a:1, why:{en:'Finished time in the past (yesterday) takes the past simple: saw.', hu:'Befejezett múltbeli idő (yesterday) egyszerű múlttal: saw.'}},
    {t:'perfect', q:{en:'I ___ never ___ sushi.', hu:'Én még soha nem ___ szusit.'}, o:['have / eaten','did / ate','am / eating','has / ate'], a:0, why:{en:'Life experience up to now uses the present perfect: I have never eaten sushi.', hu:'Az eddigi élettapasztalat present perfectet kér: I have never eaten sushi.'}},
    {t:'prepositions', q:{en:'The meeting is ___ Monday ___ 3 p.m.', hu:'A megbeszélés ___ hétfőn ___ 15 órakor van.'}, o:['in / at','on / at','at / on','on / in'], a:1, why:{en:'on + day, at + clock time: on Monday at 3 p.m.', hu:'on + nap, at + pontos idő: on Monday at 3 p.m.'}},
    {t:'quantity', q:{en:'We don’t have ___ time.', hu:'Nincs sok időnk.'}, o:['many','much','a few','several'], a:1, why:{en:'Time is uncountable, so use "much" in negatives and questions.', hu:'A time megszámlálhatatlan, ezért tagadásban és kérdésben "much".'}},
    {t:'questions', q:{en:'Which question is correct?', hu:'Melyik kérdés helyes?'}, o:['Where you live?','Where do you live?','Where you do live?','Where live you?'], a:1, why:{en:'Question words need the helper do/does before the subject: Where do you live?', hu:'A kérdőszó után do/does segédige kell az alany előtt: Where do you live?'}},
    {t:'polite', q:{en:'Which request is the most polite?', hu:'Melyik kérés a legudvariasabb?'}, o:['Give me the menu.','I want the menu.','Could I see the menu, please?','Menu!'], a:2, why:{en:'"Could I … , please?" is friendly and polite in American English.', hu:'A "Could I … , please?" barátságos és udvarias.'}},
    {t:'vocab-us', q:{en:'In American English, you ride the ___ to the second floor.', hu:'Amerikai angolban ezzel mész a második emeletre:'}, o:['lift','elevator','stairway','escalator only'], a:1, why:{en:'American English: elevator (British: lift). Both are understood, but we practice American English first.', hu:'Amerikai angol: elevator (brit: lift). Mindkettőt értik, de mi először az amerikait gyakoroljuk.'}},
    {t:'vocab-us', q:{en:'You use a pencil ___ to remove a mistake.', hu:'Ceruzahibát ezzel törölsz:'}, o:['eraser','sponge','ruler','marker'], a:0, why:{en:'An eraser removes pencil marks. (A "rubber" is British English for it.)', hu:'Az eraser törli a ceruzavonalat. (A "rubber" ennek brit szava.)'}},
    {t:'vocab-us', q:{en:'A chocolate chip ___ is a sweet baked treat.', hu:'A chocolate chip ___ egy édes sütemény.'}, o:['cookie','biscuit gravy','cracker','pretzel'], a:0, why:{en:'In the US, a chocolate chip cookie. (Biscuit means something different there.)', hu:'Az USA-ban chocolate chip cookie. (A biscuit ott mást jelent.)'}},
    {t:'conditionals', q:{en:'If it rains, we ___ at home.', hu:'Ha esik, otthon ___.'}, o:['stayed','will stay','would stayed','are staying yesterday'], a:1, why:{en:'Real future condition: if + present, will + base verb.', hu:'Valós jövőbeli feltétel: if + present, will + alapige.'}},
    {t:'usedto', q:{en:'I ___ walk to school when I was a kid.', hu:'Gyerekkoromban gyalog ___ iskolába.'}, o:['used to','am used to','use to','was use to'], a:0, why:{en:'"Used to + verb" is a past habit that stopped. "I’m used to walking" means it feels normal now.', hu:'A "used to + ige" megszűnt múltbeli szokás. Az "I’m used to walking" azt jelenti, hogy ma már megszokott.'}}
  ];
  const TOPICS = [
    {k:['present perfect','have done','has done','present-perfect','befejezett jelen'], t:{en:'Present perfect', hu:'Present perfect'}, x:{en:'Use have/has + past participle for experiences and for things that connect the past to now. "I have lived here for five years." Use the past simple when the time is finished: "I lived there in 2019."', hu:'Have/has + harmadik alak: tapasztalatra és a múlt-jelen kapcsolatra. "I have lived here for five years." Befejezett időnél egyszerű múlt: "I lived there in 2019."'}, l:FIX},
    {k:['past simple','simple past','egyszerű múlt','irregular verbs','rendhagyó'], t:{en:'Past simple', hu:'Egyszerű múlt'}, x:{en:'Finished actions: I walked, she called, we went. Questions and negatives use did + base verb: "Did you see it?" "I didn’t see it."', hu:'Befejezett cselekvések: I walked, she called, we went. Kérdés és tagadás: did + alapige: "Did you see it?" "I didn’t see it."'}, l:FIX},
    {k:['article','articles','a an the','névelő'], t:{en:'Articles: a, an, the', hu:'Névelők: a, an, the'}, x:{en:'Use a/an for one of many (a dog, an idea). Use the when both of you know which one (the dog next door). No article for general plurals: "Dogs are friendly."', hu:'A/an: egy a sok közül (a dog, an idea). The: ha mindketten tudjátok, melyikről van szó. Általános többesnél nincs névelő: "Dogs are friendly."'}, l:FIX},
    {k:['preposition','prepositions','in on at','elöljáró'], t:{en:'in / on / at', hu:'in / on / at'}, x:{en:'Time: at 3 p.m., on Monday, in July. Place: at the station, on the table, in the kitchen.', hu:'Idő: at 3 p.m., on Monday, in July. Hely: at the station, on the table, in the kitchen.'}, l:FIX},
    {k:['much many','much or many','countable','uncountable','megszámlálható'], t:{en:'much / many', hu:'much / many'}, x:{en:'Many with things you can count (many books). Much with things you can’t (much water). In positive sentences we often say "a lot of".', hu:'Many a megszámolhatókhoz (many books). Much a megszámolhatatlanokhoz (much water). Állító mondatban gyakran "a lot of".'}, l:FIX},
    {k:['used to','used-to','szokás'], t:{en:'used to / be used to', hu:'used to / be used to'}, x:{en:'"I used to walk" = I did it in the past and stopped. "I’m used to walking" = it feels normal to me now.', hu:'"I used to walk" = régen csináltam, már nem. "I’m used to walking" = ma már megszoktam.'}, l:FIX},
    {k:['question','questions','word order','kérdés','szórend'], t:{en:'Making questions', hu:'Kérdések'}, x:{en:'Question word + do/does/did + subject + base verb: "Where do you work?" With be, swap the order: "Where are you from?"', hu:'Kérdőszó + do/does/did + alany + alapige: "Where do you work?" A be-nél felcseréljük: "Where are you from?"'}, l:FIX},
    {k:['pronunciation','sounds','sound','kiejtés','hangok','kiejtes'], t:{en:'Sounds', hu:'Hangok'}, x:{en:'Short, daily practice works best: listen, say it out loud, record yourself, listen again. Start with the sounds that change meaning, like ship/sheep.', hu:'A rövid, napi gyakorlás működik a legjobban: hallgasd, mondd hangosan, vedd fel magad, hallgasd vissza. Kezdd a jelentést változtató hangokkal, mint ship/sheep.'}, l:SND}
  ];
  const ENC = [
    {en:'You are doing fine. A mistake just shows us what to practice next.', hu:'Jól csinálod. A hiba csak megmutatja, mit gyakorolj legközelebb.'},
    {en:'Keep the conversation going. If a word disappears, describe it: "the thing you use to put papers together." That is a real skill.', hu:'Tartsd életben a beszélgetést. Ha elfelejtesz egy szót, írd körül. Ez igazi készség.'},
    {en:'Small and regular beats big and rare. Two minutes today still counts.', hu:'A kicsi és rendszeres jobb, mint a nagy és ritka. A mai két perc is számít.'},
    {en:'Notice when you catch your own mistake. That is a great moment: you heard it, fixed it and carried on.', hu:'Vedd észre, ha magad kapod el a hibát. Ez nagyszerű pillanat: meghallottad, kijavítottad, és mentél tovább.'},
    {en:'Feeling nervous is normal. Start with something you already like and say it in English.', hu:'Az izgulás természetes. Kezdd valamivel, amit már szeretsz, és mondd el angolul.'}
  ];
  const HAB = [
    {en:'While you make coffee, tell me one thing you did yesterday. Tomorrow, same coffee, a different sentence.', hu:'Kávéfőzés közben mondj el egy dolgot, amit tegnap csináltál. Holnap ugyanaz a kávé, másik mondat.'},
    {en:'Look around the room. Pick one object and say what you use it for. If the word is missing, describe it.', hu:'Nézz körül a szobában. Válassz egy tárgyat, és mondd el, mire használod. Ha hiányzik a szó, írd körül.'},
    {en:'Love games? Tell me how you would get past a locked door. Love football? Explain why your team should have won.', hu:'Szereted a játékokat? Mondd el, hogyan jutnál át egy zárt ajtón. Szereted a focit? Magyarázd el, miért kellett volna nyernie a csapatodnak.'},
    {en:'Change the ending of a story you know and tell me what happens next.', hu:'Változtasd meg egy ismert történet végét, és mondd el, mi történik ezután.'}
  ];
  const pick = a => a[(Date.now() / 60000 | 0) % a.length];
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const W = {
    practice:/practi[sc]e|quiz|test me|teach me|exercise|drill|gyakorol|kviz|feladat|tanits|tanulj/,
    enc:/encourag|motivat|discourag|nervous|scared|afraid|bad at english|i can.?t|too hard|difficult|give up|sad|stress|buzdit|batorit|izgul|felek|nehez|feladom|szomoru/,
    word:/word of the day|new word|teach me a word|egy uj szo|napi szo/,
    habit:/habit|daily|every day|routine|what should i say|speaking idea|szokas|naponta|mit mondjak|beszedgyakorlat/,
    explain:/explain|what is|how do i use|difference|magyaraz|mi az|hogyan hasznal|kulonbseg/
  };
  const WORDS = [['eraser','radír','You use an eraser to remove pencil marks.','Az eraser a ceruzavonalat törli.'],['cookie','keksz/süti','A chocolate chip cookie is a popular American treat.','A chocolate chip cookie népszerű amerikai finomság.'],['elevator','lift','Take the elevator to the fifth floor.','Menj az elevatorral az ötödik emeletre.'],['faucet','csap','The faucet is dripping again.','A faucet megint csöpög.'],['backpack','hátizsák','I left my backpack on the bus.','A buszon hagytam a backpackemet.'],['apartment','lakás','Their apartment is near the park.','Az apartmentjük a park közelében van.']];

  /* ---- Guide tree: five starting choices, more specific options appear step by step. Website guidance is Mini's main job. ---- */
  const T = (en, hu) => ({en, hu});
  const TREE = {
    start:{label:T('Where should I start?','Hol kezdjem?'), say:T('Happy to help! Which of these sounds most like you?','Szívesen segítek! Melyik hangzik rád leginkább?'), options:['new','pract','lvl','parent','teach']},
    new:{label:T("I'm new here",'Új vagyok itt'), say:T("Welcome! An easy first path: say hello to Chrisler, check your level, then pick one small thing to practice. No rush, and mistakes are welcome.",'Üdv! Egy könnyű első út: köszönj Chrislernek, nézd meg a szintedet, aztán válassz egy apró gyakorlást. Nem kell sietni, és a hiba is jöhet.'), links:[['Listen to Chrisler','#chrisler:hello'],['Check my English level','test/']], options:['pract','lvl']},
    parent:{label:T("I'm a parent",'Szülő vagyok'), say:T('For families there is a page with how lessons work, plus Prime Kids for younger learners. Chris is happy to talk it through.','A családoknak van egy oldal arról, hogyan működnek az órák, és a Prime Kids a kisebbeknek. Chris szívesen átbeszéli.'), links:[['For parents','parents/'],['Prime Kids','prime-kids/'],['Services','services/'],['Contact Chris','about/#contact']]},
    teach:{label:T('I teach with Chris on a shared screen','Chrisszel tanulok közös képernyőn'), say:T('Chrisler mode adds the teacher tools: the picture assessment, the methodology page, words and games, all easy to show on a big screen. It is a view, not a login.','A Chrisler mód hozzáadja a tanári eszközöket: képes felmérés, módszertan, szavak és játékok, nagy képernyőn is jól mutatnak. Ez nézet, nem belépés.'), links:[['Switch to Chrisler mode','#mode:chrisler'],['Guided assessment','test/assessment/teacher/'],['Methodology','methodology/'],['Words','words/']]},
    pract:{label:T('Find something to practice','Keress gyakorlást'), say:T('Nice! What would you like to work on?','Szuper! min szeretnél dolgozni?'), options:['mist','vocab','sound','speak','quiz']},
    mist:{label:T('Fix common mistakes','Gyakori hibák javítása'), say:T('The Mistake Library has short exercises built around mistakes learners really make.','A Hibatárban rövid feladatok vannak a tanulók valódi hibái köré építve.'), links:[['Open the Mistake Library',FIX]]},
    vocab:{label:T('Learn useful words','Hasznos szavak'), say:T('AngolOn Words builds vocabulary you will actually use, one small set at a time.','Az AngolOn Words olyan szókincset épít, amit tényleg használsz, kis csomagokban.'), links:[['Open Words','words/']]},
    sound:{label:T('Practice sounds','Hangok gyakorlása'), say:T('The Sound Lab trains the sounds that change meaning, like ship and sheep.','A Hanglabor a jelentést változtató hangokat gyakoroltatja, mint a ship és sheep.'), links:[['Open the Sound Lab',SND]]},
    speak:{label:T('Get a speaking idea','Beszédötlet'), say:T('Try this: pick a moment that already belongs to you, like making coffee, and say one thing you did yesterday. Chrisler explains the idea too.','Próbáld ki: válassz egy pillanatot, ami már a tiéd, például a kávéfőzést, és mondd el, mit csináltál tegnap. Chrisler is elmagyarázza.'), links:[['Hear Chrisler on this','#chrisler:habit']]},
    quiz:{label:T('Quick practice with me','Gyors gyakorlás velem'), say:T('Five short questions, no pressure.','Öt rövid kérdés, nyomás nélkül.'), links:[['Start','#practice']]},
    lvl:{label:T('Check my English level','Nézzük meg a szintemet'), say:T('You can check your level in a few ways. These are practice checks, not an official certificate.','Többféleképpen is megnézheted a szintedet. Ezek gyakorló felmérések, nem hivatalos bizonyítványok.'), options:['own','chris','kids','exam']},
    own:{label:T('On my own','Egyedül'), say:T('Pick your age group and start. No account needed.','Válassz korcsoportot, és kezdd el. Nem kell fiók.'), links:[['Start on my own','test/assessment/']]},
    chris:{label:T('With Chris','Chrisszel'), say:T('A guided assessment on a shared screen, with pictures, speaking and listening. Chris sits beside you.','Vezetett felmérés közös képernyőn: képek, beszéd és hallás. Chris melletted ül.'), links:[['Open the guided assessment','test/assessment/teacher/']]},
    kids:{label:T('For a young child (4 to 6)','Kisgyereknek (4–6)'), say:T('A picture and sound activity. A grown-up helps with the buttons, not with the answers.','Kép- és hangfeladat. A felnőtt a gombokban segít, a válaszokban nem.'), links:[['Start the picture activity','test/assessment/early/']]},
    exam:{label:T('Exam practice','Vizsgagyakorlás'), say:T('IELTS-style practice and exam skills.','IELTS-jellegű gyakorlás és vizsgakészségek.'), links:[['Open exam practice','exam/']]},
    plus:{label:T('What is AngolOn Plus?','Mi az AngolOn Plus?'), say:T('Personal feedback, steady practice and correction of the mistakes that keep coming back, built around you. The learning resources on this site stay open to everyone.','Személyes visszajelzés, rendszeres gyakorlás és a visszatérő hibák javítása, rád szabva. Az oldal tanulási anyagai mindenki számára nyitottak maradnak.'), links:[['See AngolOn Plus','plus/']], options:['join']},
    join:{label:T('How do I join?','Hogyan csatlakozhatok?'), say:T('Write to Chris and he will explain the options.','Írj Chrisnek, és elmagyarázza a lehetőségeket.'), links:[['Contact Chris','about/#contact'],['Services','services/']]},
    find:{label:T('Help me find something','Segíts keresni'), say:T('Of course! What are you looking for?','Persze! Mit keresel?'), options:['f_less','f_game','f_words','f_serv','f_chris','f_phone']},
    f_less:{label:T('Lessons','Leckék'), say:T('Choose a theme you enjoy. Every lesson has explanations, exercises and a short quiz.','Válassz egy témát, ami érdekel. Minden leckében van magyarázat, gyakorlat és egy rövid kvíz.'), links:[['Open the lessons','learn/']]},
    f_game:{label:T('Games and stories','Játékok és történetek'), say:T('Stories, games and adventures where English is part of the fun.','Történetek, játékok és kalandok, ahol az angol a móka része.'), links:[['Play and explore','play/']]},
    f_words:{label:T('Words','Szavak'), say:T('Build vocabulary one small set at a time.','Építs szókincset kis csomagokban.'), links:[['Open Words','words/']]},
    f_serv:{label:T('Services and lessons with Chris','Szolgáltatások és órák Chrisszel'), say:T('Private lessons, camps and more. Chris will help you choose.','Magánórák, táborok és más. Chris segít választani.'), links:[['Services','services/'],['Camps','camps/'],['Contact Chris','about/#contact']]},
    f_chris:{label:T("Chrisler's spoken lessons",'Chrisler hangos leckéi'), say:T('Chrisler speaks. Tap below and he starts right away; you will see his words as he talks.','Chrisler beszél. Koppints, és azonnal kezdi; a szavait közben látod.'), links:[['Listen to Chrisler','#chrisler:hello']]},
    f_phone:{label:T('Install on my phone','Telepítés a telefonra'), say:T('You can add AngolOn to your home screen like an app.','Felteheted az AngolOn-t a kezdőképernyőre, mint egy appot.'), links:[['How to install','install/']]}
  };
  const ROOT = ['start','pract','lvl','plus','find'];
  const rootChoices = () => ROOT.map(id => ({id, label:L(TREE[id].label)}));
  function showOptions(api, ids){
    const log = api.log(), last = log.lastElementChild; if (!last) return; const d = document.createElement('div'); d.className = 'mt-opts mt-tree'; d.setAttribute('role', 'group');
    ids.forEach(id => { const b = document.createElement('button'); b.type = 'button'; b.className = 'mt-opt'; b.textContent = L(TREE[id].label); b.onclick = () => { d.querySelectorAll('button').forEach(x => x.disabled = true); b.classList.add('picked'); api.add('me', L(TREE[id].label)); choose(id, api); }; d.append(b); });
    const back = document.createElement('button'); back.type = 'button'; back.className = 'mt-opt mt-back'; back.textContent = '‹ ' + (A.lang() === 'hu' ? 'Más választások' : 'Other choices'); back.onclick = () => { d.querySelectorAll('button').forEach(x => x.disabled = true); showRoot(api); }; d.append(back);
    last.append(d); log.scrollTop = log.scrollHeight;
  }
  function showRoot(api){ api.add('bot', A.lang() === 'hu' ? 'Mivel folytassuk?' : 'What would you like to do?'); const ids = ROOT.slice(); const log = api.log(), last = log.lastElementChild; const d = document.createElement('div'); d.className = 'mt-opts mt-tree'; ids.forEach(id => { const b = document.createElement('button'); b.type = 'button'; b.className = 'mt-opt'; b.textContent = L(TREE[id].label); b.onclick = () => { d.querySelectorAll('button').forEach(x => x.disabled = true); api.add('me', L(TREE[id].label)); choose(id, api); }; d.append(b); }); last.append(d); log.scrollTop = log.scrollHeight; }
  function choose(id, api){
    const n = TREE[id]; if (!n) return; const links = (n.links || []).map(([lab, href]) => [A.lang() === 'hu' && HULAB[lab] ? HULAB[lab] : lab, href]);
    setTimeout(() => { api.add('bot', L(n.say), links); if (n.options) showOptions(api, n.options); else showOptions(api, ROOT.filter(r => r !== id).slice(0, 3)); }, 120);
  }
  const HULAB = {'Listen to Chrisler':'Hallgasd meg Chrislert','Check my English level':'Nézzük meg a szintemet','For parents':'Szülőknek','Prime Kids':'Prime Kids','Services':'Szolgáltatások','Contact Chris':'Írj Chrisnek','Switch to Chrisler mode':'Váltás Chrisler módra','Guided assessment':'Vezetett felmérés','Methodology':'Módszertan','Words':'Szavak','Open the Mistake Library':'Hibatár megnyitása','Open Words':'Szavak megnyitása','Open the Sound Lab':'Hanglabor megnyitása','Hear Chrisler on this':'Chrisler erről','Start':'Indítás','Start on my own':'Kezdés egyedül','Open the guided assessment':'A vezetett felmérés megnyitása','Start the picture activity':'A képes feladat indítása','Open exam practice':'Vizsgagyakorlás megnyitása','See AngolOn Plus':'AngolOn Plus','Open the lessons':'Leckék megnyitása','Play and explore':'Játssz és fedezz fel','Camps':'Táborok','How to install':'Telepítés'};
  let sess = null;
  const tally = () => { try { return JSON.parse(localStorage.getItem('angolon.mini.practice') || '{"done":0,"right":0,"missed":{}}'); } catch(e){ return {done:0,right:0,missed:{}}; } };
  const save = t => { try { localStorage.setItem('angolon.mini.practice', JSON.stringify(t)); } catch(e){} };
  function bubble(api, who, text, opts){ api.add(who, text, opts && opts.links); }
  function choices(api, options, onPick){
    const log = api.log(), last = log.lastElementChild; if (!last) return;
    const d = document.createElement('div'); d.className = 'mt-opts'; d.setAttribute('role', 'group');
    options.forEach((txt, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'mt-opt'; b.textContent = txt; b.onclick = () => { d.querySelectorAll('button').forEach(x => x.disabled = true); b.classList.add('picked'); onPick(i, b, d); }; d.append(b); });
    last.append(d); log.scrollTop = log.scrollHeight;
  }
  function nextQ(api){
    if (sess.n >= sess.items.length) return finish(api);
    const it = sess.items[sess.n]; bubble(api, 'bot', (A.lang() === 'hu' ? 'Kérdés ' : 'Question ') + (sess.n + 1) + '/' + sess.items.length + '\n' + L(it.q));
    choices(api, it.o, (i, btn, box) => {
      const ok = i === it.a, t = tally(); t.done++; if (ok) t.right++; else t.missed[it.t] = (t.missed[it.t] || 0) + 1; save(t); if (ok) sess.right++; else sess.miss.push(it.t);
      btn.classList.add(ok ? 'ok' : 'no'); const cor = box.children[it.a]; if (cor) cor.classList.add('ok');
      bubble(api, 'bot', (ok ? rnd(A.lang() === 'hu' ? ['Pontosan!', 'Szép munka!', 'Remek!'] : ['Exactly!', 'Nice work!', 'Great job!']) : rnd(A.lang() === 'hu' ? ['Közel jártál, és ebből tanulunk.', 'Semmi baj, így működik a tanulás.'] : ['Close, and that is how we learn.', 'No problem. This is how learning works.'])) + ' ' + L(it.why));
      sess.n++; setTimeout(() => { const last = api.log().lastElementChild; const b = document.createElement('button'); b.type = 'button'; b.className = 'mt-next'; b.textContent = sess.n >= sess.items.length ? (A.lang() === 'hu' ? 'Eredmény' : 'See how it went') : (A.lang() === 'hu' ? 'Következő' : 'Next question'); b.onclick = () => { b.remove(); nextQ(api); }; last.append(b); api.log().scrollTop = api.log().scrollHeight; }, 50);
    });
  }
  function finish(api){
    const s = sess, hu = A.lang() === 'hu'; sess = null; const links = [[hu ? 'Hibatár: célzott gyakorlás' : 'Mistake Library: targeted practice', FIX]];
    if (s.miss.some(x => /vocab/.test(x))) links.push([hu ? 'AngolOn Words' : 'AngolOn Words', 'words/']);
    links.push([hu ? 'Hangok és kiejtés' : 'Sounds and pronunciation', SND], [hu ? 'Haladásom' : 'My Progress', 'progress/']);
    const txt = hu ? `${s.right} / ${s.items.length} helyes. Ez nem szintfelmérés, csak gyakorlás. ${s.miss.length ? 'A következő lépés: gyakorold újra azokat a részeket, ahol bizonytalan voltál.' : 'Szép sorozat! Próbálj ki egy újat holnap.'}` : `${s.right} of ${s.items.length} right. This is practice, not a level test. ${s.miss.length ? 'Next step: revisit the parts that felt uncertain.' : 'Nice run! Try a new set tomorrow.'}`;
    bubble(api, 'bot', txt + '\n\n' + (hu ? 'Napi szokás: ' : 'Daily habit: ') + L(pick(HAB)), {links});
  }
  function startPractice(api){
    const pool = Q.slice().sort(() => Math.random() - .5).slice(0, 5); sess = {items:pool, n:0, right:0, miss:[]};
    bubble(api, 'bot', A.lang() === 'hu' ? 'Gyakoroljunk! Öt rövid kérdés jön. Nem teszt, nincs pontszám a szintedre, és a hiba rendben van.' : 'Let’s practice! Five short questions. It is not a test, it does not set your level, and mistakes are fine.', {links: (A.voice && A.voice.has({slot:'practice-start'})) ? [[A.lang() === 'hu' ? '🔊 Chrisler bátorítása' : '🔊 A word from Chrisler', '#chrisler:encouragement']] : null});
    nextQ(api);
  }
  function handle(qRaw, api){
    const q = norm(qRaw), hu = A.lang() === 'hu';
    if (sess && /stop|quit|enough|vege|eleg|kilep/.test(q)) { sess = null; bubble(api, 'bot', hu ? 'Rendben, abbahagytuk. Bármikor folytathatjuk.' : 'OK, we stopped. We can continue any time.'); return true; }
    if (W.enc.test(q)) { bubble(api, 'bot', L(rnd(ENC)) + '\n\n' + (hu ? 'Egy apró lépés: ' : 'One small step: ') + L(pick(HAB)), {links:[[hu ? 'Gyakoroljunk együtt' : 'Practice with me', '#practice']]}); return true; }
    if (W.word.test(q)) { const w = WORDS[(Date.now() / 86400000 | 0) % WORDS.length]; bubble(api, 'bot', (hu ? 'A mai szó: ' : 'Word of the day: ') + w[0] + (hu ? ' (' + w[1] + ')\n' + w[3] : '\n' + w[2]), {links:[['AngolOn Words', 'words/']]}); return true; }
    const wb = k => new RegExp('(^|[^a-z])' + norm(k).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)').test(q);
    const top = TOPICS.find(t => t.k.some(wb));
    if (top) { bubble(api, 'bot', L(top.t) + '\n' + L(top.x), {links:[[hu ? 'Gyakorlás a Hibatárban' : 'Practice in the Mistake Library', top.l]]}); return true; }
    if (W.practice.test(q)) { startPractice(api); return true; }
    if (W.habit.test(q)) { bubble(api, 'bot', L(pick(HAB)) + '\n\n' + (hu ? 'Kevés idő is elég.' : 'A little time is enough.'), {links:[['Mini', '#practice']]}); return true; }
    return false;
  }
  /* Chrisler's audio layer is available on every page that has Mini. */
  if (!window.Angolon.chrisler && !document.getElementById('cv-js')) { const j = document.createElement('script'); j.id = 'cv-js'; j.src = A.root + 'shared/js/chrisler-voice.js?v=3'; document.head.append(j); }
  A.miniTeach = {handle, start: startPractice, questions: Q, topics: TOPICS, root: rootChoices, choose, showRoot, tree: TREE, reset: () => { sess = null; }};
  window.AngolonMiniTeach = A.miniTeach;
  /* The "#practice" chip link starts a practice round. */
  document.addEventListener('click', e => { const a = e.target.closest('a[href="#practice"]'); if (a) { e.preventDefault(); if (A.titan && A.titan.practice) A.titan.practice(); } });
  if (!document.getElementById('mini2-css')) { const l = document.createElement('link'); l.id = 'mini2-css'; l.rel = 'stylesheet'; l.href = A.root + 'shared/css/mini2.css?v=1'; document.head.append(l); }
  if (!document.getElementById('mt-css')) { const s = document.createElement('style'); s.id = 'mt-css'; s.textContent = '.mt-opts{display:grid;gap:6px;margin-top:8px}.mt-opt,.mt-next{min-height:42px;padding:6px 14px;border-radius:12px;border:1.5px solid #CBB98F;background:#fff;color:#0F4A52;font:inherit;font-weight:700;text-align:left;cursor:pointer}.mt-opt:disabled{cursor:default}.mt-opt.ok{background:#DDEFE3;border-color:#1F7A74}.mt-opt.no{background:#F7E1DC;border-color:#B5503F}.mt-back{background:none;border-style:dashed;color:#175F5B}.mt-next{margin-top:8px;background:#1F7A74;color:#fff;border-color:#1F7A74;text-align:center}'; document.head.append(s); }
})();
