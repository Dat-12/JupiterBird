/*
 * Headless smoke test for assets/index.html.
 * Stubs the canvas, drives the game loop with an autopilot, and checks
 * start, scoring, death, best-score persistence, retry, pause, volume,
 * coins, hazards, and skin locks.
 *
 * Run from the flappy/ directory: node tests/smoke.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const { loadGameScript } = require('./load_game.js');
let js = loadGameScript(root);

// Transitional: while the game is one inline IIFE, __dbg is injected before
// its close; after the P10.3 split there is no IIFE and it is appended.
const iife = /\}\)\(\);\s*$/.exec(js);
const jsPost = iife ? iife[0] : '';
if (iife) js = js.slice(0, iife.index);
js = js + '\nwindow.__dbg = {' +
  ' bird: bird,' +
  ' get state(){return state;},' +
  ' get score(){return score;},' +
  ' get best(){return best;},' +
  ' get pipes(){return pipes;},' +
  ' get volume(){return volume;},' +
  ' get coins(){return coins;},' +
  ' get owned(){return owned;},' +
  ' get panel(){return panel;},' +
  ' get time(){return time;},' +
  ' get S(){return S;},' +
  ' get W(){return W;},' +
  ' get FLOOR(){return FLOOR;},' +
  ' get chaseGap(){return chaseGap;},' +
  ' get chaseShown(){return chaseShown;},' +
  ' get monstersVisible(){return monstersVisible();},' +
  ' get catchGap(){return CATCH_GAP;},' +
  ' get stunned(){return stunned;},' +
  ' get stunPowerUntil(){return stunPowerUntil;},' +
  ' get skin(){return skin;},' +
  ' get skinPanelEntries(){return skinPanelLayout().entries;},' +
  ' get skinPanelLayout(){return skinPanelLayout();},' +
  ' get pauseRect(){return pauseRect();},' +
  ' get settingsRect(){return settingsRect();},' +
  ' get skinRect(){return skinRect();},' +
  ' get pauseLayout(){return pausePanelLayout();},' +
  ' get settingsLayout(){return settingsPanelLayout();},' +
  ' get deadMenuRect(){return deadMenuRect();},' +
  ' get shield(){return shield;},' +
  ' get shieldUntil(){return shieldUntil;},' +
  ' get powerups(){return powerups;},' +
  ' get hazards(){return hazards;},' +
  ' get coinPickups(){return coinPickups;},' +
  ' get monsters(){return monsters;},' +
  ' get deathReason(){return deathReason;},' +
  ' get attackHits(){return attackHits;},' +
  ' get attackHomes(){return [attackHome(0), attackHome(1), attackHome(2)];},' +
  ' get attackLeans(){return [attackLean(0), attackLean(1), attackLean(2)];},' +
  ' get boostUntil(){return boostUntil;},' +
  ' get magnetUntil(){return magnetUntil;},' +
  ' get x2Until(){return x2Until;},' +
  ' get miniUntil(){return miniUntil;},' +
  ' get ghostUntil(){return ghostUntil;},' +
  ' get beamUntil(){return beamUntil;},' +
  ' get radarUntil(){return radarUntil;},' +
  ' get rocketShots(){return rocketShots;},' +
  ' get birdR(){return birdR();},' +
  ' get skinPrices(){return SKIN_PRICES;},' +
  ' get crumbs(){return crumbs;},' +
  ' get trailPts(){return trailPts;},' +
  ' get robotShieldUsed(){return robotShieldUsed;},' +
  ' get phoenixRevived(){return phoenixRevived;},' +
  ' get ufoWarnCount(){return ufoWarnCount;},' +
  ' get whaleCdUntil(){return whaleCdUntil;},' +
  ' get whaleJet(){return whaleJet;},' +
  ' get invincibleUntil(){return invincibleUntil;},' +
  ' get mode(){return mode;},' +
  ' get storyLevelIdx(){return storyLevelIdx;},' +
  ' get storyPlayIdx(){return storyPlayIdx;},' +
  ' get storyDiff(){return storyDiff;},' +
  ' get storyStars(){return storyStars;},' +
  ' get storyEnded(){return storyEnded;},' +
  ' setStoryEnd: function(v){storyEnded = v;},' +
  ' migrateStoryEnd: migrateStoryEnd,' +
  ' get level(){return level;},' +
  ' get levelTimer(){return levelTimer;},' +
  ' get storyCard(){return storyCard;},' +
  ' get outro(){return outroT;},' +
  ' get outroCrew(){return outroCrew;},' +
  ' get introT(){return introT;},' +
  ' get introDone(){return introDone();},' +
  ' get endlessGap(){return endlessGap();},' +
  ' get endlessSpeedMult(){return endlessSpeedMult();},' +
  ' get powerChance(){return powerChance();},' +
  ' storyGoal: function(idx, key){var old = storyDiff; storyDiff = key; var g = storyLevelConfig(idx).goal; storyDiff = old; return g;},' +
  ' diffHits: function(key){return DIFFICULTIES[key].hits;},' +
  ' get spawnCursor(){return spawnCursor;},' +
  ' get stamina(){return stamina;},' +
  ' setStamina: function(v){stamina = v;},' +
  ' stepUpdate: function(dt){ update(dt); },' +
  ' setLevelTimer: function(v){levelTimer = v;},' +
  ' get daily(){return daily;},' +
  ' get dailySeed(){return dailySeed;},' +
  ' get dailyPanelLayout(){return dailyPanelLayout();},' +
  ' get bossPhase(){return bossPhase;},' +
  ' get bossHP(){return bossHP;},' +
  ' get bossMaxHP(){return bossMaxHP;},' +
  ' get bossKey(){return bossKey;},' +
  ' get bossKeyholes(){return bossKeyholes;},' +
  ' get bossKeyWait(){return bossKeyWait;},' +
  ' get bossStrike(){return bossStrike;},' +
  ' get bossFx(){return bossFx;},' +
  ' get bossSkill(){return bossSkill;},' +
  ' get bossDefeated(){return bossDefeated;},' +
  ' get staminaMax(){return staminaMax;},' +
  ' get brakeHeld(){return brakeHeld;},' +
  ' get brakeRect(){return brakeRect();},' +
  ' get bossKeyholesLeft(){return bossKeyholesLeft;},' +
  ' setBossKeyWait: function(v){bossKeyWait = v;},' +
  ' setBossSkillAt: function(v){bossSkillAt = v;},' +
  ' setBossSkillCycle: function(v){bossSkillCycle = v;},' +
  ' beginBossSkill: beginBossSkill,' +
  ' fireBossSkill: fireBossSkill,' +
  ' bossTick: bossTick,' +
  ' startDaily: startDaily,' +
  ' syncDaily: syncDaily,' +
  ' todayKey: todayKey,' +
  ' yesterdayKey: yesterdayKey,' +
  ' die: die,' +
  ' get modeRects(){return modeRects();},' +
  ' get levelSelectLayout(){return levelSelectLayout();},' +
  ' get storyCardLayout(){return storyCardLayout();},' +
  ' get journalLayout(){return journalLayout();},' +
  ' get storyLevelCount(){return STORY_LEVELS.length;},' +
  ' setMode: function(v){mode = v;},' +
  ' setStoryLevel: function(v){storyLevelIdx = v; storyPlayIdx = v;},' +
  ' setStoryDiff: function(v){storyDiff = v;},' +
  ' setStoryPlay: function(v){storyPlayIdx = v;},' +
  ' openStoryClear: openStoryClear,' +
  ' setPerkFlags: function(){robotShieldUsed = false; phoenixRevived = false;},' +
  ' hitPipe: hitPipe,' +
  ' grantPower: grantPower,' +
  ' redThingPos: redThingPos,' +
  ' redThingEyes: redThingEyes,' +
  ' bossEmberSpec: bossEmberSpec,' +
  ' bossRainSpec: bossRainSpec,' +
  ' bossTentacleSpec: bossTentacleSpec,' +
  ' bossBeamSpec: bossBeamSpec,' +
  ' bossPullSpec: bossPullSpec,' +
  ' bossWaveSpec: bossWaveSpec,' +
  ' setPullUntil: function(v){bossPullUntil = v;},' +
  ' setBossSkill: function(v){bossSkill = v;},' +
  ' resetBossBag: function(){bossSkillBag = []; bossLastSkill = \'\';},' +
  ' setShield: function(v){shield = !!v;},' +
  ' endStunPower: endStunPower,' +
  ' resetProgress: resetProgress,' +
  ' spawnHazard: maybeSpawnHazard,' +
  ' spawnPowerup: maybeSpawnPowerup,' +
  ' queueHealBoosts: queueHealBoosts,' +
  ' drainHealQueue: drainHealQueue,' +
  ' clearHealQueue: clearHealQueue,' +
  ' get healQueue(){return healQueue;},' +
  ' setChase: function(v){chaseGap = v;},' +
  ' setStun: function(v){stunned = v;},' +
  ' setInvincible: function(v){invincibleUntil = v;},' +
  ' setCoins: function(v){coins = v;},' +
  ' setScore: function(v){score = v;},' +
  ' setDiagAt: function(v){nextDiagAt = v;},' +
  ' setGhost: function(v){ghostUntil = v;},' +
  ' setRocket: function(v){rocketShots = v;},' +
  ' setWhaleCd: function(v){whaleCdUntil = v;},' +
  ' setSkin: function(v){skin = v;},' +
  ' setVolume: function(v){volume = clamp(v, 0, 1);},' +
  ' get confirmSkin(){return confirmSkin;},' +
  ' get skinConfirmLayout(){return skinConfirmLayout();},' +
  ' get keysAlertCount(){return keysAlertCount;},' +
  ' get bossRoarCount(){return bossRoarCount;},' +
  ' get lastKeysAlertTag(){return lastKeysAlertTag;},' +
  ' get lastKeysPlaybackRate(){return lastKeysPlaybackRate;},' +
  ' get keysVoiceSrc(){return keysVoiceSrc;},' +
  ' get keysEntered(){return keysEntered;},' +
  ' get ringCombo(){return ringCombo;},' +
  ' get brakeEnergy(){return brakeEnergy;},' +
  ' get brakeFactor(){return brakeFactor;},' +
  ' get knockCycleT(){return knockCycleT;},' +
  ' get knockStage(){return knockStage;},' +
  ' get knockShieldUntil(){return knockShieldUntil;},' +
  ' get brakeTouchId(){return brakeTouchId;},' +
  ' get brakeKeyHeld(){return brakeKeyHeld;},' +
  ' stopKeysAlert: stopKeysAlert,' +
  ' startGame: startGame,' +
  ' bossShatter: bossShatter' +
  '};\n' + jsPost;
const listeners = {};
const gradient = { addColorStop() {} };
const drawn = [];
const ctx = new Proxy({}, {
  get(target, prop) {
    if (prop === 'createLinearGradient' || prop === 'createRadialGradient') {
      return () => gradient;
    }
    if (prop === 'measureText') return () => ({ width: 10 });
    if (!(prop in target)) target[prop] = () => {};
    return target[prop];
  },
  set(target, prop, value) {
    target[prop] = value;
    return true;
  }
});
const fillText = ctx.fillText;
ctx.fillText = function (text) {
  drawn.push(String(text));
  return fillText.apply(this, arguments);
};

const canvas = {
  width: 0,
  height: 0,
  style: {},
  getContext: () => ctx,
  addEventListener: (name, fn) => { listeners[name] = fn; }
};

const raf = [];
const audioCalls = [];
function FakeAudio(src) {
  this.src = src;
  this.volume = 1;
  this.currentTime = 0;
  this.paused = true;
  this.playbackRate = 1;
  this.preservesPitch = true;
  this.play = () => {
    this.paused = false;
    audioCalls.push({ op: 'play', src, vol: this.volume, rate: this.playbackRate, pitch: this.preservesPitch });
    return Promise.resolve();
  };
  this.pause = () => {
    this.paused = true;
    audioCalls.push({ op: 'pause', src });
  };
}
const store = { 'flappy.skin.v1': 'retro', 'flappy.coins.v1': '500' };
const win = {
  innerWidth: 360,
  innerHeight: 780,
  devicePixelRatio: 2.5,
  addEventListener: (name, fn) => { listeners[name] = fn; },
  requestAnimationFrame: (cb) => { raf.push(cb); },
  setTimeout,
  clearTimeout,
  setInterval,
  clearInterval,
  Audio: FakeAudio,
  AudioContext: undefined,
  webkitAudioContext: undefined
};

const sandbox = {
  window: win,
  Audio: FakeAudio,
  setInterval,
  clearInterval,
  clearTimeout,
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
  skins: {
    default: {
      ink: '#2b1d12',
      yellow: '#fad61a',
      belly: '#f0f5ff',
      bellyLo: '#e0e9fa',
      orange: '#ffab30',
      orangeLo: '#e27f19',
      gray: '#9eaac4',
      darkgray: '#68728c',
      red: '#d64b3c'
    },
    retro: {
      ink: '#1a0f0d',
      yellow: '#e6c54a',
      belly: '#2a1a08',
      bellyLo: '#150d05',
      orange: '#c97a2e',
      orangeLo: '#a05f1a',
      gray: '#6b5b3f',
      darkgray: '#4a3d2e',
      red: '#8b4513'
    },
    neon: {
      ink: '#00ffff',
      yellow: '#ff00ff',
      belly: '#004466',
      bellyLo: '#002233',
      orange: '#ffff00',
      orangeLo: '#cc9900',
      gray: '#00ff00',
      darkgray: '#00cc00',
      red: '#ff69b4'
    }
  },
  skin: 'default',
  canvas,
  requestAnimationFrame: win.requestAnimationFrame,
  setTimeout,
  console,
  Math
};

vm.createContext(sandbox);
vm.runInContext(js, sandbox);
const dbg = sandbox.window.__dbg;

let clock = 0;
function frame() {
  clock += 16.7;
  if (!raf.length) throw new Error('requestAnimationFrame queue is empty');
  const cb = raf.shift();
  cb(clock);
}

function tap(x, y) {
  const touch = { clientX: x, clientY: y };
  listeners.touchstart({ preventDefault() {}, changedTouches: [touch] });
  if (listeners.touchend) listeners.touchend({ preventDefault() {} });
}

function tapMode(name) {
  const r = dbg.modeRects[name];
  tap((r.x + r.w / 2) * dbg.S, (r.y + r.h / 2) * dbg.S);
}

function tapRect(r) {
  tap((r.x + r.w / 2) * dbg.S, (r.y + r.h / 2) * dbg.S);
}

function tapLevel(idx) {
  tapRect(dbg.levelSelectLayout.cells[idx]);
}

function tapDiff(key) {
  const r = dbg.storyCardLayout.diffRects.find(d => d.key === key);
  tapRect(r);
}

function tapStoryStart() {
  tapRect(dbg.storyCardLayout.start);
}

function tapStoryNext() {
  tapRect(dbg.storyCardLayout.next);
}

function tapJournalNext() {
  tapRect(dbg.journalLayout.next);
}

// From a running story level: pause → menu → reopen level idx and start.
function storyRestart(idx) {
  tapRect(dbg.pauseRect);
  frame();
  tapRect(dbg.pauseLayout.menu);
  frame();
  dbg.setStoryLevel(idx);
  tapMode('story');
  frame();
  tapLevel(idx);
  frame();
  tapStoryStart();
  frame();
}

// From a non-playing state: open the level select and start level idx.
function storyFresh(idx) {
  dbg.setStoryLevel(idx);
  tapMode('story');
  frame();
  tapLevel(idx);
  frame();
  tapStoryStart();
  frame();
}

function recoverDead() {
  for (let i = 0; i < 130; i++) frame();
  tapRect(dbg.deadMenuRect);
  frame();
}

function assert(ok, message) {
  if (!ok) {
    console.error('FAIL: ' + message);
    process.exit(1);
  }
}

for (let i = 0; i < 180; i++) frame();
assert(dbg.state === 'ready', 'starts on ready screen');
assert(dbg.skin === 'default', 'unowned saved skin is locked back to default');
assert(store['flappy.skin.v1'] === 'default', 'locked skin is rewritten as default');
assert(dbg.coins === 500, 'saved coins are loaded');
assert(drawn.indexOf('JUPITER') !== -1, 'title is drawn');
assert(drawn.indexOf('VÀNH ĐAI VÔ TẬN') !== -1, 'endless mode button is drawn');
assert(drawn.indexOf('CỐT TRUYỆN') !== -1, 'story mode button is drawn');

const skinBtn = dbg.skinRect;
tap((skinBtn.x + skinBtn.w / 2) * dbg.S, (skinBtn.y + skinBtn.h / 2) * dbg.S);
frame();
assert(dbg.panel === 'skins', 'skin button opens the panel');
assert(drawn.indexOf('CHỌN SKIN') !== -1, 'skin panel is drawn');

const skinEntries = dbg.skinPanelEntries;
dbg.setCoins(0);
tap((skinEntries[3].x + skinEntries[3].w / 2) * dbg.S, (skinEntries[3].y + skinEntries[3].h / 2) * dbg.S);
frame();
assert(dbg.panel === 'skins', 'locked skin stays closed without coins');
assert(dbg.skin === 'default', 'locked skin cannot be selected');
assert(drawn.indexOf('THIẾU XU') !== -1, 'missing coins toast is drawn');

dbg.setCoins(500);
drawn.length = 0;
tap((skinEntries[2].x + skinEntries[2].w / 2) * dbg.S, (skinEntries[2].y + skinEntries[2].h / 2) * dbg.S);
frame();
assert(dbg.panel === 'skins' && dbg.confirmSkin === skinEntries[2].key, 'tapping an unowned skin opens the confirm popup');
assert(dbg.coins === 500, 'opening the confirm popup does not charge coins');
assert(drawn.indexOf('XÁC NHẬN MUA') !== -1 && drawn.indexOf('410') !== -1, 'confirm popup shows the price and resulting balance');
assert(drawn.indexOf('?') !== -1, 'unowned skin confirm shows the mystery preview');
tapRect(dbg.skinConfirmLayout.cancel);
frame();
assert(dbg.confirmSkin === null && dbg.panel === 'skins', 'cancel closes the confirm popup');
assert(dbg.coins === 500 && dbg.skin === 'default' && !dbg.owned[skinEntries[2].key], 'cancel leaves coins, skin and ownership untouched');
tap((skinEntries[2].x + skinEntries[2].w / 2) * dbg.S, (skinEntries[2].y + skinEntries[2].h / 2) * dbg.S);
frame();
tapRect(dbg.skinConfirmLayout.buy);
frame();
assert(dbg.confirmSkin === null, 'buy closes the confirm popup');
assert(dbg.skin === skinEntries[2].key, 'buying a skin applies it');
assert(dbg.coins === 410, 'skin price is deducted');
assert(store['flappy.skin.v1'] === skinEntries[2].key, 'skin choice is saved');
assert(JSON.parse(store['flappy.owned.v1']).indexOf(skinEntries[2].key) !== -1, 'bought skin is owned');
assert(dbg.panel === 'skins', 'shop stays open after buying so the player can pick more skins');
assert(dbg.state === 'ready', 'skin selection does not start the game');
tapRect(dbg.skinPanelLayout.close);
frame();
assert(dbg.panel === null, 'close button closes the shop');

tapMode("endless");
frame();
assert(dbg.state === 'play', 'tap starts the game');
assert(dbg.score === 0, 'score starts at zero');

// Pause freezes the world and offers volume + resume + menu.
const pr = dbg.pauseRect;
tap((pr.x + pr.w / 2) * dbg.S, (pr.y + pr.h / 2) * dbg.S);
frame();
assert(dbg.panel === 'pause', 'pause button opens the pause panel');
assert(drawn.indexOf('TẠM DỪNG') !== -1, 'pause panel is drawn');
const pausedY = dbg.bird.y;
const pausedT = dbg.time;
for (let i = 0; i < 30; i++) frame();
assert(dbg.state === 'play', 'pause keeps the game state');
assert(dbg.bird.y === pausedY, 'pause freezes the bird');
assert(dbg.time === pausedT, 'pause freezes the clock');

const slider = dbg.pauseLayout.slider;
tap((slider.x + slider.w * 0.25) * dbg.S, (slider.y + 4) * dbg.S);
frame();
assert(Math.abs(dbg.volume - 0.25) < 0.02, 'volume slider sets the level');
assert(Math.abs(parseFloat(store['flappy.volume.v1']) - 0.25) < 0.02, 'volume is saved');

const resume = dbg.pauseLayout.resume;
tap((resume.x + resume.w / 2) * dbg.S, (resume.y + resume.h / 2) * dbg.S);
frame();
assert(dbg.panel === null, 'resume closes the pause panel');
assert(dbg.state === 'play', 'resume keeps playing');

tap((pr.x + pr.w / 2) * dbg.S, (pr.y + pr.h / 2) * dbg.S);
frame();
const pauseMenu = dbg.pauseLayout.menu;
tap((pauseMenu.x + pauseMenu.w / 2) * dbg.S, (pauseMenu.y + pauseMenu.h / 2) * dbg.S);
frame();
assert(dbg.state === 'ready', 'pause menu returns to the main menu');
assert(dbg.panel === null, 'pause menu closes the panel');

tapMode("endless");
frame();
assert(dbg.state === 'play', 'can start again after pause menu');

// Intro ramp: hover, speed up, keys arrive only at full speed.
assert(!dbg.introDone, 'a fresh run starts inside the intro ramp');
const hoverX = dbg.pipes[0].x;
dbg.setInvincible(1e9);
for (let i = 0; i < 20; i++) frame();
assert(dbg.pipes[0].x === hoverX, 'the world holds still during the intro hover');
assert(dbg.chaseGap === 110, 'keys wait during the intro');
for (let i = 0; i < 220 && !dbg.introDone; i++) {
  frame();
  if (dbg.bird.y > 400) tap();
}
assert(dbg.introDone, 'the intro ramp finishes');
for (let i = 0; i < 120; i++) {
  // A random powerup (boost/slow) would push the keys back; drop them all.
  dbg.powerups.length = 0;
  frame();
  if (dbg.bird.y > 400) tap();
}
assert(dbg.chaseGap < 109, 'keys close in after the intro');

// Endless difficulty scales with score and caps out.
dbg.setScore(0);
assert(dbg.endlessGap === 172 && Math.abs(dbg.endlessSpeedMult - 1) < 1e-9 &&
  Math.abs(dbg.powerChance - 0.25) < 1e-9, 'endless starts at base difficulty');
dbg.setScore(20);
assert(dbg.endlessGap === 152 && Math.abs(dbg.endlessSpeedMult - 1.066) < 1e-9 &&
  Math.abs(dbg.powerChance - 0.37) < 1e-9, 'endless difficulty scales with score');
dbg.setScore(200);
assert(dbg.endlessGap === 132 && Math.abs(dbg.endlessSpeedMult - 1.5) < 1e-9 &&
  Math.abs(dbg.powerChance - 0.55) < 1e-9, 'endless difficulty caps out');
dbg.setScore(0);
dbg.setInvincible(0);

// Hazard collision stuns the bird.
dbg.setInvincible(0);
dbg.setStun(0);
dbg.bird.y = 320;
dbg.bird.vy = 0;
dbg.setChase(140);
dbg.pipes.length = 0;
dbg.hazards.length = 0;
dbg.hazards.push({ type: 'meteor', x: dbg.bird.x, y: 320, r: 18, phase: 0, t: 0, spin: 0 });
frame();
assert(dbg.stunned > 0, 'meteor contact stuns the bird');
dbg.setStun(0);
dbg.hazards.length = 0;
dbg.setInvincible(0);

// Coins are collected and persisted.
const coinsBefore = dbg.coins;
dbg.bird.y = 320;
dbg.bird.vy = 0;
dbg.setChase(140);
dbg.pipes.length = 0;
dbg.coinPickups.push({ x: dbg.bird.x, y: dbg.bird.y, phase: 0 });
frame();
assert(dbg.coins === coinsBefore + 1, 'coin pickup adds one coin');
assert(store['flappy.coins.v1'] === String(dbg.coins), 'coin balance is saved');
dbg.coinPickups.length = 0;

// Hazard spawner produces a hazard once score unlocks it, and every
// hazard type renders without crashing.
dbg.setScore(10);
dbg.hazards.length = 0;
for (let i = 0; i < 200 && !dbg.hazards.length; i++) dbg.spawnHazard(200, 300);
assert(dbg.hazards.length === 1, 'hazard spawner adds a hazard at the first milestone');
assert(dbg.hazards[0].type === 'vortex', 'only vortex unlocks at score 10');
dbg.hazards.length = 0;
dbg.setScore(16);
for (let i = 0; i < 200 && !dbg.hazards.length; i++) dbg.spawnHazard(200, 300);
assert(dbg.hazards.length === 1 && dbg.hazards[0].type === 'vortex',
  'meteor stays locked until score 17');
dbg.hazards.length = 0;
dbg.setScore(52);
const pool = [];
for (let i = 0; i < 400; i++) {
  dbg.hazards.length = 0;
  dbg.spawnHazard(200, 300);
  if (dbg.hazards.length) {
    pool.push(dbg.hazards[0].type);
    if (dbg.hazards[0].type === 'diagbolt') {
      assert(Math.abs(dbg.hazards[0].slantX) >= 140 && Math.abs(dbg.hazards[0].slantX) <= 260,
        'endless bolts carry a slant');
      assert(dbg.hazards[0].x >= 30 && dbg.hazards[0].x <= dbg.W - 30,
        'endless bolts land anywhere on screen');
    }
  }
}
assert(pool.includes('diagbolt') && pool.includes('vortex') && pool.includes('shards'),
  'endless mixes every unlocked hazard past score 52');
dbg.hazards.length = 0;

// Plasma picks its own lane and never sits in front of a pipe column.
dbg.pipes.length = 0;
dbg.pipes.push({ x: 160, gapY: 300, gap: 150, scored: false });
const plasmaXs = [];
for (let i = 0; i < 300; i++) {
  dbg.hazards.length = 0;
  dbg.spawnHazard(200, 300);
  const pl = dbg.hazards.find(function (h) { return h.type === 'plasma'; });
  if (pl) plasmaXs.push(pl.x);
}
assert(plasmaXs.length > 5, 'plasma still spawns in endless');
assert(plasmaXs.every(function (x) { return x >= 30 && x <= dbg.W - 30; }),
  'plasma spawns inside the screen');
assert(plasmaXs.every(function (x) { return x < 120 || x > 268; }),
  'plasma avoids the pipe column');
assert(new Set(plasmaXs).size > 2, 'plasma lanes vary between spawns');
dbg.pipes.length = 0;
dbg.hazards.length = 0;
const hazardTypes = ['vortex', 'meteor', 'diagbolt', 'plasma', 'storm', 'satellite', 'shards'];
for (let i = 0; i < hazardTypes.length; i++) {
  dbg.hazards.push({
    type: hazardTypes[i], x: 60 + i * 50, y: hazardTypes[i] === 'plasma' ? 120 : 300,
    r: hazardTypes[i] === 'vortex' ? 38 : (hazardTypes[i] === 'plasma' ? 13 : 20),
    slantX: hazardTypes[i] === 'diagbolt' ? 140 : 0,
    phase: 0, t: 0, spin: 0
  });
}
dbg.setInvincible(1e9);
dbg.setStun(0);
dbg.bird.y = 320;
dbg.bird.vy = 0;
frame();
assert(hazardTypes.every(function (t) { return dbg.hazards.some(function (h) { return h.type === t; }); }),
  'every hazard type survives a render frame');
dbg.hazards.length = 0;

// Diagbolt: slanted bolt, dodgeable by y at the bird's column.
// Diagbolt: free random spawn anywhere, steeper slant, 0.1s strike.
dbg.hazards.length = 0;
dbg.setMode('story');
dbg.setDiagAt(0);
frame();
let bolt = dbg.hazards.find(function (h) { return h.type === 'diagbolt'; });
assert(bolt, 'diagbolt spawns as a free random event');
assert(bolt.x >= 25 && bolt.x <= dbg.W - 25, 'diagbolt can appear anywhere on screen');
assert(Math.abs(bolt.slantX) >= 140 && Math.abs(bolt.slantX) <= 260,
  'diagbolt is steeply slanted');
dbg.setInvincible(0);
dbg.setStun(0);
dbg.setGhost(0);
dbg.bird.vy = 0;
dbg.bird.y = dbg.FLOOR / 2;
bolt.x = dbg.bird.x - 100;
bolt.slantX = 200;
bolt.t = 0.85;
frame();
assert(dbg.state === 'play', 'the warning phase is safe');
bolt.x = dbg.bird.x - 100;
bolt.slantX = 200;
bolt.t = 0.93;
frame();
assert(dbg.stunned > 0, 'the 0.1s strike window still bites');
dbg.setStun(0);
dbg.hazards.length = 0;
dbg.setMode('endless');

// Plasma: a falling orb, circle hit box.
dbg.setInvincible(0);
dbg.setGhost(0);
dbg.bird.y = 320;
dbg.bird.vy = 0;
dbg.hazards.push({ type: 'plasma', x: dbg.bird.x, y: dbg.bird.y, r: 13, phase: 0, t: 0, spin: 0 });
frame();
assert(dbg.stunned > 0, 'plasma contact stuns the bird');
dbg.setStun(0);
const plasmaY = dbg.hazards[0].y;
dbg.hazards[0].y = dbg.bird.y - 120;
frame();
assert(dbg.stunned === 0, 'the bird can dodge plasma by height');
assert(dbg.hazards[0].y - (dbg.bird.y - 120) > 3, 'plasma falls fast');
dbg.hazards.length = 0;
dbg.setScore(0);
dbg.setInvincible(0);

let maxScore = 0;
let deadFrames = 0;
for (let i = 0; i < 4000 && maxScore < 5; i++) {
  frame();
  maxScore = Math.max(maxScore, dbg.score);

  if (dbg.state === 'play') {
    deadFrames = 0;
    let next = null;
    for (let p = 0; p < dbg.pipes.length; p++) {
      if (dbg.pipes[p].x + 68 > dbg.bird.x) {
        next = dbg.pipes[p];
        break;
      }
    }
    const target = next ? next.gapY : 300;
    if (dbg.bird.y > target + 25) tap();
  } else if (dbg.state === 'dead') {
    deadFrames++;
    if (deadFrames === 120) tap();
  }
}

assert(maxScore >= 5, 'autopilot scores at least 5 (got ' + maxScore + ')');

// Stop flapping so the bird dies and the panel appears.
for (let i = 0; i < 600 && dbg.state !== 'dead'; i++) frame();
assert(dbg.state === 'dead', 'stopping input kills the bird');
for (let i = 0; i < 120; i++) frame();
assert(drawn.indexOf('GAME OVER') !== -1, 'game over panel is drawn');
assert(store['flappy.best.v1'] === String(dbg.best), 'best score is saved');
assert(dbg.best >= maxScore, 'best score is recorded');

tapMode("endless");
frame();
assert(dbg.state === 'play', 'tap retries after game over');
assert(dbg.score === 0, 'retry resets the score');

// Ramp edge cases: the dead fan shows, and stuns do not pull keys in.
dbg.bird.y = 690;
dbg.bird.vy = 900;
frame();
assert(dbg.state === 'dead', 'ground kill during the ramp');
assert(dbg.monstersVisible, 'the dead-state fan shows even during the ramp');
for (let i = 0; i < 130; i++) frame();
tapMode('endless');
frame();
assert(dbg.state === 'play', 'fresh run after a ramp death');
dbg.setInvincible(0);
dbg.setGhost(0);
dbg.pipes.push({ x: dbg.bird.x - 30, gapY: 200, gap: 120, scored: true });
frame();
assert(dbg.stunned > 0, 'a pipe hit during the ramp still stuns');
assert(dbg.chaseGap === 110, 'stun does not pull the keys in during the ramp');
dbg.setStun(0);
dbg.pipes.length = 0;
dbg.setInvincible(1e9);
for (let i = 0; i < 220 && !dbg.introDone; i++) {
  frame();
  if (dbg.bird.y > 400) tap();
}
assert(dbg.introDone, 'ramp done before chase tests');
dbg.setInvincible(0);

// Chase, stun, shield, powerup, and caught-death behaviour.
assert(dbg.monsters.length === 3, 'three key monsters chase the bird');
assert(dbg.monsters.every(function (m) { return m.scale === 1; }), 'monsters keep full size');
dbg.bird.y = 320;
dbg.bird.vy = 0;
const gapStart = dbg.chaseGap;
dbg.hitPipe();
frame();
assert(dbg.state === 'play', 'pipe hit does not kill the bird');
assert(dbg.stunned > 0, 'pipe hit stuns the bird');
assert(dbg.chaseGap < gapStart, 'pipe hit brings monsters closer');
assert(drawn.indexOf('CHÌA KHOÁ') !== -1, 'chase meter is drawn');
const gapStun = dbg.chaseGap;
for (let i = 0; i < 6; i++) frame();
assert(dbg.state === 'play', 'bird stays alive during the stun');
assert(dbg.chaseGap < gapStun, 'monsters keep closing during the stun');

// SÚT ĐỘNG freezes keys and holds the gap for 10s.
dbg.setStun(0);
dbg.setInvincible(1e9);
dbg.setChase(100);
dbg.bird.y = 320;
dbg.bird.vy = 0;
dbg.grantPower('stun');
assert(dbg.monsters.every(m => m.stunned), 'stun power freezes every key');
const gapFreeze = dbg.chaseGap;
const untilFreeze = dbg.stunPowerUntil;
for (let i = 0; i < 570; i++) {
  dbg.bird.y = 320;
  dbg.bird.vy = 0;
  dbg.setInvincible(1e9);
  dbg.powerups.length = 0;
  frame();
}
assert(dbg.state === 'play', 'bird survives during stun power');
assert(Math.abs(dbg.chaseGap - gapFreeze) < 0.001, 'stun power holds the chase gap');
assert(untilFreeze > 0, 'stun power timer is set');
for (let i = 0; i < 60; i++) {
  dbg.bird.y = 320;
  dbg.bird.vy = 0;
  dbg.setInvincible(1e9);
  dbg.powerups.length = 0;
  frame();
}
assert(dbg.chaseGap < gapFreeze - 0.1, 'keys close again after stun power ends');
dbg.setInvincible(0);

// Pipe hit ends stun power when there is no shield.
dbg.setStun(0);
dbg.setInvincible(0);
dbg.grantPower('stun');
assert(dbg.stunPowerUntil > 0, 'stun power re-activates');
dbg.hitPipe();
assert(dbg.stunPowerUntil === 0, 'pipe hit ends stun power');
assert(dbg.monsters.every(m => !m.stunned), 'keys reopen their eyes after the interrupt');
assert(dbg.stunned > 0, 'pipe hit still stuns the bird');
const gapCut = dbg.chaseGap;
dbg.setStun(0);
for (let i = 0; i < 6; i++) frame();
assert(dbg.chaseGap < gapCut, 'gap closes after stun power is interrupted');

// Shield hit keeps stun power active.
dbg.setStun(0);
dbg.setInvincible(0);
dbg.grantPower('shield');
dbg.grantPower('stun');
const keepUntil = dbg.stunPowerUntil;
dbg.hitPipe();
assert(dbg.shield === false, 'shield absorbs the pipe hit during stun');
assert(dbg.stunPowerUntil === keepUntil, 'shield keeps stun power active');
assert(dbg.monsters.every(m => m.stunned), 'keys stay frozen with shield');
dbg.endStunPower();

dbg.setStun(0);
dbg.setInvincible(0);
dbg.bird.y = 320;
dbg.bird.vy = 0;
dbg.grantPower('shield');
assert(dbg.shield === true, 'shield powerup activates');
const gapShield = dbg.chaseGap;
dbg.hitPipe();
assert(dbg.state === 'play', 'shield hit does not kill the bird');
assert(dbg.shield === false, 'shield absorbs the pipe hit');
assert(dbg.chaseGap === gapShield, 'shield hit keeps the monsters at distance');

dbg.setInvincible(0);
dbg.grantPower('shield');
assert(dbg.shield === true, 'shield re-activates');
dbg.pipes.length = 0;
dbg.setChase(dbg.catchGap + 0.01);
frame();
assert(dbg.state === 'play', 'shield saves the bird from being caught');
assert(dbg.shield === false, 'shield is consumed by the catch save');
assert(dbg.chaseGap > dbg.catchGap + 10, 'shield pushes the keys back');

// TỪ TRƯỜNG lasts 10s and re-collect refreshes the timer.
dbg.setInvincible(1e9);
dbg.setChase(140);
dbg.bird.y = 320;
dbg.bird.vy = 0;
dbg.grantPower('shield');
const shieldStarted = dbg.shieldUntil;
assert(shieldStarted > 0, 'shield timer starts');
for (let i = 0; i < 480; i++) {
  dbg.bird.y = 320;
  dbg.bird.vy = 0;
  dbg.setInvincible(1e9);
  dbg.pipes.length = 0;
  dbg.powerups.length = 0;
  frame();
}
assert(dbg.shield === true, 'shield lasts past 8s');
dbg.grantPower('shield');
assert(dbg.shieldUntil > shieldStarted + 8, 're-collect refreshes the shield timer');
for (let i = 0; i < 600; i++) {
  dbg.bird.y = 320;
  dbg.bird.vy = 0;
  dbg.setInvincible(1e9);
  dbg.pipes.length = 0;
  dbg.powerups.length = 0;
  frame();
}
assert(dbg.shield === false, 'shield expires after 10s');
dbg.pipes.length = 0;
dbg.powerups.length = 0;

dbg.setInvincible(0);
const gapBoost = dbg.chaseGap;
dbg.powerups.length = 0;
dbg.pipes.length = 0;
dbg.pipes.push({ x: 900, gapY: 320, scored: true });
const puBefore = 0;
dbg.powerups.push({ x: dbg.bird.x, y: dbg.bird.y, kind: 'boost', phase: 0 });
frame();
assert(dbg.powerups.length === puBefore, 'bird collects a powerup');
assert(dbg.boostUntil > 0, 'boost powerup activates');
assert(dbg.chaseGap > gapBoost, 'boost pushes the monsters back');

// x2 doubles the coin gain.
dbg.setInvincible(1e9);
dbg.bird.y = 320;
dbg.bird.vy = 0;
dbg.grantPower('x2');
const coinsX2 = dbg.coins;
dbg.coinPickups.length = 0;
dbg.coinPickups.push({ x: dbg.bird.x, y: dbg.bird.y, phase: 0 });
frame();
assert(dbg.coins === coinsX2 + 2, 'x2 doubles the coin gain');
dbg.coinPickups.length = 0;

// Magnet drags a nearby coin into the bird.
dbg.grantPower('magnet');
dbg.coinPickups.push({ x: dbg.bird.x + 120, y: dbg.bird.y + 40, phase: 0 });
for (let i = 0; i < 40 && dbg.coinPickups.length; i++) {
  dbg.bird.y = 320;
  dbg.bird.vy = 0;
  dbg.setInvincible(1e9);
  frame();
}
assert(dbg.coinPickups.length === 0, 'magnet pulls the coin to the bird');
dbg.coinPickups.length = 0;

// Rocket flaps smash a pipe body on contact.
dbg.grantPower('rocket');
assert(dbg.rocketShots === 3, 'rocket powerup grants three shots');
dbg.pipes.length = 0;
dbg.pipes.push({ x: dbg.bird.x, gapY: 200, scored: true });
dbg.setInvincible(1e9);
tapMode("endless");
frame();
assert(dbg.rocketShots === 2, 'rocket flap smashes the pipe and uses a shot');

// Contact with a pipe body smashes it without flapping.
dbg.pipes.length = 0;
dbg.pipes.push({ x: 900, gapY: 200, scored: true });
dbg.pipes.push({ x: dbg.bird.x, gapY: 200, scored: true });
dbg.setInvincible(0);
dbg.setStun(0);
frame();
assert(dbg.rocketShots === 1, 'rocket smashes a pipe on contact');
assert(dbg.state === 'play' && dbg.stunned === 0, 'rocket contact does not hurt the bird');

// Beam pushes nearby hazards away.
dbg.grantPower('beam');
dbg.hazards.length = 0;
dbg.hazards.push({ type: 'meteor', x: dbg.bird.x + 30, y: 320, r: 18, phase: 0, t: 0, spin: 0 });
dbg.setInvincible(0);
frame();
assert(dbg.hazards.length === 1 && dbg.hazards[0].x >= dbg.bird.x + 25,
  'beam pushes the hazard away from the bird');
assert(dbg.stunned === 0, 'beam keeps the bird safe from the deflected hazard');

// Ghost passes through pipes and can still collect coins.
dbg.grantPower('ghost');
assert(dbg.ghostUntil > dbg.time, 'ghost timer is set');
dbg.pipes.length = 0;
dbg.pipes.push({ x: dbg.bird.x, gapY: 200, scored: true });
dbg.pipes.push({ x: 900, gapY: 200, scored: true });
dbg.setInvincible(0);
dbg.setStun(0);
const ghostCoins = dbg.coins;
dbg.coinPickups.length = 0;
dbg.coinPickups.push({ x: dbg.bird.x, y: dbg.bird.y, phase: 0 });
frame();
assert(dbg.state === 'play' && dbg.stunned === 0, 'ghost passes through pipes');
assert(dbg.coinPickups.length === 0 &&
  dbg.coins === ghostCoins + (dbg.x2Until > dbg.time ? 2 : 1), 'ghost can still collect coins');
dbg.coinPickups.length = 0;

// Mini shrinks the bird.
dbg.grantPower('mini');
assert(dbg.miniUntil > dbg.time, 'mini timer is set');
assert(dbg.birdR < 14, 'mini shrinks the bird radius');

// Radar renders with off-screen hazards.
dbg.grantPower('radar');
assert(dbg.radarUntil > dbg.time, 'radar timer is set');
dbg.hazards.push({ type: 'meteor', x: 520, y: 300, r: 18, phase: 0, t: 0, spin: 0 });
frame();
assert(dbg.state === 'play', 'radar renders with off-screen hazards');

// Every power-up kind renders without crashing.
const allKinds = ['shield', 'boost', 'slow', 'stun', 'magnet', 'x2', 'mini', 'ghost', 'beam', 'rocket', 'radar'];
for (const kind of allKinds) {
  dbg.powerups.length = 0;
  dbg.powerups.push({ x: dbg.bird.x + 200, y: 300, kind: kind, phase: 0 });
  frame();
}
dbg.powerups.length = 0;
assert(dbg.state === 'play', 'every powerup kind renders without crashing');

// All sixteen skins exist with prices and render frames.
assert(dbg.skinPanelEntries.length === 32, "thirty-two skins in the panel");
for (const entry of dbg.skinPanelEntries) {
  const price = dbg.skinPrices[entry.key];
  assert(typeof price === 'number' && price >= 0,
    'skin ' + entry.key + ' has a sane price');
  dbg.setSkin(entry.key);
  frame();
}
dbg.setSkin('default');
assert(dbg.state === 'play', 'every skin renders without crashing');

// Ribbon trails replace loose particles for the top-tier skins.
dbg.setSkin('phoenix');
dbg.setInvincible(1e9);
dbg.pipes.length = 0;
dbg.pipes.push({ x: 900, gapY: 320, scored: true });
dbg.bird.y = 320;
dbg.bird.vy = 0;
for (let i = 0; i < 20; i++) {
  dbg.bird.y = 320;
  dbg.bird.vy = 0;
  dbg.setInvincible(1e9);
  frame();
}
assert(dbg.trailPts.length === 10, 'phoenix leaves a full ribbon trail');
dbg.setSkin('default');
frame();
assert(dbg.trailPts.length === 0, 'default skin leaves no trail');
dbg.setInvincible(0);

// Robot 2011: iron shield absorbs the first collision each run.
dbg.setSkin('robot');
dbg.setPerkFlags();
dbg.setRocket(0);
dbg.setInvincible(0);
dbg.setStun(0);
dbg.setGhost(0);
dbg.pipes.length = 0;
dbg.pipes.push({ x: dbg.bird.x, gapY: 200, scored: true });
dbg.pipes.push({ x: 900, gapY: 320, scored: true });
frame();
assert(dbg.state === 'play' && dbg.stunned === 0, 'robot shield absorbs the first hit');
assert(dbg.robotShieldUsed, 'robot shield is consumed');
dbg.pipes.length = 0;
dbg.pipes.push({ x: dbg.bird.x, gapY: 200, scored: true });
dbg.pipes.push({ x: 900, gapY: 320, scored: true });
dbg.setStun(0);
dbg.setInvincible(0);
frame();
assert(dbg.stunned > 0, 'second hit stuns the bird normally');
dbg.setStun(0);

// Robot 2011: full immunity to slanted lightning and plasma.
dbg.setPerkFlags();
dbg.setInvincible(0);
dbg.setStun(0);
dbg.setGhost(0);
dbg.pipes.length = 0;
dbg.hazards.length = 0;
dbg.hazards.push({
  type: 'diagbolt', x: dbg.bird.x - 75, y: dbg.FLOOR / 2, slantX: 200,
  r: 0, phase: 0, t: 0.93, spin: 0
});
frame();
assert(dbg.state === 'play' && dbg.stunned === 0 && !dbg.robotShieldUsed,
  'robot is immune to the slanted bolt');
dbg.hazards[0] = {
  type: 'plasma', x: dbg.bird.x, y: dbg.bird.y, r: 13, phase: 0, t: 0, spin: 0
};
dbg.setStun(0);
frame();
assert(dbg.state === 'play' && dbg.stunned === 0 && !dbg.robotShieldUsed,
  'robot is immune to plasma');
dbg.hazards.length = 0;

// Phượng Hoàng: one fire rebirth per run, the next death is final.
dbg.setSkin('phoenix');
dbg.setPerkFlags();
dbg.setStun(0);
dbg.setGhost(0);
dbg.setChase(dbg.catchGap + 0.01);
frame();
assert(dbg.state === 'play', 'phoenix rebirth saves the bird from being caught');
assert(dbg.phoenixRevived, 'phoenix rebirth is consumed');
assert(dbg.chaseGap > dbg.catchGap + 10, 'rebirth pushes the keys back');
dbg.setChase(dbg.catchGap + 0.01);
dbg.setInvincible(0);
frame();
assert(dbg.state === 'dead', 'second catch kills the phoenix for good');
for (let i = 0; i < 150; i++) frame();
tapMode("endless");
frame();
assert(dbg.state === 'play', 'retry after phoenix death');

// Vành Đai: weak coin pull without the magnet powerup.
dbg.setSkin('ring');
dbg.setInvincible(1e9);
dbg.pipes.length = 0;
dbg.pipes.push({ x: 900, gapY: 320, scored: true });
dbg.bird.y = 320;
dbg.bird.vy = 0;
dbg.coinPickups.length = 0;
dbg.coinPickups.push({ x: dbg.bird.x + 70, y: dbg.bird.y, phase: 0 });
frame();
assert(dbg.coinPickups.length === 1 && dbg.coinPickups[0].x < dbg.bird.x + 70,
  'ring skin pulls a nearby coin closer');
dbg.coinPickups.length = 0;

// Galileo Thấu Kính: powerups last 30% longer (rev2 P5).
dbg.setSkin('galileo');
dbg.grantPower('ghost');
assert(Math.abs(dbg.ghostUntil - dbg.time - 5.2) < 0.001,
  'galileo stretches ghost duration to 5.2s');
dbg.grantPower('magnet');
assert(Math.abs(dbg.magnetUntil - dbg.time - 7.8) < 0.001,
  'galileo stretches magnet duration to 7.8s');
dbg.endStunPower();

// Đĩa Bay scan ring counts nearby hazards.
dbg.setSkin('ufo');
dbg.setPerkFlags();
dbg.setInvincible(1e9);
dbg.hazards.length = 0;
dbg.hazards.push({ type: 'meteor', x: dbg.bird.x + 60, y: dbg.bird.y, r: 18, phase: 0, t: 0, spin: 0 });
frame();
assert(dbg.ufoWarnCount === 1, 'ufo scan ring marks a nearby hazard');
dbg.hazards[0].x = dbg.bird.x + 200;
frame();
assert(dbg.ufoWarnCount === 0, 'ufo scan ring ignores far hazards');
dbg.hazards.length = 0;
dbg.setSkin('default');

// Cá Voi: water spout destroys one small hazard per cooldown.
dbg.setSkin('whale');
dbg.setInvincible(1e9);
dbg.hazards.length = 0;
dbg.setWhaleCd(0);
dbg.hazards.push({ type: 'meteor', x: dbg.bird.x + 60, y: dbg.bird.y, r: 18, phase: 0, t: 0, spin: 0 });
frame();
assert(dbg.hazards.length === 0, 'whale spout destroys a nearby meteor');
assert(dbg.whaleCdUntil > dbg.time, 'whale spout starts its cooldown');
assert(dbg.whaleJet !== null, 'whale spout draws a jet');
dbg.hazards.push({ type: 'meteor', x: dbg.bird.x + 60, y: dbg.bird.y, r: 18, phase: 0, t: 0, spin: 0 });
frame();
assert(dbg.hazards.length === 1, 'whale spout waits for its cooldown');
dbg.hazards.length = 0;
dbg.setSkin('default');

// Bánh Mì slows the keys further while stunned.
dbg.setSkin('banhmi');
dbg.setStun(0);
dbg.setInvincible(0);
dbg.setGhost(0);
dbg.setChase(100);
dbg.bird.y = 320;
dbg.bird.vy = 0;
dbg.hitPipe();
const bmGap = dbg.chaseGap;
for (let i = 0; i < 6; i++) {
  dbg.bird.y = 320;
  dbg.bird.vy = 0;
  dbg.setInvincible(1e9);
  frame();
}
assert(dbg.state === 'play', 'banhmi bird survives its stun');
dbg.setStun(0.01);
frame();
assert(dbg.invincibleUntil - dbg.time > 1.4,
  'banhmi gets extra invincibility after the stun');
dbg.setStun(0);

// Nón Lá: shorter stun recovery.
dbg.setSkin('nonla');
dbg.setStun(0);
dbg.setInvincible(0);
dbg.setGhost(0);
dbg.setChase(100);
dbg.bird.y = 320;
dbg.bird.vy = 0;
dbg.hitPipe();
assert(dbg.stunned > 0 && dbg.stunned <= 0.85 * 0.6 + 0.01,
  'nonla recovers from a stun faster');
dbg.setStun(0);
dbg.setSkin('default');

// Bánh Mì sheds breadcrumbs only on collisions.
dbg.setSkin('banhmi');
dbg.setInvincible(1e9);
dbg.setGhost(0);
dbg.crumbs.length = 0;
dbg.pipes.length = 0;
dbg.pipes.push({ x: 900, gapY: 320, scored: true });
dbg.bird.y = 320;
dbg.bird.vy = 0;
for (let i = 0; i < 30; i++) {
  dbg.bird.y = 320;
  dbg.bird.vy = 0;
  dbg.setInvincible(1e9);
  frame();
}
assert(dbg.crumbs.length === 0, 'bánh mì sheds no crumbs while flying freely');
dbg.setInvincible(0);
dbg.setStun(0);
dbg.pipes.length = 0;
dbg.pipes.push({ x: dbg.bird.x, gapY: 200, scored: true });
dbg.pipes.push({ x: 900, gapY: 320, scored: true });
frame();
assert(dbg.crumbs.length > 0, 'bánh mì sheds crumbs on collision');
dbg.setSkin('default');

for (let i = 0; i < 220 && !dbg.introDone; i++) {
  dbg.setInvincible(1e9);
  frame();
  if (dbg.bird.y > 400) tap();
}
dbg.setChase(dbg.catchGap + 0.01);
frame();
assert(dbg.state === 'dead', 'monsters catch the bird before gap hits zero');
assert(dbg.deathReason === 'caught', 'caught death reason is recorded');
assert(Array.isArray(dbg.attackHomes) && dbg.attackHomes.length === 3, 'three attack posts exist');
const homes = dbg.attackHomes;
assert(homes.filter(h => h.x < dbg.bird.x - 10).length === 1 &&
  homes.filter(h => h.x > dbg.bird.x + 10).length === 2, 'keys surround left and right');
assert(homes.some(h => h.y < dbg.bird.y - 20) && homes.some(h => h.y > dbg.bird.y + 20),
  'keys surround above and below');
assert(Array.isArray(dbg.attackLeans) && dbg.attackLeans.length === 3, 'attack leans exist');
const leans = dbg.attackLeans;
assert(leans.every(a => Math.abs(a) <= 0.3), 'keys stay upright while attacking');
assert(leans[0] > 0 && leans[1] < 0 && leans[2] < 0, 'heads lean toward the bird');
drawn.length = 0;
for (let i = 0; i < 60; i++) frame();
assert(dbg.attackHits >= 1, 'the first key strikes');
assert(drawn.indexOf('GAME OVER') === -1, 'game over panel waits for all three strikes');
for (let i = 0; i < 60; i++) frame();
assert(dbg.attackHits === 3, 'all three keys strike');
assert(drawn.indexOf('Bầy khoá đã bắt được chim!') !== -1, 'caught reason is drawn');

const menuBtn = dbg.deadMenuRect;
tap((menuBtn.x + menuBtn.w / 2) * dbg.S, (menuBtn.y + menuBtn.h / 2) * dbg.S);
frame();
assert(dbg.state === 'ready', 'menu button returns to the main menu');

// Settings panel: volume, exit, reset progress.
const gear = dbg.settingsRect;
tap((gear.x + gear.w / 2) * dbg.S, (gear.y + gear.h / 2) * dbg.S);
frame();
assert(dbg.panel === 'settings', 'settings button opens the settings panel');
assert(drawn.indexOf('CÀI ĐẶT') !== -1, 'settings panel is drawn');
assert(drawn.indexOf('THOÁT GAME') !== -1, 'exit game button is drawn');

const sLayout = dbg.settingsLayout;
const resetBtn = sLayout.reset;
tap((resetBtn.x + resetBtn.w / 2) * dbg.S, (resetBtn.y + resetBtn.h / 2) * dbg.S);
frame();
assert(drawn.indexOf('BẤM LẠI ĐỂ XOÁ') !== -1, 'reset asks for a second tap');
assert(dbg.best >= 0, 'first reset tap keeps progress');
tap((resetBtn.x + resetBtn.w / 2) * dbg.S, (resetBtn.y + resetBtn.h / 2) * dbg.S);
frame();
assert(dbg.best === 0, 'reset clears the best score');
assert(dbg.coins === 0, 'reset clears coins');
assert(dbg.skin === 'default', 'reset returns to the default skin');
assert(Object.keys(dbg.owned).length === 1 && dbg.owned['default'], 'reset locks every skin');
assert(Math.abs(dbg.volume - 0.25) < 0.02, 'reset keeps the volume setting');

const closeBtn = sLayout.close;
tap((closeBtn.x + closeBtn.w / 2) * dbg.S, (closeBtn.y + closeBtn.h / 2) * dbg.S);
frame();
assert(dbg.panel === null, 'settings close button works');

tapMode("endless");
frame();
assert(dbg.state === 'play', 'can start again from the main menu');

// Backgrounding the app auto-pauses the run and holds it there.
sandbox.document.hidden = true;
listeners.visibilitychange();
frame();
assert(dbg.panel === 'pause', 'backgrounding opens the pause menu');
const bgT = dbg.time;
for (let i = 0; i < 30; i++) frame();
assert(dbg.time === bgT, 'background pause freezes the game');
sandbox.document.hidden = false;
listeners.visibilitychange();
frame();
assert(dbg.panel === 'pause', 'returning keeps the pause menu open');
const bgResume = dbg.pauseLayout.resume;
tap((bgResume.x + bgResume.w / 2) * dbg.S, (bgResume.y + bgResume.h / 2) * dbg.S);
frame();
assert(dbg.panel === null && dbg.state === 'play', 'resume continues after backgrounding');

// Back to the menu, then story mode.
let pr3 = dbg.pauseRect;
tap((pr3.x + pr3.w / 2) * dbg.S, (pr3.y + pr3.h / 2) * dbg.S);
frame();
const pm = dbg.pauseLayout.menu;
tap((pm.x + pm.w / 2) * dbg.S, (pm.y + pm.h / 2) * dbg.S);
frame();
assert(dbg.state === 'ready', 'story tests start from the menu');

dbg.setStoryLevel(0);
tapMode('story');
frame();
assert(dbg.mode === 'story', 'story button selects story mode');
assert(dbg.panel === 'levels', 'story opens the level select menu');
assert(drawn.indexOf('Chọn màn • sao = độ khó đã phá') !== -1, 'level select subtitle is drawn');

tapLevel(0);
frame();
assert(dbg.panel === 'story' && dbg.storyCard.kind === 'intro', 'picking a level opens its intro card');
assert(drawn.indexOf('23/03/2011. Bệ phóng Cape Canaveral.') !== -1, 'level one lore is drawn');

tapDiff('hard');
frame();
assert(dbg.storyDiff === 'hard', 'hard difficulty can be selected');
tapDiff('easy');
frame();
assert(dbg.storyDiff === 'easy', 'easy difficulty can be selected');

tapStoryStart();
frame();
assert(dbg.state === 'play', 'intro card starts the level');
assert(dbg.level && dbg.level.name === 'Cape Canaveral', 'level one config is active');
assert(dbg.level.diff === 'easy', 'the selected difficulty is applied');
assert(Math.abs(dbg.level.speed - 0.855) < 0.001 && dbg.level.gap === 172,
  'easy difficulty scales speed and gap');
assert(dbg.level.keys === false, 'level one has no keys chase');
assert(drawn.some(s => s.indexOf('MÀN 1/30') !== -1), 'story HUD shows level progress');
assert(dbg.storyLevelCount === 30, 'story has thirty levels');
assert(js.indexOf('drawStoryCameo') === -1, 'crew are entities, not painted into the story background');

const liftX = dbg.bird.x;
dbg.pipes.push({ x: dbg.W - 25, gapY: 200, gap: 120, scored: true });
dbg.hazards.push({ type: 'meteor', x: dbg.W - 30, y: 200, phase: 0, t: 0, spin: 0, r: 16 });
dbg.powerups.push({ x: dbg.W - 40, y: 240, kind: 'shield', phase: 0 });
dbg.coinPickups.push({ x: dbg.W - 50, y: 260, phase: 0 });
dbg.pipes.push({ x: dbg.W + 120, gapY: 300, gap: 120, scored: true });
dbg.setScore(12);
frame();
assert(dbg.state === 'play' && dbg.outro > 0, 'reaching the goal starts the fly-off outro');
assert(dbg.pipes.length > 0 && dbg.hazards.length > 0 && dbg.powerups.length > 0 &&
  dbg.coinPickups.length > 0, 'the outro lets obstacles ahead keep flying past');
const pipeAtOutro = dbg.pipes[0].x;
assert(dbg.pipes.length === 1 && dbg.hazards.length === 1 &&
  dbg.pipes[0].x < dbg.W && dbg.pipes.every(function (p) { return p.x < dbg.W; }),
  'the outro culls obstacles still off the right edge');
for (let i = 0; i < 10; i++) frame();
assert(dbg.pipes[0].x < pipeAtOutro - 5, 'outro obstacles keep scrolling, no frozen lane');
const outroCounts = [dbg.pipes.length, dbg.hazards.length, dbg.powerups.length, dbg.coinPickups.length];
for (let i = 0; i < 10; i++) frame();
assert(dbg.pipes.length <= outroCounts[0] && dbg.hazards.length <= outroCounts[1] &&
  dbg.powerups.length <= outroCounts[2] && dbg.coinPickups.length <= outroCounts[3],
  'the outro spawns nothing new');
assert(dbg.outroCrew === null, 'a level without a cameo has no crew entity in the outro');
assert(dbg.panel === null, 'the clear card waits for the outro');
for (let i = 0; i < 210; i++) frame();
assert(dbg.panel === null && dbg.outro > 0, 'the clear card waits through the long glide');
assert(dbg.bird.x > liftX + 5, 'the bird drifts forward while landing diagonally');
for (let i = 0; i < 150; i++) frame();
assert(dbg.outro === 0, 'the outro finishes after the bird lands');
assert(dbg.bird.x > liftX + 100, 'the bird lands diagonally ahead of the glide start');
assert(dbg.outroCrew === null || dbg.outroCrew.x < 240,
  'the card does not restart the outro and jump the crew offscreen');
assert(dbg.bird.y < 620, 'the bird lands above the ground');
assert(dbg.panel === 'story' && dbg.storyCard.kind === 'clear', 'reaching the goal opens the clear card');
assert(dbg.storyStars[0] === 1, 'clearing on easy awards one star');
assert(drawn.indexOf('MÀN 1 HOÀN THÀNH') !== -1, 'clear card is drawn');
assert(drawn.indexOf('MÀN TIẾP THEO') !== -1, 'clear card offers the next level');
tapStoryNext();
frame();
assert(dbg.storyLevelIdx === 1, 'clear card unlocks the next level');
assert(dbg.storyPlayIdx === 1 && dbg.storyCard.kind === 'intro', 'next intro card is queued');
assert(dbg.state === 'ready', 'next level waits on its intro card');
tapStoryStart();
frame();
assert(dbg.level.name === 'Khoang Nhiên Liệu', 'level two config loads');
assert(dbg.level.keys === false, 'level two still has no keys chase');

// A timed level: 39 seconds, no score goal.
let pr4 = dbg.pauseRect;
tapRect(pr4);
frame();
const pm2 = dbg.pauseLayout.menu;
tapRect(pm2);
frame();
dbg.setStoryLevel(3);
tapMode('story');
frame();
tapLevel(3);
frame();
tapStoryStart();
frame();
assert(dbg.level.name === '39 Giây Cuối', 'timed level config loads');
assert(dbg.level.time === 39 && dbg.levelTimer > 0, 'the 39-second tape timer runs');
assert(dbg.level.keys === true, 'the tape level brings the keys chase');

// Story death retries the same level.
dbg.setInvincible(0);
dbg.bird.y = 800;
frame();
assert(dbg.state === 'dead', 'story death registers');
assert(dbg.storyPlayIdx === 3, 'story death keeps the level');
for (let i = 0; i < 130; i++) frame();
tapMode('endless');
frame();
assert(dbg.state === 'play' && dbg.mode === 'story', 'retry stays in story mode');
assert(dbg.level.name === '39 Giây Cuối', 'retry replays the same level');

// Timed levels run the outro too, and the keys retreat off screen.
dbg.setLevelTimer(0.01);
frame();
assert(dbg.state === 'play' && dbg.outro > 0, 'timed level ends with the outro instead of the card');
const gapAtOutro = dbg.chaseGap;
for (let i = 0; i < 30; i++) frame();
assert(dbg.chaseGap > gapAtOutro + 60, 'keys retreat while the bird flies off');
assert(dbg.chaseShown < gapAtOutro + 150, 'keys retreat from where they were, not from offscreen');
assert(dbg.outroCrew === null, 'the cameo crew stays offstage while the bird coasts');
for (let i = 0; i < 160; i++) frame();
assert(dbg.outroCrew && dbg.outroCrew.kind === 'oalgo' && dbg.outroCrew.x >= dbg.W,
  'the crew slides in from the right only as the bird descends');
for (let i = 0; i < 170; i++) frame();
assert(dbg.panel === 'story' && dbg.storyCard.kind === 'clear', 'the timed outro opens the clear card');
const crewLandX = dbg.outroCrew.x;
dbg.stepUpdate(0.016);
assert(dbg.outro === 0 && dbg.outroCrew.x === crewLandX, 'a paused card cannot restart the outro');
tapRect(dbg.storyCardLayout.replay);
frame();
assert(dbg.state === 'play' && dbg.outro === 0, 'replay starts a clean run');

// Stamina absorbs pipe hits on levels without keys.
let prS = dbg.pauseRect;
tapRect(prS);
frame();
const pmS = dbg.pauseLayout.menu;
tapRect(pmS);
frame();
dbg.setStoryLevel(0);
tapMode('story');
frame();
tapLevel(0);
frame();
tapDiff('easy');
frame();
tapStoryStart();
frame();
assert(dbg.stamina === 18, 'easy stamina allows eighteen hits');
assert(dbg.diffHits('easy') === 18 && dbg.diffHits('normal') === 12 &&
  dbg.diffHits('hard') === 8, 'stamina falls as difficulty rises');
dbg.setGhost(0);
dbg.pipes.push({ x: dbg.bird.x - 30, gapY: 200, gap: 100, scored: true });
frame();
assert(dbg.stamina === 17, 'a real pipe overlap drains one stamina');
assert(dbg.stunned > 0, 'a pipe overlap stuns the bird on levels without keys');
dbg.pipes.length = 0;
dbg.setStun(0);
dbg.setInvincible(0);
dbg.hitPipe();
assert(dbg.stamina === 16, 'a pipe hit costs one stamina');
dbg.hitPipe();
assert(dbg.stamina === 16 && dbg.stunned > 0, 'stun blocks a double stamina hit');
for (let i = 0; i < 15; i++) {
  dbg.setStun(0);
  dbg.setInvincible(0);
  dbg.hitPipe();
}
dbg.setStun(0);
dbg.powerups.length = 0;
for (let i = 0; i < 240; i++) dbg.spawnPowerup(1000, 300);
const noKeyKinds = dbg.powerups.map(p => p.kind);
assert(noKeyKinds.length > 20, 'powerups still spawn without keys');
assert(!noKeyKinds.includes('stun') && !noKeyKinds.includes('boost') && !noKeyKinds.includes('slow'),
  'key-only powerups never spawn on levels without keys');
dbg.powerups.length = 0;
frame();
assert(dbg.state === 'play' && dbg.stamina === 1, 'pipe hits drain stamina without killing');
dbg.setStun(0);
dbg.setInvincible(0);
dbg.hitPipe();
frame();
assert(dbg.state === 'dead' && dbg.deathReason === 'faint', 'empty stamina makes the bird faint');
for (let i = 0; i < 130; i++) frame();
tapMode('endless');
frame();
assert(dbg.state === 'play' && dbg.level.name === 'Cape Canaveral', 'faint retries the level');
assert(dbg.stamina === 18, 'a retry refills stamina');

// Hazard-only levels: no pipes, each survived hazard scores.
let prH = dbg.pauseRect;
tapRect(prH);
frame();
tapRect(dbg.pauseLayout.menu);
frame();
dbg.setStoryLevel(16);
tapMode('story');
frame();
tapLevel(16);
frame();
tapStoryStart();
frame();
assert(dbg.level.name === 'Tín Hiệu Từ Trái Đất' && dbg.level.noPipes === true,
  'level 17 loads as a pipeless hazard run');
assert(dbg.spawnCursor > 0 && dbg.spawnCursor <= dbg.level.spawn * 0.55,
  'pipeless hazard levels spawn at double density');
assert(drawn.some(s => s.indexOf('HIỂM HỌA') !== -1), 'the pipeless HUD counts hazards, not pipes');
for (let i = 0; i < 8; i++) frame();
assert(dbg.pipes.length === 0, 'pipeless levels never spawn pipes');
dbg.hazards.length = 0;
dbg.level.hazards = ['vortex', 'satellite'];
dbg.hazards.length = 0;
const cyc = [];
for (let i = 0; i < 2; i++) {
  const before = dbg.hazards.length;
  dbg.spawnHazard(500, 300);
  assert(dbg.hazards.length - before === 1, 'pipeless levels spawn exactly one hazard per tick');
  cyc.push(dbg.hazards[dbg.hazards.length - 1].type);
}
assert(cyc.slice().sort().join(',') === ['vortex', 'satellite'].sort().join(','),
  'non-storm pipeless levels never add plasma');
assert(!cyc.includes('storm'), 'pipeless hazards never roll a harmless storm');
cyc.length = 0;
dbg.hazards.length = 0;
dbg.level.hazards = ['storm', 'vortex'];
for (let i = 0; i < 3; i++) {
  dbg.spawnHazard(500, 300);
  cyc.push(dbg.hazards[dbg.hazards.length - 1].type);
}
assert(cyc.slice().sort().join(',') === ['storm', 'vortex', 'plasma'].sort().join(','),
  'storm levels add plasma to the hazard pool');
dbg.level.hazards = ['satellite'];

// Pipeless goals scale with difficulty.
assert(dbg.storyGoal(16, 'easy') === 27 && dbg.storyGoal(16, 'normal') === 45 &&
  dbg.storyGoal(16, 'hard') === 65, 'level 17 goals scale with difficulty');
assert(dbg.storyGoal(18, 'easy') === 28 && dbg.storyGoal(18, 'normal') === 40 &&
  dbg.storyGoal(18, 'hard') === 60, 'level 19 goals scale with difficulty');
assert(dbg.storyGoal(19, 'easy') === 34 && dbg.storyGoal(19, 'normal') === 52 &&
  dbg.storyGoal(19, 'hard') === 78, 'level 20 goals scale with difficulty');
assert(dbg.storyGoal(26, 'easy') === 22 && dbg.storyGoal(26, 'normal') === 30 &&
  dbg.storyGoal(26, 'hard') === 48, 'level 27 goals scale with difficulty');
assert(dbg.storyGoal(27, 'easy') === 24 && dbg.storyGoal(27, 'normal') === 32 &&
  dbg.storyGoal(27, 'hard') === 52, 'level 28 goals scale with difficulty');
assert(dbg.storyGoal(29, 'easy') === 0 && dbg.storyGoal(29, 'normal') === 0 &&
  dbg.storyGoal(29, 'hard') === 0, 'the boss level has no score goal');
assert(dbg.level.goal === dbg.storyGoal(16, dbg.storyDiff),
  'the active level uses its difficulty goal');
dbg.powerups.length = 0;
for (let i = 0; i < 200; i++) dbg.spawnPowerup(1000, 300);
assert(!dbg.powerups.some(p => ['stun', 'boost', 'rocket', 'radar'].includes(p.kind)),
  'pipeless keyless levels cannot roll key or pipe powers');
dbg.hazards.length = 0;
const scoreBeforeHazard = dbg.score;
dbg.hazards.push({ type: 'vortex', x: dbg.bird.x - 20, y: dbg.bird.y, phase: 0, t: 0, spin: 0, r: 46, passed: false });
frame();
assert(dbg.score === scoreBeforeHazard, 'a hazard still overlapping the bird has not scored yet');
dbg.hazards.length = 0;
dbg.hazards.push({ type: 'satellite', x: dbg.bird.x - 100, y: 200, phase: 0, t: 0, spin: 0, r: 26, passed: false });
frame();
assert(dbg.score === scoreBeforeHazard + 1, 'each survived hazard scores one point');

// Journal is a flippable book with one artifact per page.
let pr5 = dbg.pauseRect;
tapRect(pr5);
frame();
const pm3 = dbg.pauseLayout.menu;
tapRect(pm3);
frame();
dbg.setStoryLevel(7);
drawn.length = 0;
tapMode('journal');
frame();
assert(dbg.panel === 'journal', 'journal button opens the journal');
assert(drawn.indexOf('NHẬT KÝ') !== -1, 'journal cover is drawn');
tapJournalNext();
frame();
assert(drawn.some(s => s.indexOf('Khăn quàng của O Algo') !== -1), 'journal page shows found artifacts');
tapRect(dbg.journalLayout.close);
frame();
assert(dbg.panel === null, 'journal close button works');
dbg.setStoryLevel(5);
drawn.length = 0;
tapMode('journal');
frame();
tapJournalNext();
frame();
assert(!drawn.some(s => s.indexOf('Khăn quàng của O Algo') !== -1),
  'journal hides artifacts not yet found');
tapRect(dbg.journalLayout.close);
frame();

// Level 27: rare steel rings kill in one touch; the phoenix survives one.
dbg.setSkin('default');
dbg.setStoryDiff('normal');
storyFresh(26);
assert(dbg.level.boss === 'rings' && dbg.level.hazards.length >= 8 &&
  dbg.level.hazards.filter(t => t === 'ring').length >= 3,
  'level 27 keeps steel rings rare');
dbg.hazards.length = 0;
drawn.length = 0;
frame();
assert(!drawn.some(s => s.indexOf('KHÓA') !== -1),
  'levels 27-28 hide the unrelated KHÓA counter');
dbg.hazards.length = 0;
dbg.setInvincible(0);
dbg.setStun(0);
dbg.hazards.push({ type: 'ring', x: dbg.bird.x, y: dbg.bird.y - 40, r: 40, rx: 18, spin: 0, t: 0 });
frame();
assert(dbg.state === 'dead' && dbg.deathReason === 'lethal', 'a steel ring rim kills in one touch');
recoverDead();
assert(dbg.state === 'ready', 'the death menu returns to the title');

// Threading dead-centre is safe and builds the ring combo.
storyFresh(26);
dbg.hazards.length = 0;
dbg.setInvincible(0);
dbg.setStun(0);
const rcBefore = dbg.ringCombo;
dbg.hazards.push({ type: 'ring', x: dbg.bird.x, y: dbg.bird.y, r: 42, rx: 18, spin: 0, threaded: false, t: 0 });
frame();
assert(dbg.state === 'play' && dbg.ringCombo >= rcBefore + 1,
  'threading the ring centre is safe and raises ring combo');

storyRestart(26);
dbg.grantPower('shield');
dbg.hazards.length = 0;
dbg.setInvincible(0);
dbg.setStun(0);
dbg.hazards.push({ type: 'ring', x: dbg.bird.x, y: dbg.bird.y - 40, r: 40, rx: 18, spin: 0, t: 0 });
frame();
assert(dbg.state === 'play' && dbg.shield === false,
  'the magnetic shield soaks one steel ring hit');
dbg.hazards.length = 0;
dbg.setSkin('phoenix');
dbg.setPerkFlags();
storyRestart(26);
dbg.hazards.length = 0;
dbg.setInvincible(0);
dbg.setStun(0);
dbg.hazards.push({ type: 'ring', x: dbg.bird.x, y: dbg.bird.y - 40, r: 40, rx: 18, spin: 0, t: 0 });
frame();
assert(dbg.state === 'play' && dbg.phoenixRevived, 'the phoenix skin survives one ring hit');
dbg.setInvincible(0);
dbg.setStun(0);
dbg.hazards.length = 0;
dbg.hazards.push({ type: 'ring', x: dbg.bird.x, y: dbg.bird.y - 40, r: 40, rx: 18, spin: 0, t: 0 });
frame();
assert(dbg.state === 'dead' && dbg.deathReason === 'lethal', 'a second ring hit kills the phoenix');
recoverDead();
dbg.setSkin('default');

// Level 24 "Three Knocks": 1.8s rhythm cycle, beat-3 rock drop, on-beat flap shield.
storyFresh(23);
assert(dbg.level.rhythm === true, 'level 24 loads the rhythm config');
assert(dbg.level.mechanic === 'rhythm', 'level 24 carries the rhythm mechanic key');
assert(dbg.introDone || dbg.state === 'play', 'level 24 starts');
for (let i = 0; i < 400 && !dbg.introDone && dbg.state === 'play'; i++) {
  if (dbg.bird.y > 300) tap();
  frame();
}
assert(dbg.introDone, 'level 24 intro finishes');
// The cycle advances and stage flips past the third knock at 0.72s.
let sawStage2 = false;
let flapBonus = false;
for (let i = 0; i < 300; i++) {
  if (dbg.bird.y > 300) tap();
  frame();
  if (dbg.knockStage === 2) sawStage2 = true;
  // Flap once right at the third-knock window to try for the shield bonus.
  if (!flapBonus && Math.abs(dbg.knockCycleT - 0.72) <= 0.1) {
    const before = dbg.knockShieldUntil;
    tap();
    flapBonus = dbg.knockShieldUntil > before;
  }
}
assert(sawStage2, 'the third knock (0.72s) fires each rhythm cycle');
assert(flapBonus, 'flapping on the beat grants the knock shield');
assert(dbg.knockCycleT >= 0 && dbg.knockCycleT < 1.8, 'the rhythm cycle stays inside 1.8s');
for (let i = 0; i < 200 && dbg.state === 'play'; i++) frame();
recoverDead();

dbg.setSkin('default');

// Level 28: bigger, rarer jaws kill in one bite; PHANH hovers the bird.
storyFresh(27);
assert(dbg.level.boss === 'jaw', 'level 28 loads the jaw boss');
assert(dbg.level.speed < 1.12 * 1.3, 'the jaw level slows the world below level 27');
assert(dbg.level.hazards.length >= 8 &&
  dbg.level.hazards.filter(t => t === 'jaw').length >= 3,
  'iron jaws are rare');
dbg.hazards.length = 0;
dbg.setInvincible(1e9);
for (let i = 0; i < 400 && !dbg.introDone && dbg.state === 'play'; i++) {
  dbg.hazards.length = 0;
  if (dbg.bird.y > 300) tap();
  frame();
}
assert(dbg.introDone, 'the jaw level intro finishes');
dbg.bird.y = 320;
dbg.bird.vy = 600;
const bRect = dbg.brakeRect;
listeners.touchstart({ preventDefault() {}, changedTouches: [{ clientX: (bRect.x + bRect.w / 2) * dbg.S, clientY: (bRect.y + bRect.h / 2) * dbg.S }] });
assert(dbg.brakeHeld, 'holding the PHANH button engages the brake');
const brakeY = dbg.bird.y;
dbg.hazards.push({ type: 'vortex', x: 300, y: 200, phase: 0, t: 0, spin: 0, r: 46, passed: false });
const hx0 = dbg.hazards[0].x;
for (let i = 0; i < 12; i++) frame();
// Phanh đĩa có quán tính: sau 0.2s đang giảm mạnh nhưng CHƯA dừng hẳn.
assert(dbg.brakeFactor > 0 && dbg.brakeFactor < 0.6,
  'braking decelerates with inertia (not an instant stop)');
const hx12 = dbg.hazards[0].x;
assert(hx12 < hx0 && hx0 - hx12 < 12 * 480 * 0.82 / 60,
  'braking slows the scrolling world hard');
for (let i = 0; i < 30; i++) frame();
assert(dbg.brakeFactor === 0, 'holding PHANH ~0.5s brings the world to a full stop');
const hxFull = dbg.hazards[0].x;
for (let i = 0; i < 10; i++) frame();
assert(Math.abs(dbg.hazards[0].x - hxFull) < 0.01,
  'the world stays frozen once fully braked');
dbg.hazards.length = 0;
listeners.touchend({ preventDefault() {} });
assert(!dbg.brakeHeld, 'releasing PHANH lets the bird fly on');
for (let i = 0; i < 34; i++) { if (dbg.bird.vy > 140) tap(); frame(); }
assert(dbg.brakeFactor > 0.99, 'releasing PHANH eases the world back up to speed');

// Multi-touch: only the finger that pressed PHANH releases it; Shift also brakes.
listeners.touchstart({ preventDefault() {}, changedTouches: [{ identifier: 1, clientX: (bRect.x + bRect.w / 2) * dbg.S, clientY: (bRect.y + bRect.h / 2) * dbg.S }] });
assert(dbg.brakeHeld && dbg.brakeTouchId === 1, 'finger 1 engages the brake and owns it');
listeners.touchend({ preventDefault() {}, changedTouches: [{ identifier: 2 }] });
assert(dbg.brakeHeld && dbg.brakeTouchId === 1, 'lifting another finger keeps the brake held');
listeners.touchend({ preventDefault() {}, changedTouches: [{ identifier: 1 }] });
assert(!dbg.brakeHeld && dbg.brakeTouchId === null, 'lifting finger 1 releases the brake');
listeners.keydown({ key: 'Shift', preventDefault() {} });
assert(dbg.brakeHeld, 'holding Shift engages the brake');
listeners.keyup({ key: 'Shift' });
assert(!dbg.brakeHeld, 'releasing Shift lets the bird fly on');

dbg.hazards.length = 0;
dbg.hazards.push({ type: 'jaw', x: dbg.bird.x + 58 * 0.55, y: dbg.bird.y - 38, r: 58, spin: 0, t: 0.96 });
frame();
assert(dbg.state === 'play', 'a closed iron jaw no longer kills 38px from its centre');
dbg.hazards.length = 0;
dbg.setInvincible(0);
dbg.setStun(0);
dbg.hazards.push({ type: 'jaw', x: dbg.bird.x, y: dbg.bird.y, r: 58, spin: 0, t: 1.0 });
frame();
assert(dbg.state === 'dead' && dbg.deathReason === 'lethal', 'a big iron jaw kills in one bite');
recoverDead();

// Goal reached: the PHANH button and its input shut off for the fly-off.
dbg.setStoryDiff('normal');
storyFresh(27);
dbg.setInvincible(1e9);
for (let i = 0; i < 400 && !dbg.introDone && dbg.state === 'play'; i++) {
  if (dbg.bird.y > 300) tap();
  frame();
}
assert(dbg.introDone, 'the jaw level intro finishes for the brake outro test');
const boRect = dbg.brakeRect;
dbg.setScore(dbg.level.goal);
frame();
assert(dbg.outro > 0, 'reaching the jaw level goal starts the outro');
listeners.touchstart({ preventDefault() {}, changedTouches: [{ clientX: (boRect.x + boRect.w / 2) * dbg.S, clientY: (boRect.y + boRect.h / 2) * dbg.S }] });
assert(!dbg.brakeHeld && dbg.brakeTouchId === null, 'the brake button ignores taps after the goal');
listeners.keydown({ key: 'Shift', preventDefault() {} });
assert(!dbg.brakeKeyHeld, 'the brake key ignores presses after the goal');
listeners.keyup({ key: 'Shift' });
listeners.touchend({ preventDefault() {} });
for (let i = 0; i < 10; i++) frame();
assert(dbg.brakeFactor === 1, 'the world never brakes during the outro');
for (let i = 0; i < 600 && dbg.panel === null; i++) frame();
if (dbg.panel === 'story') { tapRect(dbg.storyCardLayout.menu || dbg.storyCardLayout.close); frame(); }
assert(dbg.panel === null, 'the brake outro test closes the clear card');

// Level select: 30 levels overflow the panel, so the grid scrolls.
dbg.setStoryLevel(29);
tapMode('story');
frame();
assert(dbg.levelSelectLayout.maxScroll > 0, 'the level list scrolls when it overflows');
// v3.0: chapter headers are labeled text (never a bare number).
drawn.length = 0;
frame();
assert(drawn.indexOf('CHƯƠNG I — SỰ CỐ') !== -1, 'chapter headers show CHƯƠNG I — SỰ CỐ');
assert(dbg.levelSelectLayout.headers.every(h => isNaN(Number(h.label))),
  'no chapter header is a bare number');
// v3.0: the boss 30 intro card shows 20/16/15 HP and hides the skin button.
tapLevel(29);
frame();
assert(drawn.some(t => t.indexOf('20 HP') !== -1) &&
  drawn.some(t => t.indexOf('16 HP') !== -1) &&
  drawn.some(t => t.indexOf('15 HP') !== -1), 'the boss 30 card shows 20/16/15 HP');
assert(drawn.indexOf('SKIN') === -1, 'no skin button while the story card is open on ready');
tapRect(dbg.storyCardLayout.close);
frame();
const topCellY = dbg.levelSelectLayout.cells[29].y;
listeners.touchstart({ preventDefault() {}, changedTouches: [{ clientX: 180 * dbg.S, clientY: 300 * dbg.S }] });
listeners.touchmove({ preventDefault() {}, changedTouches: [{ clientX: 180 * dbg.S, clientY: 420 * dbg.S }] });
listeners.touchend({ preventDefault() {} });
frame();
assert(dbg.levelSelectLayout.cells[29].y > topCellY, 'dragging scrolls the level list');
tapRect(dbg.levelSelectLayout.close);
frame();
assert(dbg.panel === null, 'the level list closes after scrolling');

// Clearing the last level pays the one-time reward and shows the ending.
dbg.setStoryLevel(29);
dbg.setStoryDiff('normal');
tapMode('story');
frame();
tapLevel(29);
frame();
tapStoryStart();
frame();
assert(dbg.level.name === 'Chìa Khóa Đỏ' && dbg.level.boss === 'key' && dbg.level.redThing === 1,
  'the final level loads the Red Key boss');
assert(dbg.bossMaxHP === 8 && dbg.bossHP === 8, 'the boss starts with 8 HP on normal');
assert(dbg.staminaMax === 16, 'the final boss gives 16 stamina on normal');
assert(Math.abs(dbg.bossKeyWait - 20) < 0.5, 'the golden key drops after 20s on normal');
const normalSpecs = {
  ember: dbg.bossEmberSpec(), rain: dbg.bossRainSpec(), tentacle: dbg.bossTentacleSpec(),
  beam: dbg.bossBeamSpec(), pull: dbg.bossPullSpec(), wave: dbg.bossWaveSpec()
};
dbg.setStoryDiff('easy');
storyRestart(29);
assert(dbg.bossMaxHP === 5 && Math.abs(dbg.bossKeyWait - 16) < 0.5,
  'easy drops the key sooner and needs fewer hits');
assert(dbg.staminaMax === 20, 'the final boss gives 20 stamina on easy');
const easySpecs = {
  ember: dbg.bossEmberSpec(), rain: dbg.bossRainSpec(), tentacle: dbg.bossTentacleSpec(),
  beam: dbg.bossBeamSpec(), pull: dbg.bossPullSpec(), wave: dbg.bossWaveSpec()
};
assert(easySpecs.rain.waves < normalSpecs.rain.waves &&
  easySpecs.tentacle.count < normalSpecs.tentacle.count &&
  easySpecs.beam.shots < normalSpecs.beam.shots &&
  easySpecs.wave.rings < normalSpecs.wave.rings &&
  easySpecs.ember.dur < normalSpecs.ember.dur &&
  easySpecs.pull.dur < normalSpecs.pull.dur,
  'every boss skill is lighter on easy');
dbg.setStoryDiff('hard');
storyRestart(29);
assert(dbg.bossMaxHP === 10 && Math.abs(dbg.bossKeyWait - 22) < 0.5,
  'hard has the most HP and the longest key wait');
assert(dbg.staminaMax === 15, 'the final boss gives 15 stamina on hard');
const hardSpecs = {
  ember: dbg.bossEmberSpec(), rain: dbg.bossRainSpec(), tentacle: dbg.bossTentacleSpec(),
  beam: dbg.bossBeamSpec(), pull: dbg.bossPullSpec(), wave: dbg.bossWaveSpec()
};
assert(hardSpecs.rain.waves > normalSpecs.rain.waves &&
  hardSpecs.tentacle.count > normalSpecs.tentacle.count &&
  hardSpecs.beam.shots > normalSpecs.beam.shots &&
  hardSpecs.wave.rings > normalSpecs.wave.rings &&
  hardSpecs.ember.dur > normalSpecs.ember.dur &&
  hardSpecs.ember.gap < normalSpecs.ember.gap &&
  hardSpecs.pull.dur > normalSpecs.pull.dur &&
  hardSpecs.tentacle.gap < normalSpecs.tentacle.gap &&
  hardSpecs.rain.waveGap < normalSpecs.rain.waveGap &&
  hardSpecs.tentacle.vx < normalSpecs.tentacle.vx &&
  hardSpecs.wave.speed > normalSpecs.wave.speed,
  'every boss skill scales up with difficulty');
assert(dbg.staminaMax === 15, 'the final boss gives 15 stamina on hard');
// v3.0: ember waves keep one fixed speed per volley (speedMin === speedMax).
assert(dbg.bossEmberSpec().speedMin === dbg.bossEmberSpec().speedMax,
  'boss ember wave speed is fixed (speedMin === speedMax)');
dbg.setStoryDiff('normal');
storyRestart(29);
// The boss level never ends by score alone.
dbg.setScore(50);
frame();
assert(dbg.outro === 0, 'the final level never ends by score');
const endHazards = dbg.level.hazards;
for (let i = 0; i < 80; i++) dbg.spawnHazard(500, 300);
assert(dbg.hazards.every(h => endHazards.includes(h.type)),
  'the final level rolls only its configured hazards');
dbg.setInvincible(1e9);
for (let i = 0; i < 400 && !dbg.introDone && dbg.state === 'play'; i++) {
  if (dbg.bird.y > 300) tap();
  frame();
}
assert(dbg.introDone, 'the boss level intro finishes');
assert(dbg.hazards.length === 0, 'the final level spawns no background hazards');
assert(dbg.level.hazards.length === 0 && dbg.level.speed < 1.2,
  'the final level is slow and carries no hazards');
drawn.length = 0;
frame();
assert(drawn.indexOf('CHÌA KHÓA ĐỎ') !== -1, 'the boss health bar is drawn');
assert(!drawn.some(s => s.indexOf('HIỂM HỌA') !== -1),
  'the hazard counter is hidden on the boss level');
// The boss opens with a telegraphed skill of its own, cycling all six.
const skillKinds = new Set();
for (let i = 0; i < 6500 && skillKinds.size < 6; i++) {
  dbg.bird.y = 200;
  dbg.setInvincible(1e9);
  frame();
  if (dbg.bossSkill) skillKinds.add(dbg.bossSkill.kind);
}
assert(skillKinds.size === 6, 'the boss cycles all six skills (got ' +
  Array.from(skillKinds).join(',') + ')');
// Skill fairness: slanted rain lanes cross the bird column while keeping a
// safe gap, the beam fires from both eyes across the screen, and the
// shockwave gap crosses the bird's column at a reachable height.
dbg.setBossSkillAt(1e9);
dbg.bird.x = dbg.W * 0.42;
dbg.bird.y = 240;
dbg.setBossSkillCycle(1);
dbg.beginBossSkill();
const rainDrops = dbg.bossSkill.drops;
const rainSafeY = dbg.bossSkill.safeYs[0];
const rainGapHalf = dbg.bossSkill.spec.gapHalf;
assert(dbg.bossSkill.kind === 'rain' && rainDrops.length >= 4 &&
  rainDrops.every(d => d.vx < 0 && d.vy > 0 && d.yc >= 5 && d.yc <= dbg.FLOOR &&
    Math.abs(d.yc - rainSafeY) >= rainGapHalf),
  'fire rain falls in slanted lanes while leaving a safe gap');
assert(dbg.bossSkill.waveDrops.length === dbg.bossSkill.spec.waves &&
  dbg.bossSkill.waveDrops.every((ds, wi) => ds.length >= 4 &&
    ds.every(d => Math.abs(d.yc - dbg.bossSkill.safeYs[wi]) >= rainGapHalf)),
  'every rain wave keeps its own safe gap');
assert(dbg.bossSkill.safeYs.every((y, yi) => yi === 0 ||
    Math.abs(y - dbg.bossSkill.safeYs[yi - 1]) <= dbg.bossSkill.spec.shift + 1e-9),
  'successive rain gaps stay within reachable flapping distance');
dbg.setBossSkill(null);
dbg.setBossSkillCycle(3);
dbg.beginBossSkill();
const lockedAimY = dbg.bossSkill.aim.y;
assert(dbg.bossSkill.kind === 'beam' && lockedAimY === dbg.bird.y,
  'the eye beam locks its aim when the telegraph starts');
dbg.bird.y = 120;
assert(dbg.bossSkill.aim.y === lockedAimY, 'moving after the telegraph dodges the beam');
const fireEyes = dbg.redThingEyes();
dbg.fireBossSkill();
const beams = dbg.bossFx.filter(f => f.kind === 'beam');
assert(beams.length === 2 && beams.every(b => b.x2 <= 0),
  'the eye beam fires from both eyes across the screen');
assert(beams.every((b, i) => Math.abs(b.x1 - fireEyes[i].x) < 1 &&
    Math.abs(b.y1 - fireEyes[i].y) < 1),
  'the eye beam starts at the boss eyes');
dbg.bossFx.length = 0;
dbg.setBossSkillCycle(5);
const wavePos = dbg.redThingPos();
dbg.beginBossSkill();
assert(dbg.bossSkill.kind === 'wave' && dbg.bossSkill.aimY >= 110 &&
  Math.abs(dbg.bossSkill.gap - Math.atan2(dbg.bossSkill.aimY - wavePos.y, dbg.bird.x - wavePos.x)) < 1e-6,
  'the shockwave gap crosses the bird column at a reachable height');
dbg.setBossSkillAt(0);
// Arms of the same volley still arrive one at a time, never as a wall.
dbg.setBossSkillCycle(2);
dbg.beginBossSkill();
dbg.fireBossSkill();
const arms = dbg.bossFx.filter(f => f.kind === 'tentacle');
assert(arms.length === 5 && arms[0].delay === 0 &&
  arms.every((a, i) => a.vx < -200 && a.y >= 90 && a.y <= dbg.FLOOR - 75 &&
    (i === 0 || (a.delay > 0.2 && a.delay > arms[i - 1].delay)) &&
    (i === 0 || Math.abs(a.y - arms[i - 1].y) >= 62)),
  'tentacles lash from random heights one after another ' + JSON.stringify({n: arms.length, a: arms.map(x => ({y: Math.round(x.y), d: +x.delay.toFixed(2), vx: x.vx}))}));
assert(dbg.bossSkill.dur > 3, 'the tentacle volley runs long enough for every arm');
// Ember barrage: several shots in a row, each shot a spread of embers.
dbg.bossFx.length = 0;
dbg.setBossSkillCycle(0);
dbg.beginBossSkill();
const emberSpec = dbg.bossSkill.spec;
assert(dbg.bossSkill.kind === 'ember' && emberSpec.dur > 2 && emberSpec.gap < 0.5 &&
  emberSpec.dur / emberSpec.gap >= 5,
  'the ember barrage keeps firing for many shots');
dbg.fireBossSkill();
dbg.setBossSkillAt(1e9);
const firstEmbers = dbg.bossFx.filter(f => f.kind === 'ember').length;
const shotAt = dbg.bossSkill.nextShotAt;
for (let i = 0; i < 90 && dbg.bossFx.filter(f => f.kind === 'ember').length <= firstEmbers; i++) {
  dbg.setBossSkillAt(1e9);
  dbg.bird.y = 200;
  dbg.bird.vy = 0;
  frame();
}
const allEmbers = dbg.bossFx.filter(f => f.kind === 'ember').length;
assert(firstEmbers >= 1 && allEmbers > firstEmbers,
  'the ember barrage fires a second volley (first=' + firstEmbers + ', now=' + allEmbers + ')');
// Shuffle bag: every batch of six picks contains all six skills, and no
// skill ever repeats right after itself, even across bag boundaries.
dbg.resetBossBag();
dbg.setBossSkillCycle(-1);
const bagPicks = [];
for (let i = 0; i < 18; i++) {
  dbg.beginBossSkill();
  bagPicks.push(dbg.bossSkill.kind);
}
let bagOk = true;
for (let i = 0; i < bagPicks.length; i++) {
  if (i > 0 && bagPicks[i] === bagPicks[i - 1]) bagOk = false;
  if (i % 6 === 5) {
    const chunk = new Set(bagPicks.slice(i - 5, i + 1));
    if (chunk.size !== 6) bagOk = false;
  }
}
assert(bagOk, 'boss skills come from a shuffle bag (' + bagPicks.join(',') + ')');
dbg.bossFx.length = 0;
// Tentacle hitbox matches the drawn arm, not an invisible tail.
dbg.setBossSkill(null);
dbg.setInvincible(0);
dbg.setStun(0);
dbg.setGhost(0);
dbg.setShield(false);
dbg.bird.y = 300;
dbg.bird.vy = 0;
let guardStam = dbg.stamina;
dbg.bossFx.push({ kind: 'tentacle', x: dbg.bird.x + 130, y: dbg.bird.y, vx: 0, t: 0.2, delay: 0 });
frame();
assert(dbg.stamina === guardStam && dbg.stunned === 0,
  'a tentacle misses the bird just ahead of its claw');
dbg.bird.y = 300;
dbg.bird.vy = 0;
dbg.bossFx.length = 0;
dbg.bossFx.push({ kind: 'tentacle', x: dbg.bird.x + 49, y: dbg.bird.y, vx: 0, t: 0.2, delay: 0 });
frame();
assert(dbg.stamina === guardStam - 1, 'the drawn tentacle arm still hits the bird');
guardStam = dbg.stamina;
// Ghost power lets the bird pass through boss attacks untouched.
dbg.setInvincible(0);
dbg.setStun(0);
dbg.bossFx.length = 0;
dbg.bird.y = 300;
dbg.bird.vy = 0;
dbg.grantPower('ghost');
dbg.setBossSkillCycle(3);
dbg.beginBossSkill();
dbg.fireBossSkill();
for (let i = 0; i < 3; i++) { dbg.bird.vy = 0; frame(); }
assert(dbg.stamina === guardStam && dbg.stunned === 0,
  'the ghost power ignores boss skill damage');
dbg.setGhost(0);
dbg.setBossSkill(null);
dbg.bossFx.length = 0;
// Pull drags a bird below the mouth upward, even against gravity.
dbg.setInvincible(1e9);
dbg.setStun(0);
dbg.bird.y = 580;
dbg.bird.vy = 0;
dbg.setBossSkillCycle(4);
dbg.beginBossSkill();
dbg.fireBossSkill();
for (let i = 0; i < 30; i++) frame();
assert(dbg.state === 'play' && dbg.bird.y < 580,
  'the boss pull drags the bird upward toward its mouth (y=' + dbg.bird.y.toFixed(1) + ')');
dbg.setPullUntil(0);
dbg.setBossSkill(null);
dbg.setStun(0);
dbg.bird.y = 240;
dbg.bird.vy = 0;
// The final boss only drops powers that work during the fight.
const allowedBossPowers = ['shield', 'magnet', 'x2', 'mini', 'ghost'];
let bossPowerDrops = 0;
for (let i = 0; i < 200; i++) {
  dbg.powerups.length = 0;
  dbg.spawnPowerup(500, 300);
  if (dbg.powerups.length) {
    bossPowerDrops++;
    assert(allowedBossPowers.includes(dbg.powerups[0].kind),
      'boss 30 only drops useful powerups (got ' + dbg.powerups[0].kind + ')');
  }
}
assert(bossPowerDrops > 0, 'powerups still drop on the final boss');
dbg.powerups.length = 0;
dbg.queueHealBoosts();
assert(dbg.healQueue === 3, 'a boss HP loss queues three heal boosts');
dbg.drainHealQueue(0);
assert(dbg.powerups.length === 1 && dbg.powerups[0].kind === 'heal' &&
  dbg.powerups[0].x === dbg.W + 34, 'the first heal boost drops right away off the right edge');
const healYs = [dbg.powerups[0].y];
dbg.drainHealQueue(0.7);
dbg.drainHealQueue(0.7);
healYs.push(dbg.powerups[1].y, dbg.powerups[2].y);
assert(dbg.powerups.length === 3 && dbg.powerups.every(p => p.kind === 'heal') &&
  healYs[0] < healYs[1] && healYs[1] < healYs[2],
  'three heal boosts drop staggered at three different heights');
dbg.drainHealQueue(5);
assert(dbg.healQueue === 0 && dbg.powerups.length === 3, 'the heal queue stops after three boosts');
dbg.clearHealQueue();
dbg.setStamina(dbg.staminaMax - 2);
dbg.grantPower('heal');
assert(dbg.stamina === dbg.staminaMax - 1, 'a heal boost restores one stamina');
dbg.grantPower('heal');
dbg.grantPower('heal');
assert(dbg.stamina === dbg.staminaMax, 'heal boosts cap at max stamina');
dbg.powerups.length = 0;
dbg.bossFx.length = 0;
dbg.setInvincible(1e9);
dbg.setBossSkillAt(0);
// Key drop, pickup, keyholes, strike.
dbg.bird.x = 80;
dbg.bird.y = 200;
dbg.setBossKeyWait(0.01);
for (let i = 0; i < 12; i++) frame();
assert(dbg.bossKey && dbg.bossKey.state !== 'held', 'the boss drops the golden key');
assert(dbg.bossKey.x > dbg.W * 0.75, 'the golden key drifts in from the right');
dbg.bird.x = dbg.bossKey.x;
dbg.bird.y = dbg.bossKey.y;
frame();
assert(dbg.bossKey && dbg.bossKey.state === 'held', 'picking up the key');
assert(dbg.bossKeyholesLeft === 3, 'three keyholes are queued');
for (let i = 0; i < 500 && dbg.bossKeyholes.length < 3; i++) {
  dbg.bird.x = 120;
  dbg.bird.y = 70;
  dbg.setInvincible(1e9);
  frame();
}
assert(dbg.bossKeyholes.length === 3, 'keyholes drift in one at a time');
assert(dbg.bossKeyholes.every(h => h.vx < 0), 'keyholes drift from right to left');
dbg.bird.x = dbg.bossKeyholes[0].x;
dbg.bird.y = dbg.bossKeyholes[0].y;
for (let i = 0; i < 4 && !(dbg.bossStrike); i++) frame();
assert(dbg.bossStrike && !dbg.bossKey && !dbg.bossKeyholes.length,
  'reaching a keyhole starts the boss strike');
for (let i = 0; i < 60; i++) frame();
assert(dbg.bossHP === 7, 'the strike costs the boss 1 HP');
for (let i = 0; i < 80 && dbg.bossStrike; i++) frame();
assert(!dbg.bossStrike, 'the strike ends and the bird respawns');
dbg.setInvincible(1e9);
// Drifting keyholes that leave the screen make the held key vanish.
dbg.setBossKeyWait(0.01);
dbg.bird.x = 80;
dbg.bird.y = 200;
for (let i = 0; i < 8 && !(dbg.bossKey && dbg.bossKey.state !== 'held'); i++) frame();
dbg.bird.x = dbg.bossKey.x;
dbg.bird.y = dbg.bossKey.y;
frame();
assert(dbg.bossKey && dbg.bossKey.state === 'held', 'the second key is picked up');
for (let i = 0; i < 1400 && dbg.bossKey; i++) {
  dbg.bird.x = 120;
  dbg.bird.y = 70;
  dbg.setInvincible(1e9);
  frame();
}
assert(!dbg.bossKey && !dbg.bossKeyholes.length,
  'keyholes drifting off screen make the held key vanish');
assert(Math.abs(dbg.bossKeyWait - 12) < 0.5,
  'missing the keyholes retries sooner than a full key cycle');
dbg.setInvincible(1e9);
// Fly the loop until the boss is out of HP, then the shatter leads to the outro.
let guard = 0;
while (dbg.bossHP > 0 && guard < 60) {
  guard++;
  if (dbg.bossStrike) {
    for (let i = 0; i < 80 && dbg.bossStrike; i++) frame();
    dbg.setInvincible(1e9);
    continue;
  }
  if (!dbg.bossKey) {
    dbg.setBossKeyWait(0.01);
    for (let i = 0; i < 8 && !dbg.bossKey && !dbg.bossStrike; i++) {
      if (dbg.bird.y > 300) tap();
      frame();
    }
    dbg.setInvincible(1e9);
    if (!dbg.bossKey) continue;
  }
  dbg.bird.x = dbg.bossKey.x;
  dbg.bird.y = dbg.bossKey.y;
  frame();
  if (!(dbg.bossKey && dbg.bossKey.state === 'held')) {
    dbg.setInvincible(1e9);
    continue;
  }
  for (let i = 0; i < 140 && !dbg.bossKeyholes.length && dbg.bossKey; i++) {
    dbg.bird.x = 120;
    dbg.bird.y = 70;
    dbg.setInvincible(1e9);
    frame();
  }
  if (!dbg.bossKeyholes.length) continue;
  dbg.bird.x = dbg.bossKeyholes[0].x;
  dbg.bird.y = dbg.bossKeyholes[0].y;
  frame();
  for (let i = 0; i < 80 && dbg.bossStrike; i++) frame();
  dbg.setInvincible(1e9);
}
assert(dbg.bossHP === 0, 'the boss loses all its HP');
// The shatter and outro skip the coin logic, so nothing else is collected.
const coinsBeforeEnd = dbg.coins;
for (let i = 0; i < 260 && dbg.outro === 0; i++) frame();
assert(dbg.outro > 0, 'the shatter leads into the outro');
assert(dbg.bossDefeated, 'the boss stays gone after the shatter');
for (let i = 0; i < 330; i++) frame();
assert(dbg.storyCard.kind === 'clear', 'final clear card appears');
assert(dbg.storyStars[29] === 2, 'final level records its star');
assert(dbg.storyEnded, 'finishing the story marks it complete');
assert(dbg.coins === coinsBeforeEnd + 500 + 20, 'finishing the story pays 500 coins plus the clear bonus');
tapStoryNext();
frame();
assert(dbg.storyCard.kind === 'end', 'ending card appears');
tapRect(dbg.storyCardLayout.menu);
frame();
assert(dbg.state === 'ready' && dbg.panel === null, 'ending returns to the menu');

// Storm gate: plasma and slanted bolts stay inside storm-related levels.
dbg.setStoryLevel(7); // Khoang Máy: cabin level, satellite only
tapMode('story');
frame();
tapLevel(7);
frame();
tapStoryStart();
frame();
assert(dbg.level.name === 'Khoang Máy', 'non-storm level loads');
dbg.setInvincible(1e9);
dbg.setStun(0);
dbg.hazards.length = 0;
dbg.setDiagAt(0);
for (let i = 0; i < 3; i++) frame();
assert(!dbg.hazards.some(h => h.type === 'diagbolt'),
  'non-storm levels never free-spawn slanted bolts');
for (let i = 0; i < 400; i++) dbg.spawnHazard(500, 300);
assert(!dbg.hazards.some(h => h.type === 'plasma'), 'non-storm levels never spawn plasma');
tapRect(dbg.pauseRect);
frame();
tapRect(dbg.pauseLayout.menu);
frame();
dbg.setStoryLevel(14); // Dấu Vết Đỏ: storm-pool level, no keys
tapMode('story');
frame();
tapLevel(14);
frame();
tapStoryStart();
frame();
assert(dbg.level.name === 'Dấu Vết Đỏ', 'storm level loads');
dbg.setInvincible(1e9);
for (let i = 0; i < 400 && !dbg.introDone && dbg.state === 'play'; i++) {
  if (dbg.bird.y > 260) tap();
  frame();
}
dbg.setStun(0);
dbg.hazards.length = 0;
dbg.setDiagAt(0);
frame();
assert(dbg.hazards.some(h => h.type === 'diagbolt'), 'storm levels free-spawn slanted bolts');
dbg.hazards.length = 0;
for (let i = 0; i < 400; i++) dbg.spawnHazard(500, 300);
assert(dbg.hazards.some(h => h.type === 'plasma'), 'storm levels roll plasma');

// Daily challenge: three plays, one daily reward, streak, seeded run.
dbg.resetProgress();
dbg.startDaily();
assert(dbg.mode === 'daily' && dbg.daily.plays === 1, 'daily starts and spends a play');
assert(dbg.coins === 30, 'the first daily run pays 30 coins');
assert(dbg.daily.streak === 1, 'the first daily run starts the streak');
const dailySeed = dbg.dailySeed;
dbg.startDaily();
assert(dbg.daily.plays === 2 && dbg.coins === 30, 'the second daily run pays no reward');
assert(dbg.dailySeed === dailySeed, 'the daily seed is stable across runs');
dbg.startDaily();
assert(dbg.daily.plays === 3, 'the third daily run is allowed');
dbg.startDaily();
assert(dbg.daily.plays === 3 && dbg.panel === 'daily', 'the fourth daily run is blocked');
tapRect(dbg.dailyPanelLayout.close);
frame();
assert(dbg.panel === null, 'the daily panel closes');

// The record rolls over at midnight; yesterday's streak carries on.
dbg.daily.date = '2000-01-01';
dbg.daily.best = 99;
dbg.daily.plays = 3;
dbg.daily.streak = 1;
dbg.daily.last = dbg.yesterdayKey();
dbg.syncDaily();
assert(dbg.daily.date === dbg.todayKey() && dbg.daily.best === 0 && dbg.daily.plays === 0,
  'a new day clears plays and the daily best');
dbg.startDaily();
assert(dbg.daily.streak === 2 && dbg.daily.plays === 1, 'playing yesterday extends the streak');
dbg.setScore(9);
dbg.die('caught');
assert(dbg.daily.best === 9, 'a daily run records its best score');
assert(JSON.parse(store['flappy.daily.v1']).best === 9, 'the daily best is saved');

// Old Part 1 saves reopen Part 2 without losing the unlocked checkpoint.
dbg.resetProgress();
dbg.setStoryEnd(true);
dbg.setStoryLevel(19);
dbg.migrateStoryEnd();
assert(!dbg.storyEnded, 'a Part 1 completion reopens the extended story');
assert(dbg.storyLevelIdx === 20, 'the migration unlocks the first Part 2 level');

// --- MP3 keys voice, lethal hazards, stun gift and narrow-screen HUD ---
// (a) Endless intro rush cues keys_alert.mp3 through Web Audio (no HTMLAudioElement).
dbg.setMode('endless');
dbg.setStoryDiff('normal');
dbg.startGame();
frame();
dbg.setInvincible(1e9);
audioCalls.length = 0;
const beforeRush = dbg.keysAlertCount;
for (let i = 0; i < 400 && !dbg.introDone && dbg.state === 'play'; i++) {
  if (dbg.bird.y > 300) tap();
  frame();
}
assert(dbg.introDone && dbg.keysEntered === true, 'endless intro finishes and the keys arrive');
assert(dbg.lastKeysAlertTag === 'rush' && dbg.keysAlertCount === beforeRush + 1, 'keys arrival uses the rush tag');
assert(audioCalls.length === 0, 'keys voice never constructs an HTMLAudioElement');

// (b) Levels without keys never play the keys MP3.
dbg.setMode('story');
dbg.setStoryDiff('normal');
dbg.setStoryLevel(0);
dbg.startGame();
frame();
dbg.setInvincible(1e9);
audioCalls.length = 0;
const beforeNoKeys = dbg.keysAlertCount;
for (let i = 0; i < 400 && !dbg.introDone && dbg.state === 'play'; i++) {
  if (dbg.bird.y > 300) tap();
  frame();
}
assert(dbg.introDone, 'story level 1 intro finishes');
assert(dbg.keysAlertCount === beforeNoKeys, 'levels without keys play no keys_alert.mp3');

// (c) Being caught cues the caught voice once (Web Audio path in audit_suite).
dbg.setMode('endless');
dbg.startGame();
frame();
dbg.setInvincible(0);
dbg.setStun(0);
audioCalls.length = 0;
const beforeCaught = dbg.keysAlertCount;
dbg.die('caught');
assert(dbg.keysAlertCount === beforeCaught + 1 && dbg.lastKeysAlertTag === 'caught', 'caught plays one keys_alert.mp3 cue');
assert(audioCalls.length === 0, 'caught voice never constructs an HTMLAudioElement');

// (d) Volume 0 suppresses playback.
dbg.startGame();
frame();
dbg.setInvincible(0);
dbg.setStun(0);
dbg.setVolume(0);
audioCalls.length = 0;
dbg.die('caught');
assert(dbg.keysVoiceSrc === null && audioCalls.length === 0, 'volume 0 suppresses keys_alert.mp3');
dbg.setVolume(0.7);

// Retry / startGame clears any pending or playing cue.
dbg.startGame();
dbg.die('caught');
dbg.startGame();
assert(dbg.keysVoiceSrc === null, 'starting a retry stops the previous cue');

// (e) Steel ring rim kills with lethal and never plays the caught tag.
dbg.setSkin('default');
dbg.setMode('story');
dbg.setStoryDiff('normal');
dbg.setStoryLevel(26);
dbg.startGame();
frame();
dbg.setInvincible(0);
dbg.setStun(0);
dbg.setShield(false);
dbg.hazards.length = 0;
audioCalls.length = 0;
const beforeRing = dbg.keysAlertCount;
dbg.hazards.push({ type: 'ring', x: dbg.bird.x, y: dbg.bird.y - 40, r: 40, rx: 18, spin: 0, t: 0 });
frame();
assert(dbg.state === 'dead' && dbg.deathReason === 'lethal', 'a steel ring rim kills with the lethal reason');
assert(dbg.keysAlertCount === beforeRing && audioCalls.length === 0, 'a steel ring never plays the caught voice');

// (f) Boss 30 intro + shatter use the 0.62 deep-voice variant.
dbg.setMode('story');
dbg.setStoryDiff('normal');
dbg.setStoryLevel(29);
audioCalls.length = 0;
dbg.startGame();
frame();
assert(dbg.lastKeysAlertTag === 'boss_intro' && dbg.lastKeysPlaybackRate === 0.62, 'the final boss intro uses the 0.62 boss voice');
assert(audioCalls.length === 0, 'boss intro never constructs an HTMLAudioElement');
const beforeRoar = dbg.bossRoarCount;
dbg.bossShatter();
assert(dbg.lastKeysAlertTag === 'boss_shatter' && dbg.bossRoarCount === beforeRoar + 1, 'boss shatter roars once');
assert(dbg.lastKeysPlaybackRate === 0.62 && audioCalls.length === 0, 'boss shatter uses the slowed boss voice');

// Galileo lens makes the stun gift last 25% longer (12.5s).
dbg.setMode('endless');
dbg.startGame();
frame();
dbg.setSkin('galileo');
dbg.grantPower('stun');
assert(Math.abs(dbg.monsters[0].stunUntil - dbg.stunPowerUntil) < 1e-6, 'galileo stun sets monster stunUntil to the boosted end');
assert(dbg.stunPowerUntil - dbg.time > 12, 'galileo stun lasts longer than the 10s base');
dbg.setSkin('default');

// Narrow screen (320px) renders the endless dead panel with a medal.
win.innerWidth = 320;
listeners.resize();
frame();
dbg.startGame();
frame();
dbg.setInvincible(0);
dbg.setStun(0);
dbg.die('caught');
for (let i = 0; i < 130; i++) frame();
drawn.length = 0;
frame();
assert(dbg.W > 200 && drawn.some(s => s.indexOf('ĐIỂM') !== -1), 'endless dead panel draws on a 320px screen');
win.innerWidth = 360;
listeners.resize();
frame();
dbg.stopKeysAlert();

console.log('PASS: start, score ' + dbg.best + ', death, retry, pause, volume, hazards, coins, skins, settings, menu, story, journal, daily, auto-pause');
