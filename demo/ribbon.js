/* Angolon guest demo bar: moves between the demo parts and clears this browser's demo data. */
(function(){
  if(window.__ribbon)return;window.__ribbon=1;
  function go(){
    var s=document.createElement('style');
    s.textContent='#ad-pill{position:fixed;z-index:2147483000;top:calc(8px + env(safe-area-inset-top,0px));right:8px;font:600 12px/1.2 system-ui,sans-serif}#ad-pill button.t{background:#1f3b36;color:#f6efdf;border:0;border-radius:999px;padding:8px 12px;min-height:36px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.3)}#ad-menu{display:none;margin-top:6px;background:#fffaf0;color:#1f3b36;border:1px solid #cdbf9f;border-radius:14px;padding:8px;min-width:210px;box-shadow:0 6px 20px rgba(0,0,0,.3)}#ad-pill.open #ad-menu{display:block}#ad-menu a,#ad-menu button{display:block;width:100%;text-align:left;background:none;border:0;color:inherit;font:600 14px/1.2 system-ui,sans-serif;padding:11px 10px;min-height:44px;border-radius:9px;text-decoration:none;cursor:pointer}#ad-menu a:hover,#ad-menu button:hover{background:#efe4c8}#ad-menu small{display:block;padding:6px 10px;font-weight:400;color:#5b6b66}';
    document.head.appendChild(s);
    var d=document.createElement('div');d.id='ad-pill';
    d.innerHTML='<button class="t" type="button" aria-expanded="false" aria-controls="ad-menu">Demo menu</button><div id="ad-menu" role="menu"><a href="/demo/">Demo start</a><a href="/mobile/">Mobile app demo</a><a href="/">Website</a><a href="/words/">Words</a><a href="/test/independent/">Level check</a><button type="button" id="ad-reset">Reset my demo data</button><small>Guest demo. Fictional data, kept only in this browser.</small></div>';
    document.body.appendChild(d);
    var t=d.querySelector('.t');
    t.onclick=function(){d.classList.toggle('open');t.setAttribute('aria-expanded',d.classList.contains('open'))};
    d.querySelector('#ad-reset').onclick=function(){
      try{var st=window.localStorage;st.clear();window.sessionStorage.clear()}catch(e){}
      try{if(indexedDB.databases){indexedDB.databases().then(function(l){l.forEach(function(x){if(x.name&&x.name.indexOf('angolon-demo::')===0)indexedDB.deleteDatabase.call(indexedDB,x.name.slice(14))})})}}catch(e){}
      setTimeout(function(){location.reload()},300)};
  }
  if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
})();
