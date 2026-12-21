// Jupiter Bird 2011 — 04_story_data (Phase 10 modularize; ex assets/index.html)
'use strict';

  // 6 rarity tiers for the v3.0 skin shop (P6.1).
  var SKIN_TIER_ORDER = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
  var SKIN_TIERS = {
    common:    { key: 'common',    label: 'THƯỜNG',       short: 'XÁM',  color: '#a3aec2', edge: '#4f5869', glow: 'rgba(163,174,194,0.35)', bg: 'rgba(163,174,194,0.12)' },
    uncommon:  { key: 'uncommon',  label: 'ÍT GẶP',       short: 'LÁ',   color: '#3dd68c', edge: '#166e43', glow: 'rgba(61,214,140,0.42)',  bg: 'rgba(61,214,140,0.13)' },
    rare:      { key: 'rare',      label: 'HIẾM',         short: 'LAM',  color: '#4da6ff', edge: '#164f96', glow: 'rgba(77,166,255,0.46)',  bg: 'rgba(77,166,255,0.14)' },
    epic:      { key: 'epic',      label: 'SỬ THI',       short: 'VÀNG', color: '#ffd04d', edge: '#996a06', glow: 'rgba(255,208,77,0.52)',  bg: 'rgba(255,208,77,0.14)' },
    legendary: { key: 'legendary', label: 'HUYỀN THOẠI',  short: 'ĐỎ',   color: '#ff5252', edge: '#8a1414', glow: 'rgba(255,82,82,0.56)',   bg: 'rgba(255,82,82,0.15)' },
    mythic:    { key: 'mythic',    label: 'THẦN THOẠI',   short: 'TÍM',  color: '#c06cff', edge: '#5b1996', glow: 'rgba(192,108,255,0.64)', bg: 'rgba(192,108,255,0.16)' }
  };

  var SKIN_TIER = {
    'default': 'common', retro: 'common', pink: 'common', blackbird: 'common', vest: 'common', paperplane: 'common',
    neon: 'uncommon', nonla: 'uncommon', redeyes: 'uncommon', moss: 'uncommon', jade: 'uncommon', scout: 'uncommon',
    banhmi: 'rare', ufo: 'rare', ring: 'rare', glacier: 'rare', cobalt: 'rare', diver: 'rare',
    whale: 'epic', galileo: 'epic', solar: 'epic', clockwork: 'epic', valkyrie: 'epic',
    robot: 'legendary', jupiter: 'legendary', magma: 'legendary', crimson: 'legendary', supernova: 'legendary',
    phoenix: 'mythic', voidwalker: 'mythic', nebula: 'mythic', celestial: 'mythic'
  };

  function skinTierInfo(key) {
    return SKIN_TIERS[SKIN_TIER[key] || 'common'] || SKIN_TIERS.common;
  }

  var SKIN_ORDER = [
    // XÁM — Thường (6)
    'default', 'retro', 'pink', 'blackbird', 'vest', 'paperplane',
    // XANH LÁ — Ít gặp (6)
    'neon', 'nonla', 'redeyes', 'moss', 'jade', 'scout',
    // XANH DƯƠNG — Hiếm (6)
    'banhmi', 'ufo', 'ring', 'glacier', 'cobalt', 'diver',
    // VÀNG — Sử thi (5)
    'whale', 'galileo', 'solar', 'clockwork', 'valkyrie',
    // ĐỎ — Huyền thoại (5)
    'robot', 'jupiter', 'magma', 'crimson', 'supernova',
    // TÍM — Thần thoại (4)
    'phoenix', 'voidwalker', 'nebula', 'celestial'
  ];

  var SKIN_NAMES = {
    'default': 'Mặc định',
    retro: 'Cổ điển',
    pink: 'Hồng',
    blackbird: 'Chim đen',
    vest: 'Vest',
    paperplane: 'Chim Giấy',
    neon: 'Neon',
    nonla: 'Nón lá',
    redeyes: 'Mắt đỏ',
    moss: 'Rêu Europa',
    jade: 'Ngọc Bích',
    scout: 'Trinh Sát',
    banhmi: 'Bánh Mì',
    ufo: 'Đĩa Bay',
    ring: 'Vành Đai',
    glacier: 'Băng Hà',
    cobalt: 'Tia Chớp Lam',
    diver: 'Thợ Lặn',
    whale: 'Cá Voi Trời',
    galileo: 'Galileo',
    solar: 'Mặt Trời Nhỏ',
    clockwork: 'Đồng Hồ Cát',
    valkyrie: 'Chim Sắt Vàng',
    robot: 'Robot 2011',
    jupiter: 'Sao Mộc',
    magma: 'Dung Nham',
    crimson: 'Huyết Ưng',
    supernova: 'Siêu Tân Tinh',
    phoenix: 'Phượng Hoàng',
    voidwalker: 'Kẻ Dạo Hư Không',
    nebula: 'Tinh Vân Odyssey',
    celestial: 'Thần Mộc Tinh'
  };

  // Perk copy for the "?" card in the skin picker.
  var SKIN_INFO = {
    neon:       ['Combo vòng:', 'luồn vòng x2+ thưởng thêm +2 xu.'],
    nonla:      ['Tĩnh tâm:', 'giảm 40% thời gian bị choáng.'],
    redeyes:    ['Thị giác săn:', 'tăng 20% tầm nhặt power-up.'],
    moss:       ['Cánh nhẹ:', 'giảm 12% trọng lực khi đang rơi.'],
    jade:       ['Lộc ống:', 'mỗi 10 cột tặng thêm 3 xu.'],
    scout:      ['Thân gọn:', 'hitbox chim nhỏ hơn 10%.'],
    banhmi:     ['Thoát hiểm:', 'sau choáng +0.7s bất tử, Keys chậm 35%.'],
    ufo:        ['Ra-đa 190px:', 'cảnh báo sớm mọi hiểm hoạ gần.'],
    ring:       ['Hấp dẫn xu:', 'tự hút xu gần trong 120px.'],
    glacier:    ['Sương đóng băng:', 'buff/luồn tâm làm chậm nguy 1.2s.'],
    cobalt:     ['Sạc phản lực:', 'buff hồi 30% phanh & đẩy Keys 14px.'],
    diver:      ['Chân chì:', 'kháng 50% gió ngang & 40% bão mây.'],
    whale:      ['Phun nước:', 'mỗi 9s phá 1 đá/thiên thạch gần 85px.'],
    galileo:    ['Thấu kính:', 'mọi power-up kéo dài thêm 30%.'],
    solar:      ['Ánh kim:', 'nhận thêm 25% xu nhặt được.'],
    clockwork:  ['Khép thời gian:', 'mỗi 20s làm chậm nguy 1.8s.'],
    valkyrie:   ['Khải hoàn:', '15 xu hồi 1 HP (tối đa 2 lần/ván).'],
    robot:      ['Giáp Faraday:', 'miễn sét/plasma + 1 khiên sắt/ván.'],
    jupiter:    ['Trọng trường đỏ:', 'kháng 65% vortex + miễn 2 đá vụn.'],
    magma:      ['Hơi thở nham:', 'vỗ đốt ember/sỏi 65px (hồi 12s).'],
    crimson:    ['Động cơ đỏ:', 'phanh -40% hao, +25% xu qua màn.'],
    supernova:  ['Nổ nhịp:', 'mỗi 8 cột/20s nổ 160px phá đạn & choáng Keys.'],
    phoenix:    ['Tái sinh tro tàn:', 'hồi sinh 1 lần/ván + 2.5s bất tử.'],
    voidwalker: ['Bước hư không:', 'mỗi 26s tự pha xuyên 1 va chạm (0.8s).'],
    nebula:     ['Tâm tinh vân:', 'bật buff mở hút 180px & +1 xu/đồng (5s).'],
    celestial:  ['Quyền năng Mộc:', '1 khiên bất bại (nạp lại nửa màn/P2) + kháng 50%.']
  };

  // Story mode: the bird of Odyssey 9, following the Jupiter 2011 incident.
  // Difficulty is picked on each level card. Stars equal the difficulty beaten.
  var DIFFICULTIES = {
    easy:   { key: 'easy',   label: 'DỄ',  stars: 1, speed: 0.95, gap: 8,  hazard: 0.08, keyRate: 0.9,  hits: 18, coinBonus: 10, color: '#3dd68c', edge: '#155e3c' },
    normal: { key: 'normal', label: 'VỪA', stars: 2, speed: 1.18, gap: 12, hazard: 0.18, keyRate: 1.15, hits: 12, coinBonus: 20, color: '#ff9f43', edge: '#7a3408' },
    hard:   { key: 'hard',   label: 'KHÓ', stars: 3, speed: 1.38, gap: 22, hazard: 0.28, keyRate: 1.35, hits: 8,  coinBonus: 35, color: '#ff5c6c', edge: '#6e1622' }
  };
  var DIFF_ORDER = ['easy', 'normal', 'hard'];

  // Single source of truth for story HP. Boss 'key' levels use their own
  // budget; shortcut: temp 18/14/10 to match current tests, upgrade to
  // 20/16/15 at P5.1 together with smoke.js boss asserts.
  function storyStaminaFor(cfg, diffKey) {
    var dKey = diffKey || (cfg && cfg.diff) || storyDiff || 'normal';
    var d = DIFFICULTIES[dKey] || DIFFICULTIES.normal;
    if (cfg && cfg.boss === 'key') {
      if (dKey === 'easy') return 20;
      if (dKey === 'hard') return 15;
      return 16;
    }
    return d.hits || 10;
  }

  function storyLevelConfig(idx) {
    var base = STORY_LEVELS[idx];
    var d = DIFFICULTIES[storyDiff] || DIFFICULTIES.normal;
    var cfg = {};
    for (var k in base) cfg[k] = base[k];
    cfg.idx = idx;
    cfg.diff = d.key;
    cfg.speed = base.speed * d.speed;
    cfg.gap = Math.max(92, base.gap - d.gap);
    cfg.chance = Math.min(0.92, (base.chance || 0) + d.hazard);
    cfg.keyRate = (base.keyRate || 1) * d.keyRate;
    if (d.key === 'easy') cfg.goal = base.goalEasy || Math.max(1, Math.round(base.goal * 0.65));
    if (d.key === 'hard') cfg.goal = base.goalHard || Math.max(base.goal + 1, Math.round(base.goal * 1.5));
    if (!base.goal) cfg.goal = 0;
    return cfg;
  }

  var STORY_LEVELS = [
    {
      name: 'Cape Canaveral', chapter: 'CHƯƠNG I — SỰ CỐ', theme: 'pad',
      goal: 12, speed: 0.90, gap: 180, spawn: 340, hazards: [], chance: 0, keys: false,
      intro: ['23/03/2011. Bệ phóng Cape Canaveral.', 'Odyssey 9 chờ lệnh cất cánh.', 'Một con chim sẻ trốn vào khoang nhiên liệu.', 'Nó sẽ bay cùng con tàu.'],
      clear: ['Odyssey 9 thoát khỏi bầu khí quyển.'],
      note: 'Bụi bắt đầu hành trình ngoài ý muốn.'
    },
    {
      name: 'Khoang Nhiên Liệu', chapter: 'CHƯƠNG I — SỰ CỐ', theme: 'cabin', cameo: 'oalgo',
      goal: 14, speed: 0.92, gap: 178, spawn: 338, hazards: ['satellite'], chance: 0.05, keys: false,
      intro: ['Ba ngày sau khi phóng.', 'O Algo nghe tiếng vỗ cánh trong khoang.', 'Ông mở nắp và thấy Bụi.', 'Phi hành đoàn quyết định giữ nó lại.'],
      clear: ['O Algo đặt tên cho chim là Bụi.', 'Bụi có một chỗ ngủ cạnh cửa sổ.'],
      note: 'Bụi trở thành phi hành viên thứ bảy.'
    },
    {
      name: 'Callisto', mechanic: 'lowGrav', chapter: 'CHƯƠNG I — SỰ CỐ', theme: 'cabin',
      goal: 16, speed: 0.94, gap: 176, spawn: 336, hazards: ['meteor', 'satellite'], chance: 0.08, keys: false,
      intro: ['Nhiều tháng sau, Odyssey 9 quay quanh Callisto.', 'Bụi đã quen với trọng lực yếu.', 'Nó bay khắp khoang tàu.', 'Phi hành đoàn coi nó là điềm may.'],
      clear: ['Máy cảm biến bắt đầu báo lạ.', 'Có thứ gì đó đang bò trong vỏ tàu.'],
      note: 'Lần cuối con tàu còn bình yên.'
    },
    {
      name: '39 Giây Cuối', mechanic: 'alarmStrobe', chapter: 'CHƯƠNG I — SỰ CỐ', theme: 'alarm', cameo: 'oalgo',
      goal: 0, time: 39, speed: 1.02, gap: 160, spawn: 312, hazards: [], chance: 0.05,
      keys: true, keysStart: 90, keyRate: 1.4,
      intro: ['29/08/2011. 07:30:00.', 'Hộp đen bắt đầu ghi.', 'Keys tràn qua lớp vỏ ngoài.', 'Bụi phải sống sót 39 giây.'],
      clear: ['07:30:39. Hộp đen đứt tín hiệu.', 'CaseOh kéo Bụi vào khoang cứu hộ.'],
      note: 'Keys xé toạc khoang lạnh trong 39 giây.'
    },
    {
      name: 'Sơ Tán', mechanic: 'crosswind', chapter: 'CHƯƠNG I — SỰ CỐ', theme: 'storm', cameo: 'caseoh',
      goal: 18, speed: 0.98, gap: 174, spawn: 332, hazards: ['storm'], chance: 0.25,
      keys: true, keysStart: 95, keyRate: 1.0,
      intro: ['CaseOh chạy về khoang cứu hộ.', 'Bão từ trường phủ kín cửa thoát.', 'Bụi dẫn đường qua đám mây sét.', 'Đừng để Keys bắt kịp.'],
      clear: ['CaseOh thoát khỏi Odyssey 9.', 'Bụi quay lại tìm O Algo.', 'Con tàu đã trôi khỏi quỹ đạo.'],
      note: 'CaseOh về Trái Đất một mình.'
    },
    {
      name: 'Xác Tàu Bỏ Hoang', mechanic: 'blackout', chapter: 'CHƯƠNG I — SỰ CỐ', theme: 'wreck',
      goal: 20, speed: 1.00, gap: 172, spawn: 330, hazards: ['shards', 'vortex'], chance: 0.28, keys: false,
      intro: ['Đội tìm kiếm vào xác tàu.', 'Họ lấy hộp đen rồi rời đi.', 'Không ai tìm O Algo.', 'Bụi bay qua những khoang tối.'],
      clear: ['Trong khoang lạnh, có tiếng gõ.', 'Ba lần. Rồi im.'],
      note: 'Có ai đó còn sống trong xác tàu.'
    },
    {
      name: 'Khoang Lạc', chapter: 'CHƯƠNG II — BA KỶ VẬT', theme: 'wreck', cameo: 'oalgo',
      goal: 20, speed: 1.02, gap: 170, spawn: 328, hazards: null, chance: 0.30,
      keys: true, keysStart: 100, keyRate: 1.0,
      intro: ['O Algo còn sống.', 'Ông trốn trong khoang lạc suốt nhiều tuần.', 'Ông gỡ khăn quàng, đưa cho Bụi.', '"Đừng tìm tôi. Tìm họ."'],
      clear: ['Bụi nhận khăn quàng của O Algo.', 'Mùi Sao Mộc vẫn còn trên vải.'],
      note: 'O Algo giao cho Bụi ba kỷ vật tiếp theo.',
      artifact: { name: 'Khăn quàng của O Algo', line: 'Mùi Sao Mộc vẫn còn trên vải.',
        journal: ['Chiếc khăn O Algo quàng ngày tàu rời bệ phóng.', 'Ông nói nó giữ ấm cổ trong khoang lạnh.', 'Trên mép vải có một nút thắt nhỏ.', 'Bụi vẫn ngửi thấy mùi Sao Mộc.'] }
    },
    {
      name: 'Khoang Máy', mechanic: 'driftPipes', chapter: 'CHƯƠNG II — BA KỶ VẬT', theme: 'cabin', cameo: 'speed',
      goal: 22, speed: 1.04, gap: 168, spawn: 326, hazards: ['satellite'], chance: 0.32, keys: false,
      intro: ['Bộ ghi của IShowSpeed vẫn chạy.', 'Giọng anh lẫn trong tiếng động cơ.', 'Anh đã ghi lại giây phút Keys xuất hiện.', 'Bụi lấy băng ghi ra khỏi khoang máy.'],
      clear: ['"Ít nhất con chim mình cứu được."', '— IShowSpeed'],
      note: 'Băng ghi của Speed còn ấm.',
      artifact: { name: 'Băng ghi của Speed', line: 'Băng vẫn còn ấm.',
        journal: ['Băng ghi của IShowSpeed, mười hai phút cuối.', 'Anh kể lần đầu thấy Keys bò qua cửa sổ.', 'Cuối băng, anh gọi tên Bụi.', 'Giọng anh không run.'] }
    },
    {
      name: 'Tín Hiệu Từ Europa', mechanic: 'sonar', chapter: 'CHƯƠNG II — BA KỶ VẬT', theme: 'ice',
      goal: 22, speed: 1.06, gap: 166, spawn: 324, hazards: ['storm', 'satellite'], chance: 0.34, keys: false,
      intro: ['Một tín hiệu yếu phát từ Europa.', 'Không phải mã của Odyssey 9.', 'Bụi bay theo tín hiệu qua vành đai bụi.', 'Phía trước là buồng khoa học.'],
      clear: ['Tín hiệu dẫn tới một khoang bị niêm phong.', 'Cửa vẫn còn điện.'],
      note: 'Có người gửi tín hiệu từ Europa.'
    },
    {
      name: 'Buồng Khoa Học', chapter: 'CHƯƠNG II — BA KỶ VẬT', theme: 'bridge', cameo: 'joe',
      goal: 24, speed: 1.08, gap: 164, spawn: 322, hazards: ['shards', 'vortex'], chance: 0.36, keys: false,
      intro: ['Nhật ký của Joe vẫn mở trên bàn.', 'Trang cuối chỉ có một dòng.', '"Keys không phải sinh vật."', '"Chúng là hàng xóm."'],
      clear: ['Bụi mang nhật ký của Joe rời buồng khoa học.', 'Trang cuối còn dang dở.'],
      note: 'Joe ghi rằng Keys chỉ đang chạy trốn.',
      artifact: { name: 'Nhật ký của Joe', line: 'Trang cuối còn dang dở.',
        journal: ['Nhật ký của Joe Bartolozzi.', 'Trang cuối viết: "Keys không phải sinh vật."', 'Bên dưới là hình một cái miệng khổng lồ.', 'Trang sau bị xé mất.'] }
    },
    {
      name: 'Xác Đội Tìm Kiếm', mechanic: 'sonar', chapter: 'CHƯƠNG II — BA KỶ VẬT', theme: 'wreck',
      goal: 24, speed: 1.10, gap: 162, spawn: 320, hazards: ['meteor', 'shards'], chance: 0.38,
      keys: true, keysStart: 100, keyRate: 1.1,
      intro: ['Tàu cứu hộ cũ nằm chết trong mây.', 'Không có ai bên trong.', 'Hộp đen thứ hai đã bị lấy đi.', 'Keys canh lối ra.'],
      clear: ['Bụi thoát khỏi tàu cứu hộ.', 'Kẻ lấy hộp đen đã đi trước một bước.'],
      note: 'Ai đó đã lấy hộp đen trước Bụi.'
    },
    {
      name: 'Cánh Cổng Băng', mechanic: 'lowGrav', chapter: 'CHƯƠNG II — BA KỶ VẬT', theme: 'ice',
      goal: 26, speed: 1.12, gap: 160, spawn: 318, hazards: ['shards', 'vortex'], chance: 0.40, keys: false,
      intro: ['Vành đai băng Europa quay như dao.', 'Khe hẹp chỉ vừa một con chim.', 'Bụi phải bay đúng nhịp.', 'Sau lớp băng là buồng lái.'],
      clear: ['Bụi qua được cổng băng.', 'Trong buồng lái, một ngọn đèn vẫn sáng.'],
      note: 'Bụi tới được buồng lái.'
    },
    {
      name: 'Hầm Nhiên Liệu', mechanic: 'driftPipes', chapter: 'CHƯƠNG II — BA KỶ VẬT', theme: 'cabin',
      goal: 26, speed: 1.14, gap: 158, spawn: 316, hazards: ['meteor'], chance: 0.42,
      keys: true, keysStart: 100, keyRate: 1.1,
      intro: ['Bụi trở lại khoang nhiên liệu.', 'Đây là chỗ nó từng trốn.', 'Tổ cũ vẫn còn, nhưng đã lạnh.', 'Keys đã chiếm khoang.'],
      clear: ['Bụi tìm thấy thẻ tên của mình.', 'O Algo đã làm nó từ nắp lon.'],
      note: 'Bụi tìm lại dấu vết của mình.'
    },
    {
      name: 'Buồng Lái', chapter: 'CHƯƠNG II — BA KỶ VẬT', theme: 'bridge', cameo: 'kreek',
      goal: 28, speed: 1.16, gap: 156, spawn: 314, hazards: null, chance: 0.45,
      keys: true, keysStart: 105, keyRate: 1.2,
      intro: ['KreekCraft ở trong buồng lái.', 'Anh giữ hộp đen thứ hai.', '"Keys không giết chúng tôi."', '"Keys đang chạy trốn thứ gì đó."'],
      clear: ['Hộp đen thứ hai ghi 12 giây cuối.', 'Trong đoạn ghi có một tiếng gầm dưới mây.'],
      note: 'KreekCraft trao hộp đen cho Bụi.'
    },
    {
      name: 'Dấu Vết Đỏ', mechanic: 'thermal', chapter: 'CHƯƠNG III — SỰ THẬT', theme: 'deep',
      goal: 28, speed: 1.18, gap: 154, spawn: 312, hazards: ['vortex', 'storm'], chance: 0.46, keys: false,
      intro: ['Hộp đen chỉ về vùng mây đỏ.', 'Bên dưới Callisto có một hố sâu.', 'Không tàu nào từng xuống đó.', 'Bụi bay vào.'],
      clear: ['Mây đỏ mở ra một khoảng tối.', 'Có thứ gì đó rất lớn đang thở.'],
      note: 'Dưới hố đỏ có thứ gì đó còn sống.'
    },
    {
      name: 'Vành Mây Sét', mechanic: 'crosswind', chapter: 'CHƯƠNG III — SỰ THẬT', theme: 'storm',
      goal: 30, speed: 1.20, gap: 152, spawn: 310, hazards: ['storm', 'meteor'], chance: 0.48,
      keys: true, keysStart: 105, keyRate: 1.2,
      intro: ['Bão sét chặn lối xuống.', 'Keys hoảng loạn bay ngược lên.', 'Chúng không đuổi theo Bụi.', 'Chúng đang chạy trốn.'],
      clear: ['Bụi thoát khỏi vành mây sét.', 'Bên dưới là một khoang cứu hộ cũ.'],
      note: 'Keys không tấn công. Chúng đang sợ.'
    },
    {
      name: 'Tín Hiệu Từ Trái Đất', chapter: 'CHƯƠNG III — SỰ THẬT', theme: 'earth', cameo: 'caseoh',
      goal: 45, goalEasy: 27, goalHard: 65, speed: 1.22, gap: 150, spawn: 240, hazards: ['satellite'], chance: 0.72, keys: false, noPipes: true,
      intro: ['Một tín hiệu từ Trái Đất.', 'CaseOh đang gọi.', 'Anh dựng đài tưởng niệm cho phi hành đoàn.', 'Anh hỏi Bụi có tìm được O Algo không.'],
      clear: ['Bụi không trả lời được.', 'Nó chỉ ghi lại tiếng gầm dưới mây.'],
      note: 'CaseOh vẫn chờ tin từ Bụi.'
    },
    {
      name: 'Khoang Ký Ức', mechanic: 'invGravPulse', chapter: 'CHƯƠNG III — SỰ THẬT', theme: 'wreck',
      goal: 32, speed: 1.24, gap: 148, spawn: 306, hazards: ['shards'], chance: 0.50, keys: false,
      intro: ['Bụi vào khoang ký ức.', 'Máy tính phát lại 12 giây cuối.', 'Speed gọi tên Joe.', 'Joe gọi tên KreekCraft.', 'Cả ba đều nhìn xuống dưới.'],
      clear: ['Đoạn ghi kết thúc bằng một tiếng gõ.', 'Ba lần. Từ bên dưới.'],
      note: 'Phi hành đoàn đã nghe thấy tiếng gõ.'
    },
    {
      name: 'Hộp Đen Thứ Hai', chapter: 'CHƯƠNG III — SỰ THẬT', theme: 'bridge',
      goal: 40, goalEasy: 28, goalHard: 60, speed: 1.26, gap: 146, spawn: 230, hazards: ['vortex', 'satellite', 'plasma'], chance: 0.78, keys: false, noPipes: true, bolts: true,
      intro: ['Hộp đen thứ hai còn một đoạn mã.', 'Bụi ghép nó với băng của Speed.', 'Hai đoạn ghi khớp nhau.', 'Có kẻ đã xoá tên O Algo khỏi danh sách crew.'],
      clear: ['O Algo không phải phi hành đoàn.', 'Ông là người đầu tiên nghe thấy tiếng gầm.'],
      note: 'O Algo đã ở trên tàu trước cả phi hành đoàn.',
      artifact: { name: 'Hộp đen thứ hai', line: '12 giây cuối cùng.',
        journal: ['Hộp đen thứ hai, ghi mười hai giây cuối.', 'KreekCraft nhìn xuống lớp mây đỏ.', 'Anh nói: "Chúng đang chạy trốn nó."', 'Đoạn ghi kết thúc bằng tiếng gầm.'] }
    },
    {
      name: 'Mặt Trận Cuối', chapter: 'CHƯƠNG III — SỰ THẬT', theme: 'deep', cameo: 'oalgo',
      goal: 52, goalEasy: 34, goalHard: 78, speed: 1.30, gap: 144, spawn: 220, hazards: ['vortex', 'meteor', 'storm', 'satellite', 'shards', 'plasma'], chance: 0.82,
      keys: false, noPipes: true, bolts: true,
      intro: ['Bụi xuống đáy hố đỏ.', 'O Algo đứng đó, còn sống.', 'Keys bay quanh ông, không tấn công.', '"Chúng tôi không phải thứ duy nhất ở đây."'],
      clear: ['O Algo chỉ xuống dưới.', 'Một khối đỏ khổng lồ đang ngủ.', 'Keys chỉ đang chạy trốn nó.', 'Bụi ghi lại tất cả.'],
      note: 'Sự thật dưới lớp mây đỏ. — HẾT PHẦN 1.'
    },
    {
      name: 'Trang Xé Rời', mechanic: 'blackout', chapter: 'CHƯƠNG IV — KẾT THÚC?', theme: 'bridge',
      goal: 22, goalEasy: 16, goalHard: 30, speed: 1.06, gap: 164, spawn: 336, hazards: ['shards'], chance: 0.22, keys: false,
      intro: ['Bụi lần theo mùi giấy cháy trong khoang khoa học.', 'Dưới tấm bảng điều khiển là một trang giấy bị xé.', 'Nét chữ của Joe, run rẩy.', '"Nó hứa tha cho chúng ta. Chỉ xin một thứ."'],
      clear: ['Bụi giữ mảnh giấy trong túi.', 'Trang còn thiếu nằm dưới hố đỏ.'],
      note: 'Một nửa sự thật đã lộ ra.',
      artifact: { name: 'Trang giấy bị xé', line: 'Nét chữ run rẩy của Joe.',
        journal: ['Trang giấy bị xé khỏi nhật ký của Joe.', 'Chỉ còn một dòng: "Nó chỉ xin một thứ."', 'Mép giấy cháy sém như bị lửa liếm.', 'Bụi cất nó vào túi.'] }
    },
    {
      name: 'Giọng Còn Sót', mechanic: 'mirage', chapter: 'CHƯƠNG IV — KẾT THÚC?', theme: 'cabin',
      goal: 20, goalEasy: 15, goalHard: 30, speed: 1.00, gap: 174, spawn: 332, hazards: ['satellite'], chance: 0.26, keys: false,
      intro: ['Một cuộn băng dự phòng nằm trong khoang máy.', 'Giọng Joe vang lên, vỡ vụn vì nhiễu.', '"Không phải như các cậu nghĩ."', '"Tôi chỉ muốn cả đoàn sống sót."'],
      clear: ['Cuối băng, Joe thì thầm một cái tên.', 'O Algo.'],
      note: 'Joe biết nhiều hơn anh từng nói.',
      artifact: { name: 'Băng của Joe', line: 'Giọng anh vỡ vụn vì nhiễu.',
        journal: ['Cuộn băng dự phòng của Joe.', 'Anh nói về một giao kèo.', 'Cuối băng, anh gọi tên O Algo.', 'Rồi một tiếng gõ. Ba lần.'] }
    },
    {
      name: 'Lối Xuống', mechanic: 'mirage', chapter: 'CHƯƠNG IV — KẾT THÚC?', theme: 'deep',
      goal: 24, goalEasy: 18, goalHard: 36, speed: 1.03, gap: 172, spawn: 328, hazards: ['vortex', 'satellite'], chance: 0.36, keys: true, keysStart: 90, keyRate: 1.2,
      trap: true,
      intro: ['Đàn Keys tách ra, mở một lối xuống.', 'Chúng không tấn công. Chúng cúi đầu.', 'Bụi tin chúng.', 'Đó là sai lầm đầu tiên.'],
      clear: ['Keys khép vòng vây.', 'Chúng không trốn nữa. Chúng săn.'],
      note: 'Cái bẫy đã sập.'
    },
    {
      name: 'Đáy Hố', mechanic: 'rhythm', chapter: 'CHƯƠNG IV — KẾT THÚC?', theme: 'deep',
      goal: 22, goalEasy: 16, goalHard: 34, speed: 1.06, gap: 168, spawn: 300, hazards: ['meteor', 'shards'], chance: 0.46, keys: false, noPipes: true,
      redThing: 0.28, rhythm: true,
      intro: ['Đáy hố tối hơn Bụi tưởng.', 'Ba tiếng gõ vang lên từ vách đá.', 'Bụi bay theo nhịp, né từng đợt đá vụn.', 'Phía dưới, một khối đỏ khổng lồ đang thở.'],
      clear: ['Bụi chạm đáy.', 'Trước mặt là Joe, đứng cạnh một ổ khóa đỏ.'],
      note: 'Joe không bị giam. Anh đứng đó, tự nguyện.'
    },
    {
      name: 'Giao Kèo', mechanic: 'thermal', chapter: 'CHƯƠNG IV — KẾT THÚC?', theme: 'deep', cameo: 'joe',
      goal: 26, goalEasy: 19, goalHard: 40, speed: 1.10, gap: 164, spawn: 280, hazards: ['vortex', 'meteor', 'satellite', 'shards'], chance: 0.60, keys: false, noPipes: true,
      redThing: 0.5, bolts: true,
      intro: ['Joe quay lại, mỉm cười.', '"Cậu đến muộn quá, Bụi."', '"Nó chỉ cần tiếng nói. Tôi cho nó tiếng của chúng ta."', '"Đổi lại, nó để tôi sống."'],
      clear: ['O Algo bước ra từ bóng tối.', '"Cậu đã bán đồng đội bằng giọng nói của họ."'],
      note: 'Joe không phản bội vì sợ. Anh phản bội vì muốn sống.'
    },
    {
      name: 'Khe Nứt Đỏ', mechanic: 'invGravPulse', chapter: 'CHƯƠNG IV — KẾT THÚC?', theme: 'deep',
      goal: 28, goalEasy: 20, goalHard: 44, speed: 1.14, gap: 162, spawn: 268,
      hazards: ['vortex', 'meteor', 'storm', 'satellite', 'shards'], chance: 0.74,
      keys: false, noPipes: true, bolts: true, redThing: 0.72,
      intro: ['Ánh đỏ chảy ra từ một khe nứt trên vách.', 'Joe đặt tay lên đó như vuốt ve.', '"Nó chỉ cần thêm một giọng nói nữa."', 'Khe nứt mở ra như một con mắt.'],
      clear: ['Bụi nhìn thấy nó: một chiếc chìa khóa đỏ khổng lồ.', 'Nó không ngủ. Nó đang chờ.'],
      note: 'Thứ dưới đáy hố không phải cỗ máy. Nó là một chiếc khóa.'
    },
    {
      name: 'Vòng Thép', chapter: 'CHƯƠNG IV — KẾT THÚC?', theme: 'deep',
      goal: 30, goalEasy: 22, goalHard: 48, speed: 1.12, gap: 160, spawn: 500,
      hazards: ['meteor', 'ring', 'vortex', 'ring', 'shards', 'ring', 'satellite', 'meteor'], chance: 0.62,
      keys: false, noPipes: true, bolts: true, boss: 'rings', redThing: 0.82,
      intro: ['Những vòng thép xoay quanh chiếc khóa đỏ.', 'Chúng không chặn đường. Chúng nghiền nát.', 'Bụi phải luồn qua tâm vòng.', 'Một lần chạm là đủ để mất tất cả.'],
      clear: ['Vòng thép nứt ra từng mảnh.', 'Chiếc khóa đỏ thở mạnh hơn.'],
      note: 'Người gác cổng đầu tiên đã gục.'
    },
    {
      name: 'Hàm Răng Khoá', chapter: 'CHƯƠNG IV — KẾT THÚC?', theme: 'deep',
      goal: 32, goalEasy: 24, goalHard: 52, speed: 0.82, gap: 158, spawn: 480,
      hazards: ['shards', 'jaw', 'satellite', 'meteor', 'jaw', 'vortex', 'shards', 'jaw', 'satellite'], chance: 0.62,
      keys: false, noPipes: true, bolts: false, boss: 'jaw', redThing: 0.9,
      intro: ['Một hàm răng sắt há ra trong bóng tối.', 'Nó đớp theo nhịp thở của chiếc khóa.', 'Bụi nghe tiếng nghiến kim loại.', 'Giữ PHANH để đứng lại khi nó sáng lên.'],
      clear: ['Hàm răng gãy rời khỏi bản lề.', 'Phía sau nó là cánh cửa cuối cùng.'],
      note: 'Chiếc khóa đỏ đã lộ toàn bộ thân mình.'
    },
    {
      name: 'Lối Thoát Cuối', chapter: 'CHƯƠNG IV — KẾT THÚC?', theme: 'deep', cameo: 'oalgo',
      goal: 36, goalEasy: 26, goalHard: 58, speed: 1.28, gap: 156, spawn: 236,
      hazards: ['vortex', 'meteor', 'storm', 'satellite', 'shards', 'plasma'], chance: 0.84,
      keys: false, noPipes: true, bolts: true, redThing: 1,
      intro: ['O Algo giữ cánh cửa mở.', '"Tôi đã ở đây quá lâu. Cậu phải đi."', 'Chiếc khóa đỏ tràn qua mọi khe nứt.', 'Bụi bay về phía lỗ khóa.'],
      clear: ['Bụi chạm vào lỗ khóa lạnh buốt.', 'Cánh cửa mở ra. Chiếc khóa đỏ thức giấc.'],
      note: 'O Algo ở lại. Bụi bay vào.'
    },
    {
      name: 'Chìa Khóa Đỏ', chapter: 'CHƯƠNG IV — KẾT THÚC?', theme: 'deep', cameo: 'joe',
      goal: 0, speed: 0.85, gap: 156, spawn: 236,
      hazards: [], chance: 0,
      keys: false, noPipes: true, bolts: false, boss: 'key', redThing: 1,
      intro: ['Chìa khóa đỏ mở mắt.', 'Miệng răng cưa há ra, nuốt ánh sáng.', 'Joe lùi lại, lần đầu hoảng sợ.', 'Bụi siết chặt những kỷ vật.'],
      clear: ['Chiếc chìa khóa đỏ vỡ tan.', 'Joe bị kéo vào khoảng không phía sau cánh cửa.', 'Bụi nghe thấy tiếng thở cuối cùng.'],
      note: 'Cánh cửa đóng lại. Nhưng tiếng thở vẫn còn. — CHỜ PHẦN 3.'
    }
  ];

  // Luật chơi cơ chế đặc biệt, hiện trên thẻ chọn độ khó (P11.1).
  // Icon dùng ký hiệu hình học, không emoji (an toàn font WebView cũ).
  var MECHANIC_HINTS = {
    lowGrav:      { icon: '◇', title: 'Trọng lực yếu',       desc: 'Rơi chậm và lượn xa hơn 28%.' },
    alarmStrobe:  { icon: '!',  title: 'Báo động đỏ',         desc: '10s cuối nháy cảnh báo tăng nhịp.' },
    crosswind:    { icon: '≈',  title: 'Gió bão ngang',       desc: 'Gió đổi chiều đẩy nhẹ chim theo đợt.' },
    blackout:     { icon: '◉',  title: 'Đèn pha khoang tối',  desc: 'Tầm nhìn giới hạn trong nón đèn.' },
    driftPipes:   { icon: '↕',  title: 'Cột trượt nhịp',      desc: 'Khe cột trôi lên xuống theo sóng sin.' },
    sonar:        { icon: '○',  title: 'Sóng Sonar',          desc: 'Xung quét làm lộ vật cản phía trước.' },
    thermal:      { icon: '♨',  title: 'Dòng khí nhiệt',      desc: 'Cột khí ấm nâng nhẹ chim khi đi qua.' },
    invGravPulse: { icon: '⇅',  title: 'Đảo trọng lực',       desc: 'Có báo trước rồi đảo lực hút 2.2s.' },
    mirage:       { icon: '◌',  title: 'Ảo ảnh nhiễu',        desc: 'Bóng Keys mờ là giả, Keys sáng là thật.' },
    rhythm:       { icon: '♪',  title: 'Ba tiếng gõ',         desc: 'Tiếng 3 sập đá! Vỗ đúng nhịp nhận khiên!' },
    ring:         { icon: '◎',  title: 'Cổng thép 3D',        desc: 'Luồn qua tâm vòng, chạm vành là thua.' },
    jaw:          { icon: '■',  title: 'Phanh đĩa',           desc: 'Giữ PHANH hãm tốc. Độ khó cao hàm càng to.' },
    key:          { icon: '✦',  title: 'Boss Chìa Khoá Đỏ',   desc: 'Dẫn chìa vàng vào ổ khoá, né khe lửa.' }
  };

  function levelMechanicKey(cfg) {
    if (!cfg) return null;
    if (cfg.boss === 'key') return 'key';
    if (cfg.boss === 'jaw') return 'jaw';
    if (cfg.boss === 'rings') return 'ring';
    if (cfg.rhythm) return 'rhythm';
    return cfg.mechanic || null;
  }

  // English UI copy, keyed by the Vietnamese source text.
  // drawText() looks every string up here, so data tables stay single-language.
