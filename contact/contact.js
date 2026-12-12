/* Website patch R02: Contact page. The contact and registration questionnaire is the owner's existing Google Form, embedded here once its public link is
   set in config/site.config.js (external.contactForm). Until then the page shows the direct way to register (email / phone). Nothing is collected by this site. */
(function(){
  const A = window.Angolon, CFG = A.config || {}, c = CFG.contact || {}, t = k => A.t(k);
  const lines = document.getElementById('contact-lines');
  lines.innerHTML = (c.email ? '✉️ <a href="mailto:'+c.email+'">'+c.email+'</a><br>' : '') + (c.phone ? '📞 <a href="tel:'+c.phone.replace(/\s/g,'')+'">'+c.phone+'</a>' : '');
  const slot = document.getElementById('form-slot');
  const formUrl = () => { const u = (CFG.external || {}).contactForm || ''; return /^https:\/\/docs\.google\.com\/forms\/d\/e\/[A-Za-z0-9_-]+\/viewform(\?[A-Za-z0-9=&_%.-]*)?$/.test(u) ? u : ''; };
  const h = (tag, attrs, ...kids) => { const e = document.createElement(tag); Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v)); kids.forEach(x => e.append(x.nodeType ? x : document.createTextNode(x))); return e; };
  function paint(){
    slot.replaceChildren(); const url = formUrl(); const rd = document.getElementById('reg-d'); if (rd) rd.hidden = !url;   /* the "form asks for…" sentence only when a form is shown */
    if (url) {
      const u = new URL(url); u.searchParams.set('embedded', 'true');
      slot.append(h('iframe', {src:u.href, title:t('contact.form.title'), width:'100%', height:'1500', loading:'lazy', style:'border:0;max-width:100%;background:#fff;border-radius:12px', referrerpolicy:'no-referrer'}),
        h('p', {class:'caption'}, h('a', {href:url, target:'_blank', rel:'noopener'}, t('contact.reg.new'))), h('p', {class:'caption'}, t('contact.privacy')));
    } else {
      slot.append(h('p', {}, t('contact.reg.fallback')), h('div', {style:'display:flex;gap:10px;flex-wrap:wrap'},
        c.email ? h('a', {class:'btn btn-red', href:'mailto:'+c.email+'?subject='+encodeURIComponent(t('contact.reg.t'))}, t('contact.reg.email')) : '',
        c.phone ? h('a', {class:'btn btn-light', href:'tel:'+c.phone.replace(/\s/g,'')}, c.phone) : ''));
    }
  }
  paint(); window.addEventListener('angolon:lang', paint); window.addEventListener('angolon:ready', paint);
})();
