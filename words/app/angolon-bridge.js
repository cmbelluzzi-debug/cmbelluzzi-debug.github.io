/* Angolon unified-site bridge for Angolon Words (additive; the original app.js is unchanged).
   Supports links of the form  words/app/index.html#import=<url-encoded "english = magyar" lines>&name=<set name>
   It opens "Add Words → Paste List" with the list filled in and shows the preview. The learner still presses Save,
   so nothing is stored without their action and existing sets are never replaced. */
(function(){
  function run(){
    const m = location.hash.match(/import=([^&]*)/); if (!m) return;
    const name = (location.hash.match(/name=([^&]*)/) || [])[1];
    let text = ''; try { text = decodeURIComponent(m[1]); } catch(e){ return; }
    if (typeof addWords !== 'function') return;
    if (typeof defaultProfile === 'function') draftProfile = defaultProfile('vocab');   /* lesson imports are always English/Hungarian vocabulary */
    addWords('paste');
    const ta = document.getElementById('paste-list'); if (!ta) return;
    ta.value = text;
    if (typeof previewPaste === 'function') previewPaste();
    setTimeout(() => { const n = document.getElementById('set-name'); if (n && name) { try { n.value = decodeURIComponent(name); } catch(e){} } }, 50);
    history.replaceState(null, '', location.pathname + location.search);
  }
  window.addEventListener('load', () => setTimeout(run, 300));
})();
