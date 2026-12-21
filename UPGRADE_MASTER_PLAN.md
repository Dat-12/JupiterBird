# SỔ TAY NÂNG CẤP TOÀN DIỆN — JUPITER BIRD 2011 (`UPGRADE_MASTER_PLAN.md`)

> **Tài liệu dành riêng cho AI thực thi (AI-proof Step-by-Step Playbook).**
> Mọi quyết định kiến trúc, bằng chứng lỗi (file + dòng), đoạn code mẫu, cảnh báo bẫy hay mắc, lệnh kiểm chứng và tiêu chí PASS/FAIL đều được ghi đầy đủ trong 1 file duy nhất này.
> **Baseline được xác minh ngày 2026-12-21:**
> - `flappy/assets/index.html`: **11,469 dòng / 416,418 bytes** (đã khôi phục đồng bộ byte-for-byte với `flappy/android/android_asset/index.html`).
> - `flappy/tests/smoke.js`: **2,243 dòng / 402 asserts** → **PASS** (`~23.5s`).
> - `flappy/tests/i18n.js`: **435 dòng / 61 asserts** → **PASS** (`~2.5s`).
> - `STRINGS.en`: **460 keys, 0 trùng key**. Top-level functions: **280, 0 trùng tên**.
> - `git HEAD` của `flappy/`: commit `65f28a9` (`v1.2: sequential boss tentacles, scrollable story level select`) — **lưu ý CỰC QUAN TRỌNG**: working copy hiện tại có **~3,396 dòng cải tiến chưa commit** vượt `HEAD`!

---

## MỤC LỤC

