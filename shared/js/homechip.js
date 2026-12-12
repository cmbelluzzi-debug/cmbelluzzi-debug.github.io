/* Angolon Home chip: a small, always-visible way back to the Angolon home page for pages that are full-screen tools or games and do not carry the normal site header.
   Standalone (no dependencies). Usage: <script src="…/shared/js/homechip.js"></script> */
(function(){
  if (document.getElementById('ag-homechip') || document.querySelector('header.ag-header')) return;
  var me = document.currentScript, src = me && me.src ? me.src : '', root = src ? src.replace(/shared\/js\/homechip\.js.*$/, '') : '../';
  var lang = 'hu'; try { lang = localStorage.getItem('angolon.lang') || localStorage.getItem('ap.lang') || 'hu'; } catch(e){}
  var a = document.createElement('a'); a.id = 'ag-homechip'; a.href = root; a.setAttribute('aria-label', lang === 'en' ? 'Back to the Angolon home page' : 'Vissza az Angolon főoldalra');
  a.innerHTML = '<span aria-hidden="true">⌂</span> <b>' + (lang === 'en' ? 'Angolon home' : 'Angolon főoldal') + '</b>';
  a.style.cssText = 'position:fixed;left:max(8px,env(safe-area-inset-left));top:max(8px,env(safe-area-inset-top));z-index:2147483000;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 12px;border-radius:999px;background:rgba(251,244,226,.96);color:#0B3F4C;border:1.5px solid #C28F3B;font:700 14px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-decoration:none;box-shadow:0 2px 10px rgba(0,0,0,.25)';
  (document.body || document.documentElement).appendChild(a);
})();
