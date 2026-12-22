/*
 * Language toggle test: drives every translated screen in EN and checks that
 * no Vietnamese copy leaks through, plus dictionary coverage and persistence.
 *
 * Run from flappy/: node tests/i18n.js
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
  ' get state(){return state;},' +
  ' get panel(){return panel;},' +
  ' get S(){return S;},' +
  ' get W(){return W;},' +
  ' get lang(){return LANG;},' +
  ' get strings(){return STRINGS.en;},' +
  ' get langOptions(){return LANG_OPTIONS.slice();},' +
  ' get modeRects(){return modeRects();},' +
  ' get daily(){return daily;},' +
  ' get dailyPanelLayout(){return dailyPanelLayout();},' +
  ' get settingsRect(){return settingsRect();},' +
  ' get pauseRect(){return pauseRect();},' +
  ' get skinRect(){return skinRect();},' +
  ' get settingsLayout(){return settingsPanelLayout();},' +
  ' get pauseLayout(){return pausePanelLayout();},' +
  ' get languageLayout(){return languagePanelLayout();},' +
  ' get languageRows(){return languageRows();},' +
  ' get levelSelectLayout(){return levelSelectLayout();},' +
  ' get storyCardLayout(){return storyCardLayout();},' +
  ' get journalLayout(){return journalLayout();},' +
  ' get deadMenuRect(){return deadMenuRect();},' +
  ' get skinPanelLayout(){return skinPanelLayout();},' +
  ' get mixerPanelLayout(){return mixerPanelLayout();},' +
  ' get skinPanelEntries(){return skinPanelLayout().entries;},' +
  ' get storyCard(){return storyCard;},' +
  ' get storyStars(){return storyStars;},' +
  ' get bird(){return bird;},' +
  ' setLang: setLang,' +
  ' setMode: function(v){mode = v;},' +
  ' setStoryLevel: function(v){storyLevelIdx = v; storyPlayIdx = v;},' +
  ' setStoryPlay: function(v){storyPlayIdx = v;},' +
  ' setStoryDiff: function(v){storyDiff = v;},' +
  ' setCoins: function(v){coins = v;},' +
  ' openStoryClear: openStoryClear,' +
  ' grantPower: grantPower,' +
  ' setInvincible: function(v){invincibleUntil = v;}' +
  '};\n' + jsPost;

const listeners = {};
const drawn = [];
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
const rawFillText = ctx.fillText;
ctx.fillText = function (text) {
  drawn.push(String(text));
  return rawFillText.apply(this, arguments);
};

const canvas = {
  width: 0,
  height: 0,
  style: {},
  getContext: () => ctx,
  addEventListener: (name, fn) => { listeners[name] = fn; }
};

const raf = [];
const store = {};
const win = {
  innerWidth: 360,
  innerHeight: 780,
  devicePixelRatio: 2.5,
  addEventListener: (name, fn) => { listeners[name] = fn; },
  requestAnimationFrame: (cb) => { raf.push(cb); },
  setTimeout,
  AudioContext: undefined,
  webkitAudioContext: undefined
};

const sandbox = {
  window: win,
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
  listeners.touchend({ preventDefault() {}, changedTouches: [touch] });
}
function tapRect(r) { tap((r.x + r.w / 2) * dbg.S, (r.y + r.h / 2) * dbg.S); }
function tapMode(name) { tapRect(dbg.modeRects[name]); }
function tapLevel(idx) { tapRect(dbg.levelSelectLayout.cells[idx]); }
function tapDiff(key) {
  tapRect(dbg.storyCardLayout.diffRects.find(d => d.key === key));
}
function tapLangRow(code) {
  const row = dbg.languageRows.find(r => r.code === code);
  if (!row) throw new Error('language row not visible: ' + code);
  tapRect(row);
}
function assert(ok, message) {
  if (!ok) {
    console.error('FAIL: ' + message);
    process.exit(1);
  }
}
function contains(s) { return drawn.indexOf(s) !== -1; }
function anyContains(part) { return drawn.some(s => s.indexOf(part) !== -1); }
const VN = /[ăâđêôơư]/i;
function assertNoVietnamese(label) {
  const bad = drawn.filter(s => VN.test(s) || /[àáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i.test(s));
  assert(!bad.length, label + ' has untranslated text: ' + JSON.stringify(bad.slice(0, 4)));
}

// --- dictionary covers every Vietnamese display literal in the script ---
const dict = dbg.strings;
const start = js.indexOf('var STRINGS = {');
const end = js.indexOf('function tr(str)', start);
const body = js.slice(0, start) + js.slice(end);
const litRe = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/g;
const allowed = new Set(['Tiếng Việt', '×2']);
let m;
const missing = [];
while ((m = litRe.exec(body))) {
  const s = m[1] !== undefined ? m[1] : m[2];
  if (!s || allowed.has(s) || !/[\u00C0-\u1EF9]/.test(s)) continue;
  if (!Object.prototype.hasOwnProperty.call(dict, s)) missing.push(s);
}
assert(!missing.length, 'dictionary misses: ' + JSON.stringify(missing));

// --- ready screen (VI default, then EN) ---
for (let i = 0; i < 180; i++) frame();
assert(dbg.lang === 'vi', 'language defaults to Vietnamese');
assert(contains('VÀNH ĐAI VÔ TẬN'), 'VI menu is drawn');
dbg.setLang('en');
assert(dbg.lang === 'en' && store['flappy.lang.v1'] === 'en', 'language is saved');
drawn.length = 0;
frame();
assert(contains('ENDLESS BELT') && contains('STORY') && contains('ODYSSEY JOURNAL'),
  'EN main menu is drawn');
assert(!contains('VÀNH ĐAI VÔ TẬN'), 'VI menu label is replaced');
assertNoVietnamese('main menu');

// --- settings + language picker ---
tapRect(dbg.settingsRect);
frame();
assert(dbg.panel === 'settings', 'settings opens');
for (const s of ['SETTINGS', 'LANGUAGE', 'SOUND MIXER', 'EXIT GAME', 'RESET PROGRESS']) {
  assert(contains(s), 'settings shows ' + s);
}
assertNoVietnamese('settings');
tapRect(dbg.settingsLayout.lang);
frame();
assert(dbg.panel === 'language', 'language button opens the picker');
assert(dbg.langOptions.length === 2, 'both languages are listed');
assert(dbg.languageRows.map(r => r.name).join(',') === 'Tiếng Việt,English',
  'language rows show native names');
assert(contains('Tiếng Việt') && contains('English'), 'language names are drawn');
tapLangRow('vi');
frame();
assert(dbg.lang === 'vi' && dbg.panel === 'settings', 'picking VI returns to settings');
assert(store['flappy.lang.v1'] === 'vi', 'VI choice is saved');
drawn.length = 0;
frame();
assert(contains('CÀI ĐẶT'), 'settings switch back to VI');
tapRect(dbg.settingsLayout.lang);
frame();
tapLangRow('en');
frame();
assert(dbg.lang === 'en', 'picking EN switches back');
tapRect(dbg.settingsLayout.close);
frame();
assert(dbg.panel === null, 'settings closes');

// --- pause panel ---
tapMode('endless');
frame();
assert(dbg.state === 'play', 'endless starts');
tapRect(dbg.pauseRect);
frame();
drawn.length = 0;
frame();
assert(dbg.panel === 'pause', 'pause opens');
for (const s of ['PAUSED', 'LANGUAGE', 'SOUND MIXER', 'RESUME', 'MAIN MENU']) {
  assert(contains(s), 'pause shows ' + s);
}
assertNoVietnamese('pause');
tapRect(dbg.pauseLayout.lang);
frame();
assert(dbg.panel === 'language', 'pause language button opens the picker');
tapRect(dbg.languageLayout.close);
frame();
assert(dbg.panel === 'pause', 'picker close returns to pause');
tapRect(dbg.pauseLayout.resume);
frame();
assert(dbg.panel === null && dbg.state === 'play', 'resume returns to play');

// --- power-up toast ---
dbg.grantPower('shield');
frame();
assert(contains('SHIELD!'), 'power toast is translated');

// --- death panel ---
dbg.setInvincible(0);
dbg.bird.y = 800;
for (let i = 0; i < 140; i++) frame();
assert(dbg.state === 'dead', 'bird dies on the floor');
drawn.length = 0;
frame();
for (const s of ['GAME OVER', 'SCORE', 'BEST', 'TAP TO RETRY', 'BACK TO MENU']) {
  assert(contains(s), 'dead panel shows ' + s);
}
assertNoVietnamese('dead panel');
tapRect(dbg.deadMenuRect);
for (let i = 0; i < 5; i++) frame();
assert(dbg.state === 'ready', 'dead panel menu returns to ready');

// --- skin panel ---
drawn.length = 0;
tapRect(dbg.skinRect);
frame();
assert(dbg.panel === 'skins', 'skin panel opens');
for (const s of ['CHOOSE SKIN', 'Default', 'Conical Hat', 'Banh Mi', 'Jupiter', 'Sky Whale']) {
  assert(contains(s), 'skin panel shows ' + s);
}
assertNoVietnamese('skin panel');
tapRect(dbg.skinPanelLayout.close);
frame();
assert(dbg.panel === null, 'skin panel closes');

// --- story level list + intro + clear ---
dbg.setStoryLevel(0);
drawn.length = 0;
tapMode('story');
frame();
assert(dbg.panel === 'levels', 'level select opens');
for (const s of ['STORY', 'Pick a level', 'Fuel Bay', 'Final Front', 'STARS']) {
  assert(anyContains(s), 'level select shows ' + s);
}
assertNoVietnamese('level select');
tapLevel(0);
frame();
drawn.length = 0;
frame();
assert(dbg.panel === 'story' && dbg.storyCard.kind === 'intro', 'level card opens');
for (const s of ['CHAPTER I — THE INCIDENT', 'Cape Canaveral launch pad.',
  'START', 'DIFFICULTY']) {
  assert(contains(s) || anyContains(s), 'untranslated key present: ' + s);
}
assertNoVietnamese('story intro');
tapDiff('normal');
frame();
assert(contains('NORMAL'), 'difficulty label is translated');
tapRect(dbg.storyCardLayout.start);
frame();
assert(dbg.state === 'play', 'story starts');
dbg.openStoryClear();
frame();
drawn.length = 0;
frame();
assert(dbg.storyCard.kind === 'clear', 'clear card appears');
for (const s of ['LEVEL 1 COMPLETE', 'NEXT LEVEL', 'REPLAY', 'MAIN MENU']) {
  assert(contains(s), 'clear card shows ' + s);
}
assertNoVietnamese('story clear');
tapRect(dbg.storyCardLayout.menu);
frame();

// --- final boss intro card ---
dbg.setStoryLevel(29);
drawn.length = 0;
tapMode('story');
frame();
tapLevel(29);
frame();
drawn.length = 0;
frame();
for (const s of ['CHAPTER IV — THE END?', 'Red Key']) {
  assert(contains(s) || anyContains(s), 'final boss card shows ' + s);
}
assertNoVietnamese('final boss intro');
// Intro cards have no close button: start the run, then leave via pause menu.
tapRect(dbg.storyCardLayout.start);
frame();
tapRect(dbg.pauseRect);
frame();
tapRect(dbg.pauseLayout.menu);
frame();

// --- journal ---
dbg.setStoryLevel(7);
drawn.length = 0;
tapMode('journal');
frame();
assert(dbg.panel === 'journal', 'journal opens');
for (const s of ['ODYSSEY JOURNAL', 'JOURNAL', 'by Bui', 'CONTENTS']) {
  assert(contains(s), 'journal shows ' + s);
}
assertNoVietnamese('journal cover');
tapRect(dbg.journalLayout.next);
frame();
tapRect(dbg.journalLayout.next);
frame();
assert(contains('ARTIFACT 1'), 'artifact page is drawn');
assertNoVietnamese('journal artifact');
tapRect(dbg.journalLayout.close);
frame();
assert(dbg.panel === null, 'journal closes');

// --- mixer ---
drawn.length = 0;
tapRect(dbg.settingsRect);
frame();
drawn.length = 0;
tapRect(dbg.settingsLayout.sounds);
frame();
assert(dbg.panel === 'mixer', 'mixer opens');
for (const s of ['SOUND MIXER', 'FLAP', 'REWARD', 'POWER + SHIELD', 'HAZARDS',
  'COLLISION', 'DEATH/CAUGHT', 'AMBIENT', 'DEFAULT']) {
  assert(contains(s), 'mixer shows ' + s);
}
assertNoVietnamese('mixer');
tapRect(dbg.mixerPanelLayout.close);
frame();
assert(dbg.panel === 'settings', 'mixer close returns to settings');
tapRect(dbg.settingsLayout.close);
frame();
assert(dbg.panel === null, 'settings closes at the end');

// --- daily challenge ---
drawn.length = 0;
tapMode('daily');
frame();
assert(dbg.panel === 'daily', 'daily panel opens');
for (const s of ['DAILY RUN', "TODAY'S BEST", 'STREAK', 'PLAYS LEFT', 'PLAY NOW',
  'First run each day: +30 coins']) {
  assert(contains(s), 'daily panel shows ' + s);
}
assertNoVietnamese('daily panel');
tapRect(dbg.dailyPanelLayout.close);
frame();
assert(dbg.panel === null, 'daily panel closes');

// --- ending card + journal epilogue ---
dbg.setStoryLevel(29);
drawn.length = 0;
tapMode('story');
frame();
tapLevel(29);
frame();
tapRect(dbg.storyCardLayout.start);
frame();
assert(dbg.state === 'play', 'final story level starts');
dbg.openStoryClear();
frame();
drawn.length = 0;
frame();
assert(dbg.storyCard.kind === 'clear', 'final clear card appears');
assert(contains('VIEW ENDING'), 'final clear offers the ending');
tapRect(dbg.storyCardLayout.next);
frame();
drawn.length = 0;
frame();
assert(dbg.storyCard.kind === 'end', 'ending card appears');
for (const s of ['THE END?', 'PART 2 — END', 'The red key shatters.',
  'The breathing remains in the dark.', 'MAIN MENU']) {
  assert(contains(s) || anyContains(s), 'ending shows ' + s);
}
assertNoVietnamese('ending card');
tapRect(dbg.storyCardLayout.menu);
frame();
assert(dbg.state === 'ready', 'ending returns to the menu');

// Journal with all artifacts + epilogue.
drawn.length = 0;
tapMode('journal');
frame();
for (let i = 0; i < 8; i++) {
  tapRect(dbg.journalLayout.next);
  frame();
}
assert(contains('— LAST PAGE —'), 'epilogue page is drawn');
for (const s of ['Bui records everything.', 'Joe opened the door.',
  'The red key shattered,', 'but the breathing remains.',
  'O Algo is still below,', 'waiting for Bui to return.', '— WAIT FOR PART 3 —']) {
  assert(contains(s), 'epilogue shows ' + s);
}
assertNoVietnamese('journal epilogue');
tapRect(dbg.journalLayout.close);
frame();
assert(dbg.panel === null, 'journal closes at the end');

console.log('PASS: i18n screens, dictionary coverage and persistence');
