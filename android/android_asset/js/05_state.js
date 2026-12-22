// Jupiter Bird 2011 — 05_state (Phase 10 modularize; ex assets/index.html)
'use strict';

  var state = 'ready';
  var time = 0;
  var uiTime = 0;
  var paused = false;
  var last = null;
  var MAX_FRAME_DT = 0.1;
  var MAX_SUBSTEP = 0.009;
  var MAX_STEPS = 6;
  var gfxFpsCap = 0;
  var fpsAccum = 0;
  var fpsFrames = 0;
  var fpsAvg = 60;
  var fpsLowTime = 0;
  var fpsWarned = false;
  var lastDrawTs = null;
  var score = 0;
  var best = 0;
  var newBest = false;
  var deadAt = 0;
  var pipes = [];
  var clouds = [];
  var powerups = [];
  var monsters = [];
  var chaseGap = CHASE_START;
  var chaseShown = CHASE_START;
  var stunned = 0;
  var stunPowerUntil = 0;
  var panel = null;
  var infoFor = null; // skin key whose perk card is open
  var runCoins = 0;
  var confirmSkin = null; // skin key awaiting purchase confirmation (null = closed)
  var sliderActive = false;
  var prePausePanel = null;
  var mixerSliderRow = -1;
  var exitArmedAt = 0;
  var resetArmedAt = 0;
  var invincibleUntil = 0;
  var shield = false;
  var shieldUntil = 0;
  var slowUntil = 0;
  var boostUntil = 0;
  var magnetUntil = 0;
  var x2Until = 0;
  var miniUntil = 0;
  var ghostUntil = 0;
  var beamUntil = 0;
  var radarUntil = 0;
  var rocketShots = 0;
  var shake = 0;
  var shakeX = 0;
  var shakeY = 0;
  var hitstopTimer = 0;
  var uiButtonDown = false;
  function triggerHitstop(sec) {
    if (gfx.glow < 1) return;
    hitstopTimer = Math.min(0.09, Math.max(hitstopTimer, sec));
  }
  function shakeScreen(intensity, dirX, dirY) {
    if (gfx.shake <= 0) return;
    var amt = clamp(intensity * gfx.shake, 0, 1.8);
    if (amt > shake) shake = amt;
    if (dirX || dirY) {
      shakeX = clamp(dirX || 0, -1, 1);
      shakeY = clamp(dirY || 0, -1, 1);
    } else {
      shakeX = 0;
      shakeY = 0;
    }
  }
  var toast = null;
  var deathReason = 'caught';
  var attackHits = 0;
  var bursts = [];
  var crumbs = [];
  var groundScroll = 0;
  var coins = 0;
  var owned = { 'default': true };
  var robotShieldUsed = false; // Robot 2011: one free collision per run
  var phoenixRevived = false; // Phượng Hoàng: one fire rebirth per run
  var ufoWarnCount = 0; // Đĩa Bay: hazards currently inside the scan ring
  var whaleCdUntil = 0; // Cá Voi: water spout cooldown
  var whaleJet = null; // Cá Voi: live water jet {x0,y0,x1,y1,until}
  var magmaCdUntil = 0; // Dung Nham: flare burn cooldown
  var novaPipeCount = 0;       // Siêu Tân Tinh: đếm cột (8 cột = 1 lần nổ)
  var novaTimer = 0;           // Siêu Tân Tinh: đếm giây ở màn không cột (20s)
  var novaFlashUntil = 0;      // Thời gian hiển thị vòng sóng Siêu Tân Tinh
  var nebulaAuraUntil = 0;     // Tinh Vân: hào quang 5s khi kích hoạt power-up
  var jupiterShardsLeft = 2;   // Sao Mộc: số mảnh vỡ miễn phí còn lại
  var celestialRecharged = false; // Thần Mộc Tinh: cờ nạp lại khiên 1 lần (Phase 2 / nửa màn)
  var voidCdUntil = 0; // Kẻ Dạo Hư Không: phase dodge cooldown
  var celestialShieldUsed = false; // Thần Mộc Tinh: one cosmic shield per run
  var clockCdUntil = 0; // Đồng Hồ Cát: time-warp cooldown
  var valkyrieHeals = 0; var valkyrieCoinStreak = 0; // Chim Sắt Vàng: coin heals
  var jadePipeCount = 0; // Ngọc Bích: bonus every 10 pipes
  var mode = 'endless'; // 'endless' | 'story'
  var storyLevelIdx = 0; // highest story level unlocked (0-based)
  var storyPlayIdx = 0; // level currently picked for the next run
  var storyDiff = 'normal'; // 'easy' | 'normal' | 'hard'
  var storyStars = {}; // level index -> best star count (1..3)
  var storyEnded = false;
  var level = null; // active story level config (difficulty applied)
  var levelTimer = 0; // countdown for timed levels
  var storyCard = null; // {kind:'intro'|'clear'|'end', idx}
  var outroT = 0; // seconds into the story fly-off outro (0 = none)
  var outroStartX = 0; // bird position when the fly-off starts
  var outroStartY = 0;
  var outroCrew = null; // {kind, x, sc} crew entity met during the outro
  var bossPhase = 0; // tones of cracks: damage taken by the final boss
  var bossPhase2Announced = false;
  var bossFlashUntil = 0;
  var bossHP = 0; // final boss health, by difficulty
  var bossMaxHP = 0;
  var bossKey = null; // golden key: {x, y, vy, state:'fall'|'held'}
  var bossKeyholes = []; // floating keyholes while the key is held
  var bossKeyWait = 0; // seconds until the Red Key drops the next golden key
  var bossStrike = null; // {t0, x0, y0} bird diving into the keyhole
  var bossDeathT = 0; // shatter animation timer, then outro
  var BOSS_SHATTER_DUR = 3.2;
  var bossDefeated = false; // the boss is gone for the rest of the run
  var bossShards = []; // debris for the shatter animation
  var bossShatterStages = 0;
  var bossFx = []; // boss attacks: embers, rain, tentacles, beams, waves
  var bossSkill = null; // {kind, t0, tell, phase}
  var bossSkillAt = 0; // next boss skill, seconds
  var bossSkillCycle = -1; // -1 = shuffle bag, >= 0 = forced BOSS_SKILLS index
  var bossSkillBag = []; // shuffled kinds queued for the current bag
  var bossLastSkill = ''; // last kind picked, so a bag never repeats twice in a row
  var bossPullUntil = 0; // suction window around the mouth
  var bossPullSpeed = 175; // suction drag speed, picked per difficulty
  var bossPullAccel = 520; // suction acceleration on bird.vy
  var bossPullGrav = 0.10; // fraction of gravity left while being pulled
  var bossKeyholesLeft = 0; // holes still to spawn while the key is held
  var bossHoleNext = 0; // seconds until the next drifting keyhole
  var brakeHeld = false; // PHANH button held on the jaw boss level
  var brakePulseUntil = 0;
  var ringCombo = 0;       // chuỗi luồn đúng tâm vòng thép liên tiếp (Màn 27)
  var brakeTouchId = null; // identifier ngón tay đang giữ nút PHANH (Màn 28)
  var brakeEnergy = 1;     // năng lượng PHANH 0..1 (tự hồi nhanh khi thả)
  var braking = false;     // PHANH đang giữ (global: vortex pull tôn trọng phanh)
  var brakeFactor = 1;     // 1 = chạy bình thường, 0 = dừng hẳn (phanh đĩa có quán tính)
  var BRAKE_DECEL_TIME = 0.42; // giữ PHANH ~0.42s để dừng hẳn
  var BRAKE_ACCEL_TIME = 0.50; // thả PHANH ~0.50s để tăng tốc lại
  var brakeOverheat = 0;   // > 0 thì tạm khoá PHANH ngắn sau khi cạn năng lượng
  var brakeNeedsCharge = false;
  // Cơ chế story rải rác (P11.4) — reset hết trong startGame().
  var knockCycleT = 0;         // Màn 24: chu kỳ 1.8s
  var knockStage = -1;         // -1/0/1/2 trong chu kỳ hiện tại
  var knockShieldUntil = 0;    // > time khi vỗ trúng nhịp tiếng thứ 3
  var knockLastBonusCycle = -1;
  var knockCycleCount = 0;
  var sonarWaveT = 0;          // Màn 9/11: sóng sonar lan ra mỗi 1.7s
  var invGravPhase = 'off';    // Màn 18/26: 'off' | 'warn' | 'on'
  var invGravTimer = 0;
  var windDir = 1;             // Màn 5/16: hướng gió ngang
  var thermalCols = [];        // Màn 15/25: cột khí nhiệt
  var thermalT = 0;
  var mirageKeys = [];         // Màn 22/23: bóng Keys ảo ảnh vô hại
  var mirageT = 0;
  var strobeBeeped = -1;       // Màn 4: beep báo động đã phát trong giây nào
  var BRAKE_DRAIN = 0.36;
  var BRAKE_COOL = 0.72;
  var BRAKE_OVERHEAT_CD = 0.75;
  var brakeKeyHeld = false; // Shift / ArrowDown trên desktop
  var staminaMax = 0;
  var trapShown = false;
  var spawnCursor = 0; // px countdown for pipeless story levels
  var introT = 0; // seconds since play started; world speed ramps in
  var keysEntered = false;
  var hazardCycle = 0; // round-robin index for pipeless hazard types
  var nextDiagAt = 0; // next free-roaming slanted bolt, seconds
  var RAMP_HOLD = 0.7; // bird hovers in place before the world moves
  var RAMP_TIME = 2.3; // seconds to reach full world speed
  var stamina = 0; // pipe hits left on no-keys story levels (0 = unused)
  var healQueue = 0; // màn 30: số boost hồi sức chờ nhả sau mỗi lần Boss mất máu
  var healTimer = 0;
  var healIdx = 0;
  var journalPage = 0;
  var STORY_KEY = 'flappy.story.v1';
  var STORY_END_KEY = 'flappy.storyend.v1';
  var STORY_STARS_KEY = 'flappy.storystars.v1';
  var volume = 0.7;
  var mutePrevVol = 0.7;
  var mixer = defaultMixer();
  var coinPickups = [];
  var hazards = [];
  var skinPreviewLayers = {};
  var skinSilhouetteLayers = {};
  var audio = null;
  var skyLayer = null;
  var pipeLayers = {};
  var capLayers = {};
  var groundLayers = {};
  var monsterLayer = null;
  var monsterStunnedLayer = null;
  var birdLayer = null;
  var birdDizzyLayer = null;
  var bird = { x: 0, y: 0, vy: 0, rot: 0 };

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

