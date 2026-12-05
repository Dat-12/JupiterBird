/*
 * Difficulty probe: runs the game with a stubbed canvas (no rendering cost)
 * and the standard autopilot, then reports survival stats.
 *
 * Run from the flappy/ directory:
 *   node tests/probe.js [frames] [endless|story:<idx>] [runs]
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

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
  ' get modeRects(){return modeRects();},' +
  ' get levelSelectLayout(){return levelSelectLayout();},' +
  ' get storyCardLayout(){return storyCardLayout();},' +
  ' get deathReason(){return deathReason;},' +
  ' get stamina(){return stamina;},' +
  ' setStoryLevel: function(v){storyLevelIdx = v; storyPlayIdx = v;}' +
  '};\n' + js.slice(cut);

const noop = () => {};
const gradient = { addColorStop() {} };
const ctx = new Proxy({}, {
  get(target, prop) {
    if (prop === 'createLinearGradient' || prop === 'createRadialGradient') return () => gradient;
    if (prop === 'measureText') return () => ({ width: 10 });
    if (!(prop in target)) target[prop] = noop;
    return target[prop];
  },
  set(target, prop, value) { target[prop] = value; return true; }
});

const listeners = {};
const canvas = {
  width: 0, height: 0, style: {},
  getContext: () => ctx,
  addEventListener: (name, fn) => { listeners[name] = fn; }
};
const raf = [];
const win = {
  innerWidth: 360, innerHeight: 780, devicePixelRatio: 2.5,
  addEventListener: (name, fn) => { listeners[name] = fn; },
  requestAnimationFrame: (cb) => { raf.push(cb); },
  setTimeout,
  AudioContext: undefined, webkitAudioContext: undefined
};
const store = {};
const sandbox = {
  window: win,
  document: {
    hidden: false,
    getElementById: () => canvas,
    createElement: () => ({ width: 0, height: 0, getContext: () => ctx }),
    addEventListener: (name, fn) => { listeners[name] = fn; }
  },
  localStorage: { getItem: () => null, setItem: () => {} },
  skins: {
    default: {
      ink: '#2b1d12', yellow: '#fad61a', belly: '#f0f5ff', bellyLo: '#e0e9fa',
      orange: '#ffab30', orangeLo: '#e27f19', gray: '#9eaac4', darkgray: '#68728c', red: '#d64b3c'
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
  raf.shift()(clock);
}
function tap(x, y) {
  const touch = { clientX: x, clientY: y };
  listeners.touchstart({ preventDefault() {}, changedTouches: [touch] });
  if (listeners.touchend) listeners.touchend({ preventDefault() {} });
}

const frames = parseInt(process.argv[2] || '12000', 10);
const mode = process.argv[3] || 'endless';
const runs = parseInt(process.argv[4] || '3', 10);

const results = [];
for (let run = 0; run < runs; run++) {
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

  let deaths = 0;
  let deadFrames = 0;
  let maxScore = 0;
  let firstDeath = -1;

  for (let i = 0; i < frames; i++) {
    if (dbg.state === 'play') {
      deadFrames = 0;
      let next = null;
      for (let p = 0; p < dbg.pipes.length; p++) {
        if (dbg.pipes[p].x + 68 > dbg.bird.x) { next = dbg.pipes[p]; break; }
      }
      const target = next ? next.gapY : 300;
      if (dbg.bird.y > target + 25) tap();
      maxScore = Math.max(maxScore, dbg.score);
    } else if (dbg.state === 'dead') {
      if (deadFrames === 0) {
        deaths++;
        if (deaths === 1) firstDeath = i;
      }
      deadFrames++;
      if (deadFrames === 120) tap();
    }
    frame();
  }

  results.push({ deaths, maxScore, firstDeath, endScore: dbg.score, reason: dbg.deathReason });
}

const m = results.reduce((a, r) => ({ deaths: a.deaths + r.deaths, maxScore: a.maxScore + r.maxScore }), { deaths: 0, maxScore: 0 });
console.log('mode=' + mode + ' frames=' + frames + ' runs=' + runs);
for (let i = 0; i < results.length; i++) {
  const r = results[i];
  console.log(' run' + (i + 1) + ': maxScore=' + r.maxScore + ' deaths=' + r.deaths +
    ' firstDeath@' + r.firstDeath + ' reason=' + (r.reason || '-'));
}
console.log('avgMaxScore=' + (m.maxScore / runs).toFixed(1) + ' avgDeaths=' + (m.deaths / runs).toFixed(2));
