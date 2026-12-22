// Jupiter Bird 2011 — 15_update_main (Phase 10 modularize; ex assets/index.html)
'use strict';

  function update(dt) {
    if (panel) return;
    time += dt;
    var vdt = hitstopTimer > 0 ? dt * 0.15 : dt;
    updateBursts(vdt);
    updateCrumbs(vdt);
    skinTrailFx(dt);

    if (shake > 0) shake = Math.max(0, shake - dt * 2.8);

    for (var c = 0; c < clouds.length; c++) {
      var cl = clouds[c];
      cl.x -= (12 + cl.v) * dt * (state === 'play' ? 1.6 : 1);
      if (cl.x < -120 * cl.s) {
        cl.x = W + 120 * cl.s;
        cl.y = rand(60, FLOOR * 0.55);
        cl.s = rand(0.55, 1.25);
      }
    }

    if (state === 'ready') {
      groundScroll += 75 * dt;
      updateMonsters(dt, H * 0.5);
      return;
    }

    if (state === 'dead') {
      groundScroll += 20 * dt;
      chaseShown += (CATCH_GAP - chaseShown) * Math.min(1, dt * 5);
      updateMonsters(dt, bird.y + 10);

      var strikes = 0;
      var sinceDeath = time - deadAt;
      if (sinceDeath >= 0.44) strikes++;
      if (sinceDeath >= 0.84) strikes++;
      if (sinceDeath >= 1.24) strikes++;
      while (attackHits < strikes) {
        attackHits++;
        var cp = attackContact(attackHits - 1);
        spawnBurst(cp.x, cp.y, '#ffcf6b', '');
        shakeScreen(0.5);
        sfxHit();
      }

      if ((deathReason === 'ground' || deathReason === 'faint') && bird.y < FLOOR - BIRD_R) {
        bird.vy += GRAVITY * (skin === 'moss' && bird.vy > 0 ? 0.88 : 1) * dt;
        bird.y += bird.vy * dt;
        if (bird.y > FLOOR - BIRD_R) {
          bird.y = FLOOR - BIRD_R;
          bird.vy = 0;
        }
      }
      var deadTarget = (deathReason === 'ground' || deathReason === 'faint') && bird.y >= FLOOR - BIRD_R
        ? 1.55
        : Math.min(1.55, bird.rot + dt * 4.5);
      bird.rot += (deadTarget - bird.rot) * Math.min(1, dt * 9);
      return;
    }

    // P11.4: nhịp Ba tiếng gõ (Màn 24) — chỉ cần dt, chạy trước worldSpeed.
    var isRhythm = mode === 'story' && level && level.rhythm && state === 'play' && introDone();
    if (isRhythm) {
      knockCycleT += dt;
      if (knockCycleT >= 1.8) {
        knockCycleT -= 1.8;
        knockCycleCount++;
        knockStage = -1;
      }
      // Tiếng 1 (0.00s) & Tiếng 2 (0.36s): báo nhịp, chớp đỏ vách đá + vòng thu nhỏ quanh chim
      if (knockCycleT >= 0.0 && knockStage < 0) {
        knockStage = 0;
        sfxKnock();
        shakeScreen(0.08);
      } else if (knockCycleT >= 0.36 && knockStage < 1) {
        knockStage = 1;
        sfxKnock();
        shakeScreen(0.11);
      } else if (knockCycleT >= 0.72 && knockStage < 2) {
        // Tiếng 3 (0.72s): BÙM! Đợt đá vụn sập đúng nhịp từ trần!
        knockStage = 2;
        sfxKnock();
        shakeScreen(0.26);
        // Thả 1 thiên thạch/đá vụn phía trước có khe an toàn theo độ cao chim
        if (hazards.length < 6) {
          var safeY = clamp(bird.y + rand(-60, 60), 110, FLOOR - 110);
          var rockY = safeY < H * 0.5 ? safeY + 135 : safeY - 135;
          hazards.push({ type: 'meteor', x: W + 46, y: clamp(rockY, 85, FLOOR - 85), phase: 0, t: 0, spin: 0, r: 16, passed: false });
        }
      }
    }

    var worldSpeed = SPEED * (level ? level.speed : endlessSpeedMult());
    if (slowUntil > time) worldSpeed *= 0.85;
    if (brakeNeedsCharge && brakeEnergy >= 0.25) brakeNeedsCharge = false;

    // P11.4: các cơ chế còn lại (sonar/invGrav/crosswind/thermal/mirage).
    var mech = (mode === 'story' && level && state === 'play' && introDone()) ? level.mechanic : null;
    // Gió bão ngang đẩy ±14% tốc độ trôi (diver/celestial kháng 50%).
    if (mech === 'crosswind') worldSpeed *= 1 + windDir * 0.14 * ((skin === 'diver' || skin === 'celestial') ? 0.5 : 1);
    if (mech === 'sonar') {
      sonarWaveT += dt;
      if (sonarWaveT >= 1.7) sonarWaveT = 0;
      var waveR = 18 + sonarWaveT * 380;
      for (var sh = 0; sh < hazards.length; sh++) {
        var shz = hazards[sh];
        var sdx = shz.x - bird.x, sdy = shz.y - bird.y;
        if (Math.abs(Math.sqrt(sdx * sdx + sdy * sdy) - waveR) < 26) shz.sonarGlowUntil = time + 0.9;
      }
    }
    if (mech === 'invGravPulse') {
      invGravTimer += dt;
      var cyc = invGravTimer % 11;
      var ph = cyc < 7.6 ? 'off' : (cyc < 8.8 ? 'warn' : 'on');
      if (ph !== invGravPhase) {
        if (ph === 'warn') { sfxKnock(); showToast(tr('SẮP ĐẢO TRỌNG LỰC!'), '#ffd75e'); }
        if (ph === 'on') { sfxKnock(); showToast(tr('TRỌNG LỰC ĐẢO!'), '#7ee8ff'); }
      }
      invGravPhase = ph;
    }
    if (mech === 'crosswind') windDir = Math.sin(time * 0.55) >= 0 ? 1 : -1;
    if (mech === 'alarmStrobe' && levelTimer <= 10) {
      var sBeep = Math.floor(levelTimer);
      if (sBeep !== strobeBeeped) { strobeBeeped = sBeep; sfxKnock(); }
    }
    if (mech === 'thermal') {
      thermalT -= dt;
      if (thermalT <= 0 && thermalCols.length < 2) {
        thermalCols.push({ x: W + 62, seed: rand(0, 9) });
        thermalT = rand(3.5, 6);
      }
      for (var tc = thermalCols.length - 1; tc >= 0; tc--) {
        thermalCols[tc].x -= worldSpeed * dt;
        if (thermalCols[tc].x < -62) thermalCols.splice(tc, 1);
      }
      // Dòng khí nhiệt nâng nhẹ chim khi bay qua cột khí.
      for (var tl = 0; tl < thermalCols.length; tl++) {
        if (Math.abs(bird.x - thermalCols[tl].x) < 31) { bird.vy -= 420 * dt; break; }
      }
    }
    if (mech === 'mirage') {
      mirageT -= dt;
      if (mirageT <= 0) {
        mirageKeys.push({ x: W + 40, y: rand(90, FLOOR - 90), t: 0, wob: rand(0, 9) });
        mirageT = 3.5;
      }
      for (var mg = mirageKeys.length - 1; mg >= 0; mg--) {
        var mk = mirageKeys[mg];
        mk.t += dt;
        mk.x -= (worldSpeed * 0.4 + 60) * dt;
        if (Math.abs(mk.x - bird.x) < 70) {
          spawnBurst(mk.x, mk.y, '#b98aff', '');
          mirageKeys.splice(mg, 1);
        } else if (mk.x < -40) mirageKeys.splice(mg, 1);
      }
    }

    var wantBrake = (brakeHeld || brakeKeyHeld) && level && level.boss === 'jaw' && introDone() &&
      brakeOverheat <= 0 && !brakeNeedsCharge;
    if (brakeOverheat > 0) brakeOverheat = Math.max(0, brakeOverheat - dt);
    if (level && level.boss === 'jaw') {
      if (wantBrake) {
        brakeEnergy = Math.max(0, brakeEnergy - dt * BRAKE_DRAIN * (skin === 'crimson' ? 0.60 : 1));
        if (brakeEnergy <= 0) {
          brakeOverheat = BRAKE_OVERHEAT_CD;
          brakeNeedsCharge = true;
          wantBrake = false;
          showToast(tr('PHANH QUÁ NHIỆT!'), '#ff8a6b');
          sfxBrakeOverheat();
        }
      } else {
        brakeEnergy = Math.min(1, brakeEnergy + dt * BRAKE_COOL);
      }
    }
    var braking = wantBrake;
    if (level && level.boss === 'jaw') {
      if (braking) {
        // Phanh đĩa xe: giảm mạnh ban đầu (cảm giác ăn phanh), rồi ghìm êm về 0.
        var decel = (2.6 + (1 - brakeFactor) * 1.4) / BRAKE_DECEL_TIME;
        brakeFactor = Math.max(0, brakeFactor - dt * Math.min(decel, 3.2) * (0.45 + 0.55 * brakeFactor));
        if (brakeFactor < 0.03) brakeFactor = 0;
        // Khói/tia lửa ma sát phanh khi đang hãm tốc
        if (brakeFactor > 0.05 && Math.random() < dt * 28) {
          spawnCrumbs(1, ['#ffd39a', '#cfd8e3', '#ff8a4d'], {
            x: bird.x - 8, y: bird.y + 8,
            vx0: -120 * brakeFactor - 35, vx1: -40 * brakeFactor - 15,
            vy0: -18, vy1: 28, life: 0.35, s: 0.75, shape: 'circle'
          });
        }
      } else {
        // Thả phanh: hồi tốc êm có quán tính
        brakeFactor = Math.min(1, brakeFactor + dt / BRAKE_ACCEL_TIME);
      }
      worldSpeed *= brakeFactor;
    } else {
      brakeFactor = 1;
    }

    // Intro: the bird hovers, then the world eases up to full speed.
    if (introT < RAMP_HOLD + RAMP_TIME) introT = Math.min(RAMP_HOLD + RAMP_TIME, introT + dt);
    var ramp = 1;
    if (introT <= RAMP_HOLD) {
      ramp = 0;
    } else if (introT < RAMP_HOLD + RAMP_TIME) {
      var rk = (introT - RAMP_HOLD) / RAMP_TIME;
      ramp = rk * rk * (3 - 2 * rk);
    }
    if (shield && time >= shieldUntil) shield = false;
    worldSpeed *= ramp;

    if (outroT > 0) {
      outroT += dt;
      // The world slows while the bird glides on, untouchable, but keeps
      // moving so obstacles ahead pass by instead of freezing on screen.
      var outroSpeed = worldSpeed * Math.max(0.55, 1 - outroT / 3);
      chaseGap += 260 * dt;
      chaseShown += (chaseGap - chaseShown) * Math.min(1, dt * 7);
      updateTrailPts(dt, outroSpeed);
      groundScroll += outroSpeed * dt;

      for (var op = 0; op < pipes.length; op++) pipes[op].x -= outroSpeed * dt;
      while (pipes.length && pipes[0].x + PIPE_W + 30 < 0) pipes.shift();
      for (var ou = powerups.length - 1; ou >= 0; ou--) {
        powerups[ou].x -= outroSpeed * dt;
        if (powerups[ou].x < -40) powerups.splice(ou, 1);
      }
      for (var oh = hazards.length - 1; oh >= 0; oh--) {
        hazards[oh].x -= outroSpeed * dt;
        if (hazards[oh].x < -80) hazards.splice(oh, 1);
      }
      for (var oc = coinPickups.length - 1; oc >= 0; oc--) {
        coinPickups[oc].x -= outroSpeed * dt;
        if (coinPickups[oc].x < -40) coinPickups.splice(oc, 1);
      }
      updateMonsters(dt, bird.y);

      // The crew slides in from the right while the bird descends, so it
      // steps off just as the bird lands instead of popping up at the goal.
      if (level && level.cameo && !outroCrew && outroT >= 3.0) {
        outroCrew = { kind: level.cameo, x: W + 60, sc: 0.85 };
      }
      if (outroCrew) {
        var ck = Math.min(1, (outroT - 3.0) / 2.0);
        var ce = ck * ck * (3 - 2 * ck);
        outroCrew.x = (W + 60) - ((W + 60) - W * 0.62) * ce;
      }

      // Hold altitude for 3s while the world slows, then glide down diagonally.
      var landingY = FLOOR - birdR() - 6;
      if (outroT < 3.0) {
        bird.y = outroStartY;
        bird.vy = 0;
        bird.rot += (0 - bird.rot) * Math.min(1, dt * 6);
      } else {
        var k = Math.min(1, (outroT - 3.0) / 2.0);
        var ease = k * k * (3 - 2 * k);
        bird.x = Math.min(outroStartX + 150 * ease, W - 30);
        bird.y = outroStartY + (landingY - outroStartY) * ease;
        bird.vy = 0;
        bird.rot = Math.sin(k * Math.PI) * 0.45;
      }

      if (outroT >= 5.0) {
        outroT = 0;
        openStoryClear();
      }
      return;
    }

    if (level && level.boss === 'key' && updateBossFight(dt)) return;

    if (introDone() && !keysEntered && outroT === 0) {
      keysEntered = true;
      // Keys arrive from behind once the bird is at full speed.
      if (keysActive()) {
        chaseShown = W + 80;
        playKeysAlert('rush', { maxMs: 2600, fadeMs: 450 });
      }
      if (level && level.trap) {
        trapShown = true;
        shakeScreen(0.8);
        showToast('BẪY ĐÃ SẬP!', '#ff6b6b');
        spawnBurst(bird.x, bird.y, '#ff6b6b', '');
      }
    }

    if (level && level.keys === false) {
      chaseGap = CHASE_MAX;
    } else if (!introDone()) {
      // Keys have not caught up with the bird yet.
    } else if (time < stunPowerUntil) {
      // SÚT ĐỘNG: keys frozen, gap holds
    } else if (slowUntil > time) {
      chaseGap = Math.min(CHASE_MAX, chaseGap + 4 * dt);
    } else {
      chaseGap -= CHASE_RATE * (level && level.keyRate ? level.keyRate : 1) * dt;
    }

    if (stunned > 0) {
      stunned -= dt;
      worldSpeed = SPEED * 0.25 * (level ? level.speed : 1);
      bird.vy = 0;
      bird.rot = Math.sin(time * 18) * 0.18;
      if (time >= stunPowerUntil) {
        // Bánh Mì: crumbs around the keys slow them further while stunned.
        if (introDone()) chaseGap -= (stunned > 0 && skin === 'banhmi' ? 1.04 : 1.6) * dt;
      }
      if (stunned <= 0) {
        stunned = 0;
        // Bánh Mì: extra 0.7s of crumb cover after the stun ends.
        invincibleUntil = time + INVINCIBLE_TIME + (skin === 'banhmi' ? 0.7 : 0);
      }
    } else {
      applyHazardEffects(dt);
      var pulling = time < bossPullUntil;
      if (pulling) {
        // The Red Key inhales: drag the bird toward its live mouth position.
        var pm = redThingPos();
        var pdx = pm.x - bird.x, pdy = pm.y - bird.y;
        var pd = Math.sqrt(pdx * pdx + pdy * pdy) || 1;
        var pulseP = 1 + 0.15 * Math.sin(time * 6);
        bird.y += (pdy / pd) * bossPullSpeed * pulseP * dt;
        bird.vy += (pdy / pd) * bossPullAccel * pulseP * dt;
        bird.vy = clamp(bird.vy, -460, 460);
      }
      if (braking) {
        // PHANH: the bird and the world freeze; only self-propelled
        // hazards (meteors, spinning rings, snapping jaws) keep moving.
        bird.vy = 0;
        bird.rot += (0 - bird.rot) * Math.min(1, dt * 10);
      } else {
        // P11.4: lowGrav rơi chậm 28%; invGravPulse pha 'on' đảo trọng lực -0.48G.
        var gravMul = (pulling ? bossPullGrav : 1) * (inStorm() ? (skin === 'diver' ? 1.18 : 1.3) : 1);
        if (mech === 'lowGrav') gravMul *= 0.72;
        if (mech === 'invGravPulse' && invGravPhase === 'on') gravMul = -0.48;
        bird.vy = clamp(bird.vy + GRAVITY * gravMul * dt, -950, 950);
        bird.y += bird.vy * dt;
      }
      if (bird.y < BIRD_R) {
        bird.y = BIRD_R;
        if (bird.vy < 0) bird.vy = 0;
      }
      var targetRot = braking ? 0 : clamp(bird.vy / 800, -0.5, 1.45);
      bird.rot += (targetRot - bird.rot) * Math.min(1, dt * 12);
    }

    chaseGap = clamp(chaseGap, 0, CHASE_MAX);
    chaseShown += (chaseGap - chaseShown) * Math.min(1, dt * 7);
    updateTrailPts(dt, worldSpeed);
    groundScroll += worldSpeed * dt;

    for (var i = 0; i < pipes.length; i++) {
      var p = pipes[i];
      p.x -= worldSpeed * dt;
      // Cột trượt nhịp (Màn 8/13): khe cột trôi lên xuống theo sóng sin.
      if (mech === 'driftPipes') {
        if (p.baseGapY === undefined) p.baseGapY = p.gapY;
        p.gapY = clamp(p.baseGapY + Math.sin(time * 1.65 + p.x * 0.01) * 32, 110, FLOOR - 110);
      }
      if (!p.scored && p.x + PIPE_W + 5 < bird.x + BIRD_R) {
        p.scored = true;
        score++;
        bossTick();
        // Lộc ngọc (Ngọc Bích): every 10 pipes grants +3 coins.
        if (skin === 'jade') {
          jadePipeCount++;
          if (jadePipeCount >= 10) {
            jadePipeCount = 0;
            coins += 3;
            runCoins += 3;
            markCoinsDirty();
            spawnBurst(bird.x + 4, bird.y, '#aef2e1', '+3');
            showToast('+3 XU', '#aef2e1');
          }
        }
        if (mode !== 'story') spawnBurst(bird.x + 4, bird.y, '#ffe08a', '+1');
        // Siêu Tân Tinh: chỉ đếm khi thực sự vượt qua 1 cột (p.scored chuyển false -> true).
        if (skin === 'supernova') {
          novaPipeCount++;
          if (novaPipeCount >= 8) triggerSupernovaBurst();
        }
        sfxScore();
      }
    }

    if (mode === 'story' && level) {
      if (level.time) {
        levelTimer -= dt;
        if (levelTimer <= 0) {
          levelTimer = 0;
          startOutro();
          return;
        }
      } else if (level.boss !== 'key' && level.goal > 0 && score >= level.goal) {
        startOutro();
        return;
      }
      // Thần Mộc Tinh: nạp lại khiên khi vượt 50% mục tiêu (màn goal) hoặc 50% thời gian (màn time).
      if (skin === 'celestial' && level.boss !== 'key' &&
          ((level.time > 0 && levelTimer <= level.time * 0.5) ||
           (!level.time && level.goal > 0 && score >= Math.ceil(level.goal * 0.5)))) {
        rechargeCelestialShield();
      }
    }

    var lastPipe = pipes.length ? pipes[pipes.length - 1] : null;
    if (level && level.noPipes) {
      spawnCursor -= worldSpeed * dt;
      if (spawnCursor <= 0) {
        spawnCursor = level.spawn * 0.5;
        spawnPipe(W + 120);
      }
    } else if (!lastPipe || lastPipe.x < W + 80) {
      var spawnGap = level ? level.spawn : SPAWN_GAP;
      var nx = lastPipe ? lastPipe.x + spawnGap : W + 120;
      if (nx < W + spawnGap + 140) spawnPipe(nx);
    }

    while (pipes.length && pipes[0].x + PIPE_W + 30 < 0) pipes.shift();

    for (var j = powerups.length - 1; j >= 0; j--) {
      powerups[j].x -= worldSpeed * dt;
      if (powerups[j].x < -40) powerups.splice(j, 1);
    }
    collectPowerups(dt);
    updateCoins(dt, worldSpeed);
    updateHazards(dt, worldSpeed);
    updateMonsters(dt, bird.y);

    if (bird.y + birdR() >= FLOOR) {
      bird.y = FLOOR - birdR();
      bird.vy = 0;
      die('ground');
      return;
    }

    var ghosting = ghostUntil > time;
    if (stunned <= 0 && time >= invincibleUntil && !ghosting && hitsPipe()) {
      if (rocketShots > 0) {
        smashPipe();
      } else {
        hitPipe();
      }
      if (state !== 'play') return;
    }

    if (stunned <= 0 && time >= invincibleUntil && !ghosting && hitsLethalHazard()) {
      // A shield soaks one lethal hit before the metal touches the bird.
      if (shield || (skin === 'robot' && !robotShieldUsed)) {
        hitPipe();
      } else {
        die('lethal');
      }
      if (state !== 'play') return;
    }

    if (stunned <= 0 && time >= invincibleUntil && !ghosting && hitsHazard()) {
      hitPipe();
      if (state !== 'play') return;
    }

    if (chaseGap <= CATCH_GAP) {
      if (shield) {
        shield = false;
        shieldUntil = 0;
        chaseGap = Math.min(CHASE_MAX, chaseGap + CATCH_PUSH);
        invincibleUntil = time + 0.9;
        shakeScreen(0.7);
        showToast('TỪ TRƯỜNG VỠ!', '#9eeaff');
        sfxShield();
      } else {
        die('caught');
      }
    }
  }

  function frame(ts) {
    requestAnimationFrame(frame);
    if (paused) { last = null; lastDrawTs = null; return; }
    if (gfxFpsCap > 0 && lastDrawTs !== null) {
      var minGap = 1000 / gfxFpsCap - 1.5;
      if (ts - lastDrawTs < minGap) return;
    }
    lastDrawTs = ts;
    if (last === null) last = ts;
    var dt = (ts - last) / 1000;
    last = ts;
    if (dt > MAX_FRAME_DT) dt = MAX_FRAME_DT;
    if (dt < 0) dt = 0;

    uiTime += dt;
    if (hitstopTimer > 0) hitstopTimer = Math.max(0, hitstopTimer - dt);
    updateKeysAudioTimers(dt * 1000);
    updateBgm();

    // Track rolling FPS during active gameplay (used by Auto-FPS Guard in Phase 4).
    if (state === 'play' && !panel && dt > 0) {
      fpsAccum += dt;
      fpsFrames++;
      if (fpsAccum >= 0.5) {
        fpsAvg = fpsFrames / fpsAccum;
        fpsAccum = 0;
        fpsFrames = 0;
        if (typeof checkAutoFps === 'function') checkAutoFps(0.5);
      }
    }

    flushCoins();
    if (panel) {
      render();
      return;
    }
    if (dt === 0) {
      render();
      return;
    }
    var steps = Math.ceil(dt / MAX_SUBSTEP);
    if (steps < 1) steps = 1;
    if (steps > MAX_STEPS) steps = MAX_STEPS;
    var step = dt / steps;
    for (var i = 0; i < steps; i++) {
      update(step);
      // A panel opening inside update() (story clear) ends the frame's steps.
      if (panel) break;
    }
    flushCoins();
    render();
  }

  var CURRENT_VERSION = '2.0';
  var REPO = 'Dat-12/JupiterBird';
  var UPDATE_URL = 'https://raw.githubusercontent.com/' + REPO + '/main/version.json';
  var updateBannerTimer = null;

  function isSafeHttpsUrl(u) {
    return typeof u === 'string' && /^https:\/\/[A-Za-z0-9.\-]+\//.test(u);
  }

  function compareVer(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string') return 0;
    var pa = a.replace(/^v/i, '').split('.').map(function (x) {
      var n = parseInt(x, 10);
      return isFinite(n) ? n : 0;
    });
    var pb = b.replace(/^v/i, '').split('.').map(function (x) {
      var n = parseInt(x, 10);
      return isFinite(n) ? n : 0;
    });
    for (var i = 0; i < Math.max(pa.length, pb.length); i++) {
      var da = pa[i] || 0, db = pb[i] || 0;
      if (da !== db) return da - db;
    }
    return 0;
  }

  function showUpdateBanner(url, body) {
    if (!isSafeHttpsUrl(url) || !document || !document.body || !document.createElement) return;
    var verPart = url.split('/tag/')[1];
    var ver = verPart ? verPart.replace(/[^0-9A-Za-z.\-_]/g, '').replace(/^v/i, '') : '';
    var el = document.createElement('div');
    if (el.style) {
      el.style.cssText = 'position:fixed;bottom:16px;right:16px;max-width:280px;background:linear-gradient(135deg,#f6a13a,#ff8c00);color:#fff;padding:12px 16px;border-radius:12px;font:700 13px sans-serif;z-index:9999;box-shadow:0 4px 16px rgba(0,0,0,0.35);cursor:pointer;';
    }
    var titleEl = document.createElement('div');
    var labelVer = ver ? ('v' + ver) : tr('mới');
    titleEl.textContent = tr('Cập nhật mới:') + ' ' + labelVer;
    var subEl = document.createElement('div');
    if (subEl.style) subEl.style.cssText = 'font-size:11px;font-weight:400;margin-top:2px;opacity:0.92;';
    subEl.textContent = tr('Chạm để tải');
    el.appendChild(titleEl);
    el.appendChild(subEl);
    el.onclick = function () {
      try {
        if (window.Android && typeof window.Android.openUrl === 'function') window.Android.openUrl(url);
        else if (typeof window.open === 'function') window.open(url, '_blank', 'noopener,noreferrer');
      } catch (e) {}
    };
    document.body.appendChild(el);
    if (updateBannerTimer) clearTimeout(updateBannerTimer);
    updateBannerTimer = setTimeout(function () {
      updateBannerTimer = null;
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 30000);
  }

  function checkUpdate() {
    if (typeof XMLHttpRequest !== 'function') return;
    setTimeout(function () {
      try {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', UPDATE_URL, true);
        xhr.timeout = 6000;
        xhr.onreadystatechange = function() {
          if (xhr.readyState === 4 && xhr.status === 200) {
            try {
              var data = JSON.parse(xhr.responseText);
              var latest = (data.version || '').replace('v','');
              if (latest && compareVer(latest, CURRENT_VERSION) > 0) {
                showUpdateBanner(data.url || data.html_url, data.note);
              }
            } catch(e) {}
          }
        };
        xhr.send();
      } catch(e) {}
    }, 2000);
  }

