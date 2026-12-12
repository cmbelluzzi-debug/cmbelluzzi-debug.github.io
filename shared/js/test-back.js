/* Back-to-AngolOn button for the two level tests (V5). Keeps the tests untouched; asks before leaving. */
(function(){
  var hu=(function(){try{return localStorage.getItem('angolon.lang')==='hu'}catch(e){return false}})();
  var depth=location.pathname.indexOf('/test/v2/')>-1?'../../':'../../';
  var a=document.createElement('a'); a.href=depth+'index.html'; a.id='ag-test-back';
  a.textContent='\u2190 '+(hu?'Vissza az AngolOn oldalra':'Back to AngolOn');
  a.setAttribute('style','position:fixed;left:12px;bottom:12px;z-index:9999;background:#36584D;color:#fff;font:800 14px/1 Nunito,system-ui,sans-serif;padding:11px 16px;border-radius:999px;text-decoration:none;box-shadow:0 6px 18px rgba(0,0,0,.25)');
  a.addEventListener('click',function(e){ if(!confirm(hu?'Kil\u00e9psz a tesztb\u0151l \u00e9s visszamész az AngolOn oldalra? Az ezen az oldalon megadott v\u00e1laszaid elveszhetnek.':'Leave the test and go back to AngolOn? Your answers on this page may be lost.')) e.preventDefault(); });
  document.body.appendChild(a);
})();
