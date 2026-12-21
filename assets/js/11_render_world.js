// Jupiter Bird 2011 — 11_render_world (Phase 10 modularize; ex assets/index.html)
'use strict';

  function drawText(str, x, y, size, fill, stroke, align) {
    str = tr(str);
    ctx.font = '900 ' + size + 'px "Arial Black", "Trebuchet MS", Arial, sans-serif';
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    if (stroke) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(2, size * 0.14);
      ctx.strokeStyle = stroke;
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = fill || '#fff';
    ctx.fillText(str, x, y);
  }

  function wrapText(str, maxW, size) {
    ctx.font = '900 ' + size + 'px "Arial Black", "Trebuchet MS", Arial, sans-serif';
    var words = str.split(' ');
    var lines = [];
    var cur = '';
    for (var i = 0; i < words.length; i++) {
      var test = cur ? cur + ' ' + words[i] : words[i];
      if (cur && ctx.measureText(test).width > maxW) {
        lines.push(cur);
        cur = words[i];
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function rr(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawSpeedlines() {
    ctx.save();
    ctx.strokeStyle = '#fff2d6';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (var i = 0; i < 8; i++) {
      var len = 24 + (i % 3) * 18;
      var y = ((i * 97 - time * 1100) % (H + 40) + (H + 40)) % (H + 40) - 20;
      ctx.globalAlpha = 0.10 + (i % 3) * 0.06;
      ctx.beginPath();
      if (i % 2) {
        ctx.moveTo(2, y);
        ctx.lineTo(2 + len, y + 3);
        ctx.moveTo(W - 2, y + 8);
        ctx.lineTo(W - 2 - len, y + 11);
      } else {
        ctx.moveTo(2, y + 6);
        ctx.lineTo(2 + len, y + 3);
        ctx.moveTo(W - 2, y + 2);
        ctx.lineTo(W - 2 - len, y + 5);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSky() {
    var g = ctx.createLinearGradient(0, 0, 0, FLOOR);
    g.addColorStop(0, '#120a2b');
    g.addColorStop(0.28, '#2c1438');
    g.addColorStop(0.55, '#5e2638');
    g.addColorStop(0.78, '#a8543c');
    g.addColorStop(1, '#df9a58');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    drawMoon(W * 0.16, 94, 9, '#efc66c', '#8f5a24');
    drawMoon(W * 0.87, 132, 6, '#ded6c4', '#746d63');

    drawBand(118, 34, 'rgba(255,222,168,0.20)', 5, 0.2);
    drawBand(158, 46, 'rgba(146,66,58,0.16)', 8, 1.4);
    drawBand(206, 28, 'rgba(255,236,190,0.16)', 5, 2.3);
    drawBand(240, 54, 'rgba(162,74,58,0.15)', 9, 0.7);
    drawBand(300, 30, 'rgba(255,218,160,0.13)', 6, 1.9);
    drawBand(336, 58, 'rgba(130,56,54,0.13)', 10, 2.8);
    drawBand(400, 42, 'rgba(255,210,150,0.12)', 7, 0.4);
    drawBand(448, 66, 'rgba(150,62,50,0.14)', 11, 1.1);

    var haze = ctx.createLinearGradient(0, FLOOR - 150, 0, FLOOR);
    haze.addColorStop(0, 'rgba(240,160,90,0)');
    haze.addColorStop(1, 'rgba(245,178,104,0.28)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, FLOOR - 150, W, 150);
  }

  // Live sky layer drawn over the cached backdrop: twinkling stars, a
  // shooting star every ~10s, the pulsing Great Red Spot and horizon warmth.
  function drawSkyLive() {
    for (var i = 0; i < 34; i++) {
      var sx = ((i * 73 + 19) % 337) / 337 * W;
      var sy = ((i * 47 + 11) % 190) + 8;
      var tw = 0.5 + 0.5 * Math.sin(time * (1.2 + (i % 4) * 0.35) + i * 2.1);
      ctx.fillStyle = 'rgba(255,238,205,' + (0.16 + tw * 0.55).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(sx, sy, 0.7 + (i % 3) * 0.5, 0, Math.PI * 2);
      ctx.fill();
      if (i % 9 === 0) {
        // Larger four-point sparkle on 20% of stars.
        var sp = 2.2 + tw * 2.2;
        ctx.strokeStyle = 'rgba(255,246,222,' + (0.25 + tw * 0.45).toFixed(2) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx - sp, sy); ctx.lineTo(sx + sp, sy);
        ctx.moveTo(sx, sy - sp); ctx.lineTo(sx, sy + sp);
        ctx.stroke();
      }
    }
    // Deterministic shooting star every ~11s.
    var cycle = time % 11;
    if (cycle < 0.7) {
      var sk = cycle / 0.7;
      var shx = W * (0.18 + sk * 0.5);
      var shy = 40 + sk * 70;
      ctx.strokeStyle = 'rgba(255,244,220,' + (1 - sk).toFixed(2) + ')';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(shx, shy);
      ctx.lineTo(shx - 26, shy - 16);
      ctx.stroke();
    }
    drawGreatRedSpot();
    var warm = 0.5 + 0.5 * Math.sin(time * 0.8);
    var hz = ctx.createLinearGradient(0, FLOOR - 120, 0, FLOOR);
    hz.addColorStop(0, 'rgba(240,160,90,0)');
    hz.addColorStop(1, 'rgba(248,184,110,' + (0.10 + warm * 0.08).toFixed(3) + ')');
    ctx.fillStyle = hz;
    ctx.fillRect(0, FLOOR - 120, W, 120);
    if (gfx.bgDetail >= 2) {
      for (var di = 0; di < DUST_POOL.length; di++) {
        var dp = DUST_POOL[di];
        var dx = ((dp.x + time * dp.vx) % (W + 20) + (W + 20)) % (W + 20) - 10;
        var dy = ((dp.y + Math.sin(time * 0.5 + dp.ph) * 8) % FLOOR + FLOOR) % FLOOR;
        ctx.fillStyle = 'rgba(255,232,190,' + (0.16 + 0.22 * (0.5 + 0.5 * Math.sin(time * 0.9 + dp.ph))).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(dx, dy, dp.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  var DUST_POOL = [];
  for (var dpi = 0; dpi < 18; dpi++) {
    DUST_POOL.push({
      x: (dpi * 71 + 13) % 331,
      y: (dpi * 53 + 29) % 520 + 20,
      vx: 4 + (dpi % 5) * 2.5,
      r: 0.7 + (dpi % 3) * 0.45,
      ph: dpi * 1.7
    });
  }

  function drawBand(y, h, color, amp, phase) {
    ctx.beginPath();
    ctx.moveTo(-12, y);
    for (var x = -12; x <= W + 12; x += 14) {
      ctx.lineTo(x, y + Math.sin(x * 0.018 + phase + time * 0.12) * amp);
    }
    ctx.lineTo(W + 12, y + h);
    for (var x2 = W + 12; x2 >= -12; x2 -= 14) {
      ctx.lineTo(x2, y + h + Math.sin(x2 * 0.018 + phase + 1.2 + time * 0.12) * amp);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawMoon(x, y, r, light, dark) {
    var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.15, x, y, r);
    g.addColorStop(0, light);
    g.addColorStop(1, dark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(35,18,45,0.22)';
    ctx.beginPath();
    ctx.arc(x - r * 0.35, y - r * 0.2, r * 0.16, 0, Math.PI * 2);
    ctx.arc(x + r * 0.2, y + r * 0.35, r * 0.11, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawGreatRedSpot() {
    var gx = W * 0.77 + Math.sin(time * 0.18) * 4;
    var gy = 300;
    var grx = Math.min(56, W * 0.17);
    var gry = grx * 0.62;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(-0.12);

    ctx.fillStyle = 'rgba(250,206,150,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 0, grx * 1.22, gry * 1.25, 0, 0, Math.PI * 2);
    ctx.fill();

    var g = ctx.createRadialGradient(-grx * 0.2, -gry * 0.2, 2, 0, 0, grx);
    g.addColorStop(0, '#e2785a');
    g.addColorStop(0.55, '#c04a3c');
    g.addColorStop(1, 'rgba(120,38,42,0.15)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, grx, gry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(time * 0.18);
    ctx.strokeStyle = 'rgba(255,196,140,0.45)';
    ctx.lineWidth = 2;
    for (var i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, grx * (0.2 + i * 0.2), gry * (0.2 + i * 0.2), 0.25, 0.3, Math.PI * 1.6);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCloud(c) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.s, c.s);
    // Belly shadow (cool violet) under the warm sunlit rain-cloud.
    var belly = ctx.createLinearGradient(0, -14, 0, 14);
    belly.addColorStop(0, 'rgba(255,232,196,0.30)');
    belly.addColorStop(0.55, 'rgba(210,160,150,0.18)');
    belly.addColorStop(1, 'rgba(96,54,84,0.20)');
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 8, 0, 0, Math.PI * 2);
    ctx.ellipse(26, -4, 30, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(54, 2, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Warm rim light along the top edge.
    ctx.strokeStyle = 'rgba(255,228,176,0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(26, -4, 29, 9, 0, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,244,214,0.16)';
    ctx.beginPath();
    ctx.ellipse(20, 6, 38, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHills() {
    // Three parallax layers with atmospheric perspective gradients.
    if (gfx.bgDetail >= 1) {
      var offBelt = (groundScroll * 0.25) % 260;
      ctx.fillStyle = 'rgba(214,150,120,0.20)';
      for (var xb = -260 - offBelt; xb < W + 260; xb += 260) {
        ctx.beginPath();
        ctx.ellipse(xb + 130, FLOOR - 84, 96, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    var gFar = ctx.createLinearGradient(0, FLOOR - 100, 0, FLOOR);
    gFar.addColorStop(0, 'rgba(196,118,92,0.72)');
    gFar.addColorStop(1, 'rgba(140,70,66,0.85)');
    var off0 = (groundScroll * 0.12) % 300;
    ctx.fillStyle = gFar;
    for (var x0 = -300 - off0; x0 < W + 300; x0 += 300) {
      ctx.beginPath();
      ctx.arc(x0 + 150, FLOOR + 46, 146, Math.PI, 0);
      ctx.fill();
    }
    var gMid = ctx.createLinearGradient(0, FLOOR - 80, 0, FLOOR);
    gMid.addColorStop(0, 'rgba(162,84,66,0.88)');
    gMid.addColorStop(1, 'rgba(110,52,52,0.92)');
    var off = (groundScroll * 0.25) % 240;
    ctx.fillStyle = gMid;
    for (var x = -240 - off; x < W + 240; x += 240) {
      ctx.beginPath();
      ctx.arc(x + 120, FLOOR + 32, 120, Math.PI, 0);
      ctx.fill();
    }
    var gNear = ctx.createLinearGradient(0, FLOOR - 60, 0, FLOOR);
    gNear.addColorStop(0, 'rgba(118,56,50,0.94)');
    gNear.addColorStop(1, 'rgba(82,36,40,0.96)');
    var off2 = (groundScroll * 0.42) % 200;
    ctx.fillStyle = gNear;
    for (var x2 = -200 - off2; x2 < W + 200; x2 += 200) {
      ctx.beginPath();
      ctx.arc(x2 + 100, FLOOR + 42, 90, Math.PI, 0);
      ctx.fill();
    }
  }

  var PIPE_THEMES = {
    default: {
      base: '#32121d', mid: '#6d3237', hi: '#8d463d', edge: '#2a0e18',
      line: 'rgba(242,178,112,0.18)', rivet: 'rgba(255,214,158,0.22)', outline: '#1b0810',
      cap: '#e3a465', capEdge: '#2a0e14', capHi: 'rgba(255,246,210,0.72)', capLo: 'rgba(120,44,38,0.45)', capArc: 'rgba(110,42,36,0.5)'
    },
    pad: {
      base: '#2a3138', mid: '#7a858e', hi: '#c2ccd4', edge: '#1a2026',
      line: 'rgba(220,238,250,0.20)', rivet: 'rgba(235,245,255,0.32)', outline: '#12181e',
      cap: '#cdd8e0', capEdge: '#1a2026', capHi: 'rgba(255,255,255,0.8)', capLo: 'rgba(90,105,120,0.45)', capArc: 'rgba(60,75,90,0.5)'
    },
    cabin: {
      base: '#3a2a18', mid: '#8a6a42', hi: '#c9a06a', edge: '#241708',
      line: 'rgba(255,220,160,0.18)', rivet: 'rgba(255,235,190,0.26)', outline: '#1a1008',
      cap: '#d8b06a', capEdge: '#2a1a0a', capHi: 'rgba(255,246,210,0.7)', capLo: 'rgba(130,90,40,0.45)', capArc: 'rgba(110,75,35,0.5)'
    },
    alarm: {
      base: '#2a0e12', mid: '#7a2a2a', hi: '#a84a3a', edge: '#1a0608',
      line: 'rgba(255,160,130,0.16)', rivet: 'rgba(255,190,160,0.24)', outline: '#120406',
      cap: '#c96a4a', capEdge: '#2a0a0a', capHi: 'rgba(255,220,190,0.7)', capLo: 'rgba(120,40,30,0.5)', capArc: 'rgba(100,30,25,0.55)'
    },
    storm: {
      base: '#161e2c', mid: '#3a4e66', hi: '#6a86a4', edge: '#0c121c',
      line: 'rgba(180,214,248,0.14)', rivet: 'rgba(200,226,255,0.24)', outline: '#0a0e16',
      cap: '#8aa8c4', capEdge: '#0e1620', capHi: 'rgba(230,244,255,0.7)', capLo: 'rgba(50,70,95,0.5)', capArc: 'rgba(40,58,80,0.5)'
    },
    wreck: {
      base: '#2a1710', mid: '#6a3a26', hi: '#9a6240', edge: '#180c06',
      line: 'rgba(255,180,120,0.12)', rivet: 'rgba(230,170,120,0.2)', outline: '#100804',
      cap: '#a06a44', capEdge: '#1a0c06', capHi: 'rgba(255,224,180,0.6)', capLo: 'rgba(90,50,30,0.5)', capArc: 'rgba(80,44,26,0.55)'
    },
    ice: {
      base: '#16303e', mid: '#3a6c84', hi: '#6aa8c4', edge: '#0c1e28',
      line: 'rgba(200,240,255,0.2)', rivet: 'rgba(220,250,255,0.3)', outline: '#08141c',
      cap: '#a8d8e8', capEdge: '#0c2028', capHi: 'rgba(240,255,255,0.8)', capLo: 'rgba(70,120,150,0.45)', capArc: 'rgba(55,100,130,0.5)'
    },
    bridge: {
      base: '#12241f', mid: '#2e5a4c', hi: '#5a967e', edge: '#0a1612',
      line: 'rgba(160,240,210,0.14)', rivet: 'rgba(190,255,230,0.24)', outline: '#06100c',
      cap: '#78b89a', capEdge: '#0a1a14', capHi: 'rgba(220,255,240,0.7)', capLo: 'rgba(40,80,65,0.5)', capArc: 'rgba(30,64,52,0.5)'
    },
    deep: {
      base: '#22060c', mid: '#6a1a24', hi: '#a83a3a', edge: '#140408',
      line: 'rgba(255,140,120,0.14)', rivet: 'rgba(255,170,150,0.22)', outline: '#0e0204',
      cap: '#b84a44', capEdge: '#200608', capHi: 'rgba(255,200,180,0.65)', capLo: 'rgba(100,26,28,0.55)', capArc: 'rgba(85,20,22,0.55)'
    },
    earth: {
      base: '#16243a', mid: '#365a86', hi: '#6a94c2', edge: '#0c1622',
      line: 'rgba(180,214,255,0.16)', rivet: 'rgba(210,232,255,0.26)', outline: '#08101a',
      cap: '#8ab4dc', capEdge: '#0a1622', capHi: 'rgba(230,244,255,0.75)', capLo: 'rgba(55,85,120,0.5)', capArc: 'rgba(45,72,104,0.5)'
    }
  };

  var GROUND_THEMES = {
    default: { bg: '#63282a', top: '#dc9a5c', hi: '#f3cb8b', mid: '#a8583a', line: 'rgba(255,196,132,0.12)' },
    pad: { bg: '#2a3038', top: '#98a4ae', hi: '#d8e2ea', mid: '#6a7682', line: 'rgba(210,230,245,0.14)' },
    cabin: { bg: '#3a2a1a', top: '#b08a5a', hi: '#e8c99a', mid: '#7a5a3a', line: 'rgba(255,220,170,0.12)' },
    alarm: { bg: '#2a0c10', top: '#a84a3a', hi: '#e8a088', mid: '#6a2420', line: 'rgba(255,160,130,0.12)' },
    storm: { bg: '#18202c', top: '#6a7f9a', hi: '#bcd0e8', mid: '#44546a', line: 'rgba(180,210,240,0.12)' },
    wreck: { bg: '#2a1a12', top: '#9a6a4a', hi: '#d6a878', mid: '#5a3a28', line: 'rgba(255,190,140,0.10)' },
    ice: { bg: '#16303e', top: '#8ac8e0', hi: '#d8f4ff', mid: '#3e7288', line: 'rgba(210,245,255,0.16)' },
    bridge: { bg: '#12241f', top: '#6ab0a0', hi: '#b8e8d8', mid: '#2e5a4c', line: 'rgba(180,245,220,0.12)' },
    deep: { bg: '#22060c', top: '#b03a3a', hi: '#ff9a86', mid: '#641a20', line: 'rgba(255,150,130,0.10)' },
    earth: { bg: '#16243a', top: '#7aa0d0', hi: '#c8e0ff', mid: '#3a5a84', line: 'rgba(190,220,255,0.14)' }
  };

  function drawPipeBody(x, y, w, h, th) {
    if (h <= 0) return;
    var P = PIPE_THEMES[th] || PIPE_THEMES.default;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    var g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, P.base);
    g.addColorStop(0.42, P.mid);
    g.addColorStop(0.7, P.hi);
    g.addColorStop(1, P.edge);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);

    for (var yy = y + 12; yy < y + h; yy += 32) {
      ctx.fillStyle = P.line;
      ctx.beginPath();
      ctx.moveTo(x + 3, yy);
      for (var xx = x + 3; xx <= x + w - 3; xx += 10) {
        ctx.lineTo(xx, yy + Math.sin(xx * 0.09 + yy * 0.05) * 2.5);
      }
      ctx.lineTo(x + w - 3, yy + 5);
      ctx.lineTo(x + 3, yy + 5);
      ctx.closePath();
      ctx.fill();
    }

    ctx.strokeStyle = P.rivet;
    ctx.lineWidth = 2;
    for (var sy = y + 28; sy < y + h - 20; sy += 68) {
      ctx.beginPath();
      ctx.arc(x + w * 0.5, sy, 13, 0.25, 2.7);
      ctx.stroke();
      // Rivets: bright pixel up-left, dark pixel down-right.
      for (var rvI = 0; rvI < 2; rvI++) {
        var rvx = x + w * (rvI ? 0.2 : 0.8);
        ctx.fillStyle = P.rivet;
        ctx.beginPath();
        ctx.arc(rvx, sy, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath();
        ctx.arc(rvx - 0.8, sy - 0.8, 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath();
        ctx.arc(rvx + 0.9, sy + 0.9, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Sharp specular highlight stripe right of center.
    var spec = ctx.createLinearGradient(x + w * 0.62, 0, x + w * 0.78, 0);
    spec.addColorStop(0, 'rgba(255,255,255,0)');
    spec.addColorStop(0.5, 'rgba(255,255,255,0.34)');
    spec.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = spec;
    ctx.fillRect(x, y, w, h);

    ctx.restore();

    ctx.strokeStyle = P.outline;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  }

  function drawPipeLightning(x, y, w, h) {
    if (h <= 0) return;
    var flick = 0.25 + 0.35 * Math.abs(Math.sin(time * 6 + x * 0.08));
    ctx.lineCap = 'round';
    var stepT = Math.floor(time * 8);
    for (var ly = y + 26; ly < y + h - 36; ly += 76) {
      var lx = x + w * 0.62;
      var j1 = Math.sin(stepT * 3.1 + ly) * 3;
      var j2 = Math.cos(stepT * 2.3 + ly) * 3;
      for (var pass = 0; pass < 2; pass++) {
        if (pass === 0) {
          ctx.strokeStyle = 'rgba(255,210,120,0.22)';
          ctx.lineWidth = 5;
        } else {
          ctx.strokeStyle = 'rgba(255,238,176,' + flick.toFixed(3) + ')';
          ctx.lineWidth = 1.8;
        }
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx - 7 + j1, ly + 12);
        ctx.lineTo(lx + 3 + j2, ly + 20);
        ctx.lineTo(lx - 4 + j1, ly + 34);
        ctx.stroke();
      }
    }
  }

  function drawPipeCap(x, y, w, h, th) {
    var P = PIPE_THEMES[th] || PIPE_THEMES.default;
    ctx.save();
    var cg = ctx.createLinearGradient(x, 0, x + w, 0);
    cg.addColorStop(0, P.capEdge);
    cg.addColorStop(0.3, P.cap);
    cg.addColorStop(0.68, P.capHi);
    cg.addColorStop(1, P.capLo || P.edge);
    ctx.fillStyle = cg;
    rr(x, y, w, h, 8);
    ctx.fill();
    // Hazard stripes on the cap edges for alarm/deep/pad themes.
    if (th === 'alarm' || th === 'deep' || th === 'pad') {
      ctx.save();
      rr(x, y, w, h, 8);
      ctx.clip();
      ctx.strokeStyle = 'rgba(255,214,102,0.35)';
      ctx.lineWidth = 4;
      for (var hs = -h; hs < w + h; hs += 14) {
        ctx.beginPath();
        ctx.moveTo(x + hs, y + h);
        ctx.lineTo(x + hs + h, y);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.strokeStyle = P.capEdge;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = P.capHi;
    rr(x + 4, y + 3, w - 8, 5, 2.5);
    ctx.fill();
    ctx.fillStyle = P.capLo;
    rr(x + 4, y + h - 7, w - 8, 4, 2);
    ctx.fill();

    ctx.strokeStyle = P.capArc;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(x + w * 0.32, y + h * 0.52, 4, 0, Math.PI * 1.7);
    ctx.arc(x + w * 0.7, y + h * 0.45, 3, 0, Math.PI * 1.5);
    ctx.stroke();
    ctx.restore();
  }

  function currentTheme() {
    if (mode === 'story') {
      if (level) return level.theme || 'default';
      if (storyCard && typeof storyCard.idx === 'number') {
        return STORY_LEVELS[storyCard.idx].theme || 'default';
      }
    }
    return 'default';
  }

  function drawPipes() {
    var th = currentTheme();
    ensureThemeLayers(th);
    var pl = pipeLayers[th] || pipeLayers.default;
    var cl = capLayers[th] || capLayers.default;
    var k = DPR * S;
    if (!pl || !cl) return;
    for (var i = 0; i < pipes.length; i++) {
      var p = pipes[i];
      var g = pipeGap(p) / 2;
      var topH = p.gapY - g;
      var botY = p.gapY + g;
      var botH = FLOOR - botY;

      if (topH > 0.5) {
        ctx.drawImage(pl, 0, 0, pl.width, topH * k, p.x, 0, PIPE_W, topH);
        drawPipeLightning(p.x, 0, PIPE_W, topH);
      }
      ctx.drawImage(cl, p.x - 5, topH - PIPE_CAP, PIPE_W + 10, PIPE_CAP);
      // Contact shadow under the crest.
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(p.x, topH, PIPE_W, 10);

      if (botH > 0.5) {
        ctx.drawImage(pl, 0, 0, pl.width, botH * k, p.x, botY, PIPE_W, botH);
        drawPipeLightning(p.x, botY, PIPE_W, botH);
      }
      // Contact shadow above the lower cap.
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(p.x, botY - 10, PIPE_W, 10);
      ctx.drawImage(cl, p.x - 5, botY, PIPE_W + 10, PIPE_CAP);
    }
  }

  function drawGroundArt(th) {
    var G = GROUND_THEMES[th] || GROUND_THEMES.default;
    var dg = ctx.createLinearGradient(0, FLOOR, 0, FLOOR + GROUND_H);
    dg.addColorStop(0, G.top);
    dg.addColorStop(0.35, G.bg);
    dg.addColorStop(1, G.line);
    ctx.fillStyle = G.bg;
    ctx.fillRect(0, FLOOR, W, GROUND_H);
    ctx.fillStyle = dg;
    ctx.fillRect(0, FLOOR, W, GROUND_H);

    // Deep contact shadow above the lip and periodic rivets (30/36 divide 180).
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.fillRect(0, FLOOR - 4, W, 4);
    ctx.fillStyle = 'rgba(255,244,208,0.5)';
    for (var gx = 0; gx < W; gx += 30) {
      ctx.fillRect(gx + 14, FLOOR + 9, 2, 2);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    for (var gx2 = 0; gx2 < W; gx2 += 36) {
      ctx.beginPath();
      ctx.arc(gx2 + 18, FLOOR + 27, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = G.top;
    ctx.fillRect(0, FLOOR, W, 17);
    ctx.fillStyle = G.hi;
    ctx.fillRect(0, FLOOR, W, 5);
    ctx.fillStyle = G.mid;
    ctx.fillRect(0, FLOOR + 17, W, 3);

    var off = groundScroll % 30;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, FLOOR, W, 17);
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,244,208,0.22)';
    ctx.lineWidth = 6;
    for (var x = -40 - off; x < W + 40; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, FLOOR + 18);
      ctx.lineTo(x + 22, FLOOR - 2);
      ctx.stroke();
    }
    ctx.restore();

    var off2 = groundScroll % 36;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, FLOOR + 20, W, GROUND_H - 20);
    ctx.clip();
    ctx.strokeStyle = G.line;
    ctx.lineWidth = 10;
    for (var x2 = -60 - off2; x2 < W + 60; x2 += 36) {
      ctx.beginPath();
      ctx.moveTo(x2, FLOOR + GROUND_H);
      ctx.lineTo(x2 + 32, FLOOR + 20);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = G.line;
    ctx.lineWidth = 2;
    for (var i = 0; i < 5; i++) {
      var yy = FLOOR + 38 + i * 11;
      ctx.beginPath();
      ctx.moveTo(0, yy);
      ctx.lineTo(W, yy);
      ctx.stroke();
    }
  }

  function drawGround() {
    var th = currentTheme();
    ensureThemeLayers(th);
    var layer = groundLayers[th] || groundLayers.default;
    if (!layer) {
      drawGroundArt(th);
      return;
    }
    var G = GROUND_THEMES[th] || GROUND_THEMES.default;
    ctx.fillStyle = G.bg;
    ctx.fillRect(-24, FLOOR, W + 48, GROUND_H + 24);
    var off = groundScroll % 180;
    ctx.drawImage(layer, -off, FLOOR, W + 180, GROUND_H);
  }

  function powerColor(kind) {
    if (kind === 'shield') {
      return { main: '#63d8ff', glow: 'rgba(99,216,255,0.32)', ink: '#1f6f9e' };
    }
    if (kind === 'boost') {
      return { main: '#ffb347', glow: 'rgba(255,179,71,0.32)', ink: '#8a4a10' };
    }
    if (kind === 'stun') {
      return { main: '#ffb066', glow: 'rgba(255,176,102,0.38)', ink: '#8a5510' };
    }
    if (kind === 'magnet') {
      return { main: '#e05a9a', glow: 'rgba(224,90,154,0.32)', ink: '#8a2a52' };
    }
    if (kind === 'x2') {
      return { main: '#7ee06a', glow: 'rgba(126,224,106,0.32)', ink: '#2a7a1a' };
    }
    if (kind === 'mini') {
      return { main: '#9ecbff', glow: 'rgba(158,203,255,0.32)', ink: '#2a5a8a' };
    }
    if (kind === 'ghost') {
      return { main: '#dfe8ff', glow: 'rgba(223,232,255,0.36)', ink: '#5a6a9a' };
    }
    if (kind === 'beam') {
      return { main: '#c99aff', glow: 'rgba(201,154,255,0.34)', ink: '#6a3a9a' };
    }
    if (kind === 'rocket') {
      return { main: '#ff7a4a', glow: 'rgba(255,122,74,0.34)', ink: '#8a3a12' };
    }
    if (kind === 'radar') {
      return { main: '#ffe066', glow: 'rgba(255,224,102,0.34)', ink: '#8a7210' };
    }
    return { main: '#ff6b5a', glow: 'rgba(255,107,90,0.32)', ink: '#8a2a22' };
  }

  function drawPowerIcon(kind, cx, cy, r, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1.4, r * 0.22);

    if (kind === 'shield') {
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.95, -r * 0.5, r * 0.72, r * 0.35);
      ctx.quadraticCurveTo(r * 0.35, r * 1.02, 0, r * 1.08);
      ctx.quadraticCurveTo(-r * 0.35, r * 1.02, -r * 0.72, r * 0.35);
      ctx.quadraticCurveTo(-r * 0.95, -r * 0.5, 0, -r);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = Math.max(1, r * 0.12);
      ctx.stroke();
    } else if (kind === 'boost') {
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.05);
      ctx.quadraticCurveTo(r * 0.5, -r * 0.35, r * 0.42, r * 0.2);
      ctx.lineTo(r * 0.72, r * 0.62);
      ctx.lineTo(r * 0.24, r * 0.5);
      ctx.lineTo(-r * 0.24, r * 0.5);
      ctx.lineTo(-r * 0.72, r * 0.62);
      ctx.lineTo(-r * 0.42, r * 0.2);
      ctx.quadraticCurveTo(-r * 0.5, -r * 0.35, 0, -r * 1.05);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff6dd';
      ctx.beginPath();
      ctx.arc(0, -r * 0.18, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff6a2a';
      ctx.beginPath();
      ctx.moveTo(-r * 0.22, r * 0.55);
      ctx.lineTo(0, r * 1.05);
      ctx.lineTo(r * 0.22, r * 0.55);
      ctx.closePath();
      ctx.fill();
    } else if (kind === 'stun') {
      // Lightning bolt icon - bigger, thicker, more visible
      ctx.lineWidth = Math.max(2.5, r * 0.35);
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.3);
      ctx.lineTo(-r * 0.35, -r * 0.2);
      ctx.lineTo(r * 0.15, -r * 0.2);
      ctx.lineTo(0, r * 1.3);
      ctx.lineTo(r * 0.35, r * 0.2);
      ctx.lineTo(-r * 0.15, r * 0.2);
      ctx.closePath();
      ctx.fillStyle = '#ffb066';
      ctx.fill();
      ctx.strokeStyle = '#ff8c1a';
      ctx.lineWidth = Math.max(1.5, r * 0.15);
      ctx.stroke();
      // Inner glow highlight
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = Math.max(1, r * 0.08);
      ctx.stroke();
    } else if (kind === 'magnet') {
      ctx.lineWidth = Math.max(2, r * 0.48);
      ctx.beginPath();
      ctx.arc(0, r * 0.1, r * 0.68, Math.PI, 0, false);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.68, r * 0.1);
      ctx.lineTo(-r * 0.68, r * 0.7);
      ctx.moveTo(r * 0.68, r * 0.1);
      ctx.lineTo(r * 0.68, r * 0.7);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-r * 0.92, r * 0.62, r * 0.48, r * 0.32);
      ctx.fillRect(r * 0.44, r * 0.62, r * 0.48, r * 0.32);
    } else if (kind === 'x2') {
      drawText('×2', 0, 0, r * 2.1, color, 'rgba(20,40,10,0.55)');
    } else if (kind === 'mini') {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = Math.max(1.4, r * 0.22);
      ctx.beginPath();
      ctx.moveTo(-r * 1.15, -r * 0.95); ctx.lineTo(-r * 0.58, -r * 0.52);
      ctx.moveTo(r * 1.15, -r * 0.95); ctx.lineTo(r * 0.58, -r * 0.52);
      ctx.moveTo(-r * 1.15, r * 0.95); ctx.lineTo(-r * 0.58, r * 0.52);
      ctx.moveTo(r * 1.15, r * 0.95); ctx.lineTo(r * 0.58, r * 0.52);
      ctx.stroke();
    } else if (kind === 'ghost') {
      ctx.beginPath();
      ctx.arc(0, -r * 0.15, r * 0.75, Math.PI, 0);
      ctx.lineTo(r * 0.75, r * 0.55);
      ctx.lineTo(r * 0.38, r * 0.28);
      ctx.lineTo(0, r * 0.6);
      ctx.lineTo(-r * 0.38, r * 0.28);
      ctx.lineTo(-r * 0.75, r * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a4a7a';
      ctx.beginPath();
      ctx.arc(-r * 0.26, -r * 0.2, r * 0.13, 0, Math.PI * 2);
      ctx.arc(r * 0.26, -r * 0.2, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'beam') {
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(-r * 0.3, -r * 1.05);
      ctx.lineTo(r * 0.3, -r * 1.05);
      ctx.lineTo(r * 0.85, r * 0.85);
      ctx.lineTo(-r * 0.85, r * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(0, r * 0.5, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'rocket') {
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.1);
      ctx.quadraticCurveTo(r * 0.55, -r * 0.2, r * 0.42, r * 0.55);
      ctx.lineTo(-r * 0.42, r * 0.55);
      ctx.quadraticCurveTo(-r * 0.55, -r * 0.2, 0, -r * 1.1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd75e';
      ctx.beginPath();
      ctx.moveTo(-r * 0.25, r * 0.62);
      ctx.lineTo(0, r * 1.15);
      ctx.lineTo(r * 0.25, r * 0.62);
      ctx.closePath();
      ctx.fill();
    } else if (kind === 'radar') {
      ctx.lineWidth = Math.max(1.4, r * 0.2);
      for (var ra = 1; ra <= 3; ra++) {
        ctx.beginPath();
        ctx.arc(0, 0, r * ra * 0.33, -Math.PI * 0.75, -Math.PI * 0.05);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(-Math.PI * 0.4) * r, Math.sin(-Math.PI * 0.4) * r);
      ctx.stroke();
    } else {
      ctx.lineWidth = Math.max(1.6, r * 0.24);
      ctx.beginPath();
      for (var a = 0; a <= Math.PI * 3.4; a += 0.22) {
        var rad = r * (0.18 + a / (Math.PI * 3.4) * 0.82);
        var px = Math.cos(a) * rad;
        var py = Math.sin(a) * rad;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPowerup(pu) {
    var col = powerColor(pu.kind);
    var y = pu.y + Math.sin(time * 3.2 + pu.phase) * 4;
    var glow = ctx.createRadialGradient(pu.x, y, 2, pu.x, y, 26);
    glow.addColorStop(0, col.glow);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pu.x, y, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.strokeStyle = col.main;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 5]);
    ctx.lineDashOffset = -time * 22;
    ctx.beginPath();
    ctx.arc(pu.x, y, 19, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = 'rgba(255,246,224,0.95)';
    ctx.strokeStyle = col.main;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(pu.x, y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawPowerIcon(pu.kind, pu.x, y, 8, col.main);
    // Specular glint on the jewel so power-ups pop apart from coins.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(pu.x - 5, y - 6, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCoinIcon(cx, cy, r) {
    ctx.save();
    var g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.15, cx, cy, r);
    g.addColorStop(0, '#fff6c8');
    g.addColorStop(0.55, '#ffd24a');
    g.addColorStop(1, '#c8890f');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a5a0a';
    ctx.lineWidth = Math.max(1.5, r * 0.16);
    ctx.stroke();
    starPath(cx, cy, r * 0.55, r * 0.24, 5);
    ctx.fillStyle = 'rgba(255,250,215,0.9)';
    ctx.fill();
    ctx.restore();
  }

  function drawCoin(c) {
    var y = c.y + Math.sin(time * 3 + c.phase) * 3;
    var spin = Math.abs(Math.cos(time * 4.5 + c.phase));
    ctx.save();
    ctx.translate(c.x, y);
    ctx.scale(Math.max(0.25, spin), 1);
    if (spin < 0.7) {
      // Thick edge of the coin visible while the face turns edge-on.
      ctx.fillStyle = '#a06a0c';
      ctx.beginPath();
      ctx.ellipse(2.2, 0, 10, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    drawCoinIcon(0, 0, 10);
    ctx.restore();
  }

  function drawHazard(h) {
    ctx.save();
    if (h.type === 'vortex') {
      var rot = time * 1.4 + h.phase;
      ctx.globalAlpha = 0.9;
      var glow = ctx.createRadialGradient(h.x, h.y, 4, h.x, h.y, h.r + 34);
      glow.addColorStop(0, 'rgba(255,120,70,0.28)');
      glow.addColorStop(1, 'rgba(160,30,20,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r + 34, 0, Math.PI * 2);
      ctx.fill();
      for (var s = 0; s < 4; s++) {
        ctx.beginPath();
        ctx.strokeStyle = s % 2 ? '#ff9a52' : '#c9301e';
        ctx.lineWidth = 6 - s;
        var rr0 = h.r * (0.3 + s * 0.18);
        ctx.arc(h.x, h.y, rr0, rot + s, rot + s + Math.PI * 1.35);
        ctx.stroke();
      }
      ctx.fillStyle = '#3a0d0a';
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ff7a3c';
      ctx.lineWidth = 2;
      ctx.stroke();
      var wPulse = 0.45 + 0.35 * Math.abs(Math.sin(time * 6 + h.phase));
      ctx.strokeStyle = 'rgba(255,190,120,' + wPulse.toFixed(3) + ')';
      ctx.fillStyle = 'rgba(255,190,120,' + wPulse.toFixed(3) + ')';
      ctx.lineWidth = 2;
      for (var wa = 0; wa < 4; wa++) {
        var wang = wa * Math.PI / 2 + rot * 0.25;
        var wca = Math.cos(wang), wsa = Math.sin(wang);
        var r0 = h.r + 26, r1 = h.r + 13;
        ctx.beginPath();
        ctx.moveTo(h.x + wca * r0, h.y + wsa * r0);
        ctx.lineTo(h.x + wca * r1, h.y + wsa * r1);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(h.x + wca * (r1 - 6), h.y + wsa * (r1 - 6));
        ctx.lineTo(h.x + wca * r1 + wsa * 4, h.y + wsa * r1 - wca * 4);
        ctx.lineTo(h.x + wca * r1 - wsa * 4, h.y + wsa * r1 + wca * 4);
        ctx.closePath();
        ctx.fill();
      }
    } else if (h.type === 'meteor') {
      ctx.translate(h.x, h.y);
      var mrot = time * 2.2 + h.phase;
      ctx.fillStyle = 'rgba(255,150,60,0.5)';
      ctx.beginPath();
      ctx.moveTo(h.r, -h.r * 0.6);
      ctx.lineTo(h.r + 34, -h.r * 0.2);
      ctx.lineTo(h.r + 26, h.r * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.rotate(mrot);
      ctx.fillStyle = '#6b4a3a';
      ctx.strokeStyle = '#2e1a12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (var k = 0; k < 7; k++) {
        var a = k * Math.PI * 2 / 7;
        var rad = h.r * (0.85 + 0.25 * Math.sin(k * 2.3));
        if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffb04a';
      ctx.beginPath();
      ctx.arc(-h.r * 0.25, -h.r * 0.2, h.r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    } else if (h.type === 'diagbolt') {
      var cyc = h.t % 2.4;
      if (cyc < 1.0) {
        var active = cyc >= 0.9;
        var alpha = active ? 1 : (0.25 + 0.3 * Math.abs(Math.sin(time * 18)));
        ctx.globalAlpha = alpha;
        var bx = h.slantX || 0;
        for (var pass = 0; pass < 2; pass++) {
          ctx.beginPath();
          var segs = 9;
          for (var q = 0; q <= segs; q++) {
            var yy = q * FLOOR / segs;
            var xx = h.x + bx * q / segs;
            if (q > 0 && q < segs) {
              xx += (q % 2 ? -1 : 1) * (active ? 9 : 4) * Math.sin(q * 2.1 + h.phase);
            }
            if (q === 0) ctx.moveTo(xx, yy);
            else ctx.lineTo(xx, yy);
          }
          // wide soft pass instead of shadowBlur (cheaper on mobile canvas)
          ctx.strokeStyle = active
            ? (pass === 0 ? 'rgba(122,212,255,0.35)' : '#eaf6ff')
            : (pass === 0 ? 'rgba(122,212,255,0.18)' : '#9fd8ff');
          ctx.lineWidth = pass === 0 ? (active ? 10 : 6) : (active ? 4 : 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    } else if (h.type === 'plasma') {
      var flick = 0.55 + 0.45 * Math.abs(Math.sin(time * 16 + h.phase));
      ctx.setLineDash([3, 6]);
      ctx.strokeStyle = 'rgba(150,225,255,' + (0.35 + 0.3 * flick).toFixed(2) + ')';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(h.x, h.y, PLASMA_R + 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      // Jagged arcs crackle out of the core.
      for (var pa = 0; pa < 4; pa++) {
        var pang = time * 4 + pa * Math.PI / 2 + h.phase;
        var pj = PLASMA_R + 3 + (pa % 2) * 4;
        ctx.beginPath();
        ctx.moveTo(h.x + Math.cos(pang) * pj, h.y + Math.sin(pang) * pj);
        ctx.lineTo(h.x + Math.cos(pang + 0.30) * (pj + 6), h.y + Math.sin(pang + 0.30) * (pj + 6));
        ctx.lineTo(h.x + Math.cos(pang - 0.12) * (pj + 11), h.y + Math.sin(pang - 0.12) * (pj + 11));
        ctx.strokeStyle = pa % 2 ? '#bff4ff' : '#7ad8ff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.globalAlpha = 0.22 + 0.38 * flick;
      ctx.fillStyle = '#7ad8ff';
      ctx.beginPath();
      ctx.arc(h.x, h.y, PLASMA_R + 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#e8fbff';
      ctx.beginPath();
      ctx.arc(h.x, h.y, PLASMA_R * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#9fe6ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(h.x, h.y, PLASMA_R, 0, Math.PI * 2);
      ctx.stroke();
    } else if (h.type === 'storm') {
      ctx.fillStyle = 'rgba(120,70,200,0.12)';
      ctx.strokeStyle = 'rgba(190,140,255,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(h.x, h.y, 70, 110, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (var t = 0; t < 3; t++) {
        var aa = time * 1.5 + t * Math.PI * 2 / 3 + h.phase;
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(210,170,255,0.55)';
        ctx.lineWidth = 1.5;
        ctx.arc(h.x + Math.cos(aa) * 34, h.y + Math.sin(aa) * 56, 8, aa, aa + 2.4);
        ctx.stroke();
      }
    } else if (h.type === 'satellite') {
      ctx.translate(h.x, h.y);
      ctx.rotate(Math.sin(h.t * 0.8 + h.phase) * 0.35);
      ctx.fillStyle = '#3d4a63';
      ctx.strokeStyle = '#18202e';
      ctx.lineWidth = 2;
      rr(-11, -9, 22, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5b6f9a';
      ctx.fillRect(-34, -5, 20, 10);
      ctx.fillRect(14, -5, 20, 10);
      ctx.strokeRect(-34, -5, 20, 10);
      ctx.strokeRect(14, -5, 20, 10);
      ctx.strokeStyle = 'rgba(150,200,255,0.7)';
      ctx.lineWidth = 1;
      for (var p = -31; p < -14; p += 6) {
        ctx.beginPath();
        ctx.moveTo(p, -5);
        ctx.lineTo(p, 5);
        ctx.stroke();
      }
      for (var p2 = 17; p2 < 34; p2 += 6) {
        ctx.beginPath();
        ctx.moveTo(p2, -5);
        ctx.lineTo(p2, 5);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffcf6b';
      ctx.beginPath();
      ctx.arc(0, -9, 3, Math.PI, Math.PI * 2);
      ctx.fill();
    } else if (h.type === 'ring') {
      // 3D steel portal (tilted ellipse): back half is drawn before the bird,
      // front half is drawn after the bird by drawRingFront().
      var rx = h.rx || 18;
      ctx.translate(h.x, h.y);
      if (!h.threaded) {
        ctx.save();
        ctx.strokeStyle = 'rgba(158,234,255,' + (0.28 + 0.16 * Math.sin(time * 7)).toFixed(2) + ')';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(-rx - 14, 0);
        ctx.lineTo(rx + 14, 0);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.scale((rx + 18) / (h.r + 18), 1);
      drawGlow('cyan', 0, 0, h.r + 18, h.threaded ? 0.85 : 0.2);
      ctx.restore();
      for (var rb = 0; rb < 3; rb++) {
        ctx.beginPath();
        ctx.lineWidth = 11 - rb * 3.5;
        ctx.strokeStyle = h.threaded
          ? ['#2d6b7a', '#6ad4ea', '#c9f6ff'][rb]
          : ['#344059', '#6e80a8', '#9eb2d1'][rb];
        ctx.ellipse(0, 0, rx, h.r, 0, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
      }
    } else if (h.type === 'jaw') {
      // Iron jaws: two fanged plates hinged on the right, opening left
      // toward the bird. Telegraph wide open, then snap shut.
      var jw = h.t % 1.8;
      var jawOpen = jw < 0.95 ? 1 : (jw < 1.25 ? 0.12 : (jw - 1.25) / 0.55);
      var warn = jw >= 0.7 && jw < 0.95;
      ctx.translate(h.x, h.y);
      if (warn) {
        ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(time * 22));
        ctx.strokeStyle = '#ff5a4d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, h.r + 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      drawGlow('dangerRed', 0, 0, h.r + 22, warn ? 1 : 0.55);

      var hingeX = h.r * 0.5;
      var tipX = -h.r * 1.5;
      var openAng = 0.06 + jawOpen * 0.4;

      // Dark throat behind the fangs.
      ctx.fillStyle = '#1a0508';
      ctx.beginPath();
      ctx.ellipse(-h.r * 0.55, 0, h.r * 0.95, 6 + jawOpen * h.r * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(200,40,40,' + (0.25 + jawOpen * 0.25).toFixed(2) + ')';
      ctx.beginPath();
      ctx.ellipse(-h.r * 0.55, 0, h.r * 0.6, 2 + jawOpen * h.r * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();

      for (var jh = 0; jh < 2; jh++) {
        ctx.save();
        ctx.translate(hingeX, 0);
        if (jh) ctx.scale(1, -1);
        ctx.rotate(openAng);
        // Metal plate from the hinge to the front tip.
        ctx.fillStyle = jh ? '#6f7d99' : '#8b99b5';
        ctx.strokeStyle = '#232c40';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(2, -9);
        ctx.quadraticCurveTo(-h.r * 0.75, -18, tipX - hingeX, -7);
        ctx.lineTo(tipX - hingeX, 3);
        ctx.quadraticCurveTo(-h.r * 0.7, -2, 2, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Five fangs along the biting edge.
        ctx.fillStyle = '#eef4ff';
        for (var jt = 0; jt < 5; jt++) {
          var jtx = 4 - jt * h.r * 0.28;
          ctx.beginPath();
          ctx.moveTo(jtx - 5, -1.5);
          ctx.lineTo(jtx + 5, -1.5);
          ctx.lineTo(jtx, 10.5 - Math.abs(jt - 2) * 1.6);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      // Hinge cap and bolts on the right.
      ctx.fillStyle = '#39445c';
      ctx.strokeStyle = '#151b28';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hingeX, 0, h.r * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#97a5bf';
      ctx.beginPath();
      ctx.arc(hingeX, 0, h.r * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5b6b88';
      ctx.beginPath();
      ctx.arc(hingeX, -h.r * 0.17, 2.2, 0, Math.PI * 2);
      ctx.arc(hingeX, h.r * 0.17, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (h.type === 'shards') {
      for (var i2 = 0; i2 < 3; i2++) {
        var ang = h.spin + i2 * Math.PI * 2 / 3;
        var sx = h.x + Math.cos(ang) * shardDist(h);
        var sy = h.y + Math.sin(ang) * shardDist(h);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(ang * 2);
        ctx.fillStyle = '#8d7a6a';
        ctx.strokeStyle = '#3a2c22';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (var v = 0; v < 5; v++) {
          var va = v * Math.PI * 2 / 5;
          var vr = 11 * (0.75 + 0.3 * Math.sin(v * 3.1 + i2));
          if (v === 0) ctx.moveTo(Math.cos(va) * vr, Math.sin(va) * vr);
          else ctx.lineTo(Math.cos(va) * vr, Math.sin(va) * vr);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawRingFront(h) {
    if (h.type !== 'ring') return;
    var rx = h.rx || 18;
    ctx.save();
    ctx.translate(h.x, h.y);
    // Front half of the 3D ring, drawn over the bird for depth.
    for (var rb = 0; rb < 3; rb++) {
      ctx.beginPath();
      ctx.lineWidth = 12 - rb * 3.5;
      ctx.strokeStyle = h.threaded
        ? ['#3b8796', '#8be4f6', '#e6fbff'][rb]
        : ['#3d4a66', '#7d8fb5', '#c8d8f0'][rb];
      ctx.ellipse(0, 0, rx, h.r, 0, Math.PI / 2, Math.PI * 1.5);
      ctx.stroke();
    }
    var ringRot = h.spin + (h.phase || 0);
    for (var rv = 0; rv < 4; rv++) {
      var ra = Math.PI / 2 + ((ringRot * 0.9 + rv * Math.PI / 4) % Math.PI);
      ctx.fillStyle = rv % 2 ? '#eef5ff' : '#5c6f96';
      ctx.beginPath();
      ctx.arc(Math.cos(ra) * rx, Math.sin(ra) * h.r, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawKeyMonster(x, y, angle, alpha, closedEyes) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(angle);

    var aura = ctx.createRadialGradient(0, -22, 8, 0, -22, 42);
    aura.addColorStop(0, 'rgba(255,214,120,0.16)');
    aura.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -22, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#3a2309';
    ctx.lineWidth = 2.2;

    // Bow loop above the head
    ctx.beginPath();
    ctx.arc(0, -52, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = '#d9a42e';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -52, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#7a4a10';
    ctx.fill();

    // Shaft with a four-stop metallic gradient and an engraved center groove.
    var shaftG = ctx.createLinearGradient(-5, 0, 5, 0);
    shaftG.addColorStop(0, '#7a4a10');
    shaftG.addColorStop(0.3, '#ffd978');
    shaftG.addColorStop(0.65, '#e8b53f');
    shaftG.addColorStop(1, '#6b3f0c');
    rr(-5, -16, 10, 50, 4);
    ctx.fillStyle = shaftG;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(122,74,16,0.55)';
    ctx.fillRect(-0.7, -12, 1.4, 42);

    // Teeth
    rr(5, 19, 13, 7, 2);
    ctx.fillStyle = '#e8b53f';
    ctx.fill();
    ctx.stroke();
    rr(5, 30, 9, 6, 2);
    ctx.fill();
    ctx.stroke();

    // Collar
    rr(-8, -19, 16, 7, 2.5);
    ctx.fillStyle = '#c08a22';
    ctx.fill();
    ctx.stroke();

    // Round bow with a face carved into the gold
    var gold = ctx.createRadialGradient(-6, -40, 2, 0, -31, 23);
    gold.addColorStop(0, '#ffe79a');
    gold.addColorStop(0.5, '#e8b53f');
    gold.addColorStop(1, '#b97a1d');
    ctx.beginPath();
    ctx.arc(0, -31, 18, 0, Math.PI * 2);
    ctx.fillStyle = gold;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -31, 14.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(122,74,16,0.5)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // Inner bevel so the carved face reads at small sizes.
    ctx.strokeStyle = 'rgba(255,236,160,0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, -31, 12.8, Math.PI * 1.05, Math.PI * 1.85);
    ctx.stroke();

    ctx.strokeStyle = '#6b4412';
    ctx.lineWidth = 1.7;
    if (closedEyes) {
      ctx.beginPath();
      ctx.arc(-6, -35, 3.1, 0.2, Math.PI - 0.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(6, -35, 3.1, 0.2, Math.PI - 0.2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#fff6d8';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(-6, -35, 4.6, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(6, -35, 4.6, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.shadowColor = 'rgba(255,30,30,0.95)';
      ctx.shadowBlur = 6;
      ctx.fillStyle = '#ff1e1e';
      ctx.beginPath();
      ctx.arc(-4.7, -35, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(7.3, -35, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#ffd6d6';
      ctx.beginPath();
      ctx.arc(-5.5, -35.9, 0.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(6.5, -35.9, 0.75, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(107,68,18,0.7)';
    ctx.lineWidth = closedEyes ? 1.2 : 1.6;
    if (closedEyes) {
      ctx.beginPath();
      ctx.moveTo(-10, -39);
      ctx.lineTo(-3, -38);
      ctx.moveTo(10, -39);
      ctx.lineTo(3, -38);
      ctx.stroke();
    } else {
      // Furrowed brows while the eyes are open
      ctx.beginPath();
      ctx.moveTo(-11, -44.5);
      ctx.lineTo(-2.5, -39);
      ctx.moveTo(11, -44.5);
      ctx.lineTo(2.5, -39);
      ctx.stroke();
    }

    ctx.strokeStyle = '#6b4412';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(-1.6, -28);
    ctx.lineTo(1.6, -27.5);
    ctx.stroke();

    ctx.fillStyle = '#b9822a';
    ctx.strokeStyle = '#6b4412';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, -22, 6.4, 3.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-5.2, -22);
    ctx.quadraticCurveTo(0, -20.6, 5.2, -22);
    ctx.stroke();

    // Jagged teeth in the carved mouth.
    ctx.fillStyle = '#fff6d8';
    for (var t = -1; t <= 1; t++) {
      ctx.beginPath();
      ctx.moveTo(t * 3.6 - 1.6, -23.2);
      ctx.lineTo(t * 3.6 + 1.6, -23.2);
      ctx.lineTo(t * 3.6, -20.8);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(255,248,205,0.5)';
    ctx.beginPath();
    ctx.ellipse(-7, -39, 4.2, 2.4, -0.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function attackHome(i) {
    var a = ATTACK_ANGLES[i];
    return {
      x: clamp(bird.x + Math.cos(a) * ATTACK_RADIUS, 26, W - 26),
      y: clamp(bird.y + Math.sin(a) * ATTACK_RADIUS, 52, FLOOR - 44)
    };
  }

  function attackLean(i) {
    return (Math.cos(ATTACK_ANGLES[i]) < 0 ? 1 : -1) * ATTACK_TILT;
  }

  function attackContact(i) {
    var h = attackHome(i);
    var dx = bird.x - h.x;
    var dy = bird.y - h.y;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    return {
      x: bird.x - dx / len * 12,
      y: bird.y - dy / len * 12
    };
  }

  function drawMonsterPose(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.scale(p.sc, p.sc);
    if (p.flash > 0) {
      var glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 58);
      glow.addColorStop(0, 'rgba(255,235,150,' + (p.flash * 1.1) + ')');
      glow.addColorStop(1, 'rgba(255,180,40,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 58, 0, Math.PI * 2);
      ctx.fill();
    }
    var layer = p.closed ? monsterStunnedLayer : monsterLayer;
    ctx.drawImage(layer, -48, -66, 96, 112);
    if (p.flash > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = p.flash;
      ctx.drawImage(layer, -48, -66, 96, 112);
    }
    ctx.restore();
  }

  function drawMonsters(bx, gap) {
    if (level && level.keys === false) return;
    var sinceDeath = state === 'dead' ? time - deadAt : -1;
    var fanK = sinceDeath < 0
      ? 0
      : 1 - Math.pow(1 - clamp(sinceDeath / 0.24, 0, 1), 3);
    var poses = [];
    var active = -1;

    for (var i = 0; i < monsters.length; i++) {
      var m = monsters[i];
      var x = bx - gap - i * MONSTER_SPACING;
      var y = clamp(m.y + Math.sin(time * 3.4 + m.phase) * 4, 58, FLOOR - 44);
      var angle = Math.sin(time * 2.2 + m.phase) * 0.07;
      var sc = 1;
      var isStunned = m.stunned && time < m.stunUntil;
      var closed = isStunned && sinceDeath < 0;
      var flash = 0;

      if (isStunned && sinceDeath < 0) {
        y = clamp(m.y, 58, FLOOR - 44);
        flash = 0.15 + 0.2 * (0.5 + 0.5 * Math.sin(time * 2.5));
      }

      if (sinceDeath >= 0) {
        var ang = Math.PI + (ATTACK_ANGLES[i] - Math.PI) * fanK;
        var rad = gap + i * MONSTER_SPACING;
        rad += (ATTACK_RADIUS - rad) * fanK;
        x = clamp(bx + Math.cos(ang) * rad, 26, W - 26);
        y = clamp(bird.y + Math.sin(ang) * rad, 52, FLOOR - 44);
        var lean = attackLean(i);
        angle = Math.sin(time * 2.2 + m.phase) * 0.07 * (1 - fanK) + lean * fanK;

        var q = (sinceDeath - 0.26 - i * 0.40) / 0.36;
        if (q > 0 && q < 1) {
          var w = Math.sin(Math.PI * q);
          var dx = bx - x;
          var dy = bird.y - y;
          var len = Math.sqrt(dx * dx + dy * dy) || 1;
          x += (bx - dx / len * 12 - x) * w;
          y += (bird.y - dy / len * 12 - y) * w;
          angle += lean * 0.5 * w;
          sc = 1 + 0.16 * w;
          active = i;
        }
      }

      if (keysActive() && chaseGap < CATCH_GAP + 30 && state === 'play') {
        x += Math.sin(time * 42 + i * 1.7) * 1.2;
      }
      poses.push({ x: x, y: y, angle: angle, sc: sc, flash: flash, closed: closed });
    }

    for (var j = poses.length - 1; j >= 0; j--) {
      if (j !== active) drawMonsterPose(poses[j]);
    }
    if (active >= 0) drawMonsterPose(poses[active]);

    // Draw stun effects on stunned monsters
    for (var k = 0; k < monsters.length; k++) {
      var mk = monsters[k];
      if (mk.stunned && time < mk.stunUntil) {
        var px = bx - gap - k * MONSTER_SPACING;
        var py = clamp(mk.y, 58, FLOOR - 44);
        drawStunEffect(px, py);
      }
    }

    // Long red eye-trail when the keys get dangerously close.
    if (keysActive() && state === 'play' && chaseGap < CATCH_GAP + 45) {
      var dk = 1 - clamp((chaseGap - CATCH_GAP) / 45, 0, 1);
      for (var trI = 0; trI < poses.length; trI++) {
        var pp = poses[trI];
        ctx.save();
        ctx.globalAlpha = 0.16 * dk;
        ctx.fillStyle = '#ff2020';
        var bxT = pp.x - Math.cos(pp.angle) * 18;
        var byT = pp.y - 8 - Math.sin(pp.angle) * 18;
        ctx.beginPath();
        ctx.arc(bxT, byT, 6, 0, Math.PI * 2);
        ctx.arc(bxT - Math.cos(pp.angle) * 16, byT - Math.sin(pp.angle) * 16, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function drawStunEffect(x, y) {
    var t = time * 15;
    ctx.save();
    ctx.translate(x, y - 30);
    ctx.strokeStyle = '#ffd36b';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t);
    for (var s = 0; s < 4; s++) {
      var ang = t + s * Math.PI / 2;
      var r1 = 14 + Math.sin(t * 2 + s) * 3;
      var r2 = r1 + 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
      ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
      ctx.stroke();
    }
    // Two small stars orbiting the stunned key.
    for (var stI = 0; stI < 2; stI++) {
      var sa = -t * 0.7 + stI * Math.PI;
      var sx = Math.cos(sa) * 20;
      var sy = Math.sin(sa) * 7;
      ctx.fillStyle = '#fff3d2';
      ctx.beginPath();
      ctx.arc(sx, sy, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBirdBody(dizzy) {
    var r = 15;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    var theme = skins[skin];
    var ink = theme.ink;
    var yellow = theme.yellow;
    var belly = theme.belly;
    var bellyLo = theme.bellyLo;
    var orange = theme.orange;
    var orangeLo = theme.orangeLo;
    var gray = theme.gray;
    var darkgray = theme.darkgray;
    var red = theme.red;
    var lw = r * 0.15;
    var ol = lw * 0.55;
    var accent = skinAccent();
    var bodyHi = accent.cool ? 'rgba(190,225,255,0.34)' : 'rgba(255,255,255,0.34)';

    // Helmet glass highlight sits behind the bird.
    if (skin !== 'nonla') {
      ctx.strokeStyle = 'rgba(255,255,255,0.78)';
      ctx.lineWidth = lw * 0.5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.92, -r * 0.52);
      ctx.quadraticCurveTo(-r * 0.56, -r * 0.92, -r * 0.18, -r * 1.08);
      ctx.stroke();
      // Second curved reflection on the upper right of the dome.
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = lw * 0.3;
      ctx.beginPath();
      ctx.arc(0, -r * 0.08, r * 1.02, -Math.PI * 0.36, -Math.PI * 0.13);
      ctx.stroke();
    }

    // Jetpack
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.ellipse(-r * 0.98, -r * 0.14, r * 0.29, r * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = gray;
    ctx.beginPath();
    ctx.ellipse(-r * 0.98, -r * 0.14, r * 0.23, r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(-r * 1.04, -r * 0.2, r * 0.07, r * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = red;
    ctx.fillRect(-r * 1.11, -r * 0.12, r * 0.07, r * 0.16);
    ctx.fillStyle = darkgray;
    ctx.beginPath();
    ctx.ellipse(-r * 0.98, r * 0.3, r * 0.18, r * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.ellipse(-r * 1.04, r * 0.34, r * 0.06, r * 0.05, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-r * 0.92, r * 0.34, r * 0.06, r * 0.05, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tail feathers
    ctx.fillStyle = yellow;
    ctx.strokeStyle = ink;
    ctx.lineWidth = ol;
    ctx.beginPath();
    ctx.moveTo(-r * 0.86, -r * 0.2);
    ctx.lineTo(-r * 1.24, -r * 0.3);
    ctx.lineTo(-r * 1.14, -r * 0.02);
    ctx.lineTo(-r * 1.27, r * 0.1);
    ctx.lineTo(-r * 1.06, r * 0.2);
    ctx.lineTo(-r * 1.16, r * 0.36);
    ctx.lineTo(-r * 0.88, r * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Soft shadow tucked under the tail feathers.
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath();
    ctx.ellipse(-r * 1.0, r * 0.36, r * 0.3, r * 0.09, -0.2, 0, Math.PI * 2);
    ctx.fill();

    if (skin === 'ring') {
      // Back half of the planetary ring sits behind the body.
      ctx.strokeStyle = '#7a5cc4';
      ctx.lineWidth = lw * 0.7;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.16, r * 1.34, r * 0.4, -0.32, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(224,90,255,0.45)';
      ctx.lineWidth = lw * 0.32;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.16, r * 1.22, r * 0.34, -0.32, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#efe9ff';
      for (var rb = 0; rb < 2; rb++) {
        var rba = Math.PI + 0.5 + rb * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(rba) * r * 1.34, r * 0.16 + Math.sin(rba) * r * 0.34, r * 0.05, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Flappy body: radial gradient gives the yellow ball smooth volume.
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.05, r * 1.05, r * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();
    var bodyG = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.15, 0, r * 0.05, r * 1.05);
    bodyG.addColorStop(0, shadeHex(yellow, 0.42));
    bodyG.addColorStop(0.5, yellow);
    bodyG.addColorStop(1, shadeHex(yellow, -0.38));
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.05, r * 0.96, r * 0.79, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bodyHi;
    ctx.beginPath();
    ctx.ellipse(-r * 0.28, -r * 0.34, r * 0.34, r * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();

    // White suit belly
    var bellyG = ctx.createRadialGradient(r * 0.02, r * 0.42, r * 0.08, r * 0.08, r * 0.52, r * 0.66);
    bellyG.addColorStop(0, belly);
    bellyG.addColorStop(1, bellyLo);
    ctx.fillStyle = bellyG;
    ctx.beginPath();
    ctx.ellipse(r * 0.08, r * 0.52, r * 0.64, r * 0.33, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bellyLo;
    ctx.beginPath();
    ctx.ellipse(r * 0.02, r * 0.58, r * 0.42, r * 0.17, 0, 0, Math.PI * 2);
    ctx.fill();

    if (skin === 'vest') {
      // White dress shirt showing through the V opening
      ctx.fillStyle = '#f2ead8';
      ctx.strokeStyle = '#d9cfb8';
      ctx.lineWidth = ol * 0.6;
      ctx.beginPath();
      ctx.moveTo(-r * 0.4, -r * 0.08);
      ctx.lineTo(r * 0.4, -r * 0.08);
      ctx.lineTo(r * 0.2, r * 0.44);
      ctx.quadraticCurveTo(0, r * 0.66, -r * 0.2, r * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Shading cast by the collar across the shirt.
      ctx.fillStyle = 'rgba(130,110,84,0.28)';
      ctx.beginPath();
      ctx.moveTo(-r * 0.28, -r * 0.08);
      ctx.lineTo(0, r * 0.2);
      ctx.lineTo(r * 0.28, -r * 0.08);
      ctx.closePath();
      ctx.fill();

      // Suit jacket with a V cut from collar to the center
      ctx.fillStyle = ink;
      ctx.strokeStyle = '#11111c';
      ctx.lineWidth = ol;
      ctx.beginPath();
      ctx.moveTo(-r * 0.88, 0);
      ctx.quadraticCurveTo(-r * 0.86, r * 0.62, -r * 0.42, r * 0.86);
      ctx.quadraticCurveTo(0, r * 0.94, r * 0.42, r * 0.86);
      ctx.quadraticCurveTo(r * 0.86, r * 0.62, r * 0.88, 0);
      ctx.lineTo(r * 0.34, -r * 0.06);
      ctx.lineTo(r * 0.05, r * 0.46);
      ctx.lineTo(-r * 0.05, r * 0.46);
      ctx.lineTo(-r * 0.34, -r * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lapels folded over the jacket (gradient catches the light at the fold)
      var lapG = ctx.createLinearGradient(-r * 0.52, -r * 0.04, -r * 0.05, r * 0.5);
      lapG.addColorStop(0, '#4e4e70');
      lapG.addColorStop(1, '#22223a');
      ctx.fillStyle = lapG;
      ctx.strokeStyle = '#11111c';
      ctx.lineWidth = ol * 0.7;
      ctx.beginPath();
      ctx.moveTo(-r * 0.34, -r * 0.06);
      ctx.lineTo(-r * 0.05, r * 0.46);
      ctx.lineTo(-r * 0.28, r * 0.52);
      ctx.lineTo(-r * 0.52, r * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      var lapG2 = ctx.createLinearGradient(r * 0.52, -r * 0.04, r * 0.05, r * 0.5);
      lapG2.addColorStop(0, '#4e4e70');
      lapG2.addColorStop(1, '#22223a');
      ctx.fillStyle = lapG2;
      ctx.beginPath();
      ctx.moveTo(r * 0.34, -r * 0.06);
      ctx.lineTo(r * 0.05, r * 0.46);
      ctx.lineTo(r * 0.28, r * 0.52);
      ctx.lineTo(r * 0.52, r * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Shirt collar tips
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-r * 0.16, -r * 0.08);
      ctx.lineTo(0, r * 0.06);
      ctx.lineTo(r * 0.16, -r * 0.08);
      ctx.closePath();
      ctx.fill();

      // Tie: silk gradient knot and blade
      var tieG = ctx.createLinearGradient(-r * 0.07, 0, r * 0.07, 0);
      tieG.addColorStop(0, '#ee6a5a');
      tieG.addColorStop(0.5, red);
      tieG.addColorStop(1, '#8a1a1a');
      ctx.fillStyle = tieG;
      ctx.strokeStyle = '#6a0f0f';
      ctx.lineWidth = ol * 0.5;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.02);
      ctx.lineTo(-r * 0.08, r * 0.08);
      ctx.lineTo(0, r * 0.16);
      ctx.lineTo(r * 0.08, r * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.07, r * 0.15);
      ctx.lineTo(r * 0.07, r * 0.15);
      ctx.lineTo(r * 0.03, r * 0.44);
      ctx.lineTo(0, r * 0.5);
      ctx.lineTo(-r * 0.03, r * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Silk sheen running down the blade.
      ctx.strokeStyle = 'rgba(255,255,255,0.42)';
      ctx.lineWidth = r * 0.03;
      ctx.beginPath();
      ctx.moveTo(-r * 0.025, r * 0.2);
      ctx.lineTo(0, r * 0.43);
      ctx.stroke();

      // Buttonholes and gold buttons with a metallic radial sheen.
      var btnG = ctx.createRadialGradient(-r * 0.005, r * 0.535, r * 0.005, r * 0.02, r * 0.56, r * 0.06);
      btnG.addColorStop(0, '#fff3b8');
      btnG.addColorStop(0.5, '#d9b45a');
      btnG.addColorStop(1, '#8a651a');
      ctx.fillStyle = btnG;
      ctx.beginPath();
      ctx.arc(r * 0.02, r * 0.56, r * 0.045, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(r * 0.02, r * 0.7, r * 0.045, 0, Math.PI * 2);
      ctx.fill();

      // Chest pocket and pocket square
      ctx.strokeStyle = '#3a3a55';
      ctx.lineWidth = ol * 0.6;
      ctx.beginPath();
      ctx.moveTo(-r * 0.66, r * 0.24);
      ctx.lineTo(-r * 0.34, r * 0.24);
      ctx.stroke();
      ctx.fillStyle = '#f2ead8';
      ctx.beginPath();
      ctx.moveTo(-r * 0.62, r * 0.24);
      ctx.lineTo(-r * 0.56, r * 0.14);
      ctx.lineTo(-r * 0.5, r * 0.24);
      ctx.closePath();
      ctx.fill();

      // Armhole seams
      ctx.strokeStyle = '#0d0d16';
      ctx.lineWidth = ol * 0.5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.78, r * 0.06);
      ctx.quadraticCurveTo(-r * 0.66, r * 0.4, -r * 0.42, r * 0.62);
      ctx.moveTo(r * 0.78, r * 0.06);
      ctx.quadraticCurveTo(r * 0.66, r * 0.4, r * 0.42, r * 0.62);
      ctx.stroke();
    }

    if (skin === 'blackbird') {
      // Bandit mask behind the eye, with a cold sheen so the black reads.
      ctx.fillStyle = '#111111';
      ctx.beginPath();
      ctx.ellipse(r * 0.3, -r * 0.36, r * 0.62, r * 0.3, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(150,190,230,0.24)';
      ctx.beginPath();
      ctx.ellipse(r * 0.52, -r * 0.5, r * 0.22, r * 0.07, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    if (skin === 'retro') {
      // Leather aviator cap: highlight gradient + gold stitching.
      var capG = ctx.createLinearGradient(0, -r * 1.14, 0, -r * 0.34);
      capG.addColorStop(0, '#8a5c30');
      capG.addColorStop(0.45, '#5b3a1e');
      capG.addColorStop(1, '#33200f');
      ctx.fillStyle = capG;
      ctx.strokeStyle = '#2b1a0c';
      ctx.lineWidth = ol;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.72, r * 0.9, r * 0.4, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Gold-brown stitching line inside the cap rim.
      ctx.save();
      ctx.strokeStyle = 'rgba(217,164,90,0.85)';
      ctx.lineWidth = Math.max(0.8, lw * 0.22);
      ctx.setLineDash([r * 0.1, r * 0.08]);
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.72, r * 0.78, r * 0.3, 0, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      ctx.restore();
      // Goggles resting on the forehead: dark shell, brass rims.
      ctx.fillStyle = '#2a2a2a';
      ctx.beginPath();
      ctx.ellipse(-r * 0.36, -r * 0.95, r * 0.28, r * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(r * 0.24, -r * 0.99, r * 0.28, r * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c9933a';
      ctx.lineWidth = lw * 0.45;
      ctx.beginPath();
      ctx.ellipse(-r * 0.36, -r * 0.95, r * 0.28, r * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(r * 0.24, -r * 0.99, r * 0.28, r * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#6b5b3f';
      ctx.lineWidth = r * 0.08;
      ctx.beginPath();
      ctx.moveTo(-r * 0.64, -r * 0.95);
      ctx.lineTo(-r * 0.9, -r * 0.85);
      ctx.moveTo(r * 0.52, -r * 0.99);
      ctx.lineTo(r * 0.82, -r * 0.88);
      ctx.stroke();
      // Lens glass with two diagonal reflection layers.
      var lensG = ctx.createLinearGradient(-r * 0.62, -r * 1.2, r * 0.5, -r * 0.76);
      lensG.addColorStop(0, 'rgba(214,238,255,0.78)');
      lensG.addColorStop(0.5, 'rgba(120,170,220,0.45)');
      lensG.addColorStop(1, 'rgba(56,86,136,0.38)');
      ctx.fillStyle = lensG;
      ctx.beginPath();
      ctx.ellipse(-r * 0.36, -r * 0.95, r * 0.2, r * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(r * 0.24, -r * 0.99, r * 0.2, r * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = r * 0.035;
      ctx.beginPath();
      ctx.moveTo(-r * 0.48, -r * 1.0); ctx.lineTo(-r * 0.36, -r * 1.08);
      ctx.moveTo(r * 0.12, -r * 1.04); ctx.lineTo(r * 0.24, -r * 1.12);
      ctx.moveTo(-r * 0.3, -r * 0.87); ctx.lineTo(-r * 0.25, -r * 0.9);
      ctx.moveTo(r * 0.3, -r * 0.9); ctx.lineTo(r * 0.36, -r * 0.94);
      ctx.stroke();
    }

    if (skin === 'pink') {
      // Hair bow: satin gradient with fold shading.
      var bowG = ctx.createLinearGradient(-r * 0.62, -r * 1.2, r * 0.62, -r * 0.8);
      bowG.addColorStop(0, '#ff9cc2');
      bowG.addColorStop(0.5, '#ec407a');
      bowG.addColorStop(1, '#b0225a');
      ctx.fillStyle = bowG;
      ctx.strokeStyle = '#ad1457';
      ctx.lineWidth = ol;
      ctx.beginPath();
      ctx.moveTo(-r * 0.1, -r * 0.98);
      ctx.lineTo(-r * 0.62, -r * 1.18);
      ctx.lineTo(-r * 0.56, -r * 0.82);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.1, -r * 0.98);
      ctx.lineTo(r * 0.62, -r * 1.18);
      ctx.lineTo(r * 0.56, -r * 0.82);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Creases radiating from the knot.
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = r * 0.035;
      ctx.beginPath();
      ctx.moveTo(-r * 0.16, -r * 0.98); ctx.lineTo(-r * 0.46, -r * 1.06);
      ctx.moveTo(r * 0.16, -r * 0.98); ctx.lineTo(r * 0.46, -r * 1.06);
      ctx.moveTo(-r * 0.16, -r * 1.0); ctx.lineTo(-r * 0.44, -r * 0.9);
      ctx.moveTo(r * 0.16, -r * 1.0); ctx.lineTo(r * 0.44, -r * 0.9);
      ctx.stroke();
      var knotG = ctx.createRadialGradient(-r * 0.04, -r * 1.03, r * 0.02, 0, -r * 0.98, r * 0.16);
      knotG.addColorStop(0, '#ffd0e2');
      knotG.addColorStop(0.5, '#ff80ab');
      knotG.addColorStop(1, '#c2185b');
      ctx.fillStyle = knotG;
      ctx.beginPath();
      ctx.arc(0, -r * 0.98, r * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Soft blush cheeks and curly little eyelashes.
      ctx.fillStyle = 'rgba(255,110,160,0.34)';
      ctx.beginPath();
      ctx.ellipse(r * 0.1, r * 0.1, r * 0.16, r * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(r * 0.66, -r * 0.02, r * 0.12, r * 0.07, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#880e4f';
      ctx.lineWidth = r * 0.045;
      ctx.beginPath();
      ctx.moveTo(r * 0.68, -r * 0.6); ctx.quadraticCurveTo(r * 0.8, -r * 0.68, r * 0.84, -r * 0.78);
      ctx.moveTo(r * 0.74, -r * 0.48); ctx.quadraticCurveTo(r * 0.86, -r * 0.52, r * 0.92, -r * 0.6);
      ctx.stroke();
    }

    if (skin === 'jupiter') {
      // Gas-giant cloud bands clipped to the body, drawn as smooth waves.
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.96, r * 0.79, 0, 0, Math.PI * 2);
      ctx.clip();
      var jBands = [
        { y: -r * 0.42, amp: r * 0.07, h: r * 0.2, c: 'rgba(154,74,26,0.55)' },
        { y: r * 0.1, amp: r * 0.06, h: r * 0.17, c: 'rgba(154,74,26,0.5)' },
        { y: r * 0.56, amp: r * 0.07, h: r * 0.18, c: 'rgba(140,66,22,0.55)' },
        { y: -r * 0.16, amp: r * 0.05, h: r * 0.16, c: 'rgba(250,220,180,0.5)' }
      ];
      for (var jb = 0; jb < jBands.length; jb++) {
        var band = jBands[jb];
        ctx.fillStyle = band.c;
        ctx.beginPath();
        ctx.moveTo(-r * 1.05, band.y);
        for (var jx = -r * 1.05; jx <= r * 1.05; jx += r * 0.18) {
          ctx.lineTo(jx, band.y + Math.sin(jx * 0.32 + jb * 1.3) * band.amp);
        }
        for (var jx2 = r * 1.05; jx2 >= -r * 1.05; jx2 -= r * 0.18) {
          ctx.lineTo(jx2, band.y + band.h + Math.sin(jx2 * 0.3 + jb * 1.1 + 0.8) * band.amp);
        }
        ctx.closePath();
        ctx.fill();
      }
      // Great Red Spot with concentric storm rings.
      ctx.fillStyle = 'rgba(176,58,42,0.85)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.34, r * 0.28, r * 0.26, r * 0.15, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,190,150,0.75)';
      ctx.lineWidth = lw * 0.28;
      ctx.beginPath();
      ctx.ellipse(-r * 0.34, r * 0.28, r * 0.17, r * 0.095, -0.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,225,190,0.5)';
      ctx.lineWidth = lw * 0.2;
      ctx.beginPath();
      ctx.ellipse(-r * 0.34, r * 0.28, r * 0.09, r * 0.05, -0.2, 0.4, Math.PI * 1.7);
      ctx.stroke();
      ctx.restore();
    }

    if (skin === 'galileo') {
      // Probe hull band + porthole
      ctx.fillStyle = gray;
      ctx.strokeStyle = ink;
      ctx.lineWidth = ol;
      rr(-r * 0.92, -r * 0.34, r * 1.84, r * 0.3, r * 0.15);
      ctx.fill();
      ctx.stroke();
      // Hull shadow across the lower flank.
      ctx.fillStyle = 'rgba(20,32,52,0.2)';
      ctx.beginPath();
      ctx.ellipse(r * 0.18, r * 0.52, r * 0.62, r * 0.2, 0.05, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#18202e';
      ctx.beginPath();
      ctx.arc(-r * 0.5, r * 0.42, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(140,220,255,0.85)';
      ctx.beginPath();
      ctx.arc(-r * 0.5, r * 0.42, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
      // Dish antenna with a brass gradient.
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw * 0.5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.1, -r * 0.8);
      ctx.lineTo(-r * 0.1, -r * 1.12);
      ctx.stroke();
      var dishG = ctx.createLinearGradient(-r * 0.22, -r * 1.3, r * 0.02, -r * 1.06);
      dishG.addColorStop(0, '#ffe0a0');
      dishG.addColorStop(0.5, '#e8a33a');
      dishG.addColorStop(1, '#a86a18');
      ctx.fillStyle = dishG;
      ctx.beginPath();
      ctx.arc(-r * 0.1, -r * 1.18, r * 0.12, Math.PI * 0.15, Math.PI * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    if (skin === 'ring') {
      // Front half of the planetary ring wraps over the body (3D depth).
      ctx.strokeStyle = '#9a7ae0';
      ctx.lineWidth = lw * 0.7;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.16, r * 1.34, r * 0.4, -0.32, 0, Math.PI);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(224,90,255,0.75)';
      ctx.lineWidth = lw * 0.32;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.16, r * 1.22, r * 0.34, -0.32, 0, Math.PI);
      ctx.stroke();
      ctx.fillStyle = '#efe9ff';
      for (var rd = 0; rd < 3; rd++) {
        var ra = rd * 1.256 + 0.9;
        ctx.beginPath();
        ctx.arc(Math.cos(ra) * r * 1.34, r * 0.16 + Math.sin(ra) * r * 0.34, r * 0.05, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (skin === 'whale') {
      // Barnacle dots and blowhole (live spout is drawn by skinGlow).
      ctx.fillStyle = 'rgba(220,238,252,0.9)';
      for (var wd = 0; wd < 4; wd++) {
        ctx.beginPath();
        ctx.arc(-r * 0.55 + wd * r * 0.22, r * 0.3 + (wd % 2) * r * 0.14, r * 0.06, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(20,50,80,0.75)';
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.86, r * 0.13, r * 0.05, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (skin === 'robot') {
      // Antenna + LED + brushed metal plate with seams and rivets
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw * 0.5;
      ctx.beginPath();
      ctx.moveTo(r * 0.1, -r * 0.86);
      ctx.lineTo(r * 0.14, -r * 1.24);
      ctx.stroke();
      ctx.fillStyle = red;
      ctx.beginPath();
      ctx.arc(r * 0.14, -r * 1.3, r * 0.09, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(220,235,250,0.35)';
      ctx.lineWidth = lw * 0.3;
      rr(-r * 0.72, -r * 0.42, r * 1.44, r * 0.96, r * 0.18);
      ctx.stroke();
      var rivets = [[-0.62, -0.32], [0.62, -0.32], [-0.62, 0.46], [0.62, 0.46]];
      for (var rv = 0; rv < rivets.length; rv++) {
        var rvx = r * rivets[rv][0], rvy = r * rivets[rv][1];
        ctx.fillStyle = '#4a5560';
        ctx.beginPath(); ctx.arc(rvx, rvy, r * 0.055, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath(); ctx.arc(rvx - r * 0.018, rvy - r * 0.018, r * 0.022, 0, Math.PI * 2); ctx.fill();
      }
      // Deep dark speaker slots.
      ctx.fillStyle = '#12161c';
      rr(r * 0.16, r * 0.34, r * 0.44, r * 0.26, r * 0.06);
      ctx.fill();
      ctx.fillStyle = 'rgba(160,200,240,0.35)';
      for (var mg = 0; mg < 3; mg++) {
        ctx.fillRect(r * 0.21 + mg * r * 0.12, r * 0.38, r * 0.055, r * 0.18);
      }
      // Brushed-metal scratches.
      ctx.strokeStyle = 'rgba(230,240,255,0.3)';
      ctx.lineWidth = lw * 0.22;
      ctx.beginPath();
      ctx.moveTo(-r * 0.56, r * 0.2); ctx.lineTo(-r * 0.3, r * 0.14);
      ctx.moveTo(-r * 0.46, -r * 0.12); ctx.lineTo(-r * 0.24, -r * 0.16);
      ctx.stroke();
    }

    if (skin === 'phoenix') {
      // Flame crest and burning tail in three-stop yellow-orange-red gradients.
      ctx.strokeStyle = '#d43a05';
      ctx.lineWidth = ol * 0.7;
      for (var pf = 0; pf < 3; pf++) {
        var px0 = -r * 0.18 + pf * r * 0.18;
        var crestG = ctx.createLinearGradient(0, -r * 0.78, 0, -r * (1.35 + pf * 0.12));
        crestG.addColorStop(0, '#ff4a0a');
        crestG.addColorStop(0.5, '#ff9a2a');
        crestG.addColorStop(1, '#ffe066');
        ctx.fillStyle = crestG;
        ctx.beginPath();
        ctx.moveTo(px0 - r * 0.1, -r * 0.78);
        ctx.quadraticCurveTo(px0, -r * (1.35 + pf * 0.12), px0 + r * 0.14, -r * 0.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      var tailG = ctx.createLinearGradient(-r * 0.9, -r * 0.3, -r * 1.5, r * 0.55);
      tailG.addColorStop(0, '#ffe066');
      tailG.addColorStop(0.45, '#ff8a1a');
      tailG.addColorStop(1, '#d43a05');
      ctx.fillStyle = tailG;
      ctx.beginPath();
      ctx.moveTo(-r * 0.9, -r * 0.3);
      ctx.quadraticCurveTo(-r * 1.55, -r * 0.1, -r * 1.42, r * 0.24);
      ctx.quadraticCurveTo(-r * 1.6, r * 0.4, -r * 1.28, r * 0.42);
      ctx.quadraticCurveTo(-r * 1.44, r * 0.6, -r * 1.05, r * 0.5);
      ctx.lineTo(-r * 0.86, r * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff0b8';
      ctx.beginPath();
      ctx.ellipse(-r * 1.05, r * 0.1, r * 0.16, r * 0.1, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    if (skin === 'banhmi') {
      // Toasted crust: dark edges, golden centre (clipped to the body).
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.96, r * 0.79, 0, 0, Math.PI * 2);
      ctx.clip();
      var crustG = ctx.createRadialGradient(r * 0.05, -r * 0.05, r * 0.25, 0, r * 0.05, r * 1.0);
      crustG.addColorStop(0, 'rgba(255,224,150,0.45)');
      crustG.addColorStop(0.55, 'rgba(232,184,114,0)');
      crustG.addColorStop(1, 'rgba(122,72,24,0.55)');
      ctx.fillStyle = crustG;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.restore();
      // Scoring slashes with a bright cracked lip.
      ctx.lineCap = 'round';
      for (var sc = 0; sc < 3; sc++) {
        var scx = -r * 0.58 + sc * r * 0.36;
        var scy = -r * 0.58 - sc * r * 0.02;
        ctx.strokeStyle = 'rgba(92,52,14,0.85)';
        ctx.lineWidth = lw * 0.6;
        ctx.beginPath();
        ctx.moveTo(scx, scy);
        ctx.lineTo(scx + r * 0.16, scy - r * 0.18);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,236,190,0.75)';
        ctx.lineWidth = lw * 0.25;
        ctx.beginPath();
        ctx.moveTo(scx - r * 0.03, scy + r * 0.04);
        ctx.lineTo(scx + r * 0.13, scy - r * 0.14);
        ctx.stroke();
      }
      // Sesame seeds scattered naturally across the crust.
      ctx.fillStyle = '#fdf3dc';
      for (var sd = 0; sd < 7; sd++) {
        var sgx = ((sd * 137 + 23) % 100) / 100;
        var sgy = ((sd * 71 + 11) % 100) / 100;
        var sx = -r * 0.62 + sgx * r * 1.1;
        var sy = -r * 0.5 + sgy * r * 0.82;
        if (sx * sx / (r * r * 0.9) + sy * sy / (r * r * 0.62) > 0.82) continue;
        ctx.beginPath();
        ctx.ellipse(sx, sy, r * 0.055, r * 0.032, 0.3 + (sd % 4) * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (skin === 'ufo') {
      // Glass dome: translucent blue radial gradient.
      var domeG = ctx.createRadialGradient(-r * 0.22, -r * 0.48, r * 0.05, 0, -r * 0.2, r * 0.74);
      domeG.addColorStop(0, 'rgba(210,244,255,0.62)');
      domeG.addColorStop(0.55, 'rgba(140,220,255,0.4)');
      domeG.addColorStop(1, 'rgba(60,130,190,0.3)');
      ctx.fillStyle = domeG;
      ctx.strokeStyle = 'rgba(225,248,255,0.9)';
      ctx.lineWidth = lw * 0.5;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.2, r * 0.72, r * 0.64, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.28, -r * 0.55, r * 0.1, r * 0.16, -0.5, 0, Math.PI * 2);
      ctx.fill();
      // Metallic rim: outer dark band with gradient.
      var rimG = ctx.createLinearGradient(-r * 1.08, 0, r * 1.08, 0);
      rimG.addColorStop(0, '#4a5568');
      rimG.addColorStop(0.35, darkgray);
      rimG.addColorStop(0.7, '#5a6a80');
      rimG.addColorStop(1, '#2a3242');
      ctx.fillStyle = rimG;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.24, r * 1.08, r * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = ol;
      ctx.stroke();
      // Inner polished band with specular sweep.
      var bandG = ctx.createLinearGradient(-r * 0.94, 0, r * 0.94, 0);
      bandG.addColorStop(0, '#6a7688');
      bandG.addColorStop(0.4, gray);
      bandG.addColorStop(0.65, '#d8e6f6');
      bandG.addColorStop(1, '#7a8698');
      ctx.fillStyle = bandG;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.2, r * 0.94, r * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = lw * 0.35;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.24, r * 0.94, r * 0.24, 0, Math.PI * 0.1, Math.PI * 0.42);
      ctx.stroke();
      // Rim lights (live blink in skinGlow).
      ctx.fillStyle = red;
      for (var li = 0; li < 3; li++) {
        ctx.beginPath();
        ctx.arc(-r * 0.55 + li * r * 0.55, r * 0.42, r * 0.09, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Big Flappy eye
    if (skin === 'redeyes') {
      // Two-layer red bloom: wide soft halo + bright inner ring.
      var rg = ctx.createRadialGradient(r * 0.34, -r * 0.34, r * 0.18, r * 0.34, -r * 0.34, r * 0.74);
      rg.addColorStop(0, 'rgba(255,40,30,0.55)');
      rg.addColorStop(0.55, 'rgba(255,20,20,0.24)');
      rg.addColorStop(1, 'rgba(255,20,20,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(r * 0.34, -r * 0.34, r * 0.74, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,90,60,0.55)';
      ctx.lineWidth = lw * 0.4;
      ctx.beginPath();
      ctx.arc(r * 0.34, -r * 0.34, r * 0.62, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = skin === 'redeyes' ? '#7a0000' : ink;
    ctx.beginPath();
    ctx.arc(r * 0.34, -r * 0.34, r * 0.46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = skin === 'redeyes' ? '#ff2a2a' : '#fffdf4';
    ctx.beginPath();
    ctx.arc(r * 0.34, -r * 0.34, r * 0.41, 0, Math.PI * 2);
    ctx.fill();
    if (skin === 'redeyes') {
      // Bloodshot veins inside the eyeball.
      ctx.save();
      ctx.beginPath();
      ctx.arc(r * 0.34, -r * 0.34, r * 0.41, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = 'rgba(170,20,20,0.55)';
      ctx.lineWidth = Math.max(0.7, r * 0.035);
      ctx.beginPath();
      ctx.moveTo(r * 0.7, -r * 0.56); ctx.quadraticCurveTo(r * 0.58, -r * 0.46, r * 0.52, -r * 0.36);
      ctx.moveTo(r * 0.04, -r * 0.56); ctx.quadraticCurveTo(r * 0.2, -r * 0.46, r * 0.3, -r * 0.4);
      ctx.moveTo(r * 0.48, -r * 0.04); ctx.quadraticCurveTo(r * 0.52, -r * 0.18, r * 0.48, -r * 0.28);
      ctx.moveTo(r * 0.2, -r * 0.74); ctx.quadraticCurveTo(r * 0.28, -r * 0.6, r * 0.36, -r * 0.54);
      ctx.stroke();
      ctx.restore();
    }

    if (dizzy) {
      ctx.strokeStyle = skin === 'redeyes' ? '#4a0000' : ink;
      ctx.lineWidth = r * 0.12;
      ctx.beginPath();
      ctx.moveTo(r * 0.2, -r * 0.48);
      ctx.lineTo(r * 0.48, -r * 0.2);
      ctx.moveTo(r * 0.48, -r * 0.48);
      ctx.lineTo(r * 0.2, -r * 0.2);
      ctx.stroke();
    } else {
      ctx.fillStyle = skin === 'redeyes' ? '#2a0000' : ink;
      ctx.beginPath();
      ctx.arc(r * 0.5, -r * 0.34, r * 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = skin === 'redeyes' ? '#ff9a9a' : '#ffffff';
      ctx.beginPath();
      ctx.arc(r * 0.555, -r * 0.395, r * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }

    if (skin === 'neon') {
      // Visor strip: wide alpha-0.3 glow pass + bright core stroke.
      ctx.fillStyle = 'rgba(0,255,255,0.2)';
      ctx.strokeStyle = 'rgba(0,255,255,0.3)';
      ctx.lineWidth = r * 0.2;
      rr(r * 0.02, -r * 0.5, r * 0.72, r * 0.3, r * 0.12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(0,255,255,0.24)';
      ctx.strokeStyle = '#9fffff';
      ctx.lineWidth = r * 0.055;
      rr(r * 0.02, -r * 0.5, r * 0.72, r * 0.3, r * 0.12);
      ctx.fill();
      ctx.stroke();
      // Belly outline: glow pass + magenta core.
      ctx.strokeStyle = 'rgba(255,0,255,0.3)';
      ctx.lineWidth = r * 0.16;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.96, r * 0.79, 0, Math.PI * 0.16, Math.PI * 0.84);
      ctx.stroke();
      ctx.strokeStyle = '#ff4fd8';
      ctx.lineWidth = r * 0.05;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.96, r * 0.79, 0, Math.PI * 0.16, Math.PI * 0.84);
      ctx.stroke();
    }

    // Beak
    ctx.fillStyle = orangeLo;
    ctx.strokeStyle = ink;
    ctx.lineWidth = ol;
    ctx.beginPath();
    ctx.moveTo(r * 0.55, r * 0.13);
    ctx.lineTo(r * 0.98, r * 0.18);
    ctx.lineTo(r * 0.85, r * 0.34);
    ctx.lineTo(r * 0.55, r * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    var beakG = ctx.createLinearGradient(r * 0.58, -r * 0.15, r * 0.9, r * 0.2);
    beakG.addColorStop(0, shadeHex(orange, 0.35));
    beakG.addColorStop(0.55, orange);
    beakG.addColorStop(1, orangeLo);
    ctx.fillStyle = beakG;
    ctx.beginPath();
    ctx.moveTo(r * 0.58, -r * 0.1);
    ctx.lineTo(r * 0.86, -r * 0.15);
    ctx.lineTo(r * 1.1, -r * 0.08);
    ctx.lineTo(r * 1.2, r * 0.02);
    ctx.lineTo(r * 1.08, r * 0.13);
    ctx.lineTo(r * 0.9, r * 0.17);
    ctx.lineTo(r * 0.6, r * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Specular streak along the top of the beak.
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(r * 0.82, -r * 0.07, r * 0.14, r * 0.035, -0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = orangeLo;
    ctx.lineWidth = lw * 0.34;
    ctx.beginPath();
    ctx.moveTo(r * 0.62, r * 0.13);
    ctx.lineTo(r * 1.0, r * 0.15);
    ctx.stroke();

    if (skin !== 'nonla') {
      // Glass dome over the whole bird
      ctx.fillStyle = 'rgba(168,224,255,0.04)';
      ctx.beginPath();
      ctx.arc(0, -r * 0.08, r * 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(216,243,255,0.63)';
      ctx.lineWidth = Math.max(0.7, lw * 0.24);
      ctx.stroke();

      // Neck seal at the bottom of the dome
      ctx.strokeStyle = '#929eb8';
      ctx.lineWidth = lw * 0.7;
      ctx.beginPath();
      ctx.arc(0, -r * 0.08, r * 1.2, Math.PI * 0.16, Math.PI * 0.84);
      ctx.stroke();
      ctx.strokeStyle = '#ced8ec';
      ctx.lineWidth = lw * 0.28;
      ctx.beginPath();
      ctx.arc(0, -r * 0.08, r * 1.2, Math.PI * 0.16, Math.PI * 0.84);
      ctx.stroke();
      ctx.fillStyle = darkgray;
      ctx.beginPath();
      ctx.arc(-r * 1.02, r * 0.6, r * 0.055, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(r * 1.02, r * 0.6, r * 0.055, 0, Math.PI * 2);
      ctx.fill();

      // Helmet beacon
      ctx.fillStyle = gray;
      ctx.beginPath();
      ctx.ellipse(0, -r * 1.28, r * 0.07, r * 0.035, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = gray;
      ctx.lineWidth = lw * 0.5;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.27);
      ctx.lineTo(-r * 0.02, -r * 1.38);
      ctx.stroke();
      ctx.fillStyle = red;
      ctx.beginPath();
      ctx.arc(-r * 0.02, -r * 1.43, r * 0.07, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw * 0.32;
      ctx.stroke();
    } else {
      // Nón lá: lit apex fading to a warm dark rim.
      var hatG = ctx.createLinearGradient(0, -r * 1.78, 0, -r * 0.94);
      hatG.addColorStop(0, '#f8e6a8');
      hatG.addColorStop(0.5, '#e8c96a');
      hatG.addColorStop(1, '#b08640');
      ctx.fillStyle = hatG;
      ctx.strokeStyle = '#8a6a2a';
      ctx.lineWidth = ol;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.98, r * 1.16, r * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-r * 0.84, -r * 1.0);
      ctx.quadraticCurveTo(-r * 0.42, -r * 1.72, 0, -r * 1.78);
      ctx.quadraticCurveTo(r * 0.42, -r * 1.72, r * 0.84, -r * 1.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Even, fine palm-leaf ribs.
      ctx.strokeStyle = 'rgba(120,90,30,0.5)';
      ctx.lineWidth = Math.max(0.6, lw * 0.16);
      for (var hr = -3; hr <= 3; hr++) {
        ctx.beginPath();
        ctx.moveTo(hr * r * 0.08, -r * 1.76);
        ctx.quadraticCurveTo(hr * r * 0.26, -r * 1.36, hr * r * 0.5, -r * 1.0);
        ctx.stroke();
      }
      // Concentric weave rings.
      ctx.strokeStyle = 'rgba(255,244,200,0.35)';
      ctx.lineWidth = Math.max(0.6, lw * 0.16);
      for (var wr = 0; wr < 2; wr++) {
        ctx.beginPath();
        ctx.ellipse(0, -r * (1.16 + wr * 0.3), r * (0.92 - wr * 0.32), r * (0.17 - wr * 0.045), 0, 0, Math.PI);
        ctx.stroke();
      }

      ctx.strokeStyle = '#a8842f';
      ctx.lineWidth = lw * 0.35;
      ctx.beginPath();
      ctx.moveTo(-r * 1.1, -r * 1.02);
      ctx.quadraticCurveTo(0, -r * 0.86, r * 1.1, -r * 1.02);
      ctx.stroke();

      // Soft silk chin strap looping under the chin.
      ctx.strokeStyle = 'rgba(214,170,90,0.85)';
      ctx.lineWidth = lw * 0.35;
      ctx.beginPath();
      ctx.moveTo(-r * 0.92, -r * 0.94);
      ctx.quadraticCurveTo(-r * 0.5, r * 0.62, 0, r * 0.74);
      ctx.quadraticCurveTo(r * 0.5, r * 0.62, r * 0.92, -r * 0.94);
      ctx.stroke();
      // The flag is drawn live (drawNonlaFlag) so it waves.
    }

    ctx.restore();
  }

  // Live waving flag on the nón lá (kept out of the static body layer).
  function drawNonlaFlag() {
    var r = 15;
    var flagX = r * 0.56;
    var flagY = -r * 1.34;
    var flagTopX = r * 0.72;
    var flagTopY = -r * 1.9;
    var wv = Math.sin(time * 5.5) * r * 0.09;
    var wv2 = Math.sin(time * 5.5 + 1.2) * r * 0.07;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#6b4a1a';
    ctx.lineWidth = r * 0.048;
    ctx.beginPath();
    ctx.moveTo(flagX, flagY);
    ctx.lineTo(flagTopX, flagTopY);
    ctx.stroke();

    ctx.fillStyle = '#da251d';
    ctx.strokeStyle = '#8a1610';
    ctx.lineWidth = r * 0.03;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(flagTopX, flagTopY);
    ctx.quadraticCurveTo(flagTopX + r * 0.45, flagTopY - r * 0.08 + wv, flagTopX + r * 0.9, flagTopY + r * 0.02 + wv2);
    ctx.lineTo(flagTopX + r * 0.86, flagTopY + r * 0.5 + wv2);
    ctx.quadraticCurveTo(flagTopX + r * 0.42, flagTopY + r * 0.4 - wv, flagTopX, flagTopY + r * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    starPath(flagTopX + r * 0.45, flagTopY + r * 0.24 + wv * 0.5, r * 0.19, r * 0.085, 5);
    ctx.fillStyle = '#ffdd00';
    ctx.fill();
    ctx.restore();
  }

  function drawBirdWing(wingAng) {
    var r = 15;
    var theme = skins[skin];
    var accent = skinAccent();
    var wingFill = accent.wingFill;
    ctx.save();
    ctx.translate(-r * 0.18, r * 0.2);
    ctx.rotate(-0.28 + wingAng * 0.55);
    ctx.beginPath();
    ctx.ellipse(-r * 0.28, -r * 0.02, r * 0.3, r * 0.17, 0, 0, Math.PI * 2);
    var wingG = ctx.createLinearGradient(0, -r * 0.19, 0, r * 0.15);
    wingG.addColorStop(0, shadeHex(wingFill, 0.3));
    wingG.addColorStop(1, shadeHex(wingFill, -0.25));
    ctx.fillStyle = wingG;
    ctx.fill();
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = r * 0.08;
    ctx.stroke();
    ctx.strokeStyle = accent.wingLine;
    ctx.lineWidth = r * 0.045;
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.04);
    ctx.lineTo(-r * 0.2, r * 0.06);
    ctx.stroke();
    ctx.restore();
  }

  function drawBird(x, y, rot, wingAng, dizzy) {
    var r = 15;
    var scale = miniUntil > time ? 0.62 : 1;
    ctx.save();
    if (ghostUntil > time) {
      ctx.globalAlpha = 0.42 + 0.18 * Math.sin(time * 12);
    }
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    // Premium-skin aura: single stroked circle, no gradient or blur.
    var fx = SKIN_FX[skin];
    if (fx && fx.aura) {
      ctx.globalAlpha *= 0.22 + 0.08 * Math.sin(time * 5);
      ctx.strokeStyle = fx.aura;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = ghostUntil > time ? 0.42 + 0.18 * Math.sin(time * 12) : 1;
    }

    // Thruster flame (colour follows the skin theme)
    var fl = 0.55 + 0.45 * Math.sin(time * 34 + 1.3);
    var flOuter = 'rgba(255,178,64,0.95)';
    var flInner = 'rgba(255,236,150,0.9)';
    if (skin === 'neon') { flOuter = 'rgba(61,242,255,0.95)'; flInner = 'rgba(224,255,255,0.95)'; }
    else if (skin === 'phoenix') { flOuter = 'rgba(255,90,42,0.95)'; flInner = 'rgba(255,232,170,0.95)'; }
    else if (skin === 'whale') { flOuter = 'rgba(122,212,255,0.9)'; flInner = 'rgba(224,246,255,0.95)'; }
    else if (skin === 'robot') { flOuter = 'rgba(74,168,255,0.95)'; flInner = 'rgba(200,240,255,0.95)'; }
    else if (skin === 'ufo') { flOuter = 'rgba(122,224,255,0.9)'; flInner = 'rgba(240,255,255,0.95)'; }
    ctx.fillStyle = flOuter;
    ctx.beginPath();
    ctx.moveTo(-r * 0.94, r * 0.58);
    ctx.lineTo(-r * (1.2 + 0.45 * fl), r * 0.86);
    ctx.lineTo(-r * 0.58, r * 0.86);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = flInner;
    ctx.beginPath();
    ctx.moveTo(-r * 0.86, r * 0.62);
    ctx.lineTo(-r * (1 + 0.25 * fl), r * 0.8);
    ctx.lineTo(-r * 0.68, r * 0.8);
    ctx.closePath();
    ctx.fill();

    if (skin === 'retro') {
      // Fluttering scarf behind the neck, live with wingAng.
      var w1 = Math.sin(time * 7 + wingAng * 2) * r * 0.12;
      var w2 = Math.sin(time * 7 + 1.4 + wingAng * 2) * r * 0.16;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#b83226';
      ctx.lineWidth = r * 0.16;
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, r * 0.44);
      ctx.quadraticCurveTo(-r * 1.1, r * 0.36 + w1, -r * 1.52, r * 0.5 + w2);
      ctx.stroke();
      ctx.strokeStyle = '#e04a3a';
      ctx.lineWidth = r * 0.1;
      ctx.beginPath();
      ctx.moveTo(-r * 0.68, r * 0.4);
      ctx.quadraticCurveTo(-r * 1.08, r * 0.24 - w1, -r * 1.42, r * 0.3 - w2);
      ctx.stroke();
      ctx.fillStyle = '#8a1f18';
      ctx.beginPath();
      ctx.arc(-r * 0.68, r * 0.42, r * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.drawImage(dizzy ? birdDizzyLayer : birdLayer, -48, -48, 96, 96);
    // Live accents draw above the cached body so they are never hidden.
    skinGlow();
    if (skin === 'nonla') drawNonlaFlag();
    drawBirdWing(wingAng);
    ctx.restore();
  }

  function starPath(cx, cy, outer, inner, points) {
    ctx.beginPath();
    for (var i = 0; i < points * 2; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / points;
      var rad = i % 2 === 0 ? outer : inner;
      var x = cx + Math.cos(ang) * rad;
      var y = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function medalFor(s) {
    if (s >= 40) return { color: '#dbe9f2', edge: '#8fa6b5', name: 'PLATINUM' };
    if (s >= 30) return { color: '#ffd94a', edge: '#b8860b', name: 'GOLD' };
    if (s >= 20) return { color: '#d5dde4', edge: '#8a9aa8', name: 'SILVER' };
    if (s >= 10) return { color: '#cd874a', edge: '#8a5526', name: 'BRONZE' };
    return null;
  }

  function drawMedal(cx, cy, r, s) {
    var m = medalFor(s);
    if (!m) {
      ctx.strokeStyle = 'rgba(120,100,60,0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      drawText('—', cx, cy - 1, r * 0.9, 'rgba(120,100,60,0.35)');
      return;
    }
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = m.edge;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = m.color;
    ctx.fill();

    ctx.lineWidth = 3;
    ctx.strokeStyle = m.edge;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.74, 0, Math.PI * 2);
    ctx.stroke();

    starPath(cx, cy, r * 0.5, r * 0.22, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.fill();

    drawText(m.name, cx, cy + r + 16, 10, '#8a6a2f');
  }

  function render() {
    ctx.setTransform(DPR * S, 0, 0, DPR * S, OFFSET_X * DPR * S, 0);

    var sx = 0;
    var sy = 0;
    if (shake > 0) {
      sx = (shakeX * 0.4 + rand(-1, 1) * 0.6) * shake * 6;
      sy = (shakeY * 0.4 + rand(-1, 1) * 0.6) * shake * 6;
    }

    ctx.fillStyle = '#0e0720';
    ctx.fillRect(-OFFSET_X - 20, -20, VIEW_W + 40, H + 40);
    ctx.save();
    if (OFFSET_X > 0) {
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      ctx.clip();
    }
    ctx.fillStyle = '#1a0c2e';
    ctx.fillRect(0, 0, W, H);
    var sceneTheme = currentTheme();
    if (sceneTheme !== 'default') {
      if (gfx.bgDetail > 0) drawStoryBackground(sceneTheme);
    } else {
      ctx.drawImage(skyLayer, 0, 0, W, H);
      if (gfx.bgDetail >= 2) drawSkyLive();
    }
    ctx.save();
    ctx.translate(sx, sy);

    if (mode === 'story' && level && level.redThing) {
      drawRedThing(level.redThing);
    }

    if (sceneTheme === 'default') {
      for (var i = 0; i < clouds.length; i++) drawCloud(clouds[i]);
      drawHills();
    }

    if (state === 'play' || state === 'dead') {
      drawPipes();
      for (var hz = 0; hz < hazards.length; hz++) drawHazard(hazards[hz]);
      if (radarUntil > time && state === 'play') drawRadarArrows();
      for (var cn = 0; cn < coinPickups.length; cn++) drawCoin(coinPickups[cn]);
      for (var pu = 0; pu < powerups.length; pu++) drawPowerup(powerups[pu]);
      drawGround();

      if (outroCrew) {
        drawCameo(outroCrew.kind, outroCrew.x, FLOOR - 60 * outroCrew.sc, outroCrew.sc, 1);
      }

      if (boostUntil > time && state === 'play') {
        ctx.strokeStyle = 'rgba(255,200,130,0.65)';
        ctx.lineWidth = 3;
        for (var b = 0; b < 3; b++) {
          ctx.beginPath();
          ctx.moveTo(bird.x - 26 - b * 9, bird.y - 14 + b * 12);
          ctx.lineTo(bird.x - 44 - b * 9, bird.y - 14 + b * 12);
          ctx.stroke();
        }
      }

      var wing = stunned > 0
        ? Math.sin(time * 24) * 0.7
        : Math.sin(time * 22) * (0.7 + Math.min(0.5, Math.abs(bird.vy) / 1400));
      if (state === 'dead') wing = 0.55;

      drawTrail();
      drawWhaleJet();

      if (level && level.boss === 'key') {
        drawBossKeyholes();
        drawBossStrikeFx();
        drawBossShatterFx();
      }
      // The key is drawn near the bird; skip the bird during the strike hit flash.
      if (!level || level.boss !== 'key' || !(bossStrike && bossStrike.hit && time - bossStrike.t0 >= 0.55)) {
        ctx.save();
        if (state === 'play' && outroT === 0 && time < invincibleUntil && Math.floor(time * 14) % 2 === 0) {
          ctx.globalAlpha = 0.38;
        }
        drawBird(bird.x, bird.y, bird.rot, wing, stunned > 0);
        ctx.restore();
      }
      for (var rf = 0; rf < hazards.length; rf++) drawRingFront(hazards[rf]);
      if (level && level.boss === 'key') drawGoldenKey();
      if (level && level.boss === 'key') drawBossAttacks();

      // Keys stay off screen until the intro speed ramp finishes.
      if (monstersVisible()) drawMonsters(bird.x, chaseShown);
      if (shield && !shieldBlinkHidden()) drawShieldBubble(bird.x, bird.y);
      if (stunned > 0) drawStunStars(bird.x, bird.y);
      drawBursts();
      drawCrumbs();

      drawDanger();
    } else {
      drawGround();
      if (panel === 'story' && storyCard && storyCard.kind === 'intro') {
        // The level card carries its own scene; do not draw the main menu behind it.
        var ibob = Math.sin(time * 3.2) * 8;
        drawBird(W / 2, H * 0.5 + ibob, 0, Math.sin(time * 7) * 0.55);
      } else {
        drawMonsters(W / 2, CHASE_START);
        drawReady();
      }
    }

    ctx.restore();

    if (state === 'play' && gfx.bgDetail > 0 &&
        (boostUntil > time || endlessSpeedMult() >= 1.35)) drawSpeedlines();
    if (state === 'play') drawPlayingHUD();
    if (state === 'dead') drawDeadPanel();
    if (state === 'play') drawPauseButton();
    if (state === 'ready' && !panel) {
      drawSettingsButton();
      drawSkinButton();
    }
    if (panel === 'skins') drawSkinPanel();
    else if (panel === 'pause') drawPausePanel();
    else if (panel === 'settings') drawSettingsPanel();
    else if (panel === 'language') drawLanguagePanel();
    else if (panel === 'graphics') drawGraphicsPanel();
    else if (panel === 'daily') drawDailyPanel();
    else if (panel === 'mixer') drawMixerPanel();
    else if (panel === 'levels') drawLevelSelect();
    else if (panel === 'story') drawStoryCard();
    else if (panel === 'journal') drawJournalPanel();
    drawToast();
    ctx.restore();
  }

