// Words library (public page): search, filters, definitions, Hungarian where it exists, playback of the Chrisler recording for members.
// No account data is read or written. Audio lives under /audio/chrisler/ (members only); a visitor who is not signed in simply gets a short message.
(function () {
  'use strict';
  var T = {
    hu: { title: 'Szókincstár', lead: 'Keress szavakat, olvasd el az angol magyarázatot, és hallgasd meg Chrisler felvételét.', search: 'Keresés (szó, magyarázat, magyar jelentés)', all: 'Mind', words: 'Szavak', phrases: 'Kifejezések', lv: 'Szint', any: 'Minden szint',
      count: function (n, total) { return n + ' találat a ' + total + ' szóból'; }, more: 'Továbbiak', none: 'Nincs találat. Próbálj rövidebb keresést.', play: 'Meghallgat', stop: 'Megáll', needSignin: 'A felvételek meghallgatásához jelentkezz be a Plus taggal.', err: 'A felvétel most nem játszható le.', noHu: '' },
    en: { title: 'Word library', lead: 'Search words, read the English definition and listen to Chrisler’s recording.', search: 'Search (word, definition, Hungarian)', all: 'All', words: 'Words', phrases: 'Phrases', lv: 'Level', any: 'All levels',
      count: function (n, total) { return n + ' of ' + total + ' entries'; }, more: 'Show more', none: 'Nothing found. Try a shorter search.', play: 'Listen', stop: 'Stop', needSignin: 'Sign in with a Plus membership to listen to the recordings.', err: 'The recording cannot be played right now.', noHu: '' }
  };
  var lang = 'hu'; try { var s = localStorage.getItem('angolon.words.lang') || localStorage.getItem('angolon.lang'); if (s === 'en' || s === 'hu') lang = s; else if (!/^hu\b/i.test(navigator.language || '')) lang = 'en'; } catch (e) {}
  var $ = function (id) { return document.getElementById(id); };
  var items = [], view = [], shown = 0, PAGE = 40, kind = 'all', level = '', audio = null, playing = null;
  var fold = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var CEFR = ['A1', 'A2', 'B1', 'B2', 'C1'];
  function t() { return T[lang]; }
  function chip(label, pressed, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'wl-chip'; b.textContent = label; b.setAttribute('aria-pressed', pressed ? 'true' : 'false'); b.onclick = fn; return b; }
  function levelsOf(c) { return c ? (String(c).match(/[ABC][12]/g) || []) : []; }
  function matchLevel(it) { if (!level) return true; var ls = levelsOf(it.c); return ls.indexOf(level) >= 0; }
  function chrome() {
    document.documentElement.lang = lang; $('title').textContent = t().title; $('lead').textContent = t().lead; $('q').placeholder = t().search; $('q').setAttribute('aria-label', t().search); $('lang').textContent = lang === 'hu' ? 'EN' : 'HU';
    var k = $('kinds'); k.innerHTML = ''; [['all', t().all], ['word', t().words], ['phrase', t().phrases]].forEach(function (x) { k.appendChild(chip(x[1], kind === x[0], function () { kind = x[0]; chrome(); run(); })); });
    var l = $('levels'); l.innerHTML = ''; l.appendChild(chip(t().any, !level, function () { level = ''; chrome(); run(); })); CEFR.forEach(function (c) { l.appendChild(chip(c, level === c, function () { level = c; chrome(); run(); })); });
    $('more').textContent = t().more;
  }
  function run() {
    var q = fold($('q').value.trim());
    view = items.filter(function (it) { return (kind === 'all' || it.k === kind) && matchLevel(it) && (!q || fold(it.w).indexOf(q) >= 0 || fold(it.d).indexOf(q) >= 0 || fold(it.h).indexOf(q) >= 0); });
    if (q) view.sort(function (a, b) { var A = fold(a.w).indexOf(q) === 0 ? 0 : 1, B = fold(b.w).indexOf(q) === 0 ? 0 : 1; return A - B || a.w.length - b.w.length; });
    shown = 0; $('list').innerHTML = ''; more();
  }
  function more() {
    var list = $('list'), end = Math.min(view.length, shown + PAGE);
    for (; shown < end; shown++) list.appendChild(row(view[shown]));
    $('count').textContent = view.length ? t().count(view.length, items.length) : t().none; $('more').hidden = shown >= view.length;
  }
  function row(it) {
    var li = document.createElement('li'); li.className = 'wl-item';
    var h = document.createElement('h2'); h.lang = 'en'; h.textContent = it.w; if (it.p || it.c) { var m = document.createElement('span'); m.className = 'meta'; m.textContent = [it.p, it.c].filter(Boolean).join(' · '); h.appendChild(m); } li.appendChild(h);
    if (it.a) { var b = document.createElement('button'); b.type = 'button'; b.className = 'wl-play'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', t().play + ': ' + it.w); b.textContent = '▶'; b.dataset.src = it.a; b.onclick = function () { play(b, it); }; li.appendChild(b); } // a word whose only clip is withheld (R05.26) has no play button until a verified clip exists
    var d = document.createElement('p'); d.lang = 'en'; d.textContent = it.d; li.appendChild(d);
    if (it.h) { var hu = document.createElement('p'); hu.className = 'hu'; hu.lang = 'hu'; hu.textContent = it.h; li.appendChild(hu); }
    return li;
  }
  function reset(b) { if (b) { b.setAttribute('aria-pressed', 'false'); b.textContent = '▶'; } }
  function play(b, it) {
    $('note').textContent = '';
    if (playing === b) { audio.pause(); reset(b); playing = null; return; }
    if (audio) { audio.pause(); reset(playing); }
    playing = b; b.setAttribute('aria-pressed', 'true'); b.textContent = '■';
    audio = new Audio('../../audio/chrisler/' + it.a);
    audio.onended = function () { reset(b); playing = null; };
    audio.onerror = function () { reset(b); playing = null; fetch('../../audio/chrisler/' + it.a, { method: 'HEAD', credentials: 'same-origin', redirect: 'manual' }).then(function (r) { $('note').textContent = (r.status === 401 || r.status === 403 || r.type === 'opaqueredirect') ? t().needSignin : t().err; }).catch(function () { $('note').textContent = t().err; }); };
    var p = audio.play(); if (p && p.catch) p.catch(function () { /* onerror reports the reason */ });
  }
  $('lang').onclick = function () { lang = lang === 'hu' ? 'en' : 'hu'; try { localStorage.setItem('angolon.words.lang', lang); } catch (e) {} chrome(); run(); };
  $('more').onclick = more; var timer = 0; $('q').addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 120); });
  fetch('data.json', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (d) { items = d.items; chrome(); run(); }).catch(function () { $('note').textContent = t().err; chrome(); });
  chrome();
})();
