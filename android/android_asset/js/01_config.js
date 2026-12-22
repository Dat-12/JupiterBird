// Jupiter Bird 2011 — 01_config (Phase 10 modularize; ex assets/index.html)
'use strict';


  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });

  var H = 720;
  var W = 360;
  var S = 1;
  var DPR = 1;
  var VIEW_W = 360;
  var OFFSET_X = 0;
  var lastResizeKey = '';
  var SAFE_TOP = 0;
  var SAFE_BOT = 0;
  function updateSafeArea() {
    var topPx = 0, botPx = 0;
    try {
      if (window.Android && typeof window.Android.getInsetTop === 'function') {
        topPx = window.Android.getInsetTop() || 0;
        botPx = window.Android.getInsetBottom() || 0;
      } else if (typeof getComputedStyle === 'function' && document.documentElement) {
        var cs = getComputedStyle(document.documentElement);
        topPx = parseFloat(cs.getPropertyValue('--sat')) || 0;
        botPx = parseFloat(cs.getPropertyValue('--sab')) || 0;
      }
    } catch (e) {}
    if (topPx <= 0 && window.innerHeight / Math.max(1, window.innerWidth) >= 1.95) topPx = 24;
    SAFE_TOP = clamp(topPx / Math.max(0.5, S), 0, 56);
    SAFE_BOT = clamp(botPx / Math.max(0.5, S), 0, 36);
  }

