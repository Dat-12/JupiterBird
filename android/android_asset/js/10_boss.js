// Jupiter Bird 2011 — 10_boss (Phase 10 modularize; ex assets/index.html)
'use strict';

  function bossKeyInterval() {
    if (!level) return 20;
    if (level.diff === 'easy') return 16;
    if (level.diff === 'hard') return 22;
    return 20;
  }

  // Missing the three keyholes retries sooner than a full key cycle.
  function bossKeyRetryInterval() {
    if (!level) return 12;
    if (level.diff === 'easy') return 9;
    if (level.diff === 'hard') return 13;
    return 12;
  }

  // Final boss health follows difficulty: hard has the most HP.
  function isBossPhase2() {
    return bossHP > 0 && bossMaxHP > 0 && bossHP <= Math.ceil(bossMaxHP * 0.5);
  }

  function initBossFight() {
    bossPhase = 0;
    bossPhase2Announced = false;
    bossFlashUntil = 0;
    bossHP = 0;
    bossMaxHP = 0;
    clearHealQueue();
    bossKey = null;
    bossKeyholes = [];
    bossKeyWait = 0;
    bossStrike = null;
    bossDeathT = 0;
    bossDefeated = false;
    bossShards = [];
    bossFx = [];
    bossSkill = null;
    bossSkillAt = 0;
    bossSkillCycle = -1;
    bossSkillBag = [];
    bossLastSkill = '';
    bossPullUntil = 0;
    bossPullSpeed = 175;
    bossPullAccel = 520;
    bossPullGrav = 0.10;
    bossKeyholesLeft = 0;
    bossHoleNext = 0;
    if (!(level && level.boss === 'key')) return;
    bossMaxHP = level.diff === 'easy' ? 5 : (level.diff === 'hard' ? 10 : 8);
    bossHP = bossMaxHP;
    bossKeyWait = bossKeyInterval();
    bossSkillAt = time + 6;
  }

  function bossTick() {
    // The final boss only loses HP when a golden key reaches a keyhole.
    if (!(level && level.boss && level.boss !== 'key')) return;
    if (score > 0 && score % 8 === 0) {
      bossFlashUntil = time + 0.3;
      shakeScreen(0.4);
      spawnCrumbs(10, ['#cfd8e3', '#8a9bb0', '#ffd75e'], {
        shape: 'shard', x: W * 0.5, y: H * 0.32,
        vx0: -170, vx1: 170, vy0: -220, vy1: 90, life: 0.65, s: 1.1
      });
    }
  }

  function dropBossKey() {
    // The golden key drifts in from the right edge, not out of nowhere.
    bossKey = {
      x: W + 26,
      y: H * 0.42 + gRand(-26, 26),
      vy: 0, vx: -92, state: 'drift',
      phase: gRand(0, Math.PI * 2)
    };
    showToast(tr('CHÌA KHOÁ VÀNG TRÔI TỚI!'), '#ffd75e');
    sfxCoin();
  }

  // Keyholes trickle in from the right, one at a time, while the key is held.
  function spawnBossKeyhole() {
    bossKeyholes.push({
      x: W + 34,
      y: gRand(150, FLOOR - 120),
      r: 27,
      vx: -56,
      vy: gRand(-7, 7),
      phase: gRand(0, Math.PI * 2)
    });
    bossKeyholesLeft--;
    bossHoleNext = 2.6;
  }

  function loseBossKey() {
    bossKey = null;
    bossKeyholes = [];
    bossKeyholesLeft = 0;
    bossKeyWait = bossKeyRetryInterval();
    showToast(tr('CHÌA KHOÁ TAN BIẾN!'), '#ff9a86');
    sfxHazard('vortex');
  }

  function beginBossStrike() {
    bossStrike = { t0: time, x0: bird.x, y0: bird.y, hit: false };
    bossKey = null;
    bossKeyholes = [];
    bossKeyholesLeft = 0;
    bossFx = [];
    bossPullUntil = 0;
    bird.vy = 0;
    stunned = 0;
    invincibleUntil = time + 2;
    sfxFlap();
  }

  function bossShatter() {
    bossDeathT = 0.0001;
    bossSkill = null;
    bossFx = [];
    bossPullUntil = 0;
    bossShards = [];
    clearHealQueue();
    var shardCount = (typeof gfx !== 'undefined') ? (gfx.particles === 0 ? 8 : (gfx.particles === 1 ? 16 : 30)) : 30;
    for (var i = 0; i < shardCount; i++) {
      bossShards.push({
        a: Math.random() * Math.PI * 2,
        sp: rand(70, 300),
        size: rand(3, 11),
        spin: rand(-6, 6),
        rot: rand(0, Math.PI * 2),
        delay: rand(0, 0.25)
      });
    }
    shakeScreen(1.5);
    triggerHitstop(0.09);
    bossShatterStages = 0;
    var bm = redThingMouth();
    spawnBurst(bm.x, bm.y - 20, '#ffd75e', '');
    spawnBurst(bm.x, bm.y, '#ff6b6b', '');
    sfxHit();
    playKeysAlert('boss_shatter', { bossMode: true, maxMs: BOSS_SHATTER_DUR * 1000, fadeMs: 850 });
  }

  // Returns true while the dive/death animation owns the screen.
  function updateBossFight(dt) {
    if (!(level && level.boss === 'key')) return false;

    if (bossDeathT > 0) {
      bossDeathT += dt;
      if (bossDeathT >= BOSS_SHATTER_DUR) {
        bossDeathT = 0;
        bossDefeated = true;
        startOutro();
      }
      return true;
    }

    if (isBossPhase2() && !bossPhase2Announced) {
      bossPhase2Announced = true;
      // Thần Mộc Tinh: nạp lại khiên duy nhất khi Boss vào Phase 2.
      rechargeCelestialShield();
      shakeScreen(1.0);
      showToast(tr('CHÌA KHÓA ĐỎ NỔI GIẬN!'), '#ff5c6c');
      playKeysAlert('boss_intro', { bossMode: true, maxMs: (RAMP_HOLD + RAMP_TIME) * 1000, fadeMs: 650 });
    }

    if (bossStrike) {
      var st = time - bossStrike.t0;
      var mouth = redThingMouth();
      if (st < 0.55) {
        var k = st / 0.55;
        var e = k * k * (3 - 2 * k);
        bird.x = bossStrike.x0 + (mouth.x - bossStrike.x0) * e;
        bird.y = bossStrike.y0 + (mouth.y - bossStrike.y0) * e;
        bird.vy = 0;
        bird.rot += (1.1 - bird.rot) * Math.min(1, dt * 10);
      } else {
        if (!bossStrike.hit) {
          bossStrike.hit = true;
          bossHP = Math.max(0, bossHP - 1);
          bossPhase = bossMaxHP - bossHP;
          bossFlashUntil = time + 0.55;
          shakeScreen(1.1);
          triggerHitstop(0.07);
          spawnBurst(mouth.x, mouth.y, '#ffd75e', '');
          spawnBurst(mouth.x, mouth.y, '#ff6b6b', '');
          sfxHit();
          sfxBossSub(0.45, 0.13, 'death');
          // Màn 30: mỗi lần Boss mất máu (trừ đòn cuối) nhả 3 boost hồi sức.
          if (bossHP > 0) queueHealBoosts();
        }
        var retreat = clamp((st - 0.55) / 0.4, 0, 1);
        var re = retreat * retreat * (3 - 2 * retreat);
        bird.x = mouth.x + (W * 0.42 - mouth.x) * re;
        bird.y = mouth.y + (H * 0.45 - mouth.y) * re;
        bird.vy = 0;
        bird.rot += (0 - bird.rot) * Math.min(1, dt * 10);
      }
      if (st >= 0.95) {
        bossStrike = null;
        bird.x = W * 0.42;
        bird.y = H * 0.45;
        bird.vy = 0;
        bird.rot = 0;
        invincibleUntil = time + 1.2;
        if (bossHP <= 0) bossShatter();
        else bossKeyWait = bossKeyInterval();
      }
      return true;
    }

    updateBossFx(dt);
    updateBossSkills(dt);
    drainHealQueue(dt);

    if (bossKey) {
      if (bossKey.state === 'drift') {
        bossKey.x += bossKey.vx * dt;
        bossKey.y += Math.sin(time * 2.1 + bossKey.phase) * 9 * dt;
        if (bossKey.x < -44) {
          bossKey = null;
          bossKeyWait = bossKeyInterval();
        }
      } else if (bossKey.state === 'held') {
        bossKey.x = bird.x;
        bossKey.y = bird.y - 4;
      }
      if (bossKey && bossKey.state !== 'held' && introDone()) {
        var kdx = bird.x - bossKey.x;
        var kdy = bird.y - bossKey.y;
        if (kdx * kdx + kdy * kdy < 36 * 36) {
          bossKey.state = 'held';
          bossKeyholes = [];
          bossKeyholesLeft = 3;
          bossHoleNext = 0.8;
          showToast(tr('ĐÃ NHẶT CHÌA KHOÁ!'), '#ffd75e');
          sfxCoin();
        }
      }
    } else if (!bossKeyholes.length && bossKeyholesLeft <= 0 && bossDeathT === 0) {
      bossKeyWait -= dt;
      if (bossKeyWait <= 0) {
        bossKeyWait = 0;
        dropBossKey();
      }
    }

    if (bossKey && bossKey.state === 'held') {
      if (bossKeyholesLeft > 0) {
        bossHoleNext -= dt;
        if (bossHoleNext <= 0) spawnBossKeyhole();
      } else if (!bossKeyholes.length) {
        loseBossKey();
      }
    }

    for (var i = bossKeyholes.length - 1; i >= 0; i--) {
      var h = bossKeyholes[i];
      h.x += h.vx * dt;
      h.y += (h.vy + Math.sin(time * 1.7 + h.phase) * 14) * dt;
      if (h.y < 110 || h.y > FLOOR - 66) {
        h.y = clamp(h.y, 110, FLOOR - 66);
      }
      if (h.x < -50) {
        bossKeyholes.splice(i, 1);
        continue;
      }
      if (bossKey && bossKey.state === 'held') {
        var dx = bird.x - h.x;
        var dy = bird.y - h.y;
        if (dx * dx + dy * dy < (h.r + birdR() * 0.55) * (h.r + birdR() * 0.55)) {
          beginBossStrike();
          return true;
        }
      }
    }
    return false;
  }

  // Six boss skills: ember volley, fire rain, tentacle barrage, eye beam,
  // a suction pull, and shockwave rings with safe gaps. A shuffle bag picks
  // them so every skill shows up before any repeats.
  var BOSS_SKILLS = ['ember', 'rain', 'tentacle', 'beam', 'pull', 'wave'];
  var BOSS_RAIN_TOP = -34;

  function bossDiff() {
    return level ? level.diff : 'normal';
  }

  function bossSkillCooldown() {
    if (!level) return 3.4;
    var base = level.diff === 'easy' ? 5.0 : (level.diff === 'hard' ? 2.2 : 3.4);
    return isBossPhase2() ? base * 0.8 : base;
  }

  function bossEmberSpec() {
    var d = bossDiff();
    var spec;
    if (d === 'easy') {
      spec = { dur: 2.6, gap: 0.34, n: 2, alt: 3, cycle: 3, speed: 215, speedMin: 215, speedMax: 215, laneStep: 0.50, spread: 0.50, sweepAmp: 0.14, tell: 0.78 };
    } else if (d === 'hard') {
      spec = { dur: 4.0, gap: 0.24, n: 3, alt: 4, cycle: 3, speed: 270, speedMin: 270, speedMax: 270, laneStep: 0.38, spread: 0.38, sweepAmp: 0.18, tell: 0.68 };
    } else {
      spec = { dur: 3.3, gap: 0.29, n: 2, alt: 3, cycle: 2, speed: 245, speedMin: 245, speedMax: 245, laneStep: 0.44, spread: 0.44, sweepAmp: 0.16, tell: 0.72 };
    }
    if (isBossPhase2()) {
      // Phase 2 fires a slightly faster cadence but never narrows the gap.
      spec.gap = Math.max(0.20, spec.gap * 0.88);
      spec.speed += 12;
      spec.speedMin = spec.speed;
      spec.speedMax = spec.speed;
    }
    return spec;
  }

  function bossRainSpec() {
    var d = bossDiff();
    if (d === 'easy') {
      return { waves: 3, waveGap: 1.15, cols: 8, vx: -110, vy: 250, gapHalf: 130, shift: 110, tell: 0.85, lead: 0.95, preview: 0.75 };
    }
    if (d === 'hard') {
      return { waves: 7, waveGap: 0.78, cols: 16, vx: -155, vy: 330, gapHalf: 100, shift: 90, tell: 0.72, lead: 0.78, preview: 0.55 };
    }
    return { waves: 5, waveGap: 0.95, cols: 12, vx: -130, vy: 290, gapHalf: 112, shift: 100, tell: 0.80, lead: 0.85, preview: 0.65 };
  }

  function bossTentacleSpec() {
    var d = bossDiff();
    if (d === 'easy') return { count: 3, gap: 0.95, jitter: 0.10, vx: -225, tell: 0.78 };
    if (d === 'hard') return { count: 8, gap: 0.54, jitter: 0.06, vx: -295, tell: 0.58 };
    return { count: 5, gap: 0.72, jitter: 0.08, vx: -260, tell: 0.68 };
  }

  function bossBeamSpec() {
    var d = bossDiff();
    if (d === 'easy') return { shots: 1, gap: 0.55, tell: 0.90, dur: 0.42, r: 9 };
    if (d === 'hard') return { shots: 3, gap: 0.42, tell: 0.68, dur: 0.50, r: 12 };
    return { shots: 2, gap: 0.55, tell: 0.80, dur: 0.46, r: 11 };
  }

  function bossPullSpec() {
    var d = bossDiff();
    if (d === 'easy') return { dur: 1.8, speed: 135, accel: 420, grav: 0.15, tell: 0.60 };
    if (d === 'hard') return { dur: 3.0, speed: 220, accel: 610, grav: 0.08, tell: 0.60 };
    return { dur: 2.3, speed: 175, accel: 520, grav: 0.10, tell: 0.60 };
  }

  function bossWaveSpec() {
    var d = bossDiff();
    var spec;
    if (d === 'easy') spec = { rings: 1, ringGap: 0.95, speed: 190, gapW: 1.65, tell: 0.78 };
    else if (d === 'hard') spec = { rings: 3, ringGap: 0.82, speed: 260, gapW: 1.15, tell: 0.62 };
    else spec = { rings: 2, ringGap: 0.95, speed: 225, gapW: 1.38, tell: 0.70 };
    if (isBossPhase2()) spec.speed *= 1.12;
    return spec;
  }

  function pickBossSkill() {
    if (bossSkillCycle >= 0) {
      var forced = BOSS_SKILLS[bossSkillCycle % BOSS_SKILLS.length];
      bossSkillCycle = -1;
      bossLastSkill = forced;
      return forced;
    }
    if (!bossSkillBag.length) {
      var bag = BOSS_SKILLS.slice();
      for (var i = bag.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = bag[i];
        bag[i] = bag[j];
        bag[j] = tmp;
      }
      // A fresh bag never opens with the skill that just finished.
      if (bag.length > 1 && bag[bag.length - 1] === bossLastSkill) {
        var first = bag[0];
        bag[0] = bag[bag.length - 1];
        bag[bag.length - 1] = first;
      }
      bossSkillBag = bag;
    }
    var kind = bossSkillBag.pop();
    bossLastSkill = kind;
    return kind;
  }

  // One rain wave: parallel diagonal lanes that all cross the bird's column,
  // with a guaranteed hole around safeY. Lanes closer than gapHalf to the
  // safe height are dropped so the hole can always be flown through.
  function buildBossRainWave(safeY, spec) {
    var out = [];
    var top = 10, bottom = FLOOR - 10;
    for (var i = 0; i < spec.cols; i++) {
      var yc = top + (bottom - top) * ((i + 0.5) / spec.cols) + gRand(-4, 4);
      if (Math.abs(yc - safeY) < spec.gapHalf) continue;
      var x0 = bird.x + (-spec.vx) * (yc - BOSS_RAIN_TOP) / spec.vy;
      out.push({
        kind: 'rain', x: x0, y: BOSS_RAIN_TOP, vx: spec.vx, vy: spec.vy,
        r: gRand(7.5, 10.5), yc: yc, seed: gRand(0, 100)
      });
    }
    return out;
  }

  // Every wave is launched at fire time with its own crossing time, so each
  // curtain sweeps over the bird alone and the next one follows after it.
  function pushBossRainWaves() {
    var spec = bossSkill.spec;
    for (var wi = 0; wi < bossSkill.waves; wi++) {
      var crossDelay = spec.lead + wi * bossSkill.waveGap;
      var drops = bossSkill.waveDrops[wi];
      for (var di = 0; di < drops.length; di++) {
        var d = drops[di];
        var fall = (d.yc - BOSS_RAIN_TOP) / spec.vy;
        var delay = crossDelay - fall;
        var dx = d.x, dy = BOSS_RAIN_TOP;
        if (delay < 0) {
          var elapsed = -delay;
          dx += spec.vx * elapsed;
          dy += spec.vy * elapsed;
          delay = 0;
        }
        bossFx.push({
          kind: 'rain', x: dx, y: dy, vx: spec.vx, vy: spec.vy,
          r: d.r, yc: d.yc, seed: d.seed, delay: delay, t: 0
        });
      }
    }
  }

  function fireBossEmberBurst(idx) {
    var spec = (bossSkill && bossSkill.spec) || bossEmberSpec();
    var m = redThingPos();
    // Cadenced volley: odd/even waves alternate count but lanes stay even.
    var n = (idx % spec.cycle === spec.cycle - 1) ? spec.alt : spec.n;
    // Smooth sin-swept fan center: a readable, weaving escape corridor.
    var base = Math.atan2(clamp(bird.y, 120, FLOOR - 120) - m.y, bird.x - m.x)
      + Math.sin(idx * 0.75) * spec.sweepAmp;
    // Half-lane stagger between even/odd volleys (bullet-hell fair pattern).
    var parityShift = (idx % 2 === 0 ? 0 : spec.laneStep * 0.5);
    var spd = spec.speed || spec.speedMin || 245;
    for (var e = 0; e < n; e++) {
      var a = base + (e - (n - 1) / 2) * spec.laneStep + parityShift;
      bossFx.push({
        kind: 'ember', x: m.x - 14, y: m.y - 2,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        r: 8, t: 0, seed: idx * 7.3 + e * 19.1
      });
    }
    if (idx % 2 === 0) sfxHazard('meteor');
    shakeScreen(0.06);
  }

  function fireBossBeamVolley() {
    var aim = (bossSkill && bossSkill.aim) || { x: bird.x, y: bird.y };
    var eyes = redThingEyes();
    for (var bi = 0; bi < eyes.length; bi++) {
      var ey = eyes[bi];
      var end = bossRayEnd(ey.x, ey.y, aim.x, aim.y);
      bossFx.push({
        kind: 'beam', x1: ey.x, y1: ey.y, x2: end.x, y2: end.y, t: 0,
        dur: (bossSkill && bossSkill.beamDur) || 0.45,
        r: (bossSkill && bossSkill.beamR) || 10
      });
    }
    if (isBossPhase2()) {
      var bm = redThingPos();
      var tx = bird.x;
      var ty = clamp(bird.y + bird.vy * 0.25, 24, FLOOR - 24);
      var pend = bossRayEnd(bm.x, bm.y, tx, ty);
      bossFx.push({
        kind: 'plasmabeam', x1: bm.x, y1: bm.y, x2: pend.x, y2: pend.y,
        t: 0, delay: 0.45, dur: 0.40, r: 13
      });
    }
    sfxHazard('plasma');
    shakeScreen(0.32);
  }

  function beginBossSkill() {
    var kind = pickBossSkill();
    var spec = null;
    var tell = 0.55;
    if (kind === 'ember') spec = bossEmberSpec();
    else if (kind === 'rain') spec = bossRainSpec();
    else if (kind === 'tentacle') spec = bossTentacleSpec();
    else if (kind === 'beam') spec = bossBeamSpec();
    else if (kind === 'pull') spec = bossPullSpec();
    else if (kind === 'wave') spec = bossWaveSpec();
    if (spec && spec.tell != null) tell = spec.tell;
    bossSkill = {
      kind: kind, t0: time, tell: tell, phase: 'tell',
      dur: kind === 'pull' ? spec.dur : (kind === 'tentacle' ? 4.5 : 0.45)
    };
    if (kind === 'ember') {
      bossSkill.spec = spec;
      bossSkill.dur = spec.dur;
      bossSkill.shotIdx = 0;
      bossSkill.nextShotAt = 0;
      bossSkill.lastShotAt = -9;
    } else if (kind === 'rain') {
      bossSkill.spec = spec;
      var baseY = clamp(bird.y + gRand(-45, 45), 130, FLOOR - 130);
      var safeYs = [baseY];
      for (var wi = 1; wi < spec.waves; wi++) {
        safeYs.push(clamp(safeYs[wi - 1] + gRand(-spec.shift, spec.shift), 130, FLOOR - 130));
      }
      bossSkill.safeYs = safeYs;
      bossSkill.safeY = safeYs[0];
      bossSkill.waves = spec.waves;
      bossSkill.waveGap = spec.waveGap;
      bossSkill.waveDrops = [];
      for (var wj = 0; wj < spec.waves; wj++) {
        bossSkill.waveDrops.push(buildBossRainWave(safeYs[wj], spec));
      }
      bossSkill.drops = bossSkill.waveDrops[0];
      bossSkill.dur = spec.lead + (spec.waves - 1) * spec.waveGap + 0.35;
    } else if (kind === 'tentacle') {
      bossSkill.spec = spec;
      // Arms lash out from random heights, never two in a row at the same
      // spot, so the bird keeps having to move but always has room.
      var lastY = -999;
      var acc = 0;
      bossSkill.arms = [];
      for (var ti = 0; ti < spec.count; ti++) {
        var ay = gRand(90, FLOOR - 75);
        for (var attempt = 0; attempt < 12 && lastY > -900 && Math.abs(ay - lastY) < 62; attempt++) {
          ay = gRand(90, FLOOR - 75);
        }
        if (lastY > -900 && Math.abs(ay - lastY) < 62) {
          var midY = (90 + FLOOR - 75) / 2;
          ay = lastY < midY ? Math.min(FLOOR - 75, lastY + 62) : Math.max(90, lastY - 62);
        }
        bossSkill.arms.push({
          y: ay, delay: acc, vx: spec.vx, tell: spec.tell, seed: gRand(0, 100)
        });
        lastY = ay;
        if (ti < spec.count - 1) acc += Math.max(0.25, spec.gap + gRand(-spec.jitter, spec.jitter));
      }
      bossSkill.dur = acc + (W + 200) / Math.abs(spec.vx) + 0.15;
    } else if (kind === 'beam') {
      bossSkill.spec = spec;
      bossSkill.aim = { x: bird.x, y: bird.y };
      bossSkill.shots = spec.shots;
      bossSkill.shotsLeft = spec.shots - 1;
      bossSkill.shotGap = spec.gap;
      bossSkill.beamDur = spec.dur;
      bossSkill.beamR = spec.r;
      bossSkill.nextShotAt = 0;
      bossSkill.subLocked = false;
      bossSkill.lastShotAt = -9;
      bossSkill.dur = (spec.shots - 1) * spec.gap + spec.dur + 0.1;
    } else if (kind === 'pull') {
      bossSkill.spec = spec;
      bossSkill.dur = spec.dur;
    } else if (kind === 'wave') {
      bossSkill.spec = spec;
      var m0 = redThingPos();
      var targetY = gRand(115, FLOOR - 105);
      bossSkill.gap = Math.atan2(targetY - m0.y, bird.x - m0.x);
      bossSkill.aimY = targetY;
      bossSkill.lastAimY = targetY;
      bossSkill.rings = spec.rings;
      bossSkill.ringGap = spec.ringGap;
      bossSkill.ringIdx = 1;
      bossSkill.nextRingAt = 0;
      bossSkill.speed = spec.speed;
      bossSkill.gapW = spec.gapW;
      bossSkill.dur = (spec.rings - 1) * spec.ringGap + 0.95;
    }
    sfxHazard(kind === 'rain' ? 'meteor' : 'vortex');
  }

  function fireBossSkill() {
    var p0 = redThingPos();
    var m = { x: p0.x, y: p0.y };
    var kind = bossSkill.kind;
    if (kind === 'ember') {
      bossSkill.shotIdx = 0;
      fireBossEmberBurst(0);
      bossSkill.shotIdx = 1;
      bossSkill.nextShotAt = time + bossSkill.spec.gap;
      bossSkill.lastShotAt = time;
    } else if (kind === 'rain') {
      pushBossRainWaves();
      sfxHazard('meteor');
      shakeScreen(0.2);
    } else if (kind === 'tentacle') {
      for (var tr = 0; tr < bossSkill.arms.length; tr++) {
        var arm = bossSkill.arms[tr];
        bossFx.push({
          kind: 'tentacle', x: W + 80, y: arm.y, vx: arm.vx,
          t: 0, delay: arm.delay, tell: arm.tell, seed: arm.seed, launched: false
        });
      }
      sfxHazard('vortex');
    } else if (kind === 'beam') {
      if (!bossSkill.aim) bossSkill.aim = { x: bird.x, y: bird.y };
      fireBossBeamVolley();
      bossSkill.nextShotAt = time + bossSkill.shotGap;
      bossSkill.subLocked = false;
      bossSkill.lastShotAt = time;
    } else if (kind === 'pull') {
      var spec = bossSkill.spec;
      bossPullUntil = time + spec.dur;
      bossPullSpeed = spec.speed;
      bossPullAccel = spec.accel;
      bossPullGrav = spec.grav;
      spawnBurst(m.x - 20, m.y - 30, '#ff9a86', '');
      sfxHazard('vortex');
      shakeScreen(0.25);
    } else if (kind === 'wave') {
      bossFx.push({
        kind: 'wave', x: m.x, y: m.y, r: 34,
        speed: bossSkill.speed, gap: bossSkill.gap, gapW: bossSkill.gapW, t: 0
      });
      bossSkill.nextRingAt = time + bossSkill.ringGap;
      sfxHazard('vortex');
      shakeScreen(0.22);
    }
  }

  function updateBossSkills(dt) {
    if (!bossSkill) {
      if (introDone() && bossHP > 0 && time >= bossSkillAt) beginBossSkill();
      return;
    }
    var el = time - bossSkill.t0;
    if (bossSkill.phase === 'tell' && el >= bossSkill.tell) {
      fireBossSkill();
      bossSkill.phase = 'fire';
      bossSkill.tFire = time;
    }
    if (bossSkill.phase === 'fire') {
      var kind = bossSkill.kind;
      if (kind === 'ember') {
        var guard = 0;
        while (time >= bossSkill.nextShotAt && bossSkill.nextShotAt - bossSkill.tFire < bossSkill.dur && guard < 8) {
          fireBossEmberBurst(bossSkill.shotIdx);
          bossSkill.shotIdx++;
          bossSkill.lastShotAt = time;
          bossSkill.nextShotAt += bossSkill.spec.gap;
          guard++;
        }
      } else if (kind === 'beam') {
        if (bossSkill.shotsLeft > 0) {
          var remain = bossSkill.nextShotAt - time;
          if (!bossSkill.subLocked && remain <= 0.38) {
            bossSkill.aim = { x: bird.x, y: bird.y };
            bossSkill.subLocked = true;
          }
          if (time >= bossSkill.nextShotAt) {
            fireBossBeamVolley();
            bossSkill.shotsLeft--;
            bossSkill.subLocked = false;
            bossSkill.nextShotAt = time + bossSkill.shotGap;
            bossSkill.lastShotAt = time;
          }
        }
      } else if (kind === 'wave') {
        if (bossSkill.ringIdx < bossSkill.rings && time >= bossSkill.nextRingAt) {
          var wm = redThingPos();
          var wTarget = clamp(bossSkill.lastAimY + gRand(-100, 100), 115, FLOOR - 105);
          var wGap = Math.atan2(wTarget - wm.y, bird.x - wm.x);
          bossFx.push({
            kind: 'wave', x: wm.x, y: wm.y, r: 34,
            speed: bossSkill.speed, gap: wGap, gapW: bossSkill.gapW, t: 0
          });
          bossSkill.lastAimY = wTarget;
          bossSkill.ringIdx++;
          bossSkill.nextRingAt += bossSkill.ringGap;
          sfxHazard('vortex');
          shakeScreen(0.25);
        }
      }
    }
    if (bossSkill.phase === 'fire' && time - bossSkill.tFire >= bossSkill.dur) {
      bossSkill = null;
      bossSkillAt = time + bossSkillCooldown();
    }
  }

  function bossHitBird() {
    if (state !== 'play') return;
    if (time < invincibleUntil) return;
    if (ghostUntil > time) return;
    hitPipe();
    if (state === 'play' && stunned > 0.45) stunned = 0.45;
    // One hit per volley: a brief mercy window stops stacked embers from
    // draining several stamina in a single frame.
    if (state === 'play') invincibleUntil = Math.max(invincibleUntil, time + 0.45);
  }

  function bossAngleGap(a, b) {
    var d = a - b;
    return Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
  }

  function spawnBossImpact(x, y, big) {
    var count = 0;
    for (var i = 0; i < bossFx.length; i++) {
      if (bossFx[i].kind === 'impact') count++;
    }
    if (count >= 14) return;
    bossFx.push({
      kind: 'impact', x: x, y: y, t: 0,
      maxT: big ? 0.34 : 0.24, seed: gRand(0, 100), big: !!big
    });
  }

  function updateBossFx(dt) {
    var br = birdR() * 0.8;
    for (var i = bossFx.length - 1; i >= 0; i--) {
      var f = bossFx[i];
      f.t += dt;
      if (f.kind === 'impact') {
        if (f.t > (f.maxT || 0.24)) {
          bossFx.splice(i, 1);
          continue;
        }
        continue;
      }
      if (f.kind === 'ember') {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        if (f.x < -40 || f.x > W + 60 || f.y < -40 || f.y > FLOOR + 40) {
          bossFx.splice(i, 1);
          continue;
        }
        var edx = bird.x - f.x, edy = bird.y - f.y;
        if (edx * edx + edy * edy < (f.r + br) * (f.r + br)) {
          bossHitBird();
          bossFx.splice(i, 1);
        }
      } else if (f.kind === 'rain') {
        if (f.delay && f.t < f.delay) continue;
        f.x += (f.vx || 0) * dt;
        f.y += f.vy * dt;
        if (f.y > FLOOR + 6 || f.x < -50) {
          if (f.y > FLOOR && f.x > -20 && f.x < W + 20) spawnBossImpact(f.x, FLOOR, false);
          bossFx.splice(i, 1);
          continue;
        }
        var rdx = bird.x - f.x, rdy = bird.y - f.y;
        if (rdx * rdx + rdy * rdy < (f.r + br) * (f.r + br)) {
          bossHitBird();
          bossFx.splice(i, 1);
        }
      } else if (f.kind === 'tentacle') {
        // Arms arrive one at a time; each waits its turn off-screen.
        if (f.delay && f.t < f.delay) continue;
        if (!f.launched) {
          f.launched = true;
          sfxHazard('vortex');
          shakeScreen(0.14);
        }
        f.x += f.vx * dt;
        if (f.x < -120) {
          bossFx.splice(i, 1);
          continue;
        }
        if (Math.abs(bird.y - f.y) < 12 + birdR() * 0.6 &&
            bird.x > f.x - 106 && bird.x < f.x + 4) {
          bossHitBird();
        }
      } else if (f.kind === 'plasmabeam') {
        if (f.t < (f.delay || 0)) continue;
        if (f.t > (f.delay || 0) + (f.dur || 0.4)) {
          bossFx.splice(i, 1);
          continue;
        }
        var pbdx = f.x2 - f.x1, pbdy = f.y2 - f.y1;
        var pblen = pbdx * pbdx + pbdy * pbdy || 1;
        var pbt = clamp(((bird.x - f.x1) * pbdx + (bird.y - f.y1) * pbdy) / pblen, 0, 1);
        var pbnx = f.x1 + pbdx * pbt, pbny = f.y1 + pbdy * pbt;
        var pbdx2 = bird.x - pbnx, pbdy2 = bird.y - pbny;
        var pbRad = (f.r || 13) + br;
        if (pbdx2 * pbdx2 + pbdy2 * pbdy2 < pbRad * pbRad) bossHitBird();
      } else if (f.kind === 'beam') {
        if (f.t > (f.dur || 0.45)) {
          bossFx.splice(i, 1);
          continue;
        }
        var bdx = f.x2 - f.x1, bdy = f.y2 - f.y1;
        var blen = bdx * bdx + bdy * bdy || 1;
        var bt = clamp(((bird.x - f.x1) * bdx + (bird.y - f.y1) * bdy) / blen, 0, 1);
        var bnx = f.x1 + bdx * bt, bny = f.y1 + bdy * bt;
        var bdx2 = bird.x - bnx, bdy2 = bird.y - bny;
        var bRad = (f.r || 10) + br;
        if (bdx2 * bdx2 + bdy2 * bdy2 < bRad * bRad) bossHitBird();
      } else if (f.kind === 'wave') {
        f.r += f.speed * dt;
        if (f.r > W * 1.7) {
          bossFx.splice(i, 1);
          continue;
        }
        var wdx = bird.x - f.x, wdy = bird.y - f.y;
        var wd = Math.sqrt(wdx * wdx + wdy * wdy) || 1;
        if (Math.abs(wd - f.r) < 8 + birdR() * 0.55 &&
            bossAngleGap(Math.atan2(wdy, wdx), f.gap) > f.gapW / 2) {
          bossHitBird();
        }
      }
    }
  }

  function startOutro() {
    if (outroT > 0) return;
    outroT = 0.0001;
    // Màn 28: goal đạt được — nhả phanh và chặn mọi input phanh.
    brakeHeld = false;
    brakeKeyHeld = false;
    brakeTouchId = null;
    brakeFactor = 1;
    outroStartX = bird.x;
    outroStartY = bird.y;
    invincibleUntil = time + 9999;
    stunned = 0;
    bird.vy = 0;
    endStunPower();
    // The fly-off supersedes the intro ramp.
    introT = RAMP_HOLD + RAMP_TIME;
    // Only obstacles already on screen fly past; anything still off the
    // right edge would drift into view mid-outro like a fresh spawn.
    pipes = pipes.filter(function (p) { return p.x < W; });
    hazards = hazards.filter(function (h) { return h.x < W; });
    powerups = powerups.filter(function (u) { return u.x < W; });
    coinPickups = coinPickups.filter(function (c) { return c.x < W; });
    // Let everything ahead fly past: no spawns run during the outro, the
    // existing pipes, hazards and pickups keep scrolling and despawn.
    // The crew waits offstage: it slides in from the right only once the
    // bird starts its descent, arriving as the bird lands.
  }

  function openStoryClear() {
    if (panel === 'story') return;
    var idx = level ? level.idx : storyPlayIdx;
    var d = DIFFICULTIES[(level && level.diff) || storyDiff] || DIFFICULTIES.normal;
    panel = 'story';
    storyCard = { kind: 'clear', idx: idx };
    // Stars are the difficulty beaten; keep the best result per level.
    var prevStars = storyStars[idx] || 0;
    var reward = 5;
    if (!prevStars) {
      reward = d.coinBonus;
    } else if (d.stars > prevStars) {
      var prevD = DIFF_ORDER[prevStars - 1];
      reward = Math.max(5, d.coinBonus - (DIFFICULTIES[prevD] || DIFFICULTIES.easy).coinBonus);
    }
    if (skin === 'crimson') reward = Math.ceil(reward * 1.25); // Cánh huyết ưng: +25% clear coins
    if (reward > 0) {
      coins += reward;
      runCoins += reward;
      markCoinsDirty();
      showToast('+' + reward + ' XU', '#ffd75e');
    }
    if (!prevStars || prevStars < d.stars) {
      storyStars[idx] = d.stars;
      saveStars();
    }
    if (idx >= STORY_LEVELS.length - 1) {
      if (!storyEnded) {
        storyEnded = true;
        coins += 500;
        saveCoins();
        saveStoryEnd();
      }
    } else {
      // Save the unlocked level immediately: the card may be dismissed by leaving the app.
      storyLevelIdx = Math.max(storyLevelIdx, idx + 1);
      saveStory();
    }
    flushCoins();
    sfxPower();
  }

  function die(reason) {
    if (state !== 'play') return;
    if (skin === 'phoenix' && !phoenixRevived &&
        (reason === 'caught' || reason === 'ground' || reason === 'lethal' || reason === 'faint')) {
      if (reason === 'faint' && staminaMax) {
        stamina = Math.max(2, Math.ceil(staminaMax * 0.4));
      }
      // Phượng Hoàng: once per run, flames burst and the bird flies on (2.5s immortal).
      phoenixRevived = true;
      stunned = 0;
      chaseGap = Math.min(CHASE_MAX, chaseGap + CATCH_PUSH);
      invincibleUntil = time + 2.5;
      bird.vy = FLAP;
      if (reason === 'ground') bird.y = FLOOR - birdR() - 40;
      shakeScreen(0.9);
      triggerHitstop(0.07);
      spawnCrumbs(16, ['#ff7a4a', '#ffd36b', '#ff4a2a'], { shape: 'star', vx0: -240, vx1: 240, vy0: -240, vy1: 160, life: 1.0, s: 1.2 });
      spawnBurst(bird.x, bird.y, '#ff7a4a', 'HỒI SINH!');
      spawnBurst(bird.x + 8, bird.y - 6, '#ffd36b', '');
      showToast('HỒI SINH LỬA!', '#ff7a4a');
      sfxPower();
      return;
    }
    state = 'dead';
    deathReason = reason || 'caught';
    deadAt = time;
    stunned = 0;
    endStunPower();
    shakeScreen(1.0);

    if (deathReason === 'ground' || deathReason === 'faint') {
      bird.vy = Math.min(bird.vy, -260);
      sfxHit();
      tone(300, 0.28, 'triangle', 0.06, 60, 'death', 0.11);
    } else if (deathReason === 'lethal') {
      bird.vy = Math.min(bird.vy, -180);
      sfxHit();
      tone(300, 0.28, 'triangle', 0.06, 60, 'death', 0.12);
    } else {
      bird.vy = 0;
      chaseGap = CATCH_GAP;
      sfxCaught();
      playKeysAlert('caught');
    }

    flushCoins();
    if (mode === 'endless' && score > best) {
      best = score;
      newBest = true;
      saveBest();
    } else if (mode === 'daily' && score > daily.best) {
      daily.best = score;
      newBest = true;
      saveDaily();
      if (daily.plays >= 2) {
        coins += 10;
        runCoins += 10;
        markCoinsDirty();
        showToast('+' + 10 + ' XU', '#ffd75e');
      }
    }
  }

  function finalBossOn() {
    return !!(level && level.boss === 'key');
  }

  function redThingMouth() {
    if (finalBossOn()) return { x: W - 54, y: FLOOR - 168 };
    return { x: W * 0.5, y: 218 };
  }

  // Live boss transform, including the final boss's sway, bob and breathing.
  function redThingPos(strength) {
    var final = finalBossOn();
    var s = strength == null ? 1 : strength;
    var breathe = 1 + Math.sin(time * (final ? 0.9 : 1.1)) * (final ? 0.028 : 0.018);
    var mouth = redThingMouth();
    return {
      x: mouth.x + (final ? Math.sin(time * 0.31) * 5 : Math.sin(time * 0.23) * 6),
      y: mouth.y + (final ? Math.sin(time * 0.85) * 9 : 0),
      sc: final ? 1.22 * breathe : (0.62 + 0.38 * s) * breathe,
      rot: final ? Math.sin(time * 0.42) * 0.05 : 0,
      final: final
    };
  }

  // World coords of both boss eyes after translate + rotate + scale.
  function redThingEyes() {
    var p = redThingPos();
    var cs = Math.cos(p.rot), sn = Math.sin(p.rot);
    var out = [];
    for (var i = 0; i < 2; i++) {
      var lx = (i ? 26 : -26) * p.sc;
      var ly = -80 * p.sc;
      out.push({
        x: p.x + lx * cs - ly * sn,
        y: p.y + lx * sn + ly * cs
      });
    }
    return out;
  }

  // Extend a boss ray past the target to the left edge (or floor/ceiling).
  function bossRayEnd(ox, oy, tx, ty) {
    var dx = tx - ox, dy = ty - oy;
    if (Math.abs(dx) < 1) return { x: ox, y: dy >= 0 ? FLOOR : 0 };
    var k = (-24 - ox) / dx;
    return { x: -24, y: oy + dy * k };
  }

  function drawRedThing(strength) {
    var s = strength || 1;
    var final = finalBossOn();
    // The boss stays gone through the outro instead of fading back in.
    if (final && bossDefeated) return;
    var pos = redThingPos(s);
    var cx = pos.x;
    var cy = pos.y;
    var fade = bossDeathT > 0 ? Math.max(0, 1 - bossDeathT / 1.3) : 1;
    if (fade <= 0) return;
    ctx.save();
    ctx.globalAlpha = fade * (0.26 + s * 0.6);
    ctx.translate(cx, cy);
    // The final boss floats: a slow sway plus a gentle breathing pulse.
    if (final) {
      ctx.rotate(pos.rot);
      ctx.scale(pos.sc, pos.sc);
    } else {
      ctx.scale(pos.sc, pos.sc);
    }
    ctx.lineJoin = 'round';

    var hot = (bossSkill && bossSkill.phase === 'fire') || time < bossPullUntil;
    var aura = ctx.createRadialGradient(0, 0, 20, 0, 0, final ? 270 : 215);
    aura.addColorStop(0, 'rgba(255,48,42,' + ((hot ? 0.5 : 0.34) * s).toFixed(3) + ')');
    aura.addColorStop(0.6, 'rgba(178,16,28,' + ((hot ? 0.26 : 0.16) * s).toFixed(3) + ')');
    aura.addColorStop(1, 'rgba(80,0,10,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, final ? 270 : 215, 0, Math.PI * 2);
    ctx.fill();

    if (isBossPhase2() && gfx.glow > 0) {
      drawGlow('fire', 0, 0, 150 + 18 * Math.sin(time * 6), 0.32 + 0.10 * Math.sin(time * 9));
    }
    // Enraged aura when the boss drops below half health.
    if (bossMaxHP && bossHP / bossMaxHP < 0.5) {
      var rageP = 0.5 + 0.5 * Math.sin(time * 5.2);
      ctx.strokeStyle = 'rgba(255,120,60,' + (0.16 + rageP * 0.22).toFixed(3) + ')';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(0, 0, 104 + rageP * 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,190,110,' + (0.12 + rageP * 0.16).toFixed(3) + ')';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 122 + rageP * 14, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Ambient hot embers rising around the body.
    for (var em = 0; em < 8; em++) {
      var ea = time * (0.5 + (em % 3) * 0.22) + em * 0.9;
      var er = 90 + (em % 4) * 22;
      var ex = Math.cos(ea) * er;
      var ey = Math.sin(ea * 1.3) * er * 0.8 - 20 - ((time * 26 + em * 19) % 60);
      var emA = 0.25 + 0.35 * Math.abs(Math.sin(time * 3 + em));
      ctx.fillStyle = 'rgba(255,' + (140 + (em % 3) * 25) + ',70,' + emA.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(ex, ey, 1.6 + (em % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    // Charging tell ring converging into the mouth while a skill winds up.
    if (bossSkill && bossSkill.phase === 'tell' && bossSkill.tell > 0) {
      var tk = clamp((time - bossSkill.t0) / bossSkill.tell, 0, 1);
      var tr = 110 * (1 - tk) + 14;
      ctx.strokeStyle = 'rgba(255,224,130,' + (0.35 + 0.5 * tk).toFixed(3) + ')';
      ctx.lineWidth = 3 + tk * 3;
      ctx.beginPath();
      ctx.arc(-14, 8, tr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,90,60,' + (0.25 + 0.35 * tk).toFixed(3) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-14, 8, tr * 0.72, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Six living tentacles writhe behind the bow; they only show on the
    // final boss, where the key is awake and hunting.
    if (final) {
      for (var tn = 0; tn < 6; tn++) {
        var ta = Math.PI * 0.34 + tn * (Math.PI * 0.94 / 5) +
          Math.sin(time * 0.6 + tn * 1.3) * 0.09;
        var bx0 = Math.cos(ta) * 52;
        var by0 = Math.sin(ta) * 52;
        var len = 86 + (tn % 3) * 26;
        var wave = Math.sin(time * 1.5 + tn * 1.1) * 22;
        var midX = bx0 + Math.cos(ta) * len * 0.45 - wave * 0.25;
        var midY = by0 + Math.sin(ta) * len * 0.45 + wave * 0.2;
        var tipX = bx0 + Math.cos(ta) * len - wave * 0.35;
        var tipY = by0 + Math.sin(ta) * len + wave;
        // Outer flesh.
        ctx.strokeStyle = tn % 2 ? '#7a0f1c' : '#5c0a14';
        ctx.lineWidth = 15 - (tn % 3) * 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx0, by0);
        ctx.quadraticCurveTo(midX, midY, tipX, tipY);
        ctx.stroke();
        // Wet inner shine.
        ctx.strokeStyle = 'rgba(214,72,86,' + (0.35 + 0.15 * Math.sin(time * 2 + tn)).toFixed(3) + ')';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(bx0 * 0.9, by0 * 0.9);
        ctx.quadraticCurveTo(midX - 2, midY - 2, tipX, tipY);
        ctx.stroke();
        // Suckers.
        for (var su = 1; su <= 4; su++) {
          var st = su / 5;
          var ux = (1 - st) * (1 - st) * bx0 + 2 * (1 - st) * st * midX + st * st * tipX;
          var uy = (1 - st) * (1 - st) * by0 + 2 * (1 - st) * st * midY + st * st * tipY;
          ctx.fillStyle = tn % 2 ? '#e8848c' : '#b3263a';
          ctx.beginPath();
          ctx.arc(ux, uy, 4.2 - su * 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#2a0608';
          ctx.beginPath();
          ctx.arc(ux, uy, 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
        // Claw-like tip.
        ctx.fillStyle = '#f4e3c2';
        ctx.beginPath();
        ctx.moveTo(tipX - 3, tipY - 3);
        ctx.lineTo(tipX + 6, tipY);
        ctx.lineTo(tipX - 2, tipY + 6);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Ornate bow: a thick forged ring with bevels, rivets and spikes.
    var bowG = ctx.createLinearGradient(-70, -80, 70, 80);
    bowG.addColorStop(0, '#d44552');
    bowG.addColorStop(0.45, '#a01a2a');
    bowG.addColorStop(0.75, '#6e0d1a');
    bowG.addColorStop(1, '#8e1220');
    ctx.lineWidth = 30;
    ctx.strokeStyle = bowG;
    ctx.beginPath();
    ctx.arc(0, 0, 60, 0, Math.PI * 2);
    ctx.stroke();
    // Bevel highlights: light rim upper-left, dark rim lower-right.
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(255,150,140,0.5)';
    ctx.beginPath();
    ctx.arc(0, 0, 74, Math.PI * 0.95, Math.PI * 1.75);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(40,3,8,0.85)';
    ctx.beginPath();
    ctx.arc(0, 0, 74, -Math.PI * 0.15, Math.PI * 0.55);
    ctx.stroke();
    // Spikes crown the bow like a tiara.
    for (var sp = 0; sp < 8; sp++) {
      var sa = -Math.PI * 1.05 + sp * (Math.PI * 1.1 / 7);
      var sx0 = Math.cos(sa) * 74;
      var sy0 = Math.sin(sa) * 74;
      var sx1 = Math.cos(sa) * (74 + (sp % 2 ? 16 : 24));
      var sy1 = Math.sin(sa) * (74 + (sp % 2 ? 16 : 24));
      ctx.beginPath();
      ctx.moveTo(sx0 - 6, sy0 - 2);
      ctx.lineTo(sx1, sy1);
      ctx.lineTo(sx0 + 4, sy0 + 7);
      ctx.closePath();
      ctx.fillStyle = sp % 2 ? '#7a1020' : '#b3263a';
      ctx.fill();
      ctx.strokeStyle = '#2a0608';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // Rivets around the bow.
    for (var rv = 0; rv < 10; rv++) {
      var ra = rv * Math.PI / 5 + 0.3;
      ctx.fillStyle = rv % 2 ? '#e8848c' : '#4a0810';
      ctx.beginPath();
      ctx.arc(Math.cos(ra) * 60, Math.sin(ra) * 60, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shaft with metal gradient and a bright edge highlight.
    var shaftG = ctx.createLinearGradient(-18, 0, 18, 0);
    shaftG.addColorStop(0, '#5c0a14');
    shaftG.addColorStop(0.4, '#b3263a');
    shaftG.addColorStop(0.62, '#d44552');
    shaftG.addColorStop(1, '#5c0a14');
    ctx.fillStyle = shaftG;
    ctx.strokeStyle = '#2a0608';
    ctx.lineWidth = 3;
    rr(-17, 52, 34, 220, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,160,150,0.35)';
    rr(-11, 60, 6, 200, 3);
    ctx.fill();
    // Teeth: two notched blocks on the right, like a house key.
    ctx.fillStyle = shaftG;
    rr(15, 218, 52, 28, 6);
    ctx.fill();
    ctx.stroke();
    rr(15, 258, 40, 24, 6);
    ctx.fill();
    ctx.stroke();

    // Keyhole mouth: a breathing maw ringed with fangs.
    var jawOpen = 1 + Math.sin(time * 1.35) * 0.12;
    var mawGlow = 0.5 + 0.5 * Math.abs(Math.sin(time * 2.6));
    ctx.fillStyle = '#050002';
    ctx.beginPath();
    ctx.ellipse(0, 6, 30, 38 * jawOpen, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,90,77,' + (0.4 + 0.6 * mawGlow).toFixed(3) + ')';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Deep throat: fire glow rising from inside the near-black maw.
    var throatG = ctx.createRadialGradient(0, 6 + 12 * jawOpen, 2, 0, 6, 34 * jawOpen);
    throatG.addColorStop(0, 'rgba(255,170,60,' + (0.28 + 0.3 * mawGlow).toFixed(3) + ')');
    throatG.addColorStop(0.55, 'rgba(190,40,20,' + (0.16 + 0.18 * mawGlow).toFixed(3) + ')');
    throatG.addColorStop(1, 'rgba(5,0,2,0)');
    ctx.fillStyle = throatG;
    ctx.beginPath();
    ctx.ellipse(0, 6, 24, 31 * jawOpen, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4e3c2';
    for (var t = 0; t < 10; t++) {
      var ang = t / 10 * Math.PI * 2 + Math.sin(time * 0.8) * 0.06;
      var tx = Math.cos(ang) * 27;
      var ty = 6 + Math.sin(ang) * 34 * jawOpen;
      ctx.beginPath();
      ctx.moveTo(tx - 4, ty - 3);
      ctx.lineTo(tx + 4, ty - 3);
      ctx.lineTo(tx, ty + (t % 2 ? 12 : 8));
      ctx.closePath();
      ctx.fill();
    }

    // Ember eyes with angry brows; the pupils track the bird.
    var blink = Math.sin(time * 0.9) > 0.965 ? 0.12 : 1;
    var eyeGlow = isBossPhase2() ? (0.80 + 0.20 * Math.abs(Math.sin(time * 5))) : (0.55 + 0.45 * Math.abs(Math.sin(time * 2.2)));
    var lookX = clamp((bird.x - cx) / W, -0.85, 0.85) * (final ? 9 : 6);
    var lookY = clamp((bird.y - cy) / H, -0.85, 0.85) * (final ? 6 : 4);
    for (var e = 0; e < 2; e++) {
      var ex = e ? 26 : -26;
      ctx.save();
      ctx.translate(ex, -80);
      if (e) ctx.rotate(0.28); else ctx.rotate(-0.28);
      ctx.fillStyle = (isBossPhase2() ? 'rgba(255,40,25,' : 'rgba(255,80,60,') + eyeGlow.toFixed(3) + ')';
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 7 * blink, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1a0204';
      ctx.beginPath();
      ctx.ellipse(lookX * 0.4, lookY, 4.4, 4.4 * blink, 0, 0, Math.PI * 2);
      ctx.fill();
      // Brow: a dark wedge pressing down toward the centre.
      ctx.fillStyle = 'rgba(30,2,6,0.9)';
      ctx.beginPath();
      ctx.moveTo(-14, -12);
      ctx.lineTo(14, -7);
      ctx.lineTo(-14, -3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Cracks spread with every hit the boss has taken.
    var dmg = bossMaxHP ? bossPhase / bossMaxHP : 0;
    var crackHurt = bossMaxHP && bossHP / bossMaxHP < 0.5;
    var crackN = Math.round(dmg * 10);
    for (var c = 0; c < crackN; c++) {
      var ca = c * 2.399 + 0.7;
      var r0 = 40 + (c % 3) * 22;
      var cPasses = crackHurt ? 2 : 1;
      for (var cp = 0; cp < cPasses; cp++) {
        var cGlow = crackHurt && cp === 0;
        ctx.beginPath();
        ctx.strokeStyle = cGlow
          ? 'rgba(255,110,50,' + (0.16 + 0.14 * Math.abs(Math.sin(time * 5 + c))).toFixed(3) + ')'
          : (c % 2 ? 'rgba(255,120,90,0.9)' : 'rgba(40,3,8,0.9)');
        ctx.lineWidth = cGlow ? 8 : 2.5;
        for (var cs = 0; cs < 3; cs++) {
          var cr = r0 + cs * 26;
          var ca2 = ca + (cs % 2 ? 0.22 : -0.18);
          var px = Math.cos(ca2) * cr;
          var py = Math.sin(ca2) * cr;
          if (cs === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }

    if (time < bossFlashUntil) {
      ctx.globalAlpha = fade * 0.7;
      ctx.strokeStyle = '#fff3d2';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, 0, 80, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // The golden key: dropped by the boss, carried by the bird.
  function drawGoldenKey() {
    if (!bossKey) return;
    var x = bossKey.x;
    var y = bossKey.y;
    var held = bossKey.state === 'held';
    var rot = held ? Math.sin(time * 3) * 0.25 : Math.sin(time * 2.2) * 0.5;
    // Rotating sun-rays behind the key so it reads instantly in chaos.
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * (held ? 2.2 : 1.1));
    ctx.fillStyle = 'rgba(255,224,120,' + (held ? 0.28 : 0.16) + ')';
    for (var gr = 0; gr < 6; gr++) {
      var ga = gr * Math.PI / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ga) * 10, Math.sin(ga) * 10);
      ctx.lineTo(Math.cos(ga - 0.16) * 38, Math.sin(ga - 0.16) * 38);
      ctx.lineTo(Math.cos(ga + 0.16) * 38, Math.sin(ga + 0.16) * 38);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    var aura = ctx.createRadialGradient(x, y, 2, x, y, 34);
    aura.addColorStop(0, held ? 'rgba(255,220,110,0.5)' : 'rgba(255,220,110,0.34)');
    aura.addColorStop(1, 'rgba(255,200,80,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#6b4a08';
    ctx.lineWidth = 2;
    ctx.fillStyle = '#e8b53f';
    ctx.beginPath();
    ctx.arc(0, -13, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7a4a10';
    ctx.beginPath();
    ctx.arc(0, -13, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b53f';
    rr(-3.6, -6, 7.2, 24, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,244,190,0.7)';
    rr(-1.8, -3, 2.4, 19, 1.2);
    ctx.fill();
    ctx.fillStyle = '#e8b53f';
    rr(3, 12, 9, 4.5, 1.5);
    ctx.fill();
    ctx.stroke();
    rr(3, 18.5, 6.5, 4.5, 1.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawBossKeyholes() {
    if (!bossKeyholes.length) return;
    for (var i = 0; i < bossKeyholes.length; i++) {
      var h = bossKeyholes[i];
      var pulse = 1 + Math.sin(time * 3 + h.phase) * 0.06;
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.scale(pulse, pulse);
      var aura = ctx.createRadialGradient(0, 0, 4, 0, 0, h.r + 20);
      aura.addColorStop(0, 'rgba(255,214,110,0.4)');
      aura.addColorStop(1, 'rgba(255,200,80,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, h.r + 20, 0, Math.PI * 2);
      ctx.fill();
      // Pulsing beacon ring inviting the player to dive in.
      ctx.strokeStyle = 'rgba(255,236,150,' + (0.35 + 0.4 * (0.5 + 0.5 * Math.sin(time * 4 + h.phase))).toFixed(3) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, h.r + 8 + Math.sin(time * 4 + h.phase) * 2.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#6b4a08';
      ctx.lineWidth = 3;
      ctx.fillStyle = '#c99a2e';
      ctx.beginPath();
      ctx.arc(0, 0, h.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,240,170,0.5)';
      ctx.beginPath();
      ctx.arc(0, 0, h.r - 5, Math.PI * 1.05, Math.PI * 1.85);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      // The keyhole cut, dark inside with a red ember below.
      ctx.fillStyle = '#140a04';
      ctx.beginPath();
      ctx.arc(0, -h.r * 0.22, h.r * 0.34, 0, Math.PI * 2);
      ctx.moveTo(-h.r * 0.2, -h.r * 0.02);
      ctx.lineTo(h.r * 0.2, -h.r * 0.02);
      ctx.lineTo(h.r * 0.3, h.r * 0.55);
      ctx.lineTo(-h.r * 0.3, h.r * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#8a6414';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,90,60,' + (0.4 + 0.4 * Math.sin(time * 4 + h.phase)).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(0, h.r * 0.4, h.r * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawBossStrikeFx() {
    if (!(bossStrike && bossStrike.hit)) return;
    var k = clamp((time - bossStrike.t0 - 0.55) / 0.4, 0, 1);
    var m = redThingMouth();
    ctx.save();
    ctx.globalAlpha = 1 - k;
    ctx.strokeStyle = '#ffd75e';
    ctx.lineWidth = 8 - k * 6;
    ctx.beginPath();
    ctx.arc(m.x, m.y, 10 + k * 90, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,107,107,0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(m.x, m.y, 6 + k * 55, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawBossShatterFx() {
    if (bossDeathT <= 0) return;
    var k = bossDeathT;
    var m = redThingMouth();
    if (k >= 0.5 && bossShatterStages < 1) {
      bossShatterStages = 1;
      spawnBurst(m.x - 26, m.y + 14, '#ff9f43', '');
      spawnCrumbs(10, ['#ffd75e', '#ff6b6b', '#ff9f43'], { x: m.x, y: m.y, shape: 'star', vx0: -200, vx1: 200, vy0: -220, vy1: 80, life: 1.1 });
    }
    if (k >= 1.2 && bossShatterStages < 2) {
      bossShatterStages = 2;
      spawnBurst(m.x + 24, m.y - 10, '#ff6b6b', '');
      spawnCrumbs(12, ['#ffd75e', '#ff6b6b', '#a51b28'], { x: m.x, y: m.y - 12, shape: 'shard', vx0: -240, vx1: 240, vy0: -240, vy1: 100, life: 1.2 });
    }
    if (k < 2.4) drawGlow('fire', m.x, m.y, 70 + k * 180, 0.55 * (1 - k / 2.4));
    ctx.save();
    if (k >= 2.4 && k < 2.85) {
      var fk = (k - 2.4) / 0.45;
      ctx.globalAlpha = 1 - fk;
      ctx.strokeStyle = '#fff3d2';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 20 + fk * 320, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (var i = 0; i < bossShards.length; i++) {
      var sd = bossShards[i];
      var t2 = Math.max(0, k - sd.delay);
      var dist2 = sd.sp * t2;
      var sx = m.x + Math.cos(sd.a) * dist2;
      var sy = m.y + Math.sin(sd.a) * dist2 + 130 * t2 * t2;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, (BOSS_SHATTER_DUR - k) / 0.8) * (1 - t2 / 2.6));
      ctx.translate(sx, sy);
      ctx.rotate(sd.rot + sd.spin * t2);
      ctx.fillStyle = i % 3 ? '#a51b28' : '#6e0d1a';
      ctx.strokeStyle = '#2a0608';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-sd.size, -sd.size * 0.6);
      ctx.lineTo(sd.size, -sd.size * 0.2);
      ctx.lineTo(0, sd.size);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Thin red aim line from each eye to the target, charging eye orbs and a
  // spinning reticle at the impact point.
  function drawBossBeamSight(aim, k, pulse) {
    var eyes = redThingEyes();
    ctx.save();
    ctx.lineCap = 'round';
    for (var bi = 0; bi < eyes.length; bi++) {
      var ey = eyes[bi];
      var end = bossRayEnd(ey.x, ey.y, aim.x, aim.y);
      ctx.globalAlpha = 0.35 + 0.45 * pulse;
      ctx.strokeStyle = '#ff5a4d';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 8]);
      ctx.lineDashOffset = -time * 70;
      ctx.beginPath();
      ctx.moveTo(ey.x, ey.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
    }
    for (var ei = 0; ei < eyes.length; ei++) {
      var ep = eyes[ei];
      var cr = 7 + 15 * k + 2 * pulse;
      var cg = ctx.createRadialGradient(ep.x, ep.y, 1, ep.x, ep.y, cr * 1.7);
      cg.addColorStop(0, '#fff7d8');
      cg.addColorStop(0.35, '#ffbf4a');
      cg.addColorStop(0.72, 'rgba(255,70,40,0.6)');
      cg.addColorStop(1, 'rgba(255,40,20,0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(ep.x, ep.y, cr * 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.55 + 0.4 * pulse;
    ctx.strokeStyle = '#ffd36b';
    ctx.lineWidth = 2;
    var rr = 13 + 10 * k;
    ctx.beginPath();
    ctx.arc(aim.x, aim.y, rr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (var ra = 0; ra < 4; ra++) {
      var rAng = time * 1.7 + ra * Math.PI / 2;
      ctx.moveTo(aim.x + Math.cos(rAng) * (rr - 6), aim.y + Math.sin(rAng) * (rr - 6));
      ctx.lineTo(aim.x + Math.cos(rAng) * (rr + 7), aim.y + Math.sin(rAng) * (rr + 7));
    }
    ctx.stroke();
    ctx.restore();
  }

  // Dashed preview of one rain curtain plus a green beacon at the gap.
  function drawBossRainPreview(drops, safeY, alpha) {
    ctx.save();
    ctx.lineCap = 'round';
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i];
      var tf = (FLOOR - d.y) / d.vy;
      var ex = d.x + d.vx * tf;
      ctx.globalAlpha = alpha * 0.5;
      ctx.strokeStyle = '#ff5a4d';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(ex, FLOOR);
      ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#ffd27a';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([8, 10]);
      ctx.lineDashOffset = -time * 80;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(ex, FLOOR);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
      var ix = d.x + d.vx * ((FLOOR - 4 - d.y) / d.vy);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ff9a5a';
      ctx.beginPath();
      ctx.arc(ix, FLOOR - 4, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    var pulse = 0.5 + 0.5 * Math.abs(Math.sin(time * 12));
    var sg = ctx.createRadialGradient(bird.x, safeY, 1, bird.x, safeY, 34);
    sg.addColorStop(0, 'rgba(214,255,190,' + (0.55 + 0.3 * alpha).toFixed(3) + ')');
    sg.addColorStop(0.45, 'rgba(110,255,150,' + (0.28 * alpha).toFixed(3) + ')');
    sg.addColorStop(1, 'rgba(60,255,120,0)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(bird.x, safeY, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(200,255,180,0.95)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 6]);
    ctx.lineDashOffset = time * 40;
    ctx.beginPath();
    ctx.moveTo(bird.x - 30, safeY);
    ctx.lineTo(bird.x - 14, safeY);
    ctx.moveTo(bird.x + 14, safeY);
    ctx.lineTo(bird.x + 30, safeY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
    ctx.fillStyle = 'rgba(225,255,205,' + (0.55 + 0.35 * pulse).toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(bird.x, safeY, 4 + 2 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Red danger band drawn in the lane an arm is about to lash through.
  function drawBossTentacleWarning(y, k, strength) {
    ctx.save();
    var st = strength == null ? 1 : strength;
    var pulse = 0.55 + 0.45 * Math.abs(Math.sin(time * 20));
    var band = ctx.createLinearGradient(0, y - 18, 0, y + 18);
    band.addColorStop(0, 'rgba(255,70,60,0)');
    band.addColorStop(0.35, 'rgba(255,90,70,' + ((0.14 + 0.26 * k) * st * pulse).toFixed(3) + ')');
    band.addColorStop(0.5, 'rgba(255,150,100,' + ((0.2 + 0.3 * k) * st * pulse).toFixed(3) + ')');
    band.addColorStop(0.65, 'rgba(255,90,70,' + ((0.14 + 0.26 * k) * st * pulse).toFixed(3) + ')');
    band.addColorStop(1, 'rgba(255,70,60,0)');
    ctx.fillStyle = band;
    ctx.fillRect(0, y - 18, W, 36);
    ctx.globalAlpha = st * (0.4 + 0.5 * k);
    ctx.strokeStyle = '#ff6b6b';
    ctx.lineWidth = 2 + k * 1.5;
    ctx.setLineDash([14, 10]);
    ctx.lineDashOffset = -time * 120;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
    for (var c = 0; c < 6; c++) {
      var cx = W - 8 - ((time * 170 + c * 64) % (W + 20));
      ctx.globalAlpha = st * (0.25 + 0.6 * k * pulse);
      ctx.strokeStyle = '#ffcf9a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + 11, y - 11);
      ctx.lineTo(cx, y);
      ctx.lineTo(cx + 11, y + 11);
      ctx.stroke();
    }
    ctx.restore();
  }

  // A live sweeping arm: winding flesh with suckers and bone pincers. The
  // solid body stays within the [f.x - 106, f.x + 4] / +-18 hitbox.
  function drawBossTentacleBody(f) {
    var tx = f.x;
    var sd = f.seed || 0;
    function wy(ph, amp) {
      return f.y + Math.sin(time * 9 + sd + ph) * amp;
    }
    // Fading speed ghosts behind the arm; visual only, not solid.
    for (var gh = 3; gh >= 1; gh--) {
      ctx.globalAlpha = 0.16 - gh * 0.035;
      ctx.strokeStyle = '#d44552';
      ctx.lineCap = 'round';
      ctx.lineWidth = 18 - gh * 3;
      ctx.beginPath();
      ctx.moveTo(tx + gh * 20, wy(0, 2));
      ctx.quadraticCurveTo(tx + gh * 20 - 52, wy(1.2, 6), tx + gh * 20 - 96, wy(2.4, 4));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.lineCap = 'round';
    // Soft red aura.
    ctx.strokeStyle = 'rgba(255,60,70,0.22)';
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(tx, wy(0, 2));
    ctx.quadraticCurveTo(tx - 52, wy(1.2, 6), tx - 100, wy(2.4, 4));
    ctx.stroke();
    // Dark outline.
    ctx.strokeStyle = '#1e0307';
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(tx, wy(0, 2));
    ctx.quadraticCurveTo(tx - 52, wy(1.2, 6), tx - 100, wy(2.4, 4));
    ctx.stroke();
    // Fleshy body, thick at the right and hot toward the claw.
    var bg = ctx.createLinearGradient(tx, f.y, tx - 108, f.y);
    bg.addColorStop(0, '#5c0a14');
    bg.addColorStop(0.45, '#9e1424');
    bg.addColorStop(0.8, '#d43a4c');
    bg.addColorStop(1, '#f06a78');
    ctx.strokeStyle = bg;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(tx, wy(0, 2));
    ctx.quadraticCurveTo(tx - 52, wy(1.2, 6), tx - 100, wy(2.4, 4));
    ctx.stroke();
    // Wet inner highlight.
    ctx.strokeStyle = 'rgba(255,160,170,0.5)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(tx - 6, wy(0, 2) - 5);
    ctx.quadraticCurveTo(tx - 54, wy(1.2, 6) - 6, tx - 98, wy(2.4, 4) - 3);
    ctx.stroke();
    // Glowing lava vein.
    ctx.strokeStyle = 'rgba(255,110,90,' + (0.55 + 0.3 * Math.sin(time * 16 + sd)).toFixed(3) + ')';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 10]);
    ctx.lineDashOffset = -time * 90;
    ctx.beginPath();
    ctx.moveTo(tx - 4, wy(0, 2));
    ctx.quadraticCurveTo(tx - 52, wy(1.2, 6), tx - 98, wy(2.4, 4));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
    // Suckers along the underside.
    var sx = [12, 32, 54, 74, 92];
    var sph = [0.9, 1.6, 2.2, 2.8, 3.3];
    var ssc = [1.0, 0.95, 0.86, 0.74, 0.62];
    for (var su = 0; su < sx.length; su++) {
      var ux = tx - sx[su];
      var uy = f.y + Math.sin(time * 9 + sd + sph[su]) * 6 + 2;
      var ur = 5.2 * ssc[su];
      ctx.fillStyle = 'rgba(255,190,180,' + (0.18 + 0.12 * Math.sin(time * 10 + su)).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(ux, uy, ur + 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd9cf';
      ctx.beginPath();
      ctx.arc(ux, uy, ur, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5c0a14';
      ctx.beginPath();
      ctx.arc(ux, uy, ur * 0.48, 0, Math.PI * 2);
      ctx.fill();
    }
    // Two bone pincers opening and snapping near the tip.
    var open = 2 + 3.5 * (0.5 + 0.5 * Math.sin(time * 18 + sd));
    var jawX = tx - 94;
    ctx.lineJoin = 'round';
    for (var jw = 0; jw < 2; jw++) {
      var sign = jw ? 1 : -1;
      var tipX = tx - 106;
      var baseY = wy(2.4, 4) + sign * 1.5;
      var tipY = wy(2.4, 4) + sign * (6.5 + open);
      ctx.fillStyle = jw ? '#d9bd93' : '#f6e6c6';
      ctx.strokeStyle = '#5c0a14';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(jawX, baseY);
      ctx.quadraticCurveTo(tx - 97, baseY + sign * (8 + open * 0.4), tipX, tipY);
      ctx.quadraticCurveTo(tx - 99, baseY + sign * 3, jawX, baseY + sign * 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,245,220,' + (0.5 + 0.3 * Math.sin(time * 14 + sd)).toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(tx - 102, wy(2.4, 4), 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Everything the Red Key throws at the bird: telegraphs and live attacks.
  function drawBossAttacks() {
    var m = redThingPos();

    // --- Suction pull: void well, spiral arcs and wind streaks. ---
    if (time < bossPullUntil) {
      ctx.save();
      var pdx = m.x - 22, pdy = m.y - 8;
      var well = ctx.createRadialGradient(pdx, pdy, 2, pdx, pdy, 96);
      well.addColorStop(0, 'rgba(20,0,4,0.85)');
      well.addColorStop(0.45, 'rgba(120,12,24,0.45)');
      well.addColorStop(1, 'rgba(255,90,70,0)');
      ctx.fillStyle = well;
      ctx.beginPath();
      ctx.arc(pdx, pdy, 96, 0, Math.PI * 2);
      ctx.fill();
      for (var sw = 0; sw < 7; sw++) {
        var r0 = 16 + ((time * 150 + sw * 27) % 180);
        var a0 = -time * 2.6 + sw * Math.PI * 2 / 7;
        ctx.globalAlpha = Math.max(0, 0.9 * (1 - r0 / 200));
        ctx.strokeStyle = sw % 2 ? '#ff8a6b' : '#c42033';
        ctx.lineWidth = sw % 2 ? 5 : 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(pdx, pdy, r0, a0, a0 + 0.8);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,220,170,0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pdx, pdy, r0, a0 + 0.15, a0 + 0.55);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      for (var st = 0; st < 10; st++) {
        var ph = (time * (1.4 + (st % 3) * 0.35) + st * 0.173) % 1;
        var sxp = m.x - 36 - (1 - ph) * (W * 0.78);
        var syp = m.y - 18 + Math.sin(st * 2.1 + ph * 5.2) * (34 + (st % 4) * 16);
        var sdx = pdx - sxp, sdy = pdy - syp;
        var sdl = Math.sqrt(sdx * sdx + sdy * sdy) || 1;
        var seg = 18 + (1 - ph) * 36;
        ctx.strokeStyle = st % 3 === 0
          ? 'rgba(255,230,190,' + (0.5 * ph).toFixed(3) + ')'
          : 'rgba(255,150,120,' + (0.42 * ph).toFixed(3) + ')';
        ctx.lineWidth = 1 + (st % 3) * 1.2;
        ctx.beginPath();
        ctx.moveTo(sxp, syp);
        ctx.quadraticCurveTo(
          sxp + sdx / sdl * seg * 0.6,
          syp + sdy / sdl * seg * 0.6 + Math.sin(time * 8 + st) * 8,
          sxp + sdx / sdl * seg,
          syp + sdy / sdl * seg
        );
        ctx.stroke();
      }
      ctx.restore();
    }

    // --- Storm sky wash while fire rain is telegraphed or falling. ---
    if (bossSkill && bossSkill.kind === 'rain' && (bossSkill.phase === 'tell' || bossSkill.phase === 'fire')) {
      ctx.save();
      var sky = ctx.createLinearGradient(0, 0, W * 0.4, 230);
      sky.addColorStop(0, 'rgba(255,60,40,0.24)');
      sky.addColorStop(0.55, 'rgba(120,10,24,0.14)');
      sky.addColorStop(1, 'rgba(40,0,10,0)');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, 230);
      ctx.lineCap = 'round';
      for (var ss = 0; ss < 10; ss++) {
        var sph2 = (time * (0.35 + (ss % 3) * 0.12) + ss * 0.37) % 1;
        var ssx = W + 30 - sph2 * (W + 180);
        var ssy = 20 + (ss * 53) % 190 - sph2 * 70;
        ctx.strokeStyle = 'rgba(255,120,70,' + (0.08 + 0.16 * Math.sin(sph2 * Math.PI)).toFixed(3) + ')';
        ctx.lineWidth = 1 + (ss % 3);
        ctx.beginPath();
        ctx.moveTo(ssx, ssy);
        ctx.lineTo(ssx - 22, ssy + 15);
        ctx.stroke();
      }
      ctx.restore();
    }

    // --- Telegraphs while the boss winds up a skill. ---
    if (bossSkill && bossSkill.phase === 'tell') {
      var k = clamp((time - bossSkill.t0) / bossSkill.tell, 0, 1);
      var pulse = 0.45 + 0.55 * Math.abs(Math.sin(time * 18));
      ctx.save();
      if (bossSkill.kind === 'rain') {
        drawBossRainPreview(bossSkill.waveDrops[0], bossSkill.safeYs[0], 0.4 + 0.45 * pulse);
      } else if (bossSkill.kind === 'tentacle') {
        var firstArm = bossSkill.arms && bossSkill.arms[0];
        if (firstArm) drawBossTentacleWarning(firstArm.y, k, 1);
      } else if (bossSkill.kind === 'beam') {
        drawBossBeamSight(bossSkill.aim || bird, k, pulse);
      } else if (bossSkill.kind === 'wave') {
        drawGlow('fire', m.x - 14, m.y - 8, 58 + k * 34, 0.85);
        ctx.strokeStyle = 'rgba(255,170,120,' + (0.5 + 0.4 * pulse).toFixed(3) + ')';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 30 + k * 40, 0, Math.PI * 2);
        ctx.stroke();
        var gx = bird.x;
        var gy = bossSkill.aimY;
        drawGlow('green', gx, gy, 30, 0.9);
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = time * 30;
        ctx.strokeStyle = 'rgba(190,255,170,0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(gx - 28, gy);
        ctx.lineTo(gx - 12, gy);
        ctx.moveTo(gx + 12, gy);
        ctx.lineTo(gx + 28, gy);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineDashOffset = 0;
        ctx.fillStyle = 'rgba(225,255,205,0.95)';
        ctx.beginPath();
        ctx.arc(gx, gy, 5 + 2 * pulse, 0, Math.PI * 2);
        ctx.fill();
      } else if (bossSkill.kind === 'pull') {
        ctx.globalAlpha = 0.55 + 0.35 * pulse;
        for (var pi = 0; pi < 7; pi++) {
          var pa2 = time * 5 + pi * Math.PI * 2 / 7;
          var pr0 = 64 - k * 30 - (pi % 3) * 8;
          ctx.strokeStyle = pi % 2 ? '#ffb28a' : '#ff5a52';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(m.x - 22, m.y - 12, pr0, pa2 - 0.45, pa2);
          ctx.stroke();
          ctx.fillStyle = '#ffd9a8';
          ctx.beginPath();
          ctx.arc(m.x - 22 + Math.cos(pa2) * pr0, m.y - 12 + Math.sin(pa2) * pr0, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        drawGlow('fire', m.x - 22, m.y - 12, 44, 0.4 + 0.4 * k);
      } else {
        // Ember barrage: the mouth charges a churning fire funnel.
        var charge = 20 + k * 38;
        drawGlow('fire', m.x - 12, m.y - 4, charge, 0.55 + 0.45 * pulse);
        ctx.strokeStyle = 'rgba(255,220,150,' + (0.4 + 0.4 * pulse).toFixed(3) + ')';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(m.x - 12, m.y - 4, 18 + (1 - k) * 44, 0, Math.PI * 2);
        ctx.stroke();
        // Faint aim guide toward the volley's center angle (P5.3).
        var aimA = Math.atan2(clamp(bird.y, 120, FLOOR - 120) - m.y, bird.x - m.x);
        ctx.strokeStyle = 'rgba(255,200,120,0.22)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(m.x - 14, m.y - 2);
        ctx.lineTo(m.x - 14 + Math.cos(aimA) * 150, m.y - 2 + Math.sin(aimA) * 150);
        ctx.stroke();
        for (var wi2 = 0; wi2 < 8; wi2++) {
          var wph = (time * 3.4 + wi2 / 8) % 1;
          var wr = 14 + (1 - wph) * (40 + k * 26);
          var wa = wi2 * Math.PI * 2 / 8 + time * 7;
          ctx.globalAlpha = 0.8 * wph;
          ctx.fillStyle = wi2 % 2 ? '#ffd36b' : '#ff7a48';
          ctx.beginPath();
          ctx.arc(m.x - 12 + Math.cos(wa) * wr, m.y - 4 + Math.sin(wa) * wr, 2 + wph * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // --- Active-skill signals while the attack is firing. ---
    if (bossSkill && bossSkill.phase === 'fire') {
      if (bossSkill.kind === 'rain') {
        var spec = bossSkill.spec;
        var ft = time - (bossSkill.tFire || (bossSkill.t0 + bossSkill.tell));
        for (var prw = 0; prw < bossSkill.waves; prw++) {
          var crossT = spec.lead + prw * bossSkill.waveGap;
          if (ft >= crossT - spec.preview && ft <= crossT + 0.2) {
            var pk = clamp((ft - (crossT - spec.preview)) / spec.preview, 0, 1);
            var fp = 0.45 + 0.4 * Math.abs(Math.sin(time * 16));
            drawBossRainPreview(bossSkill.waveDrops[prw], bossSkill.safeYs[prw], (0.25 + 0.5 * pk) * (0.6 + 0.4 * fp));
          }
        }
      } else if (bossSkill.kind === 'beam') {
        var remain = bossSkill.nextShotAt - time;
        if (bossSkill.shotsLeft > 0 && bossSkill.subLocked && remain <= 0.38) {
          var bk = clamp(1 - remain / 0.38, 0, 1);
          var bp = 0.45 + 0.55 * Math.abs(Math.sin(time * 20));
          drawBossBeamSight(bossSkill.aim || bird, bk, bp);
        }
      } else if (bossSkill.kind === 'ember') {
        var sinceShot = time - (bossSkill.lastShotAt || -9);
        var mglow = 0.35 + 0.25 * Math.abs(Math.sin(time * 26));
        var mg = ctx.createRadialGradient(m.x - 12, m.y - 4, 2, m.x - 12, m.y - 4, 30);
        mg.addColorStop(0, 'rgba(255,240,190,' + mglow.toFixed(3) + ')');
        mg.addColorStop(0.45, 'rgba(255,150,70,' + (mglow * 0.7).toFixed(3) + ')');
        mg.addColorStop(1, 'rgba(255,60,20,0)');
        ctx.save();
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(m.x - 12, m.y - 4, 30, 0, Math.PI * 2);
        ctx.fill();
        if (sinceShot < 0.12) {
          var fk = 1 - sinceShot / 0.12;
          drawGlow('fire', m.x - 12, m.y - 4, 42 + 20 * fk, 0.9 * fk);
        }
        ctx.restore();
      }
    }

    // --- Live projectiles. ---
    for (var i = 0; i < bossFx.length; i++) {
      var f = bossFx[i];
      ctx.save();
      if (f.kind === 'impact') {
        var ik = clamp(f.t / (f.maxT || 0.24), 0, 1);
        var ir = (f.big ? 20 : 12) + ik * (f.big ? 44 : 26);
        ctx.globalAlpha = Math.max(0, 1 - ik);
        drawGlow('fire', f.x, f.y - 4, ir, 1);
        ctx.strokeStyle = 'rgba(255,200,120,' + (0.8 * (1 - ik)).toFixed(3) + ')';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        for (var ir2 = 0; ir2 < 5; ir2++) {
          var ia = -Math.PI * (0.15 + ir2 * 0.175) + Math.sin((f.seed || 0) + ir2 * 1.7) * 0.18;
          var il = (f.big ? 20 : 12) * (0.4 + ik * 0.9);
          var ib = 6 + ik * 12;
          ctx.beginPath();
          ctx.moveTo(f.x + Math.cos(ia) * ib, f.y - 2 + Math.sin(ia) * ib);
          ctx.lineTo(f.x + Math.cos(ia) * (ib + il), f.y - 2 + Math.sin(ia) * (ib + il));
          ctx.stroke();
        }
      } else if (f.kind === 'ember') {
        var esp = Math.sqrt(f.vx * f.vx + f.vy * f.vy) || 1;
        var ux = f.vx / esp, uy = f.vy / esp;
        var er = f.r || 8;
        var etail = 32 + er * 2;
        var eg = ctx.createLinearGradient(f.x - ux * etail, f.y - uy * etail, f.x, f.y);
        eg.addColorStop(0, 'rgba(255,40,20,0)');
        eg.addColorStop(0.55, 'rgba(255,110,40,0.55)');
        eg.addColorStop(1, 'rgba(255,225,150,0.95)');
        ctx.strokeStyle = eg;
        ctx.lineWidth = er * 2.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(f.x - ux * etail, f.y - uy * etail);
        ctx.lineTo(f.x, f.y);
        ctx.stroke();
        // Hot dark smoke sheath behind the flame tail (P4.4).
        ctx.strokeStyle = 'rgba(38,20,26,0.34)';
        ctx.lineWidth = er * 2.6;
        ctx.beginPath();
        ctx.moveTo(f.x - ux * (etail * 1.25), f.y - uy * (etail * 1.25));
        ctx.lineTo(f.x - ux * etail * 0.4, f.y - uy * etail * 0.4);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,240,190,0.85)';
        ctx.lineWidth = er * 0.8;
        ctx.beginPath();
        ctx.moveTo(f.x - ux * etail * 0.55, f.y - uy * etail * 0.55);
        ctx.lineTo(f.x, f.y);
        ctx.stroke();
        drawGlow('ember', f.x, f.y, er * 2.6, 1);
        for (var ek = 0; ek < 3; ek++) {
          var eph = ((time * 3.1 + (f.seed || 0) + ek * 0.5) % 1);
          var ex = f.x - ux * (etail * (0.35 + eph * 0.75)) + Math.sin((f.seed || 0) + ek * 3 + time * 19) * 5;
          var ey = f.y - uy * (etail * (0.35 + eph * 0.75)) + Math.cos((f.seed || 0) + ek * 2 + time * 17) * 5;
          ctx.fillStyle = 'rgba(255,' + (150 + ek * 30) + ',80,' + (0.65 * (1 - eph)).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(ex, ey, 2.6 * (1 - eph * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#fffbe8';
        ctx.beginPath();
        ctx.arc(f.x, f.y, er * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.kind === 'rain') {
        if (f.delay && f.t < f.delay) {
          ctx.restore();
          continue;
        }
        var rvx = f.vx || 0, rvy = f.vy || 210;
        var rsp = Math.sqrt(rvx * rvx + rvy * rvy) || 1;
        var rux = rvx / rsp, ruy = rvy / rsp;
        var rr0 = f.r || 9;
        var rtail = 46 + rr0 * 1.8;
        ctx.lineCap = 'round';
        var rwake = ctx.createLinearGradient(f.x - rux * rtail, f.y - ruy * rtail, f.x, f.y);
        rwake.addColorStop(0, 'rgba(255,50,20,0)');
        rwake.addColorStop(0.55, 'rgba(255,100,45,0.45)');
        rwake.addColorStop(1, 'rgba(255,220,130,0.95)');
        ctx.strokeStyle = rwake;
        ctx.lineWidth = rr0 * 2.2;
        ctx.beginPath();
        ctx.moveTo(f.x - rux * rtail, f.y - ruy * rtail);
        ctx.lineTo(f.x, f.y);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,245,200,0.9)';
        ctx.lineWidth = Math.max(2, rr0 * 0.7);
        ctx.beginPath();
        ctx.moveTo(f.x - rux * rtail * 0.6, f.y - ruy * rtail * 0.6);
        ctx.lineTo(f.x, f.y);
        ctx.stroke();
        drawGlow('fire', f.x, f.y, rr0 * 2.7, 1);
        var rAng = Math.atan2(rvy, rvx);
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(rAng);
        ctx.fillStyle = '#ffd36b';
        ctx.beginPath();
        ctx.moveTo(rr0 * 1.0, 0);
        ctx.quadraticCurveTo(0, rr0 * 0.85, -rr0 * 1.4, 0);
        ctx.quadraticCurveTo(0, -rr0 * 0.85, rr0 * 1.0, 0);
        ctx.fill();
        ctx.fillStyle = '#fffbe8';
        ctx.beginPath();
        ctx.arc(rr0 * 0.25, 0, rr0 * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        // Nose shockwave arc ahead of the drop (P4.4).
        ctx.strokeStyle = 'rgba(255,240,200,0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(f.x + rux * (rr0 + 5), f.y + ruy * (rr0 + 5), rr0 * 0.9, rAng - 1.1, rAng + 1.1);
        ctx.stroke();
        // Faint sliding shadow line on the floor when close to impact.
        if (f.y > FLOOR - 130) {
          var shA = (1 - (FLOOR - f.y) / 130) * 0.3;
          ctx.fillStyle = 'rgba(10,4,10,' + shA.toFixed(3) + ')';
          ctx.fillRect(f.x - rr0 * 1.6, FLOOR + 1, rr0 * 3.2, 3);
        }
        for (var rs = 0; rs < 2; rs++) {
          var rph = ((time * 4.6 + (f.seed || 0) + rs * 0.5) % 1);
          var spx = f.x - rux * rtail * (0.35 + rph * 0.75) + Math.sin((f.seed || 0) + rs * 3 + time * 21) * 4;
          var spy = f.y - ruy * rtail * (0.35 + rph * 0.75) + Math.cos((f.seed || 0) + rs * 2 + time * 17) * 4;
          ctx.fillStyle = 'rgba(255,' + (150 + rs * 40) + ',90,' + (0.6 * (1 - rph)).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(spx, spy, 2 - rph, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (f.kind === 'tentacle') {
        if (f.delay && f.t < f.delay) {
          var trem = f.delay - f.t;
          if (trem <= (f.tell || 0.6)) {
            drawBossTentacleWarning(f.y, clamp(1 - trem / (f.tell || 0.6), 0, 1), 1);
          }
        } else {
          drawBossTentacleBody(f);
        }
      } else if (f.kind === 'plasmabeam') {
        var pdelay = f.delay || 0;
        if (f.t < pdelay) {
          var pk = clamp(f.t / pdelay, 0, 1);
          var pp = 0.5 + 0.5 * Math.abs(Math.sin(time * 22));
          ctx.globalAlpha = 0.45 + 0.4 * pp;
          ctx.strokeStyle = '#e070ff';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([7, 7]);
          ctx.lineDashOffset = -time * 90;
          ctx.beginPath();
          ctx.moveTo(f.x1, f.y1);
          ctx.lineTo(f.x2, f.y2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.lineDashOffset = 0;
          ctx.strokeStyle = 'rgba(255,120,230,' + (0.25 + 0.3 * pk).toFixed(3) + ')';
          ctx.lineWidth = 10 + 10 * pk;
          ctx.beginPath();
          ctx.moveTo(f.x1, f.y1);
          ctx.lineTo(f.x2, f.y2);
          ctx.stroke();
          drawGlow('fire', f.x1, f.y1, 26 + 18 * pk, 0.7 + 0.3 * pp);
        } else {
          var pbe = f.t - pdelay;
          var pdur = f.dur || 0.4;
          if (pbe <= pdur) {
            var pfade = pbe > pdur - 0.1 ? Math.max(0, (pdur - pbe) / 0.1) : 1;
            ctx.globalAlpha = pfade;
            ctx.globalCompositeOperation = 'lighter';
            ctx.lineCap = 'round';
            ctx.strokeStyle = 'rgba(160,40,255,0.28)';
            ctx.lineWidth = 36;
            ctx.beginPath();
            ctx.moveTo(f.x1, f.y1);
            ctx.lineTo(f.x2, f.y2);
            ctx.stroke();
            ctx.strokeStyle = 'rgba(255,80,220,0.65)';
            ctx.lineWidth = 18;
            ctx.beginPath();
            ctx.moveTo(f.x1, f.y1);
            ctx.lineTo(f.x2, f.y2);
            ctx.stroke();
            ctx.strokeStyle = 'rgba(255,190,255,0.9)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(f.x1, f.y1);
            ctx.lineTo(f.x2, f.y2);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(f.x1, f.y1);
            ctx.lineTo(f.x2, f.y2);
            ctx.stroke();
            drawGlow('fire', f.x1, f.y1, 34 + 12 * Math.abs(Math.sin(time * 27)), 1);
          }
        }
      } else if (f.kind === 'beam') {
        var bd = f.dur || 0.45;
        var bfade = f.t > bd - 0.12 ? Math.max(0, (bd - f.t) / 0.12) : 1;
        var bgrow = Math.min(1, f.t / 0.06);
        var bx2 = f.x1 + (f.x2 - f.x1) * bgrow;
        var by2 = f.y1 + (f.y2 - f.y1) * bgrow;
        ctx.globalAlpha = Math.max(0, bfade);
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(255,50,50,0.28)';
        ctx.lineWidth = 34;
        ctx.beginPath();
        ctx.moveTo(f.x1, f.y1);
        ctx.lineTo(bx2, by2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,90,60,0.6)';
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.moveTo(f.x1, f.y1);
        ctx.lineTo(bx2, by2);
        ctx.stroke();
        var bdx3 = bx2 - f.x1, bdy3 = by2 - f.y1;
        var bl3 = Math.sqrt(bdx3 * bdx3 + bdy3 * bdy3) || 1;
        var bnx = -bdy3 / bl3, bny = bdx3 / bl3;
        for (var jz = 0; jz < 2; jz++) {
          ctx.strokeStyle = jz ? 'rgba(255,236,170,0.9)' : 'rgba(255,130,90,0.8)';
          ctx.lineWidth = jz ? 2.5 : 4;
          ctx.beginPath();
          ctx.moveTo(f.x1, f.y1);
          for (var sj = 1; sj <= 9; sj++) {
            var stt = sj / 9;
            var amp = Math.sin(time * 46 + sj * 2.7 + jz * 1.9 + f.t * 15) *
              (6 + 5 * Math.sin(sj * 1.7)) * Math.sin(stt * Math.PI);
            ctx.lineTo(f.x1 + bdx3 * stt + bnx * amp, f.y1 + bdy3 * stt + bny * amp);
          }
          ctx.stroke();
        }
        ctx.strokeStyle = '#fffbe8';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(f.x1, f.y1);
        ctx.lineTo(bx2, by2);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(f.x1, f.y1);
        ctx.lineTo(bx2, by2);
        ctx.stroke();
        // Flare bursting at the boss's eye + soft halo down the muzzle (P4.4).
        drawGlow('fire', f.x1, f.y1, 34 + 12 * Math.abs(Math.sin(time * 31)), 1);
        drawGlow('fire', f.x1 + bdx3 * 0.18, f.y1 + bdy3 * 0.18, 16, 0.5);
      } else if (f.kind === 'wave') {
        var gapA = f.gap, gw = f.gapW;
        var aStart = gapA + gw / 2;
        var aEnd = gapA - gw / 2 + Math.PI * 2;
        var wAlpha = f.r > W * 1.5 ? Math.max(0, (W * 1.7 - f.r) / (W * 0.2)) : 1;
        ctx.globalAlpha = wAlpha;
        ctx.lineCap = 'butt';
        ctx.strokeStyle = 'rgba(255,60,40,0.30)';
        ctx.lineWidth = 30;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, aStart, aEnd);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,96,60,0.9)';
        ctx.lineWidth = 15;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, aStart, aEnd);
        ctx.stroke();
        ctx.strokeStyle = '#ffd27a';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, aStart, aEnd);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,250,225,0.95)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, aStart, aEnd);
        ctx.stroke();
        // Cyan blinking studs marking both ends of the safe gap (P4.4).
        var gAng = [gapA - gw / 2, gapA + gw / 2];
        for (var gi = 0; gi < 2; gi++) {
          var ga2 = gAng[gi];
          var gxp = f.x + Math.cos(ga2) * f.r;
          var gyp = f.y + Math.sin(ga2) * f.r;
          var gblink = 0.6 + 0.4 * Math.sin(time * 11 + gi * 2.2);
          drawGlow('cyan', gxp, gyp, 20, gblink);
          ctx.fillStyle = 'rgba(214,252,255,' + (0.7 + 0.3 * gblink).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(gxp, gyp, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        // Heat ticks off the outer edge of the wave.
        for (var hs = 0; hs < 14; hs++) {
          var ha = aStart + (hs + 0.5) / 14 * (aEnd - aStart);
          var rOut = f.r + 12 + 6 * Math.sin(time * 24 + hs);
          ctx.strokeStyle = 'rgba(255,150,90,0.45)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(f.x + Math.cos(ha) * (f.r + 7), f.y + Math.sin(ha) * (f.r + 7));
          ctx.lineTo(f.x + Math.cos(ha) * rOut, f.y + Math.sin(ha) * rOut);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  // PHANH: an octagon with pause bars, held to brake on the jaw level.
  function drawBrakeButton() {
    if (!(mode === 'story' && level && level.boss === 'jaw') || outroT > 0) return;
    var r = brakeRect();
    var cx = r.x + r.w / 2;
    var cy = r.y + r.h / 2;
    var held = brakeHeld || time < brakePulseUntil;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 8);
    ctx.fillStyle = held ? '#d64545' : 'rgba(40,20,30,0.72)';
    ctx.strokeStyle = held ? '#fff3d2' : '#ff8a6b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      var ex = Math.cos(a) * 26;
      var ey = Math.sin(a) * 26;
      if (i === 0) ctx.moveTo(ex, ey);
      else ctx.lineTo(ex, ey);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.rotate(-Math.PI / 8);
    // Pause bars: the universal "stop" glyph.
    ctx.fillStyle = held ? '#fff3d2' : '#ffd9c9';
    rr(-9, -11, 7, 22, 2);
    ctx.fill();
    rr(2, -11, 7, 22, 2);
    ctx.fill();
    ctx.restore();

    // Telegraph from nearby jaws: red rim while about to snap, countdown arc while closed.
    var jawWarn = false;
    var jawSafePct = -1;
    var meteorAlert = false;
    for (var hi = 0; hi < hazards.length; hi++) {
      var hz = hazards[hi];
      var jw = hz.t % 1.8;
      if (hz.type === 'jaw' && hz.x > bird.x - 40 && hz.x < bird.x + 260) {
        if (jw >= 0.70 && jw < 0.95) jawWarn = true;
        if (jw >= 0.95 && jw < 1.25) {
          jawWarn = true;
          jawSafePct = clamp((jw - 0.95) / 0.30, 0, 1);
        }
      }
      if ((brakeHeld || brakeKeyHeld) && hz.type === 'meteor' &&
          hz.x > bird.x - 10 && hz.x < bird.x + 220 && Math.abs(hz.y - bird.y) < 52) {
        meteorAlert = true;
      }
    }
    if (jawWarn) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,90,77,' + (0.55 + 0.45 * Math.abs(Math.sin(time * 18))).toFixed(2) + ')';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (jawSafePct >= 0) {
      ctx.save();
      ctx.strokeStyle = '#9eeaff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 31, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * jawSafePct);
      ctx.stroke();
      ctx.restore();
    }
    if (meteorAlert) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,224,102,' + (0.45 + 0.55 * Math.abs(Math.sin(time * 14))).toFixed(2) + ')';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      drawText(tr('NÉ ĐÁ!'), cx, r.y - 16, 9, '#ffe066', 'rgba(60,30,10,0.7)');
    }
    if (brakeOverheat > 0) {
      ctx.save();
      ctx.strokeStyle = '#ff3b30';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 9, cy - 9);
      ctx.lineTo(cx + 9, cy + 9);
      ctx.moveTo(cx + 9, cy - 9);
      ctx.lineTo(cx - 9, cy + 9);
      ctx.stroke();
      ctx.restore();
      drawText(tr('NÓNG'), cx, r.y + r.h + 24, 9, '#ff5a4d', 'rgba(40,10,14,0.7)');
    }
    // Brake energy arc around the button.
    var lowE = brakeEnergy < 0.3 || brakeOverheat > 0;
    ctx.save();
    ctx.strokeStyle = 'rgba(30,20,30,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 38, -Math.PI / 2, Math.PI * 2 - Math.PI / 2);
    ctx.stroke();
    ctx.strokeStyle = lowE ? '#ff5a4d' : '#9eeaff';
    ctx.beginPath();
    ctx.arc(cx, cy, 38, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(brakeEnergy, 0, 1));
    ctx.stroke();
    ctx.restore();

    // Vòng nhiệt phanh: vàng khi mới hãm → đỏ cam rực khi gần dừng hẳn.
    if (brakeFactor < 0.98) {
      var heat = 1 - brakeFactor;
      ctx.save();
      ctx.strokeStyle = heat < 0.5
        ? 'rgba(255,212,110,' + (0.35 + 0.4 * heat).toFixed(2) + ')'
        : 'rgba(255,110,60,' + (0.45 + 0.4 * heat).toFixed(2) + ')';
      ctx.lineWidth = 3 + 3 * heat;
      ctx.beginPath();
      ctx.arc(cx, cy, 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    drawText(tr('PHANH'), cx, r.y + r.h + 10, 9, '#ffd9c9', 'rgba(40,10,14,0.6)');
  }

  function drawRhythmPips() {
    if (!(mode === 'story' && level && level.rhythm)) return;
    drawText('BA TIẾNG GÕ', W / 2, 108, 8, 'rgba(255,180,160,0.9)', 'rgba(60,10,10,0.6)');
    var beat = time % 1.2;
    for (var i = 0; i < 3; i++) {
      var on = beat >= i * 0.18 && beat < i * 0.18 + 0.14;
      ctx.fillStyle = on ? '#ff6b6b' : 'rgba(255,180,160,0.3)';
      ctx.beginPath();
      ctx.arc(W / 2 - 20 + i * 20, 124, on ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

