/* Angolon shared typed-answer normalizer (one implementation for every typed-correction exercise).
   Fixes false negatives caused by invisible characters, non-breaking spaces, smart quotes/apostrophes, full-width and
   non-ASCII punctuation, Unicode composition, extra spaces, capitalization and optional final punctuation.
   It never makes a wrong sentence right: words are compared after normalization, nothing is fuzzy-matched. */
(function (root) {
  'use strict';
  var INVISIBLE = /[\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180B-\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\u3164\uFE00-\uFE0F\uFEFF\uFFA0]/g;
  var SPACES = /[\s\u00A0\u1680\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]+/g;
  var APOS = /[\u2018\u2019\u201B\u02BC\u02B9\u2032\u0060\u00B4\uFF07]/g;
  var QUOTE = /[\u201C\u201D\u201E\u201F\u00AB\u00BB\u2033\uFF02]/g;
  var DASH = /[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/g;
  var STOP = /[\u3002\uFF61\uFF0E\u2026\u2025\u0589\u06D4\u0964\u0965\uFF01\uFF1F\u061F\u203C\u2047-\u2049\uFF0C\u3001\uFF1B\uFF1A]/g;
  function clean(s) {
    s = String(s == null ? '' : s);
    try { s = s.normalize('NFKC'); } catch (e) {}
    return s.replace(INVISIBLE, '').replace(SPACES, ' ').replace(APOS, "'").replace(QUOTE, '"').replace(DASH, '-').replace(STOP, '.').trim();
  }
  function norm(s) {
    s = clean(s).toLowerCase();
    s = s.replace(/\bcan't\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/\bcannot\b/g, 'can not').replace(/\bain't\b/g, 'is not')
      .replace(/n't\b/g, ' not').replace(/'m\b/g, ' am').replace(/'re\b/g, ' are').replace(/'ve\b/g, ' have').replace(/'ll\b/g, ' will').replace(/\bit's\b/g, 'it is');
    /* drop punctuation but keep apostrophes inside words, hyphens, and a few symbols that can be part of an answer */
    s = s.replace(/[\p{P}]/gu, function (c) { return /['\-%&\/@#]/.test(c) ? c : ' '; });
    s = s.replace(/(^|\s)['\-]+/g, '$1').replace(/['\-]+(?=\s|$)/g, '');
    return s.replace(/\s+/g, ' ').trim();
  }
  /* Spelling pairs: American is the teaching default; the British spelling is accepted when typed. */
  var SPELL = [[/\btheatre(s?)\b/g,'theater$1'],[/\bcentre(s?)\b/g,'center$1'],[/\bcolour(s?)\b/g,'color$1'],[/\bfavourite(s?)\b/g,'favorite$1'],[/\bgrey\b/g,'gray'],
    [/\bracquet(s?)\b/g,'racket$1'],[/\bprogramme(s?)\b/g,'program$1'],[/\bneighbour(s?)\b/g,'neighbor$1'],[/\b(travel|cancel)l(ed|ing)\b/g,'$1$2'],[/\bsceptical\b/g,'skeptical'],
    [/\b(organi|reali|recogni)se(s|d)?\b/g,'$1ze$2'],[/\bmum\b/g,'mom']];
  function spell(s) { for (var i = 0; i < SPELL.length; i++) s = s.replace(SPELL[i][0], SPELL[i][1]); return s; }
  /* Optional complementizer: "He said that he was hungry" = "He said he was hungry". */
  var THAT = /\b(said|say|says|saying|think|thinks|thought|know|knows|knew|believe|believes|believed|hope|hopes|hoped|expect|expects|expected|explained|explain|promised|promise|felt|feel|feels|understood|understand|noticed|realized|realize|told \w+|tell \w+|tells \w+) that(?= (?:i|you|he|she|it|we|they|there|the|a|an|my|your|his|her|our|their|everyone|everybody|someone|nobody|all|some|many|most|these|those|this)\b)/g;
  function key(s) { return spell(norm(s)).replace(THAT, '$1'); }
  function same(a, b) { var x = key(a); return x !== '' && x === key(b); }
  function anyOf(input, list) { var x = key(input); return x !== '' && (list || []).some(function (a) { return key(a) === x; }); }
  /* Full naming answers are valid in picture/definition recall. Do not apply
     these variants to sentence completions, dictation or spelling exercises. */
  var naming = {
    fireplace: ['a fireplace', "it's a fireplace", 'it is a fireplace', 'this is a fireplace'],
    'loaf of bread': ['a loaf of bread', "it's a loaf of bread", 'it is a loaf of bread', 'this is a loaf of bread']
  };
  function recall(input, expected) {
    var word = key(expected);
    return anyOf(input, [expected].concat(Object.hasOwn(naming, word) ? naming[word] : []));
  }
  function quantity(input, expected) {
    var value = key(expected);
    return value === '7' || value === 'seven' ? anyOf(input, ['7', 'seven']) : same(input, expected);
  }
  /* Enter pressed while an on-screen keyboard is still composing a word (Android/iOS IME) must not submit. */
  function composing(e) { return !!(e && (e.isComposing || e.keyCode === 229)); }
  root.AngolonAnswer = { clean: clean, norm: norm, key: key, same: same, anyOf: anyOf, recall: recall, quantity: quantity, composing: composing, version: 2 };
})(typeof window !== 'undefined' ? window : globalThis);
