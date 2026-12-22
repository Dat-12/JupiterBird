// Jupiter Bird 2011 — 03_storage (Phase 10 modularize; ex assets/index.html)
'use strict';

  function safeGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function safeJson(key, fallback) {
    var raw = safeGet(key);
    if (!raw) return fallback;
    try {
      var parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function loadStores() {
    var b = parseInt(safeGet(BEST_KEY), 10);
    if (isFinite(b) && b > 0) best = b;

    var c = parseInt(safeGet(COIN_KEY), 10);
    if (isFinite(c) && c >= 0) coins = c;

    owned = { 'default': true };
    var arr = safeJson(OWNED_KEY, null);
    if (Array.isArray(arr)) {
      for (var i = 0; i < arr.length; i++) {
        if (skins[arr[i]]) owned[arr[i]] = true;
      }
    }

    var v = parseFloat(safeGet(VOLUME_KEY));
    if (isFinite(v)) volume = clamp(v, 0, 1);

    if (safeGet(BGM_KEY) === '0') bgmOn = false;
    var bv = parseFloat(safeGet(BGM_VOL_KEY));
    if (isFinite(bv)) bgmVol = clamp(bv, 0, MIXER_VOL_MAX);

    var mv = safeJson(MIXER_KEY, null);
    if (mv && typeof mv === 'object' && !Array.isArray(mv)) {
      for (var mi = 0; mi < MIXER_GROUPS.length; mi++) {
        var mg = MIXER_GROUPS[mi].key;
        var ms = mv[mg];
        if (!ms || typeof ms !== 'object') continue;
        var mvv = parseFloat(ms.vol);
        if (isFinite(mvv)) mixer[mg].vol = clamp(mvv, 0, MIXER_VOL_MAX);
        if (MIXER_WAVES.indexOf(ms.wave) >= 0) mixer[mg].wave = ms.wave;
      }
    }

    var s = safeGet(SKIN_KEY);
    if (s && skins[s] && owned[s]) {
      skin = s;
    } else if (s) {
      // Saved skin is no longer owned: fall back to the free default.
      skin = 'default';
      saveSkin();
    }

    var sl = parseInt(safeGet(STORY_KEY), 10);
    if (isFinite(sl)) storyLevelIdx = clamp(sl, 0, STORY_LEVELS.length - 1);
    storyEnded = safeGet(STORY_END_KEY) === '1';
    var st = safeJson(STORY_STARS_KEY, null);
    if (st && typeof st === 'object') {
      for (var si = 0; si < STORY_LEVELS.length; si++) {
        var n = parseInt(st[si], 10);
        if (isFinite(n) && n > 0) storyStars[si] = clamp(n, 1, 3);
      }
    }
    migrateStoryEnd();

    var lg = safeGet(LANG_KEY);
    if (lg === 'vi' || lg === 'en') LANG = lg;
    try { document.documentElement.lang = LANG; } catch (e) {}

    gfx = validateGfx(safeJson(GFX_KEY, null));
    applyGfx(false);

    var dv = safeJson(DAILY_KEY, null);
    if (dv && typeof dv === 'object' && !Array.isArray(dv)) {
      daily.date = typeof dv.date === 'string' ? dv.date : '';
      daily.last = typeof dv.last === 'string' ? dv.last : '';
      daily.best = Math.max(0, parseInt(dv.best, 10) || 0);
      daily.plays = clamp(parseInt(dv.plays, 10) || 0, 0, DAILY_PLAYS);
      daily.streak = Math.max(0, parseInt(dv.streak, 10) || 0);
    }
    syncDaily();
  }

  function saveBest() {
    try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) {}
  }

  function saveSkin() {
    try { localStorage.setItem(SKIN_KEY, skin); } catch (e) {}
  }

  var coinsDirty = false;
  function saveCoins() {
    coinsDirty = false;
    try { localStorage.setItem(COIN_KEY, String(coins)); } catch (e) {}
  }
  function markCoinsDirty() { coinsDirty = true; }
  function flushCoins() { if (coinsDirty) saveCoins(); }

  function saveOwned() {
    try {
      var arr = [];
      for (var k in owned) {
        if (owned[k]) arr.push(k);
      }
      localStorage.setItem(OWNED_KEY, JSON.stringify(arr));
    } catch (e) {}
  }

  function saveVolume() {
    try { localStorage.setItem(VOLUME_KEY, String(volume)); } catch (e) {}
  }

  function saveBgm() {
    try { localStorage.setItem(BGM_KEY, bgmOn ? '1' : '0'); } catch (e) {}
    try { localStorage.setItem(BGM_VOL_KEY, String(bgmVol)); } catch (e) {}
  }

  function saveLang() {
    try { localStorage.setItem(LANG_KEY, LANG); } catch (e) {}
  }

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function dayKey(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function todayKey() { return dayKey(new Date()); }

  function yesterdayKey() {
    var d = new Date();
    d.setDate(d.getDate() - 1);
    return dayKey(d);
  }

  function saveDaily() {
    try { localStorage.setItem(DAILY_KEY, JSON.stringify(daily)); } catch (e) {}
  }

  // Part 1 saves marked a 20-level story complete. Reopen Part 2 once:
  // a completed Part 2 always has a star on the new final level.
  function migrateStoryEnd() {
    if (!storyEnded || storyStars[STORY_LEVELS.length - 1]) return;
    storyEnded = false;
    storyLevelIdx = Math.max(storyLevelIdx, 20);
    saveStoryEnd();
    saveStory();
  }

  // Roll the daily record over at midnight: attempts and score reset, the
  // streak survives only if yesterday was played.
  function syncDaily() {
    var today = todayKey();
    if (daily.date === today) return;
    if (daily.last !== yesterdayKey()) daily.streak = 0;
    daily.date = today;
    daily.best = 0;
    daily.plays = 0;
    saveDaily();
  }

  function dailySeedFor(day) {
    var h = 2166136261;
    for (var i = 0; i < day.length; i++) {
      h ^= day.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Gameplay rolls only. Visual rand() stays on Math.random, so daily seeds
  // depend on spawn decisions instead of frame timing.
  function gRnd() {
    return dailyRng ? dailyRng() : Math.random();
  }

  function gRand(a, b) {
    return a + gRnd() * (b - a);
  }

  function defaultMixer() {
    var d = {};
    for (var i = 0; i < MIXER_GROUPS.length; i++) {
      var g = MIXER_GROUPS[i];
      d[g.key] = { vol: g.vol, wave: g.wave };
    }
    return d;
  }

  function saveMixer() {
    try { localStorage.setItem(MIXER_KEY, JSON.stringify(mixer)); } catch (e) {}
  }

  function saveStory() {
    try { localStorage.setItem(STORY_KEY, String(storyLevelIdx)); } catch (e) {}
  }

  function saveStoryEnd() {
    try { localStorage.setItem(STORY_END_KEY, storyEnded ? '1' : '0'); } catch (e) {}
  }

  function saveStars() {
    try { localStorage.setItem(STORY_STARS_KEY, JSON.stringify(storyStars)); } catch (e) {}
  }

  function showToast(text, color) {
    toast = { text: text, color: color || '#ffffff', until: uiTime + 1.15 };
  }