// Skin system
var skin = 'default';
var skins = {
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
  },
  vest: {
    ink: '#1a1a2e',
    yellow: '#c9b037',
    belly: '#0f0f1a',
    bellyLo: '#080810',
    orange: '#8b0000',
    orangeLo: '#5a0000',
    gray: '#2a2a3e',
    darkgray: '#1a1a2e',
    red: '#ff3333'
  },
  nonla: {
    ink: '#2d5a27',
    yellow: '#f4d03f',
    belly: '#e8f5e9',
    bellyLo: '#c8e6c9',
    orange: '#e67e22',
    orangeLo: '#d35400',
    gray: '#8d6e63',
    darkgray: '#5d4037',
    red: '#c62828'
  },
  pink: {
    ink: '#880e4f',
    yellow: '#f8bbd0',
    belly: '#fff0f5',
    bellyLo: '#fce4ec',
    orange: '#ec407a',
    orangeLo: '#c2185b',
    gray: '#f48fb1',
    darkgray: '#ad1457',
    red: '#ff1744'
  },
  blackbird: {
    ink: '#0d0d0d',
    yellow: '#333333',
    belly: '#ffffff',
    bellyLo: '#f0f0f0',
    orange: '#ff6b35',
    orangeLo: '#e55a2b',
    gray: '#4a4a4a',
    darkgray: '#1a1a1a',
    red: '#ff0000'
  },
  redeyes: {
    ink: '#1a0a0a',
    yellow: '#ffcc00',
    belly: '#2a1010',
    bellyLo: '#1a0808',
    orange: '#ff3300',
    orangeLo: '#cc2200',
    gray: '#4a2a2a',
    darkgray: '#2a1010',
    red: '#ff0000'
  },
  jupiter: {
    ink: '#3a1c0c',
    yellow: '#d9a066',
    belly: '#f0d9b8',
    bellyLo: '#e0c19a',
    orange: '#c96a2a',
    orangeLo: '#9a4a1a',
    gray: '#a8785a',
    darkgray: '#6a4530',
    red: '#b03a2a'
  },
  galileo: {
    ink: '#2a2e38',
    yellow: '#b8c4d4',
    belly: '#e8edf4',
    bellyLo: '#d4dbe6',
    orange: '#e8a33a',
    orangeLo: '#c07a1a',
    gray: '#8a95a8',
    darkgray: '#4a5568',
    red: '#e05a3a'
  },
  ring: {
    ink: '#2a2450',
    yellow: '#c9b8ff',
    belly: '#efe9ff',
    bellyLo: '#ddd2ff',
    orange: '#9a7ae0',
    orangeLo: '#6a4ab0',
    gray: '#8a7ac9',
    darkgray: '#4a3a7a',
    red: '#e05aff'
  },
  whale: {
    ink: '#122a4a',
    yellow: '#4a7ab8',
    belly: '#dceefc',
    bellyLo: '#bcdcf4',
    orange: '#6aa8dc',
    orangeLo: '#3a6a9a',
    gray: '#8ab4dc',
    darkgray: '#2a4a6a',
    red: '#4ab8dc'
  },
  robot: {
    ink: '#1a1d22',
    yellow: '#9aa4ae',
    belly: '#c8d0d8',
    bellyLo: '#a8b2bc',
    orange: '#5a646e',
    orangeLo: '#3a424a',
    gray: '#6a7480',
    darkgray: '#2a3038',
    red: '#ff3a3a'
  },
  phoenix: {
    ink: '#4a1005',
    yellow: '#ff9a2a',
    belly: '#ffd27a',
    bellyLo: '#ffba4a',
    orange: '#ff6a1a',
    orangeLo: '#d43a05',
    gray: '#e05a2a',
    darkgray: '#8a2a05',
    red: '#ff3a0a'
  },
  banhmi: {
    ink: '#5a3a1a',
    yellow: '#e8b872',
    belly: '#fdf3dc',
    bellyLo: '#f0e0b8',
    orange: '#d99a3a',
    orangeLo: '#b0721a',
    gray: '#c9a86a',
    darkgray: '#8a6432',
    red: '#d94a3a'
  },
  ufo: {
    ink: '#141c2e',
    yellow: '#c4cede',
    belly: '#e6eef8',
    bellyLo: '#9adcf8',
    orange: '#7ae0ff',
    orangeLo: '#3aa8d8',
    gray: '#8a96a8',
    darkgray: '#3a4456',
    red: '#ffe066'
  },
  paperplane: {
    ink: '#34495e', yellow: '#f4f7fb', belly: '#dfe8f2', bellyLo: '#c5d4e6',
    orange: '#e67e22', orangeLo: '#c06113', gray: '#b8c9dc', darkgray: '#7b92ad', red: '#e74c3c'
  },
  moss: {
    ink: '#1d3321', yellow: '#6ab04c', belly: '#dff2d8', bellyLo: '#bde0b4',
    orange: '#b7950b', orangeLo: '#8c7007', gray: '#557d4d', darkgray: '#2f4d29', red: '#eb4d4b'
  },
  jade: {
    ink: '#0d362d', yellow: '#26c29d', belly: '#d8fff4', bellyLo: '#aef2e1',
    orange: '#f0b23a', orangeLo: '#bf851d', gray: '#4ea894', darkgray: '#1e6e5d', red: '#ff6b6b'
  },
  scout: {
    ink: '#1a2b1f', yellow: '#7ea650', belly: '#dce8cf', bellyLo: '#b8cca6',
    orange: '#e69a2e', orangeLo: '#b57116', gray: '#5a6e4f', darkgray: '#314229', red: '#4dff9c'
  },
  glacier: {
    ink: '#16354d', yellow: '#9be4ff', belly: '#eefaff', bellyLo: '#c8ecfa',
    orange: '#5bb4e5', orangeLo: '#3282b8', gray: '#73b8d9', darkgray: '#366f8f', red: '#6cf0ff'
  },
  cobalt: {
    ink: '#0c1f4a', yellow: '#2f7bff', belly: '#d8e8ff', bellyLo: '#a9ccff',
    orange: '#ffd34e', orangeLo: '#d19a1b', gray: '#4f86d6', darkgray: '#1d4485', red: '#5ce1ff'
  },
  diver: {
    ink: '#241b12', yellow: '#d49a4c', belly: '#a8d8e6', bellyLo: '#6faec4',
    orange: '#e8762c', orangeLo: '#b04e10', gray: '#8a6842', darkgray: '#4d3720', red: '#ff6f3c'
  },
  solar: {
    ink: '#4d2200', yellow: '#ffd447', belly: '#fff6c2', bellyLo: '#ffe07d',
    orange: '#ff8c24', orangeLo: '#d95800', gray: '#ffb84d', darkgray: '#c96f0a', red: '#ff4e1a'
  },
  clockwork: {
    ink: '#2b1b0e', yellow: '#cfa052', belly: '#f5e6c4', bellyLo: '#dec695',
    orange: '#a86b2d', orangeLo: '#704215', gray: '#997a4f', darkgray: '#5c4326', red: '#e0a93a'
  },
  valkyrie: {
    ink: '#2e2108', yellow: '#ffe07a', belly: '#ffffff', bellyLo: '#e6ecf5',
    orange: '#f2a629', orangeLo: '#b8740c', gray: '#c9b37e', darkgray: '#7d6838', red: '#ffdf6b'
  },
  magma: {
    ink: '#1a0a06', yellow: '#402621', belly: '#ff7b29', bellyLo: '#c93814',
    orange: '#ffaa33', orangeLo: '#d95300', gray: '#5e352c', darkgray: '#29120e', red: '#ff3b14'
  },
  crimson: {
    ink: '#24050a', yellow: '#d62839', belly: '#ffd6da', bellyLo: '#f59fa8',
    orange: '#ff5d47', orangeLo: '#b81d18', gray: '#8f2534', darkgray: '#4d0d17', red: '#ff1f40'
  },
  supernova: {
    ink: '#1f0b2e', yellow: '#fff1a8', belly: '#ff9654', bellyLo: '#d6457d',
    orange: '#ff4f9a', orangeLo: '#a11b63', gray: '#ffcb70', darkgray: '#70204d', red: '#ff365e'
  },
  voidwalker: {
    ink: '#090314', yellow: '#2b144d', belly: '#6a3ca8', bellyLo: '#3a1b66',
    orange: '#a366ff', orangeLo: '#6329b8', gray: '#492a75', darkgray: '#1a0b30', red: '#e0b3ff'
  },
  nebula: {
    ink: '#180833', yellow: '#9d5cff', belly: '#4de8ff', bellyLo: '#ff69d9',
    orange: '#ff78c8', orangeLo: '#a82b88', gray: '#7a63c4', darkgray: '#351f75', red: '#ff5ec4'
  },
  celestial: {
    ink: '#210e3d', yellow: '#ffe680', belly: '#f5e8ff', bellyLo: '#d3a8ff',
    orange: '#ff9b42', orangeLo: '#c95a9e', gray: '#b38cff', darkgray: '#5629a3', red: '#ff6bff'
  }
};

  // Per-skin accent palette (B12): warm skins highlight white, cool skins
  // highlight blue-white so no skin inherits a stale gold highlight.
  var SKIN_ACCENT = {
    default: { wingFill: '#fad61a', wingLine: 'rgba(120,70,20,0.42)', cool: false },
    retro: { wingFill: '#6b4a2a', wingLine: 'rgba(255,215,160,0.3)', cool: false },
    neon: { wingFill: '#ff00ff', wingLine: 'rgba(0,255,255,0.85)', cool: false },
    vest: { wingFill: '#2a2a3e', wingLine: 'rgba(210,180,90,0.5)', cool: true },
    nonla: { wingFill: '#e8c96a', wingLine: 'rgba(120,70,20,0.42)', cool: false },
    pink: { wingFill: '#f8bbd0', wingLine: 'rgba(255,255,255,0.55)', cool: false },
    blackbird: { wingFill: '#4a4a4a', wingLine: 'rgba(180,200,220,0.35)', cool: true },
    redeyes: { wingFill: '#5a1010', wingLine: 'rgba(255,120,90,0.4)', cool: true },
    jupiter: { wingFill: '#c96a2a', wingLine: 'rgba(120,70,20,0.42)', cool: false },
    galileo: { wingFill: '#8a95a8', wingLine: 'rgba(220,235,255,0.45)', cool: true },
    ring: { wingFill: '#9a7ae0', wingLine: 'rgba(255,255,255,0.45)', cool: true },
    whale: { wingFill: '#3a6a9a', wingLine: 'rgba(220,245,255,0.4)', cool: true },
    robot: { wingFill: '#6a7480', wingLine: 'rgba(190,230,255,0.4)', cool: true },
    phoenix: { wingFill: '#ff6a1a', wingLine: 'rgba(255,230,150,0.65)', cool: false },
    banhmi: { wingFill: '#d99a3a', wingLine: 'rgba(120,70,20,0.42)', cool: false },
    ufo: { wingFill: '#9aa4ae', wingLine: 'rgba(190,230,255,0.45)', cool: true },
    // v3.0: 16 new skins (warm = cool:false, cool = cool:true).
    paperplane: { wingFill: '#c5d4e6', wingLine: 'rgba(110,150,200,0.55)', cool: true },
    moss: { wingFill: '#557d4d', wingLine: 'rgba(189,224,180,0.5)', cool: true },
    jade: { wingFill: '#4ea894', wingLine: 'rgba(174,242,225,0.55)', cool: true },
    scout: { wingFill: '#5a6e4f', wingLine: 'rgba(220,232,207,0.45)', cool: true },
    glacier: { wingFill: '#73b8d9', wingLine: 'rgba(232,250,255,0.6)', cool: true },
    cobalt: { wingFill: '#4f86d6', wingLine: 'rgba(92,225,255,0.6)', cool: true },
    diver: { wingFill: '#8a6842', wingLine: 'rgba(168,216,230,0.5)', cool: true },
    solar: { wingFill: '#ffb84d', wingLine: 'rgba(255,246,194,0.65)', cool: false },
    clockwork: { wingFill: '#997a4f', wingLine: 'rgba(245,230,196,0.5)', cool: false },
    valkyrie: { wingFill: '#c9b37e', wingLine: 'rgba(255,255,255,0.65)', cool: false },
    magma: { wingFill: '#5e352c', wingLine: 'rgba(255,123,41,0.7)', cool: false },
    crimson: { wingFill: '#8f2534', wingLine: 'rgba(255,150,160,0.55)', cool: true },
    supernova: { wingFill: '#ff7aa8', wingLine: 'rgba(214,69,125,0.6)', cool: false },
    voidwalker: { wingFill: '#492a75', wingLine: 'rgba(224,179,255,0.6)', cool: true },
    nebula: { wingFill: '#7a63c4', wingLine: 'rgba(77,232,255,0.6)', cool: true },
    celestial: { wingFill: '#b38cff', wingLine: 'rgba(255,230,128,0.65)', cool: true }
  };

  function skinAccent() {
    return SKIN_ACCENT[skin] || { wingFill: skins[skin].yellow, wingLine: 'rgba(255,255,255,0.3)', cool: false };
  }

  function shadeHex(hex, amt) {
    if (!hex || hex.charAt(0) !== '#' || hex.length !== 7) return hex;
    var n = parseInt(hex.slice(1), 16);
    var cr = (n >> 16) & 255, cg = (n >> 8) & 255, cb = n & 255;
    var k = amt < 0 ? 1 + amt : 1 - amt;
    var add = amt < 0 ? 0 : 255 * amt;
    cr = Math.round(cr * k + add);
    cg = Math.round(cg * k + add);
    cb = Math.round(cb * k + add);
    return 'rgb(' + Math.min(255, cr) + ',' + Math.min(255, cg) + ',' + Math.min(255, cb) + ')';
  }

  var GROUND_H = 96;
  var FLOOR = H - GROUND_H;
  var GRAVITY = 2200;
  var FLAP = -620;
  var PIPE_W = 68;
  var PIPE_CAP = 26;
  var GAP = 172;
  var SPEED = 185;
  var SPAWN_GAP = 330;
  var BIRD_R = 14;

  var CHASE_START = 110;

  var CHASE_MAX = 150;
  var CATCH_GAP = 28;
  var CHASE_RATE = 1.33;
  var STUN_TIME = 0.85;
  // New storm hazards: a slanted bolt and a falling plasma orb.
  var DIAG_MIN = 140;
  var DIAG_MAX = 260;
  var PLASMA_R = 13;
  var PLASMA_VY = 300;
  // Endless mode unlocks hazard types by score, then density keeps scaling.
  var ENDLESS_MILESTONES = [
    ['vortex', 10],
    ['meteor', 17],
    ['plasma', 24],
    ['storm', 31],
    ['satellite', 38],
    ['shards', 45],
    ['diagbolt', 52]
  ];
  var STUN_GAP = 12;
  var INVINCIBLE_TIME = 0.95;
  var MONSTER_COUNT = 3;
  var MONSTER_SPACING = 12;
  var ATTACK_RADIUS = 58;
  var ATTACK_ANGLES = [Math.PI, Math.PI * 5 / 3, Math.PI / 3];
  var ATTACK_TILT = 0.26;
  var POWER_CHANCE = 0.25;
  var STUN_POWER_TIME = 10;
  var SHIELD_TIME = 10;
  var SHIELD_BLINK_TIME = 2;
  var CATCH_PUSH = 80;

