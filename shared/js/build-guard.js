/* Build guard. Browsers (and some hosts) may keep an old copy of a page's HTML even though its CSS/JS are versioned,
   which showed visitors an outdated Words page or app. Pages that carry <meta name="angolon-build" content="..."> compare themselves with
   version.json (fetched with cache:"no-store"). If the page is older, it reloads once with a cache-busting parameter. Hash (#import=...) and path are kept. No loop: one retry per build. */
(function(){
  var m = document.querySelector('meta[name="angolon-build"]'); if (!m || !window.fetch) return;
  var mine = m.getAttribute('content'), root = document.documentElement.getAttribute('data-root') || '';
  fetch(root + 'version.json', {cache: 'no-store'}).then(function(r){ return r.ok ? r.json() : null; }).then(function(v){
    if (!v || !v.build || v.build === mine) return;
    var k = 'angolon.buildretry:' + location.pathname; try { if (sessionStorage.getItem(k) === v.build) return; sessionStorage.setItem(k, v.build); } catch(e){ return; }
    var u = new URL(location.href); u.searchParams.set('_b', v.build); location.replace(u.toString());
  }).catch(function(){});
})();
