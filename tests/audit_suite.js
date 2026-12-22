/*
 * Audit suite for features smoke.js/i18n.js do not cover:
 * data integrity, corrupt-JSON storage, 2-tap reset safety, graphics
 * settings, boss phase 2, hitboxes, responsive layout and the Android
 * back handler.
 *
 * Run from the flappy/ directory: node tests/audit_suite.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const { loadGameScript } = require('./load_game.js');

let passed = 0;
function assert(ok, message) {
  if (!ok) {
    console.error('FAIL: ' + message);
    process.exit(1);
  }
  passed++;
}

// ---- Static data integrity (no VM needed) ---------------------------------
(function checkDuplicateFunctions() {
  const names = {};
  for (const p of fs.readdirSync(path.join(root, 'assets', 'js')).sort()) {
    const src = fs.readFileSync(path.join(root, 'assets', 'js', p), 'utf8');
    for (const m of src.matchAll(/^  function\s+([A-Za-z_$][\w$]*)/gm)) {
      assert(!names[m[1]], 'duplicate top-level function ' + m[1] + ' (' + names[m[1]] + ' vs ' + p + ')');
      names[m[1]] = p;
    }
  }
  assert(Object.keys(names).length >= 300, 'found the top-level functions');
})();

const listeners = {};
const gradient = { addColorStop() {} };
const ctx = new Proxy({}, {
  get(target, prop) {
    if (prop === 'createLinearGradient' || prop === 'createRadialGradient') return () => gradient;
    if (prop === 'measureText') return () => ({ width: 10 });
    if (!(prop in target)) target[prop] = () => {};
    return target[prop];
  },
  set(target, prop, value) { target[prop] = value; return true; }
});
const canvas = {
  width: 0, height: 0, style: {},
  getContext: () => ctx,
  addEventListener: (name, fn) => { listeners[name] = fn; }
};
function FakeAudio(src) {
  this.src = src;
  this.volume = 1;
  this.currentTime = 0;
  this.paused = true;
  this.playbackRate = 1;
  this.preservesPitch = true;
  this.play = () => { this.paused = false; return Promise.resolve(); };
  this.pause = () => { this.paused = true; };
}

// One boot of the game in a fresh sandbox. store seeds localStorage.
function boot(store, extras) {
  const raf = [];
  const win = {
    innerWidth: 360,
    innerHeight: 780,
    devicePixelRatio: 2.5,
    addEventListener: (name, fn) => { listeners[name] = fn; },
    requestAnimationFrame: (cb) => { raf.push(cb); },
    setTimeout, clearTimeout, setInterval, clearInterval,
    Audio: FakeAudio,
    AudioContext: undefined,
    webkitAudioContext: undefined
  };
  if (extras) for (const k of Object.keys(extras)) win[k] = extras[k];
  const sandbox = {
    window: win,
    Audio: (extras && extras.Audio) || FakeAudio,
    atob: (b64) => Buffer.from(b64, 'base64').toString('binary'),
    setInterval, clearInterval, clearTimeout,
    document: {
      hidden: false,
      getElementById: () => canvas,
      createElement: () => ({ width: 0, height: 0, getContext: () => ctx }),
      addEventListener: (name, fn) => { listeners[name] = fn; }
    },
    localStorage: {
      getItem: (key) => (key in store ? store[key] : null),
      setItem: (key, value) => { store[key] = String(value); }
    },
    skins: {},
    canvas,
    requestAnimationFrame: win.requestAnimationFrame,
    setTimeout,
    console,
    Math
  };
  vm.createContext(sandbox);
  vm.runInContext(loadGameScript(root) + `
window.__dbg = {
  get state(){return state;},
  get mode(){return mode;},
  get panel(){return panel;},
  setPanel: function(v){panel = v;},
  get confirmSkin(){return confirmSkin;},
  setConfirmSkin: function(v){confirmSkin = v;},
  get storyCard(){return storyCard;},
  setStoryCard: function(v){storyCard = v;},
  setStoryLevel: function(v){storyLevelIdx = v; storyPlayIdx = v;},
  setStoryDiff: function(v){storyDiff = v;},
  get storyDiff(){return storyDiff;},
  get storyCardLayout(){return storyCardLayout();},
  get levelSelectLayout(){return levelSelectLayout();},
  get settingsLayout(){return settingsPanelLayout();},
  get modeRects(){return modeRects();},
  get skinRect(){return skinRect();},
  get W(){return W;},
  get H(){return H;},
  get S(){return S;},
  get FLOOR(){return FLOOR;},
  get bird(){return bird;},
  get toast(){return toast;},
  get uiTime(){return uiTime;},
  get best(){return best;},
  get coins(){return coins;},
  get owned(){return owned;},
  get daily(){return daily;},
  get skin(){return skin;},
  setSkin: function(v){skin = v;},
  get stunned(){return stunned;},
  setChase: function(v){chaseGap = v;},
  get deathReason(){return deathReason;},
  get novaPipeCount(){return novaPipeCount;},
  setNovaPipeCount: function(v){novaPipeCount = v;},
  get novaTimer(){return novaTimer;},
  setNovaTimer: function(v){novaTimer = v;},
  get novaFlashUntil(){return novaFlashUntil;},
  supernovaBurst: triggerSupernovaBurst,
  spawnHazard: maybeSpawnHazard,
  get hazards(){return hazards;},
  get pipes(){return pipes;},
  get celestialShieldUsed(){return celestialShieldUsed;},
  setCelestialShieldUsed: function(v){celestialShieldUsed = v;},
  get levelTimer(){return levelTimer;},
  setLevelTimer: function(v){levelTimer = v;},
  levelTime: function(i){return STORY_LEVELS[i].time || 0;},
  SKIN_TIER_ORDER: SKIN_TIER_ORDER,
  SKIN_TIERS: SKIN_TIERS,
  levelNoPipes: function(i){return !!STORY_LEVELS[i].noPipes;},
  setBest: function(v){best = v; saveBest();},
  setCoins: function(v){coins = v; saveCoins();},
  get level(){return level;},
  get gfx(){return gfx;},
  setGfxPreset: setGfxPreset,
  cycleGfx: cycleGfxOption,
  get crumbs(){return crumbs;},
  get bursts(){return bursts;},
  get trailPts(){return trailPts;},
  spawnCrumbs: spawnCrumbs,
  spawnBurst: spawnBurst,
  get fpsAvg(){return fpsAvg;},
  setFpsAvg: function(v){fpsAvg = v;},
  get introT(){return introT;},
  get introDone(){return introDone();},
  setInvincible: function(v){invincibleUntil = v;},
  resize: resize,
  get gfxReturn(){return gfxReturn;},
  setGfxReturn: function(v){gfxReturn = v;},
  setPrePausePanel: function(v){prePausePanel = v;},
  hitPipe: hitPipe,
  setStamina: function(v){stamina = v;},
  get stamina(){return stamina;},
  get staminaMax(){return staminaMax;},
  get phoenixRevived(){return phoenixRevived;},
  lethalHit: function(h){hazards.push(h); var r = hitsLethalHazard(); hazards.pop(); return r;},
  get bossHP(){return bossHP;},
  get bossMaxHP(){return bossMaxHP;},
  setBossHP: function(v){bossHP = v; bossPhase = bossMaxHP - v;},
  get bossPhase2Announced(){return bossPhase2Announced;},
  get bossSkill(){return bossSkill;},
  emberSpec: bossEmberSpec,
  startEndless: function(){ mode = 'endless'; startGame(); },
  resetToReady: resetToReady,
  SKIN_ORDER: SKIN_ORDER,
  SKIN_NAMES: SKIN_NAMES,
  SKIN_PRICES: SKIN_PRICES,
  SKIN_ACCENT: SKIN_ACCENT,
  skinsData: skins,
  storyLevelCount: STORY_LEVELS.length,
  levelTheme: function(i){return STORY_LEVELS[i].theme;},
  levelMechanic: function(i){return levelMechanicKey(STORY_LEVELS[i]);},
  mechanicHint: function(k){return MECHANIC_HINTS[k] || null;},
  levelSpeed: function(i){return STORY_LEVELS[i].speed;},
  compareVer: compareVer,
  isSafeHttpsUrl: isSafeHttpsUrl,
  bgmTrackKey: bgmTrackKey,
  applyHazardEffects: applyHazardEffects,
  setBraking: function(v){braking = v;},
  get bgmVol(){return bgmVol;},
  get keysVoiceBuf(){return keysVoiceBuf;},
  get keysVoiceSrc(){return keysVoiceSrc;},
  get keysVoiceGain(){return keysVoiceGain;},
  get bgmGain(){return bgmGain;},
  playKeysAlert: playKeysAlert,
  stopKeysAlert: stopKeysAlert,
  mixerPanelLayout: mixerPanelLayout,
  mixerSliderHit: mixerSliderHit,
  setMixerVolFromX: setMixerVolFromX,
  resetMixer: resetMixer,
  clearAllHolds: clearAllHolds
};`, sandbox);
  return {
    dbg: sandbox.window.__dbg,
    win,
    store,
    raf,
    clock: 0,
    frame() {
      this.clock += 16.7;
      if (!raf.length) throw new Error('requestAnimationFrame queue is empty');
      raf.shift()(this.clock);
    },
    step(ts) {
      if (!raf.length) throw new Error('requestAnimationFrame queue is empty');
      raf.shift()(ts);
    },
    tap(x, y) {
      listeners.touchstart({ preventDefault() {}, changedTouches: [{ clientX: x, clientY: y }] });
      if (listeners.touchend) listeners.touchend({ preventDefault() {} });
    },
    tapRect(r) { this.tap((r.x + r.w / 2) * this.dbg.S, (r.y + r.h / 2) * this.dbg.S); },
    tapMode(name) {
      const r = this.dbg.modeRects[name];
      this.tapRect(r);
    },
    tapLevel(idx) { this.tapRect(this.dbg.levelSelectLayout.cells[idx]); },
    storyFresh(idx) {
      this.dbg.setStoryLevel(idx);
      this.tapMode('story');
      this.frame();
      this.tapLevel(idx);
      this.frame();
      this.tapRect(this.dbg.storyCardLayout.start);
      this.frame();
    }
  };
}

// ---- 1. Data integrity ----------------------------------------------------
{
  const env = boot({ 'flappy.skin.v1': 'default' });
  for (let i = 0; i < 10; i++) env.frame();
  const d = env.dbg;
  assert(d.SKIN_ORDER.length === 32, '32 skins in SKIN_ORDER');
  for (const key of d.SKIN_ORDER) {
    assert(d.skinsData[key], 'skins palette for ' + key);
    assert(d.SKIN_NAMES[key], 'SKIN_NAMES entry for ' + key);
    assert(typeof d.SKIN_PRICES[key] === 'number', 'SKIN_PRICES entry for ' + key);
    assert(d.SKIN_ACCENT[key], 'SKIN_ACCENT entry for ' + key);
  }
  assert(d.storyLevelCount === 30, '30 story levels');
  for (let i = 0; i < 30; i++) {
    const t = d.levelTheme(i);
    assert(t, 'level ' + (i + 1) + ' has a theme');
    // P11.5: every mechanic-bearing level has a MECHANIC_HINTS entry.
    const mk = d.levelMechanic(i);
    assert(!mk || d.mechanicHint(mk), 'level ' + (i + 1) + ' mechanic "' + mk + '" has a hint entry');
  }
  // P10.1: the jaw level runs on the slower 0.82 base speed.
  assert(d.levelSpeed(27) === 0.82, 'level 28 base speed is 0.82');
}

// ---- 1b. Cosmos UI color audit (P9.5 / P11.5) -------------------------------
// Hardcoded classic-paper colors in 13_ui_draw.js are only allowed inside a
// classic/paper theme ternary on the same line.
{
  const src = fs.readFileSync(path.join(root, 'assets', 'js', '13_ui_draw.js'), 'utf8');
  src.split('\n').forEach((ln, i) => {
    if (!/#(fdf5d8|fff7dd|0d0a14|c9b46a)/i.test(ln)) return;
    assert(/\b(classic|paper)\b/.test(ln),
      '13_ui_draw.js line ' + (i + 1) + ' hardcodes a classic color outside a theme branch');
  });
}

// theme names must exist in PIPE_THEMES/GROUND_THEMES — verified by starting
// every 10th level and letting one frame render without throwing.
{
  const env = boot({ 'flappy.skin.v1': 'default' });
  for (let i = 0; i < 10; i++) env.frame();
  const d = env.dbg;
  for (const idx of [0, 6, 11, 16, 21, 26, 29]) {
    d.setStoryLevel(idx);
    d.setStoryDiff('normal');
    env.storyFresh(idx);
    env.frame();
    assert(d.state === 'play' || d.state === 'dead', 'level ' + (idx + 1) + ' boots with its theme');
    d.resetToReady();
    env.frame();
  }
}

// ---- 2. Corrupt-JSON storage safety ---------------------------------------
{
  const cases = {
    owned: 'flappy.owned.v1',
    mixer: 'flappy.mixer.v1',
    stars: 'flappy.storystars.v1',
    daily: 'flappy.daily.v1',
    gfx: 'flappy.gfx.v1'
  };
  for (const [label, key] of Object.entries(cases)) {
    const store = {
      [key]: '{oops',
      'flappy.best.v1': '7',
      'flappy.coins.v1': '55'
    };
    const env = boot(store);
    for (let i = 0; i < 5; i++) env.frame();
    const d = env.dbg;
    assert(d.state === 'ready', 'corrupt ' + label + ' still boots to ready');
    assert(d.best === 7, 'corrupt ' + label + ' keeps best');
    assert(d.coins === 55, 'corrupt ' + label + ' keeps coins');
    d.setBest(9);
    assert(store['flappy.best.v1'] === '9', 'corrupt ' + label + ' does not block best saves');
  }
  // corrupt owned loads a sane default
  const env2 = boot({ 'flappy.owned.v1': '{oops' });
  for (let i = 0; i < 5; i++) env2.frame();
  assert(env2.dbg.owned && env2.dbg.owned.default === true, 'corrupt owned falls back to default skin');
  const env3 = boot({ 'flappy.gfx.v1': '{oops' });
  for (let i = 0; i < 5; i++) env3.frame();
  assert(env3.dbg.gfx && typeof env3.dbg.gfx.resScale === 'number', 'corrupt gfx falls back to a sane preset');
}

// ---- 3. 2-tap reset & toast timing ----------------------------------------
{
  const env = boot({ 'flappy.skin.v1': 'default' });
  for (let i = 0; i < 10; i++) env.frame();
  const d = env.dbg;
  d.setBest(12);
  d.setCoins(77);
  d.setPanel('settings');
  env.frame();
  const reset = d.settingsLayout.reset;
  env.tapRect(reset); // arm
  env.frame();
  for (let i = 0; i < 200; i++) env.frame(); // 3.3s > 2.5s arm window
  env.tapRect(reset); // re-arms, must NOT wipe
  env.frame();
  assert(d.best === 12 && d.coins === 77, 'a stale second tap never wipes the save');
  env.tapRect(reset); // armed again
  env.frame();
  env.tapRect(reset); // inside 2.5s → wipe
  env.frame();
  assert(d.best === 0 && d.coins === 0, 'a quick second tap wipes the save');
  assert(d.toast && d.toast.text === 'ĐÃ XOÁ TIẾN TRÌNH', 'wipe shows its toast');
  for (let i = 0; i < 90; i++) env.frame(); // 1.5s > 1.15s toast life
  assert(d.toast && d.toast.until <= d.uiTime, 'the panel toast auto-hides after >1.2s');
}

// ---- 4. Graphics settings --------------------------------------------------
{
  const env = boot({ 'flappy.skin.v1': 'default' });
  for (let i = 0; i < 10; i++) env.frame();
  const d = env.dbg;
  const GFX_KEY = 'flappy.gfx.v1';
  for (const preset of ['ultra_low', 'low', 'medium', 'high']) {
    d.setGfxPreset(preset);
    assert(d.gfx.preset === preset, 'preset ' + preset + ' applies');
    const saved = JSON.parse(env.store[GFX_KEY]);
    assert(saved.preset === preset, 'preset ' + preset + ' persists');
  }
  for (const key of ['resScale', 'fpsCap', 'particles', 'trail', 'bgDetail', 'glow', 'shake', 'visualTheme', 'autoFps']) {
    d.setGfxPreset('high');
    const before = d.gfx[key];
    d.cycleGfx(key);
    assert(d.gfx[key] !== before, 'cycling ' + key + ' changes its value');
    const saved = JSON.parse(env.store[GFX_KEY]);
    assert(saved[key] === d.gfx[key], 'cycling ' + key + ' persists');
    if (key !== 'visualTheme' && key !== 'autoFps') {
      assert(d.gfx.preset === 'custom', 'cycling ' + key + ' marks the preset custom');
    }
  }
  d.setGfxPreset('high');
  for (let i = 0; i < 30; i++) env.frame();
  d.setGfxPreset('ultra_low'); // particles 0 + trail 0 + fpsCap 30
  assert(d.crumbs.length === 0 && d.bursts.length === 0, 'particles=0 clears effects');
  d.spawnCrumbs(20);
  assert(d.crumbs.length === 0, 'particles=0 never spawns crumbs');
  assert(d.trailPts.length === 0, 'trail=0 keeps the trail empty');
  // fpsCap=30 skips frames closer than ~30ms apart
  d.setGfxPreset('ultra_low');
  env.step(1000); // first frame after preset switch always draws
  const t1 = d.uiTime;
  env.step(1016); // 16ms gap < 31ms → skipped
  assert(d.uiTime === t1, 'fpsCap=30 skips a 16ms frame');
  env.step(1034); // 34ms gap → drawn
  assert(d.uiTime > t1, 'fpsCap=30 draws a 34ms frame');
  // Auto-FPS guard: exactly one toast after 3s below 38 fps.
  // Drive the loop with 40ms frames so the rolling fpsAvg really reads ~25.
  const env2 = boot({});
  for (let i = 0; i < 10; i++) env2.frame();
  const d2 = env2.dbg;
  env2.dbg.startEndless();
  env2.frame();
  d2.setInvincible(1e9);
  let lowClock = env2.clock;
  let guard = 0;
  while (d2.introT < 2.0 && guard++ < 400) {
    if (d2.bird.y > 300) env2.tap(d2.W * 0.42 * d2.S, d2.bird.y * d2.S);
    lowClock += 40;
    env2.step(lowClock);
  }
  assert(d2.introT >= 2.0, 'intro finishes before the FPS guard test');
  let sightings = 0;
  let toastOn = false;
  for (let i = 0; i < 260; i++) { // ~10.4s of low-fps play
    if (d2.bird.y > 300) env2.tap(d2.W * 0.42 * d2.S, d2.bird.y * d2.S);
    lowClock += 40;
    env2.step(lowClock);
    const on = !!(d2.toast && String(d2.toast.text).indexOf('FPS') !== -1);
    if (on && !toastOn) sightings++;
    toastOn = on;
  }
  assert(d2.fpsAvg > 0 && d2.fpsAvg < 38, 'the loop really runs below 38 fps (got ' + d2.fpsAvg + ')');
  assert(sightings === 1, 'Auto-FPS guard fires exactly one toast (got ' + sightings + ')');
}

// ---- 5. Hitboxes: jaw 38px safe, ring centre safe --------------------------
{
  const env = boot({ 'flappy.skin.v1': 'default' });
  for (let i = 0; i < 10; i++) env.frame();
  const d = env.dbg;
  const bx = d.bird.x, by = d.bird.y;
  assert(d.lethalHit({ type: 'jaw', x: bx + 58 * 0.55, y: by - 38, r: 58, spin: 0, t: 0.96 }) === false,
    'a closed iron jaw is safe 38px from its centre');
  assert(d.lethalHit({ type: 'jaw', x: bx, y: by, r: 58, spin: 0, t: 1.0 }) === true,
    'an iron jaw kills on contact');
  assert(d.lethalHit({ type: 'ring', x: bx, y: by - 20, r: 42, rx: 18 }) === false,
    'a steel ring is safe 20px from its open centre');
  assert(d.lethalHit({ type: 'ring', x: bx, y: by - 45, r: 42, rx: 18 }) === true,
    'a steel ring kills on its rim');
}

// ---- 6. Boss phase 2 + phoenix faint revive --------------------------------
{
  const env = boot({ 'flappy.skin.v1': 'default' });
  for (let i = 0; i < 10; i++) env.frame();
  const d = env.dbg;
  env.storyFresh(29);
  assert(d.level && d.level.boss === 'key', 'level 30 loads the key boss');
  assert(d.bossMaxHP === 8 && d.bossHP === 8, 'the boss starts at 8/8 on normal');
  const n1 = d.emberSpec().n;
  const gap1 = d.emberSpec().gap;
  const sp1 = d.emberSpec().speedMin;
  d.setInvincible(1e9);
  let guard = 0;
  while (!d.introDone && guard++ < 500) {
    if (d.bird.y > 320) env.tap(d.W * 0.42 * d.S, d.bird.y * d.S);
    env.frame();
  }
  assert(d.introDone, 'the boss intro finishes');
  d.setBossHP(4); // 50% → phase 2
  env.frame();
  assert(d.bossPhase2Announced, 'dropping to 50% HP announces phase 2');
  assert(d.toast && String(d.toast.text).indexOf('CHÌA KHÓA ĐỎ') !== -1, 'phase 2 shows its angry toast');
  assert(d.emberSpec().n === n1 && d.emberSpec().gap >= 0.20 &&
    d.emberSpec().gap >= gap1 * 0.88 - 1e-9 &&
    d.emberSpec().speedMin >= sp1 &&
    Math.abs(d.emberSpec().speedMin - d.emberSpec().speedMax) < 1e-9,
    'phase 2 ember keeps fair gaps and fixed wave speed');
  guard = 0;
  while (!d.bossSkill && guard++ < 900) {
    if (d.bird.y > 320) env.tap(d.W * 0.42 * d.S, d.bird.y * d.S);
    env.frame();
  }
  assert(d.bossSkill, 'phase 2 keeps firing boss skills');
}
{
  const env = boot({ 'flappy.skin.v1': 'default' });
  for (let i = 0; i < 10; i++) env.frame();
  const d = env.dbg;
  d.setSkin('phoenix');
  env.storyFresh(0);
  assert(d.state === 'play', 'the phoenix level starts');
  d.setInvincible(0);
  d.setStamina(1);
  d.hitPipe(); // empty stamina → faint
  assert(d.state === 'play' && d.phoenixRevived, 'the phoenix revives from faint');
  assert(d.stamina >= 2, 'the faint revive refills some stamina');
}

// ---- 7. Responsive layout ---------------------------------------------------
{
  const env = boot({ 'flappy.skin.v1': 'default' });
  for (let i = 0; i < 10; i++) env.frame();
  const d = env.dbg;
  for (const [w, h] of [[320, 568], [360, 780], [1024, 768]]) {
    env.win.innerWidth = w;
    env.win.innerHeight = h;
    d.resize(true);
    env.frame();
    assert(d.W <= 480, 'W stays <= 480 at ' + w + 'px (got ' + d.W + ')');
    const sr = d.skinRect;
    for (const name of Object.keys(d.modeRects)) {
      const m = d.modeRects[name];
      const overlap = !(m.x + m.w < sr.x || sr.x + sr.w < m.x || m.y + m.h < sr.y || sr.y + sr.h < m.y);
      assert(!overlap, 'mode ' + name + ' overlaps the skin button at ' + w + 'x' + h);
    }
  }
}

// ---- 8. Android back handler chain -----------------------------------------
{
  const env = boot({ 'flappy.skin.v1': 'default' });
  for (let i = 0; i < 10; i++) env.frame();
  const d = env.dbg;
  const back = () => env.win.jbHandleBack();
  d.setPanel('skins');
  d.setConfirmSkin({});
  assert(back() === true && d.confirmSkin === null && d.panel === 'skins',
    'back closes confirmSkin first');
  assert(back() === true && d.panel === null, 'back then closes the skins panel');
  d.setPanel('graphics');
  assert(back() === true && d.panel === d.gfxReturn, 'back returns graphics to settings');
  d.setPanel('story');
  d.setStoryCard({ kind: 'intro' });
  assert(back() === true && d.panel === 'levels' && d.storyCard === null,
    'back turns the story intro back to level select');
  env.dbg.startEndless();
  env.frame();
  assert(d.state === 'play', 'endless play starts');
  assert(back() === true && d.panel === 'pause', 'back pauses during play');
  d.setPanel(null);
  assert(back() === true && d.panel === 'pause', 'back pauses again after closing the panel');
  d.setPanel(null);
  d.resetToReady();
  env.frame();
  assert(back() === false, 'back returns false on the ready screen');
}

// ---- 9. Update URL safety ---------------------------------------------------
{
  const env = boot({ 'flappy.skin.v1': 'default' });
  for (let i = 0; i < 10; i++) env.frame();
  const d = env.dbg;
  assert(d.compareVer('1.3-beta', '1.2') > 0, 'compareVer ranks 1.3-beta above 1.2');
  assert(d.compareVer('1.2', '1.2') === 0, 'compareVer is 0 for equal versions');
  assert(d.compareVer('1.2', '1.10') < 0, 'compareVer compares numerically');
  assert(d.isSafeHttpsUrl('javascript:alert(1)') === false, 'isSafeHttpsUrl rejects javascript: URLs');
  assert(d.isSafeHttpsUrl('http://x/y') === false, 'isSafeHttpsUrl rejects plain http');
  assert(d.isSafeHttpsUrl('https://example.com/version.json') === true, 'isSafeHttpsUrl accepts https URLs');
}

// ---- 10. rev2 P5/P6: supernova burst, jaw scale, drawKeyMonster scan, 9 themes ----
{
  const env = boot({ 'flappy.skin.v1': 'default', 'flappy.story.v1': '29' });
  for (let i = 0; i < 10; i++) env.frame();
  const d = env.dbg;
  let guard = 0;
  // 1) supernova gets NO free shield from pipes — it stuns like any skin.
  d.setSkin('supernova');
  env.storyFresh(0);
  d.setInvincible(0);
  d.setChase(200);
  d.hitPipe();
  assert(d.stunned > 0, 'supernova is stunned by a pipe hit (no collision block)');
  d.resetToReady(); env.frame();
  // 2) manual burst resets the pipe counter and arms the flash.
  d.setNovaPipeCount(7);
  d.supernovaBurst();
  assert(d.novaPipeCount === 0 && d.novaFlashUntil > 0,
    'supernova burst resets novaPipeCount and arms the flash');
  // 3) novaTimer >= 20 on a no-pipe level auto-bursts and resets.
  let novaIdx = -1;
  for (let i = 0; i < d.storyLevelCount; i++) if (d.levelNoPipes(i)) { novaIdx = i; break; }
  assert(novaIdx >= 0, 'a no-pipes story level exists for the nova timer');
  env.storyFresh(novaIdx);
  guard = 0; while (!d.introDone && guard++ < 500) {
    if (d.bird.y > 320) env.tap(d.W * 0.42 * d.S, d.bird.y * d.S);
    env.frame();
  }
  assert(d.introDone && d.state === 'play', 'nova intro finishes');
  d.setInvincible(1e9);
  d.setNovaTimer(19.99);
  env.frame();
  assert(d.novaTimer === 0, '20s novaTimer auto-triggers the burst and resets');
  d.resetToReady(); env.frame();
  // 4) jaw hazard r scales 67/83/100 by difficulty at spawn (L28, +15%).
  d.setSkin('default');
  const jawIdx = 27; // level 28
  d.setStoryLevel(jawIdx);
  for (const [diff, want] of [['easy', 67], ['normal', 83], ['hard', 100]]) {
    d.setStoryDiff(diff);
    env.storyFresh(jawIdx);
    guard = 0; while (!d.introDone && guard++ < 500) {
      if (d.bird.y > 320) env.tap(d.W * 0.42 * d.S, d.bird.y * d.S);
      env.frame();
    }
    d.setInvincible(1e9);
    let sawJaw = null;
    for (let tries = 0; tries < 400 && !sawJaw; tries++) {
      d.spawnHazard(d.W + 60, d.FLOOR / 2);
      const list = d.hazards || [];
      sawJaw = list.filter(h => h.type === 'jaw' && !h.spawnProbed).pop() || null;
      if (sawJaw) sawJaw.spawnProbed = true;
    }
    assert(sawJaw && sawJaw.r === want, 'jaw spawns r=' + want + ' on ' + diff + ' (got ' + (sawJaw ? sawJaw.r : 'none') + ' intro=' + d.introDone + ' state=' + d.state + ' lvl=' + (d.level && d.level.boss) + ' hz=' + (d.hazards || []).length + ')');
    if (d.hazards) d.hazards.length = 0;
    d.hazards.length = 0;
    d.resetToReady(); env.frame();
  }
  // 5) drawKeyMonster in 11_render_world.js has no shadowBlur.
  const src = fs.readFileSync(root + '/assets/js/11_render_world.js', 'utf8');
  const km = src.slice(src.indexOf('function drawKeyMonster'),
    src.indexOf('function drawKeyMonster', src.indexOf('function drawKeyMonster') + 1));
  assert(!km.includes('shadowBlur'), 'drawKeyMonster contains no shadowBlur');
  // 6) all 9 story themes render 2 consecutive frames (static art + live pass).
  const themes = [];
  for (let i = 0; i < d.storyLevelCount; i++) {
    const t = d.levelTheme(i);
    if (!themes.includes(t)) themes.push(t);
  }
  assert(themes.length === 9, 'there are 9 story themes (got ' + themes.length + ')');
  for (const t of themes) {
    let idx = 0;
    for (let i = 0; i < d.storyLevelCount; i++) if (d.levelTheme(i) === t) { idx = i; break; }
    d.setStoryLevel(idx); d.setStoryDiff('normal');
    env.storyFresh(idx);
    guard = 0; while (!d.introDone && guard++ < 500) env.frame();
    env.frame(); env.frame();
    assert(d.state === 'play' || d.state === 'dead', 'theme "' + t + '" renders 2 frames');
    d.resetToReady(); env.frame();
  }
  // 7) Regression: unscored pipes must NOT increment novaPipeCount (per-frame count bug).
  d.setSkin('supernova');
  d.startEndless();
  d.setInvincible(1e9);
  guard = 0;
  while (d.pipes.length < 2 && guard++ < 600) {
    if (d.bird.y > 320) env.tap(d.W * 0.42 * d.S, d.bird.y * d.S);
    env.frame();
  }
  assert(d.pipes.length >= 2, 'endless spawned pipes for supernova regression test');
  for (let pi = 0; pi < d.pipes.length; pi++) d.pipes[pi].x = d.bird.x + 220 + pi * 200;
  d.setNovaPipeCount(0);
  d.setNovaTimer(0);
  for (let f = 0; f < 5; f++) env.frame();
  assert(d.novaPipeCount === 0, 'unscored pipes must NOT increment novaPipeCount (got ' + d.novaPipeCount + ')');
  assert(d.novaTimer === 0, 'pipe stage must NOT advance novaTimer (got ' + d.novaTimer + ')');
  d.pipes.push({ x: d.bird.x - 120, gapY: 300, gap: 150, scored: false });
  env.frame();
  assert(d.novaPipeCount === 1, 'passing 1 pipe increments novaPipeCount to exactly 1 (got ' + d.novaPipeCount + ')');
  d.setNovaPipeCount(7);
  d.pipes.push({ x: d.bird.x - 120, gapY: 300, gap: 150, scored: false });
  env.frame();
  assert(d.novaPipeCount === 0, '8th scored pipe triggers burst and resets counter');
  d.resetToReady(); env.frame();

  // 8) Regression: empty burst shows XUNG NHỊP! toast, not SIÊU TÂN TINH!.
  d.setSkin('supernova');
  d.hazards.length = 0;
  d.supernovaBurst();
  assert(d.toast && String(d.toast.text).indexOf('XUNG NHỊP') !== -1,
    'empty supernova burst shows XUNG NHỊP! toast');
  d.resetToReady(); env.frame();

  // 9) Regression: 6 tier filter tabs have 6 distinct colors (not all grey common).
  const tierColors = new Set(d.SKIN_TIER_ORDER.map(k => d.SKIN_TIERS[k].color));
  assert(tierColors.size === 6, 'all 6 SKIN_TIERS have distinct colors (got ' + tierColors.size + ')');
  const uiSrc = fs.readFileSync(root + '/assets/js/13_ui_draw.js', 'utf8');
  assert(!uiSrc.includes('skinTierInfo(t.key)'),
    'drawSkinPanel must look up SKIN_TIERS[t.key], not skinTierInfo(t.key)');

  // 11) Regression: the nón lá branch must be gated to nonla only (else a bare
  // `else` re-hats supernova/paperplane whenever the helmet exclusion grows).
  const worldSrc = fs.readFileSync(root + '/assets/js/11_render_world.js', 'utf8');
  assert(worldSrc.includes("} else if (skin === 'nonla') {\n      // Nón lá:"),
    'nón lá branch must be else-if (skin === nonla), not a bare else');

  // 10) Regression: celestial shield recharges at 50% on a timed story level.
  let timedIdx = -1;
  for (let i = 0; i < d.storyLevelCount; i++) if (d.levelTime(i) > 0) { timedIdx = i; break; }
  if (timedIdx >= 0) {
    d.setSkin('celestial');
    env.storyFresh(timedIdx);
    d.setInvincible(1e9);
    guard = 0; while (!d.introDone && guard++ < 500) {
      if (d.bird.y > 320) env.tap(d.W * 0.42 * d.S, d.bird.y * d.S);
      env.frame();
    }
    d.setCelestialShieldUsed(true);
    d.setLevelTimer(d.levelTime(timedIdx) * 0.49);
    env.frame();
    assert(d.celestialShieldUsed === false, 'celestial shield recharges past 50% of a timed level');
    d.resetToReady(); env.frame();
  }

  // 12) Regression: vortex pull must exceed the old flat 320 px/s^2 cap near the
  // core, drag position directly, and skin resistance must survive the cap
  // (old code put vk inside Math.min, so jupiter/celestial lost it up close).
  const themeTrack = { pad:'ship', cabin:'ship', bridge:'ship', wreck:'wreck', earth:'wreck',
    alarm:'alarm', storm:'storm', ice:'ice', deep:'deep' };
  for (let i = 0; i < d.storyLevelCount; i++) {
    env.storyFresh(i);
    const want = (d.level && d.level.boss) ? 'boss' : (themeTrack[d.levelTheme(i)] || 'deep');
    assert(d.bgmTrackKey() === want, 'bgm track for theme ' + d.levelTheme(i) + ' is ' + want);
    d.resetToReady(); env.frame();
  }
  const audioSrc = fs.readFileSync(root + '/assets/js/06_audio.js', 'utf8');
  assert(audioSrc.includes("return 'boss'") && audioSrc.includes('level.boss'),
    'boss levels get their own bgm track');
  assert(audioSrc.includes('0.20 *') && !audioSrc.includes('0.018'),
    'bgm bus gain raised from the inaudible 0.018 drone');
  d.resetToReady(); env.frame();

  function vortexKick(skinKey, dist) {
    d.setSkin(skinKey);
    d.setBraking(false);
    const b = d.bird;
    d.hazards.push({ type: 'vortex', x: b.x, y: b.y - dist, phase: 0, t: 0, spin: 0, r: 46, passed: false });
    const vy0 = b.vy, y0 = b.y;
    d.applyHazardEffects(1 / 60);
    const kick = vy0 - b.vy; // pulled upward => vy decreases
    const drag = y0 - b.y;
    b.vy = vy0; b.y = y0;
    d.hazards.pop();
    return { kick, drag };
  }
  const near = vortexKick('default', 40);
  assert(near.kick > 320 / 60, 'vortex pull near core beats the old 320 px/s^2 cap (got ' + near.kick.toFixed(2) + ')');
  assert(near.drag > 0, 'vortex drags position directly near the core');
  const far = vortexKick('default', 280);
  assert(far.kick > 320 / 60 * (1 - 280 / 290) , 'vortex pull scales with distance instead of going flat');
  const jup = vortexKick('jupiter', 40), cel = vortexKick('celestial', 40);
  assert(Math.abs(jup.kick - near.kick * 0.35) < 0.01, 'jupiter keeps its 35% vortex resistance near the core');
  assert(Math.abs(cel.kick - near.kick * 0.50) < 0.01, 'celestial keeps its 50% vortex resistance near the core');
  d.setSkin('default');

  // 13) Regression: BGM volume slider (0-150%) persists/clamps, and keys voice
  // runs through the shared AudioContext (no HTMLAudioElement, no BGM duck).
  for (const [raw, want] of [['1.4', 1.4], ['9', 1.5], ['-1', 0], ['{oops', 1]]) {
    const e = boot({ 'flappy.bgmvol.v1': raw });
    for (let i = 0; i < 3; i++) e.frame();
    assert(Math.abs(e.dbg.bgmVol - want) < 1e-9,
      'bgmvol "' + raw + '" loads as ' + want + ' (got ' + e.dbg.bgmVol + ')');
  }
  {
    const store = { 'flappy.bgmvol.v1': '1.2' };
    const e = boot(store);
    for (let i = 0; i < 3; i++) e.frame();
    const m = e.dbg;
    const ML = m.mixerPanelLayout();
    const bs = ML.bgmRow.slider, rl = ML.reset;
    assert(bs.x >= ML.px && bs.x + bs.w <= ML.px + ML.pw, 'bgm slider fits inside mixer panel');
    assert(ML.bgmRow.labelY > ML.rows[ML.rows.length - 1].labelY, 'bgm slider row follows the mixer group rows');
    assert(ML.ph <= m.H && rl.y + rl.h <= ML.py + ML.ph + 1, 'mixer panel with bgm row fits on screen');
    assert(m.mixerSliderHit(bs.x + bs.w, bs.y + 8) === true, 'bgm slider row is hittable');
    assert(Math.abs(m.bgmVol - 1.5) < 1e-9, 'dragging bgm slider to the end reaches 150%');
    assert(store['flappy.bgmvol.v1'] === '1.5', 'bgm volume saves to localStorage');
    m.setMixerVolFromX(bs.x);
    assert(m.bgmVol === 0, 'dragging bgm slider to the start reaches 0%');
    m.resetMixer();
    assert(m.bgmVol === 1, 'MẶC ĐỊNH resets bgm volume to 100%');
    m.clearAllHolds();
  }
  // Embedded mp3 integrity + Web Audio voice path (fake AudioContext).
  const rawMp3 = fs.readFileSync(root + '/assets/keys_alert.mp3');
  const dataSrc = fs.readFileSync(root + '/assets/js/06_keys_data.js', 'utf8');
  const b64 = (/KEYS_MP3_B64 = '([^']*)'/.exec(dataSrc) || [])[1];
  assert(!!b64 && Buffer.from(b64, 'base64').equals(rawMp3),
    '06_keys_data.js embeds assets/keys_alert.mp3 byte-for-byte');
  const htmlSrc = fs.readFileSync(root + '/assets/index.html', 'utf8');
  assert(htmlSrc.indexOf('06_keys_data.js') > 0 &&
    htmlSrc.indexOf('06_keys_data.js') < htmlSrc.indexOf('06_audio.js'),
    'index.html loads keys data before 06_audio.js');
  const voiceSrcText = fs.readFileSync(root + '/assets/js/06_audio.js', 'utf8');
  assert(!voiceSrcText.includes('new Audio(') && !voiceSrcText.includes('keysAudio') &&
    !voiceSrcText.includes('keysDucking') && !voiceSrcText.includes('duck ?'),
    'keys voice no longer uses HTMLAudioElement and BGM has no duck factor');
  {
    const srcs = [], gains = [], decoded = { bytes: 0, head: [] };
    class FakeParam {
      constructor() { this.value = 0; this.events = []; }
      setValueAtTime(v, t) { this.value = v; this.events.push(['set', v, t]); }
      exponentialRampToValueAtTime(v, t) { this.value = v; this.events.push(['exp', v, t]); }
      linearRampToValueAtTime(v, t) { this.value = v; this.events.push(['lin', v, t]); }
      setTargetAtTime(v, t) { this.value = v; this.lastTarget = v; this.events.push(['target', v, t]); }
      cancelScheduledValues(t) { this.events.push(['cancel', t]); }
    }
    function fakeNode() {
      return { connect() {}, disconnect() { this.disconnected = true; } };
    }
    function FakeAC() {
      this.state = 'running';
      this.currentTime = 1.5;
      this.destination = fakeNode();
      this.createDynamicsCompressor = () => ({
        threshold: {}, knee: {}, ratio: {}, attack: {}, release: {},
        connect() {}
      });
      this.createGain = () => {
        const n = fakeNode(); n.gain = new FakeParam(); gains.push(n); return n;
      };
      this.createOscillator = () => {
        const n = fakeNode(); n.frequency = new FakeParam();
        n.type = 'sine'; n.start = () => {}; n.stop = () => {}; return n;
      };
      this.createBufferSource = () => {
        const n = fakeNode();
        n.playbackRate = new FakeParam(); n.buffer = null;
        n.starts = []; n.stops = [];
        n.start = (t) => n.starts.push(t); n.stop = (t) => n.stops.push(t);
        srcs.push(n); return n;
      };
      this.decodeAudioData = (buf, ok) => {
        decoded.bytes = buf.byteLength || 0;
        decoded.head = Array.from(new Uint8Array(buf).slice(0, 3));
        const b = { duration: 4.73 };
        if (ok) ok(b);
        return Promise.resolve(b);
      };
      this.resume = () => {};
    }
    let htmlAudioNew = 0;
    function CountingAudio(src) { htmlAudioNew++; return new FakeAudio(src); }
    const e = boot({ 'flappy.skin.v1': 'default' }, { AudioContext: FakeAC, Audio: CountingAudio });
    for (let i = 0; i < 3; i++) e.frame();
    e.tap(10, 10); // first gesture builds AudioContext and decodes the embedded mp3
    const d = e.dbg;
    assert(d.keysVoiceBuf && decoded.bytes === rawMp3.length &&
      decoded.head[0] === 0x49 && decoded.head[1] === 0x44 && decoded.head[2] === 0x33,
      'first gesture decodes the embedded mp3 (ID3 header, ' + decoded.bytes + ' bytes)');
    assert(d.playKeysAlert('caught') === true, 'caught voice starts synchronously once decoded');
    const v1 = d.keysVoiceSrc;
    assert(v1 && v1.starts.length === 1 && v1.buffer === d.keysVoiceBuf,
      'caught voice plays via AudioBufferSourceNode');
    assert(v1.playbackRate.events[0][1] === 1, 'caught voice plays at 1.0x');
    const g1ev = d.keysVoiceGain.gain.events;
    assert(g1ev.some(x => x[0] === 'set' && Math.abs(x[1] - 0.7) < 1e-9),
      'caught voice gain uses master volume 0.7 once (no double scaling)');
    assert(g1ev.some(x => x[0] === 'lin' && Math.abs(x[2] - 4.5) < 1e-6),
      'caught voice fades out by its 3s cap');
    assert(Math.abs(v1.stops[0] - 4.55) < 1e-6, 'caught source stops at cap + tail');
    e.frame();
    assert(Math.abs(d.bgmGain.gain.lastTarget - 0.20) < 1e-9,
      'BGM gain stays at 0.20 (no duck) while the keys voice plays');
    assert(d.playKeysAlert('boss_shatter', { bossMode: true, maxMs: 3200, fadeMs: 850 }) === true,
      'boss shatter voice starts');
    assert(v1.disconnected === true && v1.stops.indexOf(0) >= 0,
      'old voice is stopped and disconnected before the new one starts');
    const v2 = d.keysVoiceSrc;
    assert(v2 && v2 !== v1 && v2.playbackRate.events[0][1] === 0.62,
      'boss voice plays at the slowed 0.62x rate');
    assert(v2 && d.keysVoiceGain.gain.events.some(x => x[0] === 'lin' && Math.abs(x[2] - 4.7) < 1e-6),
      'boss voice fades out by its 3.2s cap');
    d.stopKeysAlert();
    assert(v2.stops.indexOf(0) >= 0 && d.keysVoiceSrc === null, 'stopKeysAlert halts the active voice');
    assert(htmlAudioNew === 0, 'no HTMLAudioElement is ever constructed');
  }
}

console.log('PASS: audit suite (' + passed + ' checks: data, storage, reset, gfx, hitboxes, boss P2, phoenix, responsive, back, update, rev2-p6, rev2-hotfix)');