// Skin system - color palettes for the bird
  var BEST_KEY = 'flappy.best.v1';
  var SKIN_KEY = 'flappy.skin.v1';
  var VOLUME_KEY = 'flappy.volume.v1';
  var BGM_KEY = 'flappy.bgm.v1';
  var BGM_VOL_KEY = 'flappy.bgmvol.v1';
  var MIXER_KEY = 'flappy.mixer.v1';
  var COIN_KEY = 'flappy.coins.v1';
  var OWNED_KEY = 'flappy.owned.v1';
  var LANG_KEY = 'flappy.lang.v1';
  var LANG = 'vi';
  var LANG_OPTIONS = [
    { code: 'vi', name: 'Tiếng Việt' },
    { code: 'en', name: 'English' }
  ];
  var langScroll = 0;
  var langReturn = 'settings';
  var langDrag = null;
  var levelScroll = 0;
  var skinScroll = 0;
  var skinFilter = 'all';
  var skinDrag = null;
  var levelDrag = null;
  var DAILY_KEY = 'flappy.daily.v1';
  var DAILY_PLAYS = 3;
  var DAILY_REWARD = 30;
  var daily = { date: '', best: 0, plays: 0, streak: 0, last: '' };
  var dailySeed = 0;
  var dailyRng = null;

  // Sound mixer: each sfx routes to one group (per-group volume + wave override).
  var MIXER_WAVES = ['auto', 'sine', 'triangle', 'square', 'sawtooth'];
  var MIXER_VOL_MAX = 1.5;
  var MIXER_GROUPS = [
    { key: 'flap', label: 'VỖ CÁNH', wave: 'square', vol: 1 },
    { key: 'reward', label: 'THƯỞNG', wave: 'triangle', vol: 1 },
    { key: 'power', label: 'POWER + KHIÊN', wave: 'sine', vol: 1 },
    { key: 'hazard', label: 'HIỂM HOẠ', wave: 'sine', vol: 1 },
    { key: 'crash', label: 'VA CHẠM', wave: 'sawtooth', vol: 1 },
    { key: 'death', label: 'CHẾT/BỊ BẮT', wave: 'triangle', vol: 1 }
  ];

  // --- Graphics settings (Phase 4) ---
  var GFX_KEY = 'flappy.gfx.v1';
  var GFX_PRESET_ORDER = ['ultra_low', 'low', 'medium', 'high'];
  var GFX_PRESETS = {
    ultra_low: { preset: 'ultra_low', resScale: 0.65, dprCap: 1.0,  fpsCap: 30, particles: 0, trail: 0, bgDetail: 0, glow: 0, shake: 0.0, visualTheme: 'cosmos', autoFps: true },
    low:       { preset: 'low',       resScale: 0.75, dprCap: 1.25, fpsCap: 60, particles: 1, trail: 1, bgDetail: 1, glow: 0, shake: 0.5, visualTheme: 'cosmos', autoFps: true },
    medium:    { preset: 'medium',    resScale: 1.0,  dprCap: 1.5,  fpsCap: 60, particles: 2, trail: 2, bgDetail: 1, glow: 1, shake: 1.0, visualTheme: 'cosmos', autoFps: true },
    high:      { preset: 'high',      resScale: 1.0,  dprCap: 2.0,  fpsCap: 0,  particles: 2, trail: 2, bgDetail: 2, glow: 2, shake: 1.0, visualTheme: 'cosmos', autoFps: true }
  };
  var GFX_PRESET_LABELS = {
    ultra_low: 'SIÊU THẤP',
    low: 'THẤP',
    medium: 'VỪA',
    high: 'CAO'
  };
  var GFX_RES_OPTS = [0.65, 0.75, 1.0];
  var GFX_FPS_OPTS = [30, 60, 90, 120, 0];
  var GFX_SHAKE_OPTS = [0.0, 0.5, 1.0];
  var gfxReturn = 'settings';
  var gfxScroll = 0;
  var gfxDrag = null;

  function cloneGfx(obj) {
    return {
      preset: obj.preset,
      resScale: obj.resScale,
      dprCap: obj.dprCap,
      fpsCap: obj.fpsCap,
      particles: obj.particles,
      trail: obj.trail,
      bgDetail: obj.bgDetail,
      glow: obj.glow,
      shake: obj.shake,
      visualTheme: obj.visualTheme,
      autoFps: obj.autoFps
    };
  }

  function detectDefaultGfxPreset() {
    try {
      var mem = (typeof navigator === 'object' && navigator && navigator.deviceMemory) || 0;
      if (mem > 0 && mem <= 2) return 'low';
      var cores = (typeof navigator === 'object' && navigator && navigator.hardwareConcurrency) || 0;
      if (cores > 0 && cores <= 2) return 'low';
    } catch (e) {}
    return 'high';
  }

  var gfx = cloneGfx(GFX_PRESETS[detectDefaultGfxPreset()]);

  function validateGfx(raw) {
    var base = cloneGfx(GFX_PRESETS[detectDefaultGfxPreset()]);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
    if (raw.preset && (GFX_PRESETS[raw.preset] || raw.preset === 'custom')) base.preset = raw.preset;
    if (GFX_RES_OPTS.indexOf(raw.resScale) >= 0) base.resScale = raw.resScale;
    if (raw.dprCap === 1.0 || raw.dprCap === 1.25 || raw.dprCap === 1.5 || raw.dprCap === 2.0) base.dprCap = raw.dprCap;
    if (GFX_FPS_OPTS.indexOf(raw.fpsCap) >= 0) base.fpsCap = raw.fpsCap;
    if (raw.particles === 0 || raw.particles === 1 || raw.particles === 2) base.particles = raw.particles;
    if (raw.trail === 0 || raw.trail === 1 || raw.trail === 2) base.trail = raw.trail;
    if (raw.bgDetail === 0 || raw.bgDetail === 1 || raw.bgDetail === 2) base.bgDetail = raw.bgDetail;
    if (raw.glow === 0 || raw.glow === 1 || raw.glow === 2) base.glow = raw.glow;
    if (GFX_SHAKE_OPTS.indexOf(raw.shake) >= 0) base.shake = raw.shake;
    if (raw.visualTheme === 'cosmos' || raw.visualTheme === 'classic') base.visualTheme = raw.visualTheme;
    if (typeof raw.autoFps === 'boolean') base.autoFps = raw.autoFps;
    return base;
  }

  function saveGfx() {
    try { localStorage.setItem(GFX_KEY, JSON.stringify(gfx)); } catch (e) {}
  }

  function trailCap() {
    if (typeof gfx === 'undefined') return 10;
    return gfx.trail === 0 ? 0 : (gfx.trail === 1 ? 5 : 10);
  }

  function applyGfx(needResize) {
    gfxFpsCap = gfx.fpsCap;
    var cap = trailCap();
    if (cap === 0) {
      while (trailPts.length) trailPool.push(trailPts.pop());
      trailTimer = 0;
    } else {
      while (trailPts.length > cap) trailPool.push(trailPts.shift());
    }
    if (gfx.particles === 0) {
      crumbs.length = 0;
      bursts.length = 0;
    }
    if (needResize) resize(true);
    else makeClouds();
  }

  function setGfxPreset(name) {
    if (!GFX_PRESETS[name]) return;
    var oldTheme = gfx.visualTheme;
    var oldRes = gfx.resScale;
    var oldDpr = gfx.dprCap;
    gfx = cloneGfx(GFX_PRESETS[name]);
    // Keep player's chosen UI style across perf presets.
    gfx.visualTheme = oldTheme;
    saveGfx();
    applyGfx(oldRes !== gfx.resScale || oldDpr !== gfx.dprCap);
  }

  function cycleGfxOption(key) {
    var needResize = false;
    if (key === 'resScale') {
      var ri = (GFX_RES_OPTS.indexOf(gfx.resScale) + 1) % GFX_RES_OPTS.length;
      gfx.resScale = GFX_RES_OPTS[ri];
      gfx.dprCap = gfx.resScale <= 0.65 ? 1.0 : (gfx.resScale <= 0.75 ? 1.25 : 2.0);
      needResize = true;
    } else if (key === 'fpsCap') {
      gfx.fpsCap = GFX_FPS_OPTS[(GFX_FPS_OPTS.indexOf(gfx.fpsCap) + 1) % GFX_FPS_OPTS.length];
    } else if (key === 'particles' || key === 'trail' || key === 'bgDetail' || key === 'glow') {
      gfx[key] = (gfx[key] + 1) % 3;
    } else if (key === 'shake') {
      gfx.shake = GFX_SHAKE_OPTS[(GFX_SHAKE_OPTS.indexOf(gfx.shake) + 1) % GFX_SHAKE_OPTS.length];
    } else if (key === 'visualTheme') {
      gfx.visualTheme = gfx.visualTheme === 'cosmos' ? 'classic' : 'cosmos';
      fontFitCache = {};
    } else if (key === 'autoFps') {
      gfx.autoFps = !gfx.autoFps;
    }
    if (key !== 'visualTheme' && key !== 'autoFps') gfx.preset = 'custom';
    saveGfx();
    applyGfx(needResize);
  }

  function gfxOptionValueLabel(key) {
    if (key === 'resScale') return Math.round(gfx.resScale * 100) + '%';
    if (key === 'fpsCap') return gfx.fpsCap === 0 ? tr('TỰ ĐỘNG') : (gfx.fpsCap + ' FPS');
    if (key === 'particles') return gfx.particles === 0 ? tr('TẮT') : (gfx.particles === 1 ? tr('ÍT') : tr('ĐẦY ĐỦ'));
    if (key === 'trail') return gfx.trail === 0 ? tr('TẮT') : (gfx.trail === 1 ? tr('GỌN') : tr('ĐẦY ĐỦ'));
    if (key === 'bgDetail') return gfx.bgDetail === 0 ? tr('TĨNH') : (gfx.bgDetail === 1 ? tr('CƠ BẢN') : tr('ĐẦY ĐỦ'));
    if (key === 'glow') return gfx.glow === 0 ? tr('TẮT') : (gfx.glow === 1 ? tr('NHẸ') : tr('ĐẦY ĐỦ'));
    if (key === 'shake') return gfx.shake === 0 ? tr('TẮT') : (gfx.shake < 1 ? tr('VỪA') : tr('MẠNH'));
    if (key === 'visualTheme') return gfx.visualTheme === 'cosmos' ? 'COSMOS' : tr('CỔ ĐIỂN');
    if (key === 'autoFps') return gfx.autoFps ? tr('BẬT') : tr('TẮT');
    return '';
  }

  var GFX_ROWS = [
    { key: 'resScale', label: 'ĐỘ PHÂN GIẢI' },
    { key: 'fpsCap', label: 'GIỚI HẠN FPS' },
    { key: 'particles', label: 'HẠT HIỆU ỨNG' },
    { key: 'trail', label: 'VỆT ĐUÔI' },
    { key: 'bgDetail', label: 'CHI TIẾT NỀN' },
    { key: 'glow', label: 'ÁNH SÁNG & GLOW' },
    { key: 'shake', label: 'RUNG MÀN HÌNH' },
    { key: 'visualTheme', label: 'PHONG CÁCH UI' },
    { key: 'autoFps', label: 'CẢNH BÁO FPS THẤP' }
  ];

  function graphicsPanelLayout() {
    var pw = Math.min(W - 24, 326);
    var ph = Math.min(H - 36, 560);
    var px = (W - pw) / 2;
    var py = (H - ph) / 2;
    var presetGap = 6;
    var presetW = (pw - 24 - presetGap * 3) / 4;
    var presets = [];
    for (var i = 0; i < GFX_PRESET_ORDER.length; i++) {
      presets.push({
        key: GFX_PRESET_ORDER[i],
        x: px + 12 + i * (presetW + presetGap),
        y: py + 52,
        w: presetW,
        h: 30
      });
    }
    var view = { x: px + 12, y: py + 94, w: pw - 24, h: ph - 166 };
    var rowH = 40;
    var contentH = GFX_ROWS.length * rowH;
    var maxScroll = Math.max(0, contentH - view.h);
    var scroll = clamp(gfxScroll, 0, maxScroll);
    var rows = [];
    for (var r = 0; r < GFX_ROWS.length; r++) {
      var ry = view.y + r * rowH - scroll;
      rows.push({
        key: GFX_ROWS[r].key,
        label: GFX_ROWS[r].label,
        y: ry,
        h: rowH,
        btn: { x: view.x + view.w - 102, y: ry + 5, w: 100, h: 30 }
      });
    }
    return {
      px: px, py: py, pw: pw, ph: ph,
      presets: presets, view: view, rows: rows, maxScroll: maxScroll,
      close: { x: px + pw - 40, y: py + 8, w: 32, h: 32 },
      reset: { x: px + 24, y: py + ph - 62, w: pw - 48, h: 38 }
    };
  }

  function setGfxScroll(v) {
    var L = graphicsPanelLayout();
    gfxScroll = clamp(v, 0, L.maxScroll);
  }

  var UI_THEME = {
    cosmos: {
      bgDeep: '#0e0720',
      panelBg: 'rgba(20, 14, 42, 0.94)',
      panelBorder: '#f4b860',
      panelInner: 'rgba(130, 210, 255, 0.22)',
      textPrimary: '#fff6de',
      textSecondary: '#b8c4e0',
      accent: '#ff9f43',
      accentEdge: '#7a3408',
      primary: '#3dd68c',
      primaryEdge: '#155e3c',
      info: '#48b8ff',
      infoEdge: '#184b7a',
      danger: '#ff5c6c',
      dangerEdge: '#6e1622',
      muted: '#5e5d7a',
      mutedEdge: '#2e2d40',
      gold: '#ffd75e',
      backdrop: 'rgba(6, 3, 16, 0.72)'
    },
    classic: {
      bgDeep: '#120a2b',
      panelBg: '#fdf5d8',
      panelBorder: '#c9b46a',
      panelInner: 'rgba(255,255,255,0.85)',
      textPrimary: '#5a3a1a',
      textSecondary: '#8a6a2f',
      accent: '#f6a13a',
      accentEdge: '#7a4a12',
      primary: '#6bbf4a',
      primaryEdge: '#3f7a2a',
      info: '#5a86b8',
      infoEdge: '#2f4f72',
      danger: '#d64545',
      dangerEdge: '#7a1f1f',
      muted: '#8a6a3a',
      mutedEdge: '#5a3f1a',
      gold: '#ffd75e',
      backdrop: 'rgba(0,0,0,0.48)'
    }
  };

  function uiPalette() {
    return UI_THEME[gfx.visualTheme] || UI_THEME.cosmos;
  }

  function checkAutoFps(sec) {
    if (!gfx.autoFps || fpsWarned || gfx.preset === 'ultra_low') return;
    if (introT < 2.0) { fpsLowTime = 0; return; }
    if (fpsAvg < 38) {
      fpsLowTime += sec;
      if (fpsLowTime >= 3.0) {
        fpsWarned = true;
        showToast(tr('FPS THẤP — GIẢM ĐỒ HOẠ TRONG CÀI ĐẶT'), '#ffcf6b');
      }
    } else {
      fpsLowTime = Math.max(0, fpsLowTime - sec * 0.5);
    }
  }


