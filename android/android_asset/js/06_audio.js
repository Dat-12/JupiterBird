// Jupiter Bird 2011 — 06_audio (Phase 10 modularize; ex assets/index.html)
'use strict';

  var masterGain = null;
  var masterComp = null;
  var bgmOn = true;
  var bgmNodes = null;
  var bgmState = '';
  var lastToneAt = {};

  function ensureAudio() {
    if (!audio) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          audio = new AC();
          if (audio.createDynamicsCompressor) {
            masterComp = audio.createDynamicsCompressor();
            masterComp.threshold.value = -14;
            masterComp.knee.value = 18;
            masterComp.ratio.value = 6;
            masterComp.attack.value = 0.005;
            masterComp.release.value = 0.12;
            masterComp.connect(audio.destination);
          }
          masterGain = audio.createGain ? audio.createGain() : null;
          if (masterGain) {
            masterGain.gain.value = clamp(volume, 0, 1);
            masterGain.connect(masterComp || audio.destination);
          }
        }
      } catch (e) {}
    }
    if (audio && audio.state === 'suspended') {
      try { audio.resume(); } catch (e) {}
    }
  }

  function tone(freq, dur, type, vol, slideTo, group, delaySec) {
    if (volume <= 0 || !audio || audio.state !== 'running') return;
    vol = vol || 0.05;
    // reward/power/death got a base lift so the flatter 1.0 mixer stays as loud.
    if (group === 'reward' || group === 'power' || group === 'death') vol *= 1.35;
    var m = group && mixer ? mixer[group] : null;
    if (m) {
      if (m.wave !== 'auto') type = m.wave;
      vol *= m.vol;
      if (vol <= 0) return;
    }
    try {
      var t = audio.currentTime + (delaySec || 0);
      // Rate-limit identical tones (25ms), except rewards which may stack.
      var tkey = (group || 'x') + ':' + freq;
      if (group !== 'reward' && lastToneAt[tkey] !== undefined &&
          t - lastToneAt[tkey] < 0.025) return;
      lastToneAt[tkey] = t;
      var o = audio.createOscillator();
      var g = audio.createGain();
      o.type = type || 'square';
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(masterGain || masterComp || audio.destination);
      o.start(t);
      o.stop(t + dur + 0.03);
    } catch (e) {}
  }

  function sfxFlap() {
    tone(420, 0.06, 'square', 0.025, 580, 'flap');
  }

  function sfxScore() {
    tone(720, 0.06, 'triangle', 0.025, null, 'reward', 0);
    tone(1080, 0.08, 'triangle', 0.025, null, 'reward', 0.06);
  }

  function sfxHit() {
    tone(190, 0.13, 'sawtooth', 0.07, 80, 'crash');
  }

  function sfxDie() {
    tone(300, 0.28, 'triangle', 0.06, 60, 'death');
  }

  function sfxStun() {
    tone(150, 0.18, 'sawtooth', 0.05, 70, 'crash', 0);
    tone(240, 0.12, 'triangle', 0.03, 120, 'crash', 0.09);
  }

  function sfxShield() {
    tone(1200, 0.1, 'sine', 0.05, 1700, 'power');
  }

  function sfxPower() {
    tone(760, 0.08, 'sine', 0.05, null, 'power', 0);
    tone(1140, 0.1, 'sine', 0.05, null, 'power', 0.07);
  }

  function sfxCaught() {
    tone(120, 0.5, 'triangle', 0.09, 45, 'death');
  }

  // --- keys_alert.mp3 voice (single shared HTMLAudioElement) ---
  var KEYS_MP3_SRC = 'keys_alert.mp3';
  var keysAudio = null;
  var keysFadeTimer = null;
  var keysStopTimer = null;
  var keysFadeLeft = 0;   // ms remaining until the scheduled fade starts
  var keysFadeLen = 0;    // fade duration in ms
  var keysFadeSeq = 0;
  var keysPlaySeq = 0;
  var keysAlertCount = 0;
  var bossRoarCount = 0;
  var lastKeysAlertTag = '';
  var lastKeysPlaybackRate = 1;

  function ensureKeysAudio() {
    if (keysAudio) return keysAudio;
    if (typeof Audio !== 'function') return null;
    try {
      var a = new Audio(KEYS_MP3_SRC);
      a.preload = 'auto';
      a.loop = false;
      keysAudio = a;
    } catch (e) {
      keysAudio = null;
    }
    return keysAudio;
  }

  function keysAlertTargetVol(tag) {
    if (volume <= 0) return 0;
    var grp = (tag === 'caught' || tag === 'boss_shatter') ? 'death' : 'hazard';
    var mv = (mixer && mixer[grp]) ? mixer[grp].vol : 1;
    var base = tag === 'rush' ? 0.85 : 1.0;
    return clamp(base * mv * volume, 0, 1);
  }

  function sfxBossSub(dur, vol, group) {
    tone(55, dur || 0.65, 'triangle', vol || 0.14, 35, group || 'hazard');
    tone(110, (dur || 0.65) * 0.7, 'sawtooth', (vol || 0.14) * 0.35, 52, group || 'hazard');
  }

  function stopKeysAlert() {
    keysPlaySeq++;
    keysFadeLeft = 0;
    if (keysFadeTimer) { clearInterval(keysFadeTimer); keysFadeTimer = null; }
    if (keysStopTimer) { clearTimeout(keysStopTimer); keysStopTimer = null; }
    if (!keysAudio) return;
    try {
      keysAudio.pause();
      keysAudio.currentTime = 0;
      keysAudio.playbackRate = 1;
      keysAudio.preservesPitch = true;
      if ('webkitPreservesPitch' in keysAudio) keysAudio.webkitPreservesPitch = true;
      if ('mozPreservesPitch' in keysAudio) keysAudio.mozPreservesPitch = true;
    } catch (e) {}
  }

  function fadeOutKeysAlert(ms, seq) {
    if (seq !== undefined && seq !== keysPlaySeq) return;
    if (!keysAudio || keysAudio.paused) return;
    if (keysFadeTimer) clearInterval(keysFadeTimer);
    var steps = Math.max(1, Math.round(ms / 40));
    var startVol = keysAudio.volume || 0;
    var n = 0;
    keysFadeTimer = setInterval(function () {
      if (seq !== undefined && seq !== keysPlaySeq) { clearInterval(keysFadeTimer); keysFadeTimer = null; return; }
      n++;
      var k = Math.max(0, 1 - n / steps);
      try { keysAudio.volume = startVol * k; } catch (e) {}
      if (n >= steps) stopKeysAlert();
    }, 40);
  }

  // Jupiter ambient drone: 55Hz + 82.4Hz sine through a 180Hz lowpass.
  function updateBgm() {
    if (!audio) return;
    var want = bgmOn && volume > 0 && !paused && !document.hidden && audio.state === 'running';
    var duck = want && keysAudio && !keysAudio.paused;
    var st = (want ? '1' : '0') + (duck ? 'd' : '');
    if (st === bgmState) return;
    bgmState = st;
    try {
      if (want && !bgmNodes) {
        var f = audio.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 180;
        var g = audio.createGain();
        g.gain.value = 0;
        var o1 = audio.createOscillator();
        o1.type = 'sine';
        o1.frequency.value = 55;
        o1.connect(f);
        var o2 = audio.createOscillator();
        o2.type = 'sine';
        o2.frequency.value = 82.4;
        o2.connect(f);
        f.connect(g);
        g.connect(masterGain || audio.destination);
        o1.start();
        o2.start();
        bgmNodes = { g: g };
      }
      if (!bgmNodes) return;
      bgmNodes.g.gain.setTargetAtTime(want ? 0.018 * (duck ? 0.5 : 1) : 0.0001, audio.currentTime, 0.25);
    } catch (e) {}
  }

  // Driven from frame() so fades stop with the game clock instead of wall time.
  function updateKeysAudioTimers(dtMs) {
    if (keysFadeLeft <= 0) return;
    keysFadeLeft -= dtMs;
    if (keysFadeLeft > 0) return;
    keysFadeLeft = 0;
    fadeOutKeysAlert(keysFadeLen, keysFadeSeq);
  }

  function syncKeysAudioVolume() {
    if (!keysAudio || keysAudio.paused) return;
    var v = keysAlertTargetVol(lastKeysAlertTag || 'rush');
    if (v <= 0) stopKeysAlert();
    else try { keysAudio.volume = v; } catch (e) {}
  }

  function playKeysAlert(tag, opts) {
    keysAlertCount++;
    lastKeysAlertTag = tag || '';
    var isBoss = !!(opts && opts.bossMode);
    if (isBoss) bossRoarCount++;
    var vol = keysAlertTargetVol(tag);
    if (vol <= 0) return false;
    if (isBoss) {
      sfxBossSub(tag === 'boss_shatter' ? 1.15 : 0.8, 0.16, tag === 'boss_shatter' ? 'death' : 'hazard');
    }
    var a = ensureKeysAudio();
    if (!a) return false;
    stopKeysAlert();
    var seq = keysPlaySeq;
    try {
      var rate = isBoss ? 0.62 : 1.0;
      lastKeysPlaybackRate = rate;
      a.playbackRate = rate;
      a.preservesPitch = !isBoss;
      if ('webkitPreservesPitch' in a) a.webkitPreservesPitch = !isBoss;
      if ('mozPreservesPitch' in a) a.mozPreservesPitch = !isBoss;
      a.volume = vol;
      a.currentTime = 0;
      var p = a.play();
      if (p && typeof p.catch === 'function') p.catch(function () {});
      if (opts && opts.maxMs > 0) {
        var fadeMs = opts.fadeMs || 450;
        keysFadeLen = fadeMs;
        keysFadeSeq = seq;
        keysFadeLeft = Math.max(0, opts.maxMs - fadeMs);
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function sfxCoin() {
    tone(980, 0.05, 'triangle', 0.022, null, 'reward', 0);
    tone(1470, 0.07, 'triangle', 0.02, null, 'reward', 0.05);
  }

  function sfxUiTap() {
    tone(560, 0.035, 'triangle', 0.025, 680, 'reward');
  }

  function sfxUiClose() {
    tone(420, 0.04, 'triangle', 0.02, 310, 'flap');
  }

  function sfxBuy() {
    tone(523, 0.07, 'triangle', 0.03, null, 'reward', 0);
    tone(659, 0.07, 'triangle', 0.03, null, 'reward', 0.07);
    tone(784, 0.1, 'triangle', 0.03, null, 'reward', 0.14);
  }

  function sfxRingCombo(combo) {
    var base = 660 + Math.min(combo, 6) * 90;
    tone(base, 0.1, 'sine', 0.045, base * 1.25, 'reward');
  }

  function sfxBrakeOverheat() {
    tone(280, 0.22, 'sawtooth', 0.04, 95, 'crash');
  }

  function sfxKnock() {
    tone(150, 0.09, 'triangle', 0.05, 95, 'crash');
  }

  // One soft cue per hazard: sine only, quiet, short gentle slides.
  function sfxHazard(type) {
    if (type === 'vortex') {
      tone(180, 0.16, 'sine', 0.012, 105, 'hazard');
    } else if (type === 'meteor') {
      tone(260, 0.18, 'sine', 0.014, 135, 'hazard');
    } else if (type === 'plasma') {
      tone(700, 0.1, 'sine', 0.012, 390, 'hazard');
    } else if (type === 'storm') {
      tone(72, 0.24, 'sine', 0.014, 50, 'hazard');
    } else if (type === 'satellite') {
      tone(600, 0.1, 'sine', 0.012, 780, 'hazard');
    } else if (type === 'shards') {
      tone(1150, 0.07, 'sine', 0.01, 1550, 'hazard');
    } else if (type === 'diagbolt') {
      tone(320, 0.18, 'sine', 0.014, 90, 'hazard');
    }
  }