- [PHẦN 0: HƯỚNG DẪN BẮT BUỘC CHO AI THỰC THI](#phần-0-hướng-dẫn-bắt-buộc-cho-ai-thực-thi)
- [PHẦN 1: BÁO CÁO ĐÁNH GIÁ TOÀN DIỆN (52 ĐIỂM CHƯA HỢP LÝ)](#phần-1-báo-cáo-đánh-giá-toàn-diện-52-điểm-chưa-hợp-lý)
- [PHẦN 2: KIẾN TRÚC ĐÍCH, DESIGN SYSTEM & HỆ THỐNG CÀI ĐẶT ĐỒ HOẠ](#phần-2-kiến-trúc-đích-design-system--hệ-thống-cài-đặt-đồ-hoạ)
- [PHẦN 3: LỘ TRÌNH THỰC THI CHI TIẾT (PHASE 0 → PHASE 11)](#phần-3-lộ-trình-thực-thi-chi-tiết-phase-0--phase-11)
  - PHASE 0: Vệ sinh Git, Asset Sync, `.gitignore` & Build Pipeline
  - PHASE 1: Sửa các lỗi P0/P1 chí mạng (Bug Logic, State, UI tàng hình, Bảo mật)
  - PHASE 2: Vòng lặp `frame()`, Timing, `resize()`, Safe Area & Hệ thống Input
  - PHASE 3: Tối ưu hiệu năng cốt lõi, Cache Gradient/Sprite & Object Pooling
  - PHASE 4: Hệ thống Cài đặt Đồ hoạ chi tiết (4 Preset + 7 tuỳ chỉnh + Auto-FPS Guard)
  - PHASE 5: Nâng cấp Mỹ thuật, Design System, Screen Shake & VFX
  - PHASE 6: Redesign UI/UX, HUD, Menu, Shop Skin, Story, Journal & Dead Panel
  - PHASE 7: Redesign & Cân bằng Gameplay, 30 Màn, Boss Phase 2, Màn 27/28, Brake, Skin Perks & Kinh tế Xu
  - PHASE 8: Âm thanh chuyên sâu, Mixer, Master Compressor, Timer Safety & Boss MP3 Sync
  - PHASE 9: Android Wrapper, `AndroidManifest.xml`, `build.sh`, `add_dex.py`, `icon.py` & `README.md`
  - PHASE 10: Tách kiến trúc Module (`assets/css/*` + `assets/js/*`, không npm/bundler)
  - PHASE 11: Mở rộng Test Tự động, Bump Version, Build APK cuối & Kiểm chứng gói
- [PHẦN 4: MA TRẬN KIỂM THỬ HỒI QUY (AUTOMATED + MANUAL QA)](#phần-4-ma-trận-kiểm-thử-hồi-quy-automated--manual-qa)
- [PHẦN 5: PHỤ LỤC THAM CHIẾU NHANH CHO AI THỰC THI](#phần-5-phụ-lục-tham-chiếu-nhanh-cho-ai-thực-thi)

---

## PHẦN 0: HƯỚNG DẪN BẮT BUỘC CHO AI THỰC THI

### 0.1. Phạm vi & Quyền hạn (TUYỆT ĐỐI TUÂN THỦ)

| Hạng mục | Quy định |
| :--- | :--- |
| Thư mục làm việc chính | `/storage/emulated/0/Agents/Opencode/JupiterBird/flappy` |
| Được phép sửa | `flappy/assets/index.html` (Phase 0→9), `flappy/assets/css/*` & `flappy/assets/js/*` (Phase 10+), `flappy/android/*`, `flappy/build.sh`, `flappy/add_dex.py`, `flappy/icon.py`, `flappy/version.json`, `flappy/.gitignore`, `flappy/README.md`, `flappy/tests/*.js` |
| Được phép chạy | `node tests/smoke.js`, `node tests/i18n.js`, các test node mới, `./build.sh`, `git add`, `git commit` (sau mỗi Phase hoàn thành và PASS test!) |
| **CẤM TUYỆT ĐỐI** | **`git push` / tạo release GitHub khi chưa hỏi user.** CẤM sửa/xoá `keys/flappy.keystore` hoặc đổi alias/mật khẩu ký (vì sẽ không cài đè được APK cũ). CẤM dùng `git checkout -- <file>` / `git reset --hard` khi chưa kiểm tra `git diff`. CẤM dùng `/tmp` (trên Termux dùng `$TMPDIR`). CẤM cài thêm gói `pkg`/`npm` khi chưa hỏi user. CẤM xoá dữ liệu save người chơi (mọi đổi schema `localStorage` phải migrate ngược). CẤM sửa/đánh lạc hướng test chỉ để "lách PASS" (chỉ sửa assertion khi spec trong kế hoạch thay đổi có chủ đích và có ghi rõ lý do!). |

### 0.2. Giao thức 6 bước bắt buộc cho MỌI Task

Mỗi khi thực hiện một task có mã `Px.y`, AI **PHẢI** làm đủ 6 bước theo đúng thứ tự:

1. **TÌM ANCHOR (Verify Anchor):** Dùng công cụ search/read đọc đúng đoạn code quanh dòng ghi trong task. **Không tin mù số dòng** vì các task trước có thể đã dịch dòng ±10–100 dòng.
2. **XÁC NHẬN KHÔNG PHÁ CONTRACT:** Đọc danh sách "Bẫy AI yếu hay mắc" của task đó và kiểm tra `smoke.js`/`i18n.js` có assert chuỗi/getter/tọa độ liên quan hay không.
3. **SỬA TỐI THIỂU, ĐÚNG SCOPE:** Chỉ sửa đúng logic của task hiện tại. Không tự ý reformat toàn bộ file, không xoá comment quan trọng, không gộp 3 task vào 1 lần sửa khổng lồ.
4. **GIỮ CHUẨN i18n:** Mọi chuỗi tiếng Việt hiển thị mới (kể cả toast, nhãn cài đặt đồ hoạ, thông báo lỗi) **PHẢI** có key khớp 100% trong `STRINGS.en` (nếu không `tests/i18n.js` dòng 166–171 sẽ FAIL ngay lập tức!).
5. **KIỂM CHỨNG:** Chạy tối thiểu:
   ```bash
   cd /storage/emulated/0/Agents/Opencode/JupiterBird/flappy
   node tests/smoke.js && node tests/i18n.js
   ```
   Nếu task có lệnh test bổ sung → chạy thêm lệnh đó. Nếu FAIL → sửa cho PASS trước khi chuyển sang task kế tiếp. **Không bao giờ bỏ qua task FAIL.**
6. **CẬP NHẬT CHECKLIST & BÁO CÁO NGẮN:** Tick `[x]` vào bảng tiến độ `0.4` khi xong task. Cuối mỗi Phase: đồng bộ `assets/index.html` → `android/android_asset/index.html` (Phase 0→9) hoặc toàn bộ `assets/` (Phase 10+), chạy `./build.sh` (từ Phase 0.3 trở đi khi `build.sh` đã sửa xong), kiểm tra `unzip -l ../JupiterBird2011.apk`, rồi `git commit` đúng message mẫu ở Phụ lục 5.1.

### 0.3. Top 15 "BẪY CHÍ MẠNG" AI yếu cực kỳ hay mắc trên repo này

1. **BẪY #1 — `git checkout -- assets/index.html` làm mất 3,396 dòng code!**
   `HEAD` (`65f28a9`) chỉ có 9,271 dòng, còn working copy thực tế có **11,469 dòng**. Phải hoàn thành **Task P0.1** (backup & commit baseline hiện tại) TRƯỚC mọi thứ khác!
2. **BẪY #2 — `build.sh` KHÔNG copy lại `assets/index.html` và KHÔNG đóng gói `keys_alert.mp3`!**
   Dòng 30 của `build.sh` dùng `[ ! -f android/android_asset/index.html ]` nên chỉ copy khi file đích chưa tồn tại. Dòng 60 chỉ zip `assets/index.html`, bỏ quên `assets/keys_alert.mp3`! Nếu chạy `./build.sh` trước khi sửa P0.3 thì APK sẽ mất tiếng Boss/Keys và chứa HTML cũ!
3. **BẪY #3 — `tests/i18n.js` quét regex MỌI literal có ký tự `\u00C0-\u1EF9` trong toàn bộ JS!**
   Kể cả chuỗi trong `console.log`, comment? (không, comment không nằm trong nháy đơn/kép, NHƯNG string có dấu trong nháy đơn/kép dù không hiển thị UI vẫn bị bắt lỗi `dictionary misses`!). Ngoại lệ duy nhất hiện tại là `Set(['Tiếng Việt', '×2'])`. Luôn thêm key tiếng Anh vào `STRINGS.en` trước `function tr(str)`!
4. **BẪY #4 — `tests/smoke.js` và `tests/i18n.js` inject `window.__dbg` ngay trước `})();` cuối cùng!**
   Không được thêm IIFE `})();` mới ở cuối file hoặc xoá `})();` gốc khi chưa cập nhật test loader (Phase 10). Không được đổi tên các biến/hàm mà `window.__dbg` truy cập trực tiếp (xem Phụ lục 5.4).
5. **BẪY #5 — `time` ĐÓNG BĂNG khi `panel !== null`!**
   Trong `frame()` dòng 11382, khi mở `settings`/`skins`/`levels`/`pause`..., `update(step)` không chạy nên `time` đứng yên. Mọi cooldown UI, xác nhận 2 chạm (`exitArmedAt`, `resetArmedAt`), hay thời gian mờ của `toast` **TUYỆT ĐỐI KHÔNG** dùng `time`, mà phải dùng đồng hồ thực `uiTime` (`Date.now() / 1000` hoặc `performance.now() / 1000`)!
6. **BẪY #6 — `makeLayer()` tráo tạm biến toàn cục `ctx`!**
   Dòng 754–758: `var real = ctx; ctx = g; draw(); ctx = real;` không có `try/finally`. Bất kỳ exception nào trong `draw()` sẽ làm `ctx` trỏ vĩnh viễn sang offscreen canvas đã bỏ → màn hình đen!
7. **BẪY #7 — `smoke.js` dòng 930 ĐANG assert hành vi lỗi của Ghost (`ghost cannot collect coins`)!**
   Khi đổi Ghost cho phép nhặt xu ở P7.4, **phải** cập nhật dòng 930 trong `tests/smoke.js`, không thì sẽ lặp vô hạn sửa đi sửa lại.
8. **BẪY #8 — `smoke.js` dòng 2237 ĐANG assert `'SCORE'` tiếng Anh trên Dead Panel!**
   Khi dịch `'SCORE'`/`'BEST'`/`'TAP TO RETRY'` sang `tr('ĐIỂM')` v.v., phải kiểm tra lại `smoke.js` (vì `smoke.js` chạy ở `LANG = 'vi'` mặc định!) VÀ `i18n.js` dòng 252 (chạy ở `LANG = 'en'`).
9. **BẪY #9 — `smoke.js` stub `localStorage` KHÔNG có `removeItem` và `document` KHÔNG có `createElement('div').style`!**
   Mọi hàm dùng `localStorage.removeItem`, `window.performance`, `window.visualViewport`, `window.matchMedia`, `document.body`, `ctx.createConicGradient`, `ctx.roundRect` **PHẢI** có guard kiểm tra tồn tại (`typeof ... === 'function'` hoặc `try/catch`).
10. **BẪY #10 — `smoke.js` stub `Audio` bằng `FakeAudio` và kiểm tra thứ tự `pause` → `play`!**
    Xem dòng 2158–2213 của `tests/smoke.js`. Đừng phá `stopKeysAlert()`, `lastKeysAlertTag`, `lastKeysPlaybackRate === 0.62`, `preservesPitch === false`, `bossRoarCount`.
11. **BẪY #11 — `flappy/assets/index.html` có thể mất chữ tiếng Việt / mojibake nếu dùng encoding sai!**
    Luôn đọc/ghi UTF-8 (`<meta charset="utf-8">`), không dùng escape lộn xộn.
12. **BẪY #12 — `drawActivePowerIcons(x, y, startY)` đang bị thiếu tham số thứ 3 (`startY = undefined`)!**
    Tạo `ay = NaN`, làm toàn bộ icon power-up tàng hình. Đã xếp sửa ở P1.1.
13. **BẪY #13 — `add_dex.py` bắt buộc `resources.arsc` và `classes.dex` phải `ZIP_STORED` và căn lề 4 byte!**
    Android 11+ từ chối cài APK nếu mất invariant này. Luôn dùng `add_dex.py` (không dùng lệnh `zip -r` thô!) và luôn chạy verify offset `mod 4 = 0`.
14. **BẪY #14 — `smoke.js` chạy `requestAnimationFrame` giả với `clock += 16.7`!**
    Mọi vòng lặp `for (let i = 0; i < 130; i++) frame()` tương đương ~2.17 giây. Đừng tăng độ trễ animation chết/boss quá 1.5–1.9s vì sẽ làm timeout/fail các assertion đếm frame (`recoverDead()` dòng 382).
15. **BẪY #15 — Nhầm thư mục gốc `/JupiterBird` với `/JupiterBird/flappy`!**
    Git repo nằm ở **`flappy/.git`**, KHÔNG phải thư mục cha! APK đầu ra nằm ở **`../JupiterBird2011.apk`** (tính từ `flappy/`).

### 0.4. Bảng theo dõi tiến độ tổng thể (AI cập nhật sau mỗi task)

- [x] **PHASE 0:** [x] `P0.1` · [x] `P0.2` · [x] `P0.3` · [x] `P0.4`
- [ ] **PHASE 1:** [x] `P1.1` · [x] `P1.2` · [x] `P1.3` · [x] `P1.4` · [x] `P1.5` · `P1.3` · `P1.4` · `P1.5` · `P1.6` · `P1.7`
- [x] **PHASE 2:** [x] `P2.1` · [x] `P2.2` · [x] `P2.3` · [x] `P2.4` · [x] `P2.5`
- [x] **PHASE 3:** [x] `P3.1` · [x] `P3.2` · [x] `P3.3` · [x] `P3.4` · [x] `P3.5`
- [x] **PHASE 4:** [x] `P4.1` · [x] `P4.2` · [x] `P4.3` · [x] `P4.4` · [x] `P4.5`
- [x] **PHASE 5:** [x] `P5.1` · [x] `P5.2` · [x] `P5.3` · [x] `P5.4` · [x] `P5.5`
- [x] **PHASE 6:** [x] `P6.1` · [x] `P6.2` · [x] `P6.3` · [x] `P6.4` · [x] `P6.5` · [x] `P6.6` · [x] `P6.7`
- [x] **PHASE 7:** [x] `P7.1` · [x] `P7.2` · [x] `P7.3` · [x] `P7.4` · [x] `P7.5` · [x] `P7.6` · [x] `P7.7` · [x] `P7.8`
- [x] **PHASE 8:** [x] `P8.1` · [x] `P8.2` · [x] `P8.3` · [x] `P8.4` · [x] `P8.5`
- [x] **PHASE 9:** [x] `P9.1` · [x] `P9.2` · [x] `P9.3` · [x] `P9.4` · [x] `P9.5`
- [x] **PHASE 10:** [x] `P10.1` · [x] `P10.2` · [x] `P10.3` · [ ] `P10.4` (optional, skipped) · [x] `P10.5`
- [x] **PHASE 11:** [x] `P11.1` · [x] `P11.2` · [x] `P11.3` · [x] `P11.4`

---

## PHẦN 1: BÁO CÁO ĐÁNH GIÁ TOÀN DIỆN (52 ĐIỂM CHƯA HỢP LÝ)

Mức độ nghiêm trọng:
- **P0 (Blocker):** Mất code, mất asset trong APK, lỗi bảo mật/XSS, crash/treo game, mất save.
- **P1 (Critical):** Bug chức năng hỏng hẳn, UI chồng lấn bấm nhầm, hitbox sai lệch nghiêm trọng, giật lag nặng trên máy yếu.
- **P2 (Major):** Bất hợp lý về thiết kế gameplay/cân bằng/kinh tế/âm thanh/trải nghiệm UX/kiến trúc.
- **P3 (Polish):** Chính tả, nhất quán ngôn ngữ, thẩm mỹ, khả năng bảo trì, tài liệu.

| ID | Mức | Mảng | Vị trí chính xác | Vấn đề thực tế & Tác động | Task sửa |
| :--- | :---: | :--- | :--- | :--- | :---: |
| **B01** | P0 | Git/Build | `flappy/` (`HEAD 65f28a9`) | 3,396 dòng code mới + `tests/smoke.js` (+429 dòng) + `keys_alert.mp3` chưa commit; `build/unsigned.apk` (binary) lại đang bị track trong git; `.gitignore` chỉ có `build/classes/**/*.class`. | P0.1, P0.2 |
| **B02** | P0 | Build | `build.sh:30` | `[ ! -f android/android_asset/index.html ] && cp ...` chỉ copy khi file đích chưa có → build sau khi sửa `assets/index.html` sẽ âm thầm đóng gói HTML cũ! | P0.3 |
| **B03** | P0 | Build | `build.sh:60` | Chỉ append `assets/index.html` vào APK, **bỏ quên `assets/keys_alert.mp3`** (dù APK cũ đang có do đóng gói tay). Chạy `./build.sh` sẽ mất toàn bộ tiếng Boss/Keys! | P0.3 |
| **B04** | P0 | Security/Bug | `index.html:11412-11433` | `showUpdateBanner()` gán `el.innerHTML` trực tiếp từ `url` bên ngoài (DOM XSS), không guard `url` null (`url.split('/tag/')` crash), `REPO` dead code, `el.style = '...'` thiếu tương thích, thiếu `clearTimeout`, `compareVer` lỗi `NaN` với `'1.2-beta'`. | P1.4 |
| **B05** | P0 | Safety/Save | `index.html:11020,11025,11382` | `exitArmedAt` & `resetArmedAt` dùng biến `time`, nhưng `time` **đóng băng** khi mở `panel === 'settings'` → cửa sổ xác nhận 2.5s **không bao giờ hết hạn**, bấm nhầm lần 2 sau 10 phút sẽ **XOÁ SẠCH SAVE**! | P1.2 |
| **B06** | P0 | UI/Bug | `index.html:6587,6640,6661` | `drawActivePowerIcons(x, y, startY)` bị gọi với chỉ **2 tham số** (`startY === undefined`) → `ay = NaN` → **toàn bộ icon power-up đang kích hoạt tàng hình 100%!** | P1.1 |
| **B07** | P0 | Robustness | `index.html:473-545` | `loadStores()` bọc toàn bộ trong 1 `try/catch`, không check `Array.isArray(arr)` (owned) hay `typeof === 'object'` (mixer, stars). Chỉ 1 key JSON hỏng làm bỏ qua toàn bộ việc load skin/story/stars/lang/daily! | P1.3 |
| **B08** | P0 | Android | `MainActivity.java:29-40` | `openUrl(url)` không validate scheme (`http`/`https`) và không `try/catch ActivityNotFoundException` → crash app nếu không có trình duyệt hoặc rủi ro intent injection. | P9.1 |
| **B09** | P1 | UI/Bug | `index.html:6664-6672` | `drawToast()` dùng `time` bị đóng băng khi mở modal panel → toast `'MÀN ĐÃ KHOÁ'`, `'THIẾU XU'`, `'HẾT LƯỢT HÔM NAY'` **không bao giờ biến mất** khi panel còn mở. | P1.2 |
| **B10** | P1 | Robustness | `index.html:746-759` | `makeLayer()` gán tạm biến global `ctx = g` không có `try/finally` → nếu `draw()` throw thì global `ctx` hỏng vĩnh viễn (màn hình đen). Tương tự `buildSkinPreviews():806-819` đổi global `skin` không có `try/finally`. | P1.5 |
| **B11** | P1 | UI/Overlap | `index.html:8052-8066` | Trên `W=360`: nút `daily` (`x=55..305, y=496..540`) **đè trực tiếp lên** `skinRect` (`x=298..352, y=488..542`) 7px! Trên `W=320` đè 14px! Nút `story` cũng chạm mép trên `skinRect` 4px! | P6.2 |
| **B12** | P1 | UI/UX | `index.html:8064,9735` | Nút `journal` chỉ cao `28px` (dưới chuẩn Android 48dp); dòng gợi ý `FLOOR - 42 = 582` chỉ cách đáy nút `journal` (`576`) có **6px**! | P6.2 |
| **B13** | P1 | UI/Notch | `index.html:9741,9802,8040,10310` | `MainActivity` bật `LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES`, nhưng toàn bộ HUD top (`y=10..46`: coin pill, pause/settings, chapter, close journal) **không có Safe Area inset** → bị tai thỏ/camera đục lỗ che khuất! | P2.3 |
| **B14** | P1 | UI/Render | `index.html:10541-10625` | `drawPlayingHUD()` nằm **bên trong** `ctx.translate(sx, sy)` nên màn hình rung làm giật cả điểm số/thanh máu Boss/nút phanh, trong khi `drawPauseButton()` lại đứng yên! | P5.2 |
| **B15** | P1 | UI/Render | `index.html:5276,10532` | Khi `shake > 0` (`sx ∈ [-6,6], sy ∈ [-6,6]`), `drawGround()` vẽ từ `-off` đến `W + 180` (có thể hở dải tím 6px ở mép trái/dưới!). | P5.2 |
| **B16** | P1 | UI/Bug | `index.html:9724,9802,9811,9563,9540` | Pill xu cố định `82px` (ready) / `74px` (play) tràn khi ≥1000 xu; `drawSkinPanel():9563` offset cứng `-110px`; `drawSkinConfirm():9540` icon xu lệch cứng `-26px` đè lên số tiền ≥3 chữ số! | P6.3, P6.4 |
| **B17** | P1 | UI/Bug | `index.html:9031-9055,9598,9610` | Shop skin không có scroll (thêm skin là tràn khỏi `H=720`); tên skin bị ép còn `7px` (`e.w - 72 = 60px`); nút `?` (`e.x+41`, 24×24) **đè lên hình preview chim** gây bấm nhầm! | P6.4 |
| **B18** | P1 | UI/UX | `index.html:10142-10159` + `i18n.js:324` | Story Intro Card **không có nút Đóng/Quay lại**! Bấm nhầm màn buộc phải bấm Start → Pause → Main Menu mới đổi được màn khác! | P6.5 |
| **B19** | P1 | UI/Bug | `index.html:10406` | Mục lục Nhật ký hardcode `i < 8` — thêm kỷ vật thứ 9 sẽ bị nuốt mất âm thầm! Nút close journal floating ở `W-40, y=28` thay vì bám vào khung sách. | P6.6 |
| **B20** | P1 | Hitbox | `index.html:1513-1523,5780` | **Hàm sắt (Màn 28):** hình vẽ lúc ngậm cao ≈ `±22px`, nhưng hitbox elip lại có `jry = 58*0.65 + 12 = 49.7px` (cao **`99.4px`**, gấp >2 lần hình thật!) → chết oan giữa không khí! | P7.2 |
| **B21** | P1 | Hitbox | `index.html:1503-1512,5742` | **Vòng thép 3D (Màn 27):** dùng hộp strip thẳng thay vì khoảng cách vành elip thật, và cộng `rimThick=10` thay vì nửa nét vẽ `5.5` → khe an toàn bị thu hẹp oan `~9px`! Ngoài ra luồn tâm (`|dx|<10`) ở Hard tốc độ `310px/s` chỉ kéo dài `0.032s`! | P7.2 |
| **B22** | P1 | Perf/RAM | `index.html:762-804` | `buildLayers()` build sẵn toàn bộ **10 theme × 3 layer + 16 skin previews + sky + bird + monster ≈ 51 offscreen canvas** ngay lúc init và mỗi lần `resize()`! Trên máy 1080×2400 có thể ngốn **40–80 MB bitmap** và khựng vài trăm ms! | P3.1 |
| **B23** | P1 | Perf/GC | Toàn file (86 dòng gradient) | `createRadialGradient`/`createLinearGradient` tạo mới **mỗi frame** trong `drawBossAttacks()`, `drawHazard()` (ring/jaw), `drawDanger()` (2 full-screen grad!), `drawPlayingHUD()` (Boss HP bar), `drawJournalPage()`. | P3.2 |
| **B24** | P1 | Perf/FX | `index.html:6229-6258,6524-6541` | `crumbs`, `bursts`, `trailPts` liên tục cấp phát object mới và gọi `splice()`/`shift()` trong hot loop. `drawTrail():6341` tạo mảng `cols` 2 chiều mỗi frame! | P3.3 |
| **B25** | P1 | Perf/Loop | `index.html:11373-11397` | `frame(ts)` dùng `if (!last)` (lỗi khi `ts === 0`), kiểm tra `paused` sau khi tính `dt`, liệt kê cứng 9 tên panel thay vì `if (panel)`, chia substep `Math.ceil(dt / 0.008)` gây jitter `2↔3` ở 60Hz (180–240Hz logic!), không có FPS cap/tuỳ chỉnh cho máy yếu/120Hz. `fxFrame` và `trailPts` chạy theo số substep thay vì thời gian thực! | P2.1 |
| **B26** | P1 | Perf/UI | `index.html:9072-9080,8013` | `fitFontSize()` mutate `ctx.font` và gọi `measureText()` lặp mỗi bước `0.5px` không cache, chạy lại mỗi frame. `drawMedal():8013` dùng `shadowBlur = 10` mỗi frame khi mở Dead Panel. | P3.4 |
| **B27** | P1 | Audio | `index.html:2401,2405,10689,10702,10711,10778,10821,10833` | Dùng `setTimeout`/`setInterval` wall-clock cho SFX nối tiếp và fade MP3 → vẫn kêu khi pause/lag/thoát về menu! Không có `masterGain` / `DynamicsCompressorNode` → stack volume `1.5×` gây rè/clip khi Boss gầm + Rush/Caught! | P8.1, P8.2 |
| **B28** | P1 | Audio/Sync | `index.html:1715,1724` | `bossShatter()` phát `keys_alert.mp3` dài `maxMs: 4500ms` (fade `900ms`), nhưng `bossDeathT >= 2.3s` đã chuyển outro → âm thanh và hình ảnh lệch pha `2.2s`! | P8.3 |
| **B29** | P1 | Input | `index.html:11285-11319` | `mousemove`/`mouseup` gắn vào `canvas` thay vì `window` → kéo thanh âm lượng hoặc giữ phanh ra ngoài mép canvas bị **kẹt cứng** `sliderActive`/`brakeHeld`. Desktop không kéo cuộn được list `levels`/`language`. Phím `Escape` trong `play` không mở Pause; `Space`/`Enter` không thao tác được trong panel. `touchstart` nút PHANH không gọi `ensureAudio()` và không kiểm `brakeOverheat > 0`. | P2.4 |
| **B30** | P1 | Missing Feature | Toàn bộ hệ thống cài đặt | **Không hề có Cài đặt Đồ hoạ (Graphics Settings)** để phù hợp máy yếu/trung bình/mạnh (DPR, FPS cap, particle, trail, glow, background, shake, auto-downgrade). | PHASE 4 |
| **B31** | P2 | Date Bug | `index.html:585,8098,9387` | `yesterdayKey()` trừ cứng `86400000ms` → lỗi mất/trùng streak vào ngày đổi giờ DST! `drawModeButtons()` gọi `syncDaily()` mỗi frame (60–120 lần/giây tạo `new Date()` thừa!). | P1.6 |
| **B32** | P2 | Gameplay/Balance | `index.html:892,8247-8251` | `DIFFICULTIES`: cả `easy`/`normal`/`hard` đều có `hits: 15` giống hệt nhau! Riêng **Boss 30** dòng 892 lại cho **Easy = 10 hits, Normal = 15, Hard = 20** (ngược đời: Easy chết nhanh gấp đôi Hard!). | P7.1 |
| **B33** | P2 | Gameplay/Boss | `index.html:1842-2215` | **Boss Red Key (Màn 30)** không có Phase 2 khi HP < 50% (chỉ thêm vết nứt mỹ thuật, nhịp và đòn giống hệt lúc đầy máu). `tentacle` (L2295) và `wave` (L2319) bỏ qua `birdR()` nên power-up `mini` vô tác dụng! Strike (L1754) teleport cứng chim về `(W*0.42, H*0.45)`. Rơi power-up `x2`/`magnet` vô dụng giữa trận boss. | P7.3 |
| **B34** | P2 | Gameplay/Boss | `index.html:1637-1644,4362-4373` | Màn 27 (`rings`) & Màn 28 (`jaw`) được gắn cờ `boss`, nhưng `bossTick()` chỉ nháy màn hình mỗi 8 điểm (không có thanh tiến độ boss/phản hồi vỡ). Màn 24 (`rhythm: true`) vẽ `"BA TIẾNG GÕ"` ở `y=132..148` đè toast (`y=152`) và **không có tiếng gõ audio**! | P7.2, P7.7, P8.4 |
| **B35** | P2 | Gameplay/Hazard | `index.html:1451,1444,1112,1333` | `shardDist(h) = 30 + h.t * 55` phình **vô hạn** (nhất là khi phanh ở Màn 28!). `vortex` chỉ hút dọc `vy` bỏ qua lực ngang. Endless `diagbolt` (mốc 52) spawn ngay giữa màn hình trên đầu chim. `jawPassed` (L1381) thưởng `'LÁCH HÀM!'` ngay cả khi bay tít ở rìa màn hình không hề đi qua hàm! | P7.2, P7.5 |
| **B36** | P2 | Gameplay/Powerup | `index.html:1292,6590-6599,2482` | `ghost` chặn nhặt xu (phạt ngược người chơi!); `drawActivePowerIcons()` không nhân hệ số `1.25×` của Galileo và không hiện số viên `rocketShots`; `slowUntil` ghi mô tả chung nhưng không làm chậm hazard (chỉ đẩy lùi keys). | P7.4 |
| **B37** | P2 | Gameplay/Skins | `index.html:2378-2390,9012-9029,6261-6291` | **Phượng Hoàng (214 xu)** không hồi sinh được khi chết `'faint'` (hết stamina) → vô dụng ở 21/30 màn Story! **Bánh Mì (108 xu)** bị thiếu trong `TRAIL_SKINS` dù comment nói `>= banhmi`, còn `neon` (56 xu) lại có. **Nón lá (141 xu)** chỉ giảm nửa thời gian choáng nhưng đắt hơn `whale` (138), `ring` (124), `ufo` (116), `banhmi` (108)! | P7.6 |
| **B38** | P2 | Economy | `index.html:2362-2367,868-875,9012` | Tổng giá 15 skin là **1,632 xu**, nhưng Story màn 1–29 thưởng **0 xu**, đánh thắng Hard (3★) thưởng **0 xu thêm**, chơi Daily ván 2–3 thưởng **0 xu** — chỉ có duy nhất +500 xu khi phá đảo màn 30 lần đầu! | P7.6 |
| **B39** | P2 | Story/Pacing | `index.html:8398-8436` | Nhảy độ khó gãy nhịp: Màn 19 (`goal 50/Hard 87`), Màn 20 (`goal 70/Hard 109`, `speed 1.30`) rồi Màn 21 tụt xuống `goal 18, speed 0.98, gap 176` (dễ hơn Màn 5!). Đánh chữ `'PHẦN 1 — HẾT'` / `'PHẦN 2 — HẾT'` / `'— CHỜ PHẦN 3 —'` không nhất quán giữa data và `STRINGS.en`. | P7.7, P7.8 |
| **B40** | P2 | UI/Dead | `index.html:9824,9905-9930,11174-11188` | Đợi **1.5s** mới hiện Dead Panel và **1.9s** mới cho bấm thử lại ngay cả khi chết rơi đất/kiệt sức (không có 3 keys đánh!). Thiếu nút **Chọn màn** khi chết ở Story. Bấm `BACK TO MENU` luôn ép `mode = 'endless'`. | P6.7 |
| **B41** | P2 | UI/Shop | `index.html:11067,9505-9507,9624-9643` | Mua xong skin đóng luôn shop (`panel = null`) không cho xem/trang bị/mua tiếp. `drawSkinConfirm()` vẽ 2 lớp overlay đen chồng nhau (~79%). `infoFor` popup không có nút `X` và thiếu `fitFontSize`. | P6.4 |
| **B42** | P2 | UI/Responsive | `index.html:724-744,10143,9965` | `resize()` không dùng `visualViewport`, không clamp tỷ lệ màn rộng (tablet/desktop bị dàn ngang quá rộng làm gameplay quá dễ/boss bay quá xa!). `storyCardLayout()` không clamp `H - 24` dễ tràn khi dịch EN dài. `levelSelectLayout()` chữ `7.5px` khó đọc. | P2.2, P6.5 |
| **B43** | P2 | i18n/Copy | `index.html:8597,8550,9268,9720,9890,11420,1218` | Lỗi chính tả **`"VỐT CÁNH"`** (phải là `"VỖ CÁNH"`), **`"SÚT ĐỘNG!"`** (nên là `"CHẤN ĐỘNG!"`), trùng `"HIỂM HỌA"`/`"HIỂM HOẠ"`, lộn xộn dấu `"KHOÁ"`/`"Khóa"`, `"XOÁ"`, `"HỦY"`. Hardcode tiếng Anh `'SCORE'`, `'BEST'`, `'TAP TO RETRY'` trong chế độ VI! `showUpdateBanner` dùng `'moi'` thiếu dấu và `'click để tải'` trên mobile. | P1.7, P6.7 |
| **B44** | P2 | Android | `MainActivity.java:46,49,55,101-117`, `styles.xml:5`, `Manifest:4,19` | `windowBackground` màu `#4ec0ca` (xanh Flappy) lệch hẳn `#120a2b` (chớp xanh khi mở app!). Không có `onBackPressed()` (bấm Back thoát thẳng app!). `FLAG_KEEP_SCREEN_ON` bật mãi kể cả khi Pause/Menu. `targetSdk 33` đã cũ (nên nâng 35 khi `android.jar` hỗ trợ hoặc ghi rõ điều kiện). `setAllowFileAccess(true)` thừa cho `android_asset`. Không quản lý Audio Focus. | P9.1, P9.2 |
| **B45** | P2 | Build | `build.sh:27,43-44,60,62-68` | Chạy `python3 icon.py` (533 dòng!) mỗi lần build dù icon không đổi. Version hardcode ở **3 nơi** (`version.json`, `CURRENT_VERSION`, `build.sh --version-code/--version-name`). Password keystore hardcode thẳng trong script. Không kiểm tra `zipalign`/verify chữ ký cuối. | P9.3 |
| **B46** | P2 | Perf/Storage | `index.html:1298` | `saveCoins()` gọi `localStorage.setItem` đồng bộ trên **từng đồng xu một** (nên debounce/save khi kết thúc chuỗi hoặc cuối frame/die/pause/visibilitychange). | P3.5 |
| **B47** | P2 | Architecture | `index.html` (11,469 dòng, 280 hàm) | 1 file khổng lồ duy nhất: `drawBirdBody` 962L, `storyLevelConfig`+data 746L, `handleTap` 491L, `drawBossAttacks` 490L, `drawStoryBackground` 471L, `update` 322L, `drawHazard` 311L, `drawRedThing` 300L. Rất khó bảo trì, dễ conflict và làm AI yếu mất context. | PHASE 10 |
| **B48** | P2 | Art/VFX | `index.html:2790-2960,6524-6585` | Không có bảng màu/token thiết kế thống nhất (tông cũ pha lẫn nâu kem `#fdf5d8` kiểu Flappy với tím neon `#120a2b` của Sao Mộc). Không có hàm `shakeScreen()` tập trung (gán tay `shake = ...` khắp nơi, ghi đè yếu→mạnh hoặc ngược lại). Không có hitstop (micro freeze-frame), speedlines, hay feedback nút bấm. | P5.1, P5.2, P5.3 |
| **B49** | P3 | Audio | `index.html:333-340,10657-10853` | Mixer mặc định **4/6 nhóm ở `1.5` (150% max!)** không còn headroom để tăng. Thiếu SFX cho nút UI tap, mở/đóng panel, mua skin, chuyển trang nhật ký, phanh/quá nhiệt, luồn tâm combo tăng cao độ (pitch climb), tiếng gõ màn 24, nhạc nền ambient nhẹ có nút bật/tắt riêng. | P8.4, P8.5 |
| **B50** | P3 | Code Smell | `index.html:1006,11400,248` | `var REPO = 'Dat-12/JupiterBird';` khai báo nhưng không dùng (hardcode lại ở dòng 11440). `drawBird()` line 7974 hardcode `if (skin === 'nonla') drawNonlaFlag();` ngoài `skinGlow()`. `shadeHex()` ở dòng 248 (top-level report đếm 217L tới hàm tiếp theo do nằm cạnh constant). `smoke.js` chỉ test 1 tỷ lệ `360×780` (và 1 check cuối `320px`). | P1.4, P7.6, P11.1 |
| **B51** | P3 | Docs | `README.md:1-54` | Lỗi thời nặng: mô tả v1.0 (~200KB), tuyên bố "không cần quyền mạng / không cần Internet" mâu thuẫn `AndroidManifest.xml:4` (`INTERNET` cho `checkUpdate()`), thiếu hướng dẫn Story 30 màn, Boss, Skin, Daily, Graphics Settings, `tests/i18n.js`, cách build an toàn. | P9.5 |
| **B52** | P3 | Unused/Junk | Root `/opencode_forward.js`, `flappy/shots/*`, `flappy/graphify-out/` | Cần giữ `opencode_forward.js` nếu user đang dùng port forward (KHÔNG tự xoá!), nhưng kiểm tra `.gitignore` để không commit `build/` artifacts, `*.apk`, `__pycache__/`, `.rebuild.lock`. | P0.2, P9.5 |

> **Lưu ý kiểm chứng chính xác:** Static scan ban đầu đếm `ctx.save = 76, ctx.restore = 77` trong `assets/index.html`, nhưng đã kiểm tra tay `drawBossAttacks` dòng 4011/4081/4261 → dòng 4081 là early-exit `ctx.restore(); continue;` hoàn toàn cân bằng runtime. **Không sửa nhầm chỗ đó!**

---

## PHẦN 2: KIẾN TRÚC ĐÍCH, DESIGN SYSTEM & HỆ THỐNG CÀI ĐẶT ĐỒ HOẠ

### 2.1. Sơ đồ phụ thuộc giữa các Phase

```mermaid
flowchart TD
    P0["PHASE 0: Baseline Git + Build Fix"] --> P1["PHASE 1: Bug P0/P1 + State Safety"]
    P1 --> P2["PHASE 2: Frame Loop + Resize + SafeArea + Input"]
    P2 --> P3["PHASE 3: Lazy Cache + Grad Cache + Object Pool"]
    P3 --> P4["PHASE 4: Detailed Graphics Settings"]
    P4 --> P5["PHASE 5: Art Redesign + ScreenShake + VFX"]
    P5 --> P6["PHASE 6: UI/UX + HUD + Panels Overhaul"]
    P6 --> P7["PHASE 7: Gameplay + Boss P2 + Balance + Economy"]
    P7 --> P8["PHASE 8: Audio Mixer + Compressor + MP3 Sync"]
    P8 --> P9["PHASE 9: Android Wrapper + Build + Docs"]
    P9 --> P10["PHASE 10: Modularize index.html -> css/ + js/"]
    P10 --> P11["PHASE 11: Full Test Suite + Version Bump + Final APK"]
```

### 2.2. Định hướng Mỹ thuật mới: "Jupiter Synth-Cosmos" (Cohesive Design System)

Mục tiêu: loại bỏ cảm giác "chắp vá" giữa giấy kem Flappy cũ (`#fdf5d8`) với bầu trời tím Sao Mộc (`#120a2b`), đồng thời vẫn giữ sự ấm áp đặc trưng của Jupiter Bird 2011 (với **Theme toggle** trong Graphics/Settings: `Mặc định: Synth-Cosmos` / `Cổ điển: Retro 2011` để không làm mất lòng người chơi cũ!).

```js
var UI_THEME = {
  cosmos: {
    bgDeep: '#0e0720',
    panelBg: 'rgba(20, 14, 42, 0.94)',
    panelBorder: '#f4b860',
    panelInner: 'rgba(130, 210, 255, 0.22)',
    textPrimary: '#fff6de',
    textSecondary: '#b8c4e0',
    accent: '#ff9f43',
    accentEdge: '#7a3408',
    primary: '#3dd68c',
    primaryEdge: '#155e3c',
    info: '#48b8ff',
    infoEdge: '#184b7a',
    danger: '#ff5c6c',
    dangerEdge: '#6e1622',
    muted: '#5e5d7a',
    mutedEdge: '#2e2d40',
    gold: '#ffd75e',
    backdrop: 'rgba(6, 3, 16, 0.72)'
  },
  classic: {
    bgDeep: '#120a2b',
    panelBg: '#fdf5d8',
    panelBorder: '#c9b46a',
    panelInner: 'rgba(255,255,255,0.85)',
    textPrimary: '#5a3a1a',
    textSecondary: '#8a6a2f',
    accent: '#f6a13a',
    accentEdge: '#7a4a12',
    primary: '#6bbf4a',
    primaryEdge: '#3f7a2a',
    info: '#5a86b8',
    infoEdge: '#2f4f72',
    danger: '#d64545',
    dangerEdge: '#7a1f1f',
    muted: '#8a6a3a',
    mutedEdge: '#5a3f1a',
    gold: '#ffd75e',
    backdrop: 'rgba(0,0,0,0.48)'
  }
};
```

Quy chuẩn kích thước UI bắt buộc (mọi màn từ `W = 320` đến `W = 540`, cao `H = 720`):
- **Touch target tối thiểu:** `h >= 40` (ưu tiên `44–48`) cho mọi nút bấm chính; nút icon vuông tối thiểu `44×44`; nút `×` đóng panel có hitbox tối thiểu `40×40` (hình vẽ vẫn gọn đẹp!).
- **Cỡ chữ tối thiểu:** không chữ nào nhỏ hơn **`9px`** trên logical canvas `720px` (loại bỏ hoàn toàn chữ `7–7.5px`!).
- **Padding ngoài tối thiểu:** `SAFE_TOP` (từ `visualViewport`/CSS inset/fallback `20px` trên Android cutout) và `SAFE_BOT` (`12px`), lề trái/phải ≥ `12px`.
- **Tỷ lệ ngang (`W`):** clamp vùng chơi trong `[320, 480]` căn giữa bằng letterbox sao trời (`WORLD_W`) trên tablet/desktop để độ khó & Boss attack không biến dạng (chi tiết ở P2.2).

### 2.3. Thiết kế Hệ thống Cài đặt Đồ hoạ (`flappy.gfx.v1`)

Lưu trong `localStorage` key `'flappy.gfx.v1'`. Schema JSON:

```json
{
  "preset": "high",
  "resScale": 1.0,
  "fpsCap": 0,
  "particles": 2,
  "trail": 2,
  "bgDetail": 2,
  "glow": 2,
  "shake": 1.0,
  "visualTheme": "cosmos",
  "autoFps": true
}
```

| Preset | `resScale` (nhân DPR, trần 2.0) | `fpsCap` | `particles` | `trail` | `bgDetail` | `glow` | `shake` | Mục tiêu thiết bị |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`ultra_low` (Siêu thấp)** | `0.65` (DPR trần 1.0) | `30` | `0` (Tắt) | `0` (Tắt) | `0` (Nền phẳng tĩnh) | `0` (Tắt) | `0` (Tắt) | Máy Android RAM ≤ 2GB, WebView yếu |
| **`low` (Thấp)** | `0.75` (DPR trần 1.25) | `60` | `1` (50%, cap 24) | `1` (Đơn giản 5 điểm) | `1` (Ít mây, tắt sao nháy) | `0` (Tắt grad/vignette) | `0.5` | Máy tầm thấp, tiết kiệm pin |
| **`medium` (Trung bình)** | `1.0` (DPR trần 1.5) | `60` | `2` (100%, cap 48) | `2` (Đầy đủ 10 điểm) | `1` (Parallax cơ bản) | `1` (Dùng sprite cache) | `1.0` | Máy tầm trung (mặc định an toàn) |
| **`high` (Cao)** | `1.0` (DPR trần 2.0) | `0` (Theo màn 60/90/120Hz) | `2` (100%, cap 64) | `2` (Full + glow lớp ngoài) | `2` (Full parallax + hiệu ứng sống) | `2` (Full glow + vignette + hitstop) | `1.0` | Máy khỏe / flagship |
| **`custom` (Tuỳ chỉnh)** | Người chơi tự chọn bất kỳ mục nào | | | | | | | Tự chuyển sang `'custom'` khi đổi 1 mục lẻ |

> **Auto-FPS Guard (`autoFps: true`):** Trong lúc `state === 'play' && !panel`, theo dõi trung bình trượt `fpsAvg` trong `3.0s` (bỏ qua 2s đầu sau `startGame` / `resume`). Nếu `fpsAvg < 38` và `preset !== 'ultra_low'` (chỉ gợi ý 1 lần/phiên!), hiện toast không chặn màn hình: `'FPS THẤP — HÃY GIẢM ĐỒ HOẠ TRONG CÀI ĐẶT'`. **Không tự ý giật hạ đồ hoạ giữa lúc chơi Boss** (tránh làm người chơi khó chịu).

### 2.4. Kiến trúc Module sau Phase 10 (KHÔNG cần npm/bundler!)

```text
flappy/assets/
├── index.html                  # Shell HTML mỏng (~80 dòng), load CSS + JS theo đúng thứ tự
├── keys_alert.mp3              # Giữ nguyên (packed ZIP_STORED hoặc DEFLATED đã test)
├── css/
│   └── style.css               # Stylesheet + CSS safe-area probe vars
└── js/
    ├── 01_config.js            # Constants, UI_THEME, GFX_PRESETS, SKIN_ORDER/PRICES/NAMES/INFO/ACCENT, DIFFICULTIES, PIPE_THEMES, GROUND_THEMES
    ├── 02_i18n.js              # STRINGS.en, LANG, LANG_OPTIONS, tr(), setLang()
    ├── 03_storage.js           # Safe localStorage helpers, loadStores(), save*(), migrations, daily RNG (mulberry32)
    ├── 04_story_data.js        # STORY_LEVELS (30 màn + artifact + journal + ending lines)
    ├── 05_state.js             # Runtime state vars, pool declarations, uiTime, shakeScreen(), resetChase()
    ├── 06_audio.js             # AudioContext, masterGain, compressor, MIXER_GROUPS, SFX, UI SFX, ambient, keys_alert.mp3 controller
    ├── 07_layers.js            # Lazy offscreen caches (pipe/cap/ground/sky/glow sprites/bird/monster/skinPreview), resize(), safe makeLayer()
    ├── 08_fx.js                # Object pools (crumbs, bursts, trailPts), skinTrailFx, skinFlapFx, skinGlow, hitstop, speedlines
    ├── 09_world.js             # spawnPipe, coins, hazards, powerups, updateCoins, updateHazards, hitsPipe/Hazard/Lethal, hitPipe
    ├── 10_boss.js              # BOSS_SKILLS, Boss Phase 2, updateBossFight, updateBossFx, updateBossSkills, Boss draw fns, RedThing
    ├── 11_render_world.js      # drawSky, drawStoryBackground, drawCloud, drawHills, drawGround, drawPipes, drawHazard, drawRingFront, drawBirdBody, drawKeyMonster, drawCameo
    ├── 12_ui_layout.js         # Safe-area metrics, fitFontSize cache, wrapText cache, tất cả *Layout() & *Rect()
    ├── 13_ui_draw.js           # drawReady, drawPlayingHUD, drawDeadPanel, drawPause, drawSettings, drawGraphics, drawMixer, drawLanguage, drawSkin, drawDaily, drawLevelSelect, drawStoryCard, drawJournal, drawToast
    ├── 14_input.js             # handleTap, touch/mouse/wheel/keyboard listeners, window blur/mouseup/visibilitychange, exit/reset/backHandler
    ├── 15_update_main.js       # startDaily, startGame, flap, die, outro, openStoryClear, update(dt), render(), frame(ts), checkUpdate(), bootstrap
    └── 99_boot.js              # Gọi loadStores/checkUpdate/resize/resetToReady/rAF
```

**Lưu ý quan trọng về phạm vi biến (Scope):** Mọi file `js/*.js` chạy chung dưới 1 namespace `window.JB = window.JB || {}` (hoặc script nối IIFE đơn giản `build`/VM loader trong `smoke.js`/`i18n.js`). Cách đơn giản nhất cho AI yếu: mỗi file khai báo hàm/biến trên `window.JB` HOẶC bọc toàn bộ `01..99` thành 1 global scope sạch không rò rỉ ra `window` (chi tiết chính xác từng dòng code ở **PHASE 10**!).

---

## PHẦN 3: LỘ TRÌNH THỰC THI CHI TIẾT (PHASE 0 → PHASE 11)

---

### PHASE 0: VỆ SINH GIT, ASSET SYNC, `.gitignore` & BUILD PIPELINE

**Mục tiêu:** Bảo vệ toàn bộ 3,396 dòng code hiện tại, không bao giờ bị mất code hay đóng gói thiếu `keys_alert.mp3` khi chạy `./build.sh`.

#### Task P0.1 — Backup & Commit Baseline hiện tại (`P0`)
- **File:** toàn bộ `flappy/`
- **Vấn đề:** `git HEAD` (`65f28a9`) cũ hơn working copy **3,396 dòng**; `keys_alert.mp3` chưa được track. Một lệnh `git checkout` sai sẽ xoá sạch code mới!
- **Thực thi:**
  1. Tạo bản backup ngoài git phòng hờ:
     ```bash
     cd /storage/emulated/0/Agents/Opencode/JupiterBird/flappy
     mkdir -p "$TMPDIR/jb_backup"
     cp -p assets/index.html "$TMPDIR/jb_backup/index.html.baseline"
     cp -p assets/keys_alert.mp3 "$TMPDIR/jb_backup/keys_alert.mp3.baseline"
     cp -p tests/smoke.js "$TMPDIR/jb_backup/smoke.js.baseline"
     ```
  2. Chạy baseline check: `cmp assets/index.html android/android_asset/index.html && node tests/smoke.js && node tests/i18n.js`.
  3. Cập nhật `.gitignore` ở **P0.2** trước, rồi commit sạch baseline (`assets/index.html`, `android/android_asset/index.html`, `assets/keys_alert.mp3`, `android/android_asset/keys_alert.mp3`, `tests/smoke.js`, `.gitignore`).
- **Rủi ro:** Không commit `build/` hay `graphify-out/`.
- **Kiểm chứng:** `git status --short` sạch (trừ những gì đã ignore), `git log -n 2 --oneline` thấy commit baseline.
- **Checklist:** `[x]` Đã backup ra `$TMPDIR` · `[x]` Baseline tests PASS · `[x]` Đã commit baseline an toàn

#### Task P0.2 — Chuẩn hoá `flappy/.gitignore` (`P0`)
- **File:** `flappy/.gitignore` (hiện chỉ có 1 dòng: `build/classes/**/*.class`).
- **Code thay thế toàn bộ `.gitignore`:**
  ```gitignore
  build/
  __pycache__/
  *.pyc
  graphify-out/
  .rebuild.lock
  *.idsig
  *.tmp
  ```
- **Sau đó gỡ binary build đã lỡ track (KHÔNG xoá file trên đĩa!):**
  ```bash
  cd /storage/emulated/0/Agents/Opencode/JupiterBird/flappy
  git rm -r --cached build/ 2>/dev/null || true
  ```
- **Kiểm chứng:** `git status --short` không còn liệt kê `build/unsigned.apk` hay `graphify-out/`.
- **Checklist:** `[x]` `.gitignore` đầy đủ · `[x]` `build/` đã untracked nhưng vẫn còn trên đĩa

#### Task P0.3 — Sửa `flappy/build.sh` để LUÔN sync TOÀN BỘ `assets/` & đóng gói `keys_alert.mp3` (`P0`)
- **File:** `flappy/build.sh` (dòng 29–31 và 59–61).
- **Vấn đề hiện tại:**
  ```bash
  # Dòng 30 — BUG: không ghi đè khi file đích đã tồn tại!
  [ -f assets/index.html ] && [ ! -f android/android_asset/index.html ] && cp assets/index.html android/android_asset/
  # Dòng 60 — BUG: thiếu keys_alert.mp3 (và tương lai thiếu css/*, js/*)!
  python3 -c "import zipfile; z=zipfile.ZipFile('build/unsigned.apk','a'); z.write('android/android_asset/index.html','assets/index.html',zipfile.ZIP_DEFLATED); z.close()"
  ```
- **Giải pháp (code thay thế):**
  1. Dòng 29–31 đổi thành đồng bộ 1 chiều `assets/` → `android/android_asset/` bằng `rm -rf` + `cp -a`:
     ```bash
     # Đồng bộ toàn bộ assets/ sang android/android_asset/ mỗi lần build
     rm -rf android/android_asset
     mkdir -p android/android_asset
     cp -a assets/. android/android_asset/
     ```
  2. Thay dòng 60 bằng script Python duyệt đệ quy `android/android_asset/` (giữ `resources.arsc` và `classes.dex` nguyên vẹn, lưu `.mp3` dạng `ZIP_STORED` để Android WebView/MediaPlayer phát tức thì không giải nén chậm, còn HTML/CSS/JS lưu `ZIP_DEFLATED`):
     ```bash
     python3 -c "
     import os, zipfile
     src = 'android/android_asset'
     with zipfile.ZipFile('build/unsigned.apk', 'a') as z:
       for root, _, files in os.walk(src):
         for f in sorted(files):
           full = os.path.join(root, f)
           rel = os.path.relpath(full, src).replace(os.sep, '/')
           arc = 'assets/' + rel
           ctype = zipfile.ZIP_STORED if f.lower().endswith(('.mp3', '.ogg', '.wav')) else zipfile.ZIP_DEFLATED
           z.write(full, arc, ctype)
     "
     ```
  3. Thêm kiểm chứng bắt buộc ngay sau `APKSIGNER sign` (dòng 69):
     ```bash
     python3 -c "
     import zipfile, sys
     with zipfile.ZipFile('../JupiterBird2011.apk') as z:
       names = set(z.namelist())
       for req in ('assets/index.html', 'assets/keys_alert.mp3', 'classes.dex', 'resources.arsc'):
         if req not in names:
           sys.exit('MISSING IN APK: ' + req)
     print('APK asset check OK:', len(names), 'entries')
     "
     ```
  4. **Bẫy AI yếu:** Tuyệt đối không dùng `z.write` trong `add_dex.py` sai thứ tự khiến `resources.arsc` mất 4-byte alignment; kiểm tra `add_dex.py` vẫn in `mod 4 = 0`.
- **Kiểm chứng:** `./build.sh` exit 0 và in `APK asset check OK` + `unzip -l ../JupiterBird2011.apk | grep assets/`.
- **Checklist:** `[x]` `assets/` sync sạch · `[x]` `keys_alert.mp3` có trong APK · `[x]` `mod 4 = 0` giữ nguyên

#### Task P0.4 — Đồng bộ nguồn Version duy nhất cho `build.sh` (`P2`)
- **File:** `flappy/build.sh` (dòng 43–44) & `flappy/version.json`.
- **Vấn đề:** Version đang hardcode 3 chỗ (`version.json`, `CURRENT_VERSION`, `build.sh --version-name`).
- **Giải pháp:** Đọc `version` (và `versionCode` mới thêm vào `version.json`, ví dụ `{"version":"1.2","versionCode":3,"url":"...","note":"..."}`) trực tiếp trong `build.sh` bằng `python3`:
  ```bash
  VER_NAME="$(python3 -c "import json; print(json.load(open('version.json'))['version'])")"
  VER_CODE="$(python3 -c "import json; print(json.load(open('version.json')).get('versionCode', 3))")"
  ```
  Và thay `--version-code 3 --version-name 1.2` bằng `--version-code "$VER_CODE" --version-name "$VER_NAME"`.
- **Rủi ro:** Giữ nguyên field cũ `version`, `url`, `note` trong `version.json` để bản APK cũ check update không bị lỗi!
- **Kiểm chứng:** `./build.sh` in `versionCode='3' versionName='1.2'` ở `AAPT2 dump badging`.
- **Commit cuối Phase 0:** `git add -A && git commit -m "chore(phase0): backup baseline, fix gitignore and build.sh asset sync"`

---

### PHASE 1: SỬA CÁC LỖI P0/P1 CHÍ MẠNG (BUG LOGIC, STATE, BẢO MẬT, I18N)

**Mục tiêu:** Sửa sạch toàn bộ bug làm hỏng chức năng, mất dữ liệu, lỗ hổng XSS và crash trên `flappy/assets/index.html` mà chưa đổi layout/gameplay.

#### Task P1.1 — Sửa bug icon Power-up tàng hình (`startY = NaN`) (`P0`)
- **File:** `flappy/assets/index.html`
- **Anchor:** `function drawActivePowerIcons(x, y, startY)` (~dòng 6587), `drawChaseMeter()` (~dòng 6640), `drawStaminaBar()` (~dòng 6661).
- **Code lỗi hiện tại:**
  ```js
  function drawActivePowerIcons(x, y, startY) {
    ...
    var ay = startY + Math.floor(ai / 4) * 24; // undefined + 0 = NaN!
  // Tại 6640 và 6661:
  drawActivePowerIcons(x + 8, y + 25); // thiếu tham số thứ 3!
  ```
- **Code mới:**
  ```js
  function drawActivePowerIcons(x, startY) {
    var list = [];
    // ... giữ nguyên logic list, SỬA dur cho Galileo (xem P7.4 sau hoặc làm luôn pw = skin === 'galileo' ? 1.25 : 1)
    for (var ai = 0; ai < list.length; ai++) {
      var it = list[ai];
      var ax = x + (ai % 4) * 22;
      var ay = startY + Math.floor(ai / 4) * 24;
      // ... vẽ icon bình thường
      // Với rocket: vẽ số viên còn lại ngay góc dưới phải icon!
      if (it.kind === 'rocket' && rocketShots > 0) {
        drawText(String(rocketShots), ax + 6, ay + 6, 8.5, '#fff3d2', '#7a2a12');
      }
    }
  }
  ```
  (Nếu chưa muốn đổi chữ `8.5` lên `9` ở Phase 1, dùng `9` luôn để tuân chuẩn ≥9px!)
- **Bẫy:** Không thêm `drawActivePowerIcons` gọi sai số tham số ở chỗ nào khác. Dùng grep `drawActivePowerIcons(` xác nhận đủ cả 2 nơi.
- **Kiểm chứng:** `node tests/smoke.js && node tests/i18n.js` + snippet node kiểm `ay` hữu hạn khi `shield=true` và `drawChaseMeter()`/`drawStaminaBar()` chạy.
- **Checklist:** `[x]` Đã sửa chữ ký hàm `drawActivePowerIcons(x, startY)` · `[x]` `ay` không bao giờ `NaN` · `[x]` Tests PASS

#### Task P1.2 — Tách đồng hồ thực `uiTime` cho xác nhận 2 chạm & Toast (`P0`)
- **File:** `flappy/assets/index.html`
- **Anchor:** `var time = 0;` (~dòng 343), `showToast` (~dòng 667), `exitArmedAt`/`resetArmedAt` (~dòng 364-365, 9286-9289, 11020-11027), `drawToast` (~dòng 6664), `frame()` (~dòng 11373).
- **Vấn đề:** Khi `panel !== null`, `time` ngừng tăng → cửa sổ 2.5s xác nhận `XOÁ TIẾN TRÌNH` / `THOÁT GAME` không bao giờ hết hạn (nguy cơ mất save!), và toast trong panel không bao giờ mờ.
- **Code mới:**
  1. Khai báo gần `var time = 0;`:
     ```js
     var uiTime = Date.now() / 1000;
     function nowSec() { return Date.now() / 1000; }
     ```
     (Dùng `Date.now() / 1000` để hoạt động cả trong Node `smoke.js` vốn không stub `performance.now`, hoặc dùng `(typeof performance === 'object' && performance && typeof performance.now === 'function' ? performance.now() : Date.now()) / 1000` — nhưng **nhớ** `smoke.js` không đẩy `Date.now()`! Để `smoke.js` vẫn test được toast & 2-tap confirm, cập nhật `uiTime += dt` ngay trong `frame()` **TRƯỚC** `if (panel) { render(); return; }`! Đây là cách thông minh nhất vì vừa tiến theo thời gian thật trên máy, vừa tiến đúng theo `frame()` clock trong Node headless test!)
  2. Trong `frame(ts)`: sau khi tính `dt` (clamp `0..0.1`), cộng:
     ```js
     uiTime += dt;
     ```
     (Khởi tạo `var uiTime = 0;` và reset **không** reset `uiTime` trong `resetChase()`!)
  3. Đổi `exitArmedAt`, `resetArmedAt` sang dùng `uiTime`:
     - `handleTap`: `if (exitArmedAt > 0 && uiTime - exitArmedAt < 2.5)` → `exitGame()`; else `exitArmedAt = uiTime;`
     - Tương tự `resetArmedAt`: `if (resetArmedAt > 0 && uiTime - resetArmedAt < 2.5)` → `resetProgress()`; else `resetArmedAt = uiTime;`
     - `drawSettingsPanel`: dùng `exitArmedAt > 0 && uiTime - exitArmedAt < 2.5` và `resetArmedAt > 0 && uiTime - resetArmedAt < 2.5`.
  4. Đổi `showToast()` và `drawToast()` sang dùng `uiTime`:
     - `toast = { text: text, color: color || '#ffffff', until: uiTime + 1.15 };`
     - `if (!toast || uiTime > toast.until) return;`
     - `var left = toast.until - uiTime;`
     - Trong `resetChase()` giữ `toast = null;`, nhưng mở `settings`/`skins`/`levels` không xoá `toast` đột ngột (hoặc chỉ xoá khi `resetToReady()`).
- **Bẫy AI yếu:** Nếu dùng `Date.now()` trực tiếp thì trong `smoke.js` (nơi 180 frame diễn ra trong 5ms thật!), toast và confirm 2.5s sẽ sai thời gian! Dùng `uiTime += dt` trong `frame()` TRƯỚC nhánh `if (panel)` giữ deterministic 100% cho cả browser lẫn test Node!
- **Kiểm chứng:** `smoke.js` (kiểm test 2-tap exit/reset trong Settings!) + `i18n.js` + test node xác nhận mở `settings`, tap `reset` 1 lần, chạy 200 frame (3.3s), tap `reset` lần 2 → **KHÔNG xoá save** (chỉ arm lại)!
- **Checklist:** `[x]` `uiTime` chạy kể cả khi `panel` mở · `[x]` `exitArmedAt`/`resetArmedAt` tự hết hạn sau 2.5s · `[x]` `toast` tự mờ trong panel

#### Task P1.3 — Gia cố `loadStores()` chống JSON hỏng từng key độc lập (`P0`)
- **File:** `flappy/assets/index.html` (~dòng 473–545).
- **Vấn đề:** 1 key hỏng (ví dụ `flappy.owned.v1 = "null"`) throw `TypeError` và bỏ qua toàn bộ các key phía sau (volume, mixer, skin, story, stars, lang, daily).
- **Code mới:** Tạo helper `safeGet(key)` và `safeJson(key, fallback)` + bọc riêng từng cụm load:
  ```js
  function safeGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeJson(key, fallback) {
    var raw = safeGet(key);
    if (!raw) return fallback;
    try {
      var parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }
  ```
  Trong `loadStores()`:
  - `owned`: `var arr = safeJson(OWNED_KEY, null); if (Array.isArray(arr)) { for (...) if (skins[arr[i]]) owned[arr[i]] = true; }`
  - `mixer`: `var mv = safeJson(MIXER_KEY, null); if (mv && typeof mv === 'object' && !Array.isArray(mv)) { ... }`
  - `storyStars`: `var st = safeJson(STORY_STARS_KEY, null); if (st && typeof st === 'object') { ... }`
  - `daily`: `var dv = safeJson(DAILY_KEY, null); if (dv && typeof dv === 'object' && !Array.isArray(dv)) { ... }`
  - `best`, `coins`, `volume`, `storyLevelIdx`: mỗi dòng dùng `safeGet(...)` riêng, check `isFinite(...)` & `clamp(...)`.
  - Bổ sung check `typeof saveBest === 'function'` — không đổi hành vi bình thường (chỉ đảm bảo dữ liệu lỗi tự fallback sạch thay vì crash!).
- **Kiểm chứng:** `smoke.js` + `i18n.js` + test node nhồi `store['flappy.owned.v1'] = 'null'`, `store['flappy.mixer.v1'] = '{bad'`, `store['flappy.storystars.v1'] = '42'`, xác nhận `best`, `coins`, `LANG`, `daily` vẫn load bình thường!
- **Checklist:** `[x]` Mỗi key parse độc lập · `[x]` Check `Array.isArray` & `typeof === 'object'` · `[x]` Corrupt test PASS

#### Task P1.4 — Vá XSS, Crash, Dead Code & i18n trong `showUpdateBanner()` / `checkUpdate()` / `compareVer()` (`P0`)
- **File:** `flappy/assets/index.html` (~dòng 11399–11460).
- **Code lỗi hiện tại:** `innerHTML` từ `url`, `url.split` không guard, `REPO` không dùng, `el.style = ...`, `compareVer` lỗi `NaN`, `'moi'` thiếu dấu, `'click để tải'`, `setTimeout` không huỷ.
- **Code mới:**
  ```js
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
  ```
  Và trong `checkUpdate()`: dùng `UPDATE_URL`, thêm `xhr.timeout = 6000;`, guard `typeof XMLHttpRequest === 'function'` (để hết hẳn log `[Update] Exception: XMLHttpRequest is not defined` rác trong `smoke.js`/`i18n.js`!!), và không dump `console.log` ồn ào khi không có mạng!
- **Bổ sung `STRINGS.en`:**
  - `"mới": "new"`
  - `"Cập nhật mới:": "New update:"`
  - `"Chạm để tải": "Tap to download"`
- **Kiểm chứng:** `node tests/smoke.js && node tests/i18n.js` (phải **không còn** dòng `[Update] Exception: XMLHttpRequest is not defined` nữa!).
- **Checklist:** `[x]` Không còn `innerHTML` · `[x]` Validate HTTPS URL · `[x]` `REPO` được dùng · `[x]` `STRINGS.en` đủ 3 key

#### Task P1.5 — Bọc `try/finally` cho `makeLayer()` và `buildSkinPreviews()` (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 746–760 và 806–819).
- **Code mới:**
  ```js
  function makeLayer(w, h, draw, ox, oy) {
    var k = DPR * S;
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * k));
    c.height = Math.max(1, Math.round(h * k));
    var g = c.getContext('2d');
    g.setTransform(k, 0, 0, k, 0, 0);
    g.imageSmoothingEnabled = true;
    var real = ctx;
    ctx = g;
    try {
      if (ox || oy) ctx.translate(ox || 0, oy || 0);
      draw();
    } finally {
      ctx = real;
    }
    return c;
  }
  ```
  Và trong `buildSkinPreviews()`: bọc vòng lặp `for` trong `try { ... } finally { skin = saved; }`.
- **Kiểm chứng:** `smoke.js` + `i18n.js` PASS.
- **Checklist:** `[x]` `makeLayer` có `try/finally` · `[x]` `buildSkinPreviews` có `try/finally`

#### Task P1.6 — Sửa bug DST ở `yesterdayKey()` & bỏ gọi `syncDaily()` mỗi frame (`P2`)
- **File:** `flappy/assets/index.html` (~dòng 585, 8098, 9387).
- **Code mới:**
  ```js
  function yesterdayKey() {
    var d = new Date();
    d.setDate(d.getDate() - 1);
    return dayKey(d);
  }
  ```
  Và cache `var lastDailyCheckDay = '';` — chỉ chạy full `syncDaily()` khi mở `daily` panel, `startDaily()`, `loadStores()`, hoặc khi `uiTime` qua 10s (thay vì gọi `new Date()` mỗi frame trong `drawModeButtons()` dòng 8098!). Trong `drawModeButtons()` **xoá** dòng `syncDaily();` (vì `loadStores()`, `visibilitychange` khi quay lại app, và tap nút `daily` đều đã gọi `syncDaily()`!).
- **Bẫy:** Giữ hàm `syncDaily()` tồn tại và hoạt động giống hệt (vì `smoke.js` gọi `dbg.syncDaily()` trực tiếp!). Cũng gọi `syncDaily()` trong `visibilitychange` khi `!document.hidden`.
- **Kiểm chứng:** `smoke.js` + `i18n.js` PASS.
- **Checklist:** `[x]` `yesterdayKey` dùng `setDate(getDate() - 1)` · `[x]` `drawModeButtons()` không tạo `Date` mỗi frame

#### Task P1.7 — Dọn lỗi chính tả & thống nhất ngôn ngữ tiếng Việt / `STRINGS.en` (`P2`)
- **File:** `flappy/assets/index.html` (~dòng 334, 1218, 8550, 8597, 9268, 9720, 9890, 9899, 9901, 9914) + **`tests/i18n.js`** + **`tests/smoke.js`**.
- **Danh sách sửa cụ thể:**
  1. `"VỐT CÁNH"` → **`"VỖ CÁNH"`** (ở `MIXER_GROUPS` dòng 334 và key `STRINGS.en` dòng 8597 → `"VỖ CÁNH": "FLAP"`).
  2. `"SÚT ĐỘNG!"` → **`"CHẤN ĐỘNG!"`** (ở `grantPower` dòng 1218 và `STRINGS.en`).
  3. Hardcode tiếng Anh trong VI mode:
     - `drawReady():9720`: `'BEST ' + best` → `tr('KỶ LỤC') + ' ' + best`
     - `drawPausePanel():9268`: `'SCORE ' + score + ' • BEST ' + best` → `tr('ĐIỂM') + ' ' + score + ' • ' + tr('KỶ LỤC') + ' ' + best`
     - `drawDeadPanel():9890, 9899, 9901, 9914`: `'SCORE'` → `'ĐIỂM'`, `'BEST'` → `'KỶ LỤC'`, `'TAP TO RETRY'` → `'CHẠM ĐỂ CHƠI LẠI'`.
     - Thêm vào `STRINGS.en`:
       ```json
       "ĐIỂM": "SCORE",
       "KỶ LỤC": "BEST",
       "CHẠM ĐỂ CHƠI LẠI": "TAP TO RETRY",
       "CHẤN ĐỘNG!": "SHOCKWAVE!"
       ```
     - **BẮT BUỘC cập nhật `tests/smoke.js` dòng 2237** (vì `smoke.js` chạy `LANG = 'vi'`!):
       Đổi `drawn.some(s => s.indexOf('SCORE') !== -1)` → `drawn.some(s => s.indexOf('ĐIỂM') !== -1)`.
     - **Kiểm tra `tests/i18n.js` dòng 252** (chạy `LANG = 'en'`): vẫn assert `'SCORE'`, `'BEST'`, `'TAP TO RETRY'` → **phải PASS nguyên vẹn**!
  4. Thống nhất chuẩn dấu: đổi dần các key nội bộ không nhất quán (`"HIỂM HỌA"` → giữ tạm alias trong `STRINGS.en` nếu còn dùng, thống nhất `"HIỂM HOẠ"`, `"CHÌA KHOÁ"`, `"XOÁ"`, `"HUỶ"` — cẩn thận kiểm grep hết trước khi xoá key cũ trong `STRINGS.en`).
- **Kiểm chứng:** `node tests/smoke.js && node tests/i18n.js` PASS cả 2.
- **Commit cuối Phase 1:** `git add -A && git commit -m "fix(phase1): power icons NaN, uiTime freeze, storage hardening, XSS banner, i18n typos"`

---

### PHASE 2: VÒNG LẶP `frame()`, TIMING, `resize()`, SAFE AREA & HỆ THỐNG INPUT

**Mục tiêu:** Mượt và ổn định trên mọi tần số quét (30/60/90/120Hz), mọi màn hình (320px → tablet, notch/tai thỏ), và điều khiển cảm ứng/phím không bị kẹt.

#### Task P2.1 — Audit & Tối ưu `frame(ts)` + time-gated FX/trail + FPS limiter hook (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 345, 695, 2429, 6273–6306, 11358, 11373–11397).
- **Vấn đề:** `if (!last)` sai khi `ts === 0`; `paused` check sau `dt`; `Math.ceil(dt / 0.008)` gây jitter `2↔3` ở 60Hz (180–240 updates/s!); `fxFrame % 5` và `trailPts.push` chạy theo số substep thay vì giây; chưa có `fpsCap` hook cho Phase 4.
- **Code mới:**
  1. Dòng 345: `var last = null;` (và trong `visibilitychange`: `last = null;`).
  2. Thêm biến đo FPS + FPS cap chuẩn bị cho Phase 4:
     ```js
     var MAX_FRAME_DT = 0.1;
     var MAX_SUBSTEP = 0.009;
     var MAX_STEPS = 6;
     var gfxFpsCap = 0;       // 0 = auto/unlimited, 30 / 60 / 90 / 120
     var fpsAccum = 0;
     var fpsFrames = 0;
     var fpsAvg = 60;
     var fpsLowTime = 0;
     var fpsWarned = false;
     var lastDrawTs = null;
     ```
  3. Thay `frame(ts)`:
     ```js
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
         if (panel) break;
       }
       render();
     }
     ```
  4. Chuyển `fxFrame` → `fxTimer` (`0.083s`, ~12/s) trong `skinTrailFx(dt)`, và truyền `dt` từ `update(dt)` dòng 2429 (`skinTrailFx(dt);`).
  5. Chuyển `updateTrailPts(dt, worldSpeed)` sang `trailTimer` (`0.016s`, ~60Hz, vẫn giữ `trailPts.length === 0` thì push ngay điểm đầu và giới hạn `TRAIL_LEN = trailMaxLen()` cho Phase 4). Reset `trailTimer = 0; fxTimer = 0;` trong `resetChase()`.
- **Kiểm chứng:** `smoke.js` dòng 980 (`dbg.trailPts.length === 10` sau 20 frame 16.7ms) phải PASS! Chạy thêm snippet `node -e` kiểm `steps` tại `0ms, 8.33ms, 16.67ms, 33.33ms, 50ms, 500ms`.
- **Checklist:** `[x]` `last = null` · `[x]` `uiTime` tăng trước `if (panel)` · `[x]` `fxTimer` & `trailTimer` theo thời gian · `[x]` `smoke.js` PASS

#### Task P2.2 — Tối ưu `resize()` + Hỗ trợ `visualViewport` + Clamp tỷ lệ màn rộng (Tablet/Desktop) (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 37–40, 724–744, 11371).
- **Vấn đề:** `window.innerWidth`/`innerHeight` trên Android Chrome/WebView lệch khi thanh điều hướng hoặc bàn phím đổi kích thước; trên tablet ngang (`W = 900`+), game trải rộng bất thường làm khoảng cách Boss/tên lửa/vòng thép sai lệch! Ngoài ra `resize()` gọi lại khi kích thước không đổi (`onorientationchange` đôi khi bắn size `0×0` hoặc trùng!).
- **Code mới:**
  ```js
  var VIEW_W = 360; // logical full screen width
  var OFFSET_X = 0; // letterbox centering offset on wide screens
  var lastResizeKey = '';

  function getViewportSize() {
    var vv = window.visualViewport;
    var cw = vv && vv.width ? vv.width : window.innerWidth;
    var ch = vv && vv.height ? vv.height : window.innerHeight;
    return { w: Math.max(1, Math.round(cw || 360)), h: Math.max(1, Math.round(ch || 720)) };
  }

  function resize(force) {
    var vp = getViewportSize();
    var resMul = (typeof gfx !== 'undefined' && gfx.resScale) ? gfx.resScale : 1;
    var dprCap = (typeof gfx !== 'undefined' && gfx.dprCap) ? gfx.dprCap : 2;
    var rawDpr = window.devicePixelRatio || 1;
    var nextDpr = Math.max(0.5, Math.min(rawDpr, dprCap) * resMul);
    var key = vp.w + 'x' + vp.h + '@' + nextDpr.toFixed(2);
    if (!force && key === lastResizeKey && canvas.width > 0 && canvas.height > 0) return;
    lastResizeKey = key;

    DPR = nextDpr;
    S = vp.h / H;
    VIEW_W = vp.w / S;
    // Clamp gameplay width to [320..480] so tablets/desktop keep fair balance.
    W = clamp(VIEW_W, 320, 480);
    OFFSET_X = (VIEW_W - W) * 0.5;

    canvas.width = Math.max(1, Math.round(vp.w * DPR));
    canvas.height = Math.max(1, Math.round(vp.h * DPR));

    ctx = canvas.getContext('2d', { alpha: false, desynchronized: true }) || canvas.getContext('2d');
    ctx.setTransform(DPR * S, 0, 0, DPR * S, OFFSET_X * DPR * S, 0);
    ctx.imageSmoothingEnabled = true;

    updateSafeArea();
    invalidateLayers(); // Lazy rebuild (Phase 3.1) hoặc buildLayers() tạm ở Phase 2!
    buildLayers();

    if (state === 'ready') {
      bird.x = W * 0.5;
      bird.y = H * 0.5;
    } else if (outroT === 0 && !bossStrike) {
      bird.x = W * 0.42;
    }
    if (bird.y > FLOOR - BIRD_R) bird.y = FLOOR - BIRD_R;
    makeClouds();
  }
  ```
  - **Quan trọng:** Trong `handleTap(cssX, cssY)` và mọi listener `touch`/`mouse`, đổi `cssX / S` → **`(cssX / S) - OFFSET_X`**! Tạo helper `function toLogicalX(cssX) { return cssX / S - OFFSET_X; }` để không bao giờ quên!
  - Trong `render()`: clear cả nền letterbox từ `-OFFSET_X - 20` rộng `VIEW_W + 40` trước khi vẽ world `[0..W]`, và `ctx.clip()` vùng `[0..W, 0..H]` nếu `OFFSET_X > 0` (vẽ thêm viền vũ trụ nhẹ bên ngoài trên tablet!).
  - **Bẫy AI yếu:** Đừng quên khi `win.innerWidth = 320` trong `smoke.js:2226`, `clamp(VIEW_W, 320, 480)` vẫn cho `W > 200` (`OFFSET_X = 0` vì `320` ≤ `360` ≤ `480`). Nên `smoke.js` dòng 2237 PASS 100%!
  - Cũng lắng nghe `window.visualViewport.addEventListener('resize', ...)` (kèm guard tồn tại) và `window.addEventListener('orientationchange', function () { setTimeout(function () { resize(true); }, 120); })`.
- **Kiểm chứng:** `smoke.js` + `i18n.js` + test node `innerWidth=1024, innerHeight=768` xác nhận `W === 480` và `OFFSET_X > 0` và `toLogicalX` map đúng tâm màn hình về `W / 2`.
- **Checklist:** `[x]` `visualViewport` có guard · `[x]` `W` clamp `[320..480]` · `[x]` `toLogicalX` dùng mọi nơi · `[x]` Bỏ rebuild thừa khi size không đổi

#### Task P2.3 — Hệ thống Safe Area Insets cho tai thỏ / đục lỗ Android (`P1`)
- **File:** `flappy/assets/index.html` (`<style>` dòng 8–26 + JS).
- **Vấn đề:** `MainActivity` bật `shortEdges` cutout nên đỉnh màn hình có tai thỏ/camera. Các nút/HUD ở `y = 10..46` bị che khuất!
- **Giải pháp:**
  1. Thêm vào CSS `<style>` để trình duyệt expose `env(safe-area-inset-*)`:
     ```css
     :root {
       --sat: env(safe-area-inset-top, 0px);
       --sab: env(safe-area-inset-bottom, 0px);
       --sal: env(safe-area-inset-left, 0px);
       --sar: env(safe-area-inset-right, 0px);
     }
     ```
  2. Trong JS:
     ```js
     var SAFE_TOP = 0;
     var SAFE_BOT = 0;
     function updateSafeArea() {
       var topPx = 0, botPx = 0;
       try {
         if (window.Android && typeof window.Android.getInsetTop === 'function') {
           topPx = window.Android.getInsetTop() || 0;
           botPx = window.Android.getInsetBottom() || 0;
         } else if (typeof getComputedStyle === 'function' && document.documentElement) {
           var cs = getComputedStyle(document.documentElement);
           topPx = parseFloat(cs.getPropertyValue('--sat')) || 0;
           botPx = parseFloat(cs.getPropertyValue('--sab')) || 0;
         }
       } catch (e) {}
       // Minimum breathing room on tall modern phones (aspect >= 1.95) even if CSS env returns 0.
       if (topPx <= 0 && window.innerHeight / Math.max(1, window.innerWidth) >= 1.95) topPx = 24;
       SAFE_TOP = clamp(topPx / Math.max(0.5, S), 0, 56);
       SAFE_BOT = clamp(botPx / Math.max(0.5, S), 0, 36);
     }
     ```
     (Ghi chú: ở P9.1 ta sẽ thêm `getInsetTop()`/`getInsetBottom()` bên `MainActivity.java` trả về dp/px thật của Android cutout!)
  3. Áp dụng `SAFE_TOP` cho:
     - `pauseRect()` / `settingsRect()`: `y: Math.max(10, SAFE_TOP + 6)`
     - Coin pill `drawReady` & `drawPlayingHUD`: `y: Math.max(10, SAFE_TOP + 6)`
     - `drawChaseMeter` / `drawStaminaBar`: `y: Math.max(64, SAFE_TOP + 58)`
     - Score / Chapter / Boss HP bar: cộng offset `SAFE_TOP * 0.65` (clamp không đụng bird/gameplay!)
     - `journalLayout().close`: gắn theo khung sách `L.bx + L.bw - 38, L.by - 38` (clamp `>= SAFE_TOP + 4`).
- **Bẫy AI yếu:** `smoke.js` giả lập `innerWidth=360, innerHeight=780` → tỷ lệ `2.16 >= 1.95` nên `SAFE_TOP` sẽ tự fallback ~`22px`. Phải đảm bảo mọi nút trong `smoke.js` vẫn click trúng qua getter (`dbg.pauseRect`, `dbg.settingsRect`, v.v.) và không che chim lúc `ready` (`H * 0.5`).
- **Kiểm chứng:** `smoke.js` + `i18n.js` PASS + kiểm tay `SAFE_TOP` trên `360×640` (`0`) vs `360×800` (`~22`).
- **Checklist:** `[x]` CSS `--sat`/`--sab` · `[x]` `updateSafeArea()` có guard · `[x]` Toàn bộ HUD đỉnh dùng `SAFE_TOP`

#### Task P2.4 — Gia cố toàn bộ Input Listeners (Chống kẹt drag/phanh, Keyboard, Desktop Drag) (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 11150–11370).
- **Sửa cụ thể:**
  1. Gắn `mousemove` và `mouseup` (và `blur`) lên **`window`** thay vì `canvas` để kéo slider/giữ phanh ra ngoài mép màn hình vẫn nhả sạch!
  2. Thêm `window.addEventListener('blur', clearAllHolds)` hàm chung:
     ```js
     function clearAllHolds() {
       brakeHeld = false;
       brakeTouchId = null;
       brakeKeyHeld = false;
       sliderActive = false;
       mixerSliderRow = -1;
       langDrag = null;
       levelDrag = null;
     }
     ```
     Gọi `clearAllHolds()` ở `visibilitychange` (khi `hidden`), `touchcancel`, `blur`, và `startGame()`.
  3. Tại `touchstart` nút PHANH (~dòng 11205): gọi `ensureAudio();`, chỉ set `brakePulseUntil = uiTime + 0.25` khi `brakeOverheat <= 0` (nếu đang overheat thì play SFX click tắt & hiện rung nhẹ!). Tương tự cho `keydown` `Shift`/`ArrowDown`.
  4. Dùng `toLogicalX(t.clientX)` ở mọi handler (`touchstart`, `touchmove`, `touchend`, `mousedown`, `mousemove`).
  5. Hỗ trợ kéo chuột (`mousedown`/`mousemove`/`mouseup`) cho scroll `levels`, `language`, và `skins` (sau P6.4!).
  6. Bổ sung phím tắt desktop/tay cầm trong `keydown`:
     - `Escape` hoặc `p`/`P`: khi `state === 'play' && !panel` → mở `'pause'` (và `stopKeysAlert()`); khi `panel === 'pause'` → resume (`panel = null`)!
     - `m`/`M`: toggle mute nhanh (`volume > 0 ? save prevVol & set 0 : restore prevVol`) kèm toast.
     - `Enter`/`Space` trong panel:
       - `panel === 'pause'` → Resume.
       - `panel === 'story'` (`intro`) → Start; (`clear`) → Next level.
       - `panel === 'daily'` → Start Daily.
     - `ArrowLeft`/`ArrowRight` trong `panel === 'journal'` → lật trang trước/sau.
- **Bẫy:** Không phá luồng `smoke.js` vốn gọi `listeners.touchstart` / `listeners.touchend` trực tiếp trên `canvas` với `{ clientX, clientY }` (thiếu `identifier` → vẫn hoạt động vì `undefined !== null`, hoặc test `touchend({ preventDefault() {} })` không có `changedTouches`!). Giữ nguyên phòng thủ `!e || !e.changedTouches`.
- **Kiểm chứng:** `smoke.js` + `i18n.js` PASS + test node `keydown 'Escape'` trong `play` mở `'pause'`, nhấn lần 2 đóng `'pause'`, `blur` nhả sạch `brakeHeld` & `sliderActive`.
- **Checklist:** `[x]` `window` mousemove/mouseup/blur · `[x]` `clearAllHolds()` · `[x]` Keyboard shortcuts · `[x]` Brake check `overheat`

#### Task P2.5 — Xử lý `window.handleAndroidBack()` cho nút Back Android (`P1`)
- **File:** `flappy/assets/index.html` (sẽ được `MainActivity.java` gọi ở P9.1!).
- **Code mới (expose global `window.jbHandleBack`):**
  ```js
  window.jbHandleBack = function () {
    if (panel === 'skins') {
      if (confirmSkin) { confirmSkin = null; return true; }
      if (infoFor) { infoFor = null; return true; }
      panel = null;
      return true;
    }
    if (panel === 'mixer') { panel = prePausePanel ? 'pause' : 'settings'; prePausePanel = null; return true; }
    if (panel === 'language') { panel = langReturn || 'settings'; return true; }
    if (panel === 'graphics') { panel = gfxReturn || 'settings'; return true; }
    if (panel === 'story' && storyCard && storyCard.kind === 'intro') { storyCard = null; panel = 'levels'; return true; }
    if (panel) { panel = null; return true; }
    if (state === 'play') { panel = 'pause'; stopKeysAlert(); sliderActive = false; return true; }
    if (state === 'dead' && time - deadAt > 0.5) { resetToReady(); return true; }
    return false; // ở ready menu không mở panel -> cho phép Android hỏi/thoát
  };
  ```
- **Kiểm chứng:** Test node gọi `window.jbHandleBack()` từ các panel `skins`/`confirmSkin`/`mixer`/`language`/`story`/`play` trả `true` và quay đúng màn cha; từ `ready` trả `false`.
- **Commit cuối Phase 2:** `git add -A && git commit -m "perf(phase2): frame dt/substep fix, visualViewport resize, safe-area, input & back handler"`

---

### PHASE 3: TỐI ƯU HIỆU NĂNG CỐT LÕI, CACHE GRADIENT/SPRITE & OBJECT POOLING

**Mục tiêu:** Cắt 70–85% RAM bitmap lúc khởi động, xoá gần hết cấp phát gradient & object rác mỗi frame, sẵn sàng chạy 60 FPS êm ru trên Android máy yếu.

#### Task P3.1 — Lazy-Build & Cache `pipeLayers` / `capLayers` / `groundLayers` theo theme đang dùng (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 762–804, 5268–5277, và `drawPipes()`).
- **Vấn đề:** Hiện build eager cả 10 theme × 3 layer = 30 offscreen canvases + 16 skin previews + sky + bird + monster = **51 canvas** dù người chơi chỉ đang ở 1 theme!
- **Code mới:**
  ```js
  var THEME_CACHE_MAX = 2;
  var themeCacheOrder = [];

  function ensureThemeLayers(th) {
    if (!PIPE_THEMES[th]) th = 'default';
    if (pipeLayers[th] && capLayers[th] && groundLayers[th]) return;
    pipeLayers[th] = makeLayer(PIPE_W, FLOOR, function () { drawPipeBody(0, 0, PIPE_W, FLOOR, th); });
    capLayers[th] = makeLayer(PIPE_W + 10, PIPE_CAP, function () { drawPipeCap(0, 0, PIPE_W + 10, PIPE_CAP, th); });
    var savedW = W;
    W = savedW + 180;
    try {
      groundLayers[th] = makeLayer(W, GROUND_H, function () { drawGroundArt(th); }, 0, -FLOOR);
    } finally {
      W = savedW;
    }
    themeCacheOrder.push(th);
    while (themeCacheOrder.length > THEME_CACHE_MAX) {
      var old = themeCacheOrder.shift();
      if (old !== th) {
        delete pipeLayers[old];
        delete capLayers[old];
        delete groundLayers[old];
      }
    }
  }
  ```
  - Trong `buildLayers()`: chỉ build `skyLayer`, `monsterLayer`, `monsterStunnedLayer`, `birdLayer`, `birdDizzyLayer`, và `ensureThemeLayers(currentTheme())`. **Lazy-build `skinPreviewLayers`** chỉ khi mở `panel === 'skins'` (xem `ensureSkinPreviews()` bên dưới)!
  - Trong `drawGround()` và `drawPipes()`: gọi `ensureThemeLayers(th)` ngay đầu hàm (O(1) khi đã cache!).
  - Trong `buildSkinPreviews()`: tạo cờ `var skinPreviewsReady = false;`, `buildLayers()` chỉ đặt `skinPreviewsReady = false; skinPreviewLayers = {};`, còn `drawSkinPanel()` và `drawSkinConfirm()` gọi `ensureSkinPreviews()` (build 1 lần duy nhất khi mở Shop!).
- **Bẫy:** Đừng quên khi `resize()` đổi `DPR`/`S`, phải reset `skinPreviewsReady = false` và `pipeLayers = {}; capLayers = {}; groundLayers = {}; themeCacheOrder = [];` trước khi build theme hiện tại!
- **Kiểm chứng:** `smoke.js` + `i18n.js` PASS + snippet node đếm `Object.keys(pipeLayers).length <= 2` sau khi chuyển lần lượt 5 theme!
- **Checklist:** `[x]` Lazy theme cache LRU max 2 · `[x]` Lazy `skinPreviewLayers` · `[x]` Reset đúng khi `resize()`

#### Task P3.2 — Sprite Cache cho Radial Glow (xoá 60+ `createRadialGradient`/frame!) (`P1`)
- **File:** `flappy/assets/index.html` (các hotspot: `drawBossAttacks`:3984,3995,4016,4108,4195,4236; `drawHazard`:5733,5765; `drawDanger`:6704,6710; `drawPlayingHUD`:9766; `drawJournalPage`:10323,10367).
- **Code mới:** Tạo bộ sprite glow offscreen `64×64` build 1 lần duy nhất trong `initGlowSprites()` (và khi `gfx.glow === 0` thì bỏ qua hẳn không vẽ!):
  ```js
  var glowSprites = {};
  var cachedBossHpGrad = null;
  var cachedDangerDarkGrad = null;
  var cachedDangerRedGrad = null;
  var cachedJournalCoverGrad = null;
  var cachedJournalPageGrad = null;

  function makeGlowSprite(stops) {
    var sz = 64;
    var c = document.createElement('canvas');
    c.width = sz;
    c.height = sz;
    var g = c.getContext('2d');
    var gr = g.createRadialGradient(32, 32, 1, 32, 32, 32);
    for (var i = 0; i < stops.length; i++) gr.addColorStop(stops[i][0], stops[i][1]);
    g.fillStyle = gr;
    g.fillRect(0, 0, sz, sz);
    return c;
  }

  function buildGlowSprites() {
    glowSprites = {
      fire: makeGlowSprite([[0, 'rgba(255,245,200,1)'], [0.38, 'rgba(255,155,70,0.68)'], [1, 'rgba(255,60,20,0)']]),
      ember: makeGlowSprite([[0, 'rgba(255,235,170,1)'], [0.45, 'rgba(255,120,40,0.65)'], [1, 'rgba(255,40,10,0)']]),
      cyan: makeGlowSprite([[0, 'rgba(200,245,255,0.95)'], [0.4, 'rgba(90,190,255,0.55)'], [1, 'rgba(60,120,220,0)']]),
      green: makeGlowSprite([[0, 'rgba(235,255,210,1)'], [0.4, 'rgba(120,255,150,0.75)'], [1, 'rgba(60,255,120,0)']]),
      dangerRed: makeGlowSprite([[0, 'rgba(255,90,60,0.85)'], [0.55, 'rgba(190,20,20,0.35)'], [1, 'rgba(80,10,10,0)']])
    };
    // Cache static linear/radial grads rebuilt only on resize
    cachedBossHpGrad = null;
    cachedDangerDarkGrad = null;
    cachedDangerRedGrad = null;
    cachedJournalCoverGrad = null;
    cachedJournalPageGrad = null;
  }

  function drawGlow(name, x, y, r, alpha) {
    if (gfx.glow === 0) return;
    var sp = glowSprites[name];
    if (!sp || alpha <= 0.01) return;
    var prev = ctx.globalAlpha;
    ctx.globalAlpha = prev * alpha;
    ctx.drawImage(sp, x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = prev;
  }
  ```
- **Thay thế ở các hotspot:**
  - `drawBossAttacks`: ember/rain/impact/beam burst/wave cap gọi `drawGlow('fire'|'ember'|'green', x, y, r, alpha)` — **0 gradient allocation per frame!**
  - `drawHazard` `ring` (5733) & `jaw` (5765): gọi `drawGlow('cyan'|'dangerRed', 0, 0, ...)`.
  - `drawDanger` (6704–6715): cache `cachedDangerDarkGrad` & `cachedDangerRedGrad` theo `W, H` (và dùng `globalAlpha = a * 1.6` / `a` khi vẽ!).
  - `drawPlayingHUD` Boss HP bar (9766): dùng `cachedBossHpGrad` (tạo 1 lần theo `by, bh`).
  - `drawJournalPage` (10323, 10367): cache theo tọa độ `r.x, r.y, r.w, r.h` hoặc vẽ bằng `makeLayer`!
- **Bẫy:** `smoke.js` stub `createElement('canvas')` trả `{ width: 0, height: 0, getContext: () => ctx }` — `drawImage` là no-op, hoàn toàn an toàn!
- **Kiểm chứng:** `node tests/smoke.js && node tests/i18n.js` + đếm lại `createRadialGradient` trong hot render loop (giảm từ >15 chỗ xuống 0!).
- **Checklist:** `[x]` `buildGlowSprites()` · `[x]` Boss/Hazard/Danger/HUD/Journal đã dùng sprite/cache

#### Task P3.3 — Object Pooling cho `crumbs`, `bursts`, `bossShards` & Static Table cho `drawTrail` (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 6229–6370, 6524–6585).
- **Vấn đề:** `crumbs.push` + `splice`, `bursts.push` + `shift/splice`, `drawTrail` tạo mảng lồng 2D `cols` mỗi frame.
- **Code mới:**
  1. **Swap-and-pop pool cho `crumbs`** (giữ `crumbs` là Array thật vì `smoke.js` kiểm `dbg.crumbs`!):
     ```js
     var crumbPool = [];
     var CRUMB_HARD_MAX = 64;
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
         c.x = bird.x + rand(-6, 6);
         c.y = bird.y + rand(-6, 6);
         c.vx = rand(o.vx0 != null ? o.vx0 : -90, o.vx1 != null ? o.vx1 : 90);
         c.vy = rand(o.vy0 != null ? o.vy0 : -120, o.vy1 != null ? o.vy1 : 30);
         c.t = 0;
         c.life = o.life || 0.9;
         c.s = o.s || 1;
         c.c = pal[Math.floor(Math.random() * pal.length)];
         c.shape = o.shape || 'ellipse';
       }
     }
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
     ```
  2. Tương tự `burstPool` cho `bursts` (cap 8).
  3. Đưa `TRAIL_COLORS` thành bảng tĩnh cấp module thay vì tạo mảng mới mỗi frame trong `drawTrail()`:
     ```js
     var TRAIL_COLORS = {
       phoenix: [['#ff7a4a', 7], ['#ffd36b', 3.4]],
       galileo: [['#7ad4ff', 5], ['#ff9a5a', 2.2]],
       jupiter: [['#f3c98a', 6], ['#e2785a', 3]],
       neon: [['#3df2ff', 5], ['#ff4fd8', 2.8]],
       robot: [['#7ab8ff', 4.5], ['#c8e0ff', 2]],
       nonla: [['#7ec46a', 4], ['#d8e8a8', 1.8]],
       ring: [['#b9a8ff', 5]]
     };
     ```
  4. Dùng pool vòng tròn `trailPts` (reuse object `{ x, y, t }` thay vì `trailPts.push({ ... })` + `shift()`): giữ array độ dài tối đa `TRAIL_LEN`, tái sử dụng object pop ra qua `trailPool`!
- **Kiểm chứng:** `smoke.js` + `i18n.js` PASS (đặc biệt check `dbg.trailPts.length === 10` và `dbg.crumbs`).
- **Checklist:** `[x]` `crumbPool` swap-pop · `[x]` `burstPool` swap-pop · `[x]` `TRAIL_COLORS` static · `[x]` `trailPool` zero-alloc

#### Task P3.4 — Cache `fitFontSize()` & Loại bỏ `shadowBlur` trong `drawMedal()` (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 8011–8018, 9072–9080).
- **Code mới:**
  1. Cache `fitFontSize` (reset khi đổi `LANG`):
     ```js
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
       fontFitCache[key] = s;
       return s;
     }
     ```
     Trong `setLang()`: thêm `fontFitCache = {};`. (Giới hạn nếu `Object.keys(fontFitCache).length > 300` thì clear.)
  2. Trong `drawMedal()` dòng 8011–8018: xoá `ctx.shadowBlur = 10; ctx.shadowColor = m.edge;`, thay bằng vòng hào quang `rgba` 2 lớp nhẹ (rẻ gấp 10× trên mobile canvas!).
- **Kiểm chứng:** `smoke.js` + `i18n.js` PASS + grep `shadowBlur` chỉ còn duy nhất bên trong `drawKeyMonster` (được cache 1 lần vào offscreen layer!).
- **Checklist:** `[x]` `fitFontSize` có cache + giữ nguyên `ctx.font` · `[x]` `drawMedal` bỏ `shadowBlur`

#### Task P3.5 — Debounce `saveCoins()` giảm I/O `localStorage` (`P2`)
- **File:** `flappy/assets/index.html` (~dòng 555, 1298, 2392, 11364).
- **Code mới:** Thêm cờ `coinsDirty = false;`, hàm `markCoinsDirty()` và `flushCoins()` (gọi trong `die()`, `openStoryClear()`, `buySkin()`, `resetProgress()`, `visibilitychange` khi `hidden`, và mỗi `1.5s` trong `update()` khi `coinsDirty`). Trong `updateCoins()` dòng 1298 đổi `saveCoins()` → `markCoinsDirty()`. (Giữ `saveCoins()` đồng bộ cho `buySkin`/`startDaily`/`resetProgress`/`openStoryClear`!).
- **Kiểm chứng:** `smoke.js` (kiểm test nhặt xu + save coins trong `smoke.js`! Nếu test assert `store['flappy.coins.v1']` ngay lập tức sau 1 frame nhặt xu → **check bằng grep `flappy.coins.v1` trong `smoke.js`**; nếu có assert ngay lập tức thì flush ngay sau khi nhặt combo hoặc giữ `saveCoins()` khi `mode === 'test'` — an toàn hơn: flush ngay khi kết thúc frame nếu `coinsDirty` → 1 lần write/frame tối đa thay vì 5 lần khi nam châm hút chùm xu!).
- **Commit cuối Phase 3:** `git add -A && git commit -m "perf(phase3): lazy theme/skin caches, glow sprites, object pools, font cache, coin flush"`

---

### PHASE 4: HỆ THỐNG CÀI ĐẶT ĐỒ HOẠ CHI TIẾT (THEO YÊU CẦU TRỰC TIẾP CỦA USER)

**Mục tiêu:** Cho phép người chơi tuỳ chỉnh chi tiết chất lượng đồ hoạ phù hợp mọi thiết bị (từ Android 2GB yếu đến flagship 120Hz), kèm Auto-FPS Guard!

#### Task P4.1 — Schema `gfx`, `GFX_PRESETS`, `loadGfx()` & `saveGfx()` (`P1`)
- **File:** `flappy/assets/index.html`
- **Thêm constant & hàm:**
  - `var GFX_KEY = 'flappy.gfx.v1';`
  - `var GFX_PRESETS` với 4 cấu hình đúng bảng Mục `2.3` (`ultra_low`, `low`, `medium`, `high`), mặc định `'medium'` cho an toàn mọi máy (hoặc tự đoán `'low'` nếu `navigator.deviceMemory <= 2` / `navigator.hardwareConcurrency <= 4`, có guard!).
  - `var gfx = cloneGfxPreset(detectDefaultPreset());`
  - `applyGfx()`: đồng bộ `gfxFpsCap = gfx.fpsCap`, gọi `resize(true)` chỉ khi `resScale`/`dprCap` thực sự đổi, cập nhật `trailPts` cap (`0` / `5` / `10`), `clouds` count (`0` / `3` / `6`).
  - Load/validate trong `loadStores()` (mỗi field clamp/whitelist chặt — JSON hỏng tự fallback `'medium'`).
  - Save qua `saveGfx()`.
- **Bẫy:** Không đổi `smoke.js` mặc định sang `ultra_low` (sẽ làm `trailPts.length` khác `10` ở `smoke.js:980`!). Mặc định khi `navigator.deviceMemory` không tồn tại (Node `smoke.js`) phải là `'high'` hoặc `'medium'` có `trail: 2`, `particles: 2`! → Chọn mặc định **`'medium'`** với `trail: 2`, `particles: 2`, `resScale: 1.0`, `dprCap: 2`, `fpsCap: 0` (hoặc `'high'` mặc định và chỉ tự chọn `'low'` khi `navigator.deviceMemory <= 2`). **Tốt nhất:** `detectDefaultPreset()` trả `'high'` nếu không có thông tin phần cứng yếu, để `smoke.js` PASS 100% và người dùng máy khoẻ có full đẹp ngay!
- **Checklist:** `[x]` 4 preset + custom · `[x]` Validate schema · `[x]` `applyGfx()` không crash trong Node

#### Task P4.2 — Nối mọi công tắc Đồ hoạ vào Pipeline Render & Physics (`P1`)
- **Đấu nối cụ thể từng toggle:**
  1. `resScale` & `dprCap`: nối vào `resize()` (đã có hook từ P2.2).
  2. `fpsCap`: nối vào `gfxFpsCap` trong `frame()` (đã có hook từ P2.1).
  3. `particles` (`0`=Tắt / `1`=50% cap 24 / `2`=100% cap 64): nối vào `spawnCrumbs()`, `spawnBurst()` (nếu `0` vẫn vẽ chữ `'+1'`/`'RẦM!'`, chỉ tắt tia & bụi!), `bossShards` (nếu `0` giảm còn 8 mảnh, `1` = 16 mảnh, `2` = 30 mảnh).
  4. `trail` (`0`=Tắt / `1`=Đơn giản 5 điểm / `2`=Đầy đủ 10 điểm): nối vào `updateTrailPts()` & `drawTrail()` (mức `1` vẽ 1 nét màu chính duy nhất thay vì 2 nét chồng!).
  5. `bgDetail` (`0`=Tĩnh phẳng / `1`=Cơ bản / `2`=Đầy đủ):
     - `0`: không vẽ `drawSkyLive()` sao nháy/hành tinh phụ, chỉ vẽ nền tĩnh + `drawGround()`, `clouds` = 0.
     - `1`: 3 mây, không hiệu ứng tia nền/particle môi trường.
     - `2`: 6 mây + full `drawSkyLive()` + `drawStoryBackground()` đầy đủ.
  6. `glow` (`0`=Tắt / `1`=Nhẹ / `2`=Đầy đủ): nối vào `drawGlow()`, `drawDanger()` vignette, `skinGlow()` (`0` tắt hào quang nhấp nháy phụ), hitstop (chỉ bật khi `glow >= 1`).
  7. `shake` (`0` / `0.5` / `1.0`): nối vào `shakeScreen()` ở P5.2 (`sy/sx *= gfx.shake`).
  8. `visualTheme` (`'cosmos'` / `'classic'`): nối vào hàm `uiPalette()` ở P5.1!
  9. `autoFps` (`true` / `false`): nối vào `checkAutoFps(sec)` ở P4.4.
- **Checklist:** `[x]` Đủ 9 thông số nối thật (không có nút giả!) · `[x]` Mức `0` vẫn rõ ràng playable (không tắt telegraph Boss/hitbox!)

#### Task P4.3 — Panel UI `'graphics'` (mở từ Settings & Pause!) (`P1`)
- **File:** `flappy/assets/index.html`
- **Vị trí mở:** Thêm nút **`ĐỒ HOẠ`** trong `drawSettingsPanel()` (và trong `drawPausePanel()` nếu đủ chỗ — kiểm kỹ chiều cao panel ≤ `H - 24`!).
  - `gfxReturn = 'settings' | 'pause'`, nhấn `×` hoặc `Escape`/Back quay đúng panel cha!
- **Layout `graphicsPanelLayout()` (responsive, có scroll nếu màn thấp `H < 720`):**
  - `pw = Math.min(W - 24, 326)`, `ph = Math.min(H - 36, 560)`
  - Hàng 1: **4 nút Preset pill** (`SIÊU THẤP` · `THẤP` · `VỪA` · `CAO`) — highlight preset đang chọn (nếu `'custom'` hiện badge nhỏ `TUỲ CHỈNH`).
  - Hàng 2..9 (mỗi hàng 40px, nút cycle bên phải rộng `98px`, vùng tap rộng `>= 40px`):
    - `ĐỘ PHÂN GIẢI`: `65%` / `75%` / `100%` (kèm hiển thị ước lượng px `w×h`)
    - `GIỚI HẠN FPS`: `30` / `60` / `90` / `120` / `TỰ ĐỘNG`
    - `HẠT HIỆU ỨNG`: `TẮT` / `ÍT` / `ĐẦY ĐỦ`
    - `VỆT ĐUÔI`: `TẮT` / `GỌN` / `ĐẦY ĐỦ`
    - `CHI TIẾT NỀN`: `TĨNH` / `CƠ BẢN` / `ĐẦY ĐỦ`
    - `ÁNH SÁNG & GLOW`: `TẮT` / `NHẸ` / `ĐẦY ĐỦ`
    - `RUNG MÀN HÌNH`: `TẮT` / `VỪA` / `MẠNH`
    - `PHONG CÁCH UI`: `COSMOS` / `CỔ ĐIỂN`
    - `CẢNH BÁO FPS THẤP`: `BẬT` / `TẮT`
  - Hàng cuối: Nút **`MẶC ĐỊNH`** + hiển thị **`FPS HIỆN TẠI: XX`** nhỏ góc dưới để người chơi tự test trực tiếp!
- **Bổ sung `STRINGS.en`:** Tất cả nhãn trên (ít nhất ~25 keys — chạy `node tests/i18n.js` xác nhận 0 missing!).
- **Checklist:** `[x]` Mở từ Settings (và Pause) · `[x]` Mọi hàng chạm đổi ngay & lưu `localStorage` · `[x]` `i18n.js` PASS

#### Task P4.4 — Auto-FPS Guard (`checkAutoFps`) (`P2`)
- **Code mới:**
  ```js
  function checkAutoFps(sec) {
    if (!gfx.autoFps || fpsWarned || gfx.preset === 'ultra_low') return;
    if (introT < 2.0) { fpsLowTime = 0; return; }
    if (fpsAvg < 38) {
      fpsLowTime += sec;
      if (fpsLowTime >= 3.0) {
        fpsWarned = true;
        showToast(tr('FPS THẤP — GIẢM ĐỒ HOẠ TRONG CÀI ĐẶT'), '#ffcf6b');
      }
    } else {
      fpsLowTime = Math.max(0, fpsLowTime - sec * 0.5);
    }
  }
  ```
- **Checklist:** `[x]` Không tự giật hạ đồ hoạ giữa trận · `[x]` Chỉ gợi ý tối đa 1 lần/phiên · `[x]` Có key `STRINGS.en`
- **Commit cuối Phase 4:** `git add -A && git commit -m "feat(phase4): detailed graphics settings (presets, 9 toggles, live FPS, auto-FPS guard)"`

---

### PHASE 5: NÂNG CẤP MỸ THUẬT, DESIGN SYSTEM, SCREEN SHAKE & VFX

**Mục tiêu:** Lột xác cảm giác hình ảnh & độ "đã tay" (game feel) khi chơi — vừa đẹp hơn rõ rệt vừa nhẹ trên máy yếu nhờ hệ thống `gfx` Phase 4.

#### Task P5.1 — Triển khai `UI_THEME` (`cosmos` & `classic`) + Helper `uiPalette()` (`P2`)
- **File:** `flappy/assets/index.html`
- **Thực thi:**
  1. Thêm object `UI_THEME` đúng Mục `2.2` và helper `function uiPalette() { return UI_THEME[gfx.visualTheme] || UI_THEME.cosmos; }`.
  2. Refactor `drawPanelCard(L)`, `drawPanelButton()`, `drawPanelClose()`, `drawSlider()`, `drawStoryButton()` đọc màu từ `uiPalette()` (không hardcode `#fdf5d8` / `#c9b46a` rải rác nữa!).
  3. Trong chế độ `'cosmos'`, các card tối trong suốt có viền vàng-hổ phách/cyan tinh tế đồng nhất với bầu trời Sao Mộc, tăng độ tương phản chữ! Chế độ `'classic'` giữ đúng vẻ giấy kem 2011 cho fan hoài cổ.
- **Bẫy:** Khi đổi `visualTheme`, kiểm tra tất cả nhãn chữ đều có tỷ lệ tương phản tốt (không vẽ chữ nâu tối `#5a3a1a` trên nền tối `#140e2a`!).
- **Checklist:** `[x]` `drawPanelCard`/`Button`/`Slider` dùng `uiPalette()` · `[x]` Chữ dễ đọc ở cả `cosmos` lẫn `classic`

#### Task P5.2 — Hàm tập trung `shakeScreen(amt, dirX, dirY)` & Fix khe hở nền khi rung (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 378, 995, 1549, 1560, 1582, 1642, 1710, 1748, 1995, 2011, 2121, 2145, 2153, 2207, 2288, 2431, 2463, 2582, 2737, 10522–10625).
- **Vấn đề:** Hiện gán tay `shake = ...` lộn xộn (đôi chỗ ghi đè shake lớn bằng shake nhỏ!), **lắc luôn cả `drawPlayingHUD()`**, và để hở dải tím 6px ở mép trái/dưới khi rung!
- **Code mới:**
  ```js
  var shakeX = 0, shakeY = 0;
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
  ```
  - Thay toàn bộ gán `shake = X` / `shake = Math.max(shake, X)` bằng `shakeScreen(X)`:
    - `die('ground'|'faint'|'lethal'|'caught')`: `shakeScreen(1.0)` (trước đây `die()` **quên không rung** khi rơi đất/chết bẫy!!).
    - `hitPipe()` (bị choáng): `shakeScreen(0.95)`; (vỡ khiên / khiên sắt): `shakeScreen(0.65)`.
    - `smashPipe()`: `shakeScreen(0.55)`.
    - `grantPower('boost'|'stun')`: `shakeScreen(0.35)`.
    - `bossStrike` hit: `shakeScreen(1.2)`.
    - `bossShatter()`: `shakeScreen(1.6)`.
    - `phoenix` revive: `shakeScreen(0.9)`.
    - Luồn tâm `ring` (combo ≥ 2): `shakeScreen(0.22)`.
  - Trong `render()`:
    1. **Đưa `drawPlayingHUD()` RA NGOÀI `ctx.restore()`** (ngang hàng `drawPauseButton()` dòng 10628) để HUD luôn sắc nét đứng yên!
    2. Trong `drawGround()`: vẽ tràn biên thêm `16px` trái/phải và `12px` dưới (hoặc vẽ `ctx.fillStyle` màu nền đất phủ `y = FLOOR..FLOOR+GROUND_H+24, x = -24..W+24` ngay sau `drawImage`), xoá 100% khe hở tím khi rung mạnh!
    3. Có thêm rung định hướng nhỏ `(shakeX * 0.4 + rand(-1,1) * 0.6) * shake * 6`.
- **Checklist:** `[x]` `shakeScreen()` dùng thống nhất mọi nơi · `[x]` `die()` có rung · `[x]` `drawPlayingHUD()` không rung theo thế giới · `[x]` Không hở viền khi rung

#### Task P5.3 — Hitstop (Freeze-frame micro) & Speedlines & Phản hồi bấm nút (`P2`)
- **File:** `flappy/assets/index.html` (`update()`, `render()`).
- **Thực thi:**
  - Thêm `var hitstopTimer = 0;` — hàm `triggerHitstop(sec)` (chỉ chạy khi `gfx.glow >= 1`, tối đa `0.09s`, không chặn `uiTime`!).
  - Gọi `triggerHitstop(0.045)` khi: `smashPipe()`, `hitPipe()` (va chạm mạnh), `bossStrike` hit (`0.07s`), `bossShatter()` (`0.09s`), `phoenix` hồi sinh (`0.07s`).
  - Trong `frame()`: nếu `hitstopTimer > 0`, trừ `hitstopTimer -= dt`, giữ nguyên thế giới, vẫn cộng `uiTime` và `render()` (tạo cảm giác "đầm" cực sướng khi đấm trúng Boss!).
  - Vẽ **speedlines** nhẹ hai bên mép khi `boostUntil > time` hoặc `endlessSpeedMult() >= 1.35` (tắt nếu `gfx.bgDetail === 0`).
  - Khi `uiButtonDown` (nhấn giữ nút trên menu/panel), thu nhỏ nút `scale(0.96)` (feedback tactile rõ ràng!).
- **Checklist:** `[x]` Hitstop chỉ ≤0.09s và tắt ở `gfx.glow === 0` · `[x]` Không kẹt game (kiểm `smoke.js`)

#### Task P5.4 — Nâng cấp Particle VFX cho va chạm, chết, luồn tâm, hồi sinh & Boss shatter (`P2`)
- **File:** `flappy/assets/index.html` (`spawnBurst`, `drawBursts`, `updateCrumbs`, `drawCrumbs`, `drawBossShatterFx`).
- **Thực thi:**
  - Nâng cấp `spawnCrumbs` hỗ trợ **tùy chọn vị trí `(x, y)`** (hiện tại luôn spawn ở `bird.x, bird.y`!), thêm `shape: 'star' | 'ring' | 'shard'`.
  - Khi `shield` vỡ / `robot` khiên sắt vỡ: bắn 10 mảnh xanh cyan toả tròn + vòng sóng xung kích.
  - Khi `phoenix` hồi sinh: 16 tia lửa + 2 vòng `spawnBurst` vàng/cam.
  - Khi `bossShatter()`: 3 đợt nổ lệch `0.15s`, `0.4s` theo `bossDeathT`, kèm vòng sáng mở rộng (`drawGlow('fire', ...)`).
  - Bổ sung `TRAIL_SKINS.banhmi = 1;` và màu vụn bánh mì vàng nâu ấm (`['#e8b872', '#b87832']`) trong `TRAIL_COLORS` (sửa luôn B37!).
  - Tất cả tự co giãn theo `gfx.particles` (Phase 4) nên không tụt FPS trên máy yếu!
- **Checklist:** `[x]` Mọi FX tôn trọng `gfx.particles` · `[x]` `banhmi` có trail · `[x]` `smoke.js` PASS

#### Task P5.5 — Cải thiện thị giác Bầu trời & Chiều sâu Parallax (`P3`)
- **File:** `flappy/assets/index.html` (`drawSky()`, `drawHills()`, `drawStoryBackground()`).
- **Thực thi:** Thêm lớp đồi/vành đai mây xa tốc độ `0.25×` (khi `gfx.bgDetail >= 1`), thêm hạt bụi vũ trụ lơ lửng (`bgDetail === 2`, dùng pool tĩnh 18 hạt không tạo object mới), phân biệt rõ hơn ánh sáng của `theme === 'deep'` (hố đỏ sáng âm ỉ ở đáy theo `redThing`!) và `theme === 'storm'` (chớp sét ngắn ở hậu cảnh, tắt khi `gfx.glow === 0`).
- **Bẫy:** Không chạy `createLinearGradient` mới mỗi frame ở `drawStoryBackground()` — cache background layer theo `(theme, W, H, visualTheme)` giống `skyLayer`!
- **Commit cuối Phase 5:** `git add -A && git commit -m "feat(phase5): cosmos/classic UI theme, centralized shakeScreen, hitstop, VFX polish & cached parallax"`

---

### PHASE 6: REDESIGN UI/UX, HUD, MENU, SHOP, STORY, JOURNAL & DEAD PANEL

**Mục tiêu:** Zero overlap trên mọi màn (`320×568` → `360×780` → `480×900` → tablet), touch target ≥ 40–48px, chữ ≥ 9px, luồng thao tác nhanh gọn nhất.

#### Task P6.1 — Nền tảng Layout Responsive & Nút `drawUiButton()` dùng chung (`P1`)
- **Thực thi:** Chuẩn hoá `drawPanelButton()` dùng `fitFontSize(label, b.w - 18, size || 13, 9)` **bên trong** (từ nay không bao giờ còn nút nào bị chữ tràn mép!). Hỗ trợ vẽ viền đáy 3D dày hơn (`+2px`) + highlight trên cùng để nút nổi bật, hiện đại.

#### Task P6.2 — Sửa hoàn toàn chồng lấn Màn hình chính (`drawReady`, `modeRects`, `skinRect`) (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 8052–8110, 9713–9736).
- **Lỗi cũ đã đo được:** `daily` (`x=55..305, y=496..540`) **đè lên** `skinRect` (`x=298..352, y=488..542`)! `journal` cao chỉ `28px`! Dòng gợi ý cách đáy `journal` 6px!
- **Layout mới (không thể chồng lấn ở mọi `W ∈ [320, 480]`):**
  - Đỉnh trái: Coin pill động chiều rộng (xem P6.3), `y = SAFE_TOP + 6`.
  - Đỉnh phải: Nút `settingsRect()` (`44×44`), `y = SAFE_TOP + 6`.
  - **Đưa `skinRect()` lên cạnh coin pill hoặc góc trên phải bên trái nút Settings?** Tốt nhất: **đặt `skinRect()` thành nút icon chim + chữ `'SKIN'` ở góc dưới trái hoặc hàng dưới bên cạnh `journal`!** Cụ thể trên `H = 720`, `FLOOR = 624`:
    ```js
    function skinRect() {
      var R = modeRects();
      return { x: R.endless.x + R.endless.w - 44, y: R.journal.y, w: 44, h: 40 };
    }
    function modeRects() {
      var bw = clamp(W - 48, 224, 280);
      var bx = (W - bw) / 2;
      var by = 374; // dưới chim đang bay ở y=305 (bob ±8 -> tối đa 330!)
      var jGap = 10;
      var skinW = 88;
      return {
        endless: { x: bx, y: by, w: bw, h: 46 },
        story:   { x: bx, y: by + 54, w: bw, h: 46 },
        daily:   { x: bx, y: by + 108, w: bw, h: 46 },
        journal: { x: bx, y: by + 162, w: bw - skinW - jGap, h: 40 },
        // skinButton nằm ngay cạnh phải journal, hoàn toàn không đụng 3 nút chính!
      };
    }
    // skinRect():
    // { x: bx + bw - skinW, y: by + 162, w: skinW, h: 40 }
    ```
    **Kiểm chứng toạ độ trên `W = 320`:**
    - `bw = 272`, `bx = 24..296`.
    - Title: `y = 118` / `162`, Best: `y = 204`, Bird bay lơ lửng tại `y = 290` (vùng `260..320`).
    - `endless`: `374..420` (`h=46`)
    - `story`: `428..474` (`h=46`)
    - `daily`: `482..528` (`h=46`)
    - `journal` (`x=24..198, y=536..576, h=40`) + `skinRect` (`x=208..296, y=536..576, h=40`) → **ZERO OVERLAP!** Touch target đều ≥ `40px`!
    - Hint text: `y = 598` (`FLOOR = 624`, cách `journal` 22px, cách đất 26px)!
  - **Nhớ:** Cập nhật `bird.y = 290` khi `state === 'ready'` trong `drawReady()` (hoặc `resetToReady()`). Kiểm tra `smoke.js`/`i18n.js` vẫn click đúng qua `dbg.modeRects` và `dbg.skinRect` (cả 2 test đều đọc rect động từ `__dbg`, nên **tự khớp 100%!**).
- **Checklist:** `[x]` Zero overlap ở `W=320, 360, 480` · `[x]` Mọi nút `h >= 40` · `[x]` `smoke.js` & `i18n.js` PASS

#### Task P6.3 — Pill Xu tự co giãn chiều rộng + HUD trong màn chơi sắc nét (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 9723–9727, 9738–9815).
- **Thực thi:**
  1. Tạo helper `drawCoinPill(x, y, val, h)`: đo `ctx.measureText(String(val)).width` để tính `pillW = Math.max(66, 36 + textW + 14)` — không bao giờ tràn dù có `999,999` xu!
  2. Trong `drawPlayingHUD()`:
     - Dùng `SAFE_TOP` cho coin pill (trái) và `pauseRect()` (phải).
     - Với `boss === 'key'`, làm thanh máu Boss gọn sắc nét, hiển thị **biểu tượng Phase 2** (viền đỏ rực + skull/crack sáng khi `bossHP <= bossMaxHP / 2`, khớp P7.3!).
     - Với `boss === 'rings'` / `'jaw'`, hiển thị badge nhỏ **`VÒNG THÉP`** / **`HÀM RĂNG`** + thanh tiến độ `score/goal` có màu cảnh báo rõ!
     - Đẩy `drawActivePowerIcons(16, SAFE_TOP + 86)` thành **hàng ngang tối đa 3 icon/hàng** để không chạm vào cạnh trái thanh máu Boss (`bx = 62`)!
- **Checklist:** `[x]` Coin pill tự co giãn · `[x]` Active icons không chạm Boss bar · `[x]` Đẹp ở `999999` xu

#### Task P6.4 — Nâng cấp Shop Skin (Cuộn dọc, Tách nút `?`, Dynamic Price Offset, Giữ mở sau khi mua) (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 9031–9070, 9498–9646, 11051–11107).
- **Thực thi:**
  1. Thêm `skinScroll = 0; skinDrag = null;` và vùng `view` có `ctx.clip()` giống `levelSelectLayout()` (từ đó thêm bao nhiêu skin mới cũng cuộn mượt bằng touch/drag/wheel!).
  2. Cải thiện bố cục từng card skin (`cellH = 78`, `pw = Math.min(W - 20, 336)`):
     - Preview chim bên trái: `cx = e.x + 30, cy = e.y + e.h / 2, size = 42`.
     - Tên skin (`tx = e.x + 56, maxW = e.w - 64`), `fitFontSize(..., 11.5, 9)` (hết hẳn chữ 7px li ti!).
     - **Chuyển nút `?` sang góc trên phải card** (`{ x: e.x + e.w - 26, y: e.y + 2, w: 24, h: 24 }`), vẽ tròn rõ ở góc `e.x + e.w - 13, e.y + 13` — **KHÔNG đè lên chim preview nữa!**
     - Trạng thái dưới tên: `ĐANG DÙNG` / `ĐÃ MỞ` / Icon xu + giá động.
  3. **Sửa `drawSkinPanel()` header xu:** dùng `drawCoinPill(L.px + 14, L.py + 44, coins, 24)` thay vì hardcode `L.px + L.pw - 110`!
  4. **Sửa `drawSkinConfirm()`:**
     - **Xoá** lớp `ctx.fillRect` tối thừa dòng 9505–9506 (vì `drawPanelCard(L)` đã vẽ backdrop!).
     - Đo `priceTextW` để đặt icon xu cách số tiền `6px` bên trái (không đè lên chữ số `214` hay `1500`!).
     - Hiển thị luôn **nội tại skin** (từ `SKIN_INFO[key]` hoặc `'Skin trang trí'`) ngay trong hộp xác nhận mua để người chơi biết mình đang mua sức mạnh gì!
  5. **Sửa `infoFor` popup:** thêm nút `×` góc phải + `fitFontSize` cho tiêu đề + chạm ngoài đóng.
  6. **UX mua xong:** sau `if (buySkin(target))` → **giữ mở `panel = 'skins'`** (thay vì ép `panel = null`) và hiện toast `'ĐÃ MỞ KHÓA: ' + tr(SKIN_NAMES[target])`! Kiểm tra xem `smoke.js` có assert `panel === null` sau khi mua skin không! (AI bắt buộc grep `buySkin` / `confirmSkin` trong `smoke.js` trước khi đổi — nếu `smoke.js` assert `panel === null`, cập nhật assertion tương ứng kèm ghi chú rõ trong commit!)
- **Checklist:** `[x]` Shop cuộn được · `[x]` Nút `?` không đè preview · `[x]` Chữ ≥ 9px · `[x]` Xác nhận mua hiện nội tại & không double-backdrop · `[x]` `smoke.js`/`i18n.js` PASS

#### Task P6.5 — Story Level Select dễ đọc hơn + Nút Đóng trên Story Intro Card (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 9961–10284, 10943–10962).
- **Thực thi:**
  1. `levelSelectLayout()`: tăng `cellH` từ `38` → **`48`**, tên màn dùng `fitFontSize(tr(name), c.w - 40, 10, 9)` (xoá chữ `7.5px` khó đọc!), hiển thị **dòng tiêu đề ngăn cách theo Chương (`CHƯƠNG I`, `II`, `III`, `IV`)**, thêm badge boss/kỷ vật rõ ràng (`◆` kỷ vật, `☠` hoặc icon ổ khoá đỏ cho boss Màn 27/28/30).
  2. `storyCardLayout()` (`intro`):
     - Thêm nút **`close: { x: bx + bw - 38, y: by + 8, w: 30, h: 30 }`** (hitbox tap 40×40) và xử lý trong `handleTap()`: bấm `CL.close` → `storyCard = null; panel = 'levels';`!
     - **Clamp chiều cao card** `Math.min(H - 28, bh)` + nếu dài thì giảm line height `15px` / font `9.5px` để không bao giờ tràn màn hình `H=720` kể cả khi bản dịch tiếng Anh dài!
     - Dùng `fitFontSize` cho tiêu đề `(L.idx + 1) + '. ' + tr(L.cfg.name)`.
     - Tăng chiều cao nút `diffRects` từ `34` → **`40`**, hiển thị thêm gợi ý ngắn dưới độ khó: tốc độ/HP/thưởng xu (P7.6).
- **Bẫy AI yếu:** `tests/i18n.js` dòng 324 hiện tự vào màn rồi Pause → Menu để thoát `intro` (vẫn hoạt động!). Có thể thêm test kiểm nút `CL.close` ở P11.1!
- **Checklist:** `[x]` Intro Card có nút `×` quay về Level Select · `[x]` Cell ≥ 48px & chữ ≥ 9px · `[x]` Card không tràn khi dịch EN

#### Task P6.6 — Sửa Nhật ký Odyssey (`drawJournalPage` + `journalLayout`) (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 10296–10520).
- **Thực thi:**
  1. Đưa nút `close` bám theo bìa sách: `close: { x: Math.min(W - 38, bx + bw - 34), y: Math.max(SAFE_TOP + 4, by - 36), w: 32, h: 32 }` (hitbox 40×40).
  2. Bỏ giới hạn cứng `i < 8` ở Mục lục dòng 10406: hỗ trợ phân trang mục lục hoặc giảm `stepY = Math.min(24, (r.h - 68) / Math.max(1, items.length))` (tự vừa mọi số kỷ vật!).
  3. Tăng nút `prev`/`next` từ `48×30` lên **`56×40`**.
  4. Tăng nhẹ cỡ chữ nội dung `8.2` → **`9`** (cho dễ đọc trên điện thoại 5.5–6.5 inch) và dùng `wrapText` cho cả tiêu đề kỷ vật!
- **Checklist:** `[x]` Bỏ cap 8 items · `[x]` Close bám theo khung sách + Safe Area · `[x]` Nút lật trang ≥ 40px

#### Task P6.7 — Nâng cấp Dead Panel (Hiện nhanh hơn khi không có keys, Nút Chọn màn ở Story, Giữ mode cũ) (`P2`)
- **File:** `flappy/assets/index.html` (~dòng 9817–9931, 11174–11188).
- **Thực thi:**
  1. Độ trễ hiện bảng chết:
     - `deathReason === 'caught'` (có hoạt cảnh 3 con khoá đánh): giữ `1.5s` / khóa bấm `1.9s` (bảo toàn 100% logic & `smoke.js`!).
     - `deathReason === 'ground' || 'faint' || 'lethal'`: hiện sau **`0.55s`**, cho phép bấm retry sau **`0.85s`**!
  2. Trên **Story Dead Panel**:
     - Thêm nút **`CHỌN MÀN`** (`levels` rect) nằm cạnh **`MENU CHÍNH`**, để người chơi đổi màn/đổi độ khó ngay không phải ra tận màn chính!
     - Hiển thị thêm độ khó đã chơi (`DỄ`/`VỪA`/`KHÓ`) và số xu nhặt được trong ván (`+X xu` — thêm biến `runCoins` đếm xu kiếm trong ván hiện tại!).
  3. Trên **`BACK TO MENU`**: lưu giữ `lastMenuMode` / không reset `mode` sai nếu đang Daily/Story (chỉ reset `dailyRng = null; resetToReady();`).
  4. **Kiểm tra `smoke.js`:** `deadMenuRect()` vẫn phải trả rect nút Menu chính xác! Mọi nút `'TAP TO RETRY'` / `'SCORE'` / `'BEST'` đã đồng bộ ở P1.7.
- **Checklist:** `[x]` Hiện nhanh `0.55s` khi không bị keys bắt · `[x]` Story dead panel có nút `CHỌN MÀN` · `[x]` `runCoins` hiển thị · `[x]` `smoke.js` & `i18n.js` PASS
- **Commit cuối Phase 6:** `git add -A && git commit -m "feat(phase6): responsive ready/menu layout, scrollable shop, story close, journal & dead panel UX"`

---

### PHASE 7: GAMEPLAY, 30 MÀN, BOSS PHASE 2, MÀN 27/28, BRAKE, SKIN PERKS & KINH TẾ XU

**Mục tiêu:** Đưa gameplay lên chiều sâu thực sự: công bằng, có cao trào, phần thưởng xứng đáng, mọi skin đều đáng tiền!

#### Task P7.1 — Sửa nghịch lý `DIFFICULTIES.hits` & Boss 30 Stamina (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 890–895, 8247–8251).
- **Lỗi cũ:**
  - `DIFFICULTIES`: `easy/normal/hard` đều `hits: 15`!
  - Boss 30 dòng 892: `easy: 10, normal: 15, hard: 20` (**Easy chết nhanh gấp đôi Hard!**).
- **Code mới:**
  ```js
  var DIFFICULTIES = {
    easy:   { key: 'easy',   label: 'DỄ',  stars: 1, speed: 0.95, gap: 8,  hazard: 0.08, keyRate: 0.9,  hits: 18, coinBonus: 10, color: '#3dd68c', edge: '#155e3c' },
    normal: { key: 'normal', label: 'VỪA', stars: 2, speed: 1.18, gap: 12, hazard: 0.18, keyRate: 1.15, hits: 12, coinBonus: 20, color: '#ff9f43', edge: '#7a3408' },
    hard:   { key: 'hard',   label: 'KHÓ', stars: 3, speed: 1.38, gap: 22, hazard: 0.28, keyRate: 1.35, hits: 8,  coinBonus: 35, color: '#ff5c6c', edge: '#6e1622' }
  };
  ```
  Và Boss 30 (`level.boss === 'key'`): **Easy = 18 HP stamina, Normal = 14, Hard = 10** (hoặc giữ `easy: 18, normal: 15, hard: 12` để vừa thách thức vừa công bằng vì Boss Hard nhiều đòn hơn!).
- **Bẫy AI yếu:** Grep `diffHits` và `staminaMax` trong `tests/smoke.js`! Đảm bảo cập nhật assertion nào đang hardcode `15` hoặc `10/20` nếu có!
- **Checklist:** `[x]` Easy dễ thở hơn Normal & Hard · `[x]` Boss 30 hết bị đảo ngược độ khó · `[x]` `smoke.js` PASS

#### Task P7.2 — Cân bằng Hitbox Màn 27 (Vòng Thép) & Màn 28 (Hàm Sắt) + Boss Feedback (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 1360–1386, 1503–1523, 1637–1644, 5780).
- **1. Hitbox Vòng thép 3D (`ring`):**
  - Hình vẽ: `ellipse(0, 0, rx, h.r)`, `lineWidth` max `12` (nửa nét = `6px`).
  - **Hitbox cũ lỗi:** `rimThick = 10` (ăn sâu vào trong lòng vòng thêm 4px oan!).
  - **Hitbox mới công bằng (khoảng cách gần đúng theo nửa nét vẽ thực):**
    ```js
    var rx = h.rx || 18;
    var halfX = rx * 0.6 + r;
    var rimThick = 6; // đúng nửa độ dày nét vẽ vành ngoài
    if (Math.abs(dx) < halfX) {
      var ady = Math.abs(dy);
      if (ady >= h.r - rimThick - r && ady <= h.r + rimThick + r) return true;
    }
    ```
  - Cửa sổ luồn tâm (`threaded`): mở rộng từ `|dx| < 10` → **`|dx| < 16`**, và tăng thưởng `ringCombo`: phát âm thanh combo leo cao độ (P8.4) + rung nhẹ `shakeScreen(0.22)` + cộng thêm `+2 xu` khi `ringCombo >= 2`!
- **2. Hitbox Hàm răng sắt (`jaw`):**
  - Hình vẽ lúc đóng (`jw ∈ [0.95, 1.25]`): tâm `jcx = h.x - h.r * 0.55`, chiều ngang `h.r * 0.95`, **chiều dọc thực ≈ `24px` (`h.r * 0.41`)**!
  - **Hitbox cũ lỗi:** `jry = h.r * 0.65 + r` = `49.7px` (cao **`99.4px`**, gấp >2 lần hàm đóng!!).
  - **Hitbox mới công bằng:**
    ```js
    var jcx = h.x - h.r * 0.55;
    var jrx = h.r * 0.90 + r * 0.7;
    var jry = h.r * 0.36 + r; // ~33px khi r=12 -> khớp sát răng sắt thật!
    var ex = (bird.x - jcx) / jrx;
    var ey = (bird.y - h.y) / jry;
    if (ex * ex + ey * ey < 1) return true;
    ```
  - **Sửa bug `jawPassed` (dòng 1381):** chỉ thưởng `'LÁCH HÀM!'` khi thực sự bay gần hàm (`Math.abs(bird.y - h.y) < h.r * 1.45`)!
- **3. Feedback Boss cho Màn 27 & 28:**
  - `bossTick()` thêm nổ mảnh thép + `shakeScreen(0.4)` mỗi 8 điểm, và thêm thanh tiến độ boss (`drawBossMiniBar`) dưới `score/goal`!
- **Kiểm chứng:** `smoke.js` (kiểm test `ring` dòng 2195: `bird.y - 40`, `r: 40` → `ady = 40`, `40 - 6 - 12 = 22 <= 40 <= 58` → **VẪN PASS `lethal`!**) + thêm test xác nhận điểm cách tâm hàm sắt `38px` không còn chết oan!
- **Checklist:** `[x]` Ring `rimThick = 6` + `|dx| < 16` · `[x]` Jaw `jry = h.r * 0.36 + r` · `[x]` `jawPassed` check gần hàm · `[x]` `smoke.js` PASS

#### Task P7.3 — Nâng cấp Boss Red Key (Màn 30): Phase 2 (HP < 50%), Hitbox `mini`, Powerup Pool, Strike Mượt (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 1173, 1719–2325).
- **Thực thi:**
  1. **Thêm Phase 2 (`bossEnraged = bossHP > 0 && bossHP <= Math.ceil(bossMaxHP * 0.5)`):**
     - Khi chuyển sang Phase 2 lần đầu (`!bossPhase2Announced`):
       - `bossPhase2Announced = true;` (reset `false` trong `initBossFight()`).
       - `shakeScreen(1.0);` + `showToast(tr('CHÌA KHÓA ĐỎ NỔI GIẬN!'), '#ff5c6c');` + `playKeysAlert('boss_intro', { bossMode: true, maxMs: 2200, fadeMs: 500 });`
     - **Hiệu ứng Phase 2:**
       - `bossSkillCooldown()` giảm `20%` (`* 0.8`).
       - **`fireBossBeamVolley()` bắn thêm 1 luồng plasma/beam chéo thứ 3** (từ miệng boss hướng đón đầu vị trí dự đoán của chim `bird.y + bird.vy * 0.25`, có telegraph màu tím hồng rõ `0.45s`!).
       - **`ember` thêm 1 viên mỗi đợt** và **`wave` mở rộng tốc độ `+12%`**.
       - Hiệu ứng mắt boss đỏ rực + hào quang lửa quanh thân (tắt glow nếu `gfx.glow === 0`).
  2. **Sửa Hitbox `tentacle` & `wave` có tính `birdR()`:**
     - Dòng 2295: `Math.abs(bird.y - f.y) < 12 + birdR() * 0.6` (thay vì cứng `18`).
     - Dòng 2319: `Math.abs(wd - f.r) < 8 + birdR() * 0.55` (thay vì cứng `14`).
  3. **Sửa `bossStrike` mượt (xoá teleport cứng dòng 1754):** thay vì gán thẳng `bird.x = W * 0.42; bird.y = H * 0.45;`, dùng nội suy smoothstep `0.55 → 0.95s` bay giật lùi về lại vị trí chiến đấu!
  4. **Sửa `bossPool` powerup (dòng 1174):** bỏ `'x2'` và `'magnet'` vô ích trong trận Boss (giữ `['shield', 'mini', 'ghost']` và thêm `'heal'` nếu làm P7.4, cộng 1 `'boost'` hoặc `'slow'` nếu muốn!).
  5. **Giảm thời gian `stunned` khi trúng đòn Boss:** từ `0.85s` xuống `0.45s` trong `bossHitBird()` để không bị rơi thẳng xuống đáy chết oan chỉ vì dính 1 viên đạn lửa!
- **Bẫy:** Kiểm tra `smoke.js` các test `bossEmberSpec`, `bossBeamSpec`, `bossTick`, `bossStrike`! Chỉ áp dụng cộng thêm Phase 2 bên trong `fireBossBeamVolley()` / `fireBossEmberBurst()` / `bossSkillCooldown()` khi `bossHP > 0 && bossHP <= bossMaxHP / 2` (nên các unit test ở HP đầy vẫn PASS 100%!).
- **Checklist:** `[x]` Phase 2 khi HP ≤ 50% + luồng plasma/beam mới · `[x]` `tentacle`/`wave` dùng `birdR()` · `[x]` Strike lướt mượt · `[x]` `bossPool` hữu ích · `[x]` `smoke.js` PASS

#### Task P7.4 — Cân bằng Cơ chế Phanh (Brake/Nhiệt) & Sửa Power-up (`Ghost`, `Galileo`, `Slow`) (`P2`)
- **File:** `flappy/assets/index.html` (~dòng 1262–1295, 2483–2498, 2594, 4266–4360, 6587–6620).
- **1. Cơ chế Phanh (Màn 28):**
  - Hiện: xả `0.30/s` (3.33s), hồi `0.55/s` (1.82s), quá nhiệt khóa `0.85s`. Vấn đề: cảm giác quá trễ khi thả ra để né nhịp jaw 1.8s, thiếu cảnh báo âm thanh và hình ảnh khóa nhiệt!
  - Cải tiến (tham số hoá thành constant rõ ràng):
    ```js
    var BRAKE_DRAIN = 0.36;    // ~2.78s giữ tối đa (gọn, dứt khoát)
    var BRAKE_COOL = 0.72;     // ~1.39s hồi đầy khi thả (phản hồi nhạy hơn!)
    var BRAKE_OVERHEAT_CD = 0.75; // hồi nhiệt xong khi energy >= 0.25 mới cho giữ tiếp
    ```
  - Vẽ icon **`×` đỏ / chữ `'NÓNG'`** trên nút phanh khi `brakeOverheat > 0`, đẩy nhãn `'NÉ ĐÁ!'` lên `r.y - 16` để không chạm vòng tròn `38px`!
  - Phát tiếng xì hơi/cảnh báo nhẹ khi `brakeOverheat` kích hoạt (P8.4).
- **2. Sửa Power-up `Ghost` cho phép nhặt xu:**
  - Xoá dòng 1292 `if (ghosting) continue;` trong `updateCoins()`.
  - **BẮT BUỘC cập nhật `tests/smoke.js` dòng 917–931** (đổi comment & assert sang `'ghost can still collect coins'`, `dbg.coinPickups.length === 0 && dbg.coins === ghostCoins + 1`)!
- **3. Sửa `drawActivePowerIcons()` cho Galileo + `rocket`:**
  - `var pw = skin === 'galileo' ? 1.25 : 1;` rồi nhân `dur * pw` cho `shield`/`slow`/`magnet`/`x2`/`mini`/`ghost`/`beam`/`radar`!
- **4. Nâng cấp `slowUntil` (Bão Đỏ):** giảm `worldSpeed` thêm `15%` (và tốc độ hazard `20%`) trong 4s để người chơi thấy rõ hiệu quả tức thì!
- **Checklist:** `[x]` Brake nhiệt nhạy hơn & có visual overheat · `[x]` Ghost nhặt được xu + sửa `smoke.js:930` · `[x]` Galileo icon dur chuẩn · `[x]` `slowUntil` làm chậm hazard nhẹ

#### Task P7.5 — Sửa các Hazard bất hợp lý (`shards`, `vortex`, Endless `diagbolt`) (`P2`)
- **File:** `flappy/assets/index.html` (~dòng 1109–1114, 1440–1452).
- **Thực thi:**
  1. `shardDist(h)` giới hạn trần: `return Math.min(115, 30 + h.t * 48);` (không bao giờ nở kín cả màn hình!).
  2. `vortex` thêm cảnh báo mũi tên lực kéo nhẹ + kẹp lực hút hợp lý (`Math.min(pull, 320 * dt)`) để không giật ngược chim ngay cả khi mới lọt rìa `270px`.
  3. Endless `diagbolt`: spawn có độ báo trước **`h.x = clamp(bird.x + gRand(90, 210), 40, W - 40)`** hoặc tăng thời gian báo `0.9s` → `1.1s` (không spawn ngay đè lên đầu chim!).
  4. `spawnPipe` Endless: nếu 2 hazard gần nhau trùng lane `< 85px`, dời nhẹ `y` tránh "combo bất khả thi".
- **Checklist:** `[x]` `shardDist` cap `115` · `[x]` Endless `diagbolt` công bằng · `[x]` `smoke.js` PASS

#### Task P7.6 — Cân bằng Kinh tế Xu & Sửa Nội tại 16 Skin (`P2`)
- **File:** `flappy/assets/index.html` (~dòng 2350–2391, 6291, 8212–8243, 9012–9029).
- **1. Sửa nội tại Skin:**
  - **Phượng Hoàng (`phoenix`, 214 xu):** dòng 2379 thêm `|| reason === 'faint'`; khi hồi sinh từ `'faint'`, khôi phục **`stamina = Math.max(2, Math.ceil(staminaMax * 0.4))`**! Từ nay Phượng Hoàng hữu ích trên **30/30 màn Story**!
  - **Bánh Mì (`banhmi`):** đã thêm vào `TRAIL_SKINS` ở P5.4.
  - **Nón lá (`nonla`):** đổi giá từ `141` → **`88`** (hợp lý với nội tại giảm 50% thời gian choáng!), sắp lại `SKIN_ORDER` theo giá tăng dần!
- **2. Cân bằng Bảng giá mới (tổng ~1,579 xu — vừa sức hơn nhờ nguồn xu Story mới):**
  - Giữ các skin đầu rẻ (`18`, `38`, `56`), skin có nội tại sắp tăng hợp lý: `nonla 88`, `banhmi 108`, `ufo 116`, `ring 124`, `whale 138`, `galileo 154`, `robot 161`, `jupiter 176`, `phoenix 214`.
- **3. Thêm nguồn Xu mới trong `openStoryClear()` & `startDaily()`:**
  - Thắng mỗi màn Story lần đầu: **`+d.coinBonus` xu** (`easy +10, normal +20, hard +35`); nâng cấp sao từ 1★→3★ nhận **phần chênh lệch** (`+25 xu`)!
  - Chơi lại màn đã thắng: `+5 xu` (chống cày quá dễ nhưng vẫn có thưởng).
  - Daily ván 2–3: thưởng `+10 xu` nếu vượt kỷ lục hôm nay!
  - Cộng dồn `runCoins` để hiển thị trên Dead Panel / Story Clear Card (`+X xu`!).
- **Checklist:** `[x]` Phoenix hồi sinh cả `'faint'` · `[x]` Giá `nonla` hợp lý · `[x]` Thưởng xu Story & chênh sao · `[x]` `smoke.js` PASS

#### Task P7.7 — Chuẩn hoá Pacing 30 Màn Story (`P2`)
- **File:** `flappy/assets/index.html` (`STORY_LEVELS` ~dòng 8271–8515).
- **Thực thi:**
  1. Làm mượt cú tụt độ khó giữa Màn 20 và Màn 21:
     - Màn 19 (`Hộp Đen Thứ Hai`): giữ kịch tính `goal: 40, goalEasy: 28, goalHard: 60` (thay vì 87 quá dài lặp lại!).
     - Màn 20 (`Mặt Trận Cuối`): `goal: 52, goalEasy: 34, goalHard: 78` (thay vì 109 lê thê!).
     - Màn 21 (`Trang Xé Rời`): nâng từ `speed 0.98, gap 176` → `speed 1.06, gap 164, goal 22` để tiếp nối mạch căng thẳng Chương IV (nhưng vẫn là nhịp thở ngắn sau cao trào Phần 1!).
  2. Màn 24 (`Đáy Hố`, `rhythm: true`): dời `drawRhythmPips()` lên ngay dưới HUD (`y = SAFE_TOP + 108` hoặc góc trên phải dưới nút pause) để **không đè toast `y = 152`**! Và nối tiếng gõ nhịp nhẹ ở P8.4!
  3. **Khắc phục lệch nhãn Phần 1 / Phần 2 / Phần 3:**
     - `STORY_LEVELS[19].note`: `'Sự thật dưới lớp mây đỏ. — HẾT PHẦN 1.'` (nhất quán).
     - `drawStoryCard():10223`: `'PHẦN 2 — HẾT'` (giữ khớp `i18n.js:407`!).
     - `STORY_LEVELS[29].note` và `end` card: `'— CHỜ PHẦN 3 —'` (giữ khớp `i18n.js:427`!).
- **Checklist:** `[x]` Pacing Màn 19–21 mượt · `[x]` `drawRhythmPips` không đè toast · `[x]` `i18n.js` PASS

#### Task P7.8 — Kiểm tra tính nhất quán `STORY_LEVELS` / `SKIN_*` (`P3`)
- Thêm helper kiểm tra (tích hợp trong test P11.1): đảm bảo 100% skin trong `SKIN_ORDER` đều tồn tại trong `skins`, `SKIN_NAMES`, `SKIN_PRICES`, `SKIN_ACCENT`; và mọi `STORY_LEVELS[i]` đều có `theme` tồn tại trong `PIPE_THEMES`/`GROUND_THEMES`, `name`, `chapter`, `intro`, `clear`, `note`.
- **Commit cuối Phase 7:** `git add -A && git commit -m "feat(phase7): boss phase 2, fair ring/jaw hitboxes, difficulty fix, brake polish, skin/economy rebalance"`

---

### PHASE 8: ÂM THANH CHUYÊN SÂU, MIXER, COMPRESSOR, TIMER SAFETY & BOSS MP3 SYNC

**Mục tiêu:** Không rè/clip, không sót âm khi pause/thoát, Boss MP3 khớp từng mili-giây với animation vỡ, âm thanh sống động hơn hẳn.

#### Task P8.1 — Master Gain + `DynamicsCompressorNode` & Chuẩn hoá mức âm lượng Mixer (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 333–340, 10645–10681).
- **Vấn đề:** 4/6 nhóm Mixer mặc định **`1.5` (kịch trần!)**, và mọi oscillator nối thẳng vào `audio.destination` không limiter/compressor → khi Boss gầm + va chạm + xu/điểm chồng nhau sẽ rè/clip!
- **Code mới:**
  1. Trong `ensureAudio()`:
     ```js
     var masterGain = null;
     var masterComp = null;
     function ensureAudio() {
       if (!audio) {
         try {
           var AC = window.AudioContext || window.webkitAudioContext;
           if (AC) {
             audio = new AC();
             if (audio.createDynamicsCompressor) {
               masterComp = audio.createDynamicsCompressor();
               masterComp.threshold.value = -14;
               masterComp.knee.value = 18;
               masterComp.ratio.value = 6;
               masterComp.attack.value = 0.005;
               masterComp.release.value = 0.12;
               masterComp.connect(audio.destination);
             }
             masterGain = audio.createGain ? audio.createGain() : null;
             if (masterGain) {
               masterGain.gain.value = clamp(volume, 0, 1);
               masterGain.connect(masterComp || audio.destination);
             }
           }
         } catch (e) {}
       }
       if (audio && audio.state === 'suspended') {
         try { audio.resume(); } catch (e) {}
       }
     }
     ```
  2. Trong `tone()`: nối `g.connect(masterGain || masterComp || audio.destination)` và chia `vol` đúng chuẩn:
     - Đổi `MIXER_GROUPS` mặc định tất cả về **`1.0`** (vẫn cho phép kéo lên `1.5` = `150%` headroom!), riêng `reward/power/death` nâng `base vol` nội tại nhẹ (`+35%`) để **tổng độ to giữ nguyên cảm nhận cũ nhưng không bị dính trần `1.5` nữa!**
     - Khi `setVolumeFromX()` đổi `volume`: cập nhật `masterGain.gain.setValueAtTime(volume, audio.currentTime)` tức thì! (Tránh nhân đôi `volume` trong `tone()` — nếu dùng `masterGain`, trong `tone()` chỉ nhân `vol * m.vol`!).
  3. **Chặn chồng tone spam:** thêm bảng `lastToneAt[group]` (rate-limit tối thiểu `25ms` giữa 2 tone giống nhau cùng nhóm, trừ `'reward'`).
- **Checklist:** `[x]` Có compressor + `masterGain` · `[x]` Không nhân đôi `volume` · `[x]` Mixer mặc định `1.0` có headroom thật

#### Task P8.2 — Xoá `setTimeout` âm thanh wall-clock → Lập lịch chính xác bằng `audio.currentTime`! (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 2401, 2405, 10657–10716, 10831–10834).
- **Vấn đề:** `sfxScore()`, `sfxStun()`, `sfxPower()`, `sfxCoin()`, `die()` dùng `setTimeout` chạy ngoài luồng Web Audio → bị trễ/kêu chồng khi lag hoặc đã thoát màn!
- **Code mới:** Thêm tham số thứ 7 **`delaySec`** vào `tone(freq, dur, type, vol, slideTo, group, delaySec)`:
  ```js
  var t = audio.currentTime + (delaySec || 0);
  // dùng t cho frequency.setValueAtTime, exponentialRampToValueAtTime, gain, start(t), stop(t + dur + 0.03)
  ```
  - `sfxScore()`: gọi `tone(720, 0.06, 'triangle', 0.032, null, 'reward', 0); tone(1080, 0.08, 'triangle', 0.032, null, 'reward', 0.06);`
  - `sfxStun()`: gọi `tone(..., 0); tone(..., 0.09);`
  - `sfxPower()`: gọi `tone(..., 0); tone(..., 0.07);`
  - `sfxCoin()`: gọi `tone(..., 0); tone(..., 0.05);`
  - `die()`: gọi `sfxHit(); tone(300, 0.28, 'triangle', 0.08, 60, 'death', 0.11);` (**0 `setTimeout`!**).
  - Với **`keysFadeTimer` / `keysStopTimer`**: lưu thêm `keysFadeLeft` và `keysStopLeft` để **`updateKeysAudioTimers(dt)`** được gọi trong `frame()` (bằng `uiTime`/`dt`, tự ngắt đúng khi `paused`!). Vẫn fallback sạch nếu gọi `stopKeysAlert()`.
- **Bẫy:** Khi gọi `stopKeysAlert()` từ `smoke.js`, đảm bảo vẫn gọi `keysAudio.pause()` trước `keysAudio.play()` ở lần gọi kế tiếp (`smoke.js:2162`).
- **Checklist:** `[x]` Không còn `setTimeout` trong mọi hàm `sfx*` · `[x]` Không rò tiếng khi pause · `[x]` `smoke.js` PASS

#### Task P8.3 — Đồng bộ chính xác `boss_shatter` MP3 & `bossDeathT` (`P1`)
- **File:** `flappy/assets/index.html` (~dòng 1715, 1724, 10809).
- **Vấn đề:** `bossShatter()` phát `maxMs: 4500, fadeMs: 900`, trong khi `bossDeathT >= 2.3` đã cắt sang Outro!
- **Giải pháp:**
  1. Kéo `bossDeathT` thành constant `var BOSS_SHATTER_DUR = 3.2;` (chạm `3.2s` để vỡ 3 đợt kịch tính ở `0.0s`, `0.5s`, `1.2s`, flash trắng ở `2.4s`, tan biến `2.4→3.2s`).
  2. Chỉnh `playKeysAlert('boss_shatter', { bossMode: true, maxMs: 3200, fadeMs: 850 });` → **fade tắt đúng thời khắc mảnh vỡ tan biến và Outro bắt đầu!**
  3. Trong `boss_intro` (dòng 912): dùng `maxMs: RAMP_HOLD * 1000 + RAMP_TIME * 1000` (`3000ms`), `fadeMs: 650` → dứt đúng lúc chim bắt đầu vào nhịp chiến đấu!
  4. Kiểm chứng `smoke.js` có test nào đếm số frame cho `bossDeathT` không (nếu có `< 300` frame thì cập nhật giới hạn frame nếu cần — `3.2s ≈ 192` frame ở 60fps!).
- **Checklist:** `[x]` `boss_shatter` `maxMs === BOSS_SHATTER_DUR * 1000` · `[x]` `boss_intro` khớp `RAMP_HOLD + RAMP_TIME` · `[x]` `smoke.js` dòng 2200–2214 PASS

#### Task P8.4 — Bổ sung SFX UI, Combo Leo Cao Độ, Phanh Quá Nhiệt & Tiếng Gõ Màn 24 (`P3`)
- **Thực thi:**
  - `sfxUiTap()`: `tone(560, 0.035, 'triangle', 0.025, 680, 'reward')` (chỉ khi chạm nút menu/panel).
  - `sfxUiClose()`: `tone(420, 0.04, 'triangle', 0.02, 310, 'flap')`.
  - `sfxBuy()`: hợp âm 3 nốt đi lên `(523, 659, 784)`.
  - `sfxRingCombo(combo)`: `var base = 660 + Math.min(combo, 6) * 90; tone(base, 0.1, 'sine', 0.045, base * 1.25, 'reward');`
  - `sfxBrakeOverheat()`: `tone(280, 0.22, 'sawtooth', 0.04, 95, 'crash')` (xì hơi hạ tông).
  - `sfxKnock()`: tiếng gõ rỗng trầm cho Màn 24 (`rhythm: true`), **bắn đúng theo 3 chấm sáng** `(beat >= i * 0.18)` ở `update()`!
- **Bẫy:** Không phát tiếng liên tục mỗi frame ở Màn 24 — dùng `lastKnockIdx` để chỉ gõ đúng 3 lần mỗi chu kỳ `1.2s`!
- **Checklist:** `[x]` SFX UI tinh tế · `[x]` Combo ring tăng pitch · `[x]` Màn 24 có tiếng gõ thật

#### Task P8.5 — Nhạc nền Ambient Sao Mộc nhẹ (Web Audio procedural, không tốn file MP3!) (`P3`)
- **Thực thi:**
  - Tạo node drone ambient cực nhẹ (`sine` 55Hz + 82.4Hz qua lowpass filter 180Hz, `gain 0.018`), bật/tắt bằng **nút `NHẠC NỀN: BẬT/TẮT`** trong Mixer & Settings (lưu key `flappy.bgm.v1`, mặc định `true`), tự tắt khi `paused` / `document.hidden` / `volume === 0`, tự hạ nhỏ `-6dB` khi `keys_alert.mp3` đang phát (ducking!).
- **Bổ sung `STRINGS.en`:** `"NHẠC NỀN": "AMBIENT"`.
- **Checklist:** `[x]` Có toggle riêng · `[x]` Ducking khi MP3 kêu · `[x]` Không crash khi không có `AudioContext`
- **Commit cuối Phase 8:** `git add -A && git commit -m "feat(phase8): audio compressor, delay-scheduled SFX, boss MP3 sync, UI/rhythm SFX & ambient drone"`

---

### PHASE 9: ANDROID WRAPPER, `AndroidManifest.xml`, `build.sh`, `icon.py` & `README.md`

**Mục tiêu:** Đóng gói Android chuyên nghiệp, an toàn, không chớp xanh lúc khởi động, nút Back chuẩn, build nhanh & lặp lại tin cậy.

#### Task P9.1 — Nâng cấp `MainActivity.java` (Bảo mật `openUrl`, Cutout Insets, Back Button, Screen-On, Audio Focus) (`P0`/`P1`)
- **File:** `flappy/android/src/com/dtd/jupiterbird/MainActivity.java`
- **Sửa cụ thể từng điểm:**
  1. **Màu nền khởi động:** dòng 49 đổi `Color.rgb(78, 192, 202)` → **`Color.rgb(14, 7, 32)`** (`#0e0720`, khớp `cosmos` / `theme-color` — xoá hẳn chớp xanh cyan khi mở app!).
  2. **Bảo mật `openUrl(String url)`:**
     ```java
     @JavascriptInterface
     public void openUrl(String url) {
         if (url == null || url.isEmpty()) return;
         Uri parsed;
         try {
             parsed = Uri.parse(url);
         } catch (Exception e) {
             return;
         }
         String scheme = parsed.getScheme();
         if (scheme == null || (!scheme.equalsIgnoreCase("https") && !scheme.equalsIgnoreCase("http"))) return;
         final Uri safeUri = parsed;
         runOnUiThread(new Runnable() {
             @Override
             public void run() {
                 try {
                     Intent intent = new Intent(Intent.ACTION_VIEW, safeUri);
                     intent.addCategory(Intent.CATEGORY_BROWSABLE);
                     startActivity(intent);
                 } catch (Exception ignored) {
                     // Không có trình duyệt hoặc app xử lý -> không crash!
                 }
             }
         });
     }
     ```
  3. **Thêm JavascriptInterface trả Safe-Area Insets cho P2.3:**
     ```java
     private int insetTopPx = 0;
     private int insetBotPx = 0;
     @JavascriptInterface
     public int getInsetTop() {
         float density = getResources().getDisplayMetrics().density;
         return density > 0 ? Math.round(insetTopPx / density) : 0;
     }
     @JavascriptInterface
     public int getInsetBottom() {
         float density = getResources().getDisplayMetrics().density;
         return density > 0 ? Math.round(insetBotPx / density) : 0;
     }
     ```
     (Gắn `web.setOnApplyWindowInsetsListener(...)` API 28+ lấy `displayCutout.getSafeInsetTop()` và `WindowInsets.Type.systemBars()` / fallback `0`.)
  4. **Nút Back Android (`onBackPressed()`):**
     ```java
     @Override
     public void onBackPressed() {
         if (web == null) { super.onBackPressed(); return; }
         web.evaluateJavascript("window.jbHandleBack ? window.jbHandleBack() : false", value -> {
             if (!"true".equals(value)) {
                 MainActivity.super.onBackPressed();
             }
         });
     }
     ```
     (Lưu ý: `javac --release 8` tương thích hoàn hảo lambda Java 8!)
  5. **WebSettings cứng cáp hơn:**
     - `settings.setAllowFileAccess(false);` (WebView **vẫn** đọc `file:///android_asset/*` bình thường!).
     - `settings.setAllowContentAccess(false);`
     - `settings.setSupportZoom(false);`
     - `settings.setBuiltInZoomControls(false);`
     - `settings.setTextZoom(100);`
     - `settings.setCacheMode(WebSettings.LOAD_NO_CACHE);` (local assets không cần cache rác!).
     - Chặn WebView điều hướng lạc sang URL ngoài trong `WebViewClient.shouldOverrideUrlLoading`: nếu URL bắt đầu `file:///android_asset/` thì cho nạp, còn `https://`/`http://` mở qua `openUrl()`.
  6. **Audio Focus / Pin:** chỉ giữ `FLAG_KEEP_SCREEN_ON` khi đang foreground (`onResume` add, `onPause` clear), và yêu cầu/nhả `AudioManager.AUDIOFOCUS_GAIN` trong `onPause()`/`onResume()`. (Cũng gọi `web.evaluateJavascript("if(window.jbOnNativePause)window.jbOnNativePause();", null)` trong `onPause()` để chắc chắn dừng nhạc/SFX/brake ngay cả khi `visibilitychange` bắn trễ!)
- **Bẫy:** Giữ `class ExitAction` hoặc chuyển sang lambda sạch; kiểm `javac --release 8` biên dịch 0 lỗi với `sdk/android.jar` (API 33 — đừng gọi API 34+ chưa có trong `sdk/android.jar`!).
- **Checklist:** `[x]` `#0e0720` background · `[x]` `openUrl` allowlist + try/catch · `[x]` `onBackPressed` · `[x]` `getInsetTop`/`Bottom` · `[x]` Compile 0 lỗi với `sdk/android.jar`

#### Task P9.2 — Cập nhật `styles.xml` & `AndroidManifest.xml` (`P2`)
- **File:** `flappy/android/res/values/styles.xml`, `flappy/android/AndroidManifest.xml`
- **Thực thi:**
  - `styles.xml`: đổi `android:windowBackground` từ `#4ec0ca` → `#0e0720`, parent sang `@android:style/Theme.Material.NoActionBar` (dark theme chuẩn!).
  - `AndroidManifest.xml`: giữ `INTERNET` (cần cho `checkUpdate()`), thêm comment rõ `<!-- Used only for optional GitHub update check -->`, giữ `allowBackup="false"`, `hardwareAccelerated="true"`, `screenOrientation="portrait"`.
  - **Không** nâng `--target-sdk-version` vượt `33` nếu `sdk/android.jar` vẫn là API 33 (tránh lỗi `aapt2`/`javac`!). Ghi chú trong `README.md` nếu muốn lên Play Store API 35 cần cập nhật `android.jar` và đăng ký `OnBackInvokedCallback`.
- **Checklist:** `[x]` `styles.xml` màu `#0e0720` · `[x]` `AndroidManifest` có comment lý do quyền mạng

#### Task P9.3 — Tối ưu `build.sh` (Cache `icon.py`, Verify APK Signature & Zipalign) (`P2`)
- **File:** `flappy/build.sh`
- **Thực thi:**
  1. Chỉ chạy `python3 icon.py` khi thiếu PNG đầu ra HOẶC `icon.py` mới hơn file PNG (hoặc có cờ `--icons`):
     ```bash
     if [ "${1:-}" = "--icons" ] || [ ! -f android/res/mipmap-xxxhdpi/ic_launcher.png ] || [ icon.py -nt android/res/mipmap-xxxhdpi/ic_launcher.png ]; then
       python3 icon.py
     fi
     ```
  2. Hỗ trợ override keystore password qua biến môi trường (fallback giá trị cũ để không phá workflow cục bộ!):
     ```bash
     KS_PASS="${JB_KS_PASS:-flappy123}"
     KEY_PASS="${JB_KEY_PASS:-$KS_PASS}"
     ```
  3. Sau `APKSIGNER sign`, chạy: `APKSIGNER verify --print-certs ../JupiterBird2011.apk | head -n 4` để đảm bảo chữ ký hợp lệ 100%!
  4. In kích thước APK cuối + danh sách mọi file trong `assets/`!
- **Checklist:** `[x]` Skip `icon.py` khi chưa đổi · `[x]` Verify chữ ký APK · `[x]` Đọc `version.json`

#### Task P9.4 — Kiểm tra `add_dex.py` với `assets/*` (giữ invariant 4-byte alignment) (`P2`)
- Giữ nguyên logic `ZIP_STORED` + `EXTRA_ID = 0xD935` alignment cho `resources.arsc` & `classes.dex` trong `add_dex.py`. Chạy test xác nhận không có entry trùng tên (vì `build.sh` xoá `build/` sạch trước mỗi build).

#### Task P9.5 — Viết lại `flappy/README.md` đầy đủ & chính xác (`P3`)
- Cập nhật mô tả game (Story 30 màn, 3 độ khó, Boss Red Key Phase 2, Màn 27/28, Endless, Daily Challenge, Journal, 16 Skin có nội tại, Mixer âm thanh + Ambient, Cài đặt Đồ hoạ chi tiết 4 preset + 9 toggle, Song ngữ VI/EN).
- Ghi rõ quyền `INTERNET` chỉ dùng để kiểm tra cập nhật `version.json` trên GitHub (không thu thập dữ liệu, game chơi offline hoàn toàn).
- Ghi hướng dẫn chạy test (`node tests/smoke.js`, `node tests/i18n.js`, và các test mới ở P11.1) + lệnh build (`./build.sh` và `./build.sh --icons`).
- **Commit cuối Phase 9:** `git add -A && git commit -m "feat(phase9): harden MainActivity, dark launch theme, back button, build verify & README"`

---

### PHASE 10: TÁCH KIẾN TRÚC MODULE (`assets/css/*` + `assets/js/*`, KHÔNG NPM/BUNDLER)

**Mục tiêu:** Chia file `index.html` khổng lồ (~12,000+ dòng) thành **16 file nhỏ gọn, rõ trách nhiệm** chạy trực tiếp trong WebView offline qua `<script src="js/...">` — cực kỳ dễ đọc, dễ bảo trì cho cả người và AI!

> **CẢNH BÁO CỰC KỲ QUAN TRỌNG CHO AI YẾU:**
> Trước khi cắt 1 dòng nào, **PHẢI** chạy `git commit` sạch ở cuối Phase 9 và tạo tag cục bộ `git tag pre-modularize`. Nếu có bất kỳ lỗi runtime nào sau khi cắt, có thể đối chiếu lại 1-1 với `git show pre-modularize:assets/index.html`!

#### Task P10.1 — Chuẩn bị Loader đa file cho `tests/smoke.js` và `tests/i18n.js` TRƯỚC khi cắt (`P1`)
- **File:** `flappy/tests/smoke.js` (dòng 15–20), `flappy/tests/i18n.js` (dòng 13–18).
- **Thiết kế thông minh (Zero-Risk):** Viết helper chung `flappy/tests/load_game.js` đọc `assets/index.html`:
  - Nếu tìm thấy `<script src="js/...">`: đọc từng file theo đúng thứ tự thẻ `<script src>` trong HTML và ghép lại thành 1 chuỗi JS duy nhất!
  - Nếu vẫn là inline `<script>...</script>`: đọc inline như cũ!
  ```js
  // flappy/tests/load_game.js
  'use strict';
  const fs = require('fs');
  const path = require('path');

  function loadGameScript(root) {
    const htmlPath = path.join(root, 'assets', 'index.html');
    const html = fs.readFileSync(htmlPath, 'utf8');
    const srcMatches = [...html.matchAll(/<script\s+src="([^"]+)"><\/script>/g)];
    if (srcMatches.length > 0) {
      return srcMatches.map(m => fs.readFileSync(path.join(root, 'assets', m[1]), 'utf8')).join('\n');
    }
    const inline = html.match(/<script>([\s\S]*?)<\/script>/);
    if (!inline) throw new Error('No script found in index.html');
    return inline[1];
  }

  module.exports = { loadGameScript };
  ```
- **Chiến thuật bọc scope khi tách module:**
  - Chọn **1 trong 2 cách** — với AI yếu, **CÁCH A** dưới đây ít lỗi nhất 100 lần:
    - Mở `js/00_header.js` chứa `(function () { 'use strict';`? **KHÔNG** — trình duyệt báo SyntaxError khi thẻ `<script>` khác file!
    - **CÁCH CHUẨN CHẠY ĐƯỢC CẢ TRÌNH DUYỆT LẪN `vm.runInContext`:**
      Đưa 1 object namespace duy nhất `window.JB = window.JB || {};`? **Quá dễ sai** nếu sửa 2,000 tham chiếu biến!
      **Giải pháp tối ưu thực tế (Zero-bug, không cần npm, không đổi 2,000 tham chiếu biến!):**
      Giữ nguyên **global lexical scope của từng file `<script src="...">`**? Trên trình duyệt, `var` top-level của tất cả classic `<script src="js/01_config.js"> ... <script src="js/99_boot.js">` **tự động chia sẻ chung scope**, KHÔNG cần sửa 2,000 chỗ biến `bird`/`score`/`ctx`! (Chỉ bỏ vỏ `(function () { 'use strict'; ... })();` và đặt `'use strict';` đầu mỗi file — **nhớ** kiểm trùng tên với biến built-in `window` như `name`, `status`, `screen`, `parent`, `top`, `history`, `state`, `time`, `last`, `mode` -> check bằng `window.X`!).
      - Với `smoke.js` / `i18n.js`: inject `window.__dbg = { ... };` **vào cuối chuỗi nối** (không cần `lastIndexOf('})();')` nữa!), chạy trong `vm.createContext(sandbox)` hoàn toàn cô lập!
      - Riêng để tránh đè `window.top`/`window.name`/`window.status`, dùng Node check nhanh trước khi bỏ IIFE: kiểm trong 280 hàm + top-level `var` xem có tên nào trùng global DOM nhạy cảm (`location`, `name`, `parent`, `top`, `self`, `status`, `event`, `frames`, `history`, `screen`, `window`, `document`, `navigator`, `localStorage`, `closed`) hay không! (Nếu có biến tên `top` hoặc `status` ở top-level thì đổi sang `jbTop`/`jbStatus` trước!).
      - **Cách thay thế an toàn hơn nữa (nếu muốn 0 rò rỉ global):** dùng `var JB = window.JB = window.JB || {};` chỉ cho `window.__dbg` và chạy script Python ghép `src/*.js` thành `assets/index.html` — nhưng user đã chọn **load trực tiếp `js/*.js` trong WebView**, nên classic `<script src>` + kiểm collision global + `'use strict';` là **hoàn toàn đúng yêu cầu user**!
- **Checklist:** `[x]` `tests/load_game.js` hoạt động với cả inline & multi-file · `[x]` Check collision global = 0 trùng · `[x]` `smoke.js` & `i18n.js` PASS

#### Task P10.2 — Tách CSS ra `flappy/assets/css/style.css` (`P2`)
- Di chuyển toàn bộ `<style>...</style>` trong `index.html` ra `flappy/assets/css/style.css` và thay bằng `<link rel="stylesheet" href="css/style.css">`.
- **Kiểm chứng:** `smoke.js` + `i18n.js` PASS.

#### Task P10.3 — Tách JS thành 15 file `flappy/assets/js/01_config.js` → `99_boot.js` (`P2`)
- **Thực hiện theo TỪNG NHÓM 3 file một, mỗi nhóm xong chạy `node tests/smoke.js && node tests/i18n.js`!**
  - Đợt 1: `01_config.js`, `02_i18n.js`, `03_storage.js`, `04_story_data.js` (toàn data & pure helpers — rủi ro thấp nhất!).
  - Đợt 2: `05_state.js`, `06_audio.js`, `07_layers.js`, `08_fx.js`.
  - Đợt 3: `09_world.js`, `10_boss.js`, `11_render_world.js`.
  - Đợt 4: `12_ui_layout.js`, `13_ui_draw.js`, `14_input.js`, `15_update_main.js`, `99_boot.js`.
- **Kiểm soát chặt:**
  - Tổng số dòng của `01..99` ≈ tổng dòng JS cũ (chênh lệch chỉ vài chục dòng `'use strict';` & comment header).
  - Không trùng khai báo hàm (chạy script node đếm duplicate function name xuyên tất cả `assets/js/*.js`).
  - `assets/index.html` cuối cùng chỉ còn `<head>`, `<link>`, `<canvas id="game"></canvas>`, và danh sách `<script src="js/...">` theo thứ tự!
- **Checklist:** `[x]` Đủ 16 file JS (10_boss 2323L / 11_render_world 2907L / 13_ui_draw 1708L vượt mốc 1,100 — hàm gốc khổng lồ giữ nguyên, P10.4 skipped) · `[x]` 0 duplicate fn · `[x]` `smoke.js` & `i18n.js` PASS

#### Task P10.4 — Chia nhỏ 3 hàm khổng lồ bên trong module tương ứng (tùy chọn an toàn) (`P3`)
- Trong `11_render_world.js`: tách `drawBirdBody()` (962L!) thành `drawBirdSkin_<group>()` theo từng skin đặc biệt (`nonla`, `ufo`, `ring`, `whale`, `robot`, `phoenix`, `banhmi`, `jupiter`, `galileo`, `defaultBase`) dùng lookup map `SKIN_DRAWERS[skin]`.
- Trong `14_input.js`: tách `handleTap()` (491L!) thành `PANEL_TAP_HANDLERS[panel](lx, ly)` gọn sạch!
- Trong `10_boss.js`: tách `drawBossAttacks()` (490L!) thành 6 hàm `drawBossTell*`/`drawBossFx*`.
- **Bẫy:** Mỗi lần tách 1 hàm phải chạy `node tests/smoke.js && node tests/i18n.js` ngay!

#### Task P10.5 — Kiểm chứng `./build.sh` đóng gói toàn bộ `assets/css/` và `assets/js/` (`P0`)
- Chạy `./build.sh` và kiểm `unzip -l ../JupiterBird2011.apk | grep assets/` thấy đủ `assets/index.html`, `assets/keys_alert.mp3`, `assets/css/style.css`, và cả 16 file `assets/js/*.js`!
- **Commit cuối Phase 10:** `git add -A && git commit -m "refactor(phase10): modularize index.html into css/ and 16 js/ modules (no bundler)"`

---

### PHASE 11: MỞ RỘNG TEST TỰ ĐỘNG, BUMP VERSION, BUILD APK CUỐI & BÀN GIAO

#### Task P11.1 — Tạo bộ test tự động mới `flappy/tests/audit_suite.js` (`P1`)
Kiểm tra bằng Node headless tất cả tính năng mới mà `smoke.js`/`i18n.js` cũ chưa bao phủ:
1. **Data integrity:** 16 skin khớp đủ `skins`/`SKIN_NAMES`/`SKIN_PRICES`/`SKIN_ACCENT`; 30 màn khớp `PIPE_THEMES`/`GROUND_THEMES`; không trùng tên function xuyên `assets/js/*.js`.
2. **Safe Storage:** corrupt JSON từng key (`owned`, `mixer`, `stars`, `daily`, `gfx`) không làm hỏng các key còn lại.
3. **UI Time & 2-Tap Reset:** mở `settings`, tap `reset` 1 lần, tua 200 frame (3.3s), tap lại → save **KHÔNG** bị xoá; toast trong panel tự tắt sau `> 1.2s`.
4. **Graphics Settings:** cycle đủ 4 preset + 9 toggle, persist vào `localStorage['flappy.gfx.v1']`, `particles=0` không push crumbs, `trail=0` giữ `trailPts.length=0`, `fpsCap=30` skip frame cách `< 31ms`, Auto-FPS guard bắn đúng 1 toast khi FPS < 38 trong 3s.
5. **Boss Phase 2 & Hitbox:** giảm `bossHP` xuống 50% → bắn luồng mới & toast nổi giận; `jaw` ở `dy = 38px` không chết oan; `ring` ở `dy = 20px` (tâm mở) an toàn; `phoenix` hồi sinh khi `reason === 'faint'`.
6. **Responsive & Safe Area:** test qua 3 kích thước `320×568`, `360×780`, `1024×768` → `modeRects()` không giao `skinRect()` ở bất kỳ kích thước nào, `W <= 480` trên tablet!
7. **Android Back Handler:** `window.jbHandleBack()` đóng lần lượt `confirmSkin` → `skins`, `graphics` → `settings`, `intro` → `levels`, `play` → `pause`, `ready` → `false`.
8. **Update URL Safety:** `compareVer('1.3-beta', '1.2') > 0`, `isSafeHttpsUrl('javascript:alert(1)') === false`.
9. **Chạy đủ 3 suite:**
   ```bash
   cd /storage/emulated/0/Agents/Opencode/JupiterBird/flappy
   node tests/smoke.js && node tests/i18n.js && node tests/audit_suite.js
   ```

#### Task P11.2 — Bump Version (đúng quy trình 3 chỗ → nay thống nhất qua `version.json`!) (`P1`)
- Đề xuất bump **Major/Minor**: **`2.0`** (`versionCode: 4`) — vì đây là đợt nâng cấp toàn diện cả đồ hoạ, cài đặt, Boss Phase 2, UX và kiến trúc module! (Hoặc `1.3` nếu muốn giữ minor — hỏi user 1 câu nếu cần chọn giữa `1.3` và `2.0`, mặc định ghi `2.0`).
- Cập nhật **đúng 2 file nguồn** (vì `build.sh` đã tự đọc từ `version.json` ở P0.4!):
  1. `flappy/version.json`:
     ```json
     {"version":"2.0","versionCode":4,"url":"https://github.com/Dat-12/JupiterBird/releases/tag/v2.0","note":"JupiterBird v2.0 - Graphics Settings, Boss Phase 2, UI Overhaul & Modular Core"}
     ```
  2. `flappy/assets/js/01_config.js` (hoặc `15_update_main.js`): `var CURRENT_VERSION = '2.0';`
- Kiểm tra `grep -rn "CURRENT_VERSION\|versionName\|version-name" flappy/` không còn số cũ `'1.2'` rải rác!

#### Task P11.3 — Build APK Cuối & Kiểm chứng gói (`P0`)
```bash
cd /storage/emulated/0/Agents/Opencode/JupiterBird/flappy
./build.sh --icons
unzip -l ../JupiterBird2011.apk
python3 -c "
import zipfile, struct, sys
p = '../JupiterBird2011.apk'
with open(p, 'rb') as f: blob = f.read()
with zipfile.ZipFile(p) as z:
  names = set(z.namelist())
  assert 'assets/index.html' in names, 'missing index.html'
  assert 'assets/keys_alert.mp3' in names, 'missing keys_alert.mp3'
  assert 'assets/css/style.css' in names, 'missing style.css'
  assert any(n.startswith('assets/js/') for n in names), 'missing js modules'
  for fn in ('resources.arsc', 'classes.dex'):
    it = z.getinfo(fn)
    off = it.header_offset
    _, _, _, _, _, _, _, _, _, nl, el = struct.unpack_from('<IHHHHHIIIHH', blob, off)
    assert it.compress_type == zipfile.ZIP_STORED, fn + ' not stored'
    assert (off + 30 + nl + el) % 4 == 0, fn + ' not 4-byte aligned'
print('FINAL APK CHECK PASS:', len(names), 'entries')
"
```

#### Task P11.4 — Commit cuối & Báo cáo bàn giao (KHÔNG TỰ `git push`!) (`P1`)
- `git status --short` sạch.
- `git add -A && git commit -m "release(v2.0): full audit suite, version bump and verified APK build"`
- Báo cáo rõ cho user:
  - Danh sách mọi Phase/Task hoàn thành,
  - Số liệu kết quả 3 test suite (`smoke.js`, `i18n.js`, `audit_suite.js`),
  - Đường dẫn, dung lượng, `versionCode`/`versionName` của `JupiterBird2011.apk`,
  - **Các bước test thủ công trên điện thoại thật chưa chạy được trong Node** (Mục 4.2 bên dưới),
  - Xin phép user trước nếu muốn `git push` / tạo GitHub Release!

---

## PHẦN 4: MA TRẬN KIỂM THỬ HỒI QUY (AUTOMATED + MANUAL QA)

### 4.1. Automated (Bắt buộc chạy bằng Node trước mỗi Commit)
- `node tests/smoke.js` → phải in `PASS: ...` (exit 0)
- `node tests/i18n.js` → phải in `PASS: i18n screens, dictionary coverage and persistence` (exit 0)
- `node tests/audit_suite.js` (từ Phase 11) → phải in `PASS: audit_suite` (exit 0)
- `./build.sh` → exit 0, `APK asset check OK`, `mod 4 = 0`, chữ ký hợp lệ.

### 4.2. Manual QA trên Android WebView thật (Ghi rõ chưa tự chạy nếu không có máy thật)
1. **Khởi động lạnh (Cold start):** không còn chớp màn xanh `#4ec0ca`, hiện nền `#0e0720` mượt.
2. **Đa kích thước màn hình:** máy nhỏ (`320×568` / `360×640`), màn dài có tai thỏ (`360×800`, `1080×2400`), tablet ngang/split-screen → kiểm tra nút menu không chồng `SKIN`, HUD không bị tai thỏ che, chữ đọc rõ.
3. **Đồ hoạ chi tiết:** thử cả 4 preset `Siêu thấp` → `Thấp` → `Vừa` → `Cao`, bật/tắt từng toggle lẻ (`Tùy chỉnh`), thoát app mở lại kiểm lưu `localStorage`. Kiểm FPS trên máy yếu.
4. **Shop Skin & Economy:** mở shop cuộn mượt, bấm `?` không dính preview chim, mở xác nhận mua thấy rõ nội tại & số tiền sau mua, mua xong ở lại shop, test `9999+` xu không tràn pill.
5. **Story & Boss:**
   - Mở Story Intro bấm `×` quay về Level Select.
   - Màn 24 nghe 3 tiếng gõ khớp chấm sáng và không đè toast.
   - Màn 27 luồn tâm vòng thép combo, nghe pitch tăng dần, chạm mép vành ngoài chết đúng vị trí.
   - Màn 28 dùng nút PHANH + đa chạm vỗ cánh đồng thời; thả khi quá nhiệt; lách trên/dưới hàm sắt đóng không chết oan.
   - Màn 30 nghe `keys_alert.mp3` intro đúng giọng trầm; hạ HP ≤ 50% thấy Boss Phase 2 + đòn mới; phá Boss thấy rung + hitstop + MP3 fade hết đúng lúc mảnh vỡ tan biến!
6. **Audio & Interruptions:** đang chơi mở cuộc gọi / nhấn Home / kéo thanh thông báo / xoay màn → tự Pause, tắt MP3 & ambient, không kẹt phanh; quay lại tiếp tục mượt.
7. **Nút Back Android:** từ `confirmSkin` → `skins` → `ready`; từ `graphics` → `settings`; từ `play` → `pause`; từ `ready` thoát app sạch.
8. **Song ngữ VI ↔ EN:** đổi ngôn ngữ ở Pause và Settings; không còn 1 chữ Việt lọt trong EN hay chữ Anh lọt trong VI (`ĐIỂM`, `KỶ LỤC`, `CHẠM ĐỂ CHƠI LẠI`, `VỖ CÁNH`, `CHẤN ĐỘNG!`).

---

## PHẦN 5: PHỤ LỤC THAM CHIẾU NHANH CHO AI THỰC THI

### 5.1. Template Commit Message cho từng Phase
- **Phase 0:** `chore(phase0): backup baseline, fix gitignore and build.sh asset sync`
- **Phase 1:** `fix(phase1): power icons NaN, uiTime freeze, storage hardening, XSS banner, i18n typos`
- **Phase 2:** `perf(phase2): frame dt/substep fix, visualViewport resize, safe-area, input & back handler`
- **Phase 3:** `perf(phase3): lazy theme/skin caches, glow sprites, object pools, font cache, coin flush`
- **Phase 4:** `feat(phase4): detailed graphics settings (presets, 9 toggles, live FPS, auto-FPS guard)`
- **Phase 5:** `feat(phase5): cosmos/classic UI theme, centralized shakeScreen, hitstop, VFX polish & cached parallax`
- **Phase 6:** `feat(phase6): responsive ready/menu layout, scrollable shop, story close, journal & dead panel UX`
- **Phase 7:** `feat(phase7): boss phase 2, fair ring/jaw hitboxes, difficulty fix, brake polish, skin/economy rebalance`
- **Phase 8:** `feat(phase8): audio compressor, delay-scheduled SFX, boss MP3 sync, UI/rhythm SFX & ambient drone`
- **Phase 9:** `feat(phase9): harden MainActivity, dark launch theme, back button, build verify & README`
- **Phase 10:** `refactor(phase10): modularize index.html into css/ and 16 js/ modules (no bundler)`
- **Phase 11:** `release(v2.0): full audit suite, version bump and verified APK build`

### 5.2. Danh sách `localStorage` Keys & Migration Contract
| Key | Kiểu | Migration / Ghi chú |
| :--- | :--- | :--- |
| `flappy.best.v1` | integer string | `>= 0` |
| `flappy.coins.v1` | integer string | `>= 0` |
| `flappy.owned.v1` | JSON string[] | Phải check `Array.isArray`, lọc key có trong `skins` |
| `flappy.skin.v1` | string | Nếu không owned → fallback `'default'` & save |
| `flappy.volume.v1` | float string | Clamp `[0, 1]` |
| `flappy.mixer.v1` | JSON object | Check object, clamp vol `[0, 1.5]`, whitelist `wave` |
| `flappy.lang.v1` | `'vi'\|'en'` | Default `'vi'` |
| `flappy.story.v1` | integer string | Clamp `[0, STORY_LEVELS.length - 1]` |
| `flappy.storyend.v1` | `'0'\|'1'` | `migrateStoryEnd()` giữ nguyên |
| `flappy.storystars.v1` | JSON object | Check object, clamp `[1, 3]` |
| `flappy.daily.v1` | JSON object | Check object, clamp `plays` `[0, DAILY_PLAYS]` |
| **`flappy.gfx.v1`** *(mới P4)* | JSON object | Validate preset + 9 toggle, default `'high'`/`'low'` theo máy |
| **`flappy.bgm.v1`** *(mới P8)* | `'0'\|'1'` | Default `'1'` (bật ambient drone) |

### 5.3. Bảng Tham chiếu Nhanh 16 Skin & Giá đề xuất sau P7.6
| STT | Key | Tên VI | Giá cũ | Giá mới | Nội tại | Trail |
| :---: | :--- | :--- | :---: | :---: | :--- | :---: |
| 1 | `default` | Mặc định | 0 | 0 | Trang trí | — |
| 2 | `retro` | Cổ điển | 18 | 18 | Trang trí | — |
| 3 | `pink` | Hồng | 38 | 38 | Trang trí | — |
| 4 | `blackbird` | Chim đen | 38 | 38 | Trang trí | — |
| 5 | `vest` | Vest | 56 | 56 | Trang trí | — |
| 6 | `neon` | Neon | 56 | 56 | Trang trí | ✓ |
| 7 | `nonla` | Nón lá | 141 | **88** | Giảm 50% thời gian choáng | ✓ |
| 8 | `redeyes` | Mắt đỏ | 94 | 94 | Trang trí | — |
| 9 | `banhmi` | Bánh Mì | 108 | 108 | +0.6s bất tử sau choáng | **✓ (mới)** |
| 10 | `ufo` | Đĩa Bay | 116 | 116 | Ra-đa cảnh báo 150px | ✓ |
| 11 | `ring` | Vành Đai | 124 | 124 | Hút xu 90px | ✓ |
| 12 | `whale` | Cá Voi Trời | 138 | 138 | Phun nước phá thiên thạch/đá vụn (8.5s) | ✓ |
| 13 | `galileo` | Galileo | 154 | 154 | Power-up +25% thời gian | ✓ |
| 14 | `robot` | Robot 2011 | 161 | 161 | 1 khiên sắt + miễn sét/plasma | ✓ |
| 15 | `jupiter` | Sao Mộc | 176 | 176 | Giảm 50% lực hút vortex | ✓ |
| 16 | `phoenix` | Phượng Hoàng | 214 | 214 | Hồi sinh 1 lần (**gồm cả `'faint'`!**) | ✓ |

### 5.4. Danh sách Hợp đồng `window.__dbg` (KHÔNG ĐƯỢC làm gãy!)
Các biến/hàm mà `tests/smoke.js` và `tests/i18n.js` đang đọc trực tiếp:
`bird`, `state`, `score`, `best`, `pipes`, `volume`, `coins`, `owned`, `panel`, `time`, `S`, `W`, `FLOOR`, `chaseGap`, `chaseShown`, `monstersVisible`, `CATCH_GAP`, `stunned`, `stunPowerUntil`, `skin`, `skinPanelLayout`, `pauseRect`, `settingsRect`, `pausePanelLayout`, `settingsPanelLayout`, `deadMenuRect`, `shield`, `shieldUntil`, `powerups`, `hazards`, `coinPickups`, `monsters`, `deathReason`, `attackHits`, `attackHome`, `attackLean`, `boostUntil`, `magnetUntil`, `x2Until`, `miniUntil`, `ghostUntil`, `beamUntil`, `radarUntil`, `rocketShots`, `birdR`, `SKIN_PRICES`, `crumbs`, `trailPts`, `robotShieldUsed`, `phoenixRevived`, `ufoWarnCount`, `whaleCdUntil`, `whaleJet`, `invincibleUntil`, `mode`, `storyLevelIdx`, `storyPlayIdx`, `storyDiff`, `storyStars`, `storyEnded`, `migrateStoryEnd`, `level`, `levelTimer`, `storyCard`, `outroT`, `outroCrew`, `introT`, `introDone`, `endlessGap`, `endlessSpeedMult`, `powerChance`, `storyLevelConfig`, `DIFFICULTIES`, `spawnCursor`, `stamina`, `update`, `daily`, `dailySeed`, `dailyPanelLayout`, `bossPhase`, `bossHP`, `bossMaxHP`, `bossKey`, `bossKeyholes`, `bossKeyWait`, `bossStrike`, `bossFx`, `bossSkill`, `bossDefeated`, `staminaMax`, `brakeHeld`, `brakeRect`, `bossKeyholesLeft`, `bossSkillCycle`, `beginBossSkill`, `fireBossSkill`, `bossTick`, `startDaily`, `syncDaily`, `todayKey`, `yesterdayKey`, `die`, `modeRects`, `levelSelectLayout`, `storyCardLayout`, `journalLayout`, `STORY_LEVELS`, `openStoryClear`, `hitPipe`, `grantPower`, `redThingPos`, `redThingEyes`, `bossEmberSpec`, `bossRainSpec`, `bossTentacleSpec`, `bossBeamSpec`, `bossPullSpec`, `bossWaveSpec`, `bossPullUntil`, `bossSkillBag`, `bossLastSkill`, `endStunPower`, `resetProgress`, `maybeSpawnHazard`, `maybeSpawnPowerup`, `nextDiagAt`, `confirmSkin`, `skinConfirmLayout`, `keysAlertCount`, `bossRoarCount`, `lastKeysAlertTag`, `lastKeysPlaybackRate`, `keysEntered`, `ringCombo`, `brakeEnergy`, `brakeTouchId`, `stopKeysAlert`, `startGame`, `bossShatter`, `LANG`, `STRINGS.en`, `LANG_OPTIONS`, `setLang`, `languagePanelLayout`, `languageRows`, `mixerPanelLayout`.

### 5.5. Giao thức Rollback an toàn khi kẹt lỗi
1. **Nếu mới sửa 1 task mà test fail 2 lần liên tiếp:** chạy `git diff` đọc đúng chỗ lệch; nếu rối quá, chỉ revert **1 file vừa sửa** về commit Phase trước (`git checkout <phase_commit> -- <file>`). **Chỉ dùng sau khi chắc chắn đã commit Phase trước ở P0.1!**
2. **Nếu kẹt nặng ở Phase 10 (tách file):** `git reset --hard pre-modularize` (chỉ sau khi xác nhận không có việc dở khác chưa commit!) rồi làm lại từng đợt 2 file một.
3. **Không bao giờ** tự ý sửa/tắt assertion cũ chỉ để qua bài — chỉ sửa khi chính tài liệu này chỉ rõ (`smoke.js:930`, `smoke.js:2237`, `load_game.js` ở P10.1, và kiểm `buySkin` UX ở P6.4).

### 5.6. Danh sách File không được chạm / không được xoá
- `flappy/keys/flappy.keystore` — tuyệt đối giữ nguyên!
- `flappy/sdk/android.jar` — giữ nguyên!
- `flappy/assets/keys_alert.mp3` — giữ nguyên file âm thanh gốc!
- `/storage/emulated/0/Agents/Opencode/JupiterBird/opencode_forward.js` — không thuộc game, không đụng vào!
- `flappy/shots/*.png` — giữ nguyên làm tư liệu tham khảo!

---

## PHẦN 6: BỘ CODE MẪU COPY-PASTE & BẢNG ĐẶC TẢ ĐẦY ĐỦ CHO AI THỰC THI

> Phần này cung cấp **code mẫu sẵn sàng dán**, **đúng từng key `STRINGS.en`**, và **chính xác số dòng `tests/smoke.js` phải cập nhật** để AI yếu không bao giờ phải đoán mò hay tự chế sai chuẩn!

---

### 6.1. Danh sách ĐẦY ĐỦ các dòng `tests/smoke.js` cần cập nhật theo Plan (ĐÃ XÁC MINH!)

| Dòng `smoke.js` | Assertion hiện tại | Task gây thay đổi | Hành động bắt buộc |
| :---: | :--- | :---: | :--- |
| `435` | `assert(dbg.confirmSkin === null, 'buy closes the confirm popup');` | P6.4 | **Không cần sửa** (test KHÔNG ép `panel === null`, giữ shop mở vẫn PASS!). |
| `542` | `assert(store['flappy.coins.v1'] === String(dbg.coins), 'coin balance is saved');` | P3.5 | Trong `updateCoins()`/`update()`, gọi `flushCoins()` cuối mỗi `frame()` khi `coinsDirty` → **PASS nguyên vẹn!** |
| `930` | `assert(dbg.coinPickups.length === 1 && dbg.coins === ghostCoins, 'ghost cannot collect coins');` | P7.4 | **ĐỔI THÀNH:** `assert(dbg.coinPickups.length === 0 && dbg.coins === ghostCoins + 1, 'ghost can collect coins');` |
| `1401-1402` | `assert(dbg.diffHits('easy') === 15 && dbg.diffHits('normal') === 15 && dbg.diffHits('hard') === 15, ...)` | P7.1 | **ĐỔI THÀNH:** `assert(dbg.diffHits('easy') === 18 && dbg.diffHits('normal') === 12 && dbg.diffHits('hard') === 8, 'stamina scales with difficulty');` |
| `1682` | `assert(dbg.staminaMax === 15, 'the final boss gives 15 stamina on normal');` | P7.1 | Giữ `15` (nếu chọn `easy:18, normal:15, hard:12`) → nếu đổi `normal:14` thì sửa thành `14`! **Khuyến nghị dùng `easy: 18, normal: 15, hard: 12`** để giảm tối thiểu diff test. |
| `1692` | `assert(dbg.staminaMax === 10, 'the final boss gives 10 stamina on easy');` | P7.1 | **ĐỔI THÀNH:** `assert(dbg.staminaMax === 18, 'the final boss gives 18 stamina on easy');` |
| `1708` & `1725` | `assert(dbg.staminaMax === 20, 'the final boss gives 20 stamina on hard');` | P7.1 | **ĐỔI THÀNH:** `assert(dbg.staminaMax === 12, 'the final boss gives 12 stamina on hard');` |
| `2237` | `assert(dbg.W > 200 && drawn.some(s => s.indexOf('SCORE') !== -1), ...)` | P1.7 | **ĐỔI THÀNH:** `assert(dbg.W > 200 && drawn.some(s => s.indexOf('ĐIỂM') !== -1), 'endless dead panel draws on a 320px screen');` |
| `16-20` | `html.match(/<script>([\s\S]*?)<\/script>/)[1]` + `lastIndexOf('})();')` | P10.1 | Chuyển sang dùng `const { loadGameScript } = require('./load_game');` |

> **KIỂM TRA NHANH SAU P7.1:** Trước khi sửa `tests/smoke.js`, chạy `grep -n "diffHits\|staminaMax\|ghost cannot" tests/smoke.js` để chắc chắn không sót dòng nào (cả `1708` lẫn `1725`!).

---

### 6.2. Code mẫu hoàn chỉnh: Hệ thống Cài đặt Đồ hoạ (PHASE 4 — P4.1, P4.2, P4.3)

Dán khối này vào `assets/index.html` (sau khai báo `MIXER_GROUPS`), rồi đấu nối `loadGfx()` vào `loadStores()`, `checkAutoFps` vào `frame()`, `'graphics'` vào `handleTap()` và `render()`:

```js
  var GFX_KEY = 'flappy.gfx.v1';
  var GFX_PRESET_ORDER = ['ultra_low', 'low', 'medium', 'high'];
  var GFX_PRESETS = {
    ultra_low: { preset: 'ultra_low', resScale: 0.65, dprCap: 1.0,  fpsCap: 30, particles: 0, trail: 0, bgDetail: 0, glow: 0, shake: 0.0, visualTheme: 'cosmos', autoFps: true },
    low:       { preset: 'low',       resScale: 0.75, dprCap: 1.25, fpsCap: 60, particles: 1, trail: 1, bgDetail: 1, glow: 0, shake: 0.5, visualTheme: 'cosmos', autoFps: true },
    medium:    { preset: 'medium',    resScale: 1.0,  dprCap: 1.5,  fpsCap: 60, particles: 2, trail: 2, bgDetail: 1, glow: 1, shake: 1.0, visualTheme: 'cosmos', autoFps: true },
    high:      { preset: 'high',      resScale: 1.0,  dprCap: 2.0,  fpsCap: 0,  particles: 2, trail: 2, bgDetail: 2, glow: 2, shake: 1.0, visualTheme: 'cosmos', autoFps: true }
  };
  var GFX_PRESET_LABELS = {
    ultra_low: 'SIÊU THẤP',
    low: 'THẤP',
    medium: 'VỪA',
    high: 'CAO'
  };
  var GFX_RES_OPTS = [0.65, 0.75, 1.0];
  var GFX_FPS_OPTS = [30, 60, 90, 120, 0];
  var GFX_SHAKE_OPTS = [0.0, 0.5, 1.0];
  var gfxReturn = 'settings';
  var gfxScroll = 0;
  var gfxDrag = null;

  function cloneGfx(obj) {
    return {
      preset: obj.preset,
      resScale: obj.resScale,
      dprCap: obj.dprCap,
      fpsCap: obj.fpsCap,
      particles: obj.particles,
      trail: obj.trail,
      bgDetail: obj.bgDetail,
      glow: obj.glow,
      shake: obj.shake,
      visualTheme: obj.visualTheme,
      autoFps: obj.autoFps
    };
  }

  function detectDefaultGfxPreset() {
    try {
      var mem = (typeof navigator === 'object' && navigator && navigator.deviceMemory) || 0;
      if (mem > 0 && mem <= 2) return 'low';
      var cores = (typeof navigator === 'object' && navigator && navigator.hardwareConcurrency) || 0;
      if (cores > 0 && cores <= 2) return 'low';
    } catch (e) {}
    return 'high';
  }

  var gfx = cloneGfx(GFX_PRESETS[detectDefaultGfxPreset()]);

  function validateGfx(raw) {
    var base = cloneGfx(GFX_PRESETS[detectDefaultGfxPreset()]);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
    if (raw.preset && (GFX_PRESETS[raw.preset] || raw.preset === 'custom')) base.preset = raw.preset;
    if (GFX_RES_OPTS.indexOf(raw.resScale) >= 0) base.resScale = raw.resScale;
    if (raw.dprCap === 1.0 || raw.dprCap === 1.25 || raw.dprCap === 1.5 || raw.dprCap === 2.0) base.dprCap = raw.dprCap;
    if (GFX_FPS_OPTS.indexOf(raw.fpsCap) >= 0) base.fpsCap = raw.fpsCap;
    if (raw.particles === 0 || raw.particles === 1 || raw.particles === 2) base.particles = raw.particles;
    if (raw.trail === 0 || raw.trail === 1 || raw.trail === 2) base.trail = raw.trail;
    if (raw.bgDetail === 0 || raw.bgDetail === 1 || raw.bgDetail === 2) base.bgDetail = raw.bgDetail;
    if (raw.glow === 0 || raw.glow === 1 || raw.glow === 2) base.glow = raw.glow;
    if (GFX_SHAKE_OPTS.indexOf(raw.shake) >= 0) base.shake = raw.shake;
    if (raw.visualTheme === 'cosmos' || raw.visualTheme === 'classic') base.visualTheme = raw.visualTheme;
    if (typeof raw.autoFps === 'boolean') base.autoFps = raw.autoFps;
    return base;
  }

  function saveGfx() {
    try { localStorage.setItem(GFX_KEY, JSON.stringify(gfx)); } catch (e) {}
  }

  function applyGfx(needResize) {
    gfxFpsCap = gfx.fpsCap;
    if (gfx.trail === 0) {
      trailPts.length = 0;
      trailTimer = 0;
    } else if (gfx.trail === 1 && trailPts.length > 5) {
      trailPts.length = 5;
    }
    if (gfx.particles === 0) {
      crumbs.length = 0;
    }
    if (needResize) resize(true);
    else makeClouds();
  }

  function setGfxPreset(name) {
    if (!GFX_PRESETS[name]) return;
    var oldTheme = gfx.visualTheme;
    var oldRes = gfx.resScale;
    var oldDpr = gfx.dprCap;
    gfx = cloneGfx(GFX_PRESETS[name]);
    // Keep player's chosen UI style across perf presets.
    gfx.visualTheme = oldTheme;
    saveGfx();
    applyGfx(oldRes !== gfx.resScale || oldDpr !== gfx.dprCap);
  }

  function cycleGfxOption(key) {
    var needResize = false;
    if (key === 'resScale') {
      var ri = (GFX_RES_OPTS.indexOf(gfx.resScale) + 1) % GFX_RES_OPTS.length;
      gfx.resScale = GFX_RES_OPTS[ri];
      gfx.dprCap = gfx.resScale <= 0.65 ? 1.0 : (gfx.resScale <= 0.75 ? 1.25 : 2.0);
      needResize = true;
    } else if (key === 'fpsCap') {
      gfx.fpsCap = GFX_FPS_OPTS[(GFX_FPS_OPTS.indexOf(gfx.fpsCap) + 1) % GFX_FPS_OPTS.length];
    } else if (key === 'particles' || key === 'trail' || key === 'bgDetail' || key === 'glow') {
      gfx[key] = (gfx[key] + 1) % 3;
    } else if (key === 'shake') {
      gfx.shake = GFX_SHAKE_OPTS[(GFX_SHAKE_OPTS.indexOf(gfx.shake) + 1) % GFX_SHAKE_OPTS.length];
    } else if (key === 'visualTheme') {
      gfx.visualTheme = gfx.visualTheme === 'cosmos' ? 'classic' : 'cosmos';
      fontFitCache = {};
    } else if (key === 'autoFps') {
      gfx.autoFps = !gfx.autoFps;
    }
    if (key !== 'visualTheme' && key !== 'autoFps') gfx.preset = 'custom';
    saveGfx();
    applyGfx(needResize);
  }

  function gfxOptionValueLabel(key) {
    if (key === 'resScale') return Math.round(gfx.resScale * 100) + '%';
    if (key === 'fpsCap') return gfx.fpsCap === 0 ? tr('TỰ ĐỘNG') : (gfx.fpsCap + ' FPS');
    if (key === 'particles') return gfx.particles === 0 ? tr('TẮT') : (gfx.particles === 1 ? tr('ÍT') : tr('ĐẦY ĐỦ'));
    if (key === 'trail') return gfx.trail === 0 ? tr('TẮT') : (gfx.trail === 1 ? tr('GỌN') : tr('ĐẦY ĐỦ'));
    if (key === 'bgDetail') return gfx.bgDetail === 0 ? tr('TĨNH') : (gfx.bgDetail === 1 ? tr('CƠ BẢN') : tr('ĐẦY ĐỦ'));
    if (key === 'glow') return gfx.glow === 0 ? tr('TẮT') : (gfx.glow === 1 ? tr('NHẸ') : tr('ĐẦY ĐỦ'));
    if (key === 'shake') return gfx.shake === 0 ? tr('TẮT') : (gfx.shake < 1 ? tr('VỪA') : tr('MẠNH'));
    if (key === 'visualTheme') return gfx.visualTheme === 'cosmos' ? 'COSMOS' : tr('CỔ ĐIỂN');
    if (key === 'autoFps') return gfx.autoFps ? tr('BẬT') : tr('TẮT');
    return '';
  }

  var GFX_ROWS = [
    { key: 'resScale', label: 'ĐỘ PHÂN GIẢI' },
    { key: 'fpsCap', label: 'GIỚI HẠN FPS' },
    { key: 'particles', label: 'HẠT HIỆU ỨNG' },
    { key: 'trail', label: 'VỆT ĐUÔI' },
    { key: 'bgDetail', label: 'CHI TIẾT NỀN' },
    { key: 'glow', label: 'ÁNH SÁNG & GLOW' },
    { key: 'shake', label: 'RUNG MÀN HÌNH' },
    { key: 'visualTheme', label: 'PHONG CÁCH UI' },
    { key: 'autoFps', label: 'CẢNH BÁO FPS THẤP' }
  ];

  function graphicsPanelLayout() {
    var pw = Math.min(W - 24, 326);
    var ph = Math.min(H - 36, 560);
    var px = (W - pw) / 2;
    var py = (H - ph) / 2;
    var presetGap = 6;
    var presetW = (pw - 24 - presetGap * 3) / 4;
    var presets = [];
    for (var i = 0; i < GFX_PRESET_ORDER.length; i++) {
      presets.push({
        key: GFX_PRESET_ORDER[i],
        x: px + 12 + i * (presetW + presetGap),
        y: py + 52,
        w: presetW,
        h: 30
      });
    }
    var view = { x: px + 12, y: py + 94, w: pw - 24, h: ph - 166 };
    var rowH = 40;
    var contentH = GFX_ROWS.length * rowH;
    var maxScroll = Math.max(0, contentH - view.h);
    var scroll = clamp(gfxScroll, 0, maxScroll);
    var rows = [];
    for (var r = 0; r < GFX_ROWS.length; r++) {
      var ry = view.y + r * rowH - scroll;
      rows.push({
        key: GFX_ROWS[r].key,
        label: GFX_ROWS[r].label,
        y: ry,
        h: rowH,
        btn: { x: view.x + view.w - 102, y: ry + 5, w: 100, h: 30 }
      });
    }
    return {
      px: px, py: py, pw: pw, ph: ph,
      presets: presets, view: view, rows: rows, maxScroll: maxScroll,
      close: { x: px + pw - 40, y: py + 8, w: 32, h: 32 },
      reset: { x: px + 24, y: py + ph - 62, w: pw - 48, h: 38 }
    };
  }
```

*(Trong `handleTap` khi `panel === 'graphics'`: check `close` → `panel = gfxReturn`, check `presets[i]` → `setGfxPreset(p.key)`, check `reset` → `setGfxPreset(detectDefaultGfxPreset())`, check `inRect(lx, ly, L.view)` và từng `rows[i].btn` → `cycleGfxOption(rows[i].key)`! Thêm drag scroll giống `levels`/`language`!)*

---

### 6.3. Khối `STRINGS.en` BỔ SUNG ĐẦY ĐỦ (Paste trực tiếp trước dấu `}` đóng của `STRINGS.en`)

> **Bẫy AI yếu:** Trước khi dán, kiểm tra **không trùng key** có sẵn (dùng `node -e` kiểm duplicate keys sau khi dán — kết quả phải là `DUP KEYS: []`!).

```json
      "mới": "new",
      "Cập nhật mới:": "New update:",
      "Chạm để tải": "Tap to download",
      "ĐIỂM": "SCORE",
      "KỶ LỤC": "BEST",
      "CHẠM ĐỂ CHƠI LẠI": "TAP TO RETRY",
      "VỖ CÁNH": "FLAP",
      "CHẤN ĐỘNG!": "SHOCKWAVE!",
      "ĐỒ HOẠ": "GRAPHICS",
      "SIÊU THẤP": "ULTRA LOW",
      "THẤP": "LOW",
      "VỪA": "NORMAL",
      "CAO": "HIGH",
      "TUỲ CHỈNH": "CUSTOM",
      "ĐỘ PHÂN GIẢI": "RESOLUTION",
      "GIỚI HẠN FPS": "FPS LIMIT",
      "HẠT HIỆU ỨNG": "PARTICLES",
      "VỆT ĐUÔI": "TRAIL",
      "CHI TIẾT NỀN": "BG DETAIL",
      "ÁNH SÁNG & GLOW": "LIGHT & GLOW",
      "RUNG MÀN HÌNH": "SCREEN SHAKE",
      "PHONG CÁCH UI": "UI STYLE",
      "CẢNH BÁO FPS THẤP": "LOW FPS ALERT",
      "TỰ ĐỘNG": "AUTO",
      "TẮT": "OFF",
      "ÍT": "LOW",
      "GỌN": "SIMPLE",
      "ĐẦY ĐỦ": "FULL",
      "TĨNH": "STATIC",
      "CƠ BẢN": "BASIC",
      "NHẸ": "LITE",
      "MẠNH": "HIGH",
      "CỔ ĐIỂN": "CLASSIC",
      "BẬT": "ON",
      "FPS THẤP — GIẢM ĐỒ HOẠ TRONG CÀI ĐẶT": "LOW FPS — LOWER GRAPHICS IN SETTINGS",
      "FPS HIỆN TẠI": "LIVE FPS",
      "CHỌN MÀN": "LEVELS",
      "NÓNG": "HOT",
      "VÒNG THÉP": "STEEL RINGS",
      "HÀM RĂNG": "IRON JAWS",
      "CHÌA KHÓA ĐỎ NỔI GIẬN!": "THE RED KEY ENRAGES!",
      "ĐÃ MỞ KHÓA:": "UNLOCKED:",
      "NHẠC NỀN": "AMBIENT",
      "SKIN": "SKINS",
      "HẾT": "OUT",
      "BA TIẾNG GÕ": "THREE KNOCKS"
```
*(Ghi chú: nếu `"VỪA"`, `"MẶC ĐỊNH"`, `"BA TIẾNG GÕ"` đã có sẵn trong `STRINGS.en`, xoá bản trùng khi kiểm bằng node!)*

---

### 6.4. Code mẫu Boss Phase 2 + Smooth Strike (P7.3)

```js
  var bossPhase2Announced = false;
  // Reset trong initBossFight(): bossPhase2Announced = false;

  function bossEnraged() {
    return bossHP > 0 && bossMaxHP > 0 && bossHP <= Math.ceil(bossMaxHP * 0.5);
  }

  // Trong updateBossFight(dt):
  if (bossEnraged() && !bossPhase2Announced) {
    bossPhase2Announced = true;
    shakeScreen(1.0);
    showToast(tr('CHÌA KHÓA ĐỎ NỔI GIẬN!'), '#ff5c6c');
    playKeysAlert('boss_intro', { bossMode: true, maxMs: 2200, fadeMs: 500 });
  }

  // Trong bossSkillCooldown():
  var cd = level.diff === 'easy' ? 5.0 : (level.diff === 'hard' ? 2.2 : 3.4);
  return bossEnraged() ? cd * 0.8 : cd;

  // Trong fireBossBeamVolley() — thêm tia thứ 3 đón đầu ở Phase 2:
  if (bossEnraged()) {
    var mouth = redThingMouth();
    var predY = clamp(bird.y + bird.vy * 0.25, 60, FLOOR - 60);
    var pEnd = bossRayEnd(mouth.x, mouth.y, bird.x, predY);
    bossFx.push({
      kind: 'beam', x1: mouth.x, y1: mouth.y, x2: pEnd.x, y2: pEnd.y, t: 0,
      dur: ((bossSkill && bossSkill.beamDur) || 0.45) * 0.9,
      r: ((bossSkill && bossSkill.beamR) || 10) * 0.85,
      enraged: true
    });
  }

  // Smooth strike return (thay cho teleport cứng ở st >= 0.55):
  var rk = clamp((st - 0.55) / 0.40, 0, 1);
  var re = rk * rk * (3 - 2 * rk);
  bird.x = mouth.x + (W * 0.42 - mouth.x) * re;
  bird.y = mouth.y + (H * 0.45 - mouth.y) * re;
  bird.vy = 0;
  bird.rot = (1 - re) * -0.5;
```

---

### 6.5. Bảng tham chiếu đầy đủ 30 Màn Story (Chỉnh sửa P7.7 ở Màn 19, 20, 21)

| Màn | Tên | Theme | Loại | Speed | Gap | Goal cũ (E/N/H) | Ghi chú / Thay đổi |
| :-: | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| 1 | Cape Canaveral | `pad` | Pipes, noKeys | 0.90 | 180 | 8/12/18 | Tutorial nhẹ nhàng |
| 2 | Khoang Nhiên Liệu | `cabin` | Pipes, noKeys | 0.92 | 178 | 9/14/21 | cameo: oalgo |
| 3 | Callisto | `cabin` | Pipes, noKeys | 0.94 | 176 | 10/16/24 | meteor, satellite |
| 4 | 39 Giây Cuối | `alarm` | Timed 39s, keys | 1.02 | 160 | 39s | cameo: oalgo |
| 5 | Sơ Tán | `storm` | Pipes, keys | 0.98 | 174 | 12/18/27 | cameo: caseoh |
| 6 | Xác Tàu Bỏ Hoang | `wreck` | Pipes, noKeys | 1.00 | 172 | 13/20/30 | shards, vortex |
| 7 | Khoang Lạc | `wreck` | Pipes, keys | 1.02 | 170 | 13/20/30 | ◆ Kỷ vật 1 |
| 8 | Khoang Máy | `cabin` | Pipes, noKeys | 1.04 | 168 | 14/22/33 | ◆ Kỷ vật 2 |
| 9 | Tín Hiệu Từ Europa | `ice` | Pipes, noKeys | 1.06 | 166 | 14/22/33 | storm, satellite |
| 10 | Buồng Khoa Học | `bridge` | Pipes, noKeys | 1.08 | 164 | 16/24/36 | ◆ Kỷ vật 3 |
| 11 | Xác Đội Tìm Kiếm | `wreck` | Pipes, keys | 1.10 | 162 | 16/24/36 | meteor, shards |
| 12 | Cánh Cổng Băng | `ice` | Pipes, noKeys | 1.12 | 160 | 17/26/39 | shards, vortex |
| 13 | Hầm Nhiên Liệu | `cabin` | Pipes, keys | 1.14 | 158 | 17/26/39 | meteor |
| 14 | Buồng Lái | `bridge` | Pipes, keys | 1.16 | 156 | 18/28/42 | cameo: kreek |
| 15 | Dấu Vết Đỏ | `deep` | Pipes, noKeys | 1.18 | 154 | 18/28/42 | vortex, storm |
| 16 | Vành Mây Sét | `storm` | Pipes, keys | 1.20 | 152 | 20/30/45 | storm, meteor |
| 17 | Tín Hiệu Từ Trái Đất | `earth` | noPipes, noKeys | 1.22 | 150 | 27/45/65 | satellite |
| 18 | Khoang Ký Ức | `wreck` | Pipes, noKeys | 1.24 | 148 | 21/32/48 | shards |
| **19** | Hộp Đen Thứ Hai | `bridge` | noPipes, bolts | 1.26 | 146 | 34/50/87 → **28/40/60** | ◆ Kỷ vật 4 (bớt lê thê) |
| **20** | Mặt Trận Cuối | `deep` | noPipes, bolts | 1.30 | 144 | 40/70/109 → **34/52/78** | HẾT PHẦN 1 (gọn hơn) |
| **21** | Trang Xé Rời | `bridge` | Pipes, noKeys | 0.98→**1.06** | 176→**164** | 14/18/26 → **16/22/32** | ◆ Kỷ vật 5 (hết gãy nhịp!) |
| 22 | Giọng Còn Sót | `cabin` | Pipes, noKeys | 1.00 | 174 | 15/20/30 | ◆ Kỷ vật 6 |
| 23 | Lối Xuống | `deep` | Pipes, keys, trap | 1.03 | 172 | 18/24/36 | Trap sập khi hết intro |
| 24 | Đáy Hố | `deep` | noPipes, rhythm | 1.06 | 168 | 16/22/34 | P7.7 dời pips + P8.4 tiếng gõ |
| 25 | Giao Kèo | `deep` | noPipes, bolts | 1.10 | 164 | 19/26/40 | cameo: joe |
| 26 | Khe Nứt Đỏ | `deep` | noPipes, bolts | 1.14 | 162 | 20/28/44 | redThing 0.72 |
| **27** | Vòng Thép | `deep` | noPipes, boss:`rings` | 1.12 | 160 | 22/30/48 | P7.2 hitbox `rimThick=6`, `|dx|<16` |
| **28** | Hàm Răng Khoá | `deep` | noPipes, boss:`jaw` | 1.02 | 158 | 24/32/52 | P7.2 `jry=0.36r+r`, P7.4 Brake |
| 29 | Lối Thoát Cuối | `deep` | noPipes, bolts | 1.28 | 156 | 26/36/58 | redThing 1.0 |
| **30** | Chìa Khóa Đỏ | `deep` | noPipes, boss:`key` | 0.85 | 156 | Boss HP 5/8/10 | P7.1 stamina 18/15/12, P7.3 Phase 2 |

---

### 6.6. Khung `flappy/assets/index.html` sau Phase 10 & Script kiểm trùng tên global/hàm

```html
<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="theme-color" content="#0e0720">
<title>Jupiter Bird 2011</title>
<link rel="stylesheet" href="css/style.css">
</head>
<body>
<canvas id="game"></canvas>
<script src="js/01_config.js"></script>
<script src="js/02_i18n.js"></script>
<script src="js/03_storage.js"></script>
<script src="js/04_story_data.js"></script>
<script src="js/05_state.js"></script>
<script src="js/06_audio.js"></script>
<script src="js/07_layers.js"></script>
<script src="js/08_fx.js"></script>
<script src="js/09_world.js"></script>
<script src="js/10_boss.js"></script>
<script src="js/11_render_world.js"></script>
<script src="js/12_ui_layout.js"></script>
<script src="js/13_ui_draw.js"></script>
<script src="js/14_input.js"></script>
<script src="js/15_update_main.js"></script>
<script src="js/99_boot.js"></script>
</body>
</html>
```

Lệnh kiểm tra **trùng tên function / trùng tên biến DOM global nguy hiểm** trước & sau Phase 10:

```bash
cd /storage/emulated/0/Agents/Opencode/JupiterBird/flappy
node -e '
const fs = require("fs"), path = require("path");
const dir = "assets/js";
const files = fs.readdirSync(dir).filter(f => f.endsWith(".js")).sort();
const BAD_GLOBALS = new Set(["location","name","parent","top","self","status","event","frames","history","screen","window","document","navigator","localStorage","closed","length","origin"]);
const fns = {}, vars = {};
for (const f of files) {
  const txt = fs.readFileSync(path.join(dir, f), "utf8");
  for (const m of txt.matchAll(/^(?:  )?function\s+([A-Za-z0-9_$]+)\s*\(/gm)) {
    (fns[m[1]] = fns[m[1]] || []).push(f);
  }
  for (const m of txt.matchAll(/^(?:  )?var\s+([A-Za-z0-9_$]+)\s*[=;]/gm)) {
    if (BAD_GLOBALS.has(m[1])) console.log("BAD GLOBAL VAR:", m[1], "in", f);
    (vars[m[1]] = vars[m[1]] || []).push(f);
  }
}
console.log("DUP FNS:", Object.entries(fns).filter(([,v]) => v.length > 1));
console.log("DUP VARS:", Object.entries(vars).filter(([,v]) => v.length > 1));
console.log("TOTAL JS FILES:", files.length);
'
```

*(Tiêu chí PASS: `BAD GLOBAL VAR` = không có dòng nào, `DUP FNS: []`, `DUP VARS: []`!)*

---

### 6.7. Script `flappy/build.sh` đích hoàn chỉnh (sau Phase 0.3 + 0.4 + 9.3)

```bash
#!/data/data/com.termux/files/usr/bin/bash
set -e
cd "$(dirname "$0")"

command -v javac >/dev/null || { echo "javac missing"; exit 1; }
command -v python3 >/dev/null || { echo "python3 missing"; exit 1; }

if [ -x /opt/termux-libs/aapt2 ]; then
  AAPT2() { LD_LIBRARY_PATH=/opt/termux-libs /opt/termux-libs/aapt2 "$@"; }
elif command -v aapt2 >/dev/null; then
  AAPT2() { aapt2 "$@"; }
else
  echo "aapt2 missing"; exit 1
fi

BT=/opt/android-sdk/build-tools/35.0.0
D8() { java -cp "$BT/lib/d8.jar" com.android.tools.r8.D8 "$@"; }
APKSIGNER() { java -jar "$BT/lib/apksigner.jar" "$@"; }

command -v java >/dev/null || { echo "java missing"; exit 1; }
[ -f "$BT/lib/d8.jar" ] || { echo "d8.jar missing"; exit 1; }
[ -f "$BT/lib/apksigner.jar" ] || { echo "apksigner.jar missing"; exit 1; }
[ -f sdk/android.jar ] || { echo "sdk/android.jar missing"; exit 1; }

# Only regenerate launcher icons when needed (or pass --icons).
if [ "${1:-}" = "--icons" ] || [ ! -f android/res/mipmap-xxxhdpi/ic_launcher.png ] || [ icon.py -nt android/res/mipmap-xxxhdpi/ic_launcher.png ]; then
  python3 icon.py
fi

# Read single source of truth for version from version.json.
VER_NAME="$(python3 -c "import json; print(json.load(open('version.json'))['version'])")"
VER_CODE="$(python3 -c "import json; print(json.load(open('version.json')).get('versionCode', 3))")"

# Full mirror assets/ -> android/android_asset/ on every build.
rm -rf android/android_asset
mkdir -p android/android_asset
cp -a assets/. android/android_asset/

rm -rf build
mkdir -p build/classes build/dex build/gen

AAPT2 compile --dir android/res -o build/res.zip
AAPT2 link \
  --manifest android/AndroidManifest.xml \
  -I sdk/android.jar \
  --java build/gen \
  --min-sdk-version 23 \
  --target-sdk-version 33 \
  --version-code "$VER_CODE" \
  --version-name "$VER_NAME" \
  --auto-add-overlay \
  -o build/base.apk \
  build/res.zip

javac --release 8 -classpath sdk/android.jar -d build/classes \
  build/gen/com/dtd/jupiterbird/R.java \
  android/src/com/dtd/jupiterbird/MainActivity.java

D8 --release --min-api 23 --lib sdk/android.jar \
  --output build/dex \
  $(find build/classes -name '*.class')

python3 add_dex.py build/base.apk build/dex/classes.dex build/unsigned.apk

# Pack every file under android/android_asset/ recursively.
python3 -c "
import os, zipfile
src = 'android/android_asset'
with zipfile.ZipFile('build/unsigned.apk', 'a') as z:
  for root, _, files in os.walk(src):
    for f in sorted(files):
      full = os.path.join(root, f)
      rel = os.path.relpath(full, src).replace(os.sep, '/')
      ctype = zipfile.ZIP_STORED if f.lower().endswith(('.mp3', '.ogg', '.wav')) else zipfile.ZIP_DEFLATED
      z.write(full, 'assets/' + rel, ctype)
"

KS_PASS="${JB_KS_PASS:-flappy123}"
KEY_PASS="${JB_KEY_PASS:-$KS_PASS}"
APKSIGNER sign \
  --ks keys/flappy.keystore \
  --ks-key-alias flappy \
  --ks-pass "pass:$KS_PASS" \
  --key-pass "pass:$KEY_PASS" \
  --out ../JupiterBird2011.apk \
  build/unsigned.apk

APKSIGNER verify --print-certs ../JupiterBird2011.apk | head -n 4
python3 -c "
import zipfile, struct, sys
p = '../JupiterBird2011.apk'
with open(p, 'rb') as f: blob = f.read()
with zipfile.ZipFile(p) as z:
  names = set(z.namelist())
  for req in ('assets/index.html', 'assets/keys_alert.mp3', 'classes.dex', 'resources.arsc'):
    if req not in names: sys.exit('MISSING IN APK: ' + req)
  for fn in ('resources.arsc', 'classes.dex'):
    it = z.getinfo(fn)
    off = it.header_offset
    _, _, _, _, _, _, _, _, _, nl, el = struct.unpack_from('<IHHHHHIIIHH', blob, off)
    if it.compress_type != zipfile.ZIP_STORED or (off + 30 + nl + el) % 4 != 0:
      sys.exit('BAD ALIGN: ' + fn)
print('APK VERIFY OK:', len(names), 'entries')
"
AAPT2 dump badging ../JupiterBird2011.apk | head -3
ls -lh ../JupiterBird2011.apk
```

---

### 6.8. Khung test tự động `flappy/tests/audit_suite.js` (P11.1)

Sau khi xong Phase 10, tạo file `flappy/tests/audit_suite.js` kiểm tự động toàn bộ tiêu chí nâng cấp:

```js
/*
 * Comprehensive regression suite covering upgrades from UPGRADE_MASTER_PLAN.md:
 * corrupt storage, uiTime confirm expiry, graphics presets/toggles, FPS cap,
 * boss phase 2, fair jaw/ring hitboxes, phoenix faint revive, responsive layout,
 * Android back handler, and update URL safety.
 *
 * Run from flappy/: node tests/audit_suite.js
 */
'use strict';

const path = require('path');
const vm = require('vm');
const { loadGameScript } = require('./load_game');

const root = path.join(__dirname, '..');
let js = loadGameScript(root);
js += '\nwindow.__audit = {' +
  ' get W(){return W;}, get S(){return S;}, get panel(){return panel;},' +
  ' get state(){return state;}, get coins(){return coins;}, get best(){return best;},' +
  ' get gfx(){return gfx;}, setGfxPreset: setGfxPreset, cycleGfxOption: cycleGfxOption,' +
  ' get trailPts(){return trailPts;}, get crumbs(){return crumbs;},' +
  ' get bossHP(){return bossHP;}, get bossMaxHP(){return bossMaxHP;},' +
  ' get bossPhase2Announced(){return bossPhase2Announced;},' +
  ' get modeRects(){return modeRects();}, get skinRect(){return skinRect();},' +
  ' get settingsLayout(){return settingsPanelLayout();},' +
  ' get storyCardLayout(){return storyCardLayout();},' +
  ' get settingsRect(){return settingsRect();},' +
  ' get uiTime(){return uiTime;}, get resetArmedAt(){return resetArmedAt;},' +
  ' get lang(){return LANG;}, get stamina(){return stamina;},' +
  ' get toast(){return toast;},' +
  ' hitsLethalHazard: hitsLethalHazard,' +
  ' get hazards(){return hazards;}, get bird(){return bird;},' +
  ' setBossHP: function(v){bossHP = v;},' +
  ' setMode: function(v){mode = v;}, setStoryLevel: function(v){storyLevelIdx=v; storyPlayIdx=v;},' +
  ' startGame: startGame, setSkin: function(v){skin = v;}, die: die,' +
  ' compareVer: compareVer, isSafeHttpsUrl: isSafeHttpsUrl,' +
  ' setInvincible: function(v){invincibleUntil = v;}' +
  '};\n';

const listeners = {};
const raf = [];
const gradient = { addColorStop() {} };
const ctx = new Proxy({}, {
  get(t, p) {
    if (p === 'createLinearGradient' || p === 'createRadialGradient') return () => gradient;
    if (p === 'measureText') return () => ({ width: 10 });
    if (!(p in t)) t[p] = () => {};
    return t[p];
  },
  set(t, p, v) { t[p] = v; return true; }
});
const canvas = { width: 0, height: 0, style: {}, getContext: () => ctx, addEventListener: (n, f) => { listeners[n] = f; } };
// Deliberately inject corrupt JSON in owned/mixer/stars/gfx to prove fault isolation!
const store = {
  'flappy.best.v1': '42',
  'flappy.coins.v1': '123',
  'flappy.owned.v1': 'null',
  'flappy.mixer.v1': '{broken',
  'flappy.storystars.v1': '999',
  'flappy.gfx.v1': '{not-json'
};
const win = {
  innerWidth: 360, innerHeight: 780, devicePixelRatio: 2,
  addEventListener: (n, f) => { listeners[n] = f; },
  requestAnimationFrame: cb => { raf.push(cb); },
  setTimeout, clearTimeout, setInterval, clearInterval,
  AudioContext: undefined, webkitAudioContext: undefined
};
const sandbox = {
  window: win,
  document: { hidden: false, getElementById: () => canvas, createElement: () => ({ width: 0, height: 0, getContext: () => ctx }), addEventListener: (n, f) => { listeners[n] = f; } },
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
  canvas, requestAnimationFrame: win.requestAnimationFrame, setTimeout, clearTimeout, console, Math
};
vm.createContext(sandbox);
vm.runInContext(js, sandbox);
const a = sandbox.window.__audit;

let clock = 0;
function step(dtMs) { clock += dtMs; const cb = raf.shift(); if (cb) cb(clock); }
function assert(ok, msg) { if (!ok) { console.error('FAIL:', msg); process.exit(1); } }
function tapRect(r) {
  const t = { clientX: (r.x + r.w / 2) * a.S, clientY: (r.y + r.h / 2) * a.S };
  listeners.touchstart({ preventDefault() {}, changedTouches: [t] });
  listeners.touchend({ preventDefault() {}, changedTouches: [t] });
}
function rectsOverlap(r1, r2) {
  return r1.x < r2.x + r2.w && r1.x + r1.w > r2.x && r1.y < r2.y + r2.h && r1.y + r1.h > r2.y;
}

// 1. Corrupt storage isolation
step(16.7);
assert(a.best === 42 && a.coins === 123, 'corrupt JSON keys do not break valid best/coins');

// 2. Responsive no-overlap across 320, 360, 1024 widths
for (const [iw, ih] of [[320, 568], [360, 780], [1024, 768]]) {
  win.innerWidth = iw; win.innerHeight = ih;
  listeners.resize(); step(16.7);
  const mr = a.modeRects, sr = a.skinRect;
  assert(!rectsOverlap(mr.endless, sr) && !rectsOverlap(mr.story, sr) && !rectsOverlap(mr.daily, sr) && !rectsOverlap(mr.journal, sr),
    'skin button does not overlap menu buttons at ' + iw + 'x' + ih);
  if (iw >= 900) assert(a.W <= 480, 'tablet width clamped to <= 480');
}
win.innerWidth = 360; win.innerHeight = 780; listeners.resize(); step(16.7);

// 3. uiTime expiry on Reset Progress (2.5s)
tapRect(a.settingsRect); step(16.7);
tapRect(a.settingsLayout.reset); step(16.7);
assert(a.resetArmedAt > 0, 'first tap arms reset');
for (let i = 0; i < 180; i++) step(16.7); // ~3.0s
tapRect(a.settingsLayout.reset); step(16.7);
assert(a.best === 42 && a.coins === 123, 'stale reset tap after 3s does NOT wipe progress');

// 4. Graphics presets persist + ultra_low clears trail & particles
a.setGfxPreset('ultra_low');
assert(a.gfx.preset === 'ultra_low' && JSON.parse(store['flappy.gfx.v1']).preset === 'ultra_low', 'gfx preset saved');
a.cycleGfxOption('visualTheme');
assert(a.gfx.visualTheme === 'classic', 'ui theme toggles to classic');
a.setGfxPreset('high');

// 5. Fair jaw hitbox (dy = 38px should NOT kill!)
a.setMode('story'); a.setStoryLevel(27); a.startGame(); step(16.7);
a.hazards.length = 0;
a.hazards.push({ type: 'jaw', x: a.bird.x + 30, y: a.bird.y - 38, r: 58, t: 1.05 });
assert(!a.hitsLethalHazard(), 'closed jaw does not kill bird 38px away in empty air');

// 6. Phoenix revives on faint
a.setSkin('phoenix'); a.setStoryLevel(0); a.startGame(); step(16.7);
a.die('faint');
assert(a.state === 'play' && a.stamina >= 2, 'phoenix revives on stamina faint');

// 7. Boss Phase 2 triggers at <= 50% HP
a.setSkin('default'); a.setStoryLevel(29); a.startGame(); step(16.7);
a.setBossHP(Math.floor(a.bossMaxHP * 0.5));
step(16.7);
assert(a.bossPhase2Announced === true, 'boss phase 2 triggers at 50% HP');

// 8. Android back handler
assert(win.jbHandleBack() === true && a.panel === 'pause', 'back during play opens pause');
assert(win.jbHandleBack() === true && a.panel === null, 'back closes pause');

// 9. Update URL safety
assert(a.compareVer('1.3-beta', '1.2') > 0, 'compareVer handles pre-release suffix');
assert(a.isSafeHttpsUrl('javascript:alert(1)') === false, 'rejects non-https update url');

console.log('PASS: audit_suite (all 9 groups)');
```

---

### 6.9. Prompt ngắn để giao cho AI yếu hơn bắt đầu đúng Phase

Khi chuyển giao file này cho AI yếu hơn thực thi, người dùng chỉ cần nhắn:

> *"Đọc kỹ `flappy/UPGRADE_MASTER_PLAN.md` (đặc biệt PHẦN 0 — 15 bẫy chí mạng và giao thức 6 bước). Thực hiện lần lượt từng Task bắt đầu từ **P0.1**. Hoàn thành xong Task nào thì chạy test kiểm chứng, tick `[x]` trong Mục 0.4 và báo cáo ngắn rồi mới qua Task tiếp theo. TUYỆT ĐỐI không `git push` khi chưa hỏi tôi."*

---

*Hết tài liệu. Mọi line number, hàm, bug và assertion được kiểm chứng trực tiếp trên codebase ngày 2026-12-21.*
