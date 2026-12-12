/* Website patch R01: one clear sign-in entry on every page (header, menu, and the centre of the home page). It only links to the existing sign-in; the server still decides who may open what.
   GET /api/status answers about the caller only. Where that route does not exist (an archive copy of the site) nothing is shown. */
(function(){
  if (document.documentElement.hasAttribute('data-bare') || /^\/login\//.test(location.pathname)) return;
  const L={en:{in:'Sign in',google:'Sign in with Google',members:'Games and public word lists are free.',acct:'My AngolOn',out:'Sign out',aria:'Sign in to AngolOn'},
           hu:{in:'Belépés',google:'Belépés Google-lal',members:'A játékok és a nyilvános szólisták ingyenesek.',acct:'Az én AngolOnom',out:'Kijelentkezés',aria:'Bejelentkezés az AngolOnba'}};
  const lang=()=>{ try{ const v=localStorage.getItem('angolon.lang'); if(v==='en'||v==='hu') return v; }catch(e){} return /^hu/i.test(document.documentElement.lang||'hu')?'hu':'en'; };
  const loginHref=()=>'/login/?next='+encodeURIComponent(location.pathname+(/^#\/?[A-Za-z0-9\/_.~%?=&-]*$/.test(location.hash)?location.hash:''));
  let state=null;
  const css=document.createElement('link'); css.rel='stylesheet'; css.href='/shared/css/account.css'; document.head.append(css);
  function render(){
    document.querySelectorAll('.ag-acct,.ag-home-signin').forEach(n=>n.remove()); if(!state) return; const t=L[lang()];
    const mk=(html)=>{ const d=document.createElement('span'); d.className='ag-acct'; d.innerHTML=html; return d; };
    const box=state.signedIn
      ? mk(`<a class="ag-signin ag-in" href="/mobile/">${t.acct}</a><button type="button" class="ag-signout">${t.out}</button>`)
      : mk(`<a class="ag-signin" href="${loginHref()}" aria-label="${t.aria}">${t.in}</a>`);
    const top=document.querySelector('.ag-top-actions'); if(top) top.prepend(box);
    const dr=document.querySelector('.ag-dr-main'); if(dr) dr.prepend(box.cloneNode(true));
    document.querySelectorAll('.ag-signout').forEach(b=>{ b.onclick=()=>fetch('/api/logout',{method:'POST',credentials:'same-origin'}).finally(()=>location.reload()); });
    if(!state.signedIn && (location.pathname==='/'||/\/index\.html$/.test(location.pathname)) ){
      const note=document.querySelector('.hv-center .hv-note')||document.querySelector('.hv-center'); if(note){ const p=document.createElement('p'); p.className='ag-home-signin';
        p.innerHTML=`<a class="ag-signin-big" href="${loginHref()}">${t.google}</a><small>${t.members}</small>`; note.classList.contains('hv-note')?note.after(p):note.append(p); } }
  }
  fetch('/api/status',{credentials:'same-origin',cache:'no-store'}).then(r=>r.ok&&/json/.test(r.headers.get('content-type')||'')?r.json():null).catch(()=>null).then(s=>{ state=s&&typeof s.signedIn==='boolean'?s:null; render(); });
  document.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('[data-setlang]')) setTimeout(render,60); });
})();
