// audio.js — tiny WebAudio synth for feedback sounds (no audio assets).
(function () {
  'use strict';
  var ctx = null;
  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, start, dur, type, gain) {
    var ac = ensure();
    if (!ac) return;
    var osc = ac.createOscillator();
    var amp = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ac.currentTime + start);
    amp.gain.setValueAtTime(0.0001, ac.currentTime + start);
    amp.gain.exponentialRampToValueAtTime(gain || 0.14, ac.currentTime + start + 0.018);
    amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
    osc.connect(amp); amp.connect(ac.destination);
    osc.start(ac.currentTime + start);
    osc.stop(ac.currentTime + start + dur + 0.05);
  }
  window.AtlasAudio = {
    found: function (streak) {
      var base = 620 + Math.min(streak, 8) * 45;
      tone(base, 0, 0.16, 'sine', 0.16);
      tone(base * 1.335, 0.07, 0.2, 'sine', 0.14);
      tone(base * 2, 0.14, 0.24, 'triangle', 0.1);
    },
    wrong: function () { tone(185, 0, 0.22, 'sawtooth', 0.07); tone(147, 0.05, 0.26, 'sawtooth', 0.06); },
    hint: function () { tone(880, 0, 0.14, 'triangle', 0.12); tone(1174, 0.1, 0.18, 'triangle', 0.1); },
    complete: function () {
      [523, 659, 784, 1046].forEach(function (f, i) { tone(f, i * 0.11, 0.34, 'triangle', 0.15); });
    },
    click: function () { tone(440, 0, 0.07, 'triangle', 0.07); }
  };
})();
