// Jupiter Bird 2011 — 09_world (Phase 10 modularize; ex assets/index.html)
'use strict';

  function resetChase() {
    chaseGap = level && level.keysStart ? level.keysStart : CHASE_START;
    chaseShown = chaseGap;
    stunned = 0;
    stunPowerUntil = 0;
    panel = null;
    infoFor = null;
    confirmSkin = null;
    invincibleUntil = 0;
    shield = false;
    shieldUntil = 0;
    slowUntil = 0;
    boostUntil = 0;
    magnetUntil = 0;
    x2Until = 0;
    miniUntil = 0;
    ghostUntil = 0;
    beamUntil = 0;
    radarUntil = 0;
    rocketShots = 0;
    robotShieldUsed = false;
    phoenixRevived = false;
    whaleCdUntil = 0;
    whaleJet = null;
    magmaCdUntil = 0;
    novaPipeCount = 0;
    novaTimer = 0;
    novaFlashUntil = 0;
    nebulaAuraUntil = 0;
    jupiterShardsLeft = 2;
    celestialRecharged = false;
    voidCdUntil = 0;
    celestialShieldUsed = false;
    clockCdUntil = 0;
    valkyrieHeals = 0;
    valkyrieCoinStreak = 0;
    jadePipeCount = 0;
    trailPts.length = 0;
    trailTimer = 0;
    fxTimer = 0;
    ufoWarnCount = 0;
    shake = 0;
    shakeX = 0;
    shakeY = 0;
    toast = null;
    deathReason = 'caught';
    attackHits = 0;
    bursts = [];
    crumbs = [];
    powerups = [];
    coinPickups = [];
    hazards = [];
    monsters = [];
    for (var i = 0; i < MONSTER_COUNT; i++) {
      monsters.push({
        y: H * 0.5 + (i - 1) * 20,
        phase: rand(0, Math.PI * 2),
        scale: 1
      });
    }
  }

  function endStunPower() {
    stunPowerUntil = 0;
    for (var i = 0; i < monsters.length; i++) {
      monsters[i].stunned = false;
      monsters[i].stunUntil = 0;
    }
  }

  function resetToReady() {
    stopKeysAlert();
    state = 'ready';
    level = null;
    levelTimer = 0;
    storyCard = null;
    outroT = 0;
    outroCrew = null;
    score = 0;
    newBest = false;
    deadAt = 0;
    runCoins = 0;
    bird.y = 290;
    pipes = [];
    resetChase();
    bird.x = W * 0.5;
    bird.y = H * 0.5;
    bird.vy = 0;
    bird.rot = 0;
  }

  function startDaily() {
    syncDaily();
    if (daily.plays >= DAILY_PLAYS) {
      showToast('HẾT LƯỢT HÔM NAY', '#f6a13a');
      panel = 'daily';
      return;
    }
    daily.plays++;
    if (daily.plays === 1) {
      daily.streak = daily.last === yesterdayKey() ? daily.streak + 1 : 1;
      daily.last = daily.date;
      coins += DAILY_REWARD;
      saveCoins();
      showToast('+' + DAILY_REWARD + ' XU', '#ffd75e');
    }
    saveDaily();
    mode = 'daily';
    dailySeed = dailySeedFor(daily.date);
    dailyRng = mulberry32(dailySeed);
    panel = null;
    startGame();
  }

  function startGame() {
    stopKeysAlert();
    clearAllHolds();
    if (mode === 'story') {
      storyPlayIdx = clamp(storyPlayIdx, 0, Math.max(0, storyLevelIdx));
      level = storyLevelConfig(storyPlayIdx);
      levelTimer = level.time || 0;
      staminaMax = level.keys === false ? storyStaminaFor(level, level.diff) : 0;
      stamina = staminaMax;
    } else {
      level = null;
      levelTimer = 0;
      stamina = 0;
      staminaMax = 0;
    }
    if (mode === 'daily') {
      if (!dailyRng) {
        dailySeed = dailySeedFor(daily.date);
        dailyRng = mulberry32(dailySeed);
      }
    } else {
      dailyRng = null;
    }
    initBossFight();
    if (level && level.boss === 'key') {
      playKeysAlert('boss_intro', { bossMode: true, maxMs: (RAMP_HOLD + RAMP_TIME) * 1000, fadeMs: 650 });
    }
    trapShown = false;
    state = 'play';
    score = 0;
    newBest = false;
    deadAt = 0;
    runCoins = 0;
    outroT = 0;
    outroCrew = null;
    introT = 0;
    keysEntered = false;
    hazardCycle = 0;
    spawnCursor = level && level.noPipes ? level.spawn * 0.5 : 0; // hazard levels: double density
    pipes = [];
    resetChase();
    brakeHeld = false;
    brakePulseUntil = 0;
    ringCombo = 0;
    brakeTouchId = null;
    brakeEnergy = 1;
    brakeFactor = 1;
    brakeOverheat = 0;
    brakeNeedsCharge = false;
    brakeKeyHeld = false;
    clearHealQueue();
    knockCycleT = 0;
    knockStage = -1;
    knockShieldUntil = 0;
    knockLastBonusCycle = -1;
    knockCycleCount = 0;
    sonarWaveT = 0;
    invGravPhase = 'off';
    invGravTimer = 0;
    windDir = 1;
    thermalCols = [];
    thermalT = 0;
    mirageKeys = [];
    mirageT = 0;
    strobeBeeped = -1;
    bird.x = W * 0.42;
    bird.y = H * 0.45;
    bird.vy = 0;
    bird.rot = 0;
    spawnPipe(W + 120);
    flap();
    sfxFlap();
  }

  function flap() {
    if (outroT > 0) return;
    var mult = rocketShots > 0 ? 1.3 : 1;
    if (level && level.mechanic === 'lowGrav') mult *= 0.88; // lowGrav: vỗ nhẹ hơn 12%
    bird.vy = FLAP * mult * (inStorm() ? (skin === 'diver' ? 0.76 : 0.6) : 1);
    // P11.4: Màn 24 "Ba tiếng gõ" — vỗ trúng nhịp tiếng thứ 3 nhận khiên sóng âm.
    if (mode === 'story' && level && level.rhythm && state === 'play' && introDone() &&
        Math.abs(knockCycleT - 0.72) <= 0.16 && knockLastBonusCycle !== knockCycleCount) {
      knockLastBonusCycle = knockCycleCount;
      knockShieldUntil = time + 2.5;
      sfxRingCombo(2);
      spawnBurst(bird.x, bird.y, '#7ee8ff', tr('NHỊP CHUẨN!'));
      showToast(tr('NHỊP CHUẨN! +KHIÊN'), '#7ee8ff');
    }
    if (rocketShots > 0 && state === 'play') smashPipe();
    skinFlapFx();
    // Dung Nham: flapping incinerates nearby meteors and boss embers.
    if (skin === 'magma' && state === 'play' && time >= magmaCdUntil) {
      var burned = false;
      for (var mh = hazards.length - 1; mh >= 0; mh--) {
        var mhz = hazards[mh];
        if (mhz.type !== 'shards') continue;
        var mdx = mhz.x - bird.x, mdy = mhz.y - bird.y;
        if (mdx * mdx + mdy * mdy < 65 * 65) {
          spawnBurst(mhz.x, mhz.y, '#ff7b29', '');
          hazards.splice(mh, 1);
          burned = true;
        }
      }
      if (typeof bossFx !== 'undefined') {
        for (var fe = bossFx.length - 1; fe >= 0; fe--) {
          var fx2 = bossFx[fe];
          if (fx2.kind !== 'ember') continue;
          var fdx = fx2.x - bird.x, fdy = fx2.y - bird.y;
          if (fdx * fdx + fdy * fdy < 65 * 65) {
            spawnBurst(fx2.x, fx2.y, '#ff7b29', '');
            bossFx.splice(fe, 1);
            burned = true;
          }
        }
      }
      if (burned) {
        magmaCdUntil = time + 12;
        shakeScreen(0.2);
        sfxShield();
      }
    }
  }

  function birdR() {
    var rr = BIRD_R * (miniUntil > time ? 0.62 : 1);
    if (skin === 'scout') rr *= 0.90; // Thân gọn
    return rr;
  }

  function pipeGap(p) {
    return p && p.gap ? p.gap : GAP;
  }

  function keysActive() {
    return !(level && level.keys === false);
  }

  function introDone() {
    return introT >= RAMP_HOLD + RAMP_TIME;
  }

  function monstersVisible() {
    return introDone() || state === 'dead';
  }

  function endlessGap() {
    return Math.max(GAP - 40, GAP - score);
  }

  function endlessSpeedMult() {
    return 1 + Math.min(0.5, score * 0.0033);
  }

  function powerChance() {
    return mode === 'endless' ? Math.min(0.55, POWER_CHANCE + score * 0.006) : POWER_CHANCE;
  }

  function smashPipe() {
    for (var i = 0; i < pipes.length; i++) {
      var p = pipes[i];
      var r = birdR() + 2;
      var g = pipeGap(p) / 2;
      if (circleRect(bird.x, bird.y, r, p.x, -100, PIPE_W, p.gapY - g + 100) ||
          circleRect(bird.x, bird.y, r, p.x, p.gapY + g, PIPE_W, FLOOR)) {
        pipes.splice(i, 1);
        rocketShots--;
        spawnBurst(bird.x + 10, bird.y, '#ff7a4a', 'RẦM!');
        spawnCrumbs(6, null, null, true);
        sfxStun();
        shakeScreen(0.5);
        triggerHitstop(0.045);
        invincibleUntil = time + 0.35;
        return;
      }
    }
  }

  function spawnPipe(x) {
    var gap = level ? level.gap : endlessGap();
    var minC = 90 + gap / 2;
    var maxC = FLOOR - 90 - gap / 2;
    var prev = pipes.length ? pipes[pipes.length - 1].gapY : H * 0.45;
    var lo = Math.max(minC, prev - 170);
    var hi = Math.min(maxC, prev + 170);
    if (lo > hi) { lo = minC; hi = maxC; }
    var gapY = gRand(lo, hi);
    if (!(level && level.noPipes)) pipes.push({ x: x, gapY: gapY, gap: gap, scored: false });
    maybeSpawnPowerup(x, gapY);
    maybeSpawnCoins(x, gapY);
    var hzBefore = hazards.length;
    maybeSpawnHazard(x, gapY);
    if (mode !== 'story' && hazards.length > hzBefore && hazards.length >= 2) {
      var nh = hazards[hazards.length - 1];
      var ph = hazards[hazards.length - 2];
      if (nh.type !== 'plasma' && ph.type !== 'plasma' && nh.type !== 'diagbolt' && ph.type !== 'diagbolt' &&
          Math.abs(nh.x - ph.x) < 85 && Math.abs(nh.y - ph.y) < 85) {
        var shiftY = nh.y >= ph.y ? 90 : -90;
        var ny = ph.y + shiftY;
        if (ny < 110 || ny > FLOOR - 110) ny = ph.y - shiftY;
        nh.y = clamp(ny, 110, FLOOR - 110);
      }
    }
  }

  function maybeSpawnCoins(pipeX, gapY) {
    if (gRnd() > 0.65) return;
    var n = 2 + (gRnd() < 0.5 ? 1 : 0);
    for (var i = 0; i < n; i++) {
      coinPickups.push({
        x: pipeX + PIPE_W / 2 + (i - (n - 1) / 2) * 24,
        y: gapY + Math.sin(i * 1.2) * 14,
        phase: gRand(0, Math.PI * 2)
      });
    }
  }

  // Storm hazards (plasma, slanted bolts) stay inside storm-related levels.
  function levelHasStorm(lv) {
    return !!lv && (lv.theme === 'storm' ||
      !!(lv.hazards && lv.hazards.indexOf('storm') >= 0));
  }

  function withStormHazards(pool) {
    var out = pool.slice();
    if (out.indexOf('storm') >= 0 && out.indexOf('plasma') < 0) out.push('plasma');
    return out;
  }

  function maybeSpawnHazard(pipeX, gapY) {
    var type;
    if (level && level.boss === 'key') return;
    if (level && level.noPipes) {
      // An empty pool means the level spawns no hazards at all.
      if (level.hazards && !level.hazards.length) return;
      // Even stream: exactly one hazard per spawn tick, types in rotation.
      var pool = level.hazards && level.hazards.length
        ? withStormHazards(level.hazards)
        : ['vortex', 'meteor', 'satellite', 'shards'];
      if (!(level.hazards && level.hazards.length) && levelHasStorm(level)) pool.push('plasma');
      type = pool[hazardCycle % pool.length];
      hazardCycle++;
    } else if (level) {
      if (level.hazards && !level.hazards.length) return;
      if (gRnd() > level.chance) return;
      if (level.hazards) {
        var pool2 = withStormHazards(level.hazards);
        type = pool2[Math.floor(gRnd() * pool2.length)];
      } else {
        var lpool = ['vortex', 'meteor', 'storm', 'satellite', 'shards'];
        if (levelHasStorm(level)) lpool.push('plasma');
        type = lpool[Math.floor(gRnd() * lpool.length)];
      }
    } else {
      // Endless: hazard types unlock at fixed scores, density scales with score.
      // Early density runs 20% hotter; past score 50 the cap opens wider.
      var cap = score >= 50 ? 0.85 : 0.75;
      var chance = Math.min(cap, 0.18 + score / 60 * 0.60);
      if (gRnd() > chance) return;
      var unlocked = [];
      for (var mi = 0; mi < ENDLESS_MILESTONES.length; mi++) {
        if (score >= ENDLESS_MILESTONES[mi][1]) unlocked.push(ENDLESS_MILESTONES[mi][0]);
      }
      if (!unlocked.length) return;
      type = unlocked[Math.floor(gRnd() * unlocked.length)];
    }

    var h = { type: type, phase: gRand(0, Math.PI * 2), t: 0, spin: 0, r: 0, y: 0, passed: false };
    if (type === 'plasma') {
      // Plasma falls on its own lane, never in front of a pipe column.
      h.x = gRand(30, W - 30);
      for (var pt = 0; pt < 20; pt++) {
        var clearLane = true;
        for (var pi = 0; pi < pipes.length; pi++) {
          if (h.x > pipes[pi].x - 40 && h.x < pipes[pi].x + PIPE_W + 40) { clearLane = false; break; }
        }
        if (clearLane) break;
        h.x = gRand(30, W - 30);
      }
      h.y = -30;
      h.r = PLASMA_R;
    } else if (level && level.noPipes) {
      h.x = W + 60;
      h.y = gRand(100, FLOOR - 100);
      h.r = type === 'meteor' ? gRand(14, 20) : (type === 'vortex' ? 46 : 0);
    } else if (type === 'meteor' || type === 'satellite') {
      h.x = W + 50;
      h.y = gRand(100, FLOOR - 100);
      h.r = type === 'meteor' ? gRand(14, 20) : 26;
    } else {
      h.x = pipeX + PIPE_W + gRand(80, 150);
      h.y = gRand(110, FLOOR - 110);
      h.r = type === 'vortex' ? 46 : (type === 'storm' ? 1 : 0);
      if (type === 'shards') {
        h.y = clamp(gapY + gRand(-1, 1) * 120, 90, FLOOR - 90);
      }
    }
    if (type === 'diagbolt') {
      // Endless bolts land ahead of the bird, never straight on top of it.
      h.slantX = (gRnd() < 0.5 ? -1 : 1) * gRand(DIAG_MIN, DIAG_MAX);
      h.x = clamp(bird.x + gRand(90, 210), 40, W - 40);
      h.y = FLOOR / 2;
    }
    if (type === 'ring') {
      h.x = W + 70;
      h.r = 63;
      h.rx = 27;
      h.y = gRand(h.r + 100, FLOOR - h.r - 72);
      h.baseY = h.y;
      h.driftAmp = gRand(12, 26);
      h.driftSpd = gRand(1.1, 1.8);
      h.threaded = false;
    }
    if (type === 'jaw') {
      // L28: scale hàm theo độ khó (Dễ 1.0x, Vừa 1.25x, Khó 1.5x) — +15% cỡ.
      var jawScale = (level && level.diff === 'hard') ? 1.5 : ((level && level.diff === 'easy') ? 1.0 : 1.25);
      h.r = Math.round(58 * jawScale * 1.15); // 67 / 83 / 100
      h.x = W + h.r + 18;
      var padY = Math.round(h.r * 0.45);
      h.y = gRand(175 + padY, FLOOR - 125 - padY);
      h.jawPassed = false;
    }
    hazards.push(h);
    sfxHazard(type);
  }

  function circleRect(cx, cy, r, rx, ry, rw, rh) {
    var nx = clamp(cx, rx, rx + rw);
    var ny = clamp(cy, ry, ry + rh);
    var dx = cx - nx;
    var dy = cy - ny;
    return dx * dx + dy * dy < r * r;
  }

  function hitsPipe() {
    var r = birdR() - 2;
    for (var i = 0; i < pipes.length; i++) {
      var p = pipes[i];
      var g = pipeGap(p) / 2;
      var topH = p.gapY - g;
      var botY = p.gapY + g;
      if (circleRect(bird.x, bird.y, r, p.x, -100, PIPE_W, topH + 100)) return true;
      if (circleRect(bird.x, bird.y, r, p.x, botY, PIPE_W, FLOOR - botY)) return true;
    }
    return false;
  }

  function maybeSpawnPowerup(pipeX, gapY) {
    if (gRnd() > powerChance()) return;
    var r = gRnd();
    var kind;
    if (r < 0.20) kind = 'shield';
    else if (r < 0.31) kind = 'boost';
    else if (r < 0.42) kind = 'slow';
    else if (r < 0.56) kind = 'stun';
    else if (r < 0.64) kind = 'magnet';
    else if (r < 0.71) kind = 'x2';
    else if (r < 0.77) kind = 'mini';
    else if (r < 0.83) kind = 'ghost';
    else if (r < 0.89) kind = 'beam';
    else if (r < 0.94) kind = 'rocket';
    else kind = 'radar';
    // Story: chỉ rơi sức mạnh mà màn hiện tại dùng được.
    if (mode === 'story' && level) {
      var hasHaz = level.hazards === null || (level.hazards && level.hazards.length) || !!level.bolts;
      var keysOk = level.keys !== false;
      var ok = kind === 'shield' || kind === 'magnet' || kind === 'x2' || kind === 'mini' || kind === 'ghost' ||
        (keysOk && (kind === 'stun' || kind === 'boost' || kind === 'radar')) ||
        ((keysOk || hasHaz) && kind === 'slow') ||
        (hasHaz && kind === 'beam') ||
        (!level.noPipes && kind === 'rocket');
      if (!ok) {
        var pool = ['shield', 'magnet', 'x2', 'mini', 'ghost'];
        kind = pool[Math.floor(gRnd() * pool.length)];
      }
    }
    var x;
    var y;
    if (gRnd() < 0.5) {
      x = pipeX + PIPE_W / 2 + gRand(-16, 16);
      y = gapY + gRand(-1, 1) * ((level ? level.gap : endlessGap()) / 2 - 38);
    } else {
      x = pipeX + PIPE_W + gRand(34, 120);
      y = gRand(100, FLOOR - 100);
    }
    powerups.push({ x: x, y: y, kind: kind, phase: gRand(0, Math.PI * 2) });
  }

  // Màn 30: mỗi lần Boss mất máu (trừ đòn cuối), nhả 3 boost hồi sức
  // lệch nhau ~0.7s, trôi từ phải sang trái ở ba độ cao khác nhau.
  function queueHealBoosts() {
    healQueue = 3;
    healTimer = 0;
    healIdx = 0;
  }

  function clearHealQueue() {
    healQueue = 0;
    healTimer = 0;
    healIdx = 0;
  }

  function drainHealQueue(dt) {
    if (healQueue <= 0) return;
    healTimer -= dt;
    if (healTimer > 0) return;
    healTimer = 0.7;
    var ys = [H * 0.30, H * 0.48, H * 0.66];
    powerups.push({ x: W + 34, y: ys[healIdx % 3], kind: 'heal', phase: gRand(0, Math.PI * 2), heal: true });
    healIdx++;
    healQueue--;
  }

  // Siêu Tân Tinh: offensive pulse — every 8 pipes / 20s on no-pipe stages
  // clears projectiles in 160px and stuns Keys 1.8s. Never blocks or revives.
  function triggerSupernovaBurst() {
    novaPipeCount = 0;
    novaTimer = 0;
    novaFlashUntil = time + 0.55;
    var r2 = 160 * 160;
    var cleared = 0;
    for (var i = hazards.length - 1; i >= 0; i--) {
      var hz = hazards[i];
      if (hz.type !== 'meteor' && hz.type !== 'plasma' && hz.type !== 'shards') continue;
      var dx = hz.x - bird.x, dy = hz.y - bird.y;
      if (dx * dx + dy * dy <= r2) {
        spawnBurst(hz.x, hz.y, '#ff4f9a', '');
        hazards.splice(i, 1);
        cleared++;
      }
    }
    if (typeof bossFx !== 'undefined') {
      for (var bi = bossFx.length - 1; bi >= 0; bi--) {
        var bf = bossFx[bi];
        if (bf.kind !== 'ember') continue;
        var bdx = bf.x - bird.x, bdy = bf.y - bird.y;
        if (bdx * bdx + bdy * bdy <= r2) {
          spawnBurst(bf.x, bf.y, '#fff1a8', '');
          bossFx.splice(bi, 1);
          cleared++;
        }
      }
    }
    // Choáng Keys 1.8s — KHÔNG đẩy lùi hồi sinh, KHÔNG miễn sát thương.
    for (var m = 0; m < monsters.length; m++) {
      monsters[m].stunned = true;
      monsters[m].stunUntil = Math.max(monsters[m].stunUntil || 0, time + 1.8);
    }
    shakeScreen(0.45);
    spawnCrumbs(12, ['#fff1a8', '#ff4f9a', '#4de8ff'], { shape: 'diamond', vx0: -250, vx1: 250, vy0: -220, vy1: 220, life: 0.7 });
    var novaLabel = cleared > 0 ? tr('SIÊU TÂN TINH!') : tr('XUNG NHỊP!');
    spawnBurst(bird.x, bird.y, '#fff1a8', novaLabel);
    showToast(novaLabel, '#fff1a8');
    sfxStun();
  }

  // Thần Mộc Tinh: recharge the cosmic shield once per run (Boss P2 or half story goal).
  function rechargeCelestialShield() {
    if (celestialRecharged || !celestialShieldUsed) return;
    celestialRecharged = true;
    celestialShieldUsed = false;
    showToast(tr('KHIÊN TÁI NẠP!'), '#ffe680');
    spawnBurst(bird.x, bird.y, '#ffe680', '');
    sfxShield();
  }

  function grantPower(kind) {
    // Galileo Thấu Kính: every powerup lasts 30% longer — unique to Galileo.
    var pw = (skin === 'galileo' ? 1.3 : 1);
    if (skin === 'cobalt') { brakeEnergy = Math.min(1, brakeEnergy + 0.3); chaseGap = Math.min(CHASE_MAX, chaseGap + 14); }
    if (skin === 'glacier') { slowUntil = Math.max(slowUntil, time + 1.2); spawnBurst(bird.x, bird.y - 12, '#9be4ff', tr('ĐÓNG BĂNG!')); }
    if (skin === 'nebula') { nebulaAuraUntil = time + 5.0; spawnBurst(bird.x, bird.y - 12, '#ff69d9', tr('TÂM TINH VÂN!')); }
    if (kind === 'shield') {
      if (shield) {
        shieldUntil = time + SHIELD_TIME * pw;
        showToast('TỪ TRƯỜNG +', '#9eeaff');
      } else {
        shield = true;
        shieldUntil = time + SHIELD_TIME * pw;
        showToast('TỪ TRƯỜNG!', '#9eeaff');
      }
    } else if (kind === 'boost') {
      chaseGap = Math.min(CHASE_MAX, chaseGap + 36);
      boostUntil = time + 0.56;
      showToast('PHẢN LỰC!', '#ffc46b');
    } else if (kind === 'stun') {
      stunPowerUntil = time + STUN_POWER_TIME * pw;
      for (var i = 0; i < monsters.length; i++) {
        monsters[i].stunned = true;
        monsters[i].stunUntil = time + STUN_POWER_TIME * pw;
      }
      showToast('CHẤN ĐỘNG!', '#ffb066');
      sfxStun();
    } else if (kind === 'magnet') {
      magnetUntil = time + 6 * pw;
      showToast('NAM CHÂM XU!', '#e05a9a');
    } else if (kind === 'x2') {
      x2Until = time + 10 * pw;
      showToast('XU x2!', '#7ee06a');
    } else if (kind === 'mini') {
      miniUntil = time + 6 * pw;
      showToast('THU NHỎ!', '#9ecbff');
    } else if (kind === 'ghost') {
      ghostUntil = time + 4 * pw;
      showToast('BÓNG MA!', '#dfe8ff');
    } else if (kind === 'beam') {
      beamUntil = time + 5 * pw;
      showToast('TIA TRÓI!', '#c99aff');
    } else if (kind === 'rocket') {
      rocketShots = 3;
      showToast('ĐẦU ĐẠN x3!', '#ff7a4a');
    } else if (kind === 'radar') {
      radarUntil = time + 8 * pw;
      showToast('MÁY DÒ!', '#ffe066');
    } else if (kind === 'heal') {
      stamina = Math.min(staminaMax, stamina + 1);
      showToast(tr('SỨC BỀN') + ' +1', '#6dffa8');
      spawnBurst(bird.x, bird.y - 12, '#6dffa8', '+1');
    } else {
      slowUntil = time + 4 * pw;
      chaseGap = Math.min(CHASE_MAX, chaseGap + 14);
      showToast('BÃO ĐỎ!', '#ff9a86');
    }
    sfxPower();
  }

  function collectPowerups(dt) {
    var pwR = skin === 'redeyes' ? 31.2 : 26; // Mắt săn mồi: +20% pickup range
    for (var i = powerups.length - 1; i >= 0; i--) {
      var pu = powerups[i];
      var dx = pu.x - bird.x;
      var dy = pu.y - bird.y;
      // Tinh Vân: aura pulls nearby powerups toward the bird.
      if (skin === 'nebula' && nebulaAuraUntil > time) {
        var ad = Math.sqrt(dx * dx + dy * dy);
        if (ad < 180 && ad > 1) {
          var apull = Math.min(1, (dt || 1 / 60) * 5) * (1 - ad / 180) * 1.8;
          pu.x -= dx * apull;
          pu.y -= dy * apull;
        }
      }
      if (dx * dx + dy * dy < pwR * pwR) {
        grantPower(pu.kind);
        powerups.splice(i, 1);
      }
    }
  }

  function updateCoins(dt, worldSpeed) {
    var magnet = magnetUntil > time;
    var x2 = x2Until > time;
    var ghosting = ghostUntil > time;
    for (var i = coinPickups.length - 1; i >= 0; i--) {
      var c = coinPickups[i];
      c.x -= worldSpeed * dt;
      if (c.x < -40) {
        coinPickups.splice(i, 1);
        continue;
      }
      if (magnet) {
        var mdx = bird.x - c.x;
        var mdy = bird.y - c.y;
        var md = Math.sqrt(mdx * mdx + mdy * mdy);
        if (md < 260 && md > 1) {
          var pull = Math.min(1, dt * 6) * (1 - md / 260) * 3;
          c.x += mdx * pull;
          c.y += mdy * pull;
        }
      } else if (skin === 'ring') {
        // Vành Đai: weak permanent coin pull at close range (unique).
        var pullR = 120;
        var rdx = bird.x - c.x;
        var rdy = bird.y - c.y;
        var rd = Math.sqrt(rdx * rdx + rdy * rdy);
        if (rd < pullR && rd > 1) {
          var rpull = Math.min(1, dt * 5) * (1 - rd / pullR) * 1.6;
          c.x += rdx * rpull;
          c.y += rdy * rpull;
        }
      } else if (skin === 'nebula' && nebulaAuraUntil > time) {
        // Tinh Vân: aura-only wider 180px coin pull.
        var ndx = bird.x - c.x;
        var ndy = bird.y - c.y;
        var nd = Math.sqrt(ndx * ndx + ndy * ndy);
        if (nd < 180 && nd > 1) {
          var npull = Math.min(1, dt * 5) * (1 - nd / 180) * 1.8;
          c.x += ndx * npull;
          c.y += ndy * npull;
        }
      }
      var dx = c.x - bird.x;
      var dy = c.y - bird.y;
      if (dx * dx + dy * dy < 22 * 22) {
        var gain = x2 ? 2 : 1;
        if (skin === 'solar') gain = Math.ceil(gain * 1.25); // Ánh kim: duy nhất Solar
        else if (skin === 'nebula' && nebulaAuraUntil > time) gain += 1; // Tinh Vân aura
        coins += gain;
        runCoins += gain;
        markCoinsDirty();
        spawnBurst(c.x, c.y, '#ffd75e', '+' + gain);
        sfxCoin();
        coinPickups.splice(i, 1);
        // Chim Sắt Vàng: every 15 coins heal 1 HP, max 2 per run.
        if (skin === 'valkyrie') {
          valkyrieCoinStreak += gain;
          if (valkyrieCoinStreak >= 15 && stamina > 0 && stamina < staminaMax && valkyrieHeals < 2) {
            valkyrieCoinStreak -= 15;
            valkyrieHeals++;
            stamina++;
            showToast('+1 HP', '#7ee06a');
            spawnBurst(bird.x, bird.y - 14, '#7ee06a', '');
          }
        }
      }
    }
  }

  function inStorm() {
    for (var i = 0; i < hazards.length; i++) {
      var h = hazards[i];
      if (h.type !== 'storm') continue;
      var dx = (bird.x - h.x) / 70;
      var dy = (bird.y - h.y) / 110;
      if (dx * dx + dy * dy < 1) return true;
    }
    return false;
  }

  function hazardTrail(h) {
    if (h.type === 'shards') return shardDist(h) + 11;
    if (h.type === 'vortex') return 46;
    if (h.type === 'satellite') return 26;
    if (h.type === 'meteor') return h.r || 20;
    if (h.type === 'diagbolt') return Math.max(12, (h.slantX || 0) + 12);
    if (h.type === 'plasma') return PLASMA_R;
    if (h.type === 'ring') return 12;
    if (h.type === 'jaw') return h.r;
    return 12;
  }

  function updateHazards(dt, worldSpeed) {
    if (slowUntil > time) worldSpeed *= 0.8;
    var beaming = beamUntil > time;
    // Free-roaming slanted bolts: random time, random x, max two at once.
    var levelAllows = !level || levelHasStorm(level) || level.bolts;
    if (state === 'play' && introDone() && levelAllows && mode === 'story' && time >= nextDiagAt) {
      var liveBolts = 0;
      for (var bi = 0; bi < hazards.length; bi++) {
        if (hazards[bi].type === 'diagbolt') liveBolts++;
      }
      if (liveBolts < 2) {
        hazards.push({
          type: 'diagbolt', x: gRand(30, W - 30), y: FLOOR / 2,
          slantX: (gRnd() < 0.5 ? -1 : 1) * gRand(DIAG_MIN, DIAG_MAX),
          phase: gRand(0, Math.PI * 2), t: 0, spin: 0, r: 0, passed: false
        });
      }
      nextDiagAt = time + gRand(1.8, 3.2);
    }
    for (var i = hazards.length - 1; i >= 0; i--) {
      var h = hazards[i];
      h.t += dt;
      if (h.type === 'meteor') {
        h.x -= (worldSpeed + 130) * dt;
      } else {
        h.x -= worldSpeed * dt;
      }
      if (h.type === 'satellite') {
        h.y += Math.sin(h.t * 1.6 + h.phase) * 14 * dt;
      }
      if (h.type === 'plasma') h.y += PLASMA_VY * dt;
      if (h.type === 'shards') h.spin += 1.3 * dt;
      if (h.type === 'ring') {
        h.spin += 1.1 * dt;
        if (h.baseY === undefined) h.baseY = h.y;
        h.y = clamp(h.baseY + Math.sin(h.t * (h.driftSpd || 1.3) + (h.phase || 0)) * (h.driftAmp || 0), 140, FLOOR - 110);
        // Threading dead-center of the ring: bonus once per ring.
        if (!h.threaded && state === 'play' && Math.abs(bird.x - h.x) < 16 && Math.abs(bird.y - h.y) < h.r - birdR() - 6) {
          h.threaded = true;
          ringCombo++;
          h.passed = true;
          score += ringCombo >= 2 ? 2 : 1;
          if (ringCombo >= 2) {
            // Neon Phát quang: ring combo bonus coins.
            var ringGain = skin === 'neon' ? 4 : 2;
            coins += ringGain; runCoins += ringGain; markCoinsDirty();
          }
          // Băng Hà: threading the ring also chills nearby danger.
          if (skin === 'glacier') slowUntil = Math.max(slowUntil, time + 1.2);
          shakeScreen(0.22);
          bossTick();
          spawnBurst(h.x, h.y, '#9eeaff', ringCombo >= 2 ? ('x' + ringCombo) : '+1');
          showToast(ringCombo >= 2 ? (tr('LUỒN TÂM') + ' x' + ringCombo + '!') : tr('LUỒN TÂM!'), '#9eeaff');
          sfxRingCombo(ringCombo);
        } else if (!h.threaded && h.x < bird.x - 28) {
          ringCombo = 0;
        }
      }
      if (h.type === 'jaw' && !h.jawPassed && state === 'play' && h.x + h.r * 0.5 < bird.x - birdR()) {
        h.jawPassed = true;
        var jwPass = h.t % 1.8;
        if ((jwPass < 0.95 || jwPass >= 1.25) && Math.abs(bird.y - h.y) < h.r * 1.45) {
          spawnBurst(bird.x, bird.y, '#ffd75e', '');
          showToast(tr('LÁCH HÀM!'), '#ffd75e');
          sfxCoin();
        }
      }
      if (level && level.noPipes && h.type !== 'storm' && !h.passed &&
          h.x + hazardTrail(h) < bird.x - birdR()) {
        h.passed = true;
        score++;
        bossTick();
        sfxScore();
      }
      if (beaming) {
        var bdx = h.x - bird.x;
        var bdy = h.y - bird.y;
        var bd = Math.sqrt(bdx * bdx + bdy * bdy) || 1;
        if (bd < 190) {
          h.x += (bdx / bd) * 300 * dt;
          h.y += (bdy / bd) * 300 * dt;
        }
      }
      if (h.x < -120 || (h.type === 'diagbolt' && h.x + Math.max(0, h.slantX || 0) < -120) ||
          (h.type === 'plasma' && h.y > FLOOR + 40)) hazards.splice(i, 1);
    }
    // Siêu Tân Tinh: chỉ đếm 20s ở màn không có cột (gồm cả màn Boss vì có noPipes: true).
    if (skin === 'supernova' && state === 'play' && introDone() && level && level.noPipes) {
      novaTimer += dt;
      if (novaTimer >= 20) triggerSupernovaBurst();
    }
    // Cá Voi: water spout snipes one small hazard, 9s cooldown.
    if (skin === 'whale' && state === 'play' && time >= whaleCdUntil) {
      var shotIdx = -1;
      var shotD = 85 * 85;
      for (var si = 0; si < hazards.length; si++) {
        var sh = hazards[si];
        if (sh.type !== 'meteor' && sh.type !== 'shards') continue;
        var sdx = sh.x - bird.x;
        var sdy = sh.y - bird.y;
        var sd = sdx * sdx + sdy * sdy;
        if (sd < shotD) { shotD = sd; shotIdx = si; }
      }
      if (shotIdx >= 0) {
        var shot = hazards[shotIdx];
        whaleCdUntil = time + 9.0;
        whaleJet = { x0: bird.x, y0: bird.y - 12, x1: shot.x, y1: shot.y, until: time + 0.4 };
        spawnBurst(shot.x, shot.y, '#9fd8ff', '');
        hazards.splice(shotIdx, 1);
        sfxShield();
      }
    }
    // Đĩa Bay scan ring: count hazards inside its warning range.
    ufoWarnCount = 0;
    if (skin === 'ufo') {
      for (var wi = 0; wi < hazards.length; wi++) {
        if (ufoInScan(hazards[wi])) ufoWarnCount++;
      }
    }
  }

  function applyHazardEffects(dt) {
    // Đồng Hồ Cát: every 20s, slows nearby danger for 1.8s within 150px.
    if (skin === 'clockwork' && state === 'play' && time >= clockCdUntil && slowUntil <= time) {
      for (var ci = 0; ci < hazards.length; ci++) {
        var chz = hazards[ci];
        var cdx = chz.x - bird.x, cdy = chz.y - bird.y;
        if (cdx * cdx + cdy * cdy < 150 * 150) {
          slowUntil = time + 1.8;
          clockCdUntil = time + 20;
          spawnBurst(bird.x, bird.y - 16, '#cfa052', '');
          break;
        }
      }
    }
    for (var i = 0; i < hazards.length; i++) {
      var h = hazards[i];
      if (h.type !== 'vortex') continue;
      var dx = h.x - bird.x;
      var dy = h.y - bird.y;
      var d = Math.sqrt(dx * dx + dy * dy) || 1;
      if (d < 290) {
        var vk = skin === 'jupiter' ? 0.35 : (skin === 'celestial' ? 0.50 : 1);
        var k = 1 - d / 290;
        var f = k * (0.5 + 0.5 * k); // ramps hard near the core
        var accel = Math.min(950, 950 * f * 1.25) * vk;
        bird.vy += (dy / d) * accel * dt;
        if (!braking) bird.y += (dy / d) * (90 * f * vk) * dt;
      }
    }
  }

  function shardDist(h) {
    return Math.min(115, 30 + h.t * 48);
  }

  function hitsHazard() {
    var r = birdR() - 2;
    for (var i = 0; i < hazards.length; i++) {
      var h = hazards[i];
      if (h.type === 'storm') continue;
      // Robot 2011: fully immune to the storm hazards.
      if (skin === 'robot' && (h.type === 'diagbolt' || h.type === 'plasma')) continue;
      if (h.type === 'diagbolt') {
        var cyc = h.t % 2.4;
        if (cyc >= 0.9 && cyc < 1.0) {
          // Distance from the bird to the slanted bolt segment.
          var bx = h.slantX || 0;
          var tt = clamp(((bird.x - h.x) * bx + bird.y * FLOOR) / (bx * bx + FLOOR * FLOOR), 0, 1);
          var nx = h.x + bx * tt;
          var ny = FLOOR * tt;
          var ddx = bird.x - nx;
          var ddy = bird.y - ny;
          if (ddx * ddx + ddy * ddy < (12 + r) * (12 + r)) return true;
        }
        continue;
      }
      if (h.type === 'shards') {
        for (var s = 0; s < 3; s++) {
          var a = h.spin + s * Math.PI * 2 / 3;
          var sx = h.x + Math.cos(a) * shardDist(h);
          var sy = h.y + Math.sin(a) * shardDist(h);
          var dxs = bird.x - sx;
          var dys = bird.y - sy;
          if (dxs * dxs + dys * dys < (11 + r) * (11 + r)) {
            // Vết đỏ lớn (Sao Mộc): absorbs the first 2 shard hits each run.
            if (skin === 'jupiter' && jupiterShardsLeft > 0) {
              jupiterShardsLeft--;
              invincibleUntil = time + 0.6;
              spawnBurst(sx, sy, '#e8a05a', '');
              sfxShield();
              continue;
            }
            // Khiên sóng âm Màn 24: đỡ 1 viên đá vụn rồi vỡ tan.
            if (knockShieldUntil > time) {
              knockShieldUntil = 0;
              hazards.splice(i, 1);
              spawnBurst(sx, sy, '#7ee8ff', '');
              shakeScreen(0.18);
              sfxShield();
              return false;
            }
            return true;
          }
        }
        continue;
      }
      var dx = bird.x - h.x;
      var dy = bird.y - h.y;
      // Steel rings and iron jaws are lethal on contact (checked separately).
      if (h.type === 'ring' || h.type === 'jaw') continue;
      var rad = (h.type === 'vortex' ? h.r * 0.55 : h.r) + r;
      if (dx * dx + dy * dy < rad * rad) {
        // Khiên sóng âm Màn 24: đỡ 1 viên đá vụn rồi vỡ tan.
        if (knockShieldUntil > time && (h.type === 'meteor' || h.type === 'shards')) {
          knockShieldUntil = 0;
          hazards.splice(i, 1);
          spawnBurst(h.x, h.y, '#7ee8ff', '');
          shakeScreen(0.18);
          sfxShield();
          return false;
        }
        return true;
      }
    }
    return false;
  }

  // Rings and jaws kill on the first touch; the phoenix skin survives one.
  function hitsLethalHazard() {
    var r = birdR() - 2;
    for (var i = 0; i < hazards.length; i++) {
      var h = hazards[i];
      var dx = bird.x - h.x;
      var dy = bird.y - h.y;
      if (h.type === 'ring') {
        // 3D portal ring: only the top/bottom rim kills, the center is safe.
        var rx = h.rx || 18;
        var halfX = rx * 0.6 + r;
        var rimThick = 6;
        var maxDistY = h.r + rimThick + r;
        if (Math.abs(dx) < halfX) {
          var ady = Math.abs(dy);
          if (ady >= h.r - rimThick - r && ady <= maxDistY) return true;
        }
      } else if (h.type === 'jaw') {
        var jw = h.t % 1.8;
        if (jw < 0.95 || jw >= 1.25) continue;
        // Offset ellipse matching the drawn jaws (-1.5r .. +0.5r, center -0.55r).
        var jcx = h.x - h.r * 0.55;
        var jrx = h.r * 0.90 + r * 0.7;
        var jry = h.r * 0.36 + r;
        var ex = (bird.x - jcx) / jrx;
        var ey = (bird.y - h.y) / jry;
        if (ex * ex + ey * ey < 1) return true;
      }
    }
    return false;
  }

  function updateMonsters(dt, targetY) {
    var target = targetY;
    for (var i = 0; i < monsters.length; i++) {
      var m = monsters[i];
      if (m.stunned && time < m.stunUntil) {
        target = m.y + Math.sin(time * 3 + m.phase) * 5;
        continue;
      }
      var lag = 3.4 - i * 0.45;
      m.y += (target - m.y) * Math.min(1, dt * lag);
      target = m.y + Math.sin(time * 3 + m.phase) * 5;
    }
  }

  function hitPipe() {
    if (state !== 'play' || stunned > 0 || time < invincibleUntil) return;

    if (shield) {
      shield = false;
      shieldUntil = 0;
      invincibleUntil = time + 0.9;
      shakeScreen(0.65);
      spawnCrumbs(10, ['#7ae0ff', '#bff2ff', '#3ab8e8'], { shape: 'shard', vx0: -220, vx1: 220, vy0: -220, vy1: 140, life: 0.8 });
      spawnBurst(bird.x, bird.y, '#7ae0ff', '');
      triggerHitstop(0.045);
      showToast('TỪ TRƯỜNG VỠ!', '#9eeaff');
      sfxShield();
      return;
    }

    if (skin === 'robot' && !robotShieldUsed) {
      // Robot 2011: first collision each run is absorbed by the iron shield.
      robotShieldUsed = true;
      invincibleUntil = time + 0.9;
      shakeScreen(0.65);
      spawnCrumbs(10, ['#9fd8ff', '#d6f0ff', '#5a9ad8'], { shape: 'shard', vx0: -220, vx1: 220, vy0: -220, vy1: 140, life: 0.8 });
      spawnBurst(bird.x, bird.y, '#9fd8ff', '');
      triggerHitstop(0.045);
      showToast('KHIÊN SẮT!', '#9fd8ff');
      sfxShield();
      return;
    }

    if (skin === 'voidwalker' && time >= voidCdUntil) {
      // Kẻ Dạo Hư Không: phase through one hit every 26s (0.8s).
      voidCdUntil = time + 26;
      invincibleUntil = time + 0.8;
      spawnBurst(bird.x, bird.y, '#a366ff', tr('PHA XUYÊN!'));
      sfxShield();
      return;
    }
    if (skin === 'celestial' && !celestialShieldUsed) {
      // Thần Mộc Tinh: one cosmic shield per run.
      celestialShieldUsed = true;
      invincibleUntil = time + 0.9;
      shakeScreen(0.65);
      spawnCrumbs(10, ['#ffe680', '#b38cff', '#ffffff'], { shape: 'shard', vx0: -220, vx1: 220, vy0: -220, vy1: 140, life: 0.8 });
      spawnBurst(bird.x, bird.y, '#ffe680', '');
      triggerHitstop(0.045);
      sfxShield();
      return;
    }

    var noKeys = mode === 'story' && level && level.keys === false;
    if (noKeys) {
      // No keys to catch the bird: pipe hits spend stamina instead.
      stamina = Math.max(0, stamina - 1);
      if (stamina <= 0) {
        die('faint');
        return;
      }
    }

    var stunMult = skin === 'nonla' ? 0.6 : 1; // Tĩnh tâm: -40% choáng
    stunned = STUN_TIME * stunMult;
    bird.vy = 0;
    endStunPower();
    if (!noKeys && introDone()) {
      chaseGap = Math.max(0, chaseGap - STUN_GAP);
    }
    shakeScreen(1);
    triggerHitstop(0.045);
    spawnCrumbs(8, null, null, true);
    showToast(noKeys ? tr('SỨC BỀN') + ' ' + stamina : 'CHOÁNG!', '#ffd36b');
    sfxStun();

    if (!noKeys && chaseGap <= CATCH_GAP) die('caught');
  }

