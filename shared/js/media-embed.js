/* Media helpers (pass 3).
   1) Facebook video: a click-to-load facade. Nothing is loaded from Facebook until the visitor presses play.
      The embed uses Facebook's public video plugin; the direct link always stays visible as a fallback.
   2) The Seven: plays shared/media/the-seven.mp4 when ANGOLON_CONFIG.media.sevenVideo is set. */
(function(){
  const A = window.Angolon; if (!A) return;
  const CFG = A.config || {}, ext = CFG.external || {}, media = CFG.media || {};
  // Resolved from the confirmed share link (facebook.com/share/v/1A9MS1N2Rx) on 2026-11-28.
  const FB_VIDEO = 'https://www.facebook.com/angoloniskola.hu/videos/635853792457504/';
  document.querySelectorAll('[data-fb-play]').forEach(b => b.addEventListener('click', () => {
    const box = b.closest('[data-fb-video]'); if (!box) return;
    const f = document.createElement('iframe');
    const W = Math.max(220, Math.floor(box.getBoundingClientRect().width || box.parentElement.clientWidth || 320));
    f.src = 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(FB_VIDEO) + '&show_text=false&autoplay=true&width=' + W;
    f.setAttribute('width', W); f.style.maxWidth = '100%';
    box.classList.add('fb-loaded');
    f.title = 'AngolOn methodology video (Facebook)'; f.allow = 'autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share'; f.allowFullscreen = true;
    f.setAttribute('loading','lazy'); box.innerHTML = ''; box.append(f);
  }));
  const sb = document.getElementById('seven-box');
  if (sb) {
    if (media.sevenVideo) sb.innerHTML = '<video controls preload="none" playsinline width="910" height="512" poster="' + A.root + (media.sevenPoster || '') + '"><source src="' + A.root + media.sevenVideo + '" type="video/mp4"></video>';
    else { sb.innerHTML = '<div class="fb-facade"><p data-i18n="create.seven.missing"></p></div>'; A.apply(sb); }
  }
})();
