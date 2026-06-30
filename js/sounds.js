/* ============================================================
   SONIDOS - Web Audio API (sin archivos externos)
   ============================================================ */

const SoundManager = (function () {
  'use strict';

  let ctx = null;

  function getCtx() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (_) {
        return null;
      }
    }
    // Resume si está suspendido (requisito de navegadores modernos)
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    return ctx;
  }

  /** Tono simple */
  function tone(freq, duration, type, vol) {
    var c = getCtx();
    if (!c) return;
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, c.currentTime);
    gain.gain.setValueAtTime(vol || 0.15, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + duration);
  }

  /** Ruido blanco corto (para ticks, percusión) */
  function noise(duration, vol) {
    var c = getCtx();
    if (!c) return;
    var bufferSize = c.sampleRate * duration;
    var buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    var source = c.createBufferSource();
    source.buffer = buffer;
    var gain = c.createGain();
    gain.gain.setValueAtTime(vol || 0.04, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    source.connect(gain);
    gain.connect(c.destination);
    source.start(c.currentTime);
  }

  return {
    /** Click corto tipo botón */
    click: function () {
      tone(800, 0.08, 'square', 0.06);
    },

    /** Tick de la ruleta al pasar un segmento */
    tick: function () {
      noise(0.025, 0.06);
      tone(1200, 0.03, 'sine', 0.04);
    },

    /** Victorioso - acorde ascendente */
    win: function () {
      var c = getCtx();
      if (!c) return;
      // Tres notas en cascada ascendente
      var notes = [523, 659, 784]; // C5, E5, G5
      notes.forEach(function (freq, i) {
        var osc = c.createOscillator();
        var gain = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, c.currentTime + i * 0.12);
        gain.gain.setValueAtTime(0, c.currentTime + i * 0.12);
        gain.gain.linearRampToValueAtTime(0.12, c.currentTime + i * 0.12 + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + i * 0.12 + 0.35);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(c.currentTime + i * 0.12);
        osc.stop(c.currentTime + i * 0.12 + 0.4);
      });
    },

    /** Perdedor - tono descendente */
    lose: function () {
      tone(400, 0.25, 'triangle', 0.08);
      setTimeout(function () {
        tone(280, 0.3, 'triangle', 0.07);
      }, 150);
    },

    /** Bloqueado / error */
    block: function () {
      tone(180, 0.2, 'sawtooth', 0.06);
    },
  };
})();
