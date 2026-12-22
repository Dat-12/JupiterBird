// Jupiter Bird 2011 — 08_fx (Phase 10 modularize; ex assets/index.html)
'use strict';

  var crumbPool = [];
  var CRUMB_HARD_MAX = 64;

  function updateCrumbs(dt) {
    for (var i = crumbs.length - 1; i >= 0; i--) {
      var c = crumbs[i];
      c.t += dt;
      c.vy += 380 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      if (c.t > c.life || c.y > FLOOR - 2) {
        crumbPool.push(c);
        crumbs[i] = crumbs[crumbs.length - 1];
        crumbs.pop();
      }
    }
  }

  function spawnCrumbs(count, colors, opt, skinOnly) {
    if (skinOnly && skin !== 'banhmi') return;
    if (typeof gfx !== 'undefined' && gfx.particles === 0) return;
    var scale = (typeof gfx !== 'undefined' && gfx.particles === 1) ? 0.5 : 1;
    var cap = (typeof gfx !== 'undefined' && gfx.particles === 1) ? 24 : CRUMB_HARD_MAX;
    var n = Math.max(scale < 1 ? 1 : count, Math.round(count * scale));
    var pal = colors || ['#e8b872', '#d99a3a', '#fdf3dc'];
    var o = opt || {};
    for (var i = 0; i < n; i++) {
      var c;
      if (crumbs.length >= cap) {
        c = crumbs[0]; // reuse oldest slot in-place when saturated (zero alloc)
        crumbs[0] = crumbs[crumbs.length - 1];
        crumbs[crumbs.length - 1] = c;
      } else {
        c = crumbPool.length ? crumbPool.pop() : {};
        crumbs.push(c);
      }
      var bx0 = o.x != null ? o.x : bird.x;
      var by0 = o.y != null ? o.y : bird.y;
      c.x = bx0 + rand(-6, 6);
      c.y = by0 + rand(-6, 6);
      c.vx = rand(o.vx0 != null ? o.vx0 : -90, o.vx1 != null ? o.vx1 : 90);
      c.vy = rand(o.vy0 != null ? o.vy0 : -120, o.vy1 != null ? o.vy1 : 30);
      c.t = 0;
      c.life = o.life || 0.9;
      c.s = o.s || 1;
      c.c = pal[Math.floor(Math.random() * pal.length)];
      c.shape = o.shape || 'ellipse';
    }
  }

  // Premium-skin effects: one shared particle pool, sparse spawns, no gradients.
  var SKIN_FX = {
    banhmi: { aura: '#e8b872' }, // collision crumbs only (see hitPipe/smashPipe)
    ufo: { aura: '#7ae0ff', flap: ['#7ae0ff', '#c4cede', '#ffffff'], shape: 'circle' },
    ring: { aura: '#b9a8ff', flap: ['#cfe0ff', '#b9a8ff'] },
    whale: { aura: '#9fd8ff', flap: ['#9fd8ff', '#d6f2ff', '#eaf8ff'], shape: 'circle' },
    nonla: { aura: '#8fbf6a', flap: ['#8fbf6a', '#c9df9a', '#5a8a3a'], shape: 'diamond' },
    galileo: { aura: '#7ad4ff', flap: ['#ffb066', '#ffd9a0'] },
    robot: { aura: '#9fd8ff', flap: ['#ffe066', '#9fd8ff', '#ffffff'], trail: ['#9fd8ff', '#ffe066'], shape: 'circle' },
    jupiter: { aura: '#e8a05a', flap: ['#e8a05a', '#f3d9b0'], trail: ['#e8a05a', '#fdf3dc'], shape: 'circle' },
    phoenix: { aura: '#ff7a4a', flap: ['#ff7a4a', '#ffd36b', '#ff4a2a'], shape: 'diamond' },
    neon: { flap: ['#3df2ff', '#ff4fd8'], trail: ['#3df2ff', '#ff4fd8'], shape: 'circle' },
    paperplane: { flap: ['#c4d4e6', '#ffffff'], shape: 'diamond' },
    moss: { aura: '#8fdc7a', flap: ['#8fdc7a', '#bde0b4', '#5a8a3a'], shape: 'circle' },
    jade: { aura: '#3cb894', flap: ['#8ff0d8', '#3cb894', '#f0b23a'], shape: 'diamond' },
    scout: { aura: '#7ea650', flap: ['#7ea650', '#dce8cf'], shape: 'diamond' },
    // v3.0: rare+ get flap particles, epic+ also get a ribbon trail (P7.4).
    glacier: { aura: '#9be4ff', flap: ['#9be4ff', '#eefaff', '#5bb4e5'], trail: ['#9be4ff', '#eefaff'], shape: 'diamond' },
    cobalt: { aura: '#2f7bff', flap: ['#2f7bff', '#ffd34e', '#5ce1ff'], trail: ['#5ce1ff', '#2f7bff'], shape: 'circle' },
    diver: { aura: '#a8d8e6', flap: ['#a8d8e6', '#d49a4c'], trail: ['#a8d8e6', '#d49a4c'], shape: 'circle' },
    solar: { aura: '#ffd447', flap: ['#ffd447', '#ff8c24', '#fff6c2'], trail: ['#ffd447', '#ff8c24'], shape: 'circle' },
    clockwork: { aura: '#cfa052', flap: ['#cfa052', '#f5e6c4'], trail: ['#cfa052', '#f5e6c4'], shape: 'diamond' },
    valkyrie: { aura: '#ffe07a', flap: ['#ffe07a', '#ffffff'], trail: ['#ffe07a', '#ffffff'], shape: 'diamond' },
    magma: { aura: '#ff7b29', flap: ['#ff7b29', '#ff3b14', '#402621'], trail: ['#ff7b29', '#ff3b14'], shape: 'circle' },
    crimson: { aura: '#d62839', flap: ['#d62839', '#ff5d47'], trail: ['#d62839', '#ff5d47'], shape: 'diamond' },
    supernova: { aura: '#fff1a8', flap: ['#fff1a8', '#ff9654', '#d6457d'], trail: ['#fff1a8', '#ff9654'], shape: 'circle' },
    voidwalker: { aura: '#a366ff', flap: ['#a366ff', '#e0b3ff'], trail: ['#6a3ca8', '#e0b3ff'], shape: 'circle' },
    nebula: { aura: '#ff69d9', flap: ['#9d5cff', '#4de8ff', '#ff69d9'], trail: ['#9d5cff', '#4de8ff'], shape: 'circle' },
    celestial: { aura: '#ffe680', flap: ['#ffe680', '#b38cff', '#ffffff'], trail: ['#ffe680', '#b38cff'], shape: 'diamond' }
  };
  var fxTimer = 0;

  function skinFlapFx() {
    var fx = SKIN_FX[skin];
    if (!fx || !fx.flap || state !== 'play') return;
    spawnCrumbs(2, fx.flap, { vx0: -70, vx1: 20, vy0: -60, vy1: 60, life: 0.7, s: 0.9, shape: fx.shape });
  }

  function skinTrailFx(dt) {
    var fx = SKIN_FX[skin];
    if (!fx || !fx.trail || state !== 'play') return;
    fxTimer += dt || 0;
    if (fxTimer < 0.083) return; // one particle every ~0.083s
    fxTimer = 0;
    spawnCrumbs(1, fx.trail, { vx0: -60, vx1: -20, vy0: -20, vy1: 20, life: 0.6, s: 0.8, shape: fx.shape });
  }

  // Ribbon trails: skins priced >= banhmi leave a continuous path instead of
  // loose particles. One ring buffer of past positions, redrawn each frame.
  var TRAIL_SKINS = { phoenix: 1, galileo: 1, ring: 1, whale: 1, ufo: 1, jupiter: 1, neon: 1, robot: 1, nonla: 1, banhmi: 1,
    glacier: 1, cobalt: 1, diver: 1,
    solar: 1, clockwork: 1, valkyrie: 1, magma: 1, crimson: 1, supernova: 1, voidwalker: 1, nebula: 1, celestial: 1 };
  var TRAIL_LEN = 10;
  var trailPts = [];
  var trailPool = [];
  var trailTimer = 0;
  var TRAIL_COLORS = {
    phoenix: [['#ff7a4a', 7], ['#ffd36b', 3.4]],
    galileo: [['#7ad4ff', 5], ['#ff9a5a', 2.2]],
    jupiter: [['#f3c98a', 6], ['#e2785a', 3]],
    neon: [['#3df2ff', 5], ['#ff4fd8', 2.8]],
    robot: [['#7ab8ff', 4.5], ['#c8e0ff', 2]],
    nonla: [['#7ec46a', 4], ['#d8e8a8', 1.8]],
    ring: [['#b9a8ff', 5]],
    banhmi: [['#e8b872', 4.5], ['#b87832', 2]],
    // v3.0 epic+ ribbons (P7.4).
    solar: [['#ffd447', 6], ['#ff8c24', 2.5]],
    clockwork: [['#cfa052', 5], ['#f5e6c4', 2]],
    valkyrie: [['#ffe07a', 6], ['#ffffff', 2.4]],
    magma: [['#ff7b29', 6], ['#5e352c', 2.6]],
    crimson: [['#d62839', 6], ['#ff9aa5', 2.4]],
    supernova: [['#fff1a8', 6], ['#ff9654', 3], ['#d6457d', 1.8]],
    voidwalker: [['#6a3ca8', 5], ['#e0b3ff', 2]],
    glacier: [['#9be4ff', 4.5], ['#ffffff', 2]],
    cobalt: [['#5ce1ff', 5], ['#2f7bff', 2.4]],
    diver: [['#a8d8e6', 4.5], ['#d49a4c', 2]],
    nebula: [['#9d5cff', 5], ['#4de8ff', 2.8], ['#ff69d9', 1.8]],
    celestial: [['#ffe680', 5.5], ['#b38cff', 3], ['#4de8ff', 1.8]]
  };

  function updateTrailPts(dt, worldSpeed) {
    var cap = trailCap();
    if (cap === 0 || state !== 'play' || !TRAIL_SKINS[skin]) {
      while (trailPts.length) trailPool.push(trailPts.pop());
      trailTimer = 0;
      return;
    }
    while (trailPts.length > cap) trailPool.push(trailPts.shift());
    for (var i = 0; i < trailPts.length; i++) {
      trailPts[i].x -= worldSpeed * dt;
      trailPts[i].t += dt;
    }
    trailTimer += dt;
    if (trailPts.length > 0 && trailTimer < 0.016) return;
    trailTimer = 0;
    var p = trailPts.length >= cap ? trailPts.shift() : (trailPool.length ? trailPool.pop() : {});
    p.x = bird.x - 10;
    p.y = bird.y + 2;
    p.t = 0;
    trailPts.push(p);
  }

  function drawTrail() {
    var n = trailPts.length;
    if (n < 2 || trailCap() === 0) return;
    ctx.save();
    ctx.lineCap = 'round';
    var i, p, a, seg;
    if (skin === 'whale') {
      // Bubble chain: shrinking circles, no strokes.
      ctx.fillStyle = '#cdeeff';
      for (i = 0; i < n; i++) {
        p = trailPts[i];
        a = (1 - i / n) * 0.5;
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1 + (1 - i / n) * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (skin === 'ufo') {
      // Dashed radio streak.
      ctx.strokeStyle = '#7ae0ff';
      ctx.setLineDash([5, 6]);
      for (i = 0; i < n - 1; i++) {
        p = trailPts[i];
        seg = trailPts[i + 1];
        ctx.globalAlpha = (1 - i / n) * 0.45;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(seg.x, seg.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
    } else {
      // Solid ribbon, one short stroke per segment so width and alpha taper.
      var cols = TRAIL_COLORS[skin] || TRAIL_COLORS.ring;
      var colCount = gfx.trail === 1 ? 1 : cols.length;
      for (var c = 0; c < colCount; c++) {
        ctx.strokeStyle = cols[c][0];
        for (i = 0; i < n - 1; i++) {
          p = trailPts[i];
          seg = trailPts[i + 1];
          a = 1 - i / n;
          ctx.globalAlpha = a * 0.6;
          ctx.lineWidth = cols[c][1] * a;
          ctx.beginPath();
          ctx.moveTo(seg.x, seg.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // Live glow accents, prerendered body art stays static. Alpha only via sin,
  // no gradients, no shadowBlur.
  function skinGlow() {
    if (!SKIN_FX[skin]) return;
    if (typeof gfx !== 'undefined' && gfx.glow === 0) return;
    var r = 15;
    var baseA = ctx.globalAlpha;
    ctx.save();
    if (skin === 'ufo') {
      // Rim lights blink in turn under the dome (yellow/cyan sync).
      for (var li = 0; li < 3; li++) {
        var on = 0.5 + 0.5 * Math.sin(time * 6 + li * 2.1);
        ctx.globalAlpha = baseA * (0.25 + on * 0.65);
        ctx.fillStyle = on > 0.5 ? '#ffe066' : '#7ae0ff';
        ctx.beginPath();
        ctx.arc(-r * 0.55 + li * r * 0.55, r * 0.42, r * 0.11, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (skin === 'ring') {
      // Two twinkling stars orbiting the bird.
      for (var s = 0; s < 2; s++) {
        var sa = time * 1.6 + s * Math.PI;
        var tw = 0.5 + 0.5 * Math.sin(time * 7 + s * 3);
        ctx.globalAlpha = baseA * (0.2 + tw * 0.6);
        ctx.fillStyle = '#dfe8ff';
        ctx.beginPath();
        ctx.arc(Math.cos(sa) * r * 1.5, Math.sin(sa) * r * 1.2, 1.6 + tw, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (skin === 'whale') {
      // Animated water spout from the blowhole at (0, -r*0.86).
      var puff = 0.5 + 0.5 * Math.sin(time * 3.4);
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#bfe8ff';
      ctx.lineWidth = 1.4;
      for (var ws = -1; ws <= 1; ws++) {
        ctx.globalAlpha = baseA * (0.35 + 0.35 * puff);
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.88);
        ctx.quadraticCurveTo(ws * r * 0.18, -r * (1.05 + puff * 0.1), ws * r * (0.3 + puff * 0.05), -r * (1.22 + puff * 0.2));
        ctx.stroke();
      }
      ctx.globalAlpha = baseA * (0.2 + puff * 0.45);
      ctx.fillStyle = '#d6f2ff';
      ctx.beginPath();
      ctx.arc(0, -r * (1.04 + puff * 0.26), 1.6 + puff * 2, 0, Math.PI * 2);
      ctx.fill();
      for (var wd = -1; wd <= 1; wd += 2) {
        ctx.beginPath();
        ctx.arc(wd * r * 0.22 * (0.6 + puff), -r * (1.12 + puff * 0.18), 1 + puff, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (skin === 'galileo') {
      // Porthole lamp pulsing cyan.
      ctx.globalAlpha = baseA * (0.2 + 0.45 * (0.5 + 0.5 * Math.sin(time * 4)));
      ctx.strokeStyle = '#7ad4ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-r * 0.5, r * 0.42, r * 0.2, 0, Math.PI * 2);
      ctx.stroke();
    } else if (skin === 'robot') {
      // Antenna light blinking red.
      var bl = 0.5 + 0.5 * Math.sin(time * 9);
      ctx.globalAlpha = baseA * (0.25 + bl * 0.6);
      ctx.fillStyle = '#ff3a3a';
      ctx.beginPath();
      ctx.arc(r * 0.14, -r * 1.3, 2 + bl * 1.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (skin === 'jupiter') {
      // Slow orbiting arc around the bird.
      ctx.globalAlpha = baseA * 0.3;
      ctx.strokeStyle = '#f3d9b0';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.75, time * 0.9, time * 0.9 + 1.5);
      ctx.stroke();
    } else if (skin === 'phoenix') {
      // Fire aura flares brighter on the flap beat.
      var fire = 0.5 + 0.5 * Math.sin(time * 9);
      ctx.globalAlpha = baseA * (0.18 + fire * 0.3);
      ctx.strokeStyle = '#ffd36b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, r * (1.55 + fire * 0.12), 0, Math.PI * 2);
      ctx.stroke();
      // Tiny fire sparks flickering around the crest.
      for (var pf = 0; pf < 3; pf++) {
        var pa = time * 2.1 + pf * 2.3;
        ctx.globalAlpha = baseA * (0.3 + 0.4 * Math.abs(Math.sin(time * 5 + pf)));
        ctx.fillStyle = pf % 2 ? '#ffb347' : '#ffe08a';
        ctx.beginPath();
        ctx.arc(Math.cos(pa) * r * 0.9, -r * 1.1 - Math.abs(Math.sin(pa)) * r * 0.30, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (skin === 'banhmi') {
      // Warm breathing double halo.
      var br = 0.5 + 0.5 * Math.sin(time * 3);
      ctx.globalAlpha = baseA * (0.12 + br * 0.16);
      ctx.strokeStyle = '#ffd9a0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.85, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = baseA * (0.1 + br * 0.14);
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.15, 0, Math.PI * 2);
      ctx.stroke();
    } else if (skin === 'redeyes') {
      // Pupil contracts with a slow heartbeat ring around the eye centre.
      var hb = 0.5 + 0.5 * Math.sin(time * 5.5);
      ctx.globalAlpha = baseA * (0.35 + hb * 0.45);
      ctx.strokeStyle = '#ff2b2b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(r * 0.5, -r * 0.34, r * (0.17 + hb * 0.05), 0, Math.PI * 2);
      ctx.stroke();
    } else if (skin === 'neon') {
      // Flickering neon halo around the visor.
      var nf = 0.5 + 0.5 * Math.sin(time * 11);
      ctx.globalAlpha = baseA * (0.2 + nf * 0.35);
      ctx.strokeStyle = '#3df2ff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(r * 0.38, -r * 0.35, r * 0.5, r * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (skin === 'moss') {
      // Two floating glowing spores drifting around the body.
      for (var mo = 0; mo < 2; mo++) {
        var moa = time * 1.3 + mo * Math.PI;
        ctx.globalAlpha = baseA * (0.35 + 0.35 * Math.sin(time * 4 + mo * 2));
        ctx.fillStyle = '#bdf3d0';
        ctx.beginPath();
        ctx.arc(Math.cos(moa) * r * 1.05, Math.sin(moa) * r * 0.7 - r * 0.2, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (skin === 'jade') {
      // Polished jade sheen sweeping across the shell every 2.8s.
      var jw2 = (time % 2.8) / 2.8;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.96, r * 0.79, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalAlpha = baseA * 0.5;
      ctx.strokeStyle = '#eafff8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-r + jw2 * r * 2.6, -r);
      ctx.lineTo(-r + jw2 * r * 2.6 - r * 0.7, r);
      ctx.stroke();
      ctx.restore();
    } else if (skin === 'scout') {
      // Twin beacon lights blinking in alternation.
      for (var sc2 = 0; sc2 < 2; sc2++) {
        var scB = 0.5 + 0.5 * Math.sin(time * 7 + sc2 * Math.PI);
        ctx.globalAlpha = baseA * (0.2 + scB * 0.7);
        ctx.fillStyle = sc2 ? '#e69a2e' : '#a4e06a';
        ctx.beginPath();
        ctx.arc(sc2 ? r * 0.44 : -r * 0.6, sc2 ? -r * 1.24 : r * 0.16, 1.4 + scB, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (skin === 'glacier') {
      // Three frost motes spiralling up around the bird.
      for (var gm = 0; gm < 3; gm++) {
        var gma = time * 1.8 + gm * 2.1;
        ctx.globalAlpha = baseA * (0.3 + 0.3 * Math.sin(time * 5 + gm * 2));
        ctx.fillStyle = '#dff6ff';
        ctx.beginPath();
        ctx.arc(Math.cos(gma) * r * 0.95, r * 0.5 - ((time * 14 + gm * 21) % (r * 1.6)), 1.5 + gm * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (skin === 'cobalt') {
      // Mini electric arc snapping between the capacitor horns.
      if (typeof drawElectricArc === 'function' && Math.sin(time * 6) > 0) {
        ctx.globalAlpha = baseA * 0.7;
        drawElectricArc(-r * 1.02, -r * 0.74, -r * 0.72, -r * 0.9, 4, 2.4, 7, '#e8f6ff', 'rgba(47,123,255,0.55)', 1.4);
      }
    } else if (skin === 'diver') {
      // Air bubbles rising from the helmet seam.
      for (var db2 = 0; db2 < 2; db2++) {
        var dbp = (time * 0.9 + db2 * 0.5) % 1;
        ctx.globalAlpha = baseA * (1 - dbp) * 0.6;
        ctx.strokeStyle = '#cdeef8';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(r * (0.5 + db2 * 0.24), -r * (0.5 + dbp * 0.9), 1.4 + dbp * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (skin === 'solar') {
      // Two corona sparks orbiting the rim + warm light halo.
      for (var so = 0; so < 2; so++) {
        var soa = time * 2.4 + so * Math.PI;
        ctx.globalAlpha = baseA * (0.45 + 0.4 * Math.sin(time * 8 + so * 3));
        ctx.fillStyle = so ? '#fff6c2' : '#ffd447';
        ctx.beginPath();
        ctx.arc(Math.cos(soa) * r * 1.2, Math.sin(soa) * r * 1.0, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      if (typeof drawGlow === 'function') { ctx.globalAlpha = baseA; drawGlow('gold', 0, 0, r * 1.9, 0.20); }
    } else if (skin === 'clockwork') {
      // Twelve hour-dots slowly ticking around the belly.
      ctx.fillStyle = '#f5e6c4';
      for (var ck = 0; ck < 12; ck++) {
        var cka = ck * Math.PI / 6 + time * 0.7;
        ctx.globalAlpha = baseA * (ck === Math.floor(time * 0.7 / (Math.PI / 6)) % 12 ? 0.9 : 0.35);
        ctx.beginPath();
        ctx.arc(Math.cos(cka) * r * 0.55, r * 0.3 + Math.sin(cka) * r * 0.34, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (skin === 'valkyrie') {
      // Soft golden wing aura.
      if (typeof drawGlow === 'function') { ctx.globalAlpha = baseA; drawGlow('gold', 0, 0, r * 1.85, 0.16); }
    } else if (skin === 'magma') {
      // Three ember sparks drifting off the shell + heat glow.
      for (var em = 0; em < 3; em++) {
        var emp = (time * 0.7 + em * 0.33) % 1;
        ctx.globalAlpha = baseA * (1 - emp) * 0.8;
        ctx.fillStyle = em === 1 ? '#ffd066' : '#ff7b29';
        ctx.beginPath();
        ctx.arc((em - 1) * r * 0.4 + Math.sin(time * 3 + em) * 3, -r * (0.4 + emp * 0.9), 1.3 + (1 - emp), 0, Math.PI * 2);
        ctx.fill();
      }
      if (typeof drawGlow === 'function') { ctx.globalAlpha = baseA; drawGlow('ember', 0, 0, r * 1.75, 0.22); }
    } else if (skin === 'crimson') {
      // Red speed streaks only while diving fast.
      if (typeof bird !== 'undefined' && Math.abs(bird.vy) > 6) {
        ctx.strokeStyle = '#ff2244';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        for (var cs = 0; cs < 3; cs++) {
          ctx.globalAlpha = baseA * (0.3 + 0.2 * Math.sin(time * 12 + cs * 2));
          ctx.beginPath();
          ctx.moveTo(r * (0.2 + cs * 0.2), r * (-0.4 + cs * 0.3));
          ctx.lineTo(r * (0.7 + cs * 0.24), r * (-0.3 + cs * 0.34));
          ctx.stroke();
        }
      }
    } else if (skin === 'supernova') {
      // Tilted accretion shimmer + layered star light.
      ctx.globalAlpha = baseA * (0.25 + 0.15 * Math.sin(time * 3));
      ctx.strokeStyle = '#ff9ed4';
      ctx.lineWidth = 1.6;
      ctx.save();
      ctx.rotate(-0.35);
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 1.32, r * 0.33, 0, time * 2.2 % (Math.PI * 2), time * 2.2 % (Math.PI * 2) + 1.2);
      ctx.stroke();
      ctx.restore();
      if (typeof drawGlow === 'function') {
        ctx.globalAlpha = baseA; drawGlow('violet', 0, 0, r * 2.0, 0.22);
        drawGlow('gold', 0, 0, r * 1.3, 0.24);
      }
      // Nổ Nhịp: charge arc #fff1a8 → #ff4f9a (rev2 P5.5).
      var pct = (level && level.noPipes) ? novaTimer / 20 : novaPipeCount / 8;
      if (pct > 0 && state === 'play') {
        pct = Math.min(1, pct);
        ctx.globalAlpha = baseA * (0.55 + 0.25 * pct);
        ctx.strokeStyle = pct < 0.5 ? '#fff1a8' : '#ff4f9a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.6, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
        ctx.stroke();
      }
      // Vòng sóng nổ giãn 0 → 160px mờ dần (bù lại scale mini 0.62).
      if (novaFlashUntil > time) {
        var nf = 1 - (novaFlashUntil - time) / 0.55; // 0 → 1
        var nfInv = miniUntil > time ? 1 / 0.62 : 1;
        ctx.globalAlpha = baseA * (1 - nf) * 0.8;
        ctx.strokeStyle = '#ff4f9a';
        ctx.lineWidth = (3 - 2 * nf) * nfInv;
        ctx.beginPath();
        ctx.arc(0, 0, (8 + nf * 152) * nfInv, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (skin === 'voidwalker') {
      // Three orbiting violet shards + void glow.
      for (var vs3 = 0; vs3 < 3; vs3++) {
        var vsa = time * 1.7 + vs3 * Math.PI * 2 / 3;
        ctx.globalAlpha = baseA * (0.5 + 0.3 * Math.sin(time * 5 + vs3 * 2));
        ctx.fillStyle = '#c89aff';
        ctx.save();
        ctx.translate(Math.cos(vsa) * r * 1.3, Math.sin(vsa) * r * 0.9);
        ctx.rotate(vsa);
        ctx.beginPath();
        ctx.moveTo(0, -3); ctx.lineTo(2.4, 0); ctx.lineTo(0, 3); ctx.lineTo(-2.4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      if (typeof drawGlow === 'function') { ctx.globalAlpha = baseA; drawGlow('violet', 0, 0, r * 1.9, 0.24); }
    } else if (skin === 'nebula') {
      // Two chasing comets + cyan/violet dual light.
      for (var nc = 0; nc < 2; nc++) {
        var nca = time * 2.6 + nc * Math.PI;
        ctx.globalAlpha = baseA * (0.45 + 0.35 * Math.sin(time * 6 + nc * 2.4));
        ctx.fillStyle = nc ? '#ff69d9' : '#4de8ff';
        ctx.beginPath();
        ctx.arc(Math.cos(nca) * r * 1.45, Math.sin(nca) * r * 1.15, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
      if (typeof drawGlow === 'function') {
        ctx.globalAlpha = baseA; drawGlow('cyan', 0, 0, r * 1.9, 0.16);
        drawGlow('violet', 0, 0, r * 1.7, 0.18);
      }
      // Tâm tinh vân: vòng hào quang 2 màu co giãn khi aura bật (P5.5).
      if (nebulaAuraUntil > time) {
        var naB = 0.6 + 0.25 * Math.sin(time * 4.5);
        ctx.globalAlpha = baseA * naB;
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#4de8ff';
        ctx.beginPath();
        ctx.arc(0, 0, r * (1.9 + 0.14 * Math.sin(time * 4.5)), 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#ff69d9';
        ctx.beginPath();
        ctx.arc(0, 0, r * (2.25 + 0.16 * Math.sin(time * 4.5 + 1.2)), 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (skin === 'celestial') {
      // Rotating halo arc + divine glow + rune dots.
      ctx.globalAlpha = baseA * 0.7;
      ctx.strokeStyle = '#ffe680';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -r * 0.4, r * 1.35, time * 1.4, time * 1.4 + 2.1);
      ctx.stroke();
      // Khiên còn: 3 điểm sáng thánh quay quanh vành ngoài. Đã vỡ: 0 điểm.
      if (!celestialShieldUsed) {
        ctx.fillStyle = '#ffe680';
        for (var cd = 0; cd < 3; cd++) {
          var cda = time * 1.1 + cd * Math.PI * 2 / 3;
          ctx.globalAlpha = baseA * (0.4 + 0.4 * Math.sin(time * 4 + cd * 2));
          ctx.beginPath();
          ctx.arc(Math.cos(cda) * r * 1.5, r * 0.16 + Math.sin(cda) * r * 0.35, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (typeof drawGlow === 'function') { ctx.globalAlpha = baseA; drawGlow('gold', 0, -r * 0.4, r * 2.1, 0.22); }
    }
    ctx.restore();
  }


  function drawCrumbs() {
    for (var i = 0; i < crumbs.length; i++) {
      var c = crumbs[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - c.t / c.life);
      ctx.fillStyle = c.c;
      ctx.beginPath();
      if (c.shape === 'circle') {
        ctx.arc(c.x, c.y, 2.1 * c.s, 0, Math.PI * 2);
      } else if (c.shape === 'diamond') {
        ctx.moveTo(c.x, c.y - 2.8 * c.s);
        ctx.lineTo(c.x + 2.2 * c.s, c.y);
        ctx.lineTo(c.x, c.y + 2.8 * c.s);
        ctx.lineTo(c.x - 2.2 * c.s, c.y);
        ctx.closePath();
      } else if (c.shape === 'shard') {
        ctx.moveTo(c.x - 3 * c.s, c.y - 1.5 * c.s);
        ctx.lineTo(c.x + 3 * c.s, c.y);
        ctx.lineTo(c.x - 1 * c.s, c.y + 2.2 * c.s);
        ctx.closePath();
      } else if (c.shape === 'star') {
        for (var st = 0; st < 8; st++) {
          var sr = (st % 2 ? 1.1 : 3) * c.s;
          var sa = st * Math.PI / 4 + c.t * 4;
          var px = c.x + Math.cos(sa) * sr, py = c.y + Math.sin(sa) * sr;
          if (st === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
      } else if (c.shape === 'ring') {
        ctx.lineWidth = 1.5 * c.s;
        ctx.strokeStyle = c.c;
        ctx.arc(c.x, c.y, (4 + c.t * 18) * c.s, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        continue;
      } else {
        ctx.ellipse(c.x, c.y, 2.4 * c.s, 1.7 * c.s, c.t * 6, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.restore();
    }
  }

  var burstPool = [];
  var BURST_MAX = 8;

  function spawnBurst(x, y, color, label) {
    var e;
    if (bursts.length >= BURST_MAX) {
      e = bursts.shift();
    } else {
      e = burstPool.length ? burstPool.pop() : {};
    }
    e.x = x;
    e.y = y;
    e.t = 0;
    e.a = rand(0, Math.PI * 2);
    e.color = color || '#ffe08a';
    e.label = label || '';
    bursts.push(e);
  }

  function updateBursts(dt) {
    for (var i = bursts.length - 1; i >= 0; i--) {
      var e = bursts[i];
      e.t += dt;
      if (e.t > 0.3) {
        burstPool.push(e);
        bursts[i] = bursts[bursts.length - 1];
        bursts.pop();
      }
    }
  }

  function drawBursts() {
    for (var i = 0; i < bursts.length; i++) {
      var e = bursts[i];
      var p = e.t / 0.3;
      var rad = 16 + p * 22;
      ctx.save();
      if (typeof gfx === 'undefined' || gfx.particles !== 0) {
        if (p < 0.4) {
          ctx.globalAlpha = (1 - p / 0.4) * 0.55;
          ctx.fillStyle = '#fff3c4';
          ctx.beginPath();
          ctx.arc(e.x, e.y, 5 + p * 9, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 3 - p * 2;
        ctx.beginPath();
        ctx.arc(e.x, e.y, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#fff6cc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (var s = 0; s < 6; s++) {
          var ang = e.a + s * Math.PI / 3;
          ctx.moveTo(e.x + Math.cos(ang) * (rad + 3), e.y + Math.sin(ang) * (rad + 3));
          ctx.lineTo(e.x + Math.cos(ang) * (rad + 11), e.y + Math.sin(ang) * (rad + 11));
        }
        ctx.stroke();
        // Spark dots bursting outward along the origin angle.
        ctx.fillStyle = e.color;
        for (var sp = 0; sp < 6; sp++) {
          var sa = e.a + sp * Math.PI / 3;
          var sr = rad + 4 + sp * 2.2 + p * 8;
          ctx.beginPath();
          ctx.arc(e.x + Math.cos(sa) * sr, e.y + Math.sin(sa) * sr, 1.3 * (1 - p * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1 - p;
      if (e.label) {
        drawText(e.label, e.x, e.y - 20 - p * 16, 13, '#ffe9a8', 'rgba(90,40,18,0.7)');
      }
      ctx.restore();
    }
  }

  function drawActivePowerIcons(x, startY) {
    // Shared strip of active power-up icons (used by chase meter and stamina bar).
    var list = [];
    var pw = skin === 'galileo' ? 1.25 : 1;
    if (shield && !shieldBlinkHidden()) list.push({ kind: 'shield', until: shieldUntil, dur: SHIELD_TIME * pw });
    if (slowUntil > time) list.push({ kind: 'slow', until: slowUntil, dur: 4 * pw });
    if (boostUntil > time) list.push({ kind: 'boost', until: boostUntil, dur: 0.56 });
    if (magnetUntil > time) list.push({ kind: 'magnet', until: magnetUntil, dur: 6 * pw });
    if (x2Until > time) list.push({ kind: 'x2', until: x2Until, dur: 10 * pw });
    if (miniUntil > time) list.push({ kind: 'mini', until: miniUntil, dur: 6 * pw });
    if (ghostUntil > time) list.push({ kind: 'ghost', until: ghostUntil, dur: 4 * pw });
    if (beamUntil > time) list.push({ kind: 'beam', until: beamUntil, dur: 5 * pw });
    if (radarUntil > time) list.push({ kind: 'radar', until: radarUntil, dur: 8 * pw });
    if (rocketShots > 0) list.push({ kind: 'rocket', until: 0, dur: 0 });
    for (var ai = 0; ai < list.length; ai++) {
      var it = list[ai];
      var ax = x + (ai % 3) * 22;
      var ay = startY + Math.floor(ai / 3) * 24;
      ctx.fillStyle = 'rgba(30,30,40,0.3)';
      ctx.beginPath();
      ctx.arc(ax, ay, 10, 0, Math.PI * 2);
      ctx.fill();
      drawPowerIcon(it.kind, ax, ay, 5.5, powerColor(it.kind).main);
      if (it.until > 0 && it.dur > 0) {
        var frac = clamp((it.until - time) / it.dur, 0, 1);
        ctx.save();
        ctx.strokeStyle = powerColor(it.kind).main;
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(ax, ay, 10.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
        ctx.stroke();
        ctx.restore();
      }
      if (it.kind === 'rocket' && rocketShots > 0) {
        drawText(String(rocketShots), ax + 6, ay + 6, 9, '#fff3d2', '#7a2a12');
      }
    }
  }

  function drawChaseMeter() {
    var x = 16;
    var y = Math.max(64, SAFE_TOP + 58);
    var w = 70;
    var h = 7;
    var pct = clamp((chaseGap - CATCH_GAP) / (CHASE_MAX - CATCH_GAP), 0, 1);
    var col = pct > 0.55 ? '#8fe36b' : (pct > 0.28 ? '#ffcc4d' : '#ff5a4d');
    if (pct <= 0.28 && Math.sin(time * 12) > 0) col = '#ffb03a';

    drawText('CHÌA KHOÁ', x, y - 10, 9, 'rgba(255,243,210,0.95)', 'rgba(70,20,20,0.6)', 'left');
    ctx.fillStyle = 'rgba(40,14,24,0.45)';
    rr(x, y, w, h, 3.5);
    ctx.fill();
    ctx.fillStyle = col;
    rr(x + 1, y + 1, Math.max(2, (w - 2) * pct), h - 2, 2.5);
    ctx.fill();

    drawActivePowerIcons(x + 8, y + 25);
  }

  function drawStaminaBar() {
    if (!(mode === 'story' && level && level.keys === false)) return;
    var total = staminaMax || ((DIFFICULTIES[level.diff] || DIFFICULTIES.normal).hits || 10);
    var x = 16;
    var y = Math.max(64, SAFE_TOP + 58);
    var w = 70;
    var h = 7;
    var pct = clamp(stamina / total, 0, 1);
    var col = pct > 0.6 ? '#8fe36b' : (pct > 0.3 ? '#ffcc4d' : '#ff5a4d');

    drawText('SỨC BỀN', x, y - 10, 9, 'rgba(255,243,210,0.95)', 'rgba(70,20,20,0.6)', 'left');
    ctx.fillStyle = 'rgba(40,14,24,0.45)';
    rr(x, y, w, h, 3.5);
    ctx.fill();
    ctx.fillStyle = col;
    rr(x + 1, y + 1, Math.max(2, (w - 2) * pct), h - 2, 2.5);
    ctx.fill();

    drawActivePowerIcons(x + 8, y + 25);
  }

  function drawToast() {
    if (!toast || uiTime > toast.until) return;
    var left = toast.until - uiTime;
    var alpha = left < 0.35 ? left / 0.35 : 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    drawText(toast.text, W / 2, 152, 17, toast.color, 'rgba(60,40,20,0.8)');
    ctx.restore();
  }

  function drawRadarArrows() {
    // Warning arrows for hazards still off-screen to the right
    for (var i = 0; i < hazards.length; i++) {
      var h = hazards[i];
      if (h.x < W + 30) continue;
      var ay = clamp(h.y, 44, FLOOR - 24);
      var pulse = 0.55 + 0.45 * Math.sin(time * 8);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#ffe066';
      ctx.strokeStyle = 'rgba(90,60,10,0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      var ax = W - 20;
      ctx.moveTo(ax + 9, ay);
      ctx.lineTo(ax - 5, ay - 9);
      ctx.lineTo(ax - 1, ay);
      ctx.lineTo(ax - 5, ay + 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawDanger() {
    if (state === 'play' && skin === 'ufo') drawUfoWarnings();
    if (!keysActive() || state !== 'play' || chaseGap > CATCH_GAP + 34) return;
    if (typeof gfx !== 'undefined' && gfx.glow === 0) return;
    var a = (1 - (chaseGap - CATCH_GAP) / 34) * 0.30 * (0.85 + 0.15 * Math.sin(time * 10));
    // Dark vignette tightening at the edges as the keys close in.
    var dkey = W + 'x' + H;
    if (!cachedDangerDarkGrad || cachedDangerKey !== dkey) {
      cachedDangerKey = dkey;
      cachedDangerDarkGrad = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3,
        W / 2, H / 2, Math.max(W, H) * 0.7);
      cachedDangerDarkGrad.addColorStop(0, 'rgba(8,0,12,0)');
      cachedDangerDarkGrad.addColorStop(1, 'rgba(8,0,12,1)');
      cachedDangerRedGrad = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25,
        W / 2, H / 2, Math.max(W, H) * 0.72);
      cachedDangerRedGrad.addColorStop(0, 'rgba(255,20,20,0)');
      cachedDangerRedGrad.addColorStop(1, 'rgba(220,20,20,1)');
    }
    ctx.save();
    ctx.globalAlpha = Math.min(1, a * 1.6);
    ctx.fillStyle = cachedDangerDarkGrad;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = a;
    ctx.fillStyle = cachedDangerRedGrad;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // P11.4: overlay trực quan cho các cơ chế story đặc biệt — mỗi cơ chế chỉ vẽ khi active.
  function drawMechanicFx() {
    if (mode !== 'story' || !level || state !== 'play' || !introDone()) return;
    var mech = level.mechanic;
    // Màn 4 "Báo động đỏ": 10s cuối chớp viền đỏ, nhịp nhanh dần.
    if (mech === 'alarmStrobe' && levelTimer <= 10) {
      var sa = 0.14 + 0.15 * Math.max(0, Math.sin(uiTime * (4 + (10 - levelTimer) * 1.1)));
      ctx.save();
      ctx.fillStyle = 'rgba(255,40,30,' + sa.toFixed(2) + ')';
      ctx.fillRect(0, 0, W, 8);
      ctx.fillRect(0, H - 8, W, 8);
      ctx.fillRect(0, 0, 8, H);
      ctx.fillRect(W - 8, 0, 8, H);
      ctx.restore();
    }
    // Màn 5/16 "Gió bão ngang": vệt gió mảnh trôi theo chiều gió.
    if (mech === 'crosswind') {
      ctx.save();
      ctx.strokeStyle = 'rgba(210,230,255,0.22)';
      ctx.lineWidth = 1.5;
      for (var wi = 0; wi < 5; wi++) {
        var wy = (((uiTime * 150 + wi * 171) % (H + 60)) + (H + 60)) % (H + 60) - 30;
        var wx = ((wi * 173 + uiTime * 120) % (W + 80)) - 40;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + windDir * 48, wy + 7);
        ctx.stroke();
      }
      ctx.restore();
    }
    // Màn 6/21 "Đèn pha khoang tối": scrim tối, chỉ sáng quanh chim.
    if (mech === 'blackout') {
      var bGrad = ctx.createRadialGradient(bird.x, bird.y, 75, bird.x, bird.y, 210);
      bGrad.addColorStop(0, 'rgba(6,4,16,0)');
      bGrad.addColorStop(1, 'rgba(6,4,16,0.68)');
      ctx.save();
      ctx.fillStyle = bGrad;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    // Màn 9/11 "Sóng Sonar": sương xanh bên phải + vòng quét + vật cản bừng sáng.
    if (mech === 'sonar') {
      var fog = ctx.createLinearGradient(bird.x + 40, 0, bird.x + 250, 0);
      fog.addColorStop(0, 'rgba(10,40,60,0)');
      fog.addColorStop(1, 'rgba(10,40,60,0.48)');
      ctx.save();
      ctx.fillStyle = fog;
      ctx.fillRect(bird.x + 40, 0, W - bird.x - 40, H);
      var wr = 18 + sonarWaveT * 380;
      ctx.strokeStyle = 'rgba(126,232,255,' + Math.max(0, 0.5 * (1 - sonarWaveT / 1.7)).toFixed(2) + ')';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(bird.x, bird.y, wr, 0, Math.PI * 2);
      ctx.stroke();
      for (var sg = 0; sg < hazards.length; sg++) {
        var shz = hazards[sg];
        if (shz.sonarGlowUntil > time) {
          ctx.strokeStyle = 'rgba(126,232,255,' + Math.min(0.85, (shz.sonarGlowUntil - time) * 1.4).toFixed(2) + ')';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(shz.x, shz.y, (shz.r || 24) + 8, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    // Màn 15/25 "Dòng khí nhiệt": cột hơi ấm bay lên.
    if (mech === 'thermal') {
      ctx.save();
      for (var ti = 0; ti < thermalCols.length; ti++) {
        var col = thermalCols[ti];
        var tGrad = ctx.createLinearGradient(col.x - 31, 0, col.x + 31, 0);
        tGrad.addColorStop(0, 'rgba(255,150,60,0)');
        tGrad.addColorStop(0.5, 'rgba(255,170,70,0.16)');
        tGrad.addColorStop(1, 'rgba(255,150,60,0)');
        ctx.fillStyle = tGrad;
        ctx.fillRect(col.x - 31, 0, 62, FLOOR);
        for (var hp = 0; hp < 4; hp++) {
          var hy = FLOOR - ((uiTime * 150 + hp * 90 + col.seed * 31) % FLOOR);
          ctx.fillStyle = 'rgba(255,190,90,0.3)';
          ctx.beginPath();
          ctx.arc(col.x + Math.sin(uiTime * 3 + hp) * 14, hy, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    // Màn 18/26 "Đảo trọng lực": mũi tên ⇅ trên đầu chim, nền sáng nhẹ khi đang đảo.
    if (mech === 'invGravPulse' && invGravPhase !== 'off') {
      var warn = invGravPhase === 'warn';
      ctx.save();
      if (!warn) {
        ctx.fillStyle = 'rgba(126,232,255,0.08)';
        ctx.fillRect(0, 0, W, H);
      }
      ctx.globalAlpha = warn ? 0.4 + 0.3 * Math.sin(uiTime * 9) : 0.85;
      ctx.fillStyle = warn ? '#ffd75e' : '#7ee8ff';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('\u21C5', bird.x, bird.y - 44);
      ctx.restore();
    }
    // Màn 22/23 "Ảo ảnh nhiễu": bóng Keys mờ, rung nhẹ, vô hại.
    if (mech === 'mirage') {
      ctx.save();
      for (var mi = 0; mi < mirageKeys.length; mi++) {
        var mk = mirageKeys[mi];
        var mx = mk.x + Math.sin(uiTime * 11 + mk.wob) * 3;
        ctx.globalAlpha = 0.28 + 0.14 * Math.sin(uiTime * 6 + mk.wob);
        ctx.fillStyle = '#b98aff';
        ctx.beginPath();
        ctx.arc(mx, mk.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(mx - 3, mk.y + 8, 6, 12);
        ctx.fillRect(mx - 3, mk.y + 16, 9, 4);
      }
      ctx.restore();
    }
    // Màn 24 "Ba tiếng gõ": vòng nhịp thu nhỏ về chim (cyan đúng cửa sổ), 3 chấm nhịp + khiên sóng âm.
    if (level.rhythm) {
      var kt = knockCycleT;
      ctx.save();
      if (kt < 0.95) {
        var ringR = Math.max(7, 150 - kt * 155);
        var inWin = kt >= 0.56 && kt <= 0.88;
        ctx.strokeStyle = inWin
          ? 'rgba(126,232,255,0.9)'
          : 'rgba(255,150,70,' + (0.3 + kt * 0.3).toFixed(2) + ')';
        ctx.lineWidth = inWin ? 4 : 2.5;
        ctx.beginPath();
        ctx.arc(bird.x, bird.y, ringR, 0, Math.PI * 2);
        ctx.stroke();
      }
      var topOff = SAFE_TOP * 0.65;
      for (var di = 0; di < 3; di++) {
        ctx.fillStyle = knockStage >= di ? '#7ee8ff' : 'rgba(255,233,176,0.35)';
        ctx.beginPath();
        ctx.arc(W / 2 - 22 + di * 22, 126 + topOff, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      if (knockShieldUntil > time) {
        ctx.strokeStyle = 'rgba(126,232,255,' + (0.45 + 0.25 * Math.sin(uiTime * 7)).toFixed(2) + ')';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(bird.x, bird.y, birdR() + 12, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Đĩa Bay scan: pulse outline shaped like the hazard's real hit box.
  function ufoInScan(h) {
    if (h.x < -20 || h.x > W + 40) return false;
    var dx = h.x - bird.x;
    var dy = h.y - bird.y;
    return dx * dx + dy * dy < 180 * 180; // v3.0: radar 150 → 180
  }

  function drawUfoWarnings() {
    var r = birdR();
    var a = 0.3 + 0.25 * Math.sin(time * 6);
    ctx.save();
    ctx.strokeStyle = 'rgba(122,224,255,' + a.toFixed(2) + ')';
    ctx.lineWidth = 2;
    for (var i = 0; i < hazards.length; i++) {
      var h = hazards[i];
      if (!ufoInScan(h)) continue;
      if (h.type === 'storm') {
        // Storm zone is a 70x110 ellipse, not a circle.
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.ellipse(h.x, h.y, 70, 110, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (h.type === 'diagbolt') {
        // Warn along the slanted strike path with two dashed rails.
        ctx.setLineDash([5, 7]);
        for (var s = -1; s <= 1; s += 2) {
          ctx.beginPath();
          ctx.moveTo(h.x + s * 14, 0);
          ctx.lineTo(h.x + (h.slantX || 0) + s * 14, FLOOR);
          ctx.stroke();
        }
      } else if (h.type === 'plasma') {
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(h.x, h.y, PLASMA_R + 11, 0, Math.PI * 2);
        ctx.stroke();
      } else if (h.type === 'shards') {
        // Three rocks orbit the hazard center; ring each rock.
        ctx.setLineDash([]);
        for (var k = 0; k < 3; k++) {
          var ang = h.spin + k * Math.PI * 2 / 3;
          ctx.beginPath();
          ctx.arc(h.x + Math.cos(ang) * shardDist(h),
            h.y + Math.sin(ang) * shardDist(h), 11 + r + 7, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (h.type === 'ring') {
        // 3D portal ring: only the top/bottom rim kills, the center is safe.
        ctx.setLineDash([5, 6]);
        var rrInner = Math.max(2, h.r - (9 + r + 4));
        ctx.beginPath();
        ctx.arc(h.x, h.y, rrInner, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.r + 9 + r + 4, 0, Math.PI * 2);
        ctx.stroke();
      } else if (h.type === 'jaw') {
        // Only warn when the jaws are closing or closing soon.
        var jwWarn = h.t % 1.8;
        if (jwWarn >= 0.7 && jwWarn < 1.25) {
          ctx.setLineDash([5, 6]);
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.r + r + 8, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else {
        ctx.setLineDash([]);
        var rad = h.type === 'vortex' ? h.r * 0.55 : h.r;
        ctx.beginPath();
        ctx.arc(h.x, h.y, rad + r + 8, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawWhaleJet() {
    if (!whaleJet || time >= whaleJet.until) return;
    var k = (whaleJet.until - time) / 0.4;
    var cx = (whaleJet.x0 + whaleJet.x1) / 2;
    var cy = whaleJet.y0 - 26;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.7 * k;
    ctx.strokeStyle = '#cdeeff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(whaleJet.x0, whaleJet.y0);
    ctx.quadraticCurveTo(cx, cy, whaleJet.x1, whaleJet.y1);
    ctx.stroke();
    ctx.fillStyle = '#eaf8ff';
    for (var i = 1; i <= 3; i++) {
      var t = i / 4;
      var it = 1 - t;
      var px = it * it * whaleJet.x0 + 2 * it * t * cx + t * t * whaleJet.x1;
      var py = it * it * whaleJet.y0 + 2 * it * t * cy + t * t * whaleJet.y1;
      ctx.beginPath();
      ctx.arc(px, py, 3.2 - i * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function shieldBlinkHidden() {
    return time >= shieldUntil - SHIELD_BLINK_TIME && Math.sin(time * 16) < 0;
  }

  function drawShieldBubble(x, y) {
    ctx.save();
    var g = ctx.createRadialGradient(x, y, 8, x, y, 28);
    g.addColorStop(0, 'rgba(100,210,255,0.04)');
    g.addColorStop(0.75, 'rgba(100,210,255,0.13)');
    g.addColorStop(1, 'rgba(100,210,255,0.30)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,235,255,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 27, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x - 6, y - 6, 18, Math.PI * 1.05, Math.PI * 1.45);
    ctx.stroke();
    // Two counter-rotating field arcs keep the bubble alive.
    ctx.strokeStyle = 'rgba(170,240,255,0.5)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 7]);
    ctx.beginPath();
    ctx.arc(x, y, 27, time * 1.4, time * 1.4 + Math.PI * 1.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 21, -time * 1.8, -time * 1.8 + Math.PI * 0.9);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawStunStars(x, y) {
    for (var i = 0; i < 3; i++) {
      var a = time * 5 + i * (Math.PI * 2 / 3);
      var sx = x + Math.cos(a) * 22;
      var sy = y - 17 + Math.sin(a) * 6;
      starPath(sx, sy, 4.2, 1.7, 5);
      ctx.fillStyle = '#ffe25c';
      ctx.fill();
      ctx.strokeStyle = '#7a5212';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // Cinematic hazard helpers (Phase 3 v3.0) — zero allocations per frame.
  function fxHash(n) {
    var s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function drawVolumetricGlow(x, y, r, c0, c1, c2) {
    if (typeof gfx !== 'undefined' && gfx.glow === 0) return;
    var g = ctx.createRadialGradient(x, y, Math.max(1, r * 0.05), x, y, r);
    g.addColorStop(0, c0);
    g.addColorStop(0.42, c1);
    g.addColorStop(1, c2 || 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawElectricArc(x1, y1, x2, y2, segs, amp, seed, colorCore, colorGlow, width) {
    var dx = x2 - x1, dy = y2 - y1;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var ptsX = [], ptsY = [];
    for (var i = 0; i <= segs; i++) {
      var u = i / segs;
      var off = 0;
      if (i > 0 && i < segs) {
        var env = Math.sin(u * Math.PI);
        off = (fxHash(seed + i * 17.3) - 0.5) * 2 * amp * env;
      }
      ptsX.push(x1 + dx * u + nx * off);
      ptsY.push(y1 + dy * u + ny * off);
    }
    var useGlow = !(typeof gfx !== 'undefined' && gfx.glow === 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (useGlow && colorGlow) {
      ctx.beginPath();
      ctx.moveTo(ptsX[0], ptsY[0]);
      for (var g1 = 1; g1 <= segs; g1++) ctx.lineTo(ptsX[g1], ptsY[g1]);
      ctx.strokeStyle = colorGlow;
      ctx.lineWidth = (width || 2) * 3.6;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(ptsX[0], ptsY[0]);
    for (var c1 = 1; c1 <= segs; c1++) ctx.lineTo(ptsX[c1], ptsY[c1]);
    ctx.strokeStyle = colorCore;
    ctx.lineWidth = width || 2;
    ctx.stroke();
  }

  function drawLitPolygon(pts, fillLight, fillMid, fillDark, rimColor, edgeColor) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    var minX = pts[0][0], maxX = pts[0][0], minY = pts[0][1], maxY = pts[0][1];
    for (var j = 1; j < pts.length; j++) {
      if (pts[j][0] < minX) minX = pts[j][0];
      if (pts[j][0] > maxX) maxX = pts[j][0];
      if (pts[j][1] < minY) minY = pts[j][1];
      if (pts[j][1] > maxY) maxY = pts[j][1];
    }
    var lg = ctx.createLinearGradient(minX, minY, maxX, maxY);
    lg.addColorStop(0, fillLight);
    lg.addColorStop(0.5, fillMid);
    lg.addColorStop(1, fillDark);
    ctx.fillStyle = lg;
    ctx.fill();
    if (edgeColor) {
      ctx.strokeStyle = edgeColor;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    if (rimColor) {
      ctx.beginPath();
      ctx.moveTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
      ctx.lineTo(pts[0][0], pts[0][1]);
      ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
  }

