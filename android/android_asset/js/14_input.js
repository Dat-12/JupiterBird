// Jupiter Bird 2011 — 14_input (Phase 10 modularize; ex assets/index.html)
'use strict';

  function handleTap(cssX, cssY) {
    ensureAudio();
    if (panel) sfxUiTap();

    var lx = typeof cssX === 'number' ? toLogicalX(cssX) : null;
    var ly = typeof cssY === 'number' ? cssY / S : null;

    if (panel === 'language') {
      if (lx === null) return;
      var langL = languagePanelLayout();
      if (inRect(lx, ly, langL.close)) { panel = langReturn; return; }
      var rows = languageRows();
      for (var lri = 0; lri < rows.length; lri++) {
        if (inRect(lx, ly, rows[lri])) {
          setLang(rows[lri].code);
          panel = langReturn;
          return;
        }
      }
      return;
    }

    if (panel === 'daily') {
      if (lx === null) return;
      var DL = dailyPanelLayout();
      if (inRect(lx, ly, DL.close)) { panel = null; return; }
      if (inRect(lx, ly, DL.start)) startDaily();
      return;
    }

    if (panel === 'pause') {
      if (lx === null) return;
      var PL = pausePanelLayout();
      if (sliderHit(lx, ly)) return;
      if (inRect(lx, ly, PL.lang)) { langReturn = 'pause'; langScroll = 0; panel = 'language'; return; }
      if (inRect(lx, ly, PL.mixer)) { prePausePanel = true; panel = 'mixer'; return; }
      if (inRect(lx, ly, PL.graphics)) { gfxReturn = 'pause'; gfxScroll = 0; panel = 'graphics'; return; }
      if (inRect(lx, ly, PL.resume)) { prePausePanel = null; panel = null; return; }
      if (inRect(lx, ly, PL.menu)) { prePausePanel = null; mode = 'endless'; resetToReady(); return; }
      return;
    }

    if (panel === 'levels') {
      if (lx === null) return;
      var lvlL = levelSelectLayout();
      if (inRect(lx, ly, lvlL.close)) { panel = null; return; }
      if (!inRect(lx, ly, lvlL.view)) return;
      for (var li = 0; li < lvlL.cells.length; li++) {
        var lc = lvlL.cells[li];
        if (!inRect(lx, ly, lc)) continue;
        if (lc.idx > storyLevelIdx) {
          showToast('MÀN ĐÃ KHOÁ', '#ff9a86');
          return;
        }
        storyPlayIdx = lc.idx;
        storyCard = { kind: 'intro', idx: lc.idx };
        panel = 'story';
        return;
      }
      return;
    }

    if (panel === 'story') {
      if (lx === null) return;
      var card = storyCard;
      var CL = storyCardLayout();
      if (!card || !CL) { panel = null; return; }
      if (card.kind === 'intro') {
        if (inRect(lx, ly, CL.close)) { storyCard = null; panel = 'levels'; return; }
        for (var di = 0; di < CL.diffRects.length; di++) {
          var dr = CL.diffRects[di];
          if (inRect(lx, ly, dr)) {
            storyDiff = dr.key;
            return;
          }
        }
        if (inRect(lx, ly, CL.start)) {
          storyCard = null;
          panel = null;
          startGame();
        }
        return;
      }
      if (card.kind === 'clear') {
        if (inRect(lx, ly, CL.next)) {
          if (card.idx >= STORY_LEVELS.length - 1) {
            storyCard = { kind: 'end' };
          } else {
            storyPlayIdx = card.idx + 1;
            resetToReady();
            storyCard = { kind: 'intro', idx: storyPlayIdx };
            panel = 'story';
          }
          return;
        }
        if (inRect(lx, ly, CL.replay)) {
          storyPlayIdx = card.idx;
          storyCard = null;
          panel = null;
          startGame();
          return;
        }
        if (inRect(lx, ly, CL.menu)) {
          mode = 'endless';
          resetToReady();
          return;
        }
        return;
      }
      // Ending card.
      if (inRect(lx, ly, CL.menu)) {
        mode = 'endless';
        resetToReady();
      }
      return;
    }

    if (panel === 'journal') {
      if (lx === null) return;
      var JL = journalLayout();
      if (inRect(lx, ly, JL.close)) { panel = null; return; }
      if (inRect(lx, ly, JL.prev) && journalPage > 0) {
        journalPage--;
        return;
      }
      if (inRect(lx, ly, JL.next) && journalPage < JL.spreads - 1) {
        journalPage++;
        return;
      }
      return;
    }

    if (panel === 'settings') {
      if (lx === null) return;
      var SL = settingsPanelLayout();
      if (sliderHit(lx, ly)) return;
      if (inRect(lx, ly, SL.close)) { prePausePanel = null; panel = null; return; }
      if (inRect(lx, ly, SL.lang)) { langReturn = 'settings'; langScroll = 0; panel = 'language'; return; }
      if (inRect(lx, ly, SL.sounds)) { prePausePanel = false; panel = 'mixer'; return; }
      if (inRect(lx, ly, SL.bgm)) { bgmOn = !bgmOn; saveBgm(); bgmState = ''; updateBgm(); return; }
      if (inRect(lx, ly, SL.graphics)) { gfxReturn = 'settings'; gfxScroll = 0; panel = 'graphics'; return; }
      if (inRect(lx, ly, SL.exit)) {
        if (exitArmedAt > 0 && uiTime - exitArmedAt < 2.5) { exitGame(); return; }
        exitArmedAt = uiTime;
        return;
      }
      if (inRect(lx, ly, SL.reset)) {
        if (resetArmedAt > 0 && uiTime - resetArmedAt < 2.5) { resetProgress(); return; }
        resetArmedAt = uiTime;
        return;
      }
      return;
    }

    if (panel === 'graphics') {
      if (lx === null) return;
      var GL = graphicsPanelLayout();
      if (inRect(lx, ly, GL.close)) { panel = gfxReturn || 'settings'; return; }
      for (var pi = 0; pi < GL.presets.length; pi++) {
        if (inRect(lx, ly, GL.presets[pi])) { setGfxPreset(GL.presets[pi].key); return; }
      }
      if (inRect(lx, ly, GL.reset)) { setGfxPreset(detectDefaultGfxPreset()); return; }
      if (inRect(lx, ly, GL.view)) {
        for (var gi = 0; gi < GL.rows.length; gi++) {
          if (inRect(lx, ly, GL.rows[gi].btn)) { cycleGfxOption(GL.rows[gi].key); return; }
        }
      }
      return;
    }

    if (panel === 'mixer') {
      if (lx === null) return;
      var ML = mixerPanelLayout();
      for (var wi = 0; wi < ML.rows.length; wi++) {
        if (inRect(lx, ly, ML.rows[wi].wave)) {
          cycleMixerWave(wi);
          return;
        }
      }
      if (mixerSliderHit(lx, ly)) return;
      if (inRect(lx, ly, ML.close)) {
        if (prePausePanel) { prePausePanel = null; panel = 'pause'; }
        else { panel = 'settings'; }
        return;
      }
      if (inRect(lx, ly, ML.reset)) { resetMixer(); return; }
      if (inRect(lx, ly, ML.bgm)) { bgmOn = !bgmOn; saveBgm(); bgmState = ''; updateBgm(); return; }
      return;
    }

    if (panel === 'skins') {
      if (lx === null) return;
      if (infoFor) { infoFor = null; return; }
      if (confirmSkin) {
        var CL = skinConfirmLayout();
        if (inRect(lx, ly, CL.cancel)) {
          confirmSkin = null;
          return;
        }
        if (inRect(lx, ly, CL.buy)) {
          var target = confirmSkin;
          confirmSkin = null;
          if (coins < (SKIN_PRICES[target] || 0)) {
            showToast('THIẾU XU', '#ff9a86');
            return;
          }
          if (buySkin(target)) {
            sfxBuy();
            panel = 'skins';
            showToast(tr('ĐÃ MỞ KHÓA:') + ' ' + tr(SKIN_NAMES[target] || target), '#ffd75e');
          }
          return;
        }
        // Tapping outside the card counts as Cancel (never spends coins).
        if (!inRect(lx, ly, { x: CL.px, y: CL.py, w: CL.pw, h: CL.ph })) {
          confirmSkin = null;
        }
        return;
      }
      var L = skinPanelLayout();
      if (inRect(lx, ly, L.close)) { panel = null; infoFor = null; confirmSkin = null; return; }
      // Tier filter tabs (P6.2): switching resets the scroll.
      for (var tf = 0; tf < L.tabs.length; tf++) {
        if (inRect(lx, ly, L.tabs[tf])) {
          if (skinFilter !== L.tabs[tf].key) {
            skinFilter = L.tabs[tf].key;
            skinScroll = 0;
          }
          return;
        }
      }
      if (ly < L.view.y || ly > L.view.y + L.view.h || lx < L.view.x || lx > L.view.x + L.view.w) return;
      for (var i = 0; i < L.entries.length; i++) {
        var e = L.entries[i];
        if (SKIN_INFO[e.key] && inRect(lx, ly, skinInfoRect(e))) {
          infoFor = e.key;
          return;
        }
        if (inRect(lx, ly, e)) {
          if (owned[e.key]) {
            selectSkin(e.key);
            panel = null;
          } else {
            var price = SKIN_PRICES[e.key] || 0;
            if (coins < price) {
              showToast('THIẾU XU', '#ff9a86');
            } else {
              confirmSkin = e.key;
            }
          }
          return;
        }
      }
      if (lx < L.px || lx > L.px + L.pw || ly < L.py || ly > L.py + L.ph) {
        panel = null;
        infoFor = null;
        confirmSkin = null;
      }
      return;
    }

    if (lx !== null) {
      if (state === 'ready') {
        if (inRect(lx, ly, settingsRect())) {
          panel = 'settings';
          exitArmedAt = 0;
          resetArmedAt = 0;
          return;
        }
        if (inRect(lx, ly, skinRect())) {
          panel = 'skins';
          infoFor = null;
          confirmSkin = null;
          skinScroll = 0;
          skinFilter = 'all';
          return;
        }
        var MR = modeRects();
        if (inRect(lx, ly, MR.endless)) {
          mode = 'endless';
          startGame();
          return;
        }
        if (inRect(lx, ly, MR.story)) {
          mode = 'story';
          storyPlayIdx = Math.min(storyPlayIdx, storyLevelIdx);
          panel = 'levels';
          storyCard = null;
          // Open on the furthest level so the list never starts above it.
          var LV = levelSelectLayout();
          levelScroll = clamp(Math.floor(storyPlayIdx / 2) * LV.rowH - LV.view.h * 0.4,
            0, LV.maxScroll);
          return;
        }
        if (inRect(lx, ly, MR.daily)) {
          syncDaily();
          panel = 'daily';
          return;
        }
        if (inRect(lx, ly, MR.journal)) {
          journalPage = 0;
          panel = 'journal';
          return;
        }
      } else if (state === 'play') {
        if (inRect(lx, ly, pauseRect())) {
          panel = 'pause';
          sliderActive = false;
          stopKeysAlert();
          return;
        }
        if (outroT <= 0 && level && level.boss === 'jaw' && inRect(lx, ly, brakeRect())) {
          ensureAudio();
          brakeHeld = true;
          if (brakeOverheat <= 0) brakePulseUntil = uiTime + 0.25;
          else {
            tone(130, 0.05, 'square', 0.025, null, 'crash');
            shakeScreen(0.15);
          }
          return;
        }
      }
    }

    if (state === 'ready') {
      if (lx === null) {
        mode = 'endless';
        startGame();
      }
    } else if (state === 'play') {
      if (stunned <= 0) {
        flap();
        sfxFlap();
      }
    } else if (state === 'dead' && time - deadAt > deadRetryDelay()) {
      var AR = deadActionRects();
      if (lx !== null && inRect(lx, ly, AR.menu)) {
        dailyRng = null;
        resetToReady();
        return;
      }
      if (lx !== null && AR.levels && inRect(lx, ly, AR.levels)) {
        mode = 'story';
        resetToReady();
        storyPlayIdx = Math.min(storyPlayIdx, storyLevelIdx);
        panel = 'levels';
        storyCard = null;
        var LV = levelSelectLayout();
        levelScroll = clamp(Math.floor(storyPlayIdx / 2) * LV.rowH - LV.view.h * 0.4, 0, LV.maxScroll);
        return;
      }
      if (mode === 'daily') {
        startDaily();
        return;
      }
      resetToReady();
      startGame();
    }
  }

  var lastTouch = 0;

  function clearAllHolds() {
    brakeHeld = false;
    brakeTouchId = null;
    brakeKeyHeld = false;
    uiButtonDown = false;
    sliderActive = false;
    mixerSliderRow = -1;
    langDrag = null;
    levelDrag = null;
    gfxDrag = null;
    skinDrag = null;
  }

  function retryStoryClear() {
    var card = storyCard;
    if (!card || card.kind !== 'clear') return;
    if (card.idx >= STORY_LEVELS.length - 1) {
      storyCard = { kind: 'end' };
    } else {
      storyPlayIdx = card.idx + 1;
      resetToReady();
      storyCard = { kind: 'intro', idx: storyPlayIdx };
      panel = 'story';
    }
  }

  canvas.addEventListener('touchstart', function (e) {
    e.preventDefault();
    lastTouch = Date.now();
    if (panel) uiButtonDown = true;
    var t = e.changedTouches[0];
    if (panel === 'language') {
      langDrag = { x: t.clientX, y: t.clientY, start: langScroll, moved: false };
      return;
    }
    if (panel === 'levels') {
      levelDrag = { x: t.clientX, y: t.clientY, start: levelScroll, moved: false };
      return;
    }
    if (panel === 'graphics') {
      gfxDrag = { x: t.clientX, y: t.clientY, start: gfxScroll, moved: false };
      return;
    }
    if (panel === 'skins' && !confirmSkin && !infoFor) {
      skinDrag = { x: t.clientX, y: t.clientY, start: skinScroll, moved: false };
      return;
    }
    if (state === 'play' && !panel && outroT <= 0 && level && level.boss === 'jaw' &&
        inRect(toLogicalX(t.clientX), t.clientY / S, brakeRect())) {
      ensureAudio();
      brakeTouchId = t.identifier;
      brakeHeld = true;
      if (brakeOverheat <= 0) brakePulseUntil = uiTime + 0.25;
      else {
        tone(130, 0.05, 'square', 0.025, null, 'crash');
        shakeScreen(0.15);
      }
      return;
    }
    handleTap(t.clientX, t.clientY);
  }, { passive: false });

  canvas.addEventListener('touchmove', function (e) {
    e.preventDefault();
    var t = e.changedTouches[0];
    if (panel === 'language' && langDrag) {
      var dy = t.clientY - langDrag.y;
      if (Math.abs(dy) > 6) langDrag.moved = true;
      setLanguageScroll(langDrag.start - dy / S);
      return;
    }
    if (panel === 'levels' && levelDrag) {
      var ldy = t.clientY - levelDrag.y;
      if (Math.abs(ldy) > 6) levelDrag.moved = true;
      setLevelScroll(levelDrag.start - ldy / S);
      return;
    }
    if (panel === 'graphics' && gfxDrag) {
      var gdy = t.clientY - gfxDrag.y;
      if (Math.abs(gdy) > 6) gfxDrag.moved = true;
      setGfxScroll(gfxDrag.start - gdy / S);
      return;
    }
    if (panel === 'skins' && skinDrag) {
      var sdy = t.clientY - skinDrag.y;
      if (Math.abs(sdy) > 6) skinDrag.moved = true;
      setSkinScroll(skinDrag.start - sdy / S);
      return;
    }
    if (!sliderActive) return;
    if (panel === 'mixer' && mixerSliderRow >= 0) {
      setMixerVolFromX(toLogicalX(t.clientX));
      return;
    }
    var s = sliderPanelRect();
    if (!s) return;
    setVolumeFromX(toLogicalX(t.clientX), s);
  }, { passive: false });

  canvas.addEventListener('touchend', function (e) {
    uiButtonDown = false;
    if (!e || !e.changedTouches) {
      brakeHeld = false;
      brakeTouchId = null;
    } else if (brakeTouchId !== null) {
      for (var ti = 0; ti < e.changedTouches.length; ti++) {
        if (e.changedTouches[ti].identifier === brakeTouchId) {
          brakeHeld = false;
          brakeTouchId = null;
          break;
        }
      }
    } else {
      brakeHeld = false;
    }
    if (panel === 'language' && langDrag) {
      var d = langDrag;
      langDrag = null;
      if (!d.moved) handleTap(d.x, d.y);
      return;
    }
    if (panel === 'levels' && levelDrag) {
      var ld = levelDrag;
      levelDrag = null;
      if (!ld.moved) handleTap(ld.x, ld.y);
      return;
    }
    if (panel === 'graphics' && gfxDrag) {
      var gd = gfxDrag;
      gfxDrag = null;
      if (!gd.moved) handleTap(gd.x, gd.y);
      return;
    }
    if (panel === 'skins' && skinDrag) {
      var sd = skinDrag;
      skinDrag = null;
      if (!sd.moved) handleTap(sd.x, sd.y);
      return;
    }
    if (sliderActive) {
      sliderActive = false;
      saveVolume();
      sliderReleaseTone();
    }
  });

  canvas.addEventListener('wheel', function (e) {
    if (panel === 'skins') {
      e.preventDefault();
      setSkinScroll(skinScroll + e.deltaY / S);
      return;
    }
    if (panel === 'graphics') {
      e.preventDefault();
      setGfxScroll(gfxScroll + e.deltaY / S);
      return;
    }
    if (panel === 'levels') {
      e.preventDefault();
      setLevelScroll(levelScroll + e.deltaY / S);
      return;
    }
    if (panel !== 'language') return;
    e.preventDefault();
    setLanguageScroll(langScroll + e.deltaY / S);
  }, { passive: false });

  canvas.addEventListener('mousedown', function (e) {
    e.preventDefault();
    if (Date.now() - lastTouch < 500) return;
    if (panel) uiButtonDown = true;
    if (panel === 'language') {
      langDrag = { x: e.clientX, y: e.clientY, start: langScroll, moved: false };
      return;
    }
    if (panel === 'levels') {
      levelDrag = { x: e.clientX, y: e.clientY, start: levelScroll, moved: false };
      return;
    }
    if (panel === 'graphics') {
      gfxDrag = { x: e.clientX, y: e.clientY, start: gfxScroll, moved: false };
      return;
    }
    if (panel === 'skins' && !confirmSkin && !infoFor) {
      skinDrag = { x: e.clientX, y: e.clientY, start: skinScroll, moved: false };
      return;
    }
    handleTap(e.clientX, e.clientY);
  });

  window.addEventListener('mousemove', function (e) {
    if (panel === 'language' && langDrag) {
      var dy = e.clientY - langDrag.y;
      if (Math.abs(dy) > 6) langDrag.moved = true;
      setLanguageScroll(langDrag.start - dy / S);
      return;
    }
    if (panel === 'levels' && levelDrag) {
      var ldy = e.clientY - levelDrag.y;
      if (Math.abs(ldy) > 6) levelDrag.moved = true;
      setLevelScroll(levelDrag.start - ldy / S);
      return;
    }
    if (panel === 'graphics' && gfxDrag) {
      var gdy = e.clientY - gfxDrag.y;
      if (Math.abs(gdy) > 6) gfxDrag.moved = true;
      setGfxScroll(gfxDrag.start - gdy / S);
      return;
    }
    if (panel === 'skins' && skinDrag) {
      var sdy = e.clientY - skinDrag.y;
      if (Math.abs(sdy) > 6) skinDrag.moved = true;
      setSkinScroll(skinDrag.start - sdy / S);
      return;
    }
    if (!sliderActive) return;
    if (panel === 'mixer' && mixerSliderRow >= 0) {
      setMixerVolFromX(toLogicalX(e.clientX));
      return;
    }
    var s = sliderPanelRect();
    if (!s) return;
    setVolumeFromX(toLogicalX(e.clientX), s);
  });

  window.addEventListener('mouseup', function () {
    uiButtonDown = false;
    if (panel === 'language' && langDrag) {
      var d = langDrag;
      langDrag = null;
      if (!d.moved) handleTap(d.x, d.y);
      return;
    }
    if (panel === 'levels' && levelDrag) {
      var ld = levelDrag;
      levelDrag = null;
      if (!ld.moved) handleTap(ld.x, ld.y);
      return;
    }
    if (panel === 'graphics' && gfxDrag) {
      var gd = gfxDrag;
      gfxDrag = null;
      if (!gd.moved) handleTap(gd.x, gd.y);
      return;
    }
    if (panel === 'skins' && skinDrag) {
      var sd = skinDrag;
      skinDrag = null;
      if (!sd.moved) handleTap(sd.x, sd.y);
      return;
    }
    brakeHeld = false;
    brakeTouchId = null;
    if (sliderActive) {
      sliderActive = false;
      saveVolume();
      sliderReleaseTone();
    }
  });

  window.addEventListener('blur', clearAllHolds);

  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // A cancelled touch (call, notification) must not leave the brake stuck on.
  canvas.addEventListener('touchcancel', clearAllHolds);

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Shift' || e.key === 'ArrowDown') {
      if (state === 'play' && !panel && outroT <= 0 && level && level.boss === 'jaw') {
        e.preventDefault();
        ensureAudio();
        brakeKeyHeld = true;
        brakeHeld = true;
        if (brakeOverheat <= 0) brakePulseUntil = uiTime + 0.25;
        else {
          tone(130, 0.05, 'square', 0.025, null, 'crash');
          shakeScreen(0.15);
        }
        return;
      }
    }
    if (e.repeat) return;
    if (e.key === 'm' || e.key === 'M') {
      if (volume > 0) {
        mutePrevVol = volume;
        volume = 0;
        showToast(tr('ĐÃ TẮT TIẾNG'), '#ffe9b0');
      } else {
        volume = mutePrevVol > 0 ? mutePrevVol : 0.7;
        showToast(tr('ĐÃ BẬT TIẾNG'), '#ffe9b0');
      }
      saveVolume();
      return;
    }
    if (e.key === 'Escape' || e.key === 'Esc' || e.key === 'p' || e.key === 'P') {
      if (panel === 'skins') {
        if (confirmSkin) confirmSkin = null;
        else if (infoFor) infoFor = null;
        else { panel = null; }
        return;
      }
      if (panel === 'mixer') { panel = prePausePanel ? 'pause' : 'settings'; prePausePanel = null; return; }
      if (panel === 'language') { panel = langReturn || 'settings'; return; }
      if (panel === 'graphics') { panel = gfxReturn || 'settings'; return; }
      if (panel) { panel = null; return; }
      if (state === 'play') {
        panel = 'pause';
        stopKeysAlert();
        sliderActive = false;
        return;
      }
      return;
    }
    if (panel === 'journal' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      var JL = journalLayout();
      if (e.key === 'ArrowLeft' && journalPage > 0) journalPage--;
      if (e.key === 'ArrowRight' && journalPage < JL.spreads - 1) journalPage++;
      return;
    }
    if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter') {
      e.preventDefault();
      if (panel === 'pause') { panel = null; return; }
      if (panel === 'daily') { startDaily(); return; }
      if (panel === 'story' && storyCard) {
        if (storyCard.kind === 'intro') {
          storyCard = null;
          panel = null;
          startGame();
          return;
        }
        if (storyCard.kind === 'clear') { retryStoryClear(); return; }
        return;
      }
      handleTap();
    }
  });
  window.addEventListener('keyup', function (e) {
    if (e.key === 'Shift' || e.key === 'ArrowDown') {
      brakeKeyHeld = false;
      if (brakeTouchId === null) brakeHeld = false;
    }
  });

  document.addEventListener('visibilitychange', function () {
    paused = document.hidden;
    last = null;
    lastDrawTs = null;
    clearAllHolds();
    // Leaving the app mid-run freezes the game and shows the pause menu,
    // so the bird is not lost while the player is away.
    if (document.hidden && state === 'play' && panel === null) {
      panel = 'pause';
      sliderActive = false;
    }
    if (document.hidden) { flushCoins(); stopKeysAlert(); }
    else syncDaily();
  });

  window.addEventListener('resize', function () { resize(); });
  window.addEventListener('orientationchange', function () { setTimeout(function () { resize(true); }, 120); });
  if (window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
    window.visualViewport.addEventListener('resize', function () { resize(); });
  }

  window.jbHandleBack = function () {
    if (panel === 'skins') {
      if (confirmSkin) { confirmSkin = null; return true; }
      if (infoFor) { infoFor = null; return true; }
      panel = null;
      return true;
    }
    if (panel === 'mixer') { panel = prePausePanel ? 'pause' : 'settings'; prePausePanel = null; return true; }
    if (panel === 'language') { panel = langReturn || 'settings'; return true; }
    if (panel === 'graphics') { panel = (typeof gfxReturn !== 'undefined' && gfxReturn) ? gfxReturn : 'settings'; return true; }
    if (panel === 'story' && storyCard && storyCard.kind === 'intro') { storyCard = null; panel = 'levels'; return true; }
    if (panel) { panel = null; return true; }
    if (state === 'play') { panel = 'pause'; stopKeysAlert(); sliderActive = false; return true; }
    if (state === 'dead' && time - deadAt > deadRetryDelay()) { resetToReady(); return true; }
    return false;
  };

