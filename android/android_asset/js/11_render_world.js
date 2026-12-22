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
    g.addColorStop(0, '#090418');
    g.addColorStop(0.2, '#1b0b32');
    g.addColorStop(0.42, '#3b173c');
    g.addColorStop(0.66, '#7a2d3a');
    g.addColorStop(0.85, '#c46840');
    g.addColorStop(1, '#f2b46d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Milky-way dust: soft tilted nebula veils (static, cached).
    var neb = [[0.38, 120, 170, 44, -0.5, 'rgba(150,120,255,0.09)'],
               [0.62, 190, 200, 36, 0.42, 'rgba(255,170,120,0.08)'],
               [0.24, 260, 150, 30, 0.7, 'rgba(150,120,255,0.07)']];
    for (var ni = 0; ni < neb.length; ni++) {
      var nn = neb[ni];
      var ng = ctx.createRadialGradient(W * nn[0], nn[1], 4, W * nn[0], nn[1], nn[2]);
      ng.addColorStop(0, nn[5]);
      ng.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.translate(W * nn[0], nn[1]);
      ctx.rotate(nn[4]);
      ctx.scale(1, nn[3] / nn[2]);
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.arc(0, 0, nn[2], 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Io: large amber moon with a 3-stop atmospheric halo; Europa smaller.
    var iox = W * 0.16, ioy = 94, ior = Math.min(15, W * 0.05) + 5;
    var iog = ctx.createRadialGradient(iox, ioy, ior * 0.6, iox, ioy, ior * 2.1);
    iog.addColorStop(0, 'rgba(255,214,150,0.30)');
    iog.addColorStop(0.55, 'rgba(240,170,110,0.12)');
    iog.addColorStop(1, 'rgba(240,170,110,0)');
    ctx.fillStyle = iog;
    ctx.beginPath();
    ctx.arc(iox, ioy, ior * 2.1, 0, Math.PI * 2);
    ctx.fill();
    drawMoon(iox, ioy, ior, '#ffd894', '#8f5a24');
    drawMoon(W * 0.87, 136, Math.min(11, W * 0.04) + 4, '#e4e6ea', '#6d747e');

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
    // Soft Jupiter aurora ribbons (P4.1) — two low-alpha sine bands.
    if (gfx.bgDetail >= 1) {
      for (var ab = 0; ab < 2; ab++) {
        var abY = 52 + ab * 44;
        ctx.beginPath();
        ctx.moveTo(-12, abY);
        for (var ax = -12; ax <= W + 12; ax += 18) {
          ctx.lineTo(ax, abY + Math.sin(ax * 0.011 + ab * 2.1 + time * (0.16 + ab * 0.06)) * 12);
        }
        for (var ax2 = W + 12; ax2 >= -12; ax2 -= 18) {
          ctx.lineTo(ax2, abY + 26 + Math.sin(ax2 * 0.013 + ab * 1.4 + time * 0.2) * 14);
        }
        ctx.closePath();
        var ag2 = ctx.createLinearGradient(0, abY - 14, 0, abY + 40);
        var abA = 0.06 + 0.05 * Math.sin(time * 0.5 + ab * 2.4) + ab * 0.02;
        if (ab === 0) {
          ag2.addColorStop(0, 'rgba(120,220,190,0)');
          ag2.addColorStop(0.5, 'rgba(120,220,190,' + abA.toFixed(3) + ')');
          ag2.addColorStop(1, 'rgba(90,180,220,0)');
        } else {
          ag2.addColorStop(0, 'rgba(170,130,230,0)');
          ag2.addColorStop(0.5, 'rgba(170,130,230,' + abA.toFixed(3) + ')');
          ag2.addColorStop(1, 'rgba(120,180,230,0)');
        }
        ctx.fillStyle = ag2;
        ctx.fill();
      }
    }
    // Two slow, tilted god-rays sweeping down from the upper sky.
    if (gfx.glow >= 1) {
      for (var gr2 = 0; gr2 < 2; gr2++) {
        var grx2 = W * (0.3 + gr2 * 0.38) + Math.sin(time * (0.05 + gr2 * 0.03)) * W * 0.1;
        var grw = W * (0.13 - gr2 * 0.03);
        var grg = ctx.createLinearGradient(grx2, 0, grx2 + grw * 0.8, FLOOR);
        grg.addColorStop(0, 'rgba(255,226,170,' + (0.075 - gr2 * 0.03).toFixed(3) + ')');
        grg.addColorStop(0.7, 'rgba(255,200,140,0.028)');
        grg.addColorStop(1, 'rgba(255,200,140,0)');
        ctx.fillStyle = grg;
        ctx.beginPath();
        ctx.moveTo(grx2 - grw * 0.14, -4);
        ctx.lineTo(grx2 + grw * 0.14, -4);
        ctx.lineTo(grx2 + grw * 1.1, FLOOR);
        ctx.lineTo(grx2 + grw * 0.1, FLOOR);
        ctx.closePath();
        ctx.fill();
      }
    }
    for (var i = 0; i < 42; i++) {
      var sx = ((i * 73 + 19) % 337) / 337 * W;
      var sy = ((i * 47 + 11) % 190) + 8;
      var tw = 0.5 + 0.5 * Math.sin(time * (1.2 + (i % 4) * 0.35) + i * 2.1);
      // Tri-color star population: warm white / ice blue / amber.
      var scol = i % 5 < 3 ? '255,244,222' : (i % 5 === 3 ? '207,232,255' : '255,215,154');
      ctx.fillStyle = 'rgba(' + scol + ',' + (0.16 + tw * 0.55).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(sx, sy, 0.7 + (i % 3) * 0.5, 0, Math.PI * 2);
      ctx.fill();
      if (i % 9 === 0) {
        // Larger four-point sparkle on 20% of stars.
        var sp = 2.2 + tw * 2.2;
        ctx.strokeStyle = 'rgba(' + scol + ',' + (0.25 + tw * 0.45).toFixed(2) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx - sp, sy); ctx.lineTo(sx + sp, sy);
        ctx.moveTo(sx, sy - sp); ctx.lineTo(sx, sy + sp);
        ctx.stroke();
      }
    }
    // Deterministic shooting star every ~9s: fading gradient tail + gold head.
    var cycle = time % 9;
    if (cycle < 0.7) {
      var sk = cycle / 0.7;
      var shx = W * (0.18 + sk * 0.5);
      var shy = 40 + sk * 70;
      var tg2 = ctx.createLinearGradient(shx, shy, shx - 30, shy - 19);
      tg2.addColorStop(0, 'rgba(255,246,224,' + (0.9 * (1 - sk)).toFixed(2) + ')');
      tg2.addColorStop(1, 'rgba(255,246,224,0)');
      ctx.strokeStyle = tg2;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(shx, shy);
      ctx.lineTo(shx - 30, shy - 19);
      ctx.stroke();
      drawGlow('gold', shx, shy, 9, 0.7 * (1 - sk));
    }
    drawGreatRedSpot();
    // Horizon scattering glow drifting warm ↔ cool (P4.1).
    var warm = 0.5 + 0.5 * Math.sin(time * 0.8);
    var hz = ctx.createLinearGradient(0, FLOOR - 120, 0, FLOOR);
    hz.addColorStop(0, 'rgba(240,160,90,0)');
    hz.addColorStop(1, warm > 0.5
      ? 'rgba(' + Math.round(248 - (warm - 0.5) * 30) + ',184,110,' + (0.10 + warm * 0.08).toFixed(3) + ')'
      : 'rgba(150,170,' + Math.round(230 + warm * 25) + ',' + (0.10 + (1 - warm) * 0.07).toFixed(3) + ')');
    ctx.fillStyle = hz;
    ctx.fillRect(0, FLOOR - 120, W, 120);
    // Two extra parallax star-dust layers (far: slow/dim, near: fast/bright).
    if (gfx.bgDetail >= 1) {
      for (var pl = 0; pl < 2; pl++) {
        var n = pl ? 10 : 14;
        var spd = pl ? 26 : 9;
        for (var si = 0; si < n; si++) {
          var px2 = ((si * 97 + pl * 41 + 23) % 367) / 367 * W;
          var drift = ((time * spd + si * 61) % (FLOOR - 40));
          var py2 = 12 + ((si * 37 + pl * 89) % 150) + drift * 0.22;
          if (py2 > FLOOR - 30) continue;
          var pw = pl ? 1.1 + (si % 2) * 0.5 : 0.6 + (si % 2) * 0.3;
          var pa = pl ? 0.22 + 0.18 * Math.sin(time * 1.4 + si) : 0.12 + 0.08 * Math.sin(time * 0.9 + si * 2);
          ctx.fillStyle = 'rgba(255,240,214,' + pa.toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(px2, py2, pw, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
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
  // Foreground cinematic motes: larger + faster (1.35× in drawCinematicPass).
  var FORE_DUST = [];
  for (var fdi = 0; fdi < 8; fdi++) {
    FORE_DUST.push({
      x: (fdi * 113 + 41) % 349,
      y: (fdi * 67 + 19) % 420 + 30,
      vx: 26 + (fdi % 4) * 10,
      r: 1.4 + (fdi % 3) * 0.7,
      ph: fdi * 2.3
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
    // Offset terminator shadow: night side eating into the lit face.
    var tg = ctx.createRadialGradient(x + r * 0.55, y + r * 0.4, r * 0.1, x + r * 0.3, y + r * 0.2, r * 1.25);
    tg.addColorStop(0, 'rgba(28,14,38,0.42)');
    tg.addColorStop(0.55, 'rgba(28,14,38,0.18)');
    tg.addColorStop(1, 'rgba(28,14,38,0)');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    // Soft craters with bright rims.
    var craters = [[-0.35, -0.2, 0.16], [0.2, 0.35, 0.11], [-0.1, 0.12, 0.07], [0.42, -0.3, 0.06]];
    for (var ci = 0; ci < craters.length; ci++) {
      var cc = craters[ci];
      var cx2 = x + cc[0] * r, cy2 = y + cc[1] * r, cr2 = cc[2] * r;
      ctx.fillStyle = 'rgba(40,22,52,0.30)';
      ctx.beginPath();
      ctx.arc(cx2 + cr2 * 0.15, cy2 + cr2 * 0.15, cr2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,214,0.28)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(cx2, cy2, cr2, Math.PI * 0.9, Math.PI * 1.9);
      ctx.stroke();
    }
    // Thin atmosphere rim glow on the lit limb.
    ctx.strokeStyle = 'rgba(255,238,200,0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x, y, r - 0.6, Math.PI * 0.85, Math.PI * 1.75);
    ctx.stroke();
  }

  function drawGreatRedSpot() {
    var gx = W * 0.77 + Math.sin(time * 0.18) * 4;
    var gy = 300;
    var grx = Math.min(56, W * 0.17);
    var gry = grx * 0.62;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(-0.12);

    // Warm storm halo (P1.3).
    drawGlow('amber', 0, 0, grx * 1.45, 0.34);

    var outerH = ctx.createRadialGradient(0, 0, grx * 0.45, 0, 0, grx * 1.32);
    outerH.addColorStop(0, 'rgba(250,190,136,0.22)');
    outerH.addColorStop(1, 'rgba(250,190,136,0)');
    ctx.fillStyle = outerH;
    ctx.beginPath();
    ctx.ellipse(0, 0, grx * 1.32, gry * 1.3, 0, 0, Math.PI * 2);
    ctx.fill();

    var g = ctx.createRadialGradient(-grx * 0.2, -gry * 0.2, 2, 0, 0, grx);
    g.addColorStop(0, '#e2785a');
    g.addColorStop(0.55, '#c04a3c');
    g.addColorStop(1, 'rgba(120,38,42,0.15)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, grx, gry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eccentric swirl rings shifting brick-red → peach → cream (P4.2).
    for (var i = 1; i <= 4; i++) {
      var swirlOff = Math.sin(time * 0.35 + i * 1.8) * 3;
      var sc2 = ctx.createLinearGradient(0, -gry, 0, gry);
      sc2.addColorStop(0, i === 4 ? 'rgba(190,66,54,0.38)' : 'rgba(232,120,90,0.32)');
      sc2.addColorStop(0.55, i === 4 ? 'rgba(255,150,96,0.3)' : 'rgba(255,180,130,0.26)');
      sc2.addColorStop(1, i === 4 ? 'rgba(255,226,182,0.24)' : 'rgba(250,220,180,0.2)');
      ctx.strokeStyle = sc2;
      ctx.lineWidth = 2.6 - i * 0.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(swirlOff, swirlOff * 0.4, grx * (0.22 + i * 0.19), gry * (0.22 + i * 0.19), 0.2 + i * 0.08, i * 1.1, i * 1.1 + Math.PI * (1.05 + (i % 2) * 0.35));
      ctx.stroke();
    }
    // Inner-storm ember flicker.
    if (gfx.glow > 0 && Math.sin(time * 4.7) > 0.72) {
      drawGlow('fire', grx * 0.1, gry * 0.1, grx * 0.5, 0.4);
    }
    // Tiny inner-eye lightning flicker.
    var boltBeat = Math.floor(time * 3.1 + 1);
    if (fxHash(boltBeat * 7.3) > 0.72) {
      drawElectricArc(grx * 0.12, -gry * 0.1, grx * 0.3, gry * 0.14, 3, 2.4, boltBeat,
        'rgba(255,235,190,0.8)', 'rgba(255,170,110,0.35)', 1);
    }
    ctx.restore();
  }

  function drawCloud(c) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.s, c.s);
    // Bóng đáy mây (tím lạnh tạo chiều sâu khí quyển)
    var under = ctx.createLinearGradient(0, -16, 0, 16);
    under.addColorStop(0, 'rgba(255,228,186,0.24)');
    under.addColorStop(0.45, 'rgba(186,118,124,0.22)');
    under.addColorStop(1, 'rgba(42,20,54,0.22)');
    ctx.fillStyle = under;
    ctx.beginPath();
    ctx.ellipse(-6, 3, 24, 9, 0, 0, Math.PI * 2);
    ctx.ellipse(22, -5, 32, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(52, 2, 24, 9, 0, 0, Math.PI * 2);
    ctx.ellipse(8, -8, 18, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(38, -7, 17, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Khối sáng trên cùng đón nắng chân trời
    var crest = ctx.createLinearGradient(0, -16, 0, 4);
    crest.addColorStop(0, 'rgba(255,244,216,0.22)');
    crest.addColorStop(1, 'rgba(255,212,158,0)');
    ctx.fillStyle = crest;
    ctx.beginPath();
    ctx.ellipse(22, -8, 26, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(8, -10, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Rim light sắc nét phía trên
    ctx.strokeStyle = 'rgba(255,242,206,0.18)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.ellipse(22, -5, 31, 12, 0, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.restore();
  }

  function drawHills() {
    // Drifting cloud belt behind the ridges (bgDetail >= 1).
    if (gfx.bgDetail >= 1) {
      var offBelt = (groundScroll * 0.25) % 260;
      ctx.fillStyle = 'rgba(214,150,120,0.20)';
      for (var xb = -260 - offBelt; xb < W + 260; xb += 260) {
        ctx.beginPath();
        ctx.ellipse(xb + 130, FLOOR - 84, 96, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Three sine-carved parallax ridges (P1.4): multi-frequency wave silhouettes.
    var layers = [
      { spd: 0.09, top: 96, amp1: 13, amp2: 6, f1: 0.011, f2: 0.027,
        c0: 'rgba(198,116,138,0.62)', c1: 'rgba(148,72,96,0.78)' },
      { spd: 0.22, top: 58, amp1: 17, amp2: 8, f1: 0.014, f2: 0.033,
        c0: 'rgba(168,86,72,0.82)', c1: 'rgba(116,54,58,0.9)' },
      { spd: 0.40, top: 30, amp1: 20, amp2: 9, f1: 0.017, f2: 0.041,
        c0: 'rgba(122,56,50,0.92)', c1: 'rgba(84,38,44,0.96)' }
    ];
    for (var li = 0; li < layers.length; li++) {
      var L = layers[li];
      var scroll = groundScroll * L.spd;
      var lg = ctx.createLinearGradient(0, FLOOR - L.top - 40, 0, FLOOR);
      lg.addColorStop(0, L.c0);
      lg.addColorStop(1, L.c1);
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(-12, FLOOR + 12);
      for (var hx = -12; hx <= W + 12; hx += 14) {
        var hy = FLOOR - L.top
          + Math.sin((hx + scroll) * L.f1) * L.amp1
          + Math.sin((hx + scroll) * L.f2 + li * 2.1) * L.amp2;
        ctx.lineTo(hx, hy);
      }
      ctx.lineTo(W + 12, FLOOR + 12);
      ctx.closePath();
      ctx.fill();
      if (li === 1) {
        // Thin crest highlight along the mid ridge.
        ctx.strokeStyle = 'rgba(255,205,150,0.22)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        for (var kx = -12; kx <= W + 12; kx += 14) {
          var ky = FLOOR - L.top
            + Math.sin((kx + scroll) * L.f1) * L.amp1
            + Math.sin((kx + scroll) * L.f2 + li * 2.1) * L.amp2;
          if (kx === -12) ctx.moveTo(kx, ky);
          else ctx.lineTo(kx, ky);
        }
        ctx.stroke();
      }
      // Mist band between ridges for atmospheric depth.
      if (li < 2) {
        var mist = ctx.createLinearGradient(0, FLOOR - L.top - 16, 0, FLOOR - L.top + 26);
        mist.addColorStop(0, 'rgba(255,196,150,0)');
        mist.addColorStop(0.5, 'rgba(255,196,150,0.10)');
        mist.addColorStop(1, 'rgba(255,196,150,0)');
        ctx.fillStyle = mist;
        ctx.fillRect(0, FLOOR - L.top - 16, W, 42);
      }
    }
    // Warm haze at the base of the near ridge.
    var haze2 = ctx.createLinearGradient(0, FLOOR - 34, 0, FLOOR);
    haze2.addColorStop(0, 'rgba(255,168,110,0)');
    haze2.addColorStop(1, 'rgba(255,168,110,0.14)');
    ctx.fillStyle = haze2;
    ctx.fillRect(0, FLOOR - 34, W, 34);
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

    // 6-stop forged-steel gradient: cold rim → core → hot highlight → deep seam.
    var g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, P.edge);
    g.addColorStop(0.06, P.base);
    g.addColorStop(0.32, P.mid);
    g.addColorStop(0.55, P.mid);
    g.addColorStop(0.68, P.hi);
    g.addColorStop(0.95, P.edge);
    g.addColorStop(1, P.edge);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);

    // Vertical energy core line down the spine (2× P.line alpha).
    var coreA = P.line;
    var mAlpha = /rgba\((.+),([^,]+)\)/.exec(P.line);
    if (mAlpha) coreA = 'rgba(' + mAlpha[1] + ',' + Math.min(1, parseFloat(mAlpha[2]) * 2).toFixed(2) + ')';
    ctx.fillStyle = coreA;
    ctx.fillRect(x + w * 0.5 - 2, y, 4, h);

    // Riveted armor plates every 56px: dark seam + 1px highlight below.
    for (var py = y + 20; py < y + h - 14; py += 56) {
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.fillRect(x, py, w, 3);
      ctx.fillStyle = 'rgba(255,244,210,0.16)';
      ctx.fillRect(x, py + 3, w, 1);
      // Twin bolts per plate.
      for (var bi = 0; bi < 2; bi++) {
        var bxp = x + w * (bi ? 0.18 : 0.82);
        ctx.fillStyle = 'rgba(255,244,210,0.30)';
        ctx.beginPath();
        ctx.arc(bxp, py + 6, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath();
        ctx.arc(bxp + 0.8, py + 6.8, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Wave inlay bands (kept from the old look).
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

    // Rivet arcs (kept, on the plate grid).
    ctx.strokeStyle = P.rivet;
    ctx.lineWidth = 2;
    for (var sy = y + 40; sy < y + h - 20; sy += 56) {
      ctx.beginPath();
      ctx.arc(x + w * 0.5, sy, 13, 0.25, 2.7);
      ctx.stroke();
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
    // Flange cap tier 1: outer thick polished metal slab.
    var cg = ctx.createLinearGradient(x, 0, x + w, 0);
    cg.addColorStop(0, P.capEdge);
    cg.addColorStop(0.3, P.cap);
    cg.addColorStop(0.68, P.capHi);
    cg.addColorStop(1, P.capLo || P.edge);
    ctx.fillStyle = cg;
    rr(x, y, w, h, 8);
    ctx.fill();
    // Anti-slip warning stripes on alarm/deep/pad.
    if (th === 'alarm' || th === 'deep' || th === 'pad') {
      ctx.save();
      rr(x, y, w, h, 8);
      ctx.clip();
      ctx.strokeStyle = 'rgba(255,214,102,0.42)';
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

    // Bright top bevel + dark lower lip.
    ctx.fillStyle = P.capHi;
    rr(x + 4, y + 3, w - 8, 5, 2.5);
    ctx.fill();
    ctx.fillStyle = P.capLo;
    rr(x + 4, y + h - 7, w - 8, 4, 2);
    ctx.fill();

    // Flange tier 2: recessed inner plate with 4 corner bolt slots.
    var inx = x + 7, iny = y + 9, inw = w - 14, inh = h - 18;
    if (inw > 10 && inh > 6) {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      rr(inx, iny, inw, inh, 4);
      ctx.fill();
      ctx.strokeStyle = P.capArc;
      ctx.lineWidth = 1.5;
      rr(inx + 0.5, iny + 0.5, inw - 1, inh - 1, 3);
      ctx.stroke();
      var bl = Math.min(4, Math.floor(inw / 14));
      for (var bI = 0; bI < bl; bI++) {
        var bx2 = inx + 5 + bI * ((inw - 10) / Math.max(1, bl - 1));
        ctx.fillStyle = P.capHi;
        ctx.beginPath();
        ctx.arc(bx2, iny + inh * 0.5, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath();
        ctx.arc(bx2 + 0.7, iny + inh * 0.5 + 0.7, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }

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
      var gcol = (th === 'alarm' || th === 'deep') ? 'dangerRed'
        : (th === 'ice' || th === 'earth') ? 'cyan' : 'amber';
      var wlg = 0.5 + 0.5 * Math.sin(time * 6 + p.x * 0.05);

      if (topH > 0.5) {
        ctx.drawImage(pl, 0, 0, pl.width, topH * k, p.x, 0, PIPE_W, topH);
        if (gfx.glow >= 1) drawPipeLightning(p.x, 0, PIPE_W, topH);
      }
      ctx.drawImage(cl, p.x - 5, topH - PIPE_CAP, PIPE_W + 10, PIPE_CAP);
      // Contact shadow under the crest.
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(p.x, topH, PIPE_W, 10);
      // Gap-guidance corner lights (P2.1): theme-colored drawGlow dots.
      if (gfx.glow >= 1) {
        drawGlow(gcol, p.x + 5, topH - 6, 10, 0.4 + 0.4 * wlg);
        drawGlow(gcol, p.x + PIPE_W - 5, topH - 6, 10, 0.4 + 0.4 * wlg);
      }
      // Thin blinking danger light near the gap edge.
      var wl = 0.5 + 0.5 * Math.sin(time * 6 + p.x * 0.05);
      ctx.fillStyle = 'rgba(255,90,70,' + (0.35 + 0.55 * wl).toFixed(3) + ')';
      ctx.fillRect(p.x + 3, topH - PIPE_CAP - 2, PIPE_W - 6, 2);

      if (botH > 0.5) {
        ctx.drawImage(pl, 0, 0, pl.width, botH * k, p.x, botY, PIPE_W, botH);
        if (gfx.glow >= 1) drawPipeLightning(p.x, botY, PIPE_W, botH);
      }
      // Contact shadow above the lower cap.
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(p.x, botY - 10, PIPE_W, 10);
      ctx.drawImage(cl, p.x - 5, botY, PIPE_W + 10, PIPE_CAP);
      if (gfx.glow >= 1) {
        drawGlow(gcol, p.x + 5, botY + 6, 10, 0.4 + 0.4 * wlg);
        drawGlow(gcol, p.x + PIPE_W - 5, botY + 6, 10, 0.4 + 0.4 * wlg);
      }
      ctx.fillStyle = 'rgba(255,90,70,' + (0.35 + 0.55 * wl).toFixed(3) + ')';
      ctx.fillRect(p.x + 3, botY + PIPE_CAP, PIPE_W - 6, 2);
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

    // Double-deck floor depth: darker lower slab + soft seam.
    var deck = ctx.createLinearGradient(0, FLOOR + 58, 0, FLOOR + GROUND_H);
    deck.addColorStop(0, 'rgba(0,0,0,0)');
    deck.addColorStop(1, 'rgba(4,2,10,0.52)');
    ctx.fillStyle = deck;
    ctx.fillRect(0, FLOOR + 58, W, GROUND_H - 58);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, FLOOR + 58, W, 2);
    // Underdeck horizontal pipes with glinting highlights (P2.2).
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 4;
    for (var up = 0; up < 2; up++) {
      var uy = FLOOR + 68 + up * 14;
      ctx.beginPath();
      ctx.moveTo(0, uy);
      ctx.lineTo(W, uy);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,238,200,0.18)';
      for (var ug = 0; ug < W; ug += 90) {
        ctx.fillRect(ug + (up ? 46 : 12), uy - 1, 3, 2);
      }
    }
    // Faint guide lines reflecting the sky above.
    var skyRefl = ctx.createLinearGradient(0, FLOOR, 0, FLOOR + 34);
    skyRefl.addColorStop(0, 'rgba(255,226,170,0.10)');
    skyRefl.addColorStop(1, 'rgba(255,226,170,0)');
    ctx.fillStyle = skyRefl;
    ctx.fillRect(0, FLOOR, W, 34);
    // Soft sky-colored haze floating just above the deck lip (P2.2).
    var hz2 = ctx.createLinearGradient(0, FLOOR - 14, 0, FLOOR);
    hz2.addColorStop(0, 'rgba(255,226,170,0)');
    hz2.addColorStop(1, 'rgba(255,226,170,0.13)');
    ctx.fillStyle = hz2;
    ctx.fillRect(0, FLOOR - 14, W, 14);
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
    if (kind === 'heal') {
      return { main: '#6dffa8', glow: 'rgba(109,255,168,0.36)', ink: '#1f7a45' };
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
    } else if (kind === 'heal') {
      // Dấu cộng phát sáng: boost hồi sức màn 30.
      ctx.lineWidth = Math.max(2.4, r * 0.42);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.85);
      ctx.lineTo(0, r * 0.85);
      ctx.moveTo(-r * 0.85, 0);
      ctx.lineTo(r * 0.85, 0);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = Math.max(1, r * 0.1);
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
    // Boost hồi sức (heal) to và sáng hơn hẳn các boost thường.
    var heal = pu.kind === 'heal';
    var core = heal ? 17 : 13;
    var ringR = heal ? 24 : 19;
    // Octagonal crystal core with lit facets (P2.4).
    var oct = [];
    for (var oi = 0; oi < 8; oi++) {
      var oa = oi * Math.PI / 4 - Math.PI / 8;
      oct.push([pu.x + Math.cos(oa) * core, y + Math.sin(oa) * core]);
    }
    drawLitPolygon(oct, 'rgba(255,250,236,0.96)', col.main, 'rgba(0,0,0,0.28)',
      'rgba(255,255,255,0.85)', col.ink || col.main);

    ctx.save();
    ctx.strokeStyle = col.main;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 5]);
    ctx.lineDashOffset = -time * 22;
    ctx.beginPath();
    ctx.arc(pu.x, y, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // One sparkle orbiting the ring.
    var oa2 = time * 2.6 + pu.phase;
    drawGlow('gold', pu.x + Math.cos(oa2) * ringR, y + Math.sin(oa2) * ringR, 5, 0.6);
    if (heal) drawGlow('green', pu.x, y, 30, 0.5);
    else drawGlow('gold', pu.x, y, 22, 0.34);

    drawPowerIcon(pu.kind, pu.x, y, heal ? 11 : 8, col.main);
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
    drawGlow('gold', c.x, y, 17, 0.30 * spin);
    ctx.save();
    ctx.translate(c.x, y);
    ctx.scale(Math.max(0.25, spin), 1);
    if (spin < 0.75) {
      // Knurled metallic edge while the face turns edge-on (P2.4).
      ctx.fillStyle = '#a06a0c';
      ctx.beginPath();
      ctx.ellipse(2.2, 0, 10, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,238,190,0.55)';
      for (var ki = 0; ki < 7; ki++) {
        var ka = ki * Math.PI / 3.5;
        ctx.fillRect(2.2 + Math.cos(ka) * 8 - 0.7, Math.sin(ka) * 8 - 0.7, 1.4, 1.4);
      }
    }
    drawCoinIcon(0, 0, 10);
    ctx.restore();
    // Short diagonal glint pulse.
    var glint = Math.sin(time * 5 + c.phase);
    if (glint > 0.55) {
      ctx.save();
      ctx.translate(c.x, y);
      ctx.rotate(-0.6);
      ctx.strokeStyle = 'rgba(255,250,220,' + ((glint - 0.55) * 1.6).toFixed(2) + ')';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(4, 0);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawHazard(h) {
    ctx.save();
    if (h.type === 'vortex') {
      var vr = h.r;
      var vrot = time * 1.9 + h.phase;
      ctx.translate(h.x, h.y);
      // 1. Trường hấp dẫn bẻ cong ánh sáng bên ngoài
      drawVolumetricGlow(0, 0, vr + 64, 'rgba(255,140,60,0.38)', 'rgba(180,35,35,0.16)', 'rgba(40,5,25,0)');
      // 2. Các dải xoắn bồi tụ (Accretion disk) bằng bezier + độ dày vuốt nhọn
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var arm = 0; arm < 5; arm++) {
        var a0 = vrot + arm * (Math.PI * 2 / 5);
        for (var layer = 0; layer < 2; layer++) {
          var radIn = vr * (0.34 + layer * 0.10);
          var radOut = vr * (1.28 - layer * 0.18);
          var a1 = a0 + 1.55 + layer * 0.35;
          var x0 = Math.cos(a0) * radOut, y0 = Math.sin(a0) * radOut;
          var cx1 = Math.cos(a0 + 0.72) * (radOut * 0.84), cy1 = Math.sin(a0 + 0.72) * (radOut * 0.84);
          var cx2 = Math.cos(a1 - 0.35) * (radIn * 1.65), cy2 = Math.sin(a1 - 0.35) * (radIn * 1.65);
          var x1 = Math.cos(a1) * radIn, y1 = Math.sin(a1) * radIn;
          var ag = ctx.createLinearGradient(x0, y0, x1, y1);
          ag.addColorStop(0, 'rgba(190,40,30,0)');
          ag.addColorStop(0.5, arm % 2 ? 'rgba(255,130,55,0.52)' : 'rgba(220,55,70,0.48)');
          ag.addColorStop(1, 'rgba(255,230,175,0.9)');
          ctx.strokeStyle = ag;
          ctx.lineWidth = layer === 0 ? 5.5 : 2.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x1, y1);
          ctx.stroke();
        }
      }
      ctx.restore();
      // 3. Chân trời sự kiện (Event Horizon) đen đặc + vành photon sáng chói
      var coreR = vr * 0.34;
      ctx.fillStyle = '#07020a';
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.fill();
      var phG = ctx.createRadialGradient(0, 0, coreR * 0.8, 0, 0, coreR + 6);
      phG.addColorStop(0, 'rgba(255,245,215,0.95)');
      phG.addColorStop(0.45, 'rgba(255,145,55,0.65)');
      phG.addColorStop(1, 'rgba(255,60,20,0)');
      ctx.strokeStyle = phG;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(0, 0, coreR + 1.5, 0, Math.PI * 2);
      ctx.stroke();
      // 4. Vòng bụi vật chất bị hút chìm vào tâm (thay cho 4 mũi tên que xấu xí!)
      var dustN = (gfx.particles === 0) ? 4 : 12;
      for (var di = 0; di < dustN; di++) {
        var dp = ((time * (0.55 + fxHash(di + h.phase) * 0.5) + fxHash(di * 3.1 + h.phase)) % 1);
        var dAng = fxHash(di * 7.7 + h.phase) * Math.PI * 2 + vrot * 0.5 + (1 - dp) * 2.2;
        var dRad = coreR + (1 - dp) * (vr * 1.45);
        var dx0 = Math.cos(dAng) * dRad, dy0 = Math.sin(dAng) * dRad;
        var dx1 = Math.cos(dAng + 0.16) * (dRad - 7), dy1 = Math.sin(dAng + 0.16) * (dRad - 7);
        ctx.strokeStyle = 'rgba(255,210,145,' + (Math.sin(dp * Math.PI) * 0.78).toFixed(3) + ')';
        ctx.lineWidth = 1.2 + dp * 1.4;
        ctx.beginPath();
        ctx.moveTo(dx0, dy0);
        ctx.lineTo(dx1, dy1);
        ctx.stroke();
      }
      // 5. Vòng gợn lực hút mờ (không phải mũi tên!)
      var ringP = (time * 0.85 + h.phase) % 1;
      ctx.strokeStyle = 'rgba(255,175,110,' + ((1 - ringP) * 0.36).toFixed(3) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, vr * (1.45 - ringP * 0.95), 0, Math.PI * 2);
      ctx.stroke();
    } else if (h.type === 'meteor') {
      ctx.translate(h.x, h.y);
      var mrot = time * 2.2 + h.phase;
      // 1. Plasma tail cone: multi-stop #fff7d6 → #ff9b38 → #d9301e → smoke fade.
      var tg = ctx.createLinearGradient(h.r * 0.6, 0, h.r + 58, 0);
      tg.addColorStop(0, 'rgba(255,247,214,0.95)');
      tg.addColorStop(0.3, 'rgba(255,155,56,0.72)');
      tg.addColorStop(0.62, 'rgba(217,48,30,0.45)');
      tg.addColorStop(1, 'rgba(120,110,110,0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(h.r * 0.55, -h.r * 0.75);
      ctx.quadraticCurveTo(h.r + 34, -h.r * 0.28, h.r + 58, -h.r * 0.06);
      ctx.lineTo(h.r + 58, h.r * 0.06);
      ctx.quadraticCurveTo(h.r + 34, h.r * 0.28, h.r * 0.55, h.r * 0.75);
      ctx.closePath();
      ctx.fill();
      // 2. Bow shock: hot curved arc at the nose (travel direction: left).
      drawVolumetricGlow(-h.r * 0.85, 0, h.r * 0.85, 'rgba(255,244,214,0.5)', 'rgba(255,150,60,0.28)', 'rgba(120,30,10,0)');
      ctx.strokeStyle = 'rgba(255,240,200,0.75)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-h.r * 0.5, 0, h.r * 0.95, Math.PI * 0.62, Math.PI * 1.38);
      ctx.stroke();
      // 3. Ember sparks trailing behind (fixed seeds, zero allocation).
      var emN = (gfx.particles === 0) ? 4 : 9;
      for (var em = 0; em < emN; em++) {
        var ep = (time * (0.9 + fxHash(em * 3.3 + h.phase) * 0.8) + fxHash(em * 7.1)) % 1;
        var ex = h.r * 0.4 + ep * (h.r + 52);
        var ey = (fxHash(em * 5.9 + h.phase) - 0.5) * h.r * 1.1 * (1 - ep * 0.4);
        ctx.fillStyle = 'rgba(255,' + Math.round(150 + 90 * (1 - ep)) + ',60,' + (0.75 * (1 - ep)).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(ex, ey, 1.6 - ep, 0, Math.PI * 2);
        ctx.fill();
      }
      // 4. Basalt body rotating: lit polygon + glowing lava cracks.
      ctx.save();
      ctx.rotate(mrot);
      var mpts = [];
      for (var k = 0; k < 7; k++) {
        var ma = k * Math.PI * 2 / 7;
        var mrad = h.r * (0.99 + 0.13 * Math.sin(k * 2.3 + h.phase));
        mpts.push([Math.cos(ma) * mrad, Math.sin(ma) * mrad]);
      }
      drawLitPolygon(mpts, '#8d7a68', '#5a4234', '#241410', 'rgba(255,170,90,0.6)', '#2e1a12');
      for (var cr = 0; cr < 3; cr++) {
        var c1x = (fxHash(cr * 11.3 + h.phase) - 0.5) * h.r;
        var c1y = (fxHash(cr * 17.7 + h.phase) - 0.5) * h.r;
        var c2x = c1x + (fxHash(cr * 4.9) - 0.5) * h.r * 0.9;
        var c2y = c1y + (fxHash(cr * 8.3) - 0.5) * h.r * 0.9;
        drawElectricArc(c1x, c1y, c2x, c2y, 4, h.r * 0.16, cr * 3.1 + h.phase,
          cr % 2 ? '#ffe49a' : '#ff8d2b', 'rgba(255,141,43,0.35)', 1.4);
      }
      ctx.restore();
    } else if (h.type === 'diagbolt') {
      var cyc = h.t % 2.4;
      var bx = h.slantX || 0;
      if (cyc < 0.9) {
        // Charge phase: faint flickering plasma path + 6 converging charge
        // motes so the player reads 100% of the coming bolt line.
        var ca = 0.18 + 0.22 * Math.abs(Math.sin(time * 18));
        ctx.strokeStyle = 'rgba(140,205,255,' + ca.toFixed(3) + ')';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(h.x, 0);
        ctx.lineTo(h.x + bx, FLOOR);
        ctx.stroke();
        var moteN = (gfx.particles === 0) ? 3 : 6;
        for (var mi = 0; mi < moteN; mi++) {
          var mp = ((time * 1.3 + mi / moteN) % 1);
          var mx = h.x + bx * mp;
          var my = FLOOR * mp;
          ctx.fillStyle = 'rgba(190,235,255,' + (Math.sin(mp * Math.PI) * 0.8).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(mx, my, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        drawVolumetricGlow(h.x, 6, 14, 'rgba(200,240,255,0.4)', 'rgba(90,180,255,0.18)', 'rgba(20,60,120,0)');
      } else if (cyc < 1.0) {
        // Strike phase: 3-layer main bolt + fractal branches + burst glows.
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var segs = 14;
        var pxs = [], pys = [];
        for (var q = 0; q <= segs; q++) {
          var uu = q / segs;
          var xx = h.x + bx * uu;
          if (q > 0 && q < segs) xx += (fxHash(q * 17.3 + h.phase + Math.floor(time * 40)) - 0.5) * 30;
          pxs.push(xx);
          pys.push(FLOOR * uu);
        }
        var layers = [['rgba(150,110,255,0.28)', 15], ['rgba(110,190,255,0.5)', 7], ['#f4fbff', 2.4]];
        for (var ly = 0; ly < 3; ly++) {
          ctx.beginPath();
          ctx.moveTo(pxs[0], pys[0]);
          for (var lq = 1; lq <= segs; lq++) ctx.lineTo(pxs[lq], pys[lq]);
          ctx.strokeStyle = layers[ly][0];
          ctx.lineWidth = layers[ly][1];
          ctx.lineCap = 'round';
          ctx.stroke();
        }
        for (var br = 0; br < 3; br++) {
          var bq = 5 + br * 3;
          drawElectricArc(pxs[bq], pys[bq],
            pxs[bq] + (fxHash(br * 3.7 + h.phase) - 0.5) * 70, pys[bq] + 30,
            4, 10, br * 5.1 + h.phase, 'rgba(200,235,255,0.7)', 'rgba(140,110,255,0.25)', 1.2);
        }
        drawVolumetricGlow(h.x, 6, 22, 'rgba(220,245,255,0.75)', 'rgba(120,180,255,0.35)', 'rgba(30,60,140,0)');
        drawVolumetricGlow(h.x + bx, FLOOR - 4, 24, 'rgba(230,250,255,0.8)', 'rgba(130,190,255,0.4)', 'rgba(30,60,140,0)');
        ctx.globalCompositeOperation = 'source-over';
        ctx.restore();
      }
    } else if (h.type === 'plasma') {
      var flick = 0.55 + 0.45 * Math.abs(Math.sin(time * 16 + h.phase));
      drawVolumetricGlow(h.x, h.y, PLASMA_R + 22, 'rgba(220,250,255,0.6)', 'rgba(70,190,255,0.28)', 'rgba(0,40,120,0)');
      // Two counter-rotating tilted magnetic rings (front bright, back faint).
      for (var mg = 0; mg < 2; mg++) {
        var mAng = time * (mg === 0 ? 2.1 : -2.6) + h.phase + mg * 2;
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(mg === 0 ? 0.55 : -0.55);
        ctx.strokeStyle = 'rgba(190,240,255,' + (0.28 + 0.34 * flick).toFixed(2) + ')';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(0, 0, PLASMA_R + 9, (PLASMA_R + 9) * 0.36, mAng, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      // 3–4 live arcs crackling along the sphere.
      for (var pa = 0; pa < 4; pa++) {
        var pang = time * 3.2 + pa * Math.PI / 2 + h.phase;
        drawElectricArc(h.x + Math.cos(pang) * PLASMA_R * 0.55, h.y + Math.sin(pang) * PLASMA_R * 0.55,
          h.x + Math.cos(pang + 1.1) * (PLASMA_R + 2), h.y + Math.sin(pang + 1.1) * (PLASMA_R + 2),
          5, 5, pa * 2.9 + h.phase, pa % 2 ? '#bff4ff' : '#7ad8ff', 'rgba(122,216,255,0.3)', 1.5);
      }
      // Layered thermal core: electric-blue rim → pale white-blue → hot center.
      var core = ctx.createRadialGradient(h.x, h.y, 1, h.x, h.y, PLASMA_R);
      core.addColorStop(0, '#ffffff');
      core.addColorStop(0.35, '#e6fcff');
      core.addColorStop(0.72, '#8fe0ff');
      core.addColorStop(1, 'rgba(70,200,255,0.25)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(h.x, h.y, PLASMA_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#46c8ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(h.x, h.y, PLASMA_R, 0, Math.PI * 2);
      ctx.stroke();
    } else if (h.type === 'storm') {
      ctx.translate(h.x, h.y);
      var flashS = Math.pow(Math.max(0, Math.sin(time * 3.7 + h.phase * 2.1)), 14);
      // 1. Vùng khí quyển nhiễm điện lớn (không có viền elip cứng!)
      drawVolumetricGlow(0, 0, 118,
        flashS > 0.2 ? 'rgba(195,165,255,0.42)' : 'rgba(120,70,210,0.24)',
        'rgba(55,28,125,0.14)', 'rgba(15,8,40,0)');
      // 2. Các cuộn mây siêu bão xếp tầng theo hình cột giông
      var puffs = (gfx.particles === 0) ? 7 : 13;
      for (var sp = 0; sp < puffs; sp++) {
        var frac = sp / (puffs - 1) - 0.5;
        var sw = 48 + Math.sin(sp * 1.9 + h.phase) * 16 + (1 - Math.abs(frac) * 1.4) * 18;
        var sh = 24 + fxHash(sp * 5.3 + h.phase) * 14;
        var px = Math.sin(time * (0.9 + fxHash(sp) * 0.5) + sp * 1.7 + h.phase) * 18;
        var py = frac * 175;
        var cg = ctx.createRadialGradient(px - sw * 0.2, py - sh * 0.3, 2, px, py, sw);
        var lit = 0.08 + flashS * 0.42 * (1 - Math.abs(frac));
        cg.addColorStop(0, sp % 3 === 0
          ? 'rgba(' + Math.round(165 + lit * 90) + ',' + Math.round(125 + lit * 110) + ',255,0.40)'
          : 'rgba(' + Math.round(62 + lit * 110) + ',' + Math.round(42 + lit * 80) + ',128,0.52)');
        cg.addColorStop(0.55, 'rgba(38,22,82,0.32)');
        cg.addColorStop(1, 'rgba(18,10,42,0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(px, py, sw, 0, Math.PI * 2);
        ctx.fill();
      }
      // 3. Mắt bão xoáy dọc ở tâm cột giông
      for (var swi = 0; swi < 4; swi++) {
        var sa = time * 2.4 + swi * Math.PI / 2 + h.phase;
        var srY = Math.sin(sa) * 58;
        var srX = Math.cos(sa) * 34;
        ctx.strokeStyle = 'rgba(215,185,255,' + (0.28 + 0.24 * flashS).toFixed(3) + ')';
        ctx.lineWidth = 2.2 - swi * 0.3;
        ctx.beginPath();
        ctx.arc(srX * 0.2, srY * 0.3, 22 + swi * 9, sa, sa + 1.45);
        ctx.stroke();
      }
      // 4. Vệt gió ion & mưa tích điện nghiêng theo luồng bão
      var streaks = (gfx.particles === 0) ? 5 : 14;
      ctx.lineCap = 'round';
      for (var rk = 0; rk < streaks; rk++) {
        var rp = (time * (1.8 + fxHash(rk + 9) * 1.1) + fxHash(rk * 4.2 + h.phase)) % 1;
        var rx0 = (fxHash(rk * 2.7 + h.phase) - 0.5) * 105;
        var ry0 = -98 + rp * 196;
        ctx.strokeStyle = 'rgba(200,175,255,' + (Math.sin(rp * Math.PI) * 0.42).toFixed(3) + ')';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(rx0, ry0);
        ctx.lineTo(rx0 - 12, ry0 + 18);
        ctx.stroke();
      }
      // 5. Tia sét nhánh nội bộ chớp ngẫu nhiên giữa các tầng mây
      var boltBeat = Math.floor(time * 5 + h.phase * 3);
      if (fxHash(boltBeat * 9.1) > 0.52 || flashS > 0.15) {
        var bx0 = (fxHash(boltBeat + 1) - 0.5) * 44;
        var by0 = -78 + fxHash(boltBeat + 2) * 32;
        var bx1 = (fxHash(boltBeat + 3) - 0.5) * 46;
        var by1 = 44 + fxHash(boltBeat + 4) * 38;
        drawElectricArc(bx0, by0, bx1, by1, 8, 16, boltBeat * 3.7,
          'rgba(248,238,255,0.95)', 'rgba(170,115,255,0.38)', 2.1);
        drawElectricArc((bx0 + bx1) * 0.5, (by0 + by1) * 0.5, bx1 + (fxHash(boltBeat + 5) - 0.5) * 52, by1 - 24,
          4, 9, boltBeat * 5.2, 'rgba(225,205,255,0.75)', 'rgba(145,90,255,0.22)', 1.2);
      }
    } else if (h.type === 'satellite') {
      ctx.translate(h.x, h.y);
      ctx.rotate(Math.sin(h.t * 0.8 + h.phase) * 0.35);
      // Two solar wings with a slight perspective tilt + photovoltaic grid.
      for (var w2 = 0; w2 < 2; w2++) {
        var wx = w2 ? 13 : -35;
        ctx.save();
        ctx.transform(1, 0, w2 ? 0.06 : -0.06, 1, 0, 0);
        var pg = ctx.createLinearGradient(wx, -6, wx + 22, 6);
        pg.addColorStop(0, '#1d3a6e');
        pg.addColorStop(0.5, '#2c5aa8');
        pg.addColorStop(1, '#132748');
        ctx.fillStyle = pg;
        ctx.fillRect(wx, -6, 22, 12);
        ctx.strokeStyle = '#0d1730';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(wx + 11, -6); ctx.lineTo(wx + 11, 6);
        ctx.moveTo(wx, 0); ctx.lineTo(wx + 22, 0);
        ctx.stroke();
        // Starlight sheen sweeping diagonally across the panel.
        var shp = (time * 0.7 + h.phase + w2 * 0.4) % 1;
        var sheen = ctx.createLinearGradient(wx, -6, wx + 22, 6);
        sheen.addColorStop(0, 'rgba(190,220,255,0)');
        sheen.addColorStop(clamp(shp, 0.05, 0.95), 'rgba(190,220,255,0.35)');
        sheen.addColorStop(1, 'rgba(190,220,255,0)');
        ctx.fillStyle = sheen;
        ctx.fillRect(wx, -6, 22, 12);
        // One burnt/broken corner on the right wing.
        if (w2) {
          ctx.fillStyle = '#0b0d14';
          ctx.beginPath();
          ctx.moveTo(wx + 22, -6);
          ctx.lineTo(wx + 15, -6);
          ctx.lineTo(wx + 22, -1);
          ctx.closePath();
          ctx.fill();
        }
        ctx.strokeStyle = '#43507a';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(wx, -6, 22, 12);
        ctx.restore();
      }
      // Chamfered alloy bus wrapped in gold MLI foil, scratched steel face.
      var bg2 = ctx.createLinearGradient(-11, -9, 11, 9);
      bg2.addColorStop(0, '#d8a83c');
      bg2.addColorStop(0.45, '#a5761f');
      bg2.addColorStop(0.75, '#6e4d12');
      bg2.addColorStop(1, '#3d2a08');
      ctx.fillStyle = bg2;
      ctx.strokeStyle = '#241703';
      ctx.lineWidth = 1.6;
      rr(-11, -9, 22, 18, 3);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(60,40,8,0.5)';
      ctx.lineWidth = 0.8;
      for (var fl = -7; fl < 9; fl += 4) {
        ctx.beginPath();
        ctx.moveTo(-10, fl);
        ctx.lineTo(10, fl + 2);
        ctx.stroke();
      }
      var sg2 = ctx.createLinearGradient(-6, -4, 6, 6);
      sg2.addColorStop(0, '#9aa7bf');
      sg2.addColorStop(0.5, '#5d6b87');
      sg2.addColorStop(1, '#39445c');
      ctx.fillStyle = sg2;
      rr(-5, -3, 10, 8, 1.5);
      ctx.fill();
      // Parabolic antenna dish on top.
      ctx.fillStyle = '#c7d2e6';
      ctx.strokeStyle = '#2a3448';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, -9, 6, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#8b98b0';
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.lineTo(0, -14);
      ctx.stroke();
      // Red blinking beacon + small halo.
      var blink = 0.5 + 0.5 * Math.sin(time * 7 + h.phase);
      if (blink > 0.55 && !(typeof gfx !== 'undefined' && gfx.glow === 0)) {
        drawVolumetricGlow(4, -9, 9, 'rgba(255,90,80,0.5)', 'rgba(180,30,25,0.2)', 'rgba(60,5,5,0)');
      }
      ctx.fillStyle = 'rgba(255,80,70,' + (0.35 + 0.65 * blink).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(4, -9, 2, 0, Math.PI * 2);
      ctx.fill();
      // Tiny spark snapping from the broken frame.
      if (fxHash(Math.floor(time * 3) + h.phase) > 0.5) {
        drawElectricArc(13, -6, 21, -3, 4, 3, h.phase,
          'rgba(255,240,190,0.85)', 'rgba(255,190,90,0.3)', 1.1);
      }
    } else if (h.type === 'ring') {
      // 3D titanium acceleration gate: back half here, front half in
      // drawRingFront() so the bird flies through the middle.
      var rx = h.rx || 18;
      ctx.translate(h.x, h.y);
      if (!h.threaded) {
        // Ultra-thin gate membrane + breathing center mark.
        ctx.save();
        ctx.fillStyle = 'rgba(158,234,255,0.06)';
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 0.92, h.r * 0.94, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(158,234,255,' + (0.28 + 0.16 * Math.sin(time * 7)).toFixed(2) + ')';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(-rx - 14, 0);
        ctx.lineTo(rx + 14, 0);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      ctx.save();
      ctx.scale((rx + 18) / (h.r + 18), 1);
      drawGlow('cyan', 0, 0, h.r + 18, h.threaded ? 0.85 : 0.2);
      ctx.restore();
      // 4-layer titanium body (back half).
      var colB = h.threaded ? ['#2d6b7a', '#6ad4ea', '#c9f6ff'] : ['#2f3b52', '#5d6f95', '#93a8cc'];
      for (var rb = 0; rb < 4; rb++) {
        ctx.beginPath();
        ctx.lineWidth = 12 - rb * 2.6;
        ctx.strokeStyle = colB[rb];
        ctx.ellipse(0, 0, rx, h.r, 0, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
      }
      // Moving cyan/gold energy line hugging the inner rim.
      var ea = -Math.PI / 2 + ((time * 1.6 + h.phase) % 1) * Math.PI;
      ctx.strokeStyle = (Math.floor(time * 2 + h.phase) % 2) ? 'rgba(90,230,255,0.85)' : 'rgba(255,205,90,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.88, h.r * 0.9, 0, ea - 0.3, ea + 0.3);
      ctx.stroke();
      // Glowing anchor studs top and bottom.
      for (var an = 0; an < 2; an++) {
        var ay = an ? h.r * 0.98 : -h.r * 0.98;
        ctx.fillStyle = h.threaded ? '#c9f6ff' : '#b9c8e6';
        ctx.beginPath();
        ctx.arc(0, ay, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#33405a';
        ctx.lineWidth = 1;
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
        // Red LED strobe + tiny sparks while winding up.
        ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(time * 22));
        ctx.strokeStyle = '#ff5a4d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, h.r + 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
        drawElectricArc(h.r * 0.7, -h.r * 0.5, h.r + 10, -h.r * 0.9, 3, 4, time * 9,
          'rgba(255,220,150,0.9)', 'rgba(255,120,60,0.4)', 1.2);
      }
      drawGlow('dangerRed', 0, 0, h.r + 22, warn ? 1 : 0.55);

      var hingeX = h.r * 0.5;
      var tipX = -h.r * 1.5;
      var openAng = 0.06 + jawOpen * 0.4;

      // Deep furnace throat: dark pit + red-orange core lighting the fangs.
      ctx.fillStyle = '#14030a';
      ctx.beginPath();
      ctx.ellipse(-h.r * 0.55, 0, h.r * 0.95, 6 + jawOpen * h.r * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      var fg2 = ctx.createRadialGradient(-h.r * 0.75, 0, 1, -h.r * 0.55, 0, h.r * 0.8);
      fg2.addColorStop(0, 'rgba(255,150,60,' + (0.4 + jawOpen * 0.3).toFixed(2) + ')');
      fg2.addColorStop(0.55, 'rgba(200,40,40,0.3)');
      fg2.addColorStop(1, 'rgba(60,8,12,0)');
      ctx.fillStyle = fg2;
      ctx.beginPath();
      ctx.ellipse(-h.r * 0.55, 0, h.r * 0.75, 3 + jawOpen * h.r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      // Furnace belly glow scaled with the jaw (P3.2).
      drawGlow('amber', -h.r * 0.6, 0, h.r * (0.65 + jawOpen * 0.4), 0.38);

      for (var jh = 0; jh < 2; jh++) {
        ctx.save();
        ctx.translate(hingeX, 0);
        if (jh) ctx.scale(1, -1);
        ctx.rotate(openAng);
        // Faceted industrial steel plate, full-depth (-h.r*0.42..+h.r*0.10).
        var jg = ctx.createLinearGradient(0, -h.r * 0.42, 0, h.r * 0.10);
        jg.addColorStop(0, jh ? '#5d6a84' : '#7b8aa8');
        jg.addColorStop(0.55, jh ? '#46506a' : '#5d6a88');
        jg.addColorStop(1, '#2b3348');
        ctx.fillStyle = jg;
        ctx.strokeStyle = '#1c2334';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(2, -9);
        ctx.lineTo(-h.r * 0.35, -h.r * 0.42);
        ctx.lineTo(-h.r * 0.85, -h.r * 0.30);
        ctx.lineTo(tipX - hingeX, -h.r * 0.20);
        ctx.lineTo(tipX - hingeX, h.r * 0.10);
        ctx.lineTo(-h.r * 0.7, -2);
        ctx.lineTo(2, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Yellow/black hazard stripes along the outer edge.
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(-h.r * 0.4, -h.r * 0.40);
        ctx.lineTo(-h.r * 0.8, -h.r * 0.29);
        ctx.lineTo(tipX - hingeX, -h.r * 0.19);
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(20,16,10,0.85)';
        ctx.stroke();
        ctx.lineWidth = 3;
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = '#e8b93a';
        ctx.stroke();
        ctx.setLineDash([]);
        // Hydraulic piston stretching with jawOpen.
        var pl = 9 + jawOpen * 5;
        var pTh = Math.max(4, h.r * 0.07);
        ctx.strokeStyle = '#71809c';
        ctx.lineWidth = pTh;
        ctx.beginPath();
        ctx.moveTo(-3, -10);
        ctx.lineTo(-3 - pl * 0.55, -13);
        ctx.stroke();
        ctx.strokeStyle = '#a9b6d0';
        ctx.lineWidth = Math.max(1.8, pTh * 0.5);
        ctx.beginPath();
        ctx.moveTo(-3 - pl * 0.5, -13);
        ctx.lineTo(-3 - pl, -15);
        ctx.stroke();
        // Six staggered industrial fangs (P3.2): ~2× taller, lit + shaded faces.
        var toothStep = h.r * 0.255;
        for (var jt = 0; jt < 6; jt++) {
          var jtx = h.r * 0.08 - jt * toothStep + (jh ? toothStep * 0.35 : 0);
          var halfBase = Math.max(5.5, h.r * 0.115);
          var jty = Math.max(18, h.r * (0.34 - Math.abs(jt - 2.5) * 0.032));
          // Shaded right face.
          ctx.fillStyle = '#b9c4dc';
          ctx.strokeStyle = '#9aa8c4';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(jtx - halfBase, -1.5);
          ctx.lineTo(jtx + halfBase, -1.5);
          ctx.lineTo(jtx, jty);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Lit left face.
          ctx.fillStyle = '#e8eefc';
          ctx.beginPath();
          ctx.moveTo(jtx - halfBase, -1.5);
          ctx.lineTo(jtx, jty);
          ctx.lineTo(jtx, -1.5);
          ctx.closePath();
          ctx.fill();
          // Rust/blood streak down the tooth.
          ctx.strokeStyle = 'rgba(150,50,40,0.35)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(jtx - 1, jty * 0.25);
          ctx.lineTo(jtx - 2, jty * 0.7);
          ctx.stroke();
        }
        ctx.restore();
      }
      // Hinge cap and bolts on the right.
      ctx.fillStyle = '#39445c';
      ctx.strokeStyle = '#151b28';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hingeX, 0, h.r * 0.30, 0, Math.PI * 2);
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
      // Soft steam-wave ring right after the snap.
      if (jw >= 1.25 && jw < 1.5) {
        var wp = (jw - 1.25) / 0.25;
        ctx.strokeStyle = 'rgba(230,245,255,' + ((1 - wp) * 0.4).toFixed(3) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(tipX * 0.4, 0, h.r * (0.6 + wp * 0.9), 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (h.type === 'shards') {
      // Faint orbital dust ring linking the 3 shards.
      ctx.strokeStyle = 'rgba(190,225,255,0.14)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(h.x, h.y, shardDist(h), 0, Math.PI * 2);
      ctx.stroke();
      for (var i2 = 0; i2 < 3; i2++) {
        var ang = h.spin + i2 * Math.PI * 2 / 3;
        var sx = h.x + Math.cos(ang) * shardDist(h);
        var sy = h.y + Math.sin(ang) * shardDist(h);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(ang * 2);
        var spts = [];
        for (var v = 0; v < 7; v++) {
          var va = v * Math.PI * 2 / 7;
          var svr = 11 * (0.8 + 0.28 * Math.sin(v * 3.1 + i2 * 2));
          spts.push([Math.cos(va) * svr, Math.sin(va) * svr]);
        }
        drawLitPolygon(spts, '#a99a8a', '#6d5c4e', '#2f241c', 'rgba(190,235,255,0.55)', '#3a2c22');
        // Ice/cyan crystal streak inside each shard.
        ctx.strokeStyle = 'rgba(140,225,255,0.6)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-4, 3);
        ctx.lineTo(2, -1);
        ctx.lineTo(5, -4);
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
    if (h.threaded) {
      // Aurora burst while the bird threads the gate.
      drawVolumetricGlow(0, 0, rx + 26, 'rgba(190,255,250,0.5)', 'rgba(90,220,235,0.3)', 'rgba(10,60,80,0)');
    }
    var colF = h.threaded ? ['#3b8796', '#8be4f6', '#e6fbff'] : ['#39455f', '#7486ad', '#b9c9e6'];
    for (var rb = 0; rb < 4; rb++) {
      ctx.beginPath();
      ctx.lineWidth = 13 - rb * 2.8;
      ctx.strokeStyle = colF[rb];
      ctx.ellipse(0, 0, rx, h.r, 0, Math.PI / 2, Math.PI * 1.5);
      ctx.stroke();
    }
    var ea = Math.PI / 2 + ((time * 1.6 + h.phase) % 1) * Math.PI;
    ctx.strokeStyle = (Math.floor(time * 2 + h.phase) % 2) ? 'rgba(90,230,255,0.9)' : 'rgba(255,205,90,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.88, h.r * 0.9, 0, ea - 0.3, ea + 0.3);
    ctx.stroke();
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
    drawGlow('gold', 0, -24, 38, 0.24);
    var eyeBoost = (typeof isBossPhase2 === 'function' && isBossPhase2()) ? 0.9 : 0.72;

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
      drawGlow('dangerRed', -5.2, -35, 9, eyeBoost);
      drawGlow('dangerRed', 6.8, -35, 9, eyeBoost);
      ctx.restore();
      ctx.fillStyle = '#ff1e1e';
      ctx.beginPath();
      ctx.arc(-4.7, -35, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(7.3, -35, 2.1, 0, Math.PI * 2);
      ctx.fill();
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

    // Specular sheen sliding with the key's rotation (P4.5).
    var sheenA = Math.sin(angle * 2 + time * 0.7);
    ctx.fillStyle = 'rgba(255,250,215,' + (0.08 + 0.09 * sheenA).toFixed(3) + ')';
    ctx.beginPath();
    ctx.ellipse(-3 - sheenA * 4, -33 + sheenA * 3, 5.5, 8, -0.5, 0, Math.PI * 2);
    ctx.fill();
    // Phase 2: eyes burn with a red-hot halo (P4.5).
    if (typeof isBossPhase2 === 'function' && isBossPhase2() && gfx.glow > 0) {
      drawGlow('fire', -6, -35, 14, 0.5);
      drawGlow('fire', 6, -35, 14, 0.5);
    }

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
    if (skin !== 'nonla' && skin !== 'paperplane' && skin !== 'supernova') {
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

    // Jetpack + tail feathers (paperplane has origami fins; supernova has plasma horns).
    if (skin !== 'paperplane' && skin !== 'supernova') {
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
    }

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

    // Supernova: back (upper) half of the tilted accretion disc, behind head/body.
    if (skin === 'supernova') {
      ctx.save();
      ctx.translate(0, r * 0.22);
      ctx.rotate(-0.22);
      var dsk = [['#4de8ff', 1.32, 0.28], ['#fff1a8', 1.18, 0.20], ['#ff4f9a', 1.04, 0.13]];
      for (var db = 0; db < 3; db++) {
        ctx.strokeStyle = dsk[db][0];
        ctx.lineWidth = lw * (1.35 - db * 0.28);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * dsk[db][1], r * dsk[db][2], 0, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Rim light on the upper back for the 16 classic skins (P4.2).
    if (skin !== 'paperplane' && skin !== 'moss' && skin !== 'jade' && skin !== 'scout' &&
        skin !== 'glacier' && skin !== 'cobalt' && skin !== 'diver' && skin !== 'solar' &&
        skin !== 'clockwork' && skin !== 'valkyrie' && skin !== 'magma' && skin !== 'crimson' &&
        skin !== 'supernova' && skin !== 'voidwalker' && skin !== 'nebula' && skin !== 'celestial') {
      ctx.strokeStyle = accent.cool ? 'rgba(190,235,255,0.3)' : 'rgba(255,255,255,0.22)';
      ctx.lineWidth = lw * 0.55;
      ctx.beginPath();
      ctx.arc(0, r * 0.05, r * 0.9, Math.PI * 1.15, Math.PI * 1.62);
      ctx.stroke();
    }

    // Flappy body: radial gradient gives the yellow ball smooth volume.
    if (skin !== 'paperplane') {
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
    }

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

    if (skin === 'paperplane') {
      // Origami paper body: sharp nose, three lit facets + fanned tail fins.
      var ppx = r * 1.28, pty = -r * 0.62, pby = r * 0.72, pbx = -r * 1.02;
      // Bottom folded facet (darkest).
      ctx.fillStyle = '#9fb4cc';
      ctx.strokeStyle = '#526d8a';
      ctx.lineWidth = lw * 0.5;
      ctx.beginPath();
      ctx.moveTo(ppx, r * 0.05);
      ctx.lineTo(pbx, pby);
      ctx.lineTo(-r * 0.1, r * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Middle facet.
      ctx.fillStyle = '#dde7f2';
      ctx.beginPath();
      ctx.moveTo(ppx, r * 0.05);
      ctx.lineTo(pbx, pty);
      ctx.lineTo(-r * 0.1, r * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Top facet (brightest, catches the light).
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(ppx, r * 0.05);
      ctx.lineTo(pbx, pty);
      ctx.lineTo(-r * 0.06, -r * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Sharp fold creases.
      ctx.strokeStyle = '#526d8a';
      ctx.lineWidth = lw * 0.42;
      ctx.beginPath();
      ctx.moveTo(ppx, r * 0.05);
      ctx.lineTo(-r * 0.1, r * 0.16);
      ctx.moveTo(-r * 0.06, -r * 0.4);
      ctx.lineTo(pbx, pby);
      ctx.stroke();
      // Fanned paper tail fins.
      ctx.fillStyle = '#e8f0f8';
      ctx.beginPath();
      ctx.moveTo(pbx + r * 0.14, -r * 0.28);
      ctx.lineTo(-r * 1.38, -r * 0.66);
      ctx.lineTo(-r * 1.18, -r * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c4d4e6';
      ctx.beginPath();
      ctx.moveTo(pbx + r * 0.14, r * 0.3);
      ctx.lineTo(-r * 1.34, r * 0.74);
      ctx.lineTo(-r * 1.1, r * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    if (skin === 'moss') {
      // Cracked bark shell with moss gradient, spores and a leafy sprout.
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.96, r * 0.79, 0, 0, Math.PI * 2);
      ctx.clip();
      // Bark base with vertical cracks.
      ctx.fillStyle = '#5c4a38';
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.strokeStyle = 'rgba(38,28,20,0.8)';
      ctx.lineWidth = 1.2;
      for (var mc = -2; mc <= 2; mc++) {
        ctx.beginPath();
        ctx.moveTo(mc * r * 0.36, -r * 0.8);
        ctx.quadraticCurveTo(mc * r * 0.42, 0, mc * r * 0.34, r * 0.85);
        ctx.stroke();
      }
      // Moss gradient hugging the lower body.
      var mossG = ctx.createLinearGradient(0, -r * 0.1, 0, r * 0.85);
      mossG.addColorStop(0, 'rgba(96,176,84,0)');
      mossG.addColorStop(0.5, 'rgba(96,176,84,0.75)');
      mossG.addColorStop(1, 'rgba(46,140,128,0.95)');
      ctx.fillStyle = mossG;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.42, r * 0.9, r * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Four glowing spore dots.
      var mps = [[-0.5, 0.34], [-0.12, 0.52], [0.3, 0.4], [-0.34, 0.16]];
      for (var mp = 0; mp < mps.length; mp++) {
        ctx.fillStyle = 'rgba(190,255,214,0.95)';
        ctx.beginPath();
        ctx.arc(mps[mp][0] * r, mps[mp][1] * r, r * 0.055, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(120,230,170,0.35)';
        ctx.beginPath();
        ctx.arc(mps[mp][0] * r, mps[mp][1] * r, r * 0.13, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      // Three-leaf sprout with lit veins on the head.
      ctx.strokeStyle = '#3f7d3a';
      ctx.lineWidth = lw * 0.4;
      ctx.beginPath();
      ctx.moveTo(-r * 0.04, -r * 0.78);
      ctx.lineTo(-r * 0.04, -r * 1.12);
      ctx.stroke();
      var lv = [[-0.3, -1.18, -0.9], [0.02, -1.3, 0], [0.34, -1.16, 0.9]];
      for (var ml = 0; ml < 3; ml++) {
        ctx.fillStyle = ml === 1 ? '#8fdc7a' : '#6abf5e';
        ctx.beginPath();
        ctx.ellipse(lv[ml][0] * r, lv[ml][1] * r, r * 0.17, r * 0.07, lv[ml][2], 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(230,255,210,0.7)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(-r * 0.04, -r * 1.1);
        ctx.lineTo(lv[ml][0] * r * 0.9, lv[ml][1] * r * 0.98);
        ctx.stroke();
      }
    }

    if (skin === 'jade') {
      // Faceted glass-jade shell + water reflection + gold collar and coin tassel.
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.96, r * 0.79, 0, 0, Math.PI * 2);
      ctx.clip();
      var jg = ctx.createLinearGradient(-r * 0.7, -r * 0.7, r * 0.6, r * 0.6);
      jg.addColorStop(0, '#8ff0d8');
      jg.addColorStop(0.45, '#3cb894');
      jg.addColorStop(1, '#136b58');
      ctx.fillStyle = jg;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      // Facet planes: darker polygons suggesting cut glass.
      ctx.fillStyle = 'rgba(10,60,50,0.35)';
      ctx.beginPath();
      ctx.moveTo(r * 0.1, -r * 0.75);
      ctx.lineTo(r * 0.85, -r * 0.2);
      ctx.lineTo(r * 0.3, r * 0.3);
      ctx.lineTo(-r * 0.2, -r * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(230,255,248,0.28)';
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, -r * 0.1);
      ctx.lineTo(-r * 0.1, -r * 0.72);
      ctx.lineTo(-r * 0.3, r * 0.2);
      ctx.closePath();
      ctx.fill();
      // Diagonal water reflection streak.
      var jw = ctx.createLinearGradient(-r * 0.6, -r * 0.6, r * 0.4, r * 0.5);
      jw.addColorStop(0, 'rgba(255,255,255,0)');
      jw.addColorStop(0.5, 'rgba(235,255,250,0.45)');
      jw.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = jw;
      ctx.save();
      ctx.rotate(-0.5);
      ctx.fillRect(-r * 1.4, r * 0.14, r * 2.8, r * 0.2);
      ctx.restore();
      ctx.restore();
      // Carved gold collar around the neck.
      ctx.strokeStyle = '#f0b23a';
      ctx.lineWidth = lw * 0.7;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.52, r * 0.6, r * 0.2, 0, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();
      ctx.strokeStyle = '#bf851d';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.52, r * 0.6, r * 0.2, 0, Math.PI * 0.2, Math.PI * 0.8);
      ctx.stroke();
      // Jade coin charm with a red tassel at the tail.
      ctx.fillStyle = '#f0b23a';
      ctx.beginPath();
      ctx.arc(-r * 0.95, r * 0.34, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2fae8d';
      ctx.beginPath();
      ctx.arc(-r * 0.95, r * 0.34, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c4342a';
      ctx.fillRect(-r * 0.99, r * 0.46, r * 0.05, r * 0.26);
      ctx.fillRect(-r * 0.9, r * 0.46, r * 0.05, r * 0.26);
    }

    if (skin === 'scout') {
      // Tactical cap with stitched brim, chest strap and antenna.
      ctx.fillStyle = '#314229';
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.62, r * 0.62, r * 0.36, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      // Cap crown gradient + stitching.
      var scG = ctx.createLinearGradient(0, -r * 1.0, 0, -r * 0.6);
      scG.addColorStop(0, '#4a6038');
      scG.addColorStop(1, '#2c3a24');
      ctx.fillStyle = scG;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.66, r * 0.58, r * 0.34, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(220,232,207,0.4)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(-r * 0.4, -r * 0.7);
      ctx.quadraticCurveTo(0, -r * 1.0, r * 0.4, -r * 0.7);
      ctx.stroke();
      ctx.fillStyle = '#7ea650';
      ctx.fillRect(-r * 0.66, -r * 0.64, r * 1.32, r * 0.1);
      // Chest strap with buckle.
      ctx.strokeStyle = '#4d3720';
      ctx.lineWidth = lw * 0.9;
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, -r * 0.22);
      ctx.quadraticCurveTo(0, r * 0.3, r * 0.72, -r * 0.22);
      ctx.stroke();
      ctx.fillStyle = '#d49a4c';
      ctx.fillRect(-r * 0.1, r * 0.06, r * 0.2, r * 0.14);
      ctx.strokeStyle = '#8a6842';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(-r * 0.1, r * 0.06, r * 0.2, r * 0.14);
      // Thin antenna with an orange tip.
      ctx.strokeStyle = '#314229';
      ctx.lineWidth = lw * 0.4;
      ctx.beginPath();
      ctx.moveTo(r * 0.2, -r * 0.9);
      ctx.lineTo(r * 0.42, -r * 1.22);
      ctx.stroke();
      ctx.fillStyle = '#e69a2e';
      ctx.beginPath();
      ctx.arc(r * 0.44, -r * 1.24, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }

    if (skin === 'glacier') {
      // Five two-tone ice shards cresting the back + frost belly + crystal cracks.
      var gsh = [[-0.62, -0.3, 0.34], [-0.34, -0.52, 0.46], [0.0, -0.64, 0.56], [0.32, -0.5, 0.42], [0.58, -0.28, 0.3]];
      for (var gs = 0; gs < gsh.length; gs++) {
        var ggx = gsh[gs][0] * r, ggy = gsh[gs][1] * r, ggl = gsh[gs][2] * r;
        // Dark back face then lit front face for each shard.
        ctx.fillStyle = '#5bb4e5';
        ctx.beginPath();
        ctx.moveTo(ggx - ggl * 0.34, ggy + r * 0.1);
        ctx.lineTo(ggx + ggl * 0.18, ggy - ggl);
        ctx.lineTo(ggx + ggl * 0.34, ggy + r * 0.1);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#cdeeff';
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(ggx - ggl * 0.34, ggy + r * 0.1);
        ctx.lineTo(ggx + ggl * 0.02, ggy - ggl);
        ctx.lineTo(ggx + ggl * 0.18, ggy - ggl);
        ctx.lineTo(ggx - ggl * 0.1, ggy + r * 0.1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Frost mist band along the belly.
      var frG = ctx.createLinearGradient(0, r * 0.1, 0, r * 0.75);
      frG.addColorStop(0, 'rgba(200,240,255,0)');
      frG.addColorStop(1, 'rgba(210,245,255,0.55)');
      ctx.fillStyle = frG;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.48, r * 0.78, r * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      // Blue-white crystal crack stripes.
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.1);
      ctx.lineTo(-r * 0.24, r * 0.1);
      ctx.lineTo(-r * 0.4, r * 0.34);
      ctx.moveTo(r * 0.24, -r * 0.3);
      ctx.lineTo(r * 0.1, -r * 0.04);
      ctx.lineTo(r * 0.34, r * 0.14);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(120,200,240,0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.1);
      ctx.lineTo(-r * 0.24, r * 0.1);
      ctx.stroke();
    }

    if (skin === 'cobalt') {
      // Aerodynamic neon stripes + capacitor horns + chest energy core.
      ctx.strokeStyle = 'rgba(92,225,255,0.9)';
      ctx.lineWidth = lw * 0.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, -r * 0.34);
      ctx.lineTo(-r * 0.1, -r * 0.06);
      ctx.moveTo(-r * 0.62, r * 0.06);
      ctx.lineTo(r * 0.06, r * 0.36);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = lw * 0.22;
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, -r * 0.34);
      ctx.lineTo(-r * 0.1, -r * 0.06);
      ctx.stroke();
      // Twin steel capacitor horns behind the neck.
      ctx.fillStyle = '#8fa2bd';
      ctx.strokeStyle = '#3a4a63';
      ctx.lineWidth = 1;
      for (var ch = 0; ch < 2; ch++) {
        var chx = -r * (0.72 + ch * 0.3), chy = -r * (0.52 + ch * 0.16);
        rr(chx - 2, chy - 5, 4, 10, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffd34e';
        ctx.beginPath();
        ctx.arc(chx, chy - 6, 1.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#8fa2bd';
      }
      // Round energy core on the chest.
      var cbG = ctx.createRadialGradient(r * 0.1, r * 0.28, 0.5, r * 0.1, r * 0.28, r * 0.24);
      cbG.addColorStop(0, '#e8f6ff');
      cbG.addColorStop(0.55, '#2f7bff');
      cbG.addColorStop(1, 'rgba(47,123,255,0)');
      ctx.fillStyle = cbG;
      ctx.beginPath();
      ctx.arc(r * 0.1, r * 0.28, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1c4a99';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(r * 0.1, r * 0.28, r * 0.13, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (skin === 'diver') {
      // Brass diving helmet rim with 8 rivets + air hose + chest strap.
      ctx.strokeStyle = '#8a5a2a';
      ctx.lineWidth = lw * 0.9;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.3, r * 0.86, r * 0.74, 0, Math.PI * 0.98, Math.PI * 2.06);
      ctx.stroke();
      ctx.fillStyle = '#c46a3a';
      ctx.strokeStyle = '#6b3a16';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.3, r * 0.86, r * 0.74, 0, Math.PI * 1.02, Math.PI * 2.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Eight rivets around the visor rim.
      ctx.fillStyle = '#f2c078';
      for (var dr = 0; dr < 8; dr++) {
        var da = Math.PI * 1.06 + dr * Math.PI * 0.12;
        ctx.beginPath();
        ctx.arc(Math.cos(da) * r * 0.82, -r * 0.3 + Math.sin(da) * r * 0.7, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      // Curved air hose to the back tank.
      ctx.strokeStyle = '#6b4a26';
      ctx.lineWidth = lw * 0.8;
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, -r * 0.6);
      ctx.quadraticCurveTo(-r * 1.3, -r * 0.4, -r * 1.2, r * 0.24);
      ctx.stroke();
      ctx.fillStyle = '#8a6842';
      rr(-r * 1.34, r * 0.2, r * 0.3, r * 0.42, 3);
      ctx.fill();
      ctx.strokeStyle = '#4d3720';
      ctx.lineWidth = 1;
      rr(-r * 1.34, r * 0.2, r * 0.3, r * 0.42, 3);
      ctx.stroke();
      // Leather chest strap with brass buckle.
      ctx.strokeStyle = '#4d3720';
      ctx.lineWidth = lw * 1.1;
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, -r * 0.3);
      ctx.quadraticCurveTo(0, r * 0.12, r * 0.8, -r * 0.3);
      ctx.stroke();
      ctx.fillStyle = '#d49a4c';
      ctx.fillRect(-r * 0.14, -r * 0.06, r * 0.3, r * 0.24);
      ctx.strokeStyle = '#8a6842';
      ctx.lineWidth = lw * 0.35;
      ctx.strokeRect(-r * 0.14, -r * 0.06, r * 0.3, r * 0.24);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.06);
      ctx.lineTo(0, r * 0.18);
      ctx.stroke();
    }

    if (skin === 'solar') {
      // Blazing core-to-edge body gradient + 12-ray layered corona.
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.96, r * 0.79, 0, 0, Math.PI * 2);
      ctx.clip();
      var solG = ctx.createRadialGradient(-r * 0.1, -r * 0.1, r * 0.1, 0, r * 0.05, r * 1.05);
      solG.addColorStop(0, '#fffbe8');
      solG.addColorStop(0.4, '#ffe27a');
      solG.addColorStop(0.75, '#ff9e3d');
      solG.addColorStop(1, '#e8541e');
      ctx.fillStyle = solG;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.restore();
      // Alternating long/short corona rays, yellow→orange fade.
      for (var sr2 = 0; sr2 < 12; sr2++) {
        var sa2 = sr2 * Math.PI / 6 - Math.PI / 2;
        var rayL = sr2 % 2 ? r * 1.18 : r * 1.44;
        var rayG = ctx.createLinearGradient(0, 0, Math.cos(sa2) * rayL, Math.sin(sa2) * rayL);
        rayG.addColorStop(0, 'rgba(255,228,120,0.75)');
        rayG.addColorStop(1, 'rgba(255,150,40,0)');
        ctx.strokeStyle = rayG;
        ctx.lineWidth = lw * (sr2 % 2 ? 0.4 : 0.65);
        ctx.beginPath();
        ctx.moveTo(Math.cos(sa2) * r * 1.0, r * 0.05 + Math.sin(sa2) * r * 0.86);
        ctx.lineTo(Math.cos(sa2) * rayL, r * 0.05 + Math.sin(sa2) * rayL * 0.9);
        ctx.stroke();
      }
    }

    if (skin === 'clockwork') {
      // Brass panel shell + glass belly with flowing hourglass + gears + key.
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.96, r * 0.79, 0, 0, Math.PI * 2);
      ctx.clip();
      var cwG = ctx.createLinearGradient(0, -r, 0, r);
      cwG.addColorStop(0, '#f0d089');
      cwG.addColorStop(0.5, '#cfa052');
      cwG.addColorStop(1, '#8a6524');
      ctx.fillStyle = cwG;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      // Panel seams.
      ctx.strokeStyle = 'rgba(92,67,38,0.85)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-r, -r * 0.28);
      ctx.quadraticCurveTo(0, -r * 0.16, r, -r * 0.3);
      ctx.moveTo(-r, r * 0.42);
      ctx.quadraticCurveTo(0, r * 0.54, r, r * 0.4);
      ctx.moveTo(-r * 0.3, -r * 0.9);
      ctx.lineTo(-r * 0.34, r * 0.9);
      ctx.moveTo(r * 0.34, -r * 0.88);
      ctx.lineTo(r * 0.3, r * 0.9);
      ctx.stroke();
      // Transparent glass belly revealing a pouring golden hourglass.
      ctx.fillStyle = 'rgba(240,246,220,0.5)';
      ctx.beginPath();
      ctx.ellipse(0, r * 0.42, r * 0.4, r * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd978';
      ctx.beginPath();
      ctx.moveTo(-r * 0.16, r * 0.24);
      ctx.lineTo(r * 0.16, r * 0.24);
      ctx.lineTo(0, r * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, r * 0.44);
      ctx.lineTo(-r * 0.12, r * 0.66);
      ctx.lineTo(r * 0.12, r * 0.66);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.42, r * 0.4, r * 0.26, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      // Two open brass gears on the back.
      for (var cg2 = 0; cg2 < 2; cg2++) {
        var cgx = -r * (0.3 + cg2 * 0.46), cgy = -r * (0.68 + cg2 * 0.1), cgr = r * (0.2 - cg2 * 0.05);
        ctx.strokeStyle = '#a87c34';
        ctx.lineWidth = lw * 0.5;
        ctx.beginPath();
        ctx.arc(cgx, cgy, cgr, 0, Math.PI * 2);
        ctx.stroke();
        for (var ct2 = 0; ct2 < 8; ct2++) {
          var ca2 = ct2 * Math.PI / 4 + cg2;
          ctx.beginPath();
          ctx.moveTo(cgx + Math.cos(ca2) * cgr, cgy + Math.sin(ca2) * cgr);
          ctx.lineTo(cgx + Math.cos(ca2) * cgr * 1.32, cgy + Math.sin(ca2) * cgr * 1.32);
          ctx.stroke();
        }
        ctx.fillStyle = '#cfa052';
        ctx.beginPath();
        ctx.arc(cgx, cgy, cgr * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      // Large wind-up key at the back.
      ctx.strokeStyle = '#5c4326';
      ctx.lineWidth = lw * 0.55;
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, r * 0.12);
      ctx.lineTo(-r * 1.18, r * 0.12);
      ctx.stroke();
      ctx.strokeStyle = '#cfa052';
      ctx.lineWidth = lw * 0.8;
      ctx.beginPath();
      ctx.arc(-r * 1.24, r * 0.12, r * 0.16, 0, Math.PI * 2);
      ctx.moveTo(-r * 1.24, r * 0.12 - r * 0.16);
      ctx.lineTo(-r * 1.24, r * 0.12 + r * 0.16);
      ctx.stroke();
    }

    if (skin === 'valkyrie') {
      // Battle helm with golden wings + engraved V breastplate + metal sheen.
      // Winged helm sides.
      for (var vw = 0; vw < 2; vw++) {
        ctx.save();
        if (vw) ctx.scale(-1, 1);
        var vkG = ctx.createLinearGradient(r * 0.4, -r * 0.9, r * 1.3, -r * 0.5);
        vkG.addColorStop(0, '#fff3c0');
        vkG.addColorStop(0.55, '#ffe07a');
        vkG.addColorStop(1, '#c9992e');
        ctx.fillStyle = vkG;
        ctx.strokeStyle = '#8a6414';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(r * 0.32, -r * 0.62);
        ctx.quadraticCurveTo(r * 0.9, -r * 1.04, r * 1.34, -r * 0.66);
        ctx.quadraticCurveTo(r * 0.94, -r * 0.66, r * 0.66, -r * 0.4);
        ctx.quadraticCurveTo(r * 0.5, -r * 0.5, r * 0.32, -r * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      // Helm dome.
      var vhG = ctx.createLinearGradient(0, -r * 1.0, 0, -r * 0.5);
      vhG.addColorStop(0, '#ffe89a');
      vhG.addColorStop(1, '#c9992e');
      ctx.fillStyle = vhG;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.6, r * 0.6, r * 0.38, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#8a6414';
      ctx.lineWidth = 1;
      ctx.stroke();
      // Engraved V chest armour, silver-gold.
      ctx.fillStyle = 'rgba(255,224,122,0.4)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.1, r * 0.22, r * 0.5, r * 0.3, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2d889';
      ctx.strokeStyle = '#8a6414';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-r * 0.4, r * 0.0);
      ctx.lineTo(0, r * 0.5);
      ctx.lineTo(r * 0.4, r * 0.0);
      ctx.lineTo(r * 0.26, r * 0.0);
      ctx.lineTo(0, r * 0.3);
      ctx.lineTo(-r * 0.26, r * 0.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Metallic sheen streaks across the plate.
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-r * 0.3, r * 0.06);
      ctx.lineTo(-r * 0.1, r * 0.26);
      ctx.moveTo(r * 0.3, r * 0.06);
      ctx.lineTo(r * 0.08, r * 0.28);
      ctx.stroke();
    }

    if (skin === 'magma') {
      // Basalt polygonal plates split by glowing white-core lava cracks.
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.96, r * 0.79, 0, 0, Math.PI * 2);
      ctx.clip();
      var mgG = ctx.createLinearGradient(0, -r, 0, r);
      mgG.addColorStop(0, '#4a4038');
      mgG.addColorStop(0.55, '#2e2620');
      mgG.addColorStop(1, '#1c1612');
      ctx.fillStyle = mgG;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      // Dark plate seams (polygon shards).
      ctx.strokeStyle = 'rgba(12,8,6,0.9)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-r, -r * 0.2);
      ctx.lineTo(-r * 0.4, -r * 0.34);
      ctx.lineTo(r * 0.1, -r * 0.1);
      ctx.lineTo(r, -r * 0.3);
      ctx.moveTo(-r * 0.5, r * 0.9);
      ctx.lineTo(-r * 0.3, r * 0.2);
      ctx.lineTo(r * 0.3, r * 0.3);
      ctx.lineTo(r * 0.6, r * 0.95);
      ctx.stroke();
      // Deep cracks: wide dark red, then orange, then white-hot core.
      var cracks = [
        [[-0.6, -0.2], [-0.3, 0.05], [-0.42, 0.36]],
        [[0.14, -0.56], [0.06, -0.16], [0.4, 0.14]],
        [[-0.05, 0.4], [0.16, 0.62]]
      ];
      for (var mgc = 0; mgc < 3; mgc++) {
        var cpath = cracks[mgc];
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#7a1c08';
        ctx.lineWidth = lw * 1.1;
        ctx.beginPath();
        ctx.moveTo(cpath[0][0] * r, cpath[0][1] * r);
        for (var mgp = 1; mgp < cpath.length; mgp++) ctx.lineTo(cpath[mgp][0] * r, cpath[mgp][1] * r);
        ctx.stroke();
        ctx.strokeStyle = '#ff7b29';
        ctx.lineWidth = lw * 0.55;
        ctx.stroke();
        ctx.strokeStyle = '#fff1a8';
        ctx.lineWidth = lw * 0.2;
        ctx.stroke();
      }
      ctx.restore();
      // Two sharp rock horns with heat shimmer.
      for (var mh = 0; mh < 2; mh++) {
        var hx = r * (0.06 + mh * 0.3), hy = -r * (0.78 + mh * 0.08);
        ctx.fillStyle = '#3a2e26';
        ctx.strokeStyle = '#141010';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(hx - r * 0.12, hy + r * 0.14);
        ctx.lineTo(hx + r * 0.06, hy - r * 0.3);
        ctx.lineTo(hx + r * 0.14, hy + r * 0.12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,170,80,0.5)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(hx + r * 0.02, hy - r * 0.26);
        ctx.lineTo(hx + r * 0.02, hy - r * 0.46);
        ctx.stroke();
      }
    }

    if (skin === 'crimson') {
      // Three-tier swept crest, hawk mask, sword-point tail feathers.
      var crest = [['#6b1020', -0.3, -0.95], ['#a81c30', -0.12, -1.12], ['#ff2e44', 0.06, -1.0]];
      for (var cr3 = 0; cr3 < 3; cr3++) {
        ctx.fillStyle = crest[cr3][0];
        ctx.strokeStyle = '#3a0810';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(crest[cr3][1] * r - r * 0.5, crest[cr3][2] * r + r * 0.34);
        ctx.quadraticCurveTo(crest[cr3][1] * r - r * 0.1, crest[cr3][2] * r - r * 0.12, crest[cr3][1] * r + r * 0.42, crest[cr3][2] * r);
        ctx.quadraticCurveTo(crest[cr3][1] * r - r * 0.06, crest[cr3][2] * r + r * 0.2, crest[cr3][1] * r - r * 0.5, crest[cr3][2] * r + r * 0.34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Sword-point tail feather bundle.
      ctx.fillStyle = '#d62839';
      ctx.strokeStyle = '#4d0d17';
      ctx.lineWidth = 0.9;
      for (var cw2 = 0; cw2 < 3; cw2++) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.8, r * (0.14 + cw2 * 0.16));
        ctx.lineTo(-r * (1.4 + cw2 * 0.1), r * (0.2 + cw2 * 0.2));
        ctx.lineTo(-r * 0.82, r * (0.3 + cw2 * 0.16));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    if (skin === 'supernova') {
      // Star core body: white-gold heart → peach → deep violet rim (P4.1).
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.96, r * 0.79, 0, 0, Math.PI * 2);
      ctx.clip();
      var snG = ctx.createRadialGradient(-r * 0.08, -r * 0.06, r * 0.08, 0, r * 0.05, r * 1.05);
      snG.addColorStop(0, '#fffcf0');
      snG.addColorStop(0.35, '#fff1a8');
      snG.addColorStop(0.68, '#ff9e78');
      snG.addColorStop(1, '#5c2050');
      ctx.fillStyle = snG;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.restore();
      // Four curved plasma horns bursting backward.
      ctx.lineCap = 'round';
      for (var ph = 0; ph < 4; ph++) {
        var pha = Math.PI * 0.75 + ph * Math.PI * 0.16;
        var phL = r * (1.15 + (ph % 2) * 0.3);
        var phG = ctx.createLinearGradient(0, 0, Math.cos(pha) * phL, Math.sin(pha) * phL);
        phG.addColorStop(0, 'rgba(255,241,168,0.95)');
        phG.addColorStop(0.6, 'rgba(255,79,154,0.7)');
        phG.addColorStop(1, 'rgba(77,232,255,0)');
        ctx.strokeStyle = phG;
        ctx.lineWidth = lw * (ph % 2 ? 0.5 : 0.8);
        ctx.beginPath();
        ctx.moveTo(Math.cos(pha) * r * 0.6, r * 0.05 + Math.sin(pha) * r * 0.5);
        ctx.quadraticCurveTo(
          Math.cos(pha) * phL * 0.75, r * 0.05 + Math.sin(pha) * phL * 0.8,
          Math.cos(pha + 0.24) * phL, r * 0.05 + Math.sin(pha - 0.1) * phL * 0.92);
        ctx.stroke();
      }
      // Small sharp 4-point spark at the chest core.
      ctx.fillStyle = '#fffcf0';
      starPath(r * 0.16, r * 0.1, r * 0.2, r * 0.06, 4);
      ctx.fill();
    }

    if (skin === 'voidwalker') {
      // Angular void cloak hood draped over the head and back (P4.1).
      var vwG = ctx.createLinearGradient(0, -r * 1.1, 0, r * 0.7);
      vwG.addColorStop(0, '#2a1444');
      vwG.addColorStop(0.55, '#3d2068');
      vwG.addColorStop(1, '#160a28');
      ctx.fillStyle = vwG;
      ctx.strokeStyle = '#0c0518';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(r * 0.66, -r * 0.3);
      ctx.quadraticCurveTo(r * 0.56, -r * 0.95, 0, -r * 1.06);
      ctx.quadraticCurveTo(-r * 0.7, -r * 0.95, -r * 0.9, -r * 0.2);
      ctx.lineTo(-r * 0.98, r * 0.55);
      ctx.quadraticCurveTo(-r * 0.5, r * 0.34, -r * 0.3, r * 0.62);
      ctx.quadraticCurveTo(r * 0.3, r * 0.5, r * 0.86, r * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cloak cut edges: sharp highlight strokes.
      ctx.strokeStyle = 'rgba(163,102,255,0.55)';
      ctx.lineWidth = lw * 0.4;
      ctx.beginPath();
      ctx.moveTo(r * 0.66, -r * 0.3);
      ctx.quadraticCurveTo(r * 0.56, -r * 0.95, 0, -r * 1.06);
      ctx.moveTo(-r * 0.98, r * 0.55);
      ctx.quadraticCurveTo(-r * 0.5, r * 0.34, -r * 0.3, r * 0.62);
      ctx.stroke();
      // Three floating void shards orbiting the cloak.
      var vws = [[-1.18, -0.5, 0.13], [-0.86, 0.62, 0.09], [0.92, -0.74, 0.11]];
      for (var vs2 = 0; vs2 < vws.length; vs2++) {
        ctx.fillStyle = '#492a75';
        ctx.strokeStyle = '#a366ff';
        ctx.lineWidth = 0.8;
        ctx.save();
        ctx.translate(vws[vs2][0] * r, vws[vs2][1] * r);
        ctx.rotate(vs2 * 1.1);
        ctx.beginPath();
        ctx.moveTo(0, -r * vws[vs2][2]);
        ctx.lineTo(r * vws[vs2][2] * 0.8, 0);
        ctx.lineTo(0, r * vws[vs2][2]);
        ctx.lineTo(-r * vws[vs2][2] * 0.8, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    if (skin === 'nebula') {
      // Spiral galaxy belly + multi-size star dust + shifting outline.
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.96, r * 0.79, 0, 0, Math.PI * 2);
      ctx.clip();
      // Deep space base so the galaxy pops.
      var nbG = ctx.createLinearGradient(0, -r, 0, r);
      nbG.addColorStop(0, '#241640');
      nbG.addColorStop(1, '#101030');
      ctx.fillStyle = nbG;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      // Two spiral arms (cyan + magenta) around a white core.
      ctx.lineCap = 'round';
      for (var na = 0; na < 2; na++) {
        var armCol = na ? 'rgba(255,105,217,0.8)' : 'rgba(77,232,255,0.8)';
        ctx.strokeStyle = armCol;
        ctx.lineWidth = lw * 0.75;
        ctx.beginPath();
        for (var ns3 = 0; ns3 <= 9; ns3++) {
          var naa = na * Math.PI + ns3 * 0.34;
          var nr3 = r * (0.08 + ns3 * 0.062);
          var ngx = Math.cos(naa) * nr3 * 1.15;
          var ngy = r * 0.22 + Math.sin(naa) * nr3 * 0.62;
          if (ns3 === 0) ctx.moveTo(ngx, ngy); else ctx.lineTo(ngx, ngy);
        }
        ctx.stroke();
      }
      var nbCore = ctx.createRadialGradient(0, r * 0.22, 0.5, 0, r * 0.22, r * 0.2);
      nbCore.addColorStop(0, 'rgba(255,255,255,0.95)');
      nbCore.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = nbCore;
      ctx.beginPath();
      ctx.arc(0, r * 0.22, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      // Star dust specks of varied size.
      var nbs = [[-0.62, -0.44, 0.05], [0.5, -0.6, 0.035], [-0.36, 0.54, 0.03], [0.68, 0.1, 0.045], [0.1, -0.7, 0.03]];
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      for (var nsd = 0; nsd < nbs.length; nsd++) {
        ctx.beginPath();
        ctx.arc(nbs[nsd][0] * r, nbs[nsd][1] * r, r * nbs[nsd][2], 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      // Soft purple→teal shifting outline.
      ctx.strokeStyle = 'rgba(140,110,240,0.6)';
      ctx.lineWidth = lw * 0.5;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.98, r * 0.81, 0, Math.PI * 0.9, Math.PI * 1.9);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(77,232,255,0.55)';
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.98, r * 0.81, 0, Math.PI * -0.1, Math.PI * 0.9);
      ctx.stroke();
    }

    if (skin === 'celestial') {
      // Cosmic cloak body with gold-trimmed edges.
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.96, r * 0.79, 0, 0, Math.PI * 2);
      ctx.clip();
      var clG = ctx.createLinearGradient(0, -r, 0, r);
      clG.addColorStop(0, '#3a2a78');
      clG.addColorStop(0.55, '#2a1c58');
      clG.addColorStop(1, '#141040');
      ctx.fillStyle = clG;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      // Faint starfield inside the cloak.
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      var cls = [[-0.5, -0.3, 0.028], [0.34, -0.5, 0.024], [-0.2, 0.3, 0.02], [0.56, 0.2, 0.03], [0.02, -0.08, 0.018]];
      for (var cl2 = 0; cl2 < cls.length; cl2++) {
        ctx.beginPath();
        ctx.arc(cls[cl2][0] * r, cls[cl2][1] * r, r * cls[cl2][2], 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = '#ffe680';
      ctx.lineWidth = lw * 0.5;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.98, r * 0.81, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Two symmetric glowing shoulder runes.
      ctx.fillStyle = '#b38cff';
      for (var crn = 0; crn < 2; crn++) {
        var rnx = crn ? r * 0.62 : -r * 0.62;
        ctx.beginPath();
        ctx.arc(rnx, r * 0.16, r * 0.06, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(179,140,255,0.45)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(rnx, r * 0.16, r * 0.12, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Five-peak gold crown with a purple gem at the centre peak.
      ctx.fillStyle = '#ffe680';
      ctx.strokeStyle = '#b8862e';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.56);
      ctx.lineTo(-r * 0.34, -r * 0.92);
      ctx.lineTo(-r * 0.14, -r * 0.66);
      ctx.lineTo(0, -r * 1.04);
      ctx.lineTo(r * 0.14, -r * 0.66);
      ctx.lineTo(r * 0.34, -r * 0.92);
      ctx.lineTo(r * 0.5, -r * 0.56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b38cff';
      ctx.beginPath();
      ctx.arc(0, -r * 0.98, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.arc(0, -r * 0.98, r * 0.035, 0, Math.PI * 2);
      ctx.stroke();
      // Tilted double halo above the head.
      ctx.strokeStyle = 'rgba(255,230,128,0.75)';
      ctx.lineWidth = lw * 0.45;
      ctx.beginPath();
      ctx.ellipse(0, -r * 1.18, r * 0.36, r * 0.1, -0.16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(179,140,255,0.6)';
      ctx.lineWidth = lw * 0.3;
      ctx.beginPath();
      ctx.ellipse(0, -r * 1.18, r * 0.5, r * 0.15, -0.16, 0, Math.PI * 2);
      ctx.stroke();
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

    // Beak (paperplane has a folded paper nose instead).
    if (skin !== 'paperplane') {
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
    }

    // Supernova: front (lower) half of the tilted accretion disc, wrapping over belly below beak.
    if (skin === 'supernova') {
      ctx.save();
      ctx.translate(0, r * 0.22);
      ctx.rotate(-0.22);
      var dsf = [['#ff4f9a', 1.04, 0.13], ['#fff1a8', 1.18, 0.20], ['#4de8ff', 1.32, 0.28]];
      for (var df = 0; df < 3; df++) {
        ctx.strokeStyle = dsf[df][0];
        ctx.lineWidth = lw * (1.35 - df * 0.28);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * dsf[df][1], r * dsf[df][2], 0, 0, Math.PI);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (skin !== 'nonla' && skin !== 'paperplane' && skin !== 'supernova') {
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
    } else if (skin === 'nonla') {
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
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = r * 0.08;
    if (skin === 'paperplane') {
      // Folded paper triangle flapping as one stiff plane.
      ctx.fillStyle = '#e8f0f8';
      ctx.beginPath();
      ctx.moveTo(-r * 0.52, -r * 0.14);
      ctx.lineTo(r * 0.3, r * 0.08);
      ctx.lineTo(-r * 0.2, r * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(82,109,138,0.8)';
      ctx.lineWidth = r * 0.04;
      ctx.beginPath();
      ctx.moveTo(-r * 0.52, -r * 0.14);
      ctx.lineTo(-r * 0.06, r * 0.1);
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (skin === 'valkyrie' || skin === 'celestial' || skin === 'phoenix') {
      // 2–3 layered feathered wing, each layer smaller and brighter.
      var feathers = skin === 'phoenix' ? [['#ff7a4a', 1], ['#ffd36b', 0.74], ['#fff0c0', 0.5]]
        : skin === 'celestial' ? [['#7a63c4', 1], ['#b38cff', 0.72], ['#ffe680', 0.46]]
        : [['#c9992e', 1], ['#ffe07a', 0.72], ['#fff3c0', 0.46]];
      for (var fw = 0; fw < feathers.length; fw++) {
        ctx.fillStyle = feathers[fw][0];
        var fwS = feathers[fw][1];
        ctx.beginPath();
        ctx.moveTo(-r * 0.08, -r * 0.06 * fwS);
        ctx.quadraticCurveTo(-r * 0.5 * fwS, -r * 0.16 * fwS, -r * 0.62 * fwS, r * 0.06 * fwS);
        ctx.quadraticCurveTo(-r * 0.36 * fwS, r * 0.2 * fwS, -r * 0.08, r * 0.1 * fwS);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    if (skin === 'crimson' || skin === 'voidwalker') {
      // Sharp talon wing: angular spikes for a bird of prey.
      ctx.fillStyle = wingFill;
      ctx.strokeStyle = skin === 'crimson' ? '#4d0d17' : '#a366ff';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(r * 0.06, -r * 0.1);
      ctx.lineTo(-r * 0.66, -r * 0.02);
      ctx.lineTo(-r * 0.34, r * 0.06);
      ctx.lineTo(-r * 0.72, r * 0.16);
      ctx.lineTo(-r * 0.28, r * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (skin === 'whale') {
      // Round blue fin with soft ridge lines.
      var whG = ctx.createLinearGradient(0, -r * 0.2, 0, r * 0.2);
      whG.addColorStop(0, '#8fc8ef');
      whG.addColorStop(1, '#4d7fb8');
      ctx.fillStyle = whG;
      ctx.beginPath();
      ctx.ellipse(-r * 0.28, -r * 0.02, r * 0.32, r * 0.19, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = r * 0.04;
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.06);
      ctx.lineTo(-r * 0.14, r * 0.02);
      ctx.moveTo(-r * 0.46, r * 0.08);
      ctx.lineTo(-r * 0.18, r * 0.12);
      ctx.stroke();
      ctx.restore();
      return;
    }
    ctx.beginPath();
    ctx.ellipse(-r * 0.28, -r * 0.02, r * 0.3, r * 0.17, 0, 0, Math.PI * 2);
    var wingG = ctx.createLinearGradient(0, -r * 0.19, 0, r * 0.15);
    wingG.addColorStop(0, shadeHex(wingFill, 0.3));
    wingG.addColorStop(1, shadeHex(wingFill, -0.25));
    ctx.fillStyle = wingG;
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = accent.wingLine;
    ctx.lineWidth = r * 0.045;
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.04);
    ctx.lineTo(-r * 0.2, r * 0.06);
    ctx.stroke();
    ctx.restore();
  }

  // Per-skin thruster flame colours [outer, inner]; unlisted skins burn amber, paperplane has none.
  var THRUSTER_PAL = {
    paperplane: null,
    neon: ['rgba(61,242,255,0.95)', 'rgba(224,255,255,0.95)'],
    phoenix: ['rgba(255,90,42,0.95)', 'rgba(255,232,170,0.95)'],
    whale: ['rgba(122,212,255,0.9)', 'rgba(224,246,255,0.95)'],
    robot: ['rgba(74,168,255,0.95)', 'rgba(200,240,255,0.95)'],
    ufo: ['rgba(122,224,255,0.9)', 'rgba(240,255,255,0.95)'],
    moss: ['rgba(92,224,158,0.95)', 'rgba(216,255,240,0.95)'],
    jade: ['rgba(38,194,157,0.95)', 'rgba(255,241,184,0.95)'],
    scout: ['rgba(126,166,80,0.95)', 'rgba(232,244,214,0.95)'],
    glacier: ['rgba(140,238,255,0.95)', 'rgba(255,255,255,0.95)'],
    cobalt: ['rgba(47,123,255,0.95)', 'rgba(232,246,255,0.95)'],
    diver: ['rgba(196,106,58,0.9)', 'rgba(255,224,180,0.95)'],
    solar: ['rgba(255,212,71,0.95)', 'rgba(255,255,255,0.95)'],
    clockwork: ['rgba(232,213,168,0.95)', 'rgba(255,255,255,0.95)'],
    valkyrie: ['rgba(255,224,122,0.95)', 'rgba(255,255,255,0.95)'],
    magma: ['rgba(255,90,20,0.95)', 'rgba(255,208,102,0.95)'],
    crimson: ['rgba(255,34,68,0.95)', 'rgba(255,194,204,0.95)'],
    supernova: ['rgba(255,79,154,0.95)', 'rgba(255,246,184,0.95)'],
    voidwalker: ['rgba(153,68,255,0.95)', 'rgba(240,216,255,0.95)'],
    nebula: ['rgba(77,232,255,0.95)', 'rgba(255,184,240,0.95)'],
    celestial: ['rgba(255,230,128,0.95)', 'rgba(216,244,255,0.95)']
  };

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
      ctx.globalAlpha *= 0.15 + 0.06 * Math.sin(time * 5);
      ctx.strokeStyle = fx.aura;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = ghostUntil > time ? 0.42 + 0.18 * Math.sin(time * 12) : 1;
    }

    // Thruster flame (colour follows the skin theme; paperplane has none).
    var fl = 0.55 + 0.45 * Math.sin(time * 34 + 1.3);
    var tp = THRUSTER_PAL[skin];
    if (tp) {
      ctx.fillStyle = tp[0];
      ctx.beginPath();
      ctx.moveTo(-r * 0.94, r * 0.58);
      ctx.lineTo(-r * (1.2 + 0.45 * fl), r * 0.86);
      ctx.lineTo(-r * 0.58, r * 0.86);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = tp[1];
      ctx.beginPath();
      ctx.moveTo(-r * 0.86, r * 0.62);
      ctx.lineTo(-r * (1 + 0.25 * fl), r * 0.8);
      ctx.lineTo(-r * 0.68, r * 0.8);
      ctx.closePath();
      ctx.fill();
    }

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

  // Light cinematic post-pass (P4.6): cached vignette + phase-2 heat breath.
  var cineVignette = null;
  var cineVignetteKey = '';
  function drawCinematicPass() {
    if (gfx.glow === 0) return;
    var key = W + 'x' + H;
    if (cineVignetteKey !== key || !cineVignette) {
      cineVignetteKey = key;
      cineVignette = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.44, W / 2, H / 2, Math.max(W, H) * 0.72);
      cineVignette.addColorStop(0, 'rgba(6,3,12,0)');
      cineVignette.addColorStop(1, 'rgba(6,3,12,0.26)');
    }
    ctx.fillStyle = cineVignette;
    ctx.fillRect(0, 0, W, H);
    // Purple-indigo corner tint on top of the vignette (P2.5).
    var corner = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.52, W / 2, H / 2, Math.max(W, H) * 0.74);
    corner.addColorStop(0, 'rgba(8,4,22,0)');
    corner.addColorStop(1, 'rgba(8,4,22,0.34)');
    ctx.fillStyle = corner;
    ctx.fillRect(0, 0, W, H);
    // Two soft theme-colored god rays sweeping from the top-left.
    if (gfx.glow >= 2) {
      var thm = currentTheme();
      var rayCol = (thm === 'ice' || thm === 'earth') ? '110,220,255'
        : (thm === 'alarm' || thm === 'deep') ? '255,110,90' : '255,210,150';
      for (var ri = 0; ri < 2; ri++) {
        var rx0 = W * (0.08 + ri * 0.2) + Math.sin(time * (0.06 + ri * 0.04)) * W * 0.06;
        var rw = W * (0.16 - ri * 0.05);
        var rg = ctx.createLinearGradient(rx0, -4, rx0 + rw, FLOOR * 0.9);
        rg.addColorStop(0, 'rgba(' + rayCol + ',' + (0.055 - ri * 0.025).toFixed(3) + ')');
        rg.addColorStop(1, 'rgba(' + rayCol + ',0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(rx0 - rw * 0.1, -4);
        ctx.lineTo(rx0 + rw * 0.12, -4);
        ctx.lineTo(rx0 + rw * 1.2, FLOOR * 0.9);
        ctx.lineTo(rx0 + rw * 0.2, FLOOR * 0.9);
        ctx.closePath();
        ctx.fill();
      }
    }
    // Foreground ember/dust motes: bigger, 1.35× faster than the bg layer.
    if (gfx.bgDetail >= 2) {
      for (var fi = 0; fi < 8; fi++) {
        var fp = FORE_DUST[fi];
        var fx2 = ((fp.x + time * fp.vx * 1.35) % (W + 30) + (W + 30)) % (W + 30) - 15;
        var fy2 = ((fp.y + Math.sin(time * 0.6 + fp.ph) * 10) % (H * 0.9) + H * 0.9) % (H * 0.9);
        ctx.fillStyle = 'rgba(255,226,170,' + (0.14 + 0.2 * (0.5 + 0.5 * Math.sin(time * 1.1 + fp.ph))).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(fx2, fy2, fp.r * 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (mode === 'story' && level && level.boss === 'key' &&
        typeof isBossPhase2 === 'function' && isBossPhase2()) {
      var breath = 0.065 + 0.025 * Math.sin(time * 1.7);
      var heat = ctx.createLinearGradient(0, 0, 0, H);
      heat.addColorStop(0, 'rgba(120,20,30,' + (breath).toFixed(3) + ')');
      heat.addColorStop(0.5, 'rgba(120,20,30,0)');
      heat.addColorStop(1, 'rgba(120,20,30,' + (breath * 0.9).toFixed(3) + ')');
      ctx.fillStyle = heat;
      ctx.fillRect(0, 0, W, H);
      // Faint warm rays rising from the floor in Boss P2.
      var warmRay = ctx.createLinearGradient(0, H, 0, H * 0.62);
      warmRay.addColorStop(0, 'rgba(255,170,90,0.10)');
      warmRay.addColorStop(1, 'rgba(255,170,90,0)');
      ctx.fillStyle = warmRay;
      ctx.fillRect(0, H * 0.62, W, H * 0.38);
    }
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
        // Phanh Màn 28: mũi chim chúi nhẹ theo mức ăn phanh (chỉ hiển thị).
        var brakeDip = (level && level.boss === 'jaw' && brakeFactor < 0.98)
          ? (1 - brakeFactor) * ((brakeHeld || brakeKeyHeld) ? 0.14 : 0.04) : 0;
        drawBird(bird.x, bird.y, bird.rot + brakeDip, wing, stunned > 0);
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

      drawMechanicFx();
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
    drawCinematicPass();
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

