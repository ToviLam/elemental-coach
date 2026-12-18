/**
 * Josephine audio player — drop into index.html as a <script> or a module.
 *
 * Usage:
 *   await Josephine.load();                            // preload manifest
 *   Josephine.say('hundred', 'legs', 'cue');           // play a random cue variant
 *   Josephine.say('hundred', 'legs', 'good');          // play a random praise variant
 *   Josephine.say('hundred', 'legs', 'rx');            // play a random prescription
 *   Josephine.setMuted(true);                          // silence
 *   Josephine.cadence(9);                              // min seconds between cues
 *
 * File layout: audio/josephine/{slug}_{check_id}_{kind}_v{n}.mp3
 * Falls back to Web Speech synthesis if an MP3 isn't bundled.
 */
(function(global){
  'use strict';

  const AUDIO_BASE = 'audio/josephine/';
  const V_COUNT = 4;  // variants per (check, kind)

  let muted = false;
  let minGap = 9000;      // ms between cues
  let lastSpokeAt = 0;
  let currentAudio = null;
  let recentHistory = [];  // last 3 clip filenames, to avoid immediate repeats

  // Pick a variant index 1..V_COUNT, avoiding the last played variant for the same (slug, check, kind)
  function pickVariant(slug, check, kind){
    const key = `${slug}_${check}_${kind}`;
    const recent = recentHistory.filter(h => h.startsWith(key)).slice(-1)[0];
    let candidates = [1,2,3,4];
    if(recent){
      const lastN = parseInt(recent.split('_v')[1]);
      candidates = candidates.filter(n => n !== lastN);
    }
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function stop(){
    if(currentAudio){
      try { currentAudio.pause(); } catch(e){}
      currentAudio = null;
    }
    if(typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
  }

  function speakViaFallback(text){
    if(typeof speechSynthesis === 'undefined') return;
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.85;
    u.pitch = 1.1;
    // Match Josephine's voice preference order
    const voices = speechSynthesis.getVoices();
    const want = ['Ava','Zoe','Nicky','Wavenet-F','Neural2-F','Samantha','Allison'];
    for(const name of want){
      const v = voices.find(v => v.name.includes(name));
      if(v){ u.voice = v; break; }
    }
    speechSynthesis.speak(u);
  }

  /**
   * Speak something.
   * @param {string} slug      e.g. 'hundred'
   * @param {string} check     e.g. 'legs'
   * @param {'cue'|'good'|'rx'} kind
   * @param {string} [fallbackText]  text for Web Speech if MP3 is missing
   * @returns {Promise<void>}
   */
  async function say(slug, check, kind, fallbackText){
    if(muted) return;
    const now = Date.now();
    if(now - lastSpokeAt < minGap) return;  // honor cadence
    lastSpokeAt = now;

    const v = pickVariant(slug, check, kind);
    const filename = `${slug}_${check}_${kind}_v${v}.mp3`;
    recentHistory.push(filename);
    if(recentHistory.length > 20) recentHistory.shift();

    const audio = new Audio(AUDIO_BASE + filename);
    audio.volume = 1.0;
    currentAudio = audio;

    return new Promise((resolve) => {
      audio.addEventListener('ended', () => {
        if(currentAudio === audio) currentAudio = null;
        resolve();
      }, { once: true });
      audio.addEventListener('error', () => {
        // Clip not bundled — fall back to Web Speech
        if(fallbackText) speakViaFallback(fallbackText);
        if(currentAudio === audio) currentAudio = null;
        resolve();
      }, { once: true });
      audio.play().catch(() => {
        if(fallbackText) speakViaFallback(fallbackText);
        if(currentAudio === audio) currentAudio = null;
        resolve();
      });
    });
  }

  function setMuted(b){
    muted = !!b;
    if(muted) stop();
  }

  function cadence(seconds){
    minGap = Math.max(1, seconds) * 1000;
  }

  // Preload manifest (optional — gives you a count of available clips)
  async function load(){
    try {
      const r = await fetch(AUDIO_BASE + 'manifest.json');
      if(r.ok){
        const m = await r.json();
        console.log(`Josephine: ${m.count || '?'} clips loaded`);
        return m;
      }
    } catch(e){}
    return null;
  }

  global.Josephine = { say, stop, setMuted, cadence, load };
})(window);
