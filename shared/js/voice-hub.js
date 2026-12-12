/* Classroom playback for matching recordings. Computer voice is retired. */
(function(){
  const A = window.Angolon; if (!A) return;
  const KEY = 'angolon.class.voice';
  let map = null, mapP = null;
  const loadMap = () => mapP || (mapP = fetch(A.root + 'audio/classroom-audio-map.json', {cache:'no-cache'}).then(r => r.ok ? r.json() : null).catch(() => null).then(j => (map = j || {items:[]})));
  const pref = () => { try { return localStorage.getItem(KEY) === 'on'; } catch(e){ return false; } };
  const setPref = on => { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch(e){} window.dispatchEvent(new CustomEvent('angolon:voicepref', {detail:{on}})); };
  /* Policy 2026-12-06: every intended English target has a Chrisler recording, so the temporary computer voice is retired. Missing recording = silence, never another voice. */
  const COMPUTER_VOICE = false;
  const canSpeak = () => COMPUTER_VOICE && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  let recorded = null;
  function stop(){ A.voice?.stopInline(); recorded?.pause(); recorded = null; }
  async function speak(o = {}){
    stop();
    const query = o.id ? {id:o.id} : {type:o.kind || 'word', key:o.key || o.text};
    if (await A.voice?.playInline(query)) return {via:'chrisler'};
    const map = await loadMap();
    const item = (map.items || []).find(x => x.id === o.id || (o.text && x.text === o.text));
    if (item?.recorded?.status !== 'approved' || !item.recorded.src) return {via:'none'};
    recorded = new Audio(A.root + item.recorded.src);
    recorded.play().catch(() => {});
    return {via:'recorded'};
  }
  A.speak = speak; A.speakStop = stop;
  A.voiceHub = {computerVoice: COMPUTER_VOICE, pref, setPref, canSpeak, loadMap, items: () => (map && map.items) || [], stop};
  window.addEventListener('pagehide', stop);
})();
