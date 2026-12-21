// Jupiter Bird 2011 — 07_layers (Phase 10 modularize; ex assets/index.html)
'use strict';

  function getViewportSize() {
    var vv = window.visualViewport;
    var cw = vv && vv.width ? vv.width : window.innerWidth;
    var ch = vv && vv.height ? vv.height : window.innerHeight;
    return { w: Math.max(1, Math.round(cw || 360)), h: Math.max(1, Math.round(ch || 720)) };
  }

  function toLogicalX(cssX) { return cssX / S - OFFSET_X; }

  function resize(force) {
    var vp = getViewportSize();
    var resMul = (typeof gfx !== 'undefined' && gfx.resScale) ? gfx.resScale : 1;
    var dprCap = (typeof gfx !== 'undefined' && gfx.dprCap) ? gfx.dprCap : 2;
    var rawDpr = window.devicePixelRatio || 1;
    var nextDpr = Math.max(0.5, Math.min(rawDpr, dprCap) * resMul);
    var key = vp.w + 'x' + vp.h + '@' + nextDpr.toFixed(2);
    if (!force && key === lastResizeKey && canvas.width > 0 && canvas.height > 0) return;
    lastResizeKey = key;

    DPR = nextDpr;
    S = vp.h / H;
    VIEW_W = vp.w / S;
    W = clamp(VIEW_W, 320, 480);
    OFFSET_X = (VIEW_W - W) * 0.5;

    canvas.width = Math.max(1, Math.round(vp.w * DPR));
    canvas.height = Math.max(1, Math.round(vp.h * DPR));

    ctx = canvas.getContext('2d', { alpha: false, desynchronized: true }) || canvas.getContext('2d');
    ctx.setTransform(DPR * S, 0, 0, DPR * S, OFFSET_X * DPR * S, 0);
    ctx.imageSmoothingEnabled = true;

    if (typeof updateSafeArea === 'function') updateSafeArea();
    buildLayers();

    if (state === 'ready') {
      bird.x = W * 0.5;
      bird.y = H * 0.5;
    } else if (outroT === 0 && !bossStrike) {
      bird.x = W * 0.42;
    }
    if (bird.y > FLOOR - BIRD_R) bird.y = FLOOR - BIRD_R;
    makeClouds();
  }

  var glowSprites = {};
  var cachedBossHpGrad = null;
  var cachedBossHpY = null;
  var cachedDangerDarkGrad = null;
  var cachedDangerRedGrad = null;
  var cachedDangerKey = '';
  var cachedJournalCoverGrad = null;
  var cachedJournalPageGrad = null;

  function makeGlowSprite(stops) {
    var sz = 64;
    var c = document.createElement('canvas');
    c.width = sz;
    c.height = sz;
    var g = c.getContext('2d');
    var gr = g.createRadialGradient(32, 32, 1, 32, 32, 32);
    for (var i = 0; i < stops.length; i++) gr.addColorStop(stops[i][0], stops[i][1]);
    g.fillStyle = gr;
    g.fillRect(0, 0, sz, sz);
    return c;
  }

  function buildGlowSprites() {
    glowSprites = {
      fire: makeGlowSprite([[0, 'rgba(255,245,200,1)'], [0.38, 'rgba(255,155,70,0.68)'], [1, 'rgba(255,60,20,0)']]),
      ember: makeGlowSprite([[0, 'rgba(255,235,170,1)'], [0.45, 'rgba(255,120,40,0.65)'], [1, 'rgba(255,40,10,0)']]),
      cyan: makeGlowSprite([[0, 'rgba(200,245,255,0.95)'], [0.4, 'rgba(90,190,255,0.55)'], [1, 'rgba(60,120,220,0)']]),
      green: makeGlowSprite([[0, 'rgba(235,255,210,1)'], [0.4, 'rgba(120,255,150,0.75)'], [1, 'rgba(60,255,120,0)']]),
      dangerRed: makeGlowSprite([[0, 'rgba(255,90,60,0.85)'], [0.55, 'rgba(190,20,20,0.35)'], [1, 'rgba(80,10,10,0)']]),
      violet: makeGlowSprite([[0, 'rgba(240,205,255,0.95)'], [0.42, 'rgba(170,95,255,0.58)'], [1, 'rgba(85,20,160,0)']]),
      gold: makeGlowSprite([[0, 'rgba(255,250,210,1)'], [0.4, 'rgba(255,205,85,0.62)'], [1, 'rgba(220,130,20,0)']]),
      amber: makeGlowSprite([[0, 'rgba(255,230,175,0.9)'], [0.5, 'rgba(245,145,65,0.45)'], [1, 'rgba(180,60,20,0)']])
    };
    cachedBossHpGrad = null;
    cachedBossHpY = null;
    cachedDangerDarkGrad = null;
    cachedDangerRedGrad = null;
    cachedDangerKey = '';
    cachedJournalCoverGrad = null;
    cachedJournalPageGrad = null;
  }

  function drawGlow(name, x, y, r, alpha) {
    if (typeof gfx !== 'undefined' && gfx.glow === 0) return;
    var sp = glowSprites[name];
    if (!sp || alpha <= 0.01 || r <= 0) return;
    var prev = ctx.globalAlpha;
    ctx.globalAlpha = prev * alpha;
    ctx.drawImage(sp, x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = prev;
  }

  function makeLayer(w, h, draw, ox, oy) {
    var k = DPR * S;
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * k));
    c.height = Math.max(1, Math.round(h * k));
    var g = c.getContext('2d');
    g.setTransform(k, 0, 0, k, 0, 0);
    g.imageSmoothingEnabled = true;
    var real = ctx;
    ctx = g;
    try {
      if (ox || oy) ctx.translate(ox || 0, oy || 0);
      draw();
    } finally {
      ctx = real;
    }
    return c;
  }

  var THEME_CACHE_MAX = 2;
  var themeCacheOrder = [];
  var skinPreviewsReady = false;

  function ensureThemeLayers(th) {
    if (!PIPE_THEMES[th]) th = 'default';
    if (!pipeLayers) pipeLayers = {};
    if (!capLayers) capLayers = {};
    if (!groundLayers) groundLayers = {};
    if (pipeLayers[th] && capLayers[th] && groundLayers[th]) return;
    pipeLayers[th] = makeLayer(PIPE_W, FLOOR, function () { drawPipeBody(0, 0, PIPE_W, FLOOR, th); });
    capLayers[th] = makeLayer(PIPE_W + 10, PIPE_CAP, function () { drawPipeCap(0, 0, PIPE_W + 10, PIPE_CAP, th); });
    var savedW = W;
    W = savedW + 180;
    try {
      groundLayers[th] = makeLayer(W, GROUND_H, function () { drawGroundArt(th); }, 0, -FLOOR);
    } finally {
      W = savedW;
    }
    themeCacheOrder.push(th);
    while (themeCacheOrder.length > THEME_CACHE_MAX) {
      var old = themeCacheOrder.shift();
      if (old !== th) {
        delete pipeLayers[old];
        delete capLayers[old];
        delete groundLayers[old];
      }
    }
  }

  function buildLayers() {
    var savedTime = time;
    var savedScroll = groundScroll;
    time = 0;
    groundScroll = 0;
    skyLayer = makeLayer(W, H, drawSky);
    pipeLayers = {};
    capLayers = {};
    groundLayers = {};
    themeCacheOrder = [];
    monsterLayer = makeLayer(96, 112, function () {
      drawKeyMonster(0, 0, 0, 1, false);
    }, 48, 66);
    monsterStunnedLayer = makeLayer(96, 112, function () {
      drawKeyMonster(0, 0, 0, 1, true);
    }, 48, 66);
    birdLayer = makeLayer(96, 96, function () {
      drawBirdBody(false);
    }, 48, 48);
    birdDizzyLayer = makeLayer(96, 96, function () {
      drawBirdBody(true);
    }, 48, 48);
    skinPreviewsReady = false;
    skinPreviewLayers = {};
    buildGlowSprites();
    ensureThemeLayers(currentTheme());
    groundScroll = savedScroll;
    time = savedTime;
  }

  function buildSkinPreviews() {
    var saved = skin;
    skinPreviewLayers = {};
    try {
      for (var i = 0; i < SKIN_ORDER.length; i++) {
        var key = SKIN_ORDER[i];
        skin = key;
        var isNonla = key === 'nonla';
        skinPreviewLayers[key] = makeLayer(72, 72, function () {
          drawBirdBody(false);
          if (isNonla) drawNonlaFlag();
        }, 36, 36);
      }
    } finally {
      skin = saved;
    }
    skinSilhouetteLayers = {};
    for (var si = 0; si < SKIN_ORDER.length; si++) {
      var sk = SKIN_ORDER[si];
      var src = skinPreviewLayers[sk];
      if (!src) continue;
      skinSilhouetteLayers[sk] = makeLayer(72, 72, function () {
        // Draw shape mask only — zero internal details revealed.
        ctx.drawImage(src, -36, -36, 72, 72);
        ctx.globalCompositeOperation = 'source-in';
        var sg = ctx.createLinearGradient(0, -28, 0, 28);
        sg.addColorStop(0, '#1e1938');
        sg.addColorStop(0.55, '#0b0816');
        sg.addColorStop(1, '#1a1230');
        ctx.fillStyle = sg;
        ctx.fillRect(-36, -36, 72, 72);
        ctx.globalCompositeOperation = 'source-over';
      }, 36, 36);
    }
    skinPreviewsReady = true;
  }

  function ensureSkinPreviews() {
    if (!skinPreviewsReady) buildSkinPreviews();
  }

  function rebuildBirdLayers() {
    birdLayer = makeLayer(96, 96, function () {
      drawBirdBody(false);
    }, 48, 48);
    birdDizzyLayer = makeLayer(96, 96, function () {
      drawBirdBody(true);
    }, 48, 48);
  }

  function makeClouds() {
    clouds = [];
    var count = (typeof gfx !== 'undefined') ? (gfx.bgDetail === 0 ? 0 : (gfx.bgDetail === 1 ? 3 : 6)) : 6;
    for (var i = 0; i < count; i++) {
      clouds.push({
        x: rand(-40, W + 80),
        y: rand(60, FLOOR * 0.55),
        s: rand(0.55, 1.25),
        v: rand(3, 9)
      });
    }
  }

  var storyBgLayers = {};
  var storyBgKeys = [];
  var cachedDeepGrad = null;
  var cachedDeepKey = '';

  function drawStoryBackground(th) {
    var theme = th || 'default';
    if (gfx.bgDetail <= 0) return;
    var key = theme + '|' + W + 'x' + H + '|' + (gfx.visualTheme || 'cosmos');
    var layer = storyBgLayers[key];
    if (!layer) {
      layer = makeLayer(W, H, function () { drawStoryBackgroundArt(theme); });
      storyBgLayers[key] = layer;
      storyBgKeys.push(key);
      while (storyBgKeys.length > 3) delete storyBgLayers[storyBgKeys.shift()];
    }
    ctx.drawImage(layer, 0, 0, W, H);
    drawStoryBackgroundLive(theme);
  }

  function drawStoryBackgroundArt(th) {
    var theme = th || 'default';
    var g;
    var i;
    var x;

    if (theme === 'pad') {
      g = ctx.createLinearGradient(0, 0, 0, FLOOR);
      g.addColorStop(0, '#0e1a36');
      g.addColorStop(0.3, '#2c2c4e');
      g.addColorStop(0.45, '#3a3a62');
      g.addColorStop(0.72, '#9a5a62');
      g.addColorStop(1, '#e8a066');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, FLOOR + GROUND_H);

      for (i = 0; i < 26; i++) {
        var sx = ((i * 83 + 23) % 331) / 331 * W;
        var sy = ((i * 41 + 7) % 240) + 4;
        ctx.fillStyle = 'rgba(255,240,210,0.32)';
        ctx.beginPath();
        ctx.arc(sx, sy, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ocean and distant shoreline.
      ctx.fillStyle = 'rgba(30,48,76,0.85)';
      ctx.fillRect(0, FLOOR - 54, W, 54);
      ctx.strokeStyle = 'rgba(255,200,150,0.18)';
      ctx.lineWidth = 1.5;
      for (i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(0, FLOOR - 48 + i * 10);
        ctx.lineTo(W, FLOOR - 50 + i * 10);
        ctx.stroke();
      }

      // Launch tower.
      ctx.strokeStyle = 'rgba(22,26,34,0.9)';
      ctx.lineWidth = 3;
      var tw = W * 0.18;
      ctx.beginPath();
      ctx.moveTo(tw, FLOOR - 54);
      ctx.lineTo(tw, 120);
      ctx.moveTo(tw + 26, FLOOR - 54);
      ctx.lineTo(tw + 26, 120);
      for (i = 0; i < 7; i++) {
        ctx.moveTo(tw, 140 + i * 36);
        ctx.lineTo(tw + 26, 164 + i * 36);
      }
      ctx.stroke();

      // Odyssey 9 on the pad (flame lives in drawStoryBackgroundLive).
      var rx = W * 0.64;
      var ry = FLOOR - 54;
      ctx.fillStyle = '#e8e4dc';
      rr(rx - 13, ry - 176, 26, 176, 10);
      ctx.fill();
      ctx.strokeStyle = '#2a2a32';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#c94a3a';
      rr(rx - 13, ry - 132, 26, 24, 3);
      ctx.fill();
      ctx.fillStyle = '#3a3a44';
      ctx.beginPath();
      ctx.moveTo(rx - 8, ry - 176);
      ctx.lineTo(rx, ry - 198);
      ctx.lineTo(rx + 8, ry - 176);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255,220,170,0.16)';
      ctx.beginPath();
      ctx.ellipse(W * 0.3, FLOOR - 90, 90, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme === 'cabin' || theme === 'alarm') {
      var alarm = theme === 'alarm';
      g = ctx.createLinearGradient(0, 0, 0, FLOOR);
      g.addColorStop(0, alarm ? '#1e0a0c' : '#221609');
      g.addColorStop(0.6, alarm ? '#3a1012' : '#3a2a18');
      g.addColorStop(1, alarm ? '#2a0a0c' : '#241708');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, FLOOR + GROUND_H);

      // Wall panels (seams; the slow scroll highlight lives in Live).
      ctx.strokeStyle = alarm ? 'rgba(255,120,100,0.10)' : 'rgba(255,220,170,0.10)';
      ctx.lineWidth = 2;
      for (x = 0; x < W + 60; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, FLOOR);
        ctx.stroke();
      }
      for (i = 1; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * FLOOR / 5);
        ctx.lineTo(W, i * FLOOR / 5);
        ctx.stroke();
      }
      // Panel frame bevel: lit top edge, dark bottom edge.
      ctx.strokeStyle = alarm ? 'rgba(255,150,120,0.16)' : 'rgba(255,230,180,0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(W, 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.moveTo(0, FLOOR - 2);
      ctx.lineTo(W, FLOOR - 2);
      ctx.stroke();

      // Round window with Jupiter.
      var wx = W * 0.72;
      var wy = FLOOR * 0.34;
      var wr = Math.min(78, W * 0.2);
      ctx.save();
      ctx.beginPath();
      ctx.arc(wx, wy, wr, 0, Math.PI * 2);
      ctx.clip();
      var wg = ctx.createLinearGradient(wx - wr, wy - wr, wx + wr, wy + wr);
      wg.addColorStop(0, '#5a2a22');
      wg.addColorStop(0.45, '#c98a5a');
      wg.addColorStop(1, '#e8c89a');
      ctx.fillStyle = wg;
      ctx.fillRect(wx - wr, wy - wr, wr * 2, wr * 2);
      ctx.fillStyle = 'rgba(150,60,45,0.35)';
      for (i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.ellipse(wx, wy + i * wr * 0.34, wr * 1.2, wr * 0.09, 0.05, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#b84a3a';
      ctx.beginPath();
      ctx.ellipse(wx + wr * 0.2, wy + wr * 0.25, wr * 0.28, wr * 0.18, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Bevelled window frame: bright inner lip + deep outer rim.
      ctx.strokeStyle = alarm ? 'rgba(255,180,140,0.5)' : 'rgba(255,230,190,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(wx, wy, wr + 1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = alarm ? '#a84a3a' : '#6a5a3a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(wx, wy, wr + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(wx, wy, wr + 8, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();

      // Conduits.
      ctx.strokeStyle = 'rgba(180,140,90,0.35)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(0, FLOOR * 0.72);
      ctx.lineTo(W, FLOOR * 0.72);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,220,170,0.18)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, FLOOR * 0.72 - 3);
      ctx.lineTo(W, FLOOR * 0.72 - 3);
      ctx.stroke();
    } else if (theme === 'storm') {
      g = ctx.createLinearGradient(0, 0, 0, FLOOR);
      g.addColorStop(0, '#080e18');
      g.addColorStop(0.55, '#1a2a3e');
      g.addColorStop(1, '#2e4258');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, FLOOR + GROUND_H);
    } else if (theme === 'wreck') {
      g = ctx.createLinearGradient(0, 0, 0, FLOOR);
      g.addColorStop(0, '#080608');
      g.addColorStop(0.65, '#1a100c');
      g.addColorStop(1, '#2a1812');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, FLOOR + GROUND_H);

      ctx.fillStyle = 'rgba(255,238,210,0.4)';
      for (i = 0; i < 18; i++) {
        var stx = ((i * 71 + 13) % 337) / 337 * W;
        var sty = ((i * 43 + 9) % 260) + 6;
        ctx.beginPath();
        ctx.arc(stx, sty, 0.7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Torn hull plates with lit top edges.
      ctx.fillStyle = 'rgba(40,26,20,0.9)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(W * 0.34, 0);
      ctx.lineTo(W * 0.26, 90);
      ctx.lineTo(W * 0.36, 150);
      ctx.lineTo(0, 196);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,180,0.18)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(W * 0.34, 0);
      ctx.lineTo(W * 0.26, 90);
      ctx.lineTo(W * 0.36, 150);
      ctx.stroke();
      ctx.fillStyle = 'rgba(30,20,16,0.85)';
      ctx.beginPath();
      ctx.moveTo(W, FLOOR);
      ctx.lineTo(W, FLOOR - 210);
      ctx.lineTo(W * 0.82, FLOOR - 150);
      ctx.lineTo(W * 0.9, FLOOR - 60);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,180,0.14)';
      ctx.beginPath();
      ctx.moveTo(W, FLOOR - 210);
      ctx.lineTo(W * 0.82, FLOOR - 150);
      ctx.lineTo(W * 0.9, FLOOR - 60);
      ctx.stroke();
    } else if (theme === 'ice') {
      g = ctx.createLinearGradient(0, 0, 0, FLOOR);
      g.addColorStop(0, '#061422');
      g.addColorStop(0.55, '#123246');
      g.addColorStop(1, '#2a6078');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, FLOOR + GROUND_H);

      for (i = 0; i < 24; i++) {
        var ix = ((i * 67 + 11) % 331) / 331 * W;
        var iy = ((i * 39 + 5) % 250) + 4;
        ctx.fillStyle = 'rgba(210,245,255,0.3)';
        ctx.beginPath();
        ctx.arc(ix, iy, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      drawMoon(W * 0.2, 98, 26, '#d8f0ff', '#5a8aa8');

      // Ice cliffs.
      ctx.fillStyle = 'rgba(70,130,158,0.5)';
      ctx.beginPath();
      ctx.moveTo(0, FLOOR);
      ctx.lineTo(0, FLOOR - 180);
      ctx.lineTo(W * 0.14, FLOOR - 230);
      ctx.lineTo(W * 0.26, FLOOR - 120);
      ctx.lineTo(W * 0.34, FLOOR);
      ctx.closePath();
      ctx.fill();
      drawLitPolygon(
        [[0, FLOOR - 180], [W * 0.14, FLOOR - 230], [W * 0.26, FLOOR - 120]],
        'rgba(210,244,255,0.28)', 'rgba(120,180,205,0.12)', 'rgba(30,70,95,0.3)',
        'rgba(220,250,255,0.5)', 'rgba(20,50,75,0.45)');
      ctx.fillStyle = 'rgba(50,100,128,0.55)';
      ctx.beginPath();
      ctx.moveTo(W, FLOOR);
      ctx.lineTo(W, FLOOR - 160);
      ctx.lineTo(W * 0.84, FLOOR - 210);
      ctx.lineTo(W * 0.74, FLOOR - 96);
      ctx.lineTo(W * 0.68, FLOOR);
      ctx.closePath();
      ctx.fill();
      drawLitPolygon(
        [[W, FLOOR - 160], [W * 0.84, FLOOR - 210], [W * 0.74, FLOOR - 96]],
        'rgba(200,240,255,0.22)', 'rgba(110,165,190,0.1)', 'rgba(24,60,85,0.3)',
        'rgba(215,248,255,0.45)', 'rgba(18,48,70,0.45)');

      ctx.strokeStyle = 'rgba(200,245,255,0.2)';
      ctx.lineWidth = 1.5;
      for (i = 0; i < 6; i++) {
        var cxx = W * (0.08 + i * 0.15);
        ctx.beginPath();
        ctx.moveTo(cxx, FLOOR - 40);
        ctx.lineTo(cxx + 12, FLOOR - 90);
        ctx.lineTo(cxx - 6, FLOOR - 130);
        ctx.stroke();
      }
    } else if (theme === 'bridge') {
      g = ctx.createLinearGradient(0, 0, 0, FLOOR);
      g.addColorStop(0, '#050c0e');
      g.addColorStop(0.5, '#0e2224');
      g.addColorStop(1, '#163a36');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, FLOOR + GROUND_H);

      ctx.fillStyle = 'rgba(220,250,240,0.4)';
      for (i = 0; i < 26; i++) {
        var bx = ((i * 61 + 17) % 331) / 331 * W;
        var by = ((i * 47 + 3) % 220) + 6;
        ctx.beginPath();
        ctx.arc(bx, by, 0.7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cockpit window frame: lit top edge + dark underside.
      ctx.strokeStyle = 'rgba(150,210,190,0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-4, 68);
      ctx.lineTo(W * 0.22, 68);
      ctx.lineTo(W * 0.3, -4);
      ctx.moveTo(W + 4, 68);
      ctx.lineTo(W * 0.78, 68);
      ctx.lineTo(W * 0.7, -4);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(90,150,135,0.5)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(0, 70);
      ctx.lineTo(W * 0.22, 70);
      ctx.lineTo(W * 0.3, 0);
      ctx.moveTo(W, 70);
      ctx.lineTo(W * 0.78, 70);
      ctx.lineTo(W * 0.7, 0);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 76);
      ctx.lineTo(W * 0.22, 76);
      ctx.moveTo(W, 76);
      ctx.lineTo(W * 0.78, 76);
      ctx.stroke();

      // Console arc at the bottom.
      ctx.fillStyle = 'rgba(12,30,28,0.92)';
      ctx.beginPath();
      ctx.ellipse(W / 2, FLOOR + 30, W * 0.75, 130, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,220,190,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(W / 2, FLOOR + 30, W * 0.75, 130, 0, Math.PI, Math.PI * 2);
      ctx.stroke();

      // Screens (live glow + graphs in drawStoryBackgroundLive).
      for (i = 0; i < 3; i++) {
        var scx = W * (0.22 + i * 0.28);
        var scy = FLOOR - 86;
        ctx.fillStyle = 'rgba(60,180,150,0.14)';
        rr(scx - 26, scy - 18, 52, 34, 4);
        ctx.fill();
        ctx.strokeStyle = 'rgba(130,240,210,0.5)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    } else if (theme === 'deep') {
      g = ctx.createLinearGradient(0, 0, 0, FLOOR);
      g.addColorStop(0, '#090105');
      g.addColorStop(0.34, '#21040b');
      g.addColorStop(0.66, '#4c0e18');
      g.addColorStop(1, '#7c2224');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, FLOOR + GROUND_H);
    } else if (theme === 'earth') {
      g = ctx.createLinearGradient(0, 0, 0, FLOOR);
      g.addColorStop(0, '#040814');
      g.addColorStop(0.7, '#0a1830');
      g.addColorStop(1, '#16284a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, FLOOR + GROUND_H);

      ctx.fillStyle = 'rgba(220,240,255,0.55)';
      for (i = 0; i < 34; i++) {
        var ex = ((i * 59 + 7) % 337) / 337 * W;
        var ey = ((i * 43 + 13) % 300) + 6;
        ctx.beginPath();
        ctx.arc(ex, ey, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Earth with drifting clouds + terminator living in drawStoryBackgroundLive.
      var earthX = W * 0.76;
      var earthY = FLOOR * 0.3;
      var earthR = Math.min(86, W * 0.24);
      var eg2 = ctx.createRadialGradient(earthX - earthR * 0.35, earthY - earthR * 0.35, 4, earthX, earthY, earthR);
      eg2.addColorStop(0, '#6ab4e8');
      eg2.addColorStop(0.55, '#2a7ab8');
      eg2.addColorStop(1, '#0a2a4a');
      ctx.fillStyle = eg2;
      ctx.beginPath();
      ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(90,180,120,0.65)';
      ctx.beginPath();
      ctx.ellipse(earthX - earthR * 0.25, earthY - earthR * 0.1, earthR * 0.36, earthR * 0.22, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(earthX + earthR * 0.3, earthY + earthR * 0.3, earthR * 0.24, earthR * 0.15, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(230,245,255,0.55)';
      ctx.beginPath();
      ctx.ellipse(earthX + earthR * 0.15, earthY - earthR * 0.35, earthR * 0.5, earthR * 0.12, 0.2, 0, Math.PI * 2);
      ctx.fill();
      // Soft night terminator on the lower-right limb.
      var term = ctx.createRadialGradient(earthX + earthR * 0.55, earthY + earthR * 0.55, earthR * 0.1, earthX, earthY, earthR * 1.15);
      term.addColorStop(0, 'rgba(4,8,20,0.55)');
      term.addColorStop(0.55, 'rgba(4,8,20,0.18)');
      term.addColorStop(1, 'rgba(4,8,20,0)');
      ctx.fillStyle = term;
      ctx.beginPath();
      ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
      ctx.fill();
    } else {
      g = ctx.createLinearGradient(0, 0, 0, FLOOR);
      g.addColorStop(0, '#120a2b');
      g.addColorStop(1, '#5e2638');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, FLOOR + GROUND_H);
    }
  }

  // P1.2: phần động của 9 theme story — vẽ mỗi frame SAU ảnh tĩnh cache,
  // KHÔNG shadowBlur, tôn trọng gfx.glow / gfx.bgDetail.
  function drawStoryBackgroundLive(th) {
    var theme = th || 'default';
    var i;
    var detail = gfx.bgDetail;

    if (theme === 'pad') {
      var rx = W * 0.64;
      var ry = FLOOR - 54;
      var flame = 0.6 + 0.4 * Math.sin(time * 12);
      ctx.fillStyle = 'rgba(255,170,70,' + (0.35 + flame * 0.3).toFixed(2) + ')';
      ctx.beginPath();
      ctx.moveTo(rx - 9, ry);
      ctx.lineTo(rx, ry + 26 + flame * 18);
      ctx.lineTo(rx + 9, ry);
      ctx.closePath();
      ctx.fill();
      drawGlow('amber', rx, ry + 8, 52, 0.45);
      drawGlow('amber', rx, ry - 24, 26, 0.3 + flame * 0.2);
      for (i = 0; i < 5; i++) {
        var skx = (i * 191 + 37) % W;
        var ska = 0.06 + 0.1 * Math.abs(Math.sin(time * 2.2 + i));
        ctx.strokeStyle = 'rgba(255,215,160,' + ska.toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(skx, FLOOR - 44 + i * 9);
        ctx.lineTo(skx + 60, FLOOR - 46 + i * 9);
        ctx.stroke();
      }
    } else if (theme === 'cabin' || theme === 'alarm') {
      ctx.strokeStyle = theme === 'alarm' ? 'rgba(255,150,120,0.14)' : 'rgba(255,230,180,0.13)';
      ctx.lineWidth = 1.5;
      for (i = 0; i < 4; i++) {
        var px = ((i * 163 + groundScroll * 0.08) % (W + 60)) - 30;
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, FLOOR);
        ctx.stroke();
      }
      var wx = W * 0.72;
      var wy = FLOOR * 0.34;
      var wr = Math.min(78, W * 0.2);
      ctx.save();
      ctx.beginPath();
      ctx.arc(wx, wy, wr - 4, 0, Math.PI * 2);
      ctx.clip();
      for (i = 0; i < 8; i++) {
        var stx = wx - wr + ((i * 71 + time * 9) % (wr * 2 + 10));
        var sty = wy - wr + ((i * 47 + 11) % (wr * 2));
        ctx.fillStyle = 'rgba(255,244,220,' + (0.25 + 0.4 * Math.abs(Math.sin(time * 1.3 + i))).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(stx, sty, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      if (theme === 'alarm') {
        var blink = 0.35 + 0.65 * Math.abs(Math.sin(time * 5));
        for (i = 0; i < 3; i++) {
          var ax = W * (0.16 + i * 0.32);
          drawGlow('dangerRed', ax, 54, 46, blink * 0.5);
          ctx.fillStyle = 'rgba(220,60,45,' + (blink * 0.14).toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(ax, 54);
          ctx.lineTo(ax - 60, 150);
          ctx.lineTo(ax + 60, 150);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = 'rgba(220,60,45,' + (blink * 0.8).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(ax, 54, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (theme === 'storm') {
      var flash = Math.max(0, Math.sin(time * 1.7) - 0.93) * 8;
      if (flash > 0) {
        ctx.fillStyle = 'rgba(220,235,255,' + Math.min(0.5, flash).toFixed(2) + ')';
        ctx.fillRect(0, 0, W, FLOOR);
      }
      ctx.fillStyle = 'rgba(120,150,180,0.16)';
      for (i = 0; i < 5; i++) {
        var cx1 = ((i * 149 + groundScroll * 0.14) % (W + 160)) - 80;
        ctx.beginPath();
        ctx.ellipse(cx1, 96 + (i % 3) * 62, 74, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(140,168,196,0.14)';
      for (i = 0; i < 4; i++) {
        var cx2 = ((i * 197 + 61 + groundScroll * 0.26) % (W + 160)) - 80;
        ctx.beginPath();
        ctx.ellipse(cx2, 170 + (i % 2) * 74, 60, 14, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(190,220,255,0.25)';
      ctx.lineWidth = 1.5;
      for (i = 0; i < 22; i++) {
        var rxp = ((i * 53 + groundScroll * 0.6) % (W + 80)) - 40;
        var ryp = 40 + ((i * 37) % FLOOR);
        ctx.beginPath();
        ctx.moveTo(rxp, ryp);
        ctx.lineTo(rxp - 8, ryp + 22);
        ctx.stroke();
      }
      if (gfx.glow > 0 && Math.sin(time * 1.7) > 0.7) {
        var lx = W * 0.78;
        drawElectricArc(lx, 0, lx - 10, 164, 5, 12, 4.2, 'rgba(240,248,255,0.85)', 'rgba(150,190,255,0.35)', 2.5);
        drawElectricArc(lx - 10, 92, lx - 60, 160, 3, 8, 9.1, 'rgba(240,248,255,0.6)', 'rgba(150,190,255,0.25)', 1.5);
      }
    } else if (theme === 'wreck') {
      var eb = 0.3 + 0.7 * Math.abs(Math.sin(time * 2.2));
      for (i = 0; i < 2; i++) {
        var ex2 = W * (0.2 + i * 0.6);
        drawGlow('dangerRed', ex2, 70 + i * 20, 34, eb * 0.4);
        ctx.fillStyle = 'rgba(220,50,40,' + (eb * 0.55).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(ex2, 70 + i * 20, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      var dx = (W * 0.66 + Math.sin(time * 0.6) * 12) - (groundScroll * 0.05) % W;
      ctx.strokeStyle = 'rgba(200,190,170,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dx, FLOOR * 0.55, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(dx + 20, FLOOR * 0.66, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(dx - 30, FLOOR * 0.4 + Math.sin(time * 0.45) * 8, 4, 0, Math.PI * 2);
      ctx.stroke();
      if (gfx.glow > 0) {
        drawElectricArc(W * 0.3, 92, W * 0.36, 148, 3, 7,
          2.3 + Math.floor(time * 3) * 0.7, 'rgba(255,240,200,0.8)', 'rgba(255,190,110,0.35)', 1.5);
      }
    } else if (theme === 'ice') {
      if (detail >= 1) {
        drawGlow('cyan', W * 0.3, 46 + Math.sin(time * 0.6) * 10, 130, 0.2);
        drawGlow('violet', W * 0.68, 60 + Math.sin(time * 0.5 + 2) * 12, 150, 0.22);
      }
      ctx.strokeStyle = 'rgba(200,245,255,0.3)';
      ctx.lineWidth = 1.4;
      for (i = 0; i < 3; i++) {
        ctx.beginPath();
        var ay = 34 + i * 16;
        for (var ax2 = -10; ax2 <= W + 10; ax2 += 16) {
          var ay2 = ay + Math.sin(ax2 * 0.02 + time * (0.9 + i * 0.3) + i * 2) * 9;
          if (ax2 === -10) ctx.moveTo(ax2, ay2);
          else ctx.lineTo(ax2, ay2);
        }
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(225,248,255,0.55)';
      for (i = 0; i < 18; i++) {
        var snx = ((i * 97 + groundScroll * 0.3 + time * 26) % (W + 40)) - 20;
        var sny = ((i * 61 + time * 44) % (FLOOR + 20)) - 10;
        ctx.beginPath();
        ctx.arc(snx, sny, 0.8 + (i % 3) * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (theme === 'bridge') {
      ctx.fillStyle = 'rgba(230,255,245,0.6)';
      for (i = 0; i < 10; i++) {
        var bsx = ((i * 149 + time * 60) % (W + 30)) - 15;
        var bsy = 8 + ((i * 43 + 7) % 56);
        ctx.beginPath();
        ctx.arc(bsx, bsy, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      for (i = 0; i < 3; i++) {
        var scx = W * (0.22 + i * 0.28);
        var scy = FLOOR - 86;
        ctx.fillStyle = 'rgba(60,180,150,' + (0.12 + 0.1 * Math.abs(Math.sin(time * 2 + i))).toFixed(3) + ')';
        rr(scx - 26, scy - 18, 52, 34, 4);
        ctx.fill();
        ctx.strokeStyle = 'rgba(130,240,210,0.6)';
        ctx.lineWidth = 1.5;
        if (i === 1) {
          var rang = time * 2.1;
          ctx.beginPath();
          ctx.moveTo(scx, scy);
          ctx.lineTo(scx + Math.cos(rang) * 14, scy + Math.sin(rang) * 10);
          ctx.stroke();
        } else {
          var gy = scy + 4 + Math.sin(time * 3.4 + i * 1.7) * 8;
          ctx.beginPath();
          ctx.moveTo(scx - 20, gy);
          ctx.lineTo(scx - 6, gy - Math.cos(time * 2.6 + i) * 7);
          ctx.lineTo(scx + 8, gy + 3);
          ctx.lineTo(scx + 20, gy - 9);
          ctx.stroke();
        }
      }
      var tlx = (time * 90) % (W + 120) - 60;
      ctx.strokeStyle = 'rgba(126,232,255,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tlx, 66);
      ctx.lineTo(tlx + 46, 66);
      ctx.stroke();
    } else if (theme === 'deep') {
      ctx.fillStyle = 'rgba(160,40,40,0.14)';
      for (i = 0; i < 5; i++) {
        var dcx = ((i * 149 + time * 8 + groundScroll * 0.1) % (W + 180)) - 90;
        ctx.beginPath();
        ctx.ellipse(dcx, 100 + (i * 61) % (FLOOR - 160), 96, 26, 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(140,26,30,0.14)';
      for (i = 0; i < 4; i++) {
        var dcx2 = ((i * 199 + 71 + time * 12 + groundScroll * 0.2) % (W + 180)) - 90;
        ctx.beginPath();
        ctx.ellipse(dcx2, 190 + (i * 83) % (FLOOR - 220), 78, 20, -0.12, 0, Math.PI * 2);
        ctx.fill();
      }
      drawGlow('dangerRed', W / 2, FLOOR - 16, 140, 0.3 + 0.25 * Math.sin(time * 0.7));
      ctx.fillStyle = 'rgba(255,150,120,' + (0.14 + 0.08 * Math.sin(time * 0.7)).toFixed(3) + ')';
      ctx.beginPath();
      ctx.ellipse(W / 2, FLOOR - 26, 70, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,180,150,0.35)';
      for (i = 0; i < 16; i++) {
        var px2 = ((i * 73 + time * 14) % (W + 60)) - 30;
        var py2 = FLOOR - 20 - ((i * 41 + 20 + time * 22) % (FLOOR - 80));
        ctx.beginPath();
        ctx.arc(px2, py2, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (theme === 'earth') {
      var earthX = W * 0.76;
      var earthY = FLOOR * 0.3;
      var earthR = Math.min(86, W * 0.24);
      drawGlow('cyan', earthX, earthY, earthR * 1.38, 0.42);
      ctx.save();
      ctx.beginPath();
      ctx.arc(earthX, earthY, earthR - 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = 'rgba(235,248,255,0.4)';
      for (i = 0; i < 3; i++) {
        var cly = earthY - earthR * 0.5 + i * earthR * 0.5;
        var clx = earthX - earthR + ((i * 97 + time * 14) % (earthR * 2 + 40)) - 20;
        ctx.beginPath();
        ctx.ellipse(clx, cly, earthR * 0.55, earthR * 0.1, 0.06, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawGlow('gold', W * 0.2, FLOOR - 8, 120, 0.22 + 0.08 * Math.sin(time * 0.9));
    }

    if (detail >= 2) {
      // Drifting dust / light motes give each story backdrop a sense of speed.
      for (i = 0; i < 12; i++) {
        var mx = ((i * 97 + 31) % 353) / 353 * (W + 40) - 20 - (groundScroll * (0.08 + (i % 3) * 0.04)) % 80;
        if (mx < -20) mx += W + 40;
        var my = ((i * 59 + 23) % 480) + 40 + Math.sin(time * 0.7 + i) * 10;
        var ma = 0.10 + 0.18 * Math.abs(Math.sin(time * (1.1 + (i % 4) * 0.25) + i));
        ctx.fillStyle = 'rgba(255,236,200,' + ma.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(mx, my, 0.9 + (i % 3) * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Soft Jupiter aurora ribbon over every story sky.
    if (detail >= 1) {
      ctx.beginPath();
      var rY = 64;
      ctx.moveTo(-12, rY);
      for (var rx2 = -12; rx2 <= W + 12; rx2 += 18) {
        ctx.lineTo(rx2, rY + Math.sin(rx2 * 0.012 + time * 0.18) * 13);
      }
      for (var rx3 = W + 12; rx3 >= -12; rx3 -= 18) {
        ctx.lineTo(rx3, rY + 24 + Math.sin(rx3 * 0.014 + 1.3 + time * 0.22) * 15);
      }
      ctx.closePath();
      var rag = ctx.createLinearGradient(0, rY - 14, 0, rY + 38);
      var raA = 0.07 + 0.05 * Math.sin(time * 0.5);
      rag.addColorStop(0, 'rgba(120,220,190,0)');
      rag.addColorStop(0.5, 'rgba(150,190,230,' + raA.toFixed(3) + ')');
      rag.addColorStop(1, 'rgba(170,130,230,0)');
      ctx.fillStyle = rag;
      ctx.fill();
    }
  }

  function drawCameo(kind, x, y, sc, alpha) {
    var suit = '#d8c8a8';
    var accent = '#c94a3a';
    var name = 'O ALGO';
    if (kind === 'caseoh') { suit = '#d88a3a'; accent = '#8a4a12'; name = 'CASEOH'; }
    else if (kind === 'speed') { suit = '#c94a3a'; accent = '#ffe066'; name = 'ISHOWSPEED'; }
    else if (kind === 'joe') { suit = '#e8e8e0'; accent = '#4a6a9a'; name = 'JOE'; }
    else if (kind === 'kreek') { suit = '#4a9a6a'; accent = '#b8e8d8'; name = 'KREEKCRAFT'; }

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(sc, sc);

    // Backpack.
    ctx.fillStyle = 'rgba(40,40,44,0.9)';
    rr(-22, -20, 16, 42, 5);
    ctx.fill();

    // Legs.
    ctx.fillStyle = '#b8b0a0';
    rr(-12, 26, 9, 34, 3);
    ctx.fill();
    rr(3, 26, 9, 34, 3);
    ctx.fill();

    // Torso.
    ctx.fillStyle = suit;
    rr(-18, -24, 36, 54, 9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,24,20,0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Arms.
    ctx.fillStyle = suit;
    rr(-26, -16, 9, 40, 4);
    ctx.fill();
    rr(17, -16, 9, 40, 4);
    ctx.fill();

    // Chest panel.
    ctx.fillStyle = 'rgba(60,50,40,0.65)';
    rr(-9, -14, 18, 12, 3);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(-3, -8, 2, 0, Math.PI * 2);
    ctx.arc(3, -8, 2, 0, Math.PI * 2);
    ctx.fill();

    // Helmet and visor.
    ctx.fillStyle = 'rgba(230,235,240,0.95)';
    ctx.beginPath();
    ctx.arc(0, -38, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(30,50,70,0.9)';
    ctx.beginPath();
    ctx.arc(0, -38, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(150,210,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(-4, -42, 5, 3, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // O Algo scarf.
    if (kind === 'oalgo') {
      ctx.fillStyle = accent;
      rr(-13, -25, 26, 7, 3);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(10, -20);
      ctx.quadraticCurveTo(24, -8 + Math.sin(time * 2) * 3, 20, 14);
      ctx.lineTo(14, 12);
      ctx.quadraticCurveTo(16, -4, 4, -14);
      ctx.closePath();
      ctx.fill();
    } else if (kind === 'joe') {
      ctx.strokeStyle = 'rgba(40,50,70,0.9)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(-5, -38, 5, 0, Math.PI * 2);
      ctx.arc(5, -38, 5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (kind === 'speed') {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -38, 18, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = alpha * 0.9;
    drawText(name, x, y + 72 * sc, 7, '#ffe9b0', 'rgba(40,20,10,0.75)');
    ctx.restore();
  }

