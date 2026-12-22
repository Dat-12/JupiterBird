// Jupiter Bird 2011 — 06_audio (Phase 10 modularize; ex assets/index.html)
'use strict';

  var masterGain = null;
  var masterComp = null;
  var bgmGain = null;   // BGM bus (feeds masterGain so the volume slider applies)
  var bgmOn = true;
  var bgmVol = 1;       // BGM volume multiplier 0..1.5 (0-150%)
  var bgmState = '';
  var bgmTrack = '';    // current track key ('' = none scheduled)
  var bgmStep = 0;      // 16th-note step counter
  var bgmNextT = 0;     // next scheduled step time (audio clock)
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
          // BGM bus: one gain node all BGM voices route through.
          bgmGain = audio.createGain();
          bgmGain.gain.value = 0;
          bgmGain.connect(masterGain || masterComp || audio.destination);
        }
        loadKeysBuffer();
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

  // --- keys_alert.mp3 voice: decoded into the shared AudioContext ---
  // HTMLAudioElement ducked/fought Web Audio on Android WebView (audio focus
  // held long after the clip ended). One AudioContext avoids that entirely.
  var keysVoiceBuf = null;      // decoded AudioBuffer
  var keysVoiceDecoding = false;
  var keysVoiceSrc = null;      // active AudioBufferSourceNode
  var keysVoiceGain = null;     // active voice gain (for live mixer/volume sync)
  var keysVoicePending = null;  // request waiting on decodeAudioData
  var keysPlaySeq = 0;
  var keysAlertCount = 0;
  var bossRoarCount = 0;
  var lastKeysAlertTag = '';
  var lastKeysPlaybackRate = 1;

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

  function loadKeysBuffer() {
    if (keysVoiceBuf || keysVoiceDecoding || !audio || typeof audio.decodeAudioData !== 'function') return;
    if (typeof KEYS_MP3_B64 !== 'string' || typeof atob !== 'function') return;
    keysVoiceDecoding = true;
    var settled = false;
    function finish(buf) {
      if (settled) return;
      settled = true;
      keysVoiceDecoding = false;
      if (!buf) return;
      keysVoiceBuf = buf;
      var req = keysVoicePending;
      keysVoicePending = null;
      if (req && req.seq === keysPlaySeq) startKeysVoice(req);
    }
    try {
      var bin = atob(KEYS_MP3_B64);
      var bytes = new Uint8Array(bin.length);
      for (var ki = 0; ki < bin.length; ki++) bytes[ki] = bin.charCodeAt(ki);
      var res = audio.decodeAudioData(bytes.buffer, finish, function () { finish(null); });
      if (res && typeof res.then === 'function') {
        res.then(function (buf) { finish(buf); }, function () { finish(null); });
      }
    } catch (e) {
      finish(null);
    }
  }

  function startKeysVoice(req) {
    if (!audio || !keysVoiceBuf || typeof audio.createBufferSource !== 'function') return false;
    var vol = keysAlertTargetVol(lastKeysAlertTag || 'rush');
    if (vol <= 0) return false;
    try {
      var rate = req.rate || 1;
      var t0 = audio.currentTime;
      var endSec = Math.max(0.05, req.maxMs / 1000);
      var fadeSec = Math.max(0, Math.min(req.fadeMs || 0, req.maxMs) / 1000);
      var src = audio.createBufferSource();
      src.buffer = keysVoiceBuf;
      src.playbackRate.setValueAtTime(rate, t0);
      var g = audio.createGain();
      g.gain.setValueAtTime(vol, t0);
      if (fadeSec > 0 && endSec > fadeSec) {
        g.gain.setValueAtTime(vol, t0 + endSec - fadeSec);
        g.gain.linearRampToValueAtTime(0.0001, t0 + endSec);
      }
      src.connect(g);
      // Voice gain already includes master volume/mixer, so bypass masterGain
      // (but share the same compressor/destination) to avoid double scaling.
      g.connect(masterComp || audio.destination);
      src.onended = function () {
        if (keysVoiceSrc === src) { keysVoiceSrc = null; keysVoiceGain = null; }
      };
      keysVoiceSrc = src;
      keysVoiceGain = g;
      src.start(t0);
      src.stop(t0 + endSec + 0.05);
      return true;
    } catch (e) {
      keysVoiceSrc = null;
      keysVoiceGain = null;
      return false;
    }
  }

  function stopKeysAlert() {
    keysPlaySeq++;
    keysVoicePending = null;
    var src = keysVoiceSrc;
    keysVoiceSrc = null;
    keysVoiceGain = null;
    if (!src) return;
    try { src.onended = null; } catch (e) {}
    try { src.stop(0); } catch (e) {}
    try { src.disconnect(); } catch (e) {}
  }

  function syncKeysAudioVolume() {
    if (!keysVoiceGain || !audio) return;
    var v = keysAlertTargetVol(lastKeysAlertTag || 'rush');
    if (v <= 0) { stopKeysAlert(); return; }
    try {
      keysVoiceGain.gain.cancelScheduledValues(audio.currentTime);
      keysVoiceGain.gain.setValueAtTime(v, audio.currentTime);
    } catch (e) {}
  }

  function playKeysAlert(tag, opts) {
    keysAlertCount++;
    lastKeysAlertTag = tag || '';
    var isBoss = !!(opts && opts.bossMode);
    if (isBoss) bossRoarCount++;
    var rate = isBoss ? 0.62 : 1.0;
    lastKeysPlaybackRate = rate;
    var vol = keysAlertTargetVol(tag);
    if (vol <= 0) return false;
    if (isBoss) {
      sfxBossSub(tag === 'boss_shatter' ? 1.15 : 0.8, 0.16, tag === 'boss_shatter' ? 'death' : 'hazard');
    }
    stopKeysAlert();
    var seq = keysPlaySeq;
    if (!opts) opts = {};
    // 'caught' passes no maxMs: cap it so a long clip can never linger.
    if (!(opts.maxMs > 0)) { opts.maxMs = 3000; opts.fadeMs = 350; }
    var req = { seq: seq, rate: rate, maxMs: opts.maxMs, fadeMs: opts.fadeMs };
    if (!audio || typeof audio.decodeAudioData !== 'function') return false;
    if (!keysVoiceBuf) {
      keysVoicePending = req;
      loadKeysBuffer();
      return keysVoiceSrc !== null || keysVoicePending === req;
    }
    return startKeysVoice(req);
  }

  // Per-stage BGM: 8 Web Audio synth tracks (bass + pad + arp + kick) chosen by
  // story theme / mode. Voice range 110-880 Hz so phone speakers reproduce it.
  var BGM_TRACKS = {
    //        bpm  kick        bass (16 steps, null=rest, semitones from A2)          pad chords (one per 8 steps)                     arp (16 steps, +1 octave)
    menu:  { bpm: 108, kick: [0, 8],       bass: [-7,null,null,null, -7,null,-5,null, -9,null,null,null, -5,null,-7,null], chords: [[-7,-2,2,5], [-9,-4,0,3], [-5,0,4,7], [-7,-2,2,5]], arp: [10,null,14,null, 17,null,14,null, 10,null,14,null, 19,null,17,null], wave: 'triangle' },
    ship:  { bpm: 112, kick: [0, 8],       bass: [0,null,null,0, null,null,0,null, -5,null,null,-5, null,null,3,null],     chords: [[0,4,7], [-5,0,4], [-2,2,5], [0,4,7]],                  arp: [12,null,16,null, 19,null,16,null, 12,null,16,null, 21,null,19,null], wave: 'triangle' },
    wreck: { bpm: 92,  kick: [0],          bass: [-5,null,null,null, null,null,-5,null, -7,null,null,null, null,null,null,null], chords: [[-5,-1,2], [-7,-3,0], [-5,-1,2], [-10,-5,-1]],    arp: [7,null,null,11, null,null,14,null, 7,null,null,11, null,null,null,null], wave: 'sine' },
    alarm: { bpm: 132, kick: [0,4,8,12],   bass: [0,0,null,0, 0,null,0,null, 0,0,null,0, 1,null,0,null],                   chords: [[0,3,7], [0,3,7], [1,4,8], [0,3,7]],                   arp: [12,12,null,12, 15,null,12,null, 12,12,null,12, 16,null,15,null], wave: 'square' },
    storm: { bpm: 124, kick: [0,4,8,12],   bass: [-2,null,-2,null, -2,null,-2,null, -7,null,-7,null, -4,null,-4,null],     chords: [[-2,2,5], [-7,-3,0], [-4,0,3], [-2,2,5]],              arp: [10,null,13,null, 10,null,15,null, 10,null,13,null, 17,null,15,null], wave: 'sawtooth' },
    ice:   { bpm: 100, kick: [0],          bass: [-12,null,null,null, null,null,null,null, -8,null,null,null, null,null,null,null], chords: [[-12,-8,-5], [-10,-6,-3], [-12,-8,-5], [-13,-9,-5]], arp: [12,null,16,null, 19,null,null,16, 12,null,16,null, 21,null,19,null], wave: 'sine' },
    deep:  { bpm: 116, kick: [0, 8],       bass: [-7,null,null,-7, null,-7,null,null, -8,null,null,-8, null,-7,null,null], chords: [[-7,-3,0], [-8,-5,-1], [-7,-3,0], [-10,-6,-3]],        arp: [5,null,null,8, null,null,12,null, 5,null,null,8, null,13,null,null], wave: 'triangle' },
    boss:  { bpm: 140, kick: [0,3,8,11],   bass: [0,null,0,null, 0,null,3,null, 0,null,0,null, -2,null,-4,null],           chords: [[0,3,7], [0,3,7], [-2,2,5], [-4,0,3]],                 arp: [12,null,13,null, 12,null,15,null, 12,null,13,null, 12,null,10,null], wave: 'square' }
  };

  function bgmTrackKey() {
    if (mode === 'story' && level) {
      if (level.boss && state === 'play') return 'boss';
      var t = level.theme;
      if (t === 'alarm') return 'alarm';
      if (t === 'storm') return 'storm';
      if (t === 'ice') return 'ice';
      if (t === 'wreck' || t === 'earth') return 'wreck';
      if (t === 'pad' || t === 'cabin' || t === 'bridge') return 'ship';
      return 'deep';
    }
    return 'menu'; // ready screen, menu, endless, daily
  }

  function bgmVoice(type, freq, t, dur, vol, slideTo) {
    var o = audio.createOscillator();
    var g = audio.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(bgmGain);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  function scheduleBgm() {
    var trk = BGM_TRACKS[bgmTrack];
    if (!trk) return;
    var stepDur = 60 / trk.bpm / 4; // 16th note
    var horizon = audio.currentTime + 0.3; // short lookahead
    if (bgmNextT < audio.currentTime) bgmNextT = audio.currentTime + 0.05;
    while (bgmNextT < horizon) {
      var s = bgmStep % 16;
      if (trk.kick.indexOf(s) >= 0) bgmVoice('sine', 130, bgmNextT, 0.12, 0.16, 42);
      var b = trk.bass[s];
      if (b !== null && b !== undefined) bgmVoice('triangle', 110 * Math.pow(2, b / 12), bgmNextT, stepDur * 1.8, 0.12);
      if (s % 8 === 0) {
        var ch = trk.chords[(bgmStep / 8) % trk.chords.length];
        for (var ci = 0; ci < ch.length; ci++) {
          bgmVoice('sine', 110 * Math.pow(2, (ch[ci] + 12) / 12), bgmNextT, stepDur * 8, 0.055);
        }
      }
      var a = trk.arp[s];
      if (a !== null && a !== undefined) bgmVoice(trk.wave, 220 * Math.pow(2, a / 12), bgmNextT, stepDur * 0.9, 0.045);
      bgmStep++;
      bgmNextT += stepDur;
    }
  }

  function updateBgm() {
    if (!audio || !bgmGain) return;
    var want = bgmOn && volume > 0 && !paused && !document.hidden && audio.state === 'running';
    var st = want ? '1' : '0';
    var trk = want ? bgmTrackKey() : '';
    var full = st + ':' + trk;
    if (full !== bgmState) {
      if (trk !== bgmTrack) { bgmTrack = trk; bgmStep = 0; bgmNextT = 0; }
      bgmState = full;
    }
    try {
      // 0.20 (~+21 dB vs the old near-silent drone); never ducked by keys voice.
      bgmGain.gain.setTargetAtTime(want ? 0.20 * bgmVol : 0.0001, audio.currentTime, 0.25);
      if (want && bgmTrack) scheduleBgm();
    } catch (e) {}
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

