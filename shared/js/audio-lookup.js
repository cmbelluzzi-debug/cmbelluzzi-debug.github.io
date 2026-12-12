/* AngolOn shared audio lookup (V5.4 standard: approved recorded/generated audio only, NO browser text-to-speech).
   window.ANGOLON_AUDIO (shared/js/audio-registry.js) maps fnv1a("<lang>|<exact text>") -> file path relative to the site root.
   Registry source of truth: docs/AUDIO_ASSET_REGISTRY.json (text, file, voice, approved, used_in). */
(function(){
  function fnv(s){ let h=0x811c9dc5; const b=new TextEncoder().encode(s); for (const x of b){ h^=x; h=Math.imul(h,0x01000193)>>>0; } return ('0000000'+h.toString(16)).slice(-8); }
  window.AngolonAudio = {
    fnv,
    find(text, lang){ if (!text) return null; const m = window.ANGOLON_AUDIO || {}; return m[fnv((lang||'en')+'|'+String(text).trim())] || null; },
    root(){ return (window.Angolon && window.Angolon.root) || document.documentElement.dataset.root || ''; }
  };
})();
