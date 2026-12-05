/*
 * Frame viewer: runs the game in Node with a real node-canvas context,
 * autopilots endless mode, and saves PNG frames (prefers moments with
 * hazards on screen) so the game can be inspected visually.
 *
 * Run from the flappy/ directory: node tests/view.js [maxFrames] [maxShots]
 * Requires the `canvas` npm package built in ~/gameview.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { createCanvas } = require(process.env.HOME + '/gameview/node_modules/canvas');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'assets', 'index.html'), 'utf8');
let js = html.match(/<script>([\s\S]*?)<\/script>/)[1];

const cut = js.lastIndexOf('})();');
js = js.slice(0, cut) +
  'window.__dbg = {' +
  ' bird: bird,' +
  ' get state(){return state;},' +
  ' get score(){return score;},' +
  ' get pipes(){return pipes;},' +
  ' get hazards(){return hazards;},' +
  ' get W(){return W;},' +
  ' get S(){return S;},' +
  ' get mode(){return mode;},' +
  ' get level(){return level;},' +
  ' get stunned(){return stunned;},' +
  ' get deadReason(){return deathReason;},' +
  ' get modeRects(){return modeRects();},' +
  ' get levelSelectLayout(){return levelSelectLayout();},' +
  ' get storyCardLayout(){return storyCardLayout();},' +
  ' setStoryLevel: function(v){storyLevelIdx = v; storyPlayIdx = v;}' +
  '};\n' + js.slice(cut);

const listeners = {};
const real = createCanvas(900, 1950);
const canvas = {
  set width(v) { real.width = v; },
  set height(v) { real.height = v; },
  get width() { return real.width; },
  get height() { return real.height; },
  style: {},
  getContext: () => real.getContext('2d'),
  addEventListener: (name, fn) => { listeners[name] = fn; }
};

const raf = [];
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
    createElement: () => createCanvas(10, 10),
    addEventListener: (name, fn) => { listeners[name] = fn; }
  },
  localStorage: {
    getItem: () => null,
    setItem: () => {}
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

const shotsDir = path.join(root, 'shots');
fs.mkdirSync(shotsDir, { recursive: true });
fs.readdirSync(shotsDir).forEach(f => fs.unlinkSync(path.join(shotsDir, f)));

const maxFrames = parseInt(process.argv[2] || '3600', 10);
const maxShots = parseInt(process.argv[3] || '12', 10);

const mode = process.argv[4] || 'endless';

// Boot to menu.
for (let i = 0; i < 180; i++) frame();
if (mode.indexOf('story:') === 0) {
  const idx = parseInt(mode.slice(6), 10);
  dbg.setStoryLevel(idx);
  const s = dbg.modeRects.story;
  tap((s.x + s.w / 2) * dbg.S, (s.y + s.h / 2) * dbg.S);
  frame();
  const cell = dbg.levelSelectLayout.cells[idx];
  tap((cell.x + cell.w / 2) * dbg.S, (cell.y + cell.h / 2) * dbg.S);
  frame();
  const st = dbg.storyCardLayout.start;
  tap((st.x + st.w / 2) * dbg.S, (st.y + st.h / 2) * dbg.S);
  frame();
} else {
  const m = dbg.modeRects.endless;
  tap((m.x + m.w / 2) * dbg.S, (m.y + m.h / 2) * dbg.S);
  frame();
}

let shot = 0;
let lastShotFrame = -999;
let deadFrames = 0;
let ran = 0;
let deaths = 0;
let maxScore = 0;
const seen = new Set();

for (let i = 0; i < maxFrames && (maxShots <= 0 || shot < maxShots); i++) {
  ran = i + 1;
  if (dbg.state === 'play') {
    let next = null;
    for (let p = 0; p < dbg.pipes.length; p++) {
      if (dbg.pipes[p].x + 68 > dbg.bird.x) { next = dbg.pipes[p]; break; }
    }
    const target = next ? next.gapY : 300;
    if (dbg.bird.y > target + 25) tap();
  } else if (dbg.state === 'dead') {
    if (deadFrames === 0) deaths++;
    deadFrames++;
    if (deadFrames === 120) tap(); // retry
    if (deadFrames === 240) tap(); // back through panels if needed
    if (deadFrames > 600) break;
  }

  frame();

  if (dbg.state === 'play') maxScore = Math.max(maxScore, dbg.score);
  const hazards = dbg.hazards;
  for (const h of hazards) seen.add(h.type);
  const wantShot =
    shot === 0 || // always keep the very first frame (menu/ready)
    (dbg.state === 'play' && hazards.length > 0 && i - lastShotFrame > 60);
  if (wantShot && maxShots > 0 && shot < maxShots) {
    const tags = hazards.map(h => h.type).join('-') || (dbg.state === 'dead' ? 'dead' : 'play');
    const file = path.join(shotsDir, 'frame' + String(shot).padStart(2, '0') + '_' + tags + '.png');
    fs.writeFileSync(file, real.toBuffer('image/png'));
    shot++;
    lastShotFrame = i;
  }
}

console.log('mode=' + mode + ' frames=' + ran + ' shots=' + shot +
  ' score=' + dbg.score + ' max=' + maxScore + ' deaths=' + deaths + ' state=' + dbg.state +
  ' deadReason=' + (dbg.deadReason || '-') +
  ' hazards=[' + Array.from(seen).join(',') + ']');
