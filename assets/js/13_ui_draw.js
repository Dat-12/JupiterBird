// Jupiter Bird 2011 — 13_ui_draw (Phase 10 modularize; ex assets/index.html)
'use strict';

  function drawPauseButton() {
    var P = uiPalette();
    var pr = pauseRect();
    var cx = pr.x + pr.w / 2;
    var cy = pr.y + pr.h / 2;
    ctx.fillStyle = 'rgba(30,50,30,0.20)';
    ctx.beginPath();
    ctx.arc(cx, cy, 21, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = gfx.visualTheme === 'classic' ? '#36512e' : P.accentEdge;
    ctx.lineWidth = 2;
    rr(cx - 9, cy - 10, 6, 20, 2);
    ctx.fill();
    ctx.stroke();
    rr(cx + 3, cy - 10, 6, 20, 2);
    ctx.fill();
    ctx.stroke();
  }

  function drawSettingsButton() {
    var P = uiPalette();
    var pr = settingsRect();
    var cx = pr.x + pr.w / 2;
    var cy = pr.y + pr.h / 2;
    ctx.fillStyle = 'rgba(30,50,30,0.20)';
    ctx.beginPath();
    ctx.arc(cx, cy, 21, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = gfx.visualTheme === 'classic' ? '#36512e' : P.accentEdge;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 11, Math.sin(a) * 11);
      ctx.lineTo(Math.cos(a) * 15, Math.sin(a) * 15);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = gfx.visualTheme === 'classic' ? '#36512e' : P.accentEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = gfx.visualTheme === 'classic' ? '#36512e' : P.accentEdge;
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSkinButton() {
    var P = uiPalette();
    var sr = skinRect();
    var cx = sr.x + sr.w / 2;
    var cy = sr.y + sr.h / 2;

    ctx.fillStyle = 'rgba(30,50,30,0.38)';
    ctx.strokeStyle = 'rgba(255,243,210,0.55)';
    ctx.lineWidth = 2;
    rr(sr.x, sr.y, sr.w, sr.h, 14);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(sr.x + 22, cy + 2);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = gfx.visualTheme === 'classic' ? '#36512e' : P.accentEdge;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Clothes-hanger hook
    ctx.beginPath();
    ctx.arc(3, -12, 5.5, -Math.PI * 0.9, Math.PI * 0.35);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(3.6, -6.6);
    ctx.lineTo(0, -3.5);
    ctx.stroke();

    // Hanger bar and shoulders
    ctx.beginPath();
    ctx.moveTo(0, -3.5);
    ctx.lineTo(-15, 10);
    ctx.lineTo(15, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-15, 10);
    ctx.lineTo(15, 10);
    ctx.stroke();

    ctx.restore();
    drawText('SKIN', sr.x + sr.w - 24, cy, 10, '#fff3d2', 'rgba(80,36,24,0.75)');
  }

  function drawPanelCard(L) {
    var P = uiPalette();
    ctx.fillStyle = P.backdrop;
    ctx.fillRect(-20, -20, W + 40, H + 40);

    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    rr(L.px + 4, L.py + 6, L.pw, L.ph, 16);
    ctx.fill();
    ctx.fillStyle = P.panelBg;
    ctx.strokeStyle = P.panelBorder;
    ctx.lineWidth = 3;
    rr(L.px, L.py, L.pw, L.ph, 16);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = P.panelInner;
    ctx.lineWidth = 2;
    rr(L.px + 5, L.py + 5, L.pw - 10, L.ph - 10, 12);
    ctx.stroke();
  }

  function drawPanelClose(c) {
    var P = uiPalette();
    ctx.strokeStyle = P.danger;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(c.x + 8, c.y + 8);
    ctx.lineTo(c.x + c.w - 8, c.y + c.h - 8);
    ctx.moveTo(c.x + c.w - 8, c.y + 8);
    ctx.lineTo(c.x + 8, c.y + c.h - 8);
    ctx.stroke();
  }

  function drawPanelButton(b, label, color, edge, size) {
    ctx.save();
    if (uiButtonDown) {
      var bcx = b.x + b.w / 2, bcy = b.y + b.h / 2;
      ctx.translate(bcx, bcy);
      ctx.scale(0.96, 0.96);
      ctx.translate(-bcx, -bcy);
    }
    ctx.fillStyle = edge;
    rr(b.x, b.y + 3, b.w, b.h, b.h / 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.strokeStyle = edge;
    ctx.lineWidth = 3;
    rr(b.x, b.y, b.w, b.h, b.h / 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(b.x + b.h * 0.5, b.y + 5);
    ctx.lineTo(b.x + b.w - b.h * 0.5, b.y + 5);
    ctx.stroke();
    drawText(label, b.x + b.w / 2, b.y + b.h / 2, fitFontSize(label, b.w - 18, size || 13, 9), '#ffffff', edge);
    ctx.restore();
  }

  function drawFlag(code, x, y, w, h) {
    ctx.save();
    ctx.beginPath();
    rr(x, y, w, h, 2);
    ctx.clip();
    if (code === 'vi') {
      ctx.fillStyle = '#da251d';
      ctx.fillRect(x, y, w, h);
      starPath(x + w / 2, y + h / 2, h * 0.34, h * 0.14, 5);
      ctx.fillStyle = '#ffdf3a';
      ctx.fill();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#b22234';
      var stripe = h / 7;
      for (var i = 0; i < 7; i += 2) ctx.fillRect(x, y + i * stripe, w, stripe);
      ctx.fillStyle = '#3c3b6e';
      ctx.fillRect(x, y, w * 0.42, h * 0.54);
      ctx.fillStyle = '#ffffff';
      for (var r = 0; r < 2; r++) {
        for (var c = 0; c < 3; c++) {
          ctx.beginPath();
          ctx.arc(x + w * 0.1 + c * w * 0.11, y + h * 0.16 + r * h * 0.22, Math.max(0.8, h * 0.055), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(60,30,10,0.5)';
    ctx.lineWidth = 1;
    rr(x, y, w, h, 2);
    ctx.stroke();
  }

  function drawLangButton(b, color, edge) {
    var P = uiPalette();
    color = color || P.info;
    edge = edge || P.infoEdge;
    ctx.fillStyle = color;
    ctx.strokeStyle = edge;
    ctx.lineWidth = 3;
    rr(b.x, b.y, b.w, b.h, b.h / 2);
    ctx.fill();
    ctx.stroke();
    drawFlag(LANG, b.x + 12, b.y + b.h / 2 - 8, 24, 16);
    drawText('NGÔN NGỮ', b.x + 44, b.y + b.h / 2, 11, '#ffffff', edge, 'left');
    drawText(LANG === 'vi' ? 'VI' : 'EN', b.x + b.w - 14, b.y + b.h / 2, 12, '#ffffff', edge, 'right');
  }

  function drawSlider(s) {
    var P = uiPalette();
    drawText('ÂM LƯỢNG', W / 2, s.y - 26, 12, P.textSecondary);
    ctx.fillStyle = gfx.visualTheme === 'classic' ? 'rgba(120,100,60,0.25)' : 'rgba(255,255,255,0.18)';
    rr(s.x, s.y, s.w, 8, 4);
    ctx.fill();
    ctx.fillStyle = P.accent;
    rr(s.x, s.y, Math.max(4, s.w * volume), 8, 4);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = P.accentEdge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(s.x + s.w * volume, s.y + 4, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawText(Math.round(volume * 100) + '%', W / 2, s.y + 30, 11, P.textSecondary);
  }

  function drawPausePanel() {
    var P = uiPalette();
    var L = pausePanelLayout();
    drawPanelCard(L);
    drawText('TẠM DỪNG', W / 2, L.py + 36, 24, P.accent, P.accentEdge);
    var subLine = mode === 'story' && level
      ? (tr('MÀN') + ' ' + (storyPlayIdx + 1) + ' • ' +
        (level.time ? (Math.max(0, Math.ceil(levelTimer)) + 's / ' + level.time + 's')
          : (Math.min(score, level.goal || 0) + '/' + (level.goal || 0))))
      : (tr('ĐIỂM') + ' ' + score + ' • ' + tr('KỶ LỤC') + ' ' + best);
    drawText(subLine, W / 2, L.py + 62, 10, P.textSecondary);
    drawSlider(L.slider);
    drawLangButton(L.lang, P.info, P.infoEdge);
    drawPanelButton(L.mixer, 'MIXER ÂM THANH', P.accent, P.accentEdge, 12);
    drawPanelButton(L.graphics, 'ĐỒ HOẠ', P.info, P.infoEdge, 13);
    drawPanelButton(L.resume, 'TIẾP TỤC', P.primary, P.primaryEdge);
    drawPanelButton(L.menu, 'VỀ MENU CHÍNH', P.accent, P.accentEdge);
  }

  function drawSettingsPanel() {
    var P = uiPalette();
    var L = settingsPanelLayout();
    drawPanelCard(L);
    drawText('CÀI ĐẶT', W / 2, L.py + 36, 24, P.accent, P.accentEdge);
    drawPanelClose(L.close);
    drawSlider(L.slider);

    drawLangButton(L.lang, P.info, P.infoEdge);
    drawPanelButton(L.sounds, 'MIXER ÂM THANH', P.accent, P.accentEdge, 12);
    drawPanelButton(L.graphics, 'ĐỒ HOẠ', P.info, P.infoEdge, 13);
    var exitLabel = exitArmedAt > 0 && uiTime - exitArmedAt < 2.5 ? 'BẤM LẠI ĐỂ THOÁT' : 'THOÁT GAME';
    drawPanelButton(L.exit, exitLabel, P.danger, P.dangerEdge);
    var resetLabel = resetArmedAt > 0 && uiTime - resetArmedAt < 2.5 ? 'BẤM LẠI ĐỂ XOÁ' : 'XOÁ TIẾN TRÌNH';
    drawPanelButton(L.reset, resetLabel, P.muted, P.mutedEdge, 12);
    drawPanelButton(L.bgm, tr('NHẠC NỀN') + ': ' + tr(bgmOn ? 'BẬT' : 'TẮT'), P.primary, P.primaryEdge, 12);
    drawText('v' + CURRENT_VERSION, W / 2, L.py + L.ph - 16, 9, P.textSecondary);
  }


  function drawGraphicsPanel() {
    var P = uiPalette();
    var classic = gfx.visualTheme === 'classic';
    var rowBg = classic ? 'rgba(255,255,255,0.72)' : 'rgba(255,255,255,0.10)';
    var L = graphicsPanelLayout();
    drawPanelCard(L);
    drawText('ĐỒ HOẠ', W / 2, L.py + 30, 20, P.accent, P.accentEdge);
    drawPanelClose(L.close);
    if (gfx.preset === 'custom') {
      drawText('TUỲ CHỈNH', L.px + 18, L.py + 30, 9, P.gold, null, 'left');
    }
    for (var p = 0; p < L.presets.length; p++) {
      var pr = L.presets[p];
      var on = gfx.preset === pr.key;
      ctx.fillStyle = on ? (classic ? '#ffe9a8' : P.accent) : rowBg;
      ctx.strokeStyle = on ? P.panelBorder : P.panelInner;
      ctx.lineWidth = on ? 2.5 : 1.5;
      rr(pr.x, pr.y, pr.w, pr.h, 15);
      ctx.fill();
      ctx.stroke();
      drawText(GFX_PRESET_LABELS[pr.key], pr.x + pr.w / 2, pr.y + pr.h / 2, 9.5, on ? (classic ? '#5a3a1a' : '#2a1608') : P.textPrimary);
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(L.view.x, L.view.y, L.view.w, L.view.h);
    ctx.clip();
    for (var i = 0; i < L.rows.length; i++) {
      var r = L.rows[i];
      var cy = r.y + r.h / 2;
      drawText(r.label, L.view.x + 4, cy, 11, P.textPrimary, null, 'left');
      ctx.fillStyle = classic ? '#fff7dd' : 'rgba(255,255,255,0.10)';
      ctx.strokeStyle = P.panelInner;
      ctx.lineWidth = 2;
      rr(r.btn.x, r.btn.y, r.btn.w, r.btn.h, 15);
      ctx.fill();
      ctx.stroke();
      drawText(gfxOptionValueLabel(r.key), r.btn.x + r.btn.w / 2, r.btn.y + r.btn.h / 2, 10, P.textPrimary);
    }
    ctx.restore();

    if (L.maxScroll > 0) {
      var trackH = L.view.h - 12;
      var ratio = L.view.h / (GFX_ROWS.length * 40);
      var thumbH = Math.max(18, trackH * ratio);
      var thumbY = L.view.y + 6 + (trackH - thumbH) * (clamp(gfxScroll, 0, L.maxScroll) / L.maxScroll);
      ctx.fillStyle = P.panelInner;
      rr(L.view.x + L.view.w - 3, L.view.y + 6, 3, trackH, 2);
      ctx.fill();
      ctx.fillStyle = P.panelBorder;
      rr(L.view.x + L.view.w - 3, thumbY, 3, thumbH, 2);
      ctx.fill();
    }

    drawPanelButton(L.reset, 'MẶC ĐỊNH', P.muted, P.mutedEdge, 12);
    drawPanelButton(L.bgm, tr('NHẠC NỀN') + ': ' + tr(bgmOn ? 'BẬT' : 'TẮT'), P.primary, P.primaryEdge, 12);
    drawText(tr('FPS HIỆN TẠI') + ': ' + Math.round(fpsAvg || 0), L.px + L.pw - 18, L.py + L.ph - 15, 9, P.textSecondary, null, 'right');
  }

  function drawLanguagePanel() {
    var P = uiPalette();
    var classic = gfx.visualTheme === 'classic';
    var L = languagePanelLayout();
    drawPanelCard(L);
    drawText('NGÔN NGỮ', W / 2, L.py + 32, 19, P.accent, P.accentEdge);
    drawPanelClose(L.close);

    ctx.save();
    ctx.beginPath();
    ctx.rect(L.view.x, L.view.y, L.view.w, L.view.h);
    ctx.clip();
    var rows = languageRows();
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var on = LANG === r.code;
      ctx.fillStyle = on ? (classic ? '#ffe9a8' : P.accent) : (classic ? 'rgba(255,255,255,0.72)' : 'rgba(255,255,255,0.10)');
      ctx.strokeStyle = on ? P.panelBorder : P.panelInner;
      ctx.lineWidth = on ? 2.5 : 1.5;
      rr(r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      ctx.stroke();
      drawFlag(r.code, r.x + 10, r.y + r.h / 2 - 9, 27, 18);
      drawText(r.name, r.x + 48, r.y + r.h / 2, 13, on ? (classic ? '#5a3a1a' : '#2a1608') : P.textPrimary, null, 'left');
      if (on) drawText('✓', r.x + r.w - 20, r.y + r.h / 2, 15, classic ? '#c07a12' : '#2a1608');
    }
    ctx.restore();

    var maxScroll = languageMaxScroll();
    if (maxScroll > 0) {
      var trackH = L.view.h - 12;
      var thumbH = Math.max(18, trackH * L.view.h / (LANG_OPTIONS.length * L.rowH));
      var thumbY = L.view.y + 6 + (trackH - thumbH) * (langScroll / maxScroll);
      ctx.fillStyle = P.panelInner;
      rr(L.view.x + L.view.w - 3, L.view.y + 6, 3, trackH, 2);
      ctx.fill();
      ctx.fillStyle = P.panelBorder;
      rr(L.view.x + L.view.w - 3, thumbY, 3, thumbH, 2);
      ctx.fill();
    }
  }

  function dailyPanelLayout() {
    var pw = Math.min(W - 36, 300);
    var ph = 340;
    var px = (W - pw) / 2;
    var py = (H - ph) / 2;
    return {
      px: px, py: py, pw: pw, ph: ph,
      close: { x: px + pw - 40, y: py + 10, w: 30, h: 30 },
      start: { x: px + 26, y: py + ph - 86, w: pw - 52, h: 46 }
    };
  }

  function mixerPanelLayout() {
    var pw = Math.min(W - 36, 320);
    var rowH = 56;
    var rowsTop = 64;
    var totalRows = MIXER_GROUPS.length + 1; // + BGM volume row
    var ph = rowsTop + totalRows * rowH + 104;
    var px = (W - pw) / 2;
    var py = (H - ph) / 2;
    var rows = [];
    var waveW = Math.min(92, pw * 0.30);
    for (var i = 0; i < MIXER_GROUPS.length; i++) {
      var y = py + rowsTop + i * rowH;
      rows.push({
        labelY: y + 16,
        wave: { x: px + pw - 10 - waveW, y: y, w: waveW, h: 24 },
        slider: { x: px + 26, y: y + 30, w: pw - 52, h: 16 }
      });
    }
    var by = py + rowsTop + MIXER_GROUPS.length * rowH;
    var bgmRow = {
      labelY: by + 16,
      slider: { x: px + 26, y: by + 30, w: pw - 52, h: 16 }
    };
    return {
      px: px, py: py, pw: pw, ph: ph, rows: rows, bgmRow: bgmRow,
      reset: { x: px + 30, y: py + rowsTop + totalRows * rowH + 6, w: pw - 60, h: 40 },
      bgm: { x: px + 30, y: py + rowsTop + totalRows * rowH + 56, w: pw - 60, h: 40 },
      close: { x: px + pw - 40, y: py + 10, w: 30, h: 30 }
    };
  }

  function drawMixerSlider(s, val) {
    var P = uiPalette();
    var t = clamp(val / MIXER_VOL_MAX, 0, 1);
    ctx.fillStyle = gfx.visualTheme === 'classic' ? 'rgba(120,100,60,0.25)' : 'rgba(255,255,255,0.18)';
    rr(s.x, s.y, s.w, 8, 4);
    ctx.fill();
    ctx.fillStyle = P.accent;
    rr(s.x, s.y, Math.max(4, s.w * t), 8, 4);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = P.accentEdge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(s.x + s.w * t, s.y + 4, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  function drawDailyPanel() {
    var P = uiPalette();
    syncDaily();
    var L = dailyPanelLayout();
    drawPanelCard(L);
    drawText('THỬ THÁCH NGÀY', W / 2, L.py + 36, 21, P.accent, P.accentEdge);
    drawPanelClose(L.close);

    var d = new Date();
    drawText(pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear(),
      W / 2, L.py + 66, 11, P.textSecondary);

    var rowY = L.py + 112;
    var labels = ['KỶ LỤC HÔM NAY', 'CHUỖI NGÀY', 'LƯỢT CÒN LẠI'];
    var left = Math.max(0, DAILY_PLAYS - daily.plays);
    var values = [daily.best + ' ★', String(daily.streak), left + '/' + DAILY_PLAYS];
    for (var i = 0; i < 3; i++) {
      var y = rowY + i * 38;
      drawText(labels[i], L.px + 28, y, 10, P.textSecondary, null, 'left');
      drawText(values[i], L.px + L.pw - 28, y, 13, P.textPrimary, null, 'right');
      ctx.strokeStyle = P.panelInner;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(L.px + 24, y + 15);
      ctx.lineTo(L.px + L.pw - 24, y + 15);
      ctx.stroke();
    }

    if (daily.plays >= DAILY_PLAYS) {
      drawText('HẸN NGÀY MAI', W / 2, L.start.y - 24, 13, P.gold);
      drawPanelButton(L.start, 'ĐÃ HẾT LƯỢT', P.muted, P.mutedEdge, 13);
    } else {
      if (daily.plays === 0) drawText('Ván đầu mỗi ngày: +30 xu', W / 2, L.start.y - 24, 9.5, P.gold);
      else drawText('Ván đầu mỗi ngày: +30 xu', W / 2, L.start.y - 24, 8.5, P.textSecondary);
      drawPanelButton(L.start, 'CHƠI NGAY', P.primary, P.primaryEdge, 15);
    }
  }

  function drawMixerPanel() {
    var P = uiPalette();
    var classic = gfx.visualTheme === 'classic';
    var L = mixerPanelLayout();
    drawPanelCard(L);
    drawText('MIXER ÂM THANH', W / 2, L.py + 36, 20, P.accent, P.accentEdge);
    drawPanelClose(L.close);
    for (var i = 0; i < L.rows.length; i++) {
      var grp = MIXER_GROUPS[i];
      var m = mixer[grp.key];
      var row = L.rows[i];
      drawText(grp.label, L.px + 26, row.labelY, 11, P.textPrimary, null, 'left');
      drawText(Math.round(m.vol * 100) + '%', row.wave.x - 10, row.labelY, 10, P.textSecondary, null, 'right');
      var wl = m.wave === 'auto' ? 'GỐC' : m.wave.toUpperCase();
      ctx.fillStyle = classic ? '#f7ead0' : 'rgba(255,255,255,0.10)';
      ctx.strokeStyle = P.panelBorder;
      ctx.lineWidth = 2;
      rr(row.wave.x, row.wave.y, row.wave.w, row.wave.h, 12);
      ctx.fill();
      ctx.stroke();
      drawText(wl, row.wave.x + row.wave.w / 2, row.wave.y + row.wave.h / 2, 10, P.textPrimary, null);
      drawMixerSlider(row.slider, m.vol);
    }
    var br = L.bgmRow;
    drawText('NHẠC NỀN', L.px + 26, br.labelY, 11, P.textPrimary, null, 'left');
    drawText(Math.round(bgmVol * 100) + '%', L.px + L.pw - 26, br.labelY, 10, P.textSecondary, null, 'right');
    drawMixerSlider(br.slider, bgmVol);
    drawPanelButton(L.reset, 'MẶC ĐỊNH', P.muted, P.mutedEdge, 12);
  }

  function setMixerVolFromX(lx) {
    var L = mixerPanelLayout();
    if (mixerSliderRow === MIXER_GROUPS.length) {
      var bs = L.bgmRow.slider;
      bgmVol = clamp((lx - bs.x) / bs.w, 0, 1) * MIXER_VOL_MAX;
      saveBgm();
      updateBgm();
      return;
    }
    var s = L.rows[mixerSliderRow].slider;
    mixer[MIXER_GROUPS[mixerSliderRow].key].vol = clamp((lx - s.x) / s.w, 0, 1) * MIXER_VOL_MAX;
    saveMixer();
    syncKeysAudioVolume();
  }

  function mixerSliderHit(lx, ly) {
    var L = mixerPanelLayout();
    for (var i = 0; i < L.rows.length; i++) {
      var s = L.rows[i].slider;
      if (lx >= s.x - 16 && lx <= s.x + s.w + 16 && ly >= s.y - 12 && ly <= s.y + 28) {
        mixerSliderRow = i;
        sliderActive = true;
        setMixerVolFromX(lx);
        return true;
      }
    }
    var bs = L.bgmRow.slider;
    if (lx >= bs.x - 16 && lx <= bs.x + bs.w + 16 && ly >= bs.y - 12 && ly <= bs.y + 28) {
      mixerSliderRow = MIXER_GROUPS.length;
      sliderActive = true;
      setMixerVolFromX(lx);
      return true;
    }
    return false;
  }

  function playMixerPreview(key) {
    ensureAudio();
    var freq = key === 'flap' ? 640 : key === 'reward' ? 880 : key === 'power' ? 1100
      : key === 'hazard' ? 440 : key === 'crash' ? 180 : 300;
    tone(freq, 0.12, 'square', 0.06, freq * 1.15, key);
  }

  function sliderReleaseTone() {
    if (panel === 'mixer' && mixerSliderRow >= 0) {
      if (mixerSliderRow < MIXER_GROUPS.length) playMixerPreview(MIXER_GROUPS[mixerSliderRow].key);
      else ensureAudio(); // BGM slider: volume is heard live, no group preview to play
    } else {
      ensureAudio();
      tone(660, 0.1, 'square', 0.05);
    }
  }

  function cycleMixerWave(i) {
    var g = MIXER_GROUPS[i].key;
    var idx = MIXER_WAVES.indexOf(mixer[g].wave);
    mixer[g].wave = MIXER_WAVES[(idx + 1) % MIXER_WAVES.length];
    saveMixer();
    playMixerPreview(g);
  }

  function resetMixer() {
    mixer = defaultMixer();
    bgmVol = 1;
    saveMixer();
    saveBgm();
    updateBgm();
  }

  function skinInfoRect(e) {
    return { x: e.x + e.w - 26, y: e.y + 2, w: 24, h: 24 };
  }

  function drawMysteryPreview(key, cx, cy, r) {
    ensureSkinPreviews();
    var tier = (typeof skinTierInfo === 'function') ? skinTierInfo(key) : { color: '#a3aec2', edge: '#4f5869', glow: 'rgba(163,174,194,0.4)' };
    var t = uiTime || time || 0;
    var pulse = 0.65 + 0.35 * Math.sin(t * 3.4);

    // 1. Nền tròn sâu + aura theo bậc màu
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    var bg = ctx.createRadialGradient(cx, cy - r * 0.25, 2, cx, cy, r * 1.15);
    bg.addColorStop(0, '#1c1630');
    bg.addColorStop(0.65, '#0c0916');
    bg.addColorStop(1, '#06040b');
    ctx.fillStyle = bg;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // 2. Vòng hào quang bậc màu thở nhịp sau lưng dáng chim
    var aura = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 0.95);
    aura.addColorStop(0, tier.glow || 'rgba(192,108,255,0.45)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.55 + 0.35 * pulse;
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.95, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // 3. Rim silhouette (vẽ lệch 4 hướng nhẹ màu tier để tạo viền bí ẩn mơ hồ)
    var sil = skinSilhouetteLayers[key];
    var sz = r * 1.95;
    if (sil) {
      ctx.globalAlpha = 0.42 + 0.22 * pulse;
      for (var d = 0; d < 4; d++) {
        var ang = d * Math.PI / 2 + t * 0.45;
        ctx.drawImage(sil, cx - sz / 2 + Math.cos(ang) * 1.8, cy - sz / 2 + Math.sin(ang) * 1.8, sz, sz);
      }
      ctx.globalAlpha = 0.94;
      ctx.drawImage(sil, cx - sz / 2, cy - sz / 2, sz, sz);
    }

    // 4. Lớp sương mù xoáy nhẹ phía trước (thấy dáng mờ, không rõ chi tiết)
    for (var fi = 0; fi < 3; fi++) {
      var fx = cx + Math.sin(t * (0.9 + fi * 0.35) + fi * 2.1) * r * 0.42;
      var fy = cy + Math.cos(t * (0.7 + fi * 0.3) + fi * 1.7) * r * 0.28 + r * 0.12;
      var fog = ctx.createRadialGradient(fx, fy, 1, fx, fy, r * 0.65);
      fog.addColorStop(0, 'rgba(210,205,235,0.16)');
      fog.addColorStop(1, 'rgba(10,8,20,0)');
      ctx.fillStyle = fog;
      ctx.beginPath();
      ctx.arc(fx, fy, r * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Vệt sáng chéo quét qua + dấu "?" bán trong suốt
    var sweepX = cx - r * 1.6 + ((t * 0.55) % 1) * (r * 3.2);
    var sweep = ctx.createLinearGradient(sweepX - 10, cy - r, sweepX + 10, cy + r);
    sweep.addColorStop(0, 'rgba(255,255,255,0)');
    sweep.addColorStop(0.5, 'rgba(255,255,255,0.14)');
    sweep.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sweep;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    ctx.globalAlpha = 0.42 + 0.18 * pulse;
    drawText('?', cx, cy + 2, Math.round(r * 0.92), tier.color, 'rgba(0,0,0,0.75)');
    ctx.restore();

    // 6. Viền kép ngoài theo bậc màu
    ctx.save();
    ctx.strokeStyle = tier.color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 3.5, t * 0.6, t * 0.6 + Math.PI * 1.3);
    ctx.stroke();
    ctx.restore();
  }

  function drawSkinConfirm(L) {
    var P = uiPalette();
    ensureSkinPreviews();
    var key = confirmSkin;
    var tier = skinTierInfo(key);
    drawPanelCard(L);
    // Soft tier-tinted border over the standard card (P6.4).
    ctx.strokeStyle = tier.glow;
    ctx.lineWidth = 2;
    rr(L.px + 1.5, L.py + 1.5, L.pw - 3, L.ph - 3, 14);
    ctx.stroke();
    drawText(tr('XÁC NHẬN MUA'), W / 2, L.py + 26, 17, P.accent, P.accentEdge);

    var pvx = W / 2;
    var pvy = L.py + 72;
    if (owned[key]) {
      ctx.fillStyle = '#0d0a08';
      ctx.beginPath();
      ctx.arc(pvx, pvy, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = P.panelBorder;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      if (skinPreviewLayers[key]) {
        ctx.drawImage(skinPreviewLayers[key], pvx - 26, pvy - 26, 52, 52);
      }
    } else {
      drawMysteryPreview(key, pvx, pvy, 28);
    }

    var name = SKIN_NAMES[key] || key;
    drawText(name, W / 2, L.py + 112, fitFontSize(name, L.pw - 36, 15, 9), P.textPrimary);
    // Rarity badge right under the name (P6.4).
    drawText(tr(tier.label), W / 2, L.py + 128, 9, tier.color);

    var price = SKIN_PRICES[key] || 0;
    var after = coins - price;
    var rowX = L.px + 24;
    var valX = L.px + L.pw - 24;
    var rows = [
      { label: 'GIÁ', val: String(price), color: P.gold, coin: true },
      { label: 'XU HIỆN CÓ', val: String(coins), color: P.gold, coin: true },
      { label: 'SAU KHI MUA', val: String(after), color: after >= 0 ? P.primary : P.danger, coin: false }
    ];
    for (var i = 0; i < rows.length; i++) {
      var ry = L.py + 146 + i * 18;
      drawText(tr(rows[i].label), rowX, ry, 10, P.textSecondary, null, 'left');
      if (rows[i].coin) {
        ctx.save();
        ctx.font = '900 11px "Arial Black", "Trebuchet MS", Arial, sans-serif';
        var tw = ctx.measureText(tr(rows[i].val)).width;
        ctx.restore();
        drawCoinIcon(valX - tw - 12, ry, 6);
        drawText(rows[i].val, valX, ry, 11, rows[i].color, null, 'right');
      } else {
        drawText(rows[i].val, valX, ry, 11, rows[i].color, null, 'right');
      }
    }

    var perk = SKIN_INFO[key]
      ? (tr(SKIN_INFO[key][0]) + ' ' + tr(SKIN_INFO[key][1]))
      : (tr('Skin trang trí,') + ' ' + tr('không có nội tại.'));
    var plines = wrapText(perk, L.pw - 36, 9);
    for (var pl = 0; pl < plines.length && pl < 2; pl++) {
      drawText(plines[pl], W / 2, L.py + 206 + pl * 13, 9, P.textSecondary);
    }

    drawPanelButton(L.cancel, 'HỦY', P.muted, P.mutedEdge, 13);
    if (after >= 0) {
      drawPanelButton(L.buy, 'MUA', P.primary, P.primaryEdge, 13);
    } else {
      drawPanelButton(L.buy, 'MUA', P.muted, P.mutedEdge, 13);
    }
  }

  function drawSkinPanel() {
    var P = uiPalette();
    var classic = gfx.visualTheme === 'classic';
    ensureSkinPreviews();
    var L = skinPanelLayout();
    drawPanelCard(L);
    drawText('CHỌN SKIN', W / 2, L.py + 30, 19, P.accent, P.accentEdge);
    drawPanelClose(L.close);

    var openedCount = 0;
    for (var oi = 0; oi < SKIN_ORDER.length; oi++) if (owned[SKIN_ORDER[oi]]) openedCount++;
    drawCoinPill(L.px + 14, L.py + 42, coins, 24);
    drawText(openedCount + '/' + SKIN_ORDER.length, L.px + L.pw - 16, L.py + 54, 9, P.textSecondary, null, 'right');

    // Tier filter tabs (P6.2): "All" pill + one colored dot per rarity tier.
    for (var tb = 0; tb < L.tabs.length; tb++) {
      var t = L.tabs[tb];
      var tActive = skinFilter === t.key;
      ctx.fillStyle = tActive ? (classic ? '#ffe9a8' : 'rgba(255,159,67,0.25)') : 'rgba(255,255,255,0.07)';
      ctx.strokeStyle = tActive && t.key !== 'all' ? (SKIN_TIERS[t.key] || SKIN_TIERS.common).color : (tActive ? P.accent : P.panelInner);
      ctx.lineWidth = tActive ? 2 : 1.2;
      rr(t.x, t.y, t.w, t.h, 12);
      ctx.fill();
      ctx.stroke();
      if (t.key === 'all') {
        drawText(tr('TẤT CẢ'), t.x + t.w / 2, t.y + t.h / 2 + 1, 8, tActive ? P.textPrimary : P.textSecondary);
      } else {
        ctx.fillStyle = (SKIN_TIERS[t.key] || SKIN_TIERS.common).color;
        ctx.beginPath();
        ctx.arc(t.x + t.w / 2, t.y + t.h / 2, 5.5, 0, Math.PI * 2);
        ctx.fill();
        if (tActive) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(L.view.x, L.view.y, L.view.w, L.view.h);
    ctx.clip();
    for (var i = 0; i < L.entries.length; i++) {
      var e = L.entries[i];
      var key = e.key;
      var selected = skin === key;
      var unlocked = !!owned[key];
      var price = SKIN_PRICES[key] || 0;

      var tier = skinTierInfo(key);
      ctx.fillStyle = selected ? (classic ? '#ffe9a8' : tier.bg) : (classic ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.08)');
      ctx.strokeStyle = selected ? tier.color : P.panelInner;
      ctx.lineWidth = selected ? 3 : 1.5;
      rr(e.x, e.y, e.w, e.h, 10);
      ctx.fill();
      ctx.stroke();
      // Tier accent stripe on the left edge (P6.3).
      ctx.fillStyle = tier.color;
      rr(e.x + 1, e.y + 6, 3.5, e.h - 12, 2);
      ctx.fill();

      var pvx = e.x + 30;
      var pvy = e.y + e.h / 2;
      if (unlocked) {
        ctx.fillStyle = tier.glow;
        ctx.beginPath();
        ctx.arc(pvx, pvy, 25, 0, Math.PI * 2);
        ctx.fill();
        var layer = skinPreviewLayers[key];
        if (layer) {
          ctx.drawImage(layer, pvx - 21, pvy - 21, 42, 42);
        }
      } else {
        drawMysteryPreview(key, pvx, pvy, 21);
      }

      var tx = e.x + 56;
      var sName = SKIN_NAMES[key] || key;
      drawText(sName, tx, e.y + 26, fitFontSize(sName, e.w - 64, 11.5, 9), P.textPrimary, null, 'left');
      if (!unlocked) {
        drawCoinIcon(tx + 7, e.y + 50, 6);
        drawText(String(price), tx + 17, e.y + 50, 11, P.gold, null, 'left');
      } else if (selected) {
        drawText('ĐANG DÙNG', tx, e.y + 50, 9, P.gold, null, 'left');
      } else {
        drawText('ĐÃ MỞ', tx, e.y + 50, 9, P.primary, null, 'left');
      }
      // Rarity badge aligned with the price row (P6.3).
      drawText(tr(tier.label), e.x + e.w - 30, e.y + 50, 8, tier.color, null, 'right');

      // Perk badge in the top-right corner, clear of the preview.
      var ir = skinInfoRect(e);
      var icx = ir.x + ir.w / 2;
      var icy = ir.y + ir.h / 2;
      ctx.fillStyle = classic ? '#fff7dd' : P.panelBg;
      ctx.strokeStyle = P.panelBorder;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(icx, icy, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawText('?', icx, icy + 1, 10, P.textPrimary);
    }
    ctx.restore();

    if (L.maxScroll > 0) {
      var trackH = L.view.h - 12;
      var ratio = L.view.h / (L.count * L.cellH);
      var thumbH = Math.max(24, trackH * ratio);
      var thumbY = L.view.y + 6 + (trackH - thumbH) * (clamp(skinScroll, 0, L.maxScroll) / L.maxScroll);
      ctx.fillStyle = P.panelInner;
      rr(L.view.x + L.view.w - 3, L.view.y + 6, 3, trackH, 2);
      ctx.fill();
      ctx.fillStyle = P.panelBorder;
      rr(L.view.x + L.view.w - 3, thumbY, 3, thumbH, 2);
      ctx.fill();
    }

    if (infoFor) {
      var lines = SKIN_INFO[infoFor] || ['Skin trang trí,', 'không có nội tại.'];
      var bw = Math.min(W - 60, 250);
      var bh = 78 + lines.length * 16;
      var bx = (W - bw) / 2;
      var by = (H - bh) / 2;
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(-20, -20, W + 40, H + 40);
      ctx.fillStyle = classic ? '#fff7dd' : P.panelBg;
      ctx.strokeStyle = P.panelBorder;
      ctx.lineWidth = 2;
      rr(bx, by, bw, bh, 12);
      ctx.fill();
      ctx.stroke();
      var iTitle = SKIN_NAMES[infoFor] || infoFor;
      drawText(iTitle, W / 2, by + 22, fitFontSize(iTitle, bw - 48, 14, 9), P.accent);
      // Tier badge under the popup title (P6.4).
      drawText(tr(skinTierInfo(infoFor).label), W / 2, by + 38, 9, skinTierInfo(infoFor).color);
      var icr = { x: bx + bw - 34, y: by + 6, w: 28, h: 28 };
      drawPanelClose(icr);
      for (var li = 0; li < lines.length; li++) {
        drawText(lines[li], W / 2, by + 56 + li * 16, 10, P.textPrimary);
      }
      drawText('Nhấn để đóng', W / 2, by + bh - 14, 9, P.textSecondary);
    }

    if (confirmSkin) drawSkinConfirm(skinConfirmLayout());
  }

  function selectSkin(name) {
    if (!skins[name] || !owned[name]) return;
    skin = name;
    saveSkin();
    rebuildBirdLayers();
    ensureAudio();
    tone(800, 0.06, 'square', 0.04, 1600);
  }

  function buySkin(name) {
    if (!skins[name]) return false;
    if (owned[name]) {
      selectSkin(name);
      return true;
    }
    var price = SKIN_PRICES[name] || 0;
    if (coins < price) {
      showToast('THIẾU XU', '#ff9a86');
      return false;
    }
    coins -= price;
    owned[name] = true;
    saveCoins();
    saveOwned();
    selectSkin(name);
    sfxPower();
    return true;
  }

  function resetProgress() {
    best = 0;
    coins = 0;
    owned = { 'default': true };
    skin = 'default';
    storyLevelIdx = 0;
    storyPlayIdx = 0;
    storyDiff = 'normal';
    storyStars = {};
    storyEnded = false;
    daily = { date: '', best: 0, plays: 0, streak: 0, last: '' };
    dailyRng = null;
    saveBest();
    saveCoins();
    saveOwned();
    saveSkin();
    saveStory();
    saveStars();
    saveStoryEnd();
    saveDaily();
    rebuildBirdLayers();
    exitArmedAt = 0;
    resetArmedAt = 0;
    showToast('ĐÃ XOÁ TIẾN TRÌNH', '#ffd36b');
  }

  function exitGame() {
    try {
      if (window.Android && window.Android.exitGame) {
        window.Android.exitGame();
        return;
      }
    } catch (e) {}
    try { window.close(); } catch (e) {}
  }

  function drawReady() {
    var titleSize = Math.min(42, W * 0.125);

    drawText('JUPITER', W / 2, 112, titleSize, '#ffe9b0', '#5a2518');
    drawText('BIRD 2011', W / 2, 158, titleSize, '#ffe9b0', '#5a2518');

    if (best > 0) {
      drawText(tr('KỶ LỤC') + ' ' + best, W / 2, 198, 14, '#fff3d2', 'rgba(80,36,24,0.75)');
    }

    var pillY = Math.max(12, SAFE_TOP + 6);
    drawCoinPill(12, pillY, coins, 30);

    var bob = Math.sin(time * 3.2) * 8;
    var wing = Math.sin(time * 7) * 0.55;
    drawBird(W / 2, 290 + bob, 0, wing);

    drawModeButtons();

    drawText('Tránh cột bão • Đừng để khoá bắt!', W / 2, FLOOR - 26, 13, '#fff3d2', 'rgba(80,36,24,0.75)');
  }

  function drawBossMiniBar(label) {
    var topOff = SAFE_TOP * 0.65;
    var bw = Math.min(W - 110, 200);
    var bx = (W - bw) / 2;
    var by = 142 + topOff;
    var bh = 8;
    var goal = Math.max(1, (level && level.goal) || 1);
    var frac = clamp(score / goal, 0, 1);
    drawText(label, W / 2, by - 8, 8.5, '#ffe9b0', 'rgba(60,30,20,0.6)');
    ctx.fillStyle = 'rgba(10,6,14,0.65)';
    rr(bx - 2, by - 2, bw + 4, bh + 4, 5);
    ctx.fill();
    ctx.fillStyle = frac > 0.75 ? '#ff5c6c' : (frac > 0.4 ? '#ff9f43' : '#3dd68c');
    rr(bx, by, Math.max(3, bw * frac), bh, 4);
    ctx.fill();
  }

  function drawPlayingHUD() {
    var P = uiPalette();
    var topOff = SAFE_TOP * 0.65;
    if (mode === 'story' && level) {
      var d = DIFFICULTIES[level.diff] || DIFFICULTIES.normal;
      drawText(level.chapter, W / 2, 46 + topOff, 9, 'rgba(255,233,176,0.8)', 'rgba(60,30,20,0.6)');
      drawText(tr('MÀN') + ' ' + (storyPlayIdx + 1) + '/' + STORY_LEVELS.length + '  •  ' + tr(d.label),
        W / 2, 68 + topOff, 14, '#ffe9b0', gfx.visualTheme === 'classic' ? '#4c6b3a' : P.accentEdge);
      if (level.time) {
        var secs = Math.max(0, Math.ceil(levelTimer));
        drawText('00:' + (secs < 10 ? '0' : '') + secs, W / 2, 106 + topOff, 34, '#ffffff', '#7a2a1a');
      } else if (level.boss !== 'key') {
        drawText(Math.min(score, level.goal) + '/' + level.goal + (level.noPipes ? '  ' + tr('HIỂM HỌA') : ' ' + tr('ỐNG')),
          W / 2, 106 + topOff, 26, '#ffffff', gfx.visualTheme === 'classic' ? '#4c6b3a' : P.accentEdge);
      }
      if (level.boss === 'rings' || level.boss === 'jaw') {
        drawBossMiniBar(level.boss === 'rings' ? 'VÒNG THÉP' : 'HÀM RĂNG');
      }
      if (level.boss === 'key' && !bossDefeated) {
        // A wide boss health bar with one notch per HP.
        var bw = Math.min(W - 92, 236);
        var bx = (W - bw) / 2;
        var by = 96 + topOff;
        var bh = 22;
        var bossP2 = bossHP > 0 && bossHP <= Math.ceil(bossMaxHP * 0.5);
        drawText(tr('CHÌA KHÓA ĐỎ'), W / 2, by - 12, 12, '#ffb3a0', 'rgba(60,10,10,0.7)');
        ctx.fillStyle = 'rgba(24,4,8,0.8)';
        rr(bx - 3, by - 3, bw + 6, bh + 6, 9);
        ctx.fill();
        ctx.strokeStyle = '#2a0608';
        ctx.lineWidth = 2;
        rr(bx - 3, by - 3, bw + 6, bh + 6, 9);
        ctx.stroke();
        if (bossHP > 0) {
          if (!cachedBossHpGrad || cachedBossHpY !== by) {
            cachedBossHpY = by;
            cachedBossHpGrad = ctx.createLinearGradient(0, by, 0, by + bh);
            cachedBossHpGrad.addColorStop(0, '#ff8a6b');
            cachedBossHpGrad.addColorStop(0.5, '#d6182c');
            cachedBossHpGrad.addColorStop(1, '#7a0d1a');
          }
          ctx.fillStyle = cachedBossHpGrad;
          rr(bx, by, Math.max(3, bw * bossHP / bossMaxHP), bh, 7);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,240,210,0.28)';
          rr(bx + 3, by + 3, Math.max(2, bw * bossHP / bossMaxHP - 6), 4, 2);
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(30,2,6,0.65)';
        ctx.lineWidth = 1.5;
        for (var notch = 1; notch < bossMaxHP; notch++) {
          var nx = bx + bw * notch / bossMaxHP;
          ctx.beginPath();
          ctx.moveTo(nx, by + 1);
          ctx.lineTo(nx, by + bh - 1);
          ctx.stroke();
        }
        if (bossP2) {
          ctx.strokeStyle = '#ff3b4a';
          ctx.lineWidth = 2.5;
          rr(bx - 3, by - 3, bw + 6, bh + 6, 9);
          ctx.stroke();
          drawText('☠', bx - 16, by + bh / 2, 14, '#ff8a6b', 'rgba(60,10,10,0.8)');
        }
        drawText(bossHP + '/' + bossMaxHP, W / 2, by + bh / 2, 12, '#fff3d2', 'rgba(60,10,10,0.8)');
        if (bossKey && bossKey.state === 'held') {
          drawText(tr('MANG CHÌA ĐẾN Ổ KHÓA!'), W / 2, by + bh + 18, 11, '#ffd75e', 'rgba(60,10,10,0.6)');
        } else if (!bossKeyholes.length && bossDeathT === 0) {
          drawText(tr('CHÌA KHOÁ VÀNG') + ': ' + Math.max(0, Math.ceil(bossKeyWait)) + 's',
            W / 2, by + bh + 18, 11, '#e8b53f', 'rgba(60,10,10,0.6)');
        }
      }
      if (keysActive()) {
        if (outroT === 0 && introDone()) drawChaseMeter();
      } else {
        drawStaminaBar();
      }
      drawRhythmPips();
      drawBrakeButton();
      var ppy = Math.max(10, SAFE_TOP + 6);
      drawCoinPill(12, ppy, coins, 28);
      return;
    }
    drawText(String(score), W / 2, 82 + topOff, 46, '#ffffff', gfx.visualTheme === 'classic' ? '#4c6b3a' : P.accentEdge);
    drawChaseMeter();
    var eppy = Math.max(10, SAFE_TOP + 6);
    drawCoinPill(12, eppy, coins, 28);
  }

  function deadPanelDelay() { return deathReason === 'caught' ? 1.5 : 0.55; }
  function deadRetryDelay() { return deathReason === 'caught' ? 1.9 : 0.85; }

  function deadActionRects() {
    var pw = Math.min(W - 36, 306);
    var px = (W - pw) / 2;
    var py = H * 0.27;
    var ph = 252;
    if (mode === 'story') {
      var gw = (pw - 10) / 2;
      return {
        levels: { x: px, y: py + ph + 12, w: gw, h: 44 },
        menu: { x: px + gw + 10, y: py + ph + 12, w: gw, h: 44 }
      };
    }
    return { menu: { x: W / 2 - 90, y: py + ph + 16, w: 180, h: 44 } };
  }

  function deadMenuRect() {
    return deadActionRects().menu;
  }

  function drawDeadPanel() {
    var P = uiPalette();
    var classic = gfx.visualTheme === 'classic';
    var t = time - deadAt - deadPanelDelay();
    if (t < 0) return;
    var k = clamp(t / 0.3, 0, 1);
    k = 1 - Math.pow(1 - k, 3);

    var pw = Math.min(W - 36, 306);
    var ph = 252;
    var px = (W - pw) / 2;
    var py = H * 0.27;

    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(W / 2, py + ph / 2);
    ctx.scale(0.88 + 0.12 * k, 0.88 + 0.12 * k);
    ctx.translate(-W / 2, -(py + ph / 2));

    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    rr(px + 4, py + 6, pw, ph, 16);
    ctx.fill();

    ctx.fillStyle = P.panelBg;
    ctx.strokeStyle = P.panelBorder;
    ctx.lineWidth = 3;
    rr(px, py, pw, ph, 16);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = P.panelInner;
    ctx.lineWidth = 2;
    rr(px + 5, py + 5, pw - 10, ph - 10, 12);
    ctx.stroke();

    drawText(mode === 'story' ? tr('MÀN') + ' ' + (storyPlayIdx + 1) + ' ' + tr('THẤT BẠI')
      : (mode === 'daily' ? tr('THỬ THÁCH NGÀY') : 'GAME OVER'),
      W / 2, py + 38, mode === 'story' ? 22 : (mode === 'daily' ? 22 : 28), P.accent, P.accentEdge);
    drawText(deathReason === 'faint' ? 'Chim ngất xỉu vì kiệt sức!'
      : (deathReason === 'ground' ? 'Chim rơi vào mây bão!'
        : (deathReason === 'lethal' ? 'Chim trúng bẫy thép!' : 'Bầy khoá đã bắt được chim!')),
      W / 2, py + 63, 11, P.textSecondary);

    ctx.strokeStyle = P.panelInner;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(px + 22, py + 80);
    ctx.lineTo(px + pw - 22, py + 80);
    ctx.stroke();

    var numStroke = classic ? '#5a4a2a' : 'rgba(6,3,16,0.85)';
    var mr = Math.min(36, pw * 0.12);
    var mcx = px + 66;
    var mcy = py + 132;
    if (mode === 'story' && level) {
      drawText('MÀN', px + 60, py + 116, 12, P.textSecondary);
      drawText(String(storyPlayIdx + 1), px + 60, py + 144, 30, P.textPrimary, numStroke);
      var rx2 = px + pw - 76;
      if (level.time) {
        drawText('THỜI GIAN', rx2, py + 100, 12, P.textSecondary);
        drawText(Math.max(0, Math.ceil(levelTimer)) + 's', rx2, py + 128, 24, P.textPrimary, numStroke);
      } else {
        drawText('TIẾN ĐỘ', rx2, py + 100, 12, P.textSecondary);
        drawText(Math.min(score, level.goal || 0) + '/' + (level.goal || 0), rx2, py + 128, 24, P.textPrimary, numStroke);
      }
      drawText(level.name, W / 2, py + 176, 10, P.textSecondary);
      var diffLabel = (DIFFICULTIES[level.diff] || DIFFICULTIES.normal).label;
      drawText(tr('ĐỘ KHÓ') + ': ' + tr(diffLabel), W / 2, py + 196, 10, P.textSecondary);
      drawCoinIcon(W / 2 - 14, py + 212, 5);
      drawText('+' + runCoins, W / 2 + 4, py + 212, 10, P.gold, null, 'left');
    } else if (mode === 'daily') {
      drawMedal(mcx, mcy, mr, score);

      var dx2 = px + pw - 76;
      drawText(tr('ĐIỂM'), dx2, py + 100, 12, P.textSecondary);
      drawText(String(score), dx2, py + 128, 30, P.textPrimary, numStroke);
      drawText(tr('KỶ LỤC NGÀY'), dx2, py + 170, 10, P.textSecondary);
      drawText(String(daily.best), dx2, py + 198, 24, P.textPrimary, numStroke);
    } else {
      // Endless / boss runs show the score medal too (B13).
      drawMedal(mcx, mcy, mr, score);

      var rx = px + pw - 76;
      drawText(tr('ĐIỂM'), rx, py + 100, 12, P.textSecondary);
      drawText(String(score), rx, py + 128, 30, P.textPrimary, numStroke);
      drawText(tr('KỶ LỤC'), rx, py + 170, 12, P.textSecondary);
      drawText(String(best), rx, py + 198, 24, P.textPrimary, numStroke);
    }

    var dailyOut = mode === 'daily' && daily.plays >= DAILY_PLAYS;
    var a = 0.82 + 0.18 * Math.sin(time * 4.5);
    if (dailyOut) {
      // Out of daily plays: dim retry, point the player back to the menu (B20).
      ctx.globalAlpha = k * 0.75;
      drawText('HẾT LƯỢT — VỀ MENU CHỜ NGÀY MAI', W / 2, py + ph - 25, 10, P.textPrimary, numStroke);
    } else {
      ctx.globalAlpha = k * a;
      var retryText = mode === 'story' ? 'THỬ LẠI MÀN NÀY'
        : (mode === 'daily' ? 'CHƠI LẠI' : tr('CHẠM ĐỂ CHƠI LẠI'));
      ctx.fillStyle = classic ? 'rgba(90,58,26,0.82)' : 'rgba(255,159,67,0.22)';
      rr(W / 2 - 92, py + ph - 39, 184, 26, 13);
      ctx.fill();
      ctx.strokeStyle = P.accent;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      drawText(retryText, W / 2, py + ph - 25, 13, '#ffffff', P.accentEdge);
    }

    ctx.globalAlpha = k;
    var AR = deadActionRects();
    function drawDeadBtn(r, label, primary) {
      drawPanelButton(r, label, primary ? P.accent : P.muted, primary ? P.accentEdge : P.mutedEdge, 13);
    }
    if (AR.levels) drawDeadBtn(AR.levels, 'CHỌN MÀN', false);
    drawDeadBtn(AR.menu, 'QUAY VỀ MENU', true);
    ctx.restore();
  }

  function journalEntries() {
    var arr = [];
    for (var i = 0; i < STORY_LEVELS.length; i++) {
      if (!STORY_LEVELS[i].artifact) continue;
      if (storyStars[i] || i < storyLevelIdx) arr.push(STORY_LEVELS[i].artifact);
    }
    return arr;
  }

  function drawStarIcon(cx, cy, r, filled, color, edge) {
    starPath(cx, cy, r, r * 0.45, 5);
    if (filled) {
      ctx.fillStyle = color || '#ffd75e';
      ctx.fill();
      ctx.strokeStyle = edge || '#9a6a12';
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fill();
      ctx.strokeStyle = edge || 'rgba(170,145,90,0.5)';
    }
    ctx.lineWidth = Math.max(1, r * 0.16);
    ctx.stroke();
  }

  function truncName(name, max) {
    return name.length > max ? name.slice(0, max - 1) + '…' : name;
  }

  function levelSelectLayout() {
    var cols = 2;
    var gap = 6;
    var cellH = 48;
    var rowsGap = gap;
    var pw = Math.min(W - 20, 344);
    var ph = Math.min(H - 24, 640);
    var px = (W - pw) / 2;
    var py = (H - ph) / 2;
    var cw = (pw - 26 - gap) / cols;
    var view = { x: px + 6, y: py + 84, w: pw - 12, h: ph - 102 };
    var items = [];
    var cursor = 0, col = 0, lastCh = null;
    for (var i = 0; i < STORY_LEVELS.length; i++) {
      var ch = STORY_LEVELS[i].chapter;
      if (ch !== lastCh) {
        if (col > 0) { cursor += cellH + rowsGap; col = 0; }
        items.push({ header: true, label: ch, idx: i, y0: cursor, h: 24 });
        cursor += 24;
        lastCh = ch;
      }
      items.push({ idx: i, col: col, y0: cursor });
      col++;
      if (col >= cols) { cursor += cellH + rowsGap; col = 0; }
    }
    if (col > 0) cursor += cellH;
    var contentH = cursor;
    var maxScroll = Math.max(0, contentH - view.h);
    var scroll = clamp(levelScroll, 0, maxScroll);
    var cells = [];
    var headers = [];
    for (var k = 0; k < items.length; k++) {
      var it = items[k];
      if (it.header) {
        headers.push({ label: it.label, idx: it.idx, x: view.x + 4, y: view.y + it.y0 - scroll, w: view.w - 8, h: it.h });
      } else {
        cells.push({
          idx: it.idx,
          x: px + 13 + it.col * (cw + gap),
          y: view.y + it.y0 - scroll,
          w: cw,
          h: cellH
        });
      }
    }
    return {
      px: px, py: py, pw: pw, ph: ph, cells: cells, headers: headers,
      view: view, maxScroll: maxScroll, rowH: cellH + rowsGap,
      close: { x: px + pw - 38, y: py + 8, w: 30, h: 30 }
    };
  }

  function setLevelScroll(v) {
    var L = levelSelectLayout();
    levelScroll = clamp(v, 0, L.maxScroll);
  }

  function drawLockIcon(cx, cy, s) {
    ctx.strokeStyle = 'rgba(230,214,170,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.15, s * 0.45, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = 'rgba(230,214,170,0.28)';
    rr(cx - s * 0.6, cy - s * 0.05, s * 1.2, s * 0.95, s * 0.18);
    ctx.fill();
  }

  function chapterColor(i) {
    var ch = STORY_LEVELS[i].chapter;
    if (ch.indexOf('IV') !== -1) return '#ff6b6b';
    if (ch.indexOf('III') !== -1) return '#a98aff';
    if (ch.indexOf('II') !== -1) return '#d6b05a';
    return '#e08a5a';
  }

  function drawLevelSelect() {
    var L = levelSelectLayout();
    var P = uiPalette();
    var classic = gfx.visualTheme === 'classic';
    ctx.fillStyle = P.backdrop;
    ctx.fillRect(-20, -20, W + 40, H + 40);

    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    rr(L.px + 4, L.py + 6, L.pw, L.ph, 16);
    ctx.fill();
    ctx.fillStyle = P.panelBg;
    ctx.strokeStyle = P.panelBorder;
    ctx.lineWidth = 2.5;
    rr(L.px, L.py, L.pw, L.ph, 16);
    ctx.fill();
    ctx.stroke();

    drawText('CỐT TRUYỆN', W / 2, L.py + 28, 21, P.gold);
    drawText('Chọn màn • sao = độ khó đã phá', W / 2, L.py + 48, 9, P.textSecondary);

    var earned = 0;
    for (var s = 0; s < STORY_LEVELS.length; s++) earned += storyStars[s] || 0;
    var starTxt = earned + '/' + (STORY_LEVELS.length * 3) + ' ' + tr('SAO');
    ctx.fillStyle = 'rgba(255,215,94,0.12)';
    ctx.strokeStyle = 'rgba(255,215,94,0.35)';
    ctx.lineWidth = 1;
    rr(W / 2 - 46, L.py + 56, 92, 18, 9);
    ctx.fill();
    ctx.stroke();
    drawText('★ ' + starTxt, W / 2, L.py + 65, 8.5, '#ffd75e');

    drawPanelClose(L.close);

    ctx.save();
    ctx.beginPath();
    ctx.rect(L.view.x, L.view.y, L.view.w, L.view.h);
    ctx.clip();
    for (var hi = 0; hi < L.headers.length; hi++) {
      var hd = L.headers[hi];
      var hCol = chapterColor(hd.idx);
      var hLabel = tr(hd.label);
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      rr(L.view.x + 4, hd.y + 2, L.view.w - 8, hd.h - 4, 6);
      ctx.fill();
      ctx.fillStyle = hCol;
      ctx.fillRect(L.view.x + 4, hd.y + 4, 3, hd.h - 8);
      drawText(hLabel, L.view.x + 13, hd.y + hd.h / 2,
        fitFontSize(hd.label, L.view.w - 28, 9.5, 7.5),
        hCol, 'rgba(10,6,14,0.85)', 'left');
      ctx.strokeStyle = hCol;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(L.view.x + 6, hd.y + hd.h - 2);
      ctx.lineTo(L.view.x + L.view.w - 8, hd.y + hd.h - 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    for (var i = 0; i < L.cells.length; i++) {
      var c = L.cells[i];
      var unlocked = i <= storyLevelIdx;
      var stars = storyStars[i] || 0;
      var col = chapterColor(i);
      var cfg = STORY_LEVELS[i];
      ctx.fillStyle = unlocked ? 'rgba(255,241,206,0.07)' : 'rgba(255,255,255,0.025)';
      if (unlocked && i === storyPlayIdx) {
        var glowA = 0.55 + 0.35 * Math.sin(time * 4);
        ctx.fillStyle = 'rgba(255,214,110,' + (0.1 * glowA).toFixed(3) + ')';
      }
      rr(c.x, c.y, c.w, c.h, 8);
      ctx.fill();
      ctx.strokeStyle = unlocked ? (cfg.boss ? '#ff5c6c' : col) : 'rgba(200,180,130,0.18)';
      ctx.lineWidth = (unlocked && i === storyPlayIdx) ? 2.6 : (unlocked ? 1.8 : 1);
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.fillRect(c.x + 1, c.y + 8, 3, c.h - 16);

      drawText(String(i + 1), c.x + 16, c.y + c.h / 2, 14,
        unlocked ? '#ffe9b0' : 'rgba(230,214,170,0.35)');
      drawText(truncName(tr(cfg.name), 20), c.x + 28, c.y + c.h / 2 - 9,
        fitFontSize(cfg.name, c.w - 40, 10, 9),
        unlocked ? '#efe2c4' : 'rgba(230,214,170,0.3)', null, 'left');

      if (unlocked) {
        for (var st = 0; st < 3; st++) {
          drawStarIcon(c.x + c.w - 42 + st * 9, c.y + c.h / 2 + 10, 3.6,
            st < stars, '#ffd75e', stars ? '#9a6a12' : 'rgba(170,145,90,0.45)');
        }
        if (cfg.artifact && stars > 0) {
          drawText('◆', c.x + 30, c.y + c.h / 2 + 10, 9, '#e0a85a');
        }
        if (cfg.boss) {
          drawText('☠', c.x + c.w - 58, c.y + c.h / 2 + 9, 9, '#ff6b6b');
        }
      } else {
        drawLockIcon(c.x + c.w - 18, c.y + c.h / 2, 8);
        if (cfg.boss) drawText('☠', c.x + c.w - 34, c.y + c.h / 2 + 9, 9, 'rgba(255,107,107,0.45)');
      }
    }
    ctx.restore();

    // Fade top/bottom so rows scroll out softly instead of a hard clip.
    var fadeBase = classic ? 'rgba(253,245,216,' : 'rgba(13,10,20,';
    var fadeH = 8;
    var fg = ctx.createLinearGradient(0, L.view.y, 0, L.view.y + fadeH);
    fg.addColorStop(0, fadeBase + '0.9)');
    fg.addColorStop(1, fadeBase + '0)');
    ctx.fillStyle = fg;
    ctx.fillRect(L.view.x, L.view.y, L.view.w, fadeH);
    fg = ctx.createLinearGradient(0, L.view.y + L.view.h - fadeH, 0, L.view.y + L.view.h);
    fg.addColorStop(0, fadeBase + '0)');
    fg.addColorStop(1, fadeBase + '0.9)');
    ctx.fillStyle = fg;
    ctx.fillRect(L.view.x, L.view.y + L.view.h - fadeH, L.view.w, fadeH);

    if (L.maxScroll > 0) {
      var trackX = L.px + L.pw - 12;
      var trackY = L.view.y + 6;
      var trackH = L.view.h - 12;
      var thumbH = Math.max(28, trackH * L.view.h / (L.view.h + L.maxScroll));
      var thumbY = trackY + (trackH - thumbH) * clamp(levelScroll / L.maxScroll, 0, 1);
      ctx.fillStyle = 'rgba(255,241,206,0.10)';
      rr(trackX, trackY, 4, trackH, 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,233,176,0.45)';
      rr(trackX, thumbY, 4, thumbH, 2);
      ctx.fill();
    }
  }

  function wrapLines(lines, maxW, size) {
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      if (!lines[i]) { out.push(''); continue; }
      var w = wrapText(tr(lines[i]), maxW, size);
      for (var k = 0; k < w.length; k++) out.push(w[k]);
    }
    return out;
  }

  function storyCardLayout() {
    var c = storyCard;
    if (!c) return null;
    var idx = typeof c.idx === 'number' ? c.idx : storyPlayIdx;
    var cfg = STORY_LEVELS[idx];
    var bw = Math.min(W - 28, 326);
    var bx = (W - bw) / 2;
    var maxH = H - 28;
    var L = { bx: bx, bw: bw, idx: idx, cfg: cfg, kind: c.kind };
    var lh = 17;
    var ls = c.kind === 'clear' ? 10 : 10.5;

    if (c.kind === 'end') {
      var endLines = [
        'Chìa khóa đỏ vỡ vụn.',
        'Joe bị kéo vào khoảng không.',
        'O Algo đứng lại dưới đáy hố.',
        'Tiếng thở vẫn còn trong bóng tối.',
        'Bụi bay lên, mang theo sự thật.',
        '— CHỜ PHẦN 3 —'
      ];
      var el = wrapLines(endLines, bw - 36, ls);
      var eh = 128 + el.length * lh + 78;
      if (eh > maxH) { lh = 15; ls = 9.5; el = wrapLines(endLines, bw - 36, ls); eh = 128 + el.length * lh + 78; }
      eh = Math.min(maxH, eh);
      L.by = Math.max(14, (H - eh) / 2);
      L.bh = eh;
      L.lines = el;
      L.lineH = lh;
      L.lineSize = ls;
      L.menu = { x: bx + 26, y: L.by + eh - 62, w: bw - 52, h: 44 };
      return L;
    }

    var baseLines = c.kind === 'clear'
      ? cfg.clear.concat([''], [cfg.note])
      : cfg.intro;
    var lines = wrapLines(baseLines, bw - 36, ls);
    var mechH = 0;
    if (c.kind === 'intro') {
      // P11.2: badge luật chơi cơ chế đặc biệt, tự giãn thẻ không chồng chữ.
      var mechKey = levelMechanicKey(cfg);
      L.mechKey = mechKey;
      L.mechLines = mechKey && MECHANIC_HINTS[mechKey]
        ? wrapText(tr('CƠ CHẾ:') + ' ' + MECHANIC_HINTS[mechKey].icon + ' ' +
            tr(MECHANIC_HINTS[mechKey].title) + ' — ' + tr(MECHANIC_HINTS[mechKey].desc), bw - 56, 9)
        : [];
      mechH = L.mechLines.length ? L.mechLines.length * 13 + 18 : 0;
    }
    var natural;
    if (c.kind === 'intro') {
      natural = 256 + lines.length * lh + mechH;
      if (natural > maxH) { lh = 15; ls = 9.5; lines = wrapLines(baseLines, bw - 36, ls); natural = 256 + lines.length * lh + mechH; }
    } else {
      natural = 302 + lines.length * lh;
      if (natural > maxH) { lh = 15; ls = 9.5; lines = wrapLines(baseLines, bw - 36, ls); natural = 302 + lines.length * lh; }
    }
    var bh = Math.min(maxH, natural);
    L.lines = lines;
    L.lineH = lh;
    L.lineSize = ls;
    L.by = Math.max(14, (H - bh) / 2);
    L.bh = bh;

    if (c.kind === 'intro') {
      L.close = { x: bx + bw - 42, y: L.by + 2, w: 40, h: 40 };
      var diffY = L.by + 78 + lines.length * lh + 22 + mechH;
      var dw = (bw - 36 - 16) / 3;
      L.diffRects = [];
      for (var d = 0; d < DIFF_ORDER.length; d++) {
        L.diffRects.push({
          key: DIFF_ORDER[d],
          x: bx + 18 + d * (dw + 8),
          y: diffY,
          w: dw,
          h: 58
        });
      }
      L.start = { x: bx + 26, y: diffY + 72, w: bw - 52, h: 46 };
    } else {
      var top = 116 + lines.length * lh + 18;
      L.next = { x: bx + 26, y: L.by + top, w: bw - 52, h: 42 };
      L.replay = { x: bx + 26, y: L.by + top + 50, w: bw - 52, h: 42 };
      L.menu = { x: bx + 26, y: L.by + top + 100, w: bw - 52, h: 42 };
    }
    return L;
  }

  function drawStoryButton(b, label, color, edge, size) {
    var P = uiPalette();
    var c = color === '#8a6a3a' ? P.muted : (color === '#f6a13a' ? P.accent : color);
    var e = edge === '#5a3f1a' ? P.mutedEdge : (edge === '#7a4a12' ? P.accentEdge : edge);
    ctx.fillStyle = c;
    ctx.strokeStyle = e;
    ctx.lineWidth = 2.5;
    rr(b.x, b.y, b.w, b.h, b.h / 2);
    ctx.fill();
    ctx.stroke();
    drawText(label, b.x + b.w / 2, b.y + b.h / 2, size || 12, '#ffffff', e);
  }

  function drawStoryCard() {
    var L = storyCardLayout();
    if (!L) return;
    var c = storyCard;
    var clear = c.kind === 'clear';
    var end = c.kind === 'end';
    var P = uiPalette();
    var classic = gfx.visualTheme === 'classic';
    var paper = clear && classic;

    ctx.fillStyle = P.backdrop;
    ctx.fillRect(-20, -20, W + 40, H + 40);

    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    rr(L.bx + 4, L.by + 6, L.bw, L.bh, 16);
    ctx.fill();
    ctx.fillStyle = paper ? '#fdf5d8' : P.panelBg;
    ctx.strokeStyle = clear ? (classic ? '#c9b46a' : P.gold) : P.panelBorder;
    ctx.lineWidth = 2.5;
    rr(L.bx, L.by, L.bw, L.bh, 16);
    ctx.fill();
    ctx.stroke();

    var titleColor = paper ? '#8a4a12' : (clear ? P.gold : P.accent);
    var ink = P.textPrimary;
    var subColor = P.textSecondary;
    if (L.close) drawPanelClose({ x: L.close.x + 5, y: L.close.y + 5, w: 30, h: 30 });

    if (clear) {
      drawText(tr('MÀN') + ' ' + (L.idx + 1) + ' ' + tr('HOÀN THÀNH'), W / 2, L.by + 26, 18, titleColor);
      drawText(L.cfg.name, W / 2, L.by + 46, 11, subColor);

      var stars = storyStars[L.idx] || 1;
      for (var s = 0; s < 3; s++) {
        drawStarIcon(W / 2 - 26 + s * 26, L.by + 76, 11, s < stars,
          '#ffcf4a', s < stars ? '#9a6a12' : 'rgba(170,145,90,0.5)');
      }
      ctx.strokeStyle = P.panelInner;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(L.bx + 24, L.by + 96);
      ctx.lineTo(L.bx + L.bw - 24, L.by + 96);
      ctx.stroke();
    } else if (end) {
      drawText('KẾT THÚC?', W / 2, L.by + 28, 19, titleColor);
      drawText('PHẦN 2 — HẾT', W / 2, L.by + 50, 10, subColor);
      ctx.strokeStyle = P.panelInner;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(L.bx + 24, L.by + 64);
      ctx.lineTo(L.bx + L.bw - 24, L.by + 64);
      ctx.stroke();
    } else {
      drawText(L.cfg.chapter, W / 2, L.by + 20, 9, subColor);
      drawText((L.idx + 1) + '. ' + tr(L.cfg.name), W / 2, L.by + 42, fitFontSize((L.idx + 1) + '. ' + tr(L.cfg.name), L.bw - 56, 16, 9), titleColor);
      ctx.strokeStyle = P.panelInner;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(L.bx + 24, L.by + 58);
      ctx.lineTo(L.bx + L.bw - 24, L.by + 58);
      ctx.stroke();
    }

    var lineTop = end ? 84 : (clear ? 112 : 78);
    for (var i = 0; i < L.lines.length; i++) {
      drawText(L.lines[i], W / 2, L.by + lineTop + i * (L.lineH || 17),
        L.lineSize || (clear ? 10 : 10.5), ink);
    }

    if (c.kind === 'intro') {
      var dsel = DIFFICULTIES[storyDiff] || DIFFICULTIES.normal;
      // Badge luật chơi cơ chế đặc biệt (P11.2).
      if (L.mechLines && L.mechLines.length) {
        ctx.strokeStyle = P.panelInner;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(L.bx + 24, L.by + 78 + L.lines.length * L.lineH + 14);
        ctx.lineTo(L.bx + L.bw - 24, L.by + 78 + L.lines.length * L.lineH + 14);
        ctx.stroke();
        for (var ml = 0; ml < L.mechLines.length; ml++) {
          drawText(L.mechLines[ml], W / 2,
            L.by + 78 + L.lines.length * L.lineH + 28 + ml * 13,
            9, ml === 0 ? P.accent : subColor);
        }
      }
      drawText('ĐỘ KHÓ', W / 2, L.diffRects[0].y - 13, 9, subColor);
      for (var dr = 0; dr < L.diffRects.length; dr++) {
        var r = L.diffRects[dr];
        var d = DIFFICULTIES[r.key];
        var on = storyDiff === r.key;
        ctx.fillStyle = on ? d.color : 'rgba(255,255,255,0.06)';
        ctx.strokeStyle = on ? d.edge : 'rgba(201,154,74,0.45)';
        ctx.lineWidth = on ? 2.5 : 1.5;
        rr(r.x, r.y, r.w, r.h, 10);
        ctx.fill();
        ctx.stroke();
        drawText(d.label, r.x + r.w / 2, r.y + 13, 10, on ? '#ffffff' : P.textSecondary);
        var st = '';
        for (var q = 0; q < d.stars; q++) st += '★';
        drawText(st, r.x + r.w / 2, r.y + 27, 8.5, on ? '#fff3d2' : P.textSecondary);
        var hpShown = storyStaminaFor(L.cfg, r.key);
        drawText('x' + d.speed.toFixed(1) + ' • ' + hpShown + ' HP', r.x + r.w / 2, r.y + 41, 8, on ? '#ffe9b0' : P.textSecondary);
      }
      drawStoryButton(L.start, 'BẮT ĐẦU', P.accent, P.accentEdge, 15);

      var pulse = 0.55 + 0.45 * Math.sin(time * 4);
      ctx.globalAlpha = pulse;
      drawText('Dễ = 1★  •  Vừa = 2★  •  Khó = 3★', W / 2, L.by + L.bh - 16, 8, P.textSecondary);
      ctx.globalAlpha = 1;
    } else if (clear) {
      drawStoryButton(L.next,
        L.idx >= STORY_LEVELS.length - 1 ? 'XEM KẾT' : 'MÀN TIẾP THEO',
        P.primary, P.primaryEdge, 13);
      drawStoryButton(L.replay, 'CHƠI LẠI', P.accent, P.accentEdge, 12);
      drawStoryButton(L.menu, 'MENU CHÍNH', P.muted, P.mutedEdge, 12);
    } else {
      drawStoryButton(L.menu, 'VỀ MENU CHÍNH', P.accent, P.accentEdge, 13);
      var fk = 0.55 + 0.45 * Math.sin(time * 4);
      ctx.globalAlpha = fk;
      drawText('Cảm ơn đã bay cùng Bụi.', W / 2, L.by + L.bh - 16, 9, P.textSecondary);
      ctx.globalAlpha = 1;
    }
  }

  function journalPages() {
    var items = journalEntries();
    var pages = [{ type: 'cover' }, { type: 'index' }];
    for (var i = 0; i < items.length; i++) {
      pages.push({ type: 'artifact', item: items[i], n: i + 1 });
    }
    if (storyEnded) pages.push({ type: 'epilogue' });
    return pages;
  }

  function journalLayout() {
    var pages = journalPages();
    var spreads = Math.max(1, Math.ceil(pages.length / 2));
    var bw = Math.min(W - 12, 360);
    var bh = Math.min(H - 92, 524);
    var bx = (W - bw) / 2;
    var by = (H - bh) / 2 - 6;
    var gap = 10;
    var pageW = (bw - 24 - gap) / 2;
    return {
      pages: pages, spreads: spreads,
      bx: bx, by: by, bw: bw, bh: bh, pageW: pageW, gap: gap,
      left: { x: bx + 10, y: by + 10, w: pageW, h: bh - 20 },
      right: { x: bx + 10 + pageW + gap, y: by + 10, w: pageW, h: bh - 20 },
      close: { x: Math.min(W - 38, bx + bw - 34), y: Math.max(SAFE_TOP + 4, by - 36), w: 32, h: 32 },
      prev: { x: bx + bw / 2 - 66, y: by + bh + 10, w: 56, h: 40 },
      next: { x: bx + bw / 2 + 10, y: by + bh + 10, w: 56, h: 40 }
    };
  }

  function drawJournalPage(r, page, num) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(r.x, r.y, r.w, r.h);
    ctx.clip();

    if (page.type === 'cover') {
      if (!cachedJournalCoverGrad) {
        cachedJournalCoverGrad = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
        cachedJournalCoverGrad.addColorStop(0, '#3b2418');
        cachedJournalCoverGrad.addColorStop(1, '#1c100a');
      }
      ctx.fillStyle = cachedJournalCoverGrad;
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = 'rgba(214,176,90,0.65)';
      ctx.lineWidth = 2;
      rr(r.x + 12, r.y + 12, r.w - 24, r.h - 24, 6);
      ctx.stroke();
      drawText('NHẬT KÝ', r.x + r.w / 2, r.y + r.h * 0.26, 16, '#e8c477');
      drawText('ODYSSEY', r.x + r.w / 2, r.y + r.h * 0.26 + 24, 16, '#e8c477');
      ctx.strokeStyle = 'rgba(232,196,119,0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(r.x + 26, r.y + r.h * 0.26 + 42);
      ctx.lineTo(r.x + r.w - 26, r.y + r.h * 0.26 + 42);
      ctx.stroke();
      drawText('của Bụi', r.x + r.w / 2, r.y + r.h * 0.26 + 62, 11, '#c9a46a');

      // Small feather sketch.
      ctx.save();
      ctx.translate(r.x + r.w / 2, r.y + r.h * 0.62);
      ctx.rotate(-0.5);
      ctx.strokeStyle = 'rgba(232,196,119,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 34);
      ctx.quadraticCurveTo(-2, 0, 8, -32);
      ctx.stroke();
      ctx.lineWidth = 1.2;
      for (var f = -24; f <= 20; f += 11) {
        ctx.beginPath();
        ctx.moveTo(4, f);
        ctx.quadraticCurveTo(15, f - 4, 24, f - 12);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(3, f);
        ctx.quadraticCurveTo(-8, f - 4, -15, f - 12);
        ctx.stroke();
      }
      ctx.restore();

      drawText('Odyssey 9 — 2011', r.x + r.w / 2, r.y + r.h - 34, 8, '#a8865a');
    } else {
      if (!cachedJournalPageGrad) {
        cachedJournalPageGrad = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y);
        cachedJournalPageGrad.addColorStop(0, '#efe2bf');
        cachedJournalPageGrad.addColorStop(0.5, '#f8edd0');
        cachedJournalPageGrad.addColorStop(1, '#e9d9b2');
      }
      ctx.fillStyle = cachedJournalPageGrad;
      ctx.fillRect(r.x, r.y, r.w, r.h);

      // Ruled lines and red margin.
      ctx.strokeStyle = 'rgba(140,110,60,0.18)';
      ctx.lineWidth = 1;
      for (var ly = r.y + 34; ly < r.y + r.h - 18; ly += 16) {
        ctx.beginPath();
        ctx.moveTo(r.x + 10, ly);
        ctx.lineTo(r.x + r.w - 10, ly);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(180,70,50,0.22)';
      ctx.beginPath();
      ctx.moveTo(r.x + 20, r.y + 8);
      ctx.lineTo(r.x + 20, r.y + r.h - 8);
      ctx.stroke();

      // Aged stains.
      ctx.fillStyle = 'rgba(150,110,50,0.07)';
      ctx.beginPath();
      ctx.arc(r.x + r.w * 0.72, r.y + r.h * 0.18, r.w * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(r.x + r.w * 0.3, r.y + r.h * 0.82, r.w * 0.1, 0, Math.PI * 2);
      ctx.fill();

      if (page.type === 'index') {
        drawText('MỤC LỤC', r.x + r.w / 2, r.y + 26, 13, '#7a4a12');
        var items = journalEntries();
        if (!items.length) {
          drawText('Chưa có trang nào.', r.x + r.w / 2, r.y + 70, 9, '#8a6a2f');
          drawText('Hoàn thành một màn', r.x + r.w / 2, r.y + 90, 8.5, '#a08a5a');
          drawText('có kỷ vật để mở.', r.x + r.w / 2, r.y + 106, 8.5, '#a08a5a');
        } else {
          var stepY = Math.min(24, (r.h - 68) / Math.max(1, items.length));
          for (var i = 0; i < items.length; i++) {
            var iy = r.y + 54 + i * stepY;
            drawText(truncName(tr(items[i].name), 20), r.x + 30, iy, 9, '#6b4a1a', null, 'left');
            drawText(String(i + 3), r.x + r.w - 16, iy, 9, '#8a6a2f', null, 'right');
          }
        }
      } else if (page.type === 'artifact') {
        var it = page.item;
        drawText(tr('KỶ VẬT') + ' ' + page.n, r.x + r.w / 2, r.y + 24, 9, '#a07a3a');
        var nameLines = wrapText(tr(it.name), r.w - 30, 10.5);
        var nameY = r.y + 42;
        for (var nl = 0; nl < nameLines.length; nl++) {
          drawText(nameLines[nl], r.x + r.w / 2, nameY + nl * 13, 10.5, '#7a4a12');
        }
        var divY = nameY + Math.max(1, nameLines.length) * 13 + 2;
        ctx.strokeStyle = 'rgba(160,120,60,0.4)';
        ctx.beginPath();
        ctx.moveTo(r.x + 18, divY);
        ctx.lineTo(r.x + r.w - 12, divY);
        ctx.stroke();
        var jlines = it.journal || [it.line];
        var row = 0;
        for (var j = 0; j < jlines.length; j++) {
          var wrapped = wrapText(tr(jlines[j]), r.w - 34, 9);
          for (var wl = 0; wl < wrapped.length; wl++) {
            drawText(wrapped[wl], r.x + r.w / 2, divY + 20 + row * 16, 9, '#5a3a1a');
            row++;
          }
        }
        ctx.strokeStyle = 'rgba(180,70,50,0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(r.x + r.w - 24, r.y + r.h - 34, 11, 0, Math.PI * 2);
        ctx.stroke();
        drawText('B', r.x + r.w - 24, r.y + r.h - 33, 9, 'rgba(180,70,50,0.6)');
      } else {
        drawText('— TRANG CUỐI —', r.x + r.w / 2, r.y + 30, 9, '#a07a3a');
        var elines = [
          'Bụi ghi lại tất cả.',
          'Joe đã mở cánh cửa.',
          'Chìa khóa đỏ vỡ vụn,',
          'nhưng tiếng thở vẫn còn.',
          'O Algo vẫn ở dưới,',
          'chờ Bụi quay lại.',
          '',
          '— CHỜ PHẦN 3 —'
        ];
        for (var e = 0; e < elines.length; e++) {
          drawText(elines[e], r.x + r.w / 2, r.y + 66 + e * 18, 8.5, '#5a3a1a');
        }
      }

      drawText(String(num), r.x + r.w / 2, r.y + r.h - 9, 7.5, '#a08a5a');
    }
    ctx.restore();
  }

  function drawJournalPanel() {
    var L = journalLayout();
    var pages = L.pages;
    var spread = clamp(journalPage, 0, L.spreads - 1);
    journalPage = spread;
    var leftIdx = spread * 2;
    var rightIdx = leftIdx + 1;

    var JP = uiPalette();
    ctx.fillStyle = JP.backdrop;
    ctx.fillRect(-20, -20, W + 40, H + 40);

    drawText('NHẬT KÝ ODYSSEY', W / 2, L.by - 24, 14, JP.gold, 'rgba(40,20,10,0.7)');
    drawPanelClose(L.close);

    // Leather cover behind the pages.
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    rr(L.bx + 5, L.by + 7, L.bw, L.bh, 10);
    ctx.fill();
    ctx.fillStyle = '#2a1710';
    ctx.strokeStyle = '#6b4a24';
    ctx.lineWidth = 2;
    rr(L.bx, L.by, L.bw, L.bh, 10);
    ctx.fill();
    ctx.stroke();

    if (pages[leftIdx]) drawJournalPage(L.left, pages[leftIdx], leftIdx + 1);
    if (pages[rightIdx]) drawJournalPage(L.right, pages[rightIdx], rightIdx + 1);
    else {
      ctx.fillStyle = '#e6d6ae';
      rr(L.right.x, L.right.y, L.right.w, L.right.h, 2);
      ctx.fill();
      drawText('— hết —', L.right.x + L.right.w / 2, L.right.y + L.right.h / 2, 9, '#a08a5a');
    }

    // Spine fold and binding rings.
    ctx.fillStyle = 'rgba(60,36,18,0.28)';
    ctx.fillRect(L.left.x + L.left.w, L.by + 8, L.gap, L.bh - 16);
    for (var ring = 0; ring < 5; ring++) {
      var ry = L.by + 48 + ring * ((L.bh - 90) / 4);
      ctx.strokeStyle = 'rgba(214,176,90,0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(L.left.x + L.left.w + L.gap / 2, ry, 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Page turn arrows.
    if (spread > 0) {
      drawStoryButton(L.prev, '‹', JP.muted, JP.mutedEdge, 18);
    } else {
      ctx.globalAlpha = 0.25;
      drawStoryButton(L.prev, '‹', JP.muted, JP.mutedEdge, 18);
      ctx.globalAlpha = 1;
    }
    if (spread < L.spreads - 1) {
      drawStoryButton(L.next, '›', JP.accent, JP.accentEdge, 18);
    } else {
      ctx.globalAlpha = 0.25;
      drawStoryButton(L.next, '›', JP.accent, JP.accentEdge, 18);
      ctx.globalAlpha = 1;
    }
    drawText((spread + 1) + '/' + L.spreads, W / 2, L.by + L.bh + 27, 9, JP.textSecondary);
  }

