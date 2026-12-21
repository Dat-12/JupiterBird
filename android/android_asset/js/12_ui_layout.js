// Jupiter Bird 2011 — 12_ui_layout (Phase 10 modularize; ex assets/index.html)
'use strict';

  function pauseRect() {
    return { x: W - 56, y: Math.max(12, SAFE_TOP + 6), w: 44, h: 44 };
  }

  // PHANH: hold-to-brake button on the jaw boss level.
  function brakeRect() {
    return { x: 20, y: FLOOR - 86, w: 56, h: 56 };
  }

  function settingsRect() {
    return pauseRect();
  }

  function skinRect() {
    var R = modeRects();
    return { x: R.journal.x + R.journal.w + 10, y: R.journal.y, w: 88, h: 40 };
  }

  function modeRects() {
    var bw = clamp(W - 48, 224, 280);
    var bx = (W - bw) / 2;
    var by = 374;
    var jGap = 10;
    var skinW = 88;
    return {
      endless: { x: bx, y: by, w: bw, h: 46 },
      story: { x: bx, y: by + 54, w: bw, h: 46 },
      daily: { x: bx, y: by + 108, w: bw, h: 46 },
      journal: { x: bx, y: by + 162, w: bw - skinW - jGap, h: 40 }
    };
  }

  function drawCoinPill(x, y, val, h) {
    h = h || 30;
    var fs = h >= 28 ? 13 : 11;
    ctx.save();
    ctx.font = '900 ' + fs + 'px "Arial Black", "Trebuchet MS", Arial, sans-serif';
    var textW = ctx.measureText(String(val)).width;
    ctx.restore();
    var pillW = Math.max(66, Math.ceil(36 + textW + 14));
    ctx.fillStyle = 'rgba(20,10,20,0.30)';
    rr(x, y, pillW, h, h / 2);
    ctx.fill();
    drawCoinIcon(x + 16, y + h / 2, h * 0.29);
    drawText(String(val), x + 28, y + h / 2, fs, '#fff3d2', 'rgba(80,36,24,0.75)', 'left');
    return pillW;
  }

  function drawModeButtons() {
    var R = modeRects();
    var e = R.endless;
    ctx.fillStyle = 'rgba(255,243,210,0.92)';
    ctx.strokeStyle = '#5a2518';
    ctx.lineWidth = 3;
    rr(e.x, e.y, e.w, e.h, 22);
    ctx.fill();
    ctx.stroke();
    drawText('VÀNH ĐAI VÔ TẬN', e.x + e.w / 2, e.y + e.h / 2, 15, '#7a3a12');

    var s = R.story;
    ctx.fillStyle = '#f6a13a';
    ctx.strokeStyle = '#5a2518';
    rr(s.x, s.y, s.w, s.h, 22);
    ctx.fill();
    ctx.stroke();
    drawText('CỐT TRUYỆN', s.x + s.w / 2, s.y + 17, 14, '#ffffff', '#7a4a12');
    var totalStars = 0;
    for (var bi = 0; bi < STORY_LEVELS.length; bi++) totalStars += storyStars[bi] || 0;
    drawText(storyEnded ? tr('ĐÃ PHÁ ĐẢO') + ' • ' + totalStars + '★'
      : tr('MÀN') + ' ' + (storyLevelIdx + 1) + '/' + STORY_LEVELS.length + ' • ' + totalStars + '★',
      s.x + s.w / 2, s.y + 33, 9, '#ffe9b0');

    var j = R.journal;
    ctx.fillStyle = 'rgba(20,10,20,0.30)';
    rr(j.x, j.y, j.w, j.h, 14);
    ctx.fill();
    drawText('NHẬT KÝ ODYSSEY', j.x + j.w / 2, j.y + j.h / 2, 10, '#fff3d2', 'rgba(80,36,24,0.7)');

    var dl = R.daily;
    ctx.fillStyle = '#5a86b8';
    ctx.strokeStyle = '#2f4f72';
    rr(dl.x, dl.y, dl.w, dl.h, 22);
    ctx.fill();
    ctx.stroke();
    drawText('THỬ THÁCH NGÀY', dl.x + dl.w / 2, dl.y + 17, 13, '#ffffff', '#2f4f72');
    var left = Math.max(0, DAILY_PLAYS - daily.plays);
    drawText(left + '/' + DAILY_PLAYS + ' ' + tr('LƯỢT CÒN LẠI') + ' • ' + daily.best + ' ★',
      dl.x + dl.w / 2, dl.y + 33, 8.5, '#dceaff');
  }

  // Tier filter pills for the skin shop (P6.2).
  function filteredSkinOrder() {
    if (!skinFilter || skinFilter === 'all') return SKIN_ORDER;
    var out = [];
    for (var i = 0; i < SKIN_ORDER.length; i++) {
      if (SKIN_TIER[SKIN_ORDER[i]] === skinFilter) out.push(SKIN_ORDER[i]);
    }
    return out;
  }

  function skinFilterTabs() {
    var pw = Math.min(W - 20, 336);
    var px = (W - pw) / 2;
    var py = (H - Math.min(H - 24, 560)) / 2;
    var keys = ['all'].concat(SKIN_TIER_ORDER);
    var gap = 5;
    var tw = (pw - 28 - gap * (keys.length - 1)) / keys.length;
    var tabs = [];
    for (var i = 0; i < keys.length; i++) {
      tabs.push({ key: keys[i], x: px + 14 + i * (tw + gap), y: py + 70, w: tw, h: 24 });
    }
    return tabs;
  }

  function skinPanelLayout() {
    var pw = Math.min(W - 20, 336);
    var ph = Math.min(H - 24, 560);
    var px = (W - pw) / 2;
    var py = (H - ph) / 2;
    var cellH = 78;
    var order = filteredSkinOrder();
    var view = { x: px + 10, y: py + 100, w: pw - 20, h: ph - 122 };
    var contentH = order.length * cellH;
    var maxScroll = Math.max(0, contentH - view.h);
    var scroll = clamp(skinScroll, 0, maxScroll);
    var entries = [];
    for (var i = 0; i < order.length; i++) {
      entries.push({
        key: order[i],
        x: view.x + 2,
        y: view.y + i * cellH - scroll + 2,
        w: view.w - 8,
        h: cellH - 10
      });
    }
    return {
      px: px, py: py, pw: pw, ph: ph, entries: entries,
      tabs: skinFilterTabs(), count: order.length,
      view: view, maxScroll: maxScroll, cellH: cellH,
      close: { x: px + pw - 40, y: py + 10, w: 30, h: 30 }
    };
  }

  function setSkinScroll(v) {
    var L = skinPanelLayout();
    skinScroll = clamp(v, 0, L.maxScroll);
  }

  function skinConfirmLayout() {
    var bw = Math.min(W - 44, 276);
    var bh = 304;
    var bx = (W - bw) / 2;
    var by = (H - bh) / 2;
    var btnGap = 12;
    var btnW = (bw - 32 - btnGap) / 2;
    var btnY = by + bh - 56;
    return {
      px: bx, py: by, pw: bw, ph: bh,
      cancel: { x: bx + 16, y: btnY, w: btnW, h: 40 },
      buy: { x: bx + 16 + btnW + btnGap, y: btnY, w: btnW, h: 40 }
    };
  }

  var fontFitCache = {};
  function fitFontSize(str, maxW, size, minSize) {
    var text = tr(str);
    var key = LANG + '|' + text + '|' + Math.round(maxW) + '|' + size + '|' + minSize;
    if (fontFitCache[key] !== undefined) return fontFitCache[key];
    var s = size;
    var prevFont = ctx.font;
    while (s > minSize) {
      ctx.font = '900 ' + s + 'px "Arial Black", "Trebuchet MS", Arial, sans-serif';
      if (ctx.measureText(text).width <= maxW) break;
      s -= 0.5;
    }
    ctx.font = prevFont;
    if (Object.keys(fontFitCache).length > 300) fontFitCache = {};
    fontFitCache[key] = s;
    return s;
  }

  function pausePanelLayout() {
    var pw = Math.min(W - 36, 296);
    var ph = 440;
    var px = (W - pw) / 2;
    var py = (H - ph) / 2;
    return {
      px: px, py: py, pw: pw, ph: ph,
      slider: { x: px + 44, y: py + 112, w: pw - 88, h: 24 },
      lang: { x: px + 30, y: py + 160, w: pw - 60, h: 40 },
      mixer: { x: px + 30, y: py + 212, w: pw - 60, h: 40 },
      graphics: { x: px + 30, y: py + 264, w: pw - 60, h: 40 },
      resume: { x: px + 30, y: py + 314, w: pw - 60, h: 44 },
      menu: { x: px + 30, y: py + 370, w: pw - 60, h: 40 }
    };
  }

  function settingsPanelLayout() {
    var pw = Math.min(W - 36, 300);
    var ph = 524;
    var px = (W - pw) / 2;
    var py = (H - ph) / 2;
    return {
      px: px, py: py, pw: pw, ph: ph,
      slider: { x: px + 44, y: py + 108, w: pw - 88, h: 24 },
      lang: { x: px + 30, y: py + 164, w: pw - 60, h: 40 },
      sounds: { x: px + 30, y: py + 216, w: pw - 60, h: 40 },
      graphics: { x: px + 30, y: py + 268, w: pw - 60, h: 40 },
      exit: { x: px + 30, y: py + 322, w: pw - 60, h: 44 },
      reset: { x: px + 30, y: py + 380, w: pw - 60, h: 40 },
      bgm: { x: px + 30, y: py + 434, w: pw - 60, h: 44 },
      close: { x: px + pw - 40, y: py + 10, w: 30, h: 30 }
    };
  }

  function languagePanelLayout() {
    var pw = Math.min(W - 60, 260);
    var rowH = 52;
    var viewRows = Math.min(LANG_OPTIONS.length, 4);
    var viewH = viewRows * rowH;
    var ph = 64 + viewH + 18;
    var px = (W - pw) / 2;
    var py = (H - ph) / 2;
    return {
      px: px, py: py, pw: pw, ph: ph, rowH: rowH,
      view: { x: px + 14, y: py + 56, w: pw - 28, h: viewH },
      close: { x: px + pw - 40, y: py + 10, w: 30, h: 30 }
    };
  }

  function languageRows() {
    var L = languagePanelLayout();
    var rows = [];
    for (var i = 0; i < LANG_OPTIONS.length; i++) {
      var y = L.view.y - langScroll + i * L.rowH;
      if (y < L.view.y + L.view.h && y + L.rowH > L.view.y) {
        rows.push({
          code: LANG_OPTIONS[i].code,
          name: LANG_OPTIONS[i].name,
          x: L.view.x + 4, y: y + 4, w: L.view.w - 8, h: L.rowH - 8
        });
      }
    }
    return rows;
  }

  function languageMaxScroll() {
    var L = languagePanelLayout();
    return Math.max(0, LANG_OPTIONS.length * L.rowH - L.view.h);
  }

  function setLanguageScroll(v) {
    langScroll = clamp(v, 0, languageMaxScroll());
  }

  function inRect(x, y, r) {
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  }

  function sliderPanelRect() {
    if (panel === 'pause') return pausePanelLayout().slider;
    if (panel === 'settings') return settingsPanelLayout().slider;
    return null;
  }

  function setVolumeFromX(lx, s) {
    volume = clamp((lx - s.x) / s.w, 0, 1);
    saveVolume();
    syncKeysAudioVolume();
    try {
      if (masterGain && audio) masterGain.gain.setValueAtTime(volume, audio.currentTime);
    } catch (e) {}
  }

  function sliderHit(lx, ly) {
    var s = sliderPanelRect();
    if (!s) return false;
    if (lx >= s.x - 16 && lx <= s.x + s.w + 16 && ly >= s.y - 22 && ly <= s.y + 34) {
      sliderActive = true;
      setVolumeFromX(lx, s);
      return true;
    }
    return false;
  }

