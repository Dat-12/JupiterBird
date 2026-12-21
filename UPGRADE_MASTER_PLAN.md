# SỔ TAY NÂNG CẤP TOÀN DIỆN — JUPITER BIRD 2011 (v3.0 CINEMATIC OVERHAUL)

> **Dành cho AI thực thi (kể cả AI yếu):** Đọc kỹ toàn bộ **PHẦN 0** trước khi đụng vào bất kỳ file nào. Làm **đúng thứ tự từng task một** (`P0.1 → P8.5`). Không nhảy cóc. Không tự sáng tạo cắt bớt chi tiết. Sau **mỗi task** phải chạy test và tick checklist `[x]` trong **PHẦN 0.5**.
>
> **Ngày lập kế hoạch:** `2026-12-21`
> **Nền tảng khởi điểm (đã kiểm chứng):** Commit `2a10762` (`release(v2.0)`) — repo git nằm trong `flappy/.git` (KHÔNG phải thư mục cha).
> **Kiến trúc hiện tại:** Đã tách module sạch trong `flappy/assets/css/style.css` + **16 file JS** trong `flappy/assets/js/` (`01_config.js` → `99_boot.js`), **không dùng bundler/npm**. Khi chạy `./build.sh`, script tự động xóa và copy toàn bộ `assets/` sang `android/android_asset/`.
> **Mục tiêu phát hành:** `v3.0` (`versionCode: 5`).

---

## MỤC LỤC NHANH

- **PHẦN 0:** Sổ tay vận hành, 10 luật tuyệt đối, 12 bẫy chết người & Checklist tiến độ
- **PHẦN 1:** Báo cáo kiểm toán thực tế từ 3 ảnh lỗi & code v2.0 (18 mã lỗi `V3-01 → V3-18`)
- **PHẦN 2:** Kiến trúc thiết kế v3.0 (Mermaid, Art Direction, 6 bậc Rarity + 32 skin, Boss 30 math, Silhouette Glow)
- **PHẦN 3:** Hướng dẫn thực thi từng task chi tiết (`PHASE 0 → PHASE 8`, **43 task nguyên tử**)
- **PHẦN 4:** Phụ lục Copy-Paste (Data 32 skin, code hazzards/silhouette/boss, i18n, test lines, QA matrix, Prompt giao việc)

---

## PHẦN 0 — SỔ TAY VẬN HÀNH CHO AI THỰC THI

### 0.1. Môi trường & Quyền hạn

| Hạng mục | Giá trị |
|---|---|
| Thư mục gốc dự án | `/storage/emulated/0/Agents/Opencode/JupiterBird/flappy` |
| Git repo | `flappy/.git` (luôn `cd flappy` trước khi chạy `git` / `node` / `./build.sh`) |
| Shell | Termux `bash` trên Android (KHÔNG `sudo`, dùng `$TMPDIR`, KHÔNG dùng `/tmp`) |
| Code nguồn sửa chính | `flappy/assets/js/*.js`, `flappy/assets/css/style.css`, `flappy/assets/index.html` |
| Asset Android | `flappy/android/android_asset/` — **tự đồng bộ khi chạy `./build.sh`**, nhưng khi test nhanh có thể không cần copy tay |
| Test tự động | `node tests/smoke.js` · `node tests/i18n.js` · `node tests/audit_suite.js` |
| Build APK | `./build.sh` (tự đọc `version.json`, tự sync `assets/`, tự đóng gói `keys_alert.mp3`) |
| File **CẤM ĐỤNG** | `keys/flappy.keystore`, `sdk/android.jar`, `assets/keys_alert.mp3`, `../opencode_forward.js` |
| Quyền Git | Được phép `git commit` sau mỗi Phase. **CẤM `git push` / tạo GitHub Release** khi user chưa đồng ý rõ ràng! |
| Cài package | **CẤM** cài thêm package Termux/npm mới. Mọi thứ chạy bằng pure Canvas2D + Node chuẩn. |

### 0.2. 10 Luật Tuyệt Đối (Vi phạm = Fail)

1. **Một task một lần.** Đọc code thật xung quanh dòng mục tiêu trước khi sửa.
2. **Không bao giờ truyền `fitFontSize(...)` làm tham số 1 của `drawText(...)`!** `fitFontSize` trả về **số** (ví dụ `9`), KHÔNG phải chuỗi! (Chính lỗi này tạo ra 3 chữ `"9"` trong ảnh chụp Cốt Truyện!)
3. **Mọi chuỗi tiếng Việt mới xuất hiện trên màn hình phải có key tương ứng trong `STRINGS.en` (`assets/js/02_i18n.js`).** Regex trong `tests/i18n.js` sẽ fail ngay nếu thiếu.
4. **Không dùng `ctx.filter = 'blur(...)'` hay `shadowBlur` trong vòng lặp game/hazard!** Android WebView cũ và chế độ `desynchronized: true` cực kỳ chậm hoặc **bỏ qua hoàn toàn** `ctx.filter`. Mọi hiệu ứng glow/bloom/fog/blur phải làm bằng **gradient nhiều stop**, **alpha pass xếp lớp**, hoặc **offscreen canvas cache**.
5. **Mọi `ctx.save()` phải có đúng 1 `ctx.restore()` tương ứng** (kể cả nhánh `return`/`continue` sớm).
6. **Không phá hỏng tên biến/hàm global đang được module khác hoặc `tests/*.js` gọi.** Giữ nguyên thứ tự nạp `<script>` trong `assets/index.html`.
7. **Không lộ chi tiết skin chưa sở hữu trong modal `XÁC NHẬN MUA`.** Luôn đi qua hàm `drawMysteryPreview(key, pvx, pvy, radius)` khi `!owned[key]`.
8. **Không hardcode HP Boss 30 ở nhiều chỗ!** Duy nhất 1 hàm `storyStaminaFor(cfg, diffKey)` được dùng chung cho CẢ `startGame()` lẫn thẻ chọn màn `drawStoryCard()`.
9. **Tôn trọng cấu hình Graphics (`gfx.particles`, `gfx.glow`, `gfx.bgDetail`, `gfx.visualTheme`)** ở mọi hiệu ứng mới để máy yếu vẫn mượt và Auto-FPS Guard vẫn hoạt động.
10. **Giữ nguyên 100% skin đã mua của người chơi cũ** trong `localStorage` (`flappy.owned.v1`). Chỉ tăng giá mua mới và đổi vị trí sắp xếp/tier; KHÔNG xóa key skin cũ (`default`, `retro`, `pink`, `blackbird`, `vest`, `neon`, `nonla`, `redeyes`, `banhmi`, `ufo`, `ring`, `whale`, `galileo`, `robot`, `jupiter`, `phoenix`).

### 0.3. Quy trình 6 bước bắt buộc cho MỖI task

```text
Bước 1 — ĐỌC:    Mở đúng file & khoảng dòng ghi trong task. Tìm grep nếu dòng lệch.
Bước 2 — SOẠN:   Xác nhận không ảnh hưởng biến global / save-restore / i18n / hitbox.
Bước 3 — SỬA:    Sửa tối thiểu, sạch sẽ, không reformat cả file.
Bước 4 — TEST:   Chạy `node tests/smoke.js && node tests/i18n.js && node tests/audit_suite.js`
                 (ở Phase 3–4 chỉ chạy mỗi cuối cụm nếu task thuần render, nhưng luôn chạy cuối Phase!).
Bước 5 — ĐỐI CHIẾU: Kiểm tra điều kiện "Tiêu chí xong" của task. Nếu fail → sửa đến khi PASS.
Bước 6 — TICK:   Đổi `[ ]` thành `[x]` ở bảng 0.4 bên dưới. Hết Phase → `git commit`.
```

### 0.4. 12 Bẫy Chết Người Của Dự Án Này

| # | Bẫy | Hậu quả nếu dính | Cách tránh |
|---|---|---|---|
| 1 | `fitFontSize(str, maxW, size, minSize)` trả về **NUMBER** (`9`), không phải string | Hiển thị số `"9"` thay vì tên chương (đã xảy ra ở `13_ui_draw.js:1196`!) | Viết đúng: `drawText(tr(hd.label), x, y, fitFontSize(hd.label, maxW, 9, 8), ...)` |
| 2 | `drawSettingsButton()` / `drawSkinButton()` vẽ sau `drawStoryCard()` khi `state === 'ready'` | Nút `SKIN` và bánh răng hiện mờ xuyên qua nền tối modal (đã xảy ra!) | Thêm điều kiện `&& !panel` ở `11_render_world.js:2890` |
| 3 | `levelSelectLayout()` đặt `view.y = py + 74` sát `SAO` ở `py + 63` | Dòng `.../90 SAO` bị clip/dính đè lên header chương 1 | Tăng `view.y = py + 82`, `view.h = ph - 100`, dịch `SAO` lên `py + 63` có nền pill |
| 4 | `drawRingFront(h)` vẽ **sau** `drawBird()` để tạo chiều sâu 3D cổng thép | Nếu vẽ toàn bộ cổng trong `drawHazard(h)` thì chim sẽ bay *sau* cả cổng hoặc *trước* cả cổng | Giữ nguyên 2 pass: nửa sau trong `drawHazard()`, nửa trước trong `drawRingFront()` |
| 5 | Hitbox `vortex`, `meteor`, `storm`, `jaw`, `ring`, `shards`, `plasma`, `diagbolt`, `satellite` nằm trong `09_world.js` | Vẽ hình to hơn hitbox quá nhiều → người chơi thấy "vô lý", vẽ nhỏ hơn → chết oan | Mọi visual mới bám sát bán kính va chạm `h.r` / `PLASMA_R` / `h.rx` (cho phép glow mờ vượt ngoài `h.r` nhưng lõi đặc phải khớp `h.r`!) |
| 6 | `tests/audit_suite.js:220` hardcode `d.SKIN_ORDER.length === 16` | Fail ngay khi thêm 16 skin mới! | Cập nhật thành `32` ở **Task `P8.1`** (cùng lúc với smoke/i18n) |
| 7 | `tests/smoke.js:1692–1735` hardcode `bossKeyWait` (`18/24/30`) và `staminaMax` (`18/14/10`) | Fail khi cân bằng Boss 30! | Cập nhật đồng bộ ở **Task `P8.1`** (xem bảng dòng chính xác ở Phần 4.5) |
| 8 | `04_story_data.js` định nghĩa `SKIN_ORDER` nhưng `02_i18n.js` định nghĩa `SKIN_PRICES` | Quên thêm 1 skin vào `SKIN_PRICES` hoặc `STRINGS.en` sẽ gây lỗi `price=0` hoặc fail `i18n.js` | Cross-check bằng script `node` tự động ở Task `P7.6` đảm bảo 32/32 khớp ở cả 5 bảng |
| 9 | `bossEmberSpec()` + `fireBossEmberBurst()` dùng `gRand` cho **tốc độ** lẫn **góc** | Đạn wave sau bay nhanh hơn đạn wave trước → đuổi kịp và **bít kín kẽ hở**! | Dùng **tốc độ cố định theo từng wave** + **góc chia khe tất định** + luôn có ít nhất 1 khe mở `>= 56px` tại vị trí chim |
| 10 | `makeLayer(w, h, fn, ox, oy)` trong `07_layers.js` vẽ với `DPR` | Dùng `ctx.createRadialGradient` quá to hoặc tạo mới `canvas` mỗi frame sẽ giật tụt FPS + OOM trên Android | Chỉ tạo offscreen canvas **1 lần** trong `buildSkinPreviews()` / `buildHazardTextures()`, tái sử dụng qua mọi frame |
| 11 | `tests/smoke.js` giả lập Canvas2D mock đơn giản (thiếu một số method ít gặp như `createConicGradient`, `ellipse` nâng cao, `roundRect`, `setLineDash` biến thể, `globalCompositeOperation` đặc biệt) | Crash `TypeError: ctx.xxx is not a function` khi chạy Node test! | Không dùng `ctx.roundRect`, `ctx.createConicGradient`, `ctx.filter`. Mọi `ctx.globalCompositeOperation` phải reset về `'source-over'` (và chỉ dùng `'lighter'` / `'screen'` nếu đã guard). Dùng helper `rr()` có sẵn! |
| 12 | `drawText()` mặc định dùng `LANG` + `tr()` | Gọi `drawText('...', ...)` cho chuỗi ghép động có số (VD `'30/90 SAO'`) sẽ không match key i18n | Tách phần tĩnh qua `tr()`: `earned + '/' + total + ' ' + tr('SAO')` |

### 0.5. Bảng Tiến Độ Tổng Thể (Tick `[x]` khi hoàn tất)

#### PHASE 0 — Khởi động & Sao lưu
- [x] `P0.1` Xác nhận baseline git sạch & backup `assets/` + `tests/` vào `$TMPDIR/jb_v3_backup`
- [x] `P0.2` Chạy xác nhận 3 test gốc (`smoke.js`, `i18n.js`, `audit_suite.js`) đều PASS
- [x] `P0.3` Kiểm tra nhanh hỗ trợ mock Canvas2D trong `tests/smoke.js` & `tests/audit_suite.js`

#### PHASE 1 — Sửa sạch lỗi giao diện từ 2 ảnh chụp
- [x] `P1.1` Sửa bug chữ `"9"` ở tiêu đề chương Cốt Truyện (`13_ui_draw.js:1196`) + thêm nền vạch màu sang trọng
- [x] `P1.2` Sửa lỗi dòng `.../90 SAO` bị clip/chồng lên header trong `drawLevelSelect` + `levelSelectLayout` + thêm fade top/bottom
- [x] `P1.3` Ẩn nút `SKIN` và bánh răng Cài Đặt khi đang mở bất kỳ modal nào (`11_render_world.js:2890`)
- [x] `P1.4` Tạo hàm dùng chung `storyStaminaFor(cfg, diffKey)` để thẻ màn Boss 30 hiện **ĐÚNG** số HP thực tế
- [x] `P1.5` Audit toàn bộ chỗ gọi `fitFontSize(` trên mọi file JS để đảm bảo 0 lỗi truyền nhầm tham số tương tự

#### PHASE 2 — Modal `XÁC NHẬN MUA` bí ẩn (Silhouette Glow + Fog)
- [x] `P2.1` Xây dựng cache `skinSilhouetteLayers[key]` bằng offscreen canvas (giữ nguyên dáng chim, tô tối sâu + rim highlight mờ)
- [x] `P2.2` Viết hàm `drawMysteryPreview(key, cx, cy, r, tierKey)` (bóng mờ bí ẩn + vòng aura nhấp nháy theo bậc màu + sương mù xoáy nhẹ + dấu `?` bán trong suốt)
- [x] `P2.3` Cập nhật `drawSkinConfirm(L)` gọi `drawMysteryPreview` + badge bậc màu rarity + khung viền màu tier
- [x] `P2.4` Nâng cấp ô skin chưa mở trong `drawSkinPanel()` cũng hiện dáng bóng mờ bí ẩn nhẹ (đồng bộ phong cách với modal xác nhận)

#### PHASE 3 — Đại tu đồ hoạ "Ồ WOW": Toàn bộ 9 Hazard thoát mác "nhựa"
- [x] `P3.1` Thêm bộ helper đồ hoạ điện ảnh dùng chung `fxNoise`, `drawVolumetricGlow`, `drawElectricArc`, `drawDebrisRing`, `hazardTexCache` trong `assets/js/08_fx.js`
- [x] `P3.2` Lột xác `vortex` → **Hố Xoáy Hấp Dẫn Sao Mộc (Accretion Black-Storm)** (đĩa bồi tụ xoắn nhiều tầng, tia vật chất bị hút vào, viền Doppler sáng/tối, tia cảnh báo không gian)
- [x] `P3.3` Lột xác `storm` → **Siêu Bão Sấm Sét Sao Mộc (Volumetric Supercell Storm)** (xóa vĩnh viễn "hình elip màu tím"!! Thay bằng nhiều tầng mây xoáy tích điện dày đặc, lõi xoáy mắt bão, vệt mưa ion rơi chéo, tia sét nhánh nội bộ chớp ngẫu nhiên, bụi điện tử bay quanh)
- [x] `P3.4` Lột xác `meteor` → **Thiên Thạch Rực Cháy Khí Quyển (Re-entry Bolide)** (thân đá bazan nhiều mặt sáng/tối 3D, vết nứt dung nham phát sáng bên trong, sóng xung kích hình nón Mach ở đầu, đuôi plasma nóng trắng→cam→đỏ khói xám + mảnh vỡ li ti rơi phía sau)
- [x] `P3.5` Lột xác `plasma` → **Cầu Sét Từ Trường (Magnetar Plasma Sphere)** (lõi trắng xanh quá nhiệt, 2 vòng từ trường nghiêng 3D xoay ngược chiều, hồ quang điện sống động, hiệu ứng gợn năng lượng ngoài rìa)
- [x] `P3.6` Lột xác `diagbolt` → **Tia Sét Thượng Tầng (Atmospheric Mega-Lightning)** (báo hiệu đường plasma mỏng + hạt tích điện tụ lại, khi giật: tia chính + 3–4 nhánh phụ phân nhánh kiểu fractal, hào quang ion hóa xanh tím & tia lửa ở đỉnh/chân)
- [x] `P3.7` Lột xác `satellite` → **Xác Vệ Tinh Quỹ Đạo Hư Hỏng (Derelict Orbital Wreck)** (khung kim loại xước ánh specular, tấm pin mặt trời chia ô phản chiếu ánh sao, đĩa ăng-ten parabol, đèn báo đỏ nhấp nháy, tia khói/tia lửa chập điện rò rỉ)
- [x] `P3.8` Lột xác `ring` → **Cổng Gia Tốc Không Gian 3D (Orbital Warp Gate)** (2 nửa trước/sau tách lớp sâu, thân hợp kim vát cạnh ánh kim, vòng năng lượng chạy quanh mép trong, 4 chốt neo phát sáng, chớp cực quang khi luồn tâm thành công!)
- [x] `P3.9` Lột xác `jaw` → **Hàm Nghiền Cơ Khí Hạng Nặng (Hydraulic Crusher Jaws)** (thép công nghiệp tối màu xước kim loại, gân gia cường, pittông thuỷ lực, đèn cảnh báo hazard vàng-đen nhấp nháy, răng cưa titan phản quang, tia lửa & hơi nước xì ra khi sập) + `shards` → **Vành Đai Mảnh Vỡ Tinh Thể Đá (Faceted Asteroid Cluster)** (bề mặt có sáng/tối 3D, vệt tinh thể băng/kim loại lóe sáng + bụi quỹ đạo)

#### PHASE 4 — Đại tu điện ảnh Bối cảnh, Bầu trời, Cột bão, Boss 30 & Hậu kỳ ánh sáng
- [ ] `P4.1` Nâng cấp `drawSkyLive()` & `drawStoryBackgroundArt()` — dải cực quang khí quyển, tầng mây parallax chiều sâu, ánh sáng đường chân trời (atmospheric scattering), bụi sao chuyển động 3 lớp
- [ ] `P4.2` Nâng cấp `drawGreatRedSpot()` & `drawMoon()` — bề mặt xoáy khí thực sự và ánh sáng lưỡi liềm (terminator shadow + rim glow)
- [ ] `P4.3` Nâng cấp `drawPipeBody()` & `drawPipeCap()` & `drawGroundArt()` — vật liệu kim loại/công nghiệp vũ trụ xước cạnh, ánh phản quang specular từ nguồn sáng trên-trái, đinh tán, viền neon/năng lượng cảnh báo mờ
- [ ] `P4.4` Nâng cấp hiệu ứng `ember`, `rain`, `beam`, `plasmabeam`, `wave` của **Boss 30** — cầu lửa có nhân plasma + đuôi khói nhiệt độ cao, tia mắt có lens flare + tia phụ, sóng xung kích có mép biến dạng ánh sáng & chỉ dẫn kẽ hở rõ ràng!
- [ ] `P4.5` Nâng cấp `drawKeyMonster()` & `drawRedThing()` — chất liệu kim loại chạm khắc nổi khối, mắt có đồng tử phát sáng theo trạng thái cảnh báo/phase 2
- [ ] `P4.6` Thêm lớp hậu kỳ nhẹ `drawCinematicPass()` (vignette khí quyển tinh tế, tia chớp phản chiếu khi Boss/sét nổ, tôn trọng `gfx.glow` & tự tắt khi Low)

#### PHASE 5 — Cân bằng Boss 30 & Thuật toán Lửa liên thanh có kẽ hở
- [ ] `P5.1` Áp dụng thông số Boss 30 mới đã chốt: **Easy (5 HP / 20 HP chim / 16s chìa / 9s retry)** · **Normal (8 HP / 16 HP chim / 20s chìa / 12s retry)** · **Hard (10 HP / 15 HP chim / 22s chìa / 13s retry)**
- [ ] `P5.2` Thiết kế lại `bossEmberSpec()` + `fireBossEmberBurst()` → **Liên thanh theo nhịp có kẽ hở tất định** (tốc độ đồng nhất mỗi wave, góc chia làn đều, tuyệt đối không để wave sau đâm đè wave trước)
- [ ] `P5.3` Thêm **telegraph thị giác rõ ràng** ngay trước mỗi loạt phun lửa (vòng nạp nhiệt quanh miệng Boss + tia dẫn hướng kẽ hở mờ ngắn 0.4s)
- [ ] `P5.4` Cân chỉnh lại độ trễ Phase 2 (`isBossPhase2`) để kịch tính hơn nhưng KHÔNG bít kín kẽ hở (tăng nhịp luân phiên chứ không tăng bừa số đạn chồng lấp)
- [ ] `P5.5` Cân chỉnh nhỏ `bossKeyholes` + `dropBossKey` để tổng thời gian thực chiến Boss 30 rơi đúng vào khoảng **~3–4 phút**

#### PHASE 6 — Hệ thống 6 Bậc Màu Rarity & Nâng cấp Shop Skin v3.0
- [ ] `P6.1` Khai báo `SKIN_TIERS` (6 bậc: `common` xám → `uncommon` xanh lá → `rare` xanh dương → `epic` vàng → `legendary` đỏ → `mythic` tím) và `SKIN_TIER` mapping
- [ ] `P6.2` Thêm thanh **tab lọc bậc màu** (`TẤT CẢ`, `XÁM`, `LÁ`, `LAM`, `VÀNG`, `ĐỎ`, `TÍM` bằng chấm màu/icon gọn không tràn màn hình `W=320`) trong `skinPanelLayout()` + `14_input.js`
- [ ] `P6.3` Nâng cấp card skin trong `drawSkinPanel()`: viền/aura phát sáng theo bậc màu, badge tên bậc, icon khóa/dáng bí ẩn mờ + scroll mượt không giật
- [ ] `P6.4` Cập nhật `drawSkinConfirm()` & popup `?` `SKIN_INFO` hiển thị đầy đủ bậc màu, mô tả nội tại và preview bóng mờ bí ẩn

#### PHASE 7 — Thêm 16 Skin Mới (Tổng 32 Skin) & Tái Cân Bằng Giá Chống Lạm Phát
- [ ] `P7.1` Cập nhật bảng màu `skins` trong `01_config.js` (thêm 16 palette mới, giữ nguyên 16 palette cũ)
- [ ] `P7.2` Cập nhật `SKIN_ORDER` (32), `SKIN_NAMES` (32), `SKIN_INFO` (32), `SKIN_TIER` (32), `SKIN_PRICES` (32 — thang giá vừa phải `0–3,200 xu`)
- [ ] `P7.3` Vẽ phụ kiện Canvas2D đặc trưng cho **16 skin mới** trong `drawBirdBody()` (`11_render_world.js`) + tối ưu hóa cache `buildSkinPreviews()`
- [ ] `P7.4` Thêm hiệu ứng vỗ cánh / aura / ribbon trail cho các skin mới trong `08_fx.js` (`SKIN_FX`, `TRAIL_SKINS`, `TRAIL_COLORS`)
- [ ] `P7.5` Lập trình nội tại thực chiến cho toàn bộ skin có nội tại (mới + nâng cấp nhẹ `neon`, `redeyes`, `ufo`, `ring`, `whale`, `jupiter`, `phoenix`) trong `05_state.js`, `09_world.js`, `10_boss.js`, `15_update_main.js`
- [ ] `P7.6` Thêm toàn bộ bản dịch `STRINGS.en` trong `02_i18n.js` + chạy script kiểm tra đối chiếu **32/32 skin đồng bộ** giữa 6 bảng

#### PHASE 8 — Kiểm thử, Tối ưu FPS, Bump v3.0 & Build APK
- [ ] `P8.1` Cập nhật chính xác các assertion cũ trong `tests/smoke.js`, `tests/audit_suite.js`, `tests/i18n.js` (và viết thêm assert cho: `hd.label` không phải số, nút `SKIN` ẩn khi mở modal, `drawMysteryPreview`, 32 skins, 6 tiers, Boss 30 ember gap & HP sync!)
- [ ] `P8.2` Chạy full test suite (`smoke.js`, `i18n.js`, `audit_suite.js`) — yêu cầu **0 lỗi, 100% PASS**
- [ ] `P8.3` Audit hiệu năng & cân đối `save()`/`restore()` + `globalCompositeOperation` toàn dự án
- [ ] `P8.4` Bump version lên `3.0` (`versionCode: 5`) trong `version.json`, `15_update_main.js`, kiểm tra `build.sh`
- [ ] `P8.5` Chạy `./build.sh`, kiểm chứng APK có đủ asset mới (`css/`, `16 js/`, `keys_alert.mp3`), `git commit` sạch sẽ (KHÔNG `git push`!)

---

## PHẦN 1 — BÁO CÁO KIỂM TOÁN THỰC TẾ (TỪ 3 ẢNH CHỤP & CODE v2.0)

### 1.1. Danh sách 18 mã lỗi đã xác nhận (`V3-01 → V3-18`)

| Mã | Mức độ | Nguồn / File:Dòng | Mô tả lỗi thực tế | Hướng xử lý |
|---|---|---|---|---|
| `V3-01` | **P0** | Ảnh 1 · `assets/js/13_ui_draw.js:1196` | **3 mũi tên cam trong ảnh 1:** Mọi tiêu đề chương (`CHƯƠNG I`, `CHƯƠNG II`, `CHƯƠNG III`, `CHƯƠNG IV`) bị hiển thị thành số **`9`** vì code gọi `drawText(fitFontSize(hd.label, ...), ...)` (truyền kết quả số của `fitFontSize` làm text!). | `P1.1` |
| `V3-02` | **P0** | Ảnh 1 · `assets/js/13_ui_draw.js:1100,1186` | Dòng `.../90 SAO` vẽ ở `L.py + 63` bị sát/cắt lẹm với vùng clip `view.y = L.py + 74` và tiêu đề chương đầu tiên. | `P1.2` |
| `V3-03` | **P0** | Ảnh 2 · `assets/js/11_render_world.js:2890` | **Vòng tròn cam góc phải dưới ảnh 2:** Nút `SKIN` (và bánh răng Cài Đặt) vẫn được vẽ khi `panel` đang mở (`story`, `levels`, `skins`,...), nhìn xuyên mờ qua lớp phủ tối! | `P1.3` |
| `V3-04` | **P0** | Ảnh 2 · `assets/js/13_ui_draw.js:1441` vs `09_world.js:114` | Thẻ màn 30 hiện `x1.4 • 8 HP` (từ `DIFFICULTIES.hard.hits`) trong khi thực tế `startGame()` cấp `10 HP` (Normal hiện `12` nhưng thực tế `14`). | `P1.4` |
| `V3-05` | **P0** | Ảnh 3 · `assets/js/13_ui_draw.js:569` | Modal **`XÁC NHẬN MUA`** vẽ thẳng `skinPreviewLayers[key]` đầy đủ chi tiết — phá vỡ hoàn toàn hiệu ứng ẩn bí ẩn của shop skin! | `P2.1–P2.3` |
| `V3-06` | **P0** | `assets/js/11_render_world.js:1052–1068` | **`storm`** chỉ là **1 hình elip màu tím** với 3 nét cong mảnh — nhìn giả, nhựa, không có chút cảm giác hiểm hoạ nào! | `P3.3` |
| `V3-07` | **P0** | `assets/js/11_render_world.js:916–959` | **`vortex`** chỉ là 4 vòng cung phẳng đỏ/cam + 4 dấu mũi tên que đơn điệu. | `P3.2` |
| `V3-08` | **P1** | `assets/js/11_render_world.js:960–987` | **`meteor`** chỉ là đa giác 7 cạnh nâu phẳng + 1 tam giác cam + 1 chấm tròn cam. | `P3.4` |
| `V3-09` | **P1** | `assets/js/11_render_world.js:1016–1051` | **`plasma`** chỉ là vòng nét đứt + 4 đường gấp khúc như vẽ tay. | `P3.5` |
| `V3-10` | **P1** | `assets/js/11_render_world.js:988–1015` | **`diagbolt`** chỉ là 1 đường gấp khúc 9 đoạn đều đặn. | `P3.6` |
| `V3-11` | **P1** | `assets/js/11_render_world.js:1069–1099` | **`satellite`** chỉ là 3 hình chữ nhật xám phẳng không chiều sâu, không chi tiết hư hỏng. | `P3.7` |
| `V3-12` | **P1** | `assets/js/11_render_world.js:1100–1128, 1235–1260` | **`ring`** (cổng 3D) chỉ là 3 nét elip đồng tâm trơn tuột, thiếu vật liệu hợp kim và hào quang cổng không gian. | `P3.8` |
| `V3-13` | **P1** | `assets/js/11_render_world.js:1129–1234` | **`jaw`** & **`shards`** nhìn phẳng như đồ chơi nhựa, thiếu gân thép, ánh sáng kim loại, tia lửa và bóng 3D. | `P3.9` |
| `V3-14` | **P0** | `assets/js/10_boss.js:4–55`, `09_world.js:112–117` | **Boss 30 quá dài & khắc nghiệt:** Hard cần `10 chìa × 30s = 5 phút` (chưa tính miss retry `18s` → dễ lên **7–10 phút!**) trong khi stamina chim quá ít. | `P5.1, P5.5` |
| `V3-15` | **P0** | `assets/js/10_boss.js:291–303, 419–439` | **Skill phun lửa (`ember`) của Boss 30 quá khó né:** tốc độ random (`265..330`) + góc random (`spread: 0.46`) + bắn dày `0.17s` khiến đạn sau đuổi kịp đạn trước và **lấp kín khe hở**. | `P5.2–P5.4` |
| `V3-16` | **P1** | `assets/js/04_story_data.js:4`, `02_i18n.js:543`, `13_ui_draw.js:616` | **Kinh tế skin lạm phát nặng:** Người chơi trong ảnh 3 đã có **1,867 xu** trong khi skin đắt nhất (`phoenix`) chỉ **214 xu** (chưa bằng 1/8 ví!), không có phân tầng bậc màu rarity. | `P6.1–P6.4` |
| `V3-17` | **P1** | `assets/js/01_config.js`, `04_story_data.js` | Mới có 16 skin, thiếu chiều sâu sưu tập dài hạn và phần thưởng tiến trình cho người chơi cày xu. | `P7.1–P7.6` |
| `V3-18` | **P2** | `assets/js/11_render_world.js` (sky/pipes/ground) + `10_boss.js` (bossFX) | Bầu trời, cột bão, Vết Đỏ Lớn, mặt đất và hiệu ứng Boss tuy đã có theme `cosmos` nhưng vẫn còn đơn giản, chưa đạt độ sâu điện ảnh "ồ wow". | `P4.1–P4.6` |

### 1.2. Giải phẫu toán học Boss 30 (Vì sao cũ mất 7–10 phút?)

| Thông số | Cũ (`v2.0`) | Mới (`v3.0` — User đã chốt) | Ghi chú cân bằng |
|---|---|---|---|
| Boss HP (Easy / Normal / Hard) | `5 / 8 / 10` | **`5 / 8 / 10`** | Giữ nguyên cảm giác trận đấu trùm lớn |
| Chim HP / Stamina (Easy / Normal / Hard) | `18 / 14 / 10` (thẻ ghi sai `18/12/8`!) | **`20 / 16 / 15`** | Dễ thở & công bằng hơn rõ rệt khi đấu dài |
| Thời gian rơi chìa (Easy / Normal / Hard) | `18s / 24s / 30s` | **`16s / 20s / 22s`** | Thời gian lý tưởng: `80s / 160s / 220s` (~1.3 → 3.7 phút!) |
| Retry khi hụt chìa (Easy / Normal / Hard) | `10s / 14s / 18s` | **`9s / 12s / 13s`** | Giảm phạt chờ chán nản khi trượt lỗ khoá |
| `ember` tốc độ | Ngẫu nhiên `speedMin..speedMax` | **Cố định theo từng wave** (`215 / 245 / 270 px/s`) | Wave sau KHÔNG bao giờ đuổi kịp đạn wave trước! |
| `ember` kẽ hở | `n=2..4`, góc ngẫu nhiên → kín đặc | **Quạt liên thanh nhịp rõ: kẽ hở tối thiểu `0.38–0.52 rad` (~65–95px tại vị trí chim!)** | Luôn luồn lách mượt theo nhịp trên/dưới! |

---

## PHẦN 2 — KIẾN TRÚC THIẾT KẾ v3.0

### 2.1. Sơ đồ phụ thuộc các Phase

```mermaid
flowchart LR
  P0["P0: Backup & Baseline"] --> P1["P1: Fix UI 2 Ảnh"]
  P1 --> P2["P2: Mystery Confirm"]
  P2 --> P3["P3: 9 Hazards Cinema"]
  P3 --> P4["P4: World & Boss VFX"]
  P4 --> P5["P5: Boss 30 Balance"]
  P5 --> P6["P6: 6-Tier Shop UI"]
  P6 --> P7["P7: +16 Skins (32 Total)"]
  P7 --> P8["P8: Tests, v3.0 & APK"]
```

### 2.2. Hệ thống 6 Bậc Màu Rarity (Thứ tự tăng dần)

| Tier Key | Nhãn VI | Nhãn EN | Màu chính (`color`) | Màu viền (`edge`) | Màu aura (`glow`) | Khoảng giá | Số skin |
|---|---|---|---|---|---|---|---|
| `common` | **Thường** | Common | `#a3aec2` | `#4f5869` | `rgba(163,174,194,0.35)` | `0–150` | 6 (5 cũ + 1 mới) |
| `uncommon` | **Ít gặp** | Uncommon | `#3dd68c` | `#166e43` | `rgba(61,214,140,0.40)` | `200–350` | 6 (3 cũ + 3 mới) |
| `rare` | **Hiếm** | Rare | `#4da6ff` | `#164f96` | `rgba(77,166,255,0.45)` | `450–700` | 6 (3 cũ + 3 mới) |
| `epic` | **Sử thi** | Epic | `#ffd04d` | `#996a06` | `rgba(255,208,77,0.50)` | `850–1,200` | 5 (2 cũ + 3 mới) |
| `legendary` | **Huyền thoại** | Legendary | `#ff5252` | `#8a1414` | `rgba(255,82,82,0.55)` | `1,400–2,000` | 5 (2 cũ + 3 mới) |
| `mythic` | **Thần thoại** | Mythic | `#c06cff` | `#5b1996` | `rgba(192,108,255,0.62)` | `2,400–3,200` | 4 (1 cũ + 3 mới) |

> **Tổng cộng:** `6 + 6 + 6 + 5 + 5 + 4 = 32 skin` (16 skin cũ giữ nguyên key + 16 skin mới). Giá vừa phải đúng theo lựa chọn của user để người chơi có `1,867 xu` vẫn mua được cả dàn Thường→Sử thi và có mục tiêu rõ ràng hướng tới Huyền thoại & Thần thoại!

### 2.3. Nguyên tắc Đồ Hoạ Điện Ảnh (Layered Canvas2D FX — Không Lib Ngoài, 60 FPS)

Mọi vật thể nguy hiểm và môi trường ở **Phase 3 & 4** tuân theo **5 lớp thị giác bắt buộc**:
1. **Lớp 1 — Khí quyển / Hào quang nền (Atmospheric Halo):** RadialGradient mềm 3–4 stop, đổi màu nóng/lạnh tương phản mạnh với nền vũ trụ tối.
2. **Lớp 2 — Hình khối chính có chiếu sáng định hướng (3D Lit Form):** Nguồn sáng thống nhất từ **trên-trái** (`-45°`) → mặt sáng dùng highlight ấm/trắng, mặt khuất dùng bóng lạnh xanh tím sẫm + viền ngược (**rim light** 1.5–2px).
3. **Lớp 3 — Kết cấu vi mô & Chiều sâu (Surface Detail & Parallax):** Đinh tán, vết xước, dải mây cuộn theo hàm `sin/cos`, vân tinh thể, tấm pin năng lượng, khe dung nham rực sáng bên trong.
4. **Lớp 4 — Chuyển động động học (Kinetic FX):** Đuôi plasma theo vận tốc, hồ quang điện sống động chạy hàm `time`, tia lửa, mảnh vụn quay lệch pha, luồng khí hút vào tâm.
5. **Lớp 5 — Đọc tình huống rõ ràng (Telegraph & Hitbox Clarity):** Lõi nguy hiểm tương phản cao và khớp bán kính va chạm thật (`h.r`). Hiệu ứng cảnh báo tăng nhịp khi sắp nổ / sắp sập / sắp bắn.

---

## PHẦN 3 — HƯỚNG DẪN THỰC THI TỪNG TASK CHI TIẾT

### PHASE 0 — KHỞI ĐỘNG & SAO LƯU

#### Task `P0.1` — Sao lưu an toàn & kiểm tra git
- **Mục tiêu:** Lưu bản gốc v2.0 để có thể khôi phục nếu AI lỡ sửa hỏng.
- **Lệnh thực thi:**
  ```bash
  cd /storage/emulated/0/Agents/Opencode/JupiterBird/flappy
  git status --short
  mkdir -p "$TMPDIR/jb_v3_backup"
  cp -a assets tests version.json build.sh "$TMPDIR/jb_v3_backup/"
  ls -la "$TMPDIR/jb_v3_backup"
  ```
- **Tiêu chí xong:** `git status --short` sạch (hoặc chỉ có `UPGRADE_MASTER_PLAN.md`), backup tồn tại trong `$TMPDIR/jb_v3_backup`.

#### Task `P0.2` — Xác nhận baseline 3 test đều PASS
- **Lệnh thực thi:**
  ```bash
  cd /storage/emulated/0/Agents/Opencode/JupiterBird/flappy
  node tests/smoke.js && node tests/i18n.js && node tests/audit_suite.js
  ```
- **Tiêu chí xong:** Cả 3 test thoát với code `0` (`PASS`). Ghi nhận số assert hiện tại (tham chiếu trước khi sửa).

#### Task `P0.3` — Kiểm tra API mock Canvas2D trong `tests/*.js`
- **File đọc:** `tests/smoke.js` (dòng 1–65), `tests/audit_suite.js` (dòng 1–90).
- **Mục tiêu:** Liệt kê xem mock `ctx` đã có `createRadialGradient`, `createLinearGradient`, `setLineDash`, `ellipse`, `quadraticCurveTo`, `bezierCurveTo`, `arcTo`, `globalCompositeOperation`, `clip` hay chưa.
- **Quy tắc:** Nếu Phase 3–4 dùng bất kỳ hàm Canvas2D nào chưa có trong mock (ví dụ `quadraticCurveTo` hoặc `bezierCurveTo` hoặc `ellipse`), hãy thêm noop function `function(){}` vào mock **trong `P0.3`** (KHÔNG xóa/nới assert nào!).
- **Tiêu chí xong:** `globalCompositeOperation`, `bezierCurveTo`, `quadraticCurveTo`, `ellipse`, `setLineDash`, `createRadialGradient`, `createLinearGradient` đều an toàn khi chạy trong Node.

---

### PHASE 1 — SỬA SẠCH LỖI GIAO DIỆN TỪ 2 ẢNH CHỤP

#### Task `P1.1` — Sửa lỗi `"9"` ở tiêu đề chương Cốt Truyện (`V3-01`)
- **File:** `assets/js/13_ui_draw.js` (dòng 1194–1197).
- **Code cũ (lỗi):**
  ```js
    for (var hi = 0; hi < L.headers.length; hi++) {
      var hd = L.headers[hi];
      drawText(fitFontSize(hd.label, L.view.w - 16, 9, 8), L.view.x + 8, hd.y + hd.h / 2, 9, chapterColor(hd.idx), 'rgba(10,6,14,0.8)', 'left');
    }
  ```
- **Sửa thành (đẹp + hết lỗi):**
  ```js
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
  ```
- **Tiêu chí xong:** Chạy test + kiểm chứng string vẽ ra có `"CHƯƠNG I — SỰ CỐ"` (và tiếng Anh `"CHAPTER I — THE INCIDENT"`), **KHÔNG** có string đơn lẻ `"9"` trong header!

#### Task `P1.2` — Sửa lỗi dòng `.../90 SAO` bị clip/đè lên danh sách (`V3-02`)
- **File:** `assets/js/13_ui_draw.js` (dòng 1100 và 1184–1245).
- **Sửa 2 chỗ:**
  1. Trong `levelSelectLayout()` (dòng 1100):
     ```js
     var view = { x: px + 6, y: py + 84, w: pw - 12, h: ph - 102 };
     ```
     (và tăng `items.push({ header: true, label: ch, idx: i, y0: cursor, h: 24 }); cursor += 24;`)
  2. Trong `drawLevelSelect()` (dòng 1184–1188):
     Vẽ dòng sao bên trong một **pill tối gọn gàng** ở `L.py + 66` (cách hẳn `L.view.y = L.py + 84` khoảng `18px`!) và thêm dải mờ fade nhỏ 8px ở mép trên/dưới `L.view` sau `ctx.restore()` để card cuộn biến mất mượt mà thay vì cắt ngang thô:
     ```js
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
     ```
     *(Lưu ý: kiểm tra `drawText('★ ' + ...)` không dính lỗi i18n — `tr('SAO')` giữ nguyên key đã có.)*
- **Tiêu chí xong:** Chữ `.../90 SAO` nằm giữa khoảng trống rõ ràng, không chạm tiêu đề `Chọn màn...`, không chạm header Chương I!

#### Task `P1.3` — Ẩn nút `SKIN` và bánh răng Cài Đặt khi mở bất kỳ modal nào (`V3-03`)
- **File:** `assets/js/11_render_world.js` (dòng 2890–2893).
- **Code cũ:**
  ```js
    if (state === 'ready') {
      drawSettingsButton();
      drawSkinButton();
    }
  ```
- **Sửa thành:**
  ```js
    if (state === 'ready' && !panel) {
      drawSettingsButton();
      drawSkinButton();
    }
  ```
- **Kiểm tra thêm:** Khi mở `panel === 'story'`, `panel === 'levels'`, `panel === 'skins'`, `panel === 'settings'`, `panel === 'daily'`, `panel === 'journal'` thì nút `SKIN` và bánh răng Cài Đặt **biến mất hoàn toàn**, không còn bóng mờ xuyên qua nền!
- **Tiêu chí xong:** `grep -n "drawSkinButton(" assets/js/*.js` chỉ còn 1 dòng nằm trong `if (state === 'ready' && !panel)`.

#### Task `P1.4` — Tạo hàm dùng chung `storyStaminaFor(cfg, diffKey)` (`V3-04`)
- **File:** `assets/js/04_story_data.js` (ngay sau `DIFF_ORDER`), `assets/js/09_world.js` (dòng 112–116), `assets/js/13_ui_draw.js` (dòng 1441).
- **Thêm vào `assets/js/04_story_data.js`:**
  ```js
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
  ```
- **Cập nhật `assets/js/09_world.js:112–116`:**
  ```js
      staminaMax = level.keys === false ? storyStaminaFor(level, level.diff) : 0;
      stamina = staminaMax;
  ```
- **Cập nhật `assets/js/13_ui_draw.js:1441`:**
  ```js
        var hpShown = storyStaminaFor(L.cfg, r.key);
        drawText('x' + d.speed.toFixed(1) + ' • ' + hpShown + ' HP', r.x + r.w / 2, r.y + 50, 8, on ? '#ffe9b0' : '#9a8a5a');
  ```
  *(Kiểm tra độ cao nút `diffRects[dr].h` trong `storyCardLayout()` — nếu đang là `40`, tăng nhẹ lên `58` hoặc đặt text lần lượt `y+13`, `y+27`, `y+41` và `h: 52` để `hpShown` KHÔNG bị lòi xuống dưới viền nút như ở một số độ phân giải cũ! Kiểm tra luôn ảnh 2 để thấy `r.y + 50` có đang nằm ngoài `h: 40` không → ĐÚNG LÀ ĐANG LÒI XUỐNG DƯỚI VIỀN 10PX!! Chỉnh `h: 58` và `diffY` / `L.start.y = diffY + 72`, `bh` cộng thêm `+20`!)*
- **Tiêu chí xong:** Chữ `15 HP` / `16 HP` / `20 HP` nằm gọn **bên trong** khung nút độ khó, khớp 100% với `staminaMax` thực tế khi vào màn 30!

#### Task `P1.5` — Audit toàn bộ `fitFontSize(` trên mọi file JS
- **Lệnh thực thi:**
  ```bash
  cd /storage/emulated/0/Agents/Opencode/JupiterBird/flappy
  grep -rn "fitFontSize(" assets/js/
  ```
- **Kiểm tra từng kết quả:** Đảm bảo **không còn chỗ nào** truyền `fitFontSize(...)` vào vị trí tham số 1 (`str`) của `drawText`. Đảm bảo mọi chỗ `drawText(str, x, y, fitFontSize(...))` đều hợp lệ.
- **Kết thúc Phase 1:** Chạy test (lưu ý `smoke.js` dòng 1692–1735 có thể fail vì `staminaMax` đổi từ `18/14/10` → `20/16/15` — tạm ghi chú để sửa chuẩn ở `P8.1` hoặc update riêng 3 dòng đó ngay khi xong `P5.1`, riêng Phase 1 nếu muốn pass ngay thì để tạm giá trị cũ `18/14/10` ở `storyStaminaFor` rồi đổi ở `P5.1`!).
  > **GỢI Ý CHO AI YẾU:** Để test PASS xuyên suốt mọi Phase, ở **`P1.4`** đặt tạm `easy: 18, normal: 14, hard: 10`, sang **`P5.1`** đổi đồng loạt sang `easy: 20, normal: 16, hard: 15` cùng với update test Boss 30!
- **Commit:** `git add -A && git commit -m "fix(phase1): story chapter header '9', SAO overlap, ghosted SKIN btn & HP label"`

---

### PHASE 2 — MODAL `XÁC NHẬN MUA` BÍ ẨN (`V3-05`)

#### Task `P2.1` — Xây dựng cache `skinSilhouetteLayers[key]` bằng offscreen canvas
- **File:** `assets/js/05_state.js` (thêm `var skinSilhouetteLayers = {};` cạnh `skinPreviewLayers`), `assets/js/07_layers.js` (`buildSkinPreviews()`).
- **Kỹ thuật an toàn 100% trên mọi WebView:** Vẽ bóng chim lên offscreen canvas tạm → dùng `globalCompositeOperation = 'source-in'` tô màu tối xanh-tím sâu (`#0e0b1a`) giữ nguyên 100% đường viền dáng (bao gồm phụ kiện như nón lá, vương miện, cánh phượng hoàng, đĩa bay...) → sau đó vẽ thêm 1 viền mờ nhẹ không lộ mắt/màu gốc!
- **Code đặt cuối hàm `buildSkinPreviews()` trong `07_layers.js`:**
  ```js
      skinSilhouetteLayers = {};
      for (var si = 0; si < SKIN_ORDER.length; si++) {
        var sk = SKIN_ORDER[si];
        var src = skinPreviewLayers[sk];
        if (!src) continue;
        skinSilhouetteLayers[sk] = makeLayer(72, 72, function () {
          // Draw shape mask only — zero internal details revealed.
          ctx.drawImage(src, -36, -36, 72, 72);
          ctx.globalCompositeOperation = 'source-in';
          var sg = ctx.createLinearGradient(0, -28, 0, 28);
          sg.addColorStop(0, '#1e1938');
          sg.addColorStop(0.55, '#0b0816');
          sg.addColorStop(1, '#1a1230');
          ctx.fillStyle = sg;
          ctx.fillRect(-36, -36, 72, 72);
          ctx.globalCompositeOperation = 'source-over';
        }, 36, 36);
      }
  ```
- **Bẫy cần tránh:** Nhớ reset `ctx.globalCompositeOperation = 'source-over'` ngay sau khi tô! Và kiểm tra `src` tồn tại trong mock test!

#### Task `P2.2` — Viết hàm `drawMysteryPreview(key, cx, cy, r)`
- **File:** `assets/js/13_ui_draw.js` (đặt ngay trên `drawSkinConfirm()`).
- **Code đầy đủ:**
  ```js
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
  ```
- **Lưu ý:** Dùng `uiTime` (KHÔNG chỉ `time`!) vì khi đang mở modal `panel === 'skins'`, `time` bị đóng băng còn `uiTime` vẫn chạy mượt để sương mù & vệt sáng chuyển động sống động!

#### Task `P2.3` — Gọi `drawMysteryPreview` trong `drawSkinConfirm(L)`
- **File:** `assets/js/13_ui_draw.js` (dòng 561–571).
- **Thay khối vòng tròn vẽ `skinPreviewLayers[key]` cũ bằng:**
  ```js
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
  ```
- **Tiêu chí xong:** Skin chưa mở (`Robot 2011`,...) hiện bóng mờ bí ẩn + aura nhấp nháy + sương mù + `?`, KHÔNG lộ màu/mặt/chi tiết thật!

#### Task `P2.4` — Đồng bộ ô skin chưa mở trong danh sách Shop (`drawSkinPanel`)
- **File:** `assets/js/13_ui_draw.js` (dòng 648–661).
- **Thay đoạn vẽ icon `?` đen xì đơn điệu cũ bằng:**
  - Nếu `unlocked`: vẽ `skinPreviewLayers[key]` như cũ trong vòng tròn nhỏ viền tier.
  - Nếu `!unlocked`: gọi `drawMysteryPreview(key, pvx, pvy, 21)`.
- **Commit:** `git add -A && git commit -m "feat(phase2): mysterious silhouette glow + fog preview in skin confirm & shop"`

---

### PHASE 3 — ĐẠI TU ĐỒ HOẠ "Ồ WOW": TOÀN BỘ 9 HAZARD THOÁT MÁC "NHỰA"

> **Quy tắc vàng Phase 3:**
> - **KHÔNG** thay đổi logic va chạm trong `09_world.js` (chỉ đại tu hiển thị trong `11_render_world.js` + helper trong `08_fx.js`).
> - Tôn trọng `gfx.glow` (`0` = bỏ bớt halo, `1–2` = đầy đủ) và `gfx.particles` (`0` = giảm số mảnh trang trí).
> - Không dùng `shadowBlur`, không dùng `ctx.filter`, không tạo `new Image` hay `canvas` trong mỗi frame!

#### Task `P3.1` — Helper đồ hoạ điện ảnh dùng chung trong `assets/js/08_fx.js`
- **Thêm vào cuối `assets/js/08_fx.js`:**
  ```js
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
  ```

#### Task `P3.2` — Lột xác `vortex` → Hố Xoáy Hấp Dẫn Sao Mộc (`V3-07`)
- **File:** `assets/js/11_render_world.js` (nhánh `if (h.type === 'vortex')`).
- **Thay TOÀN BỘ khối `vortex` cũ (4 arc + 4 mũi tên que) bằng:**
  ```js
    if (h.type === 'vortex') {
      var vr = h.r;
      var vrot = time * 1.9 + h.phase;
      ctx.translate(h.x, h.y);
      // 1. Trường hấp dẫn bẻ cong ánh sáng bên ngoài
      drawVolumetricGlow(0, 0, vr + 48, 'rgba(255,140,60,0.38)', 'rgba(180,35,35,0.16)', 'rgba(40,5,25,0)');
      // 2. Các dải xoắn bồi tụ (Accretion disk) bằng bezier + độ dày vuốt nhọn
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var arm = 0; arm < 5; arm++) {
        var a0 = vrot + arm * (Math.PI * 2 / 5);
        for (var layer = 0; layer < 2; layer++) {
          var radIn = vr * (0.34 + layer * 0.10);
          var radOut = vr * (1.28 - layer * 0.18);
          var a1 = a0 + 1.55 + layer * 0.35;
          var x0 = Math.cos(a0) * radOut, y0 = Math.sin(a0) * radOut;
          var cx1 = Math.cos(a0 + 0.72) * (radOut * 0.84), cy1 = Math.sin(a0 + 0.72) * (radOut * 0.84);
          var cx2 = Math.cos(a1 - 0.35) * (radIn * 1.65), cy2 = Math.sin(a1 - 0.35) * (radIn * 1.65);
          var x1 = Math.cos(a1) * radIn, y1 = Math.sin(a1) * radIn;
          var ag = ctx.createLinearGradient(x0, y0, x1, y1);
          ag.addColorStop(0, 'rgba(190,40,30,0)');
          ag.addColorStop(0.5, arm % 2 ? 'rgba(255,130,55,0.52)' : 'rgba(220,55,70,0.48)');
          ag.addColorStop(1, 'rgba(255,230,175,0.9)');
          ctx.strokeStyle = ag;
          ctx.lineWidth = layer === 0 ? 5.5 : 2.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x1, y1);
          ctx.stroke();
        }
      }
      ctx.restore();
      // 3. Chân trời sự kiện (Event Horizon) đen đặc + vành photon sáng chói
      var coreR = vr * 0.34;
      ctx.fillStyle = '#07020a';
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.fill();
      var phG = ctx.createRadialGradient(0, 0, coreR * 0.8, 0, 0, coreR + 6);
      phG.addColorStop(0, 'rgba(255,245,215,0.95)');
      phG.addColorStop(0.45, 'rgba(255,145,55,0.65)');
      phG.addColorStop(1, 'rgba(255,60,20,0)');
      ctx.strokeStyle = phG;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(0, 0, coreR + 1.5, 0, Math.PI * 2);
      ctx.stroke();
      // 4. Vòng bụi vật chất bị hút chìm vào tâm (thay cho 4 mũi tên que xấu xí!)
      var dustN = (gfx.particles === 0) ? 4 : 12;
      for (var di = 0; di < dustN; di++) {
        var dp = ((time * (0.55 + fxHash(di + h.phase) * 0.5) + fxHash(di * 3.1 + h.phase)) % 1);
        var dAng = fxHash(di * 7.7 + h.phase) * Math.PI * 2 + vrot * 0.5 + (1 - dp) * 2.2;
        var dRad = coreR + (1 - dp) * (vr * 1.45);
        var dx0 = Math.cos(dAng) * dRad, dy0 = Math.sin(dAng) * dRad;
        var dx1 = Math.cos(dAng + 0.16) * (dRad - 7), dy1 = Math.sin(dAng + 0.16) * (dRad - 7);
        ctx.strokeStyle = 'rgba(255,210,145,' + (Math.sin(dp * Math.PI) * 0.78).toFixed(3) + ')';
        ctx.lineWidth = 1.2 + dp * 1.4;
        ctx.beginPath();
        ctx.moveTo(dx0, dy0);
        ctx.lineTo(dx1, dy1);
        ctx.stroke();
      }
      // 5. Vòng gợn lực hút mờ (không phải mũi tên!)
      var ringP = (time * 0.85 + h.phase) % 1;
      ctx.strokeStyle = 'rgba(255,175,110,' + ((1 - ringP) * 0.36).toFixed(3) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, vr * (1.45 - ringP * 0.95), 0, Math.PI * 2);
      ctx.stroke();
    }
  ```

#### Task `P3.3` — Lột xác `storm` → Siêu Bão Sấm Sét Sao Mộc (`V3-06` — Xóa "hình elip tím"!)
- **File:** `assets/js/11_render_world.js` (nhánh `else if (h.type === 'storm')`).
- **XÓA VĨNH VIỄN** đoạn `ctx.ellipse(h.x, h.y, 70, 110, ...)` cũ!
- **Thay bằng siêu bão đa tầng khí quyển chân thật:**
  ```js
    } else if (h.type === 'storm') {
      ctx.translate(h.x, h.y);
      var flashS = Math.pow(Math.max(0, Math.sin(time * 3.7 + h.phase * 2.1)), 14);
      // 1. Vùng khí quyển nhiễm điện lớn (không có viền elip cứng!)
      drawVolumetricGlow(0, 0, 118,
        flashS > 0.2 ? 'rgba(195,165,255,0.42)' : 'rgba(120,70,210,0.24)',
        'rgba(55,28,125,0.14)', 'rgba(15,8,40,0)');
      // 2. Các cuộn mây siêu bão xếp tầng theo hình cột giông
      var puffs = (gfx.particles === 0) ? 7 : 13;
      for (var sp = 0; sp < puffs; sp++) {
        var frac = sp / (puffs - 1) - 0.5;
        var sw = 48 + Math.sin(sp * 1.9 + h.phase) * 16 + (1 - Math.abs(frac) * 1.4) * 18;
        var sh = 24 + fxHash(sp * 5.3 + h.phase) * 14;
        var px = Math.sin(time * (0.9 + fxHash(sp) * 0.5) + sp * 1.7 + h.phase) * 18;
        var py = frac * 175;
        var cg = ctx.createRadialGradient(px - sw * 0.2, py - sh * 0.3, 2, px, py, sw);
        var lit = 0.08 + flashS * 0.42 * (1 - Math.abs(frac));
        cg.addColorStop(0, sp % 3 === 0
          ? 'rgba(' + Math.round(165 + lit * 90) + ',' + Math.round(125 + lit * 110) + ',255,0.40)'
          : 'rgba(' + Math.round(62 + lit * 110) + ',' + Math.round(42 + lit * 80) + ',128,0.52)');
        cg.addColorStop(0.55, 'rgba(38,22,82,0.32)');
        cg.addColorStop(1, 'rgba(18,10,42,0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(px, py, sw, 0, Math.PI * 2);
        ctx.fill();
      }
      // 3. Mắt bão xoáy dọc ở tâm cột giông
      for (var swi = 0; swi < 4; swi++) {
        var sa = time * 2.4 + swi * Math.PI / 2 + h.phase;
        var srY = Math.sin(sa) * 58;
        var srX = Math.cos(sa) * 34;
        ctx.strokeStyle = 'rgba(215,185,255,' + (0.28 + 0.24 * flashS).toFixed(3) + ')';
        ctx.lineWidth = 2.2 - swi * 0.3;
        ctx.beginPath();
        ctx.arc(srX * 0.2, srY * 0.3, 22 + swi * 9, sa, sa + 1.45);
        ctx.stroke();
      }
      // 4. Vệt gió ion & mưa tích điện nghiêng theo luồng bão
      var streaks = (gfx.particles === 0) ? 5 : 14;
      ctx.lineCap = 'round';
      for (var rk = 0; rk < streaks; rk++) {
        var rp = (time * (1.8 + fxHash(rk + 9) * 1.1) + fxHash(rk * 4.2 + h.phase)) % 1;
        var rx0 = (fxHash(rk * 2.7 + h.phase) - 0.5) * 105;
        var ry0 = -98 + rp * 196;
        ctx.strokeStyle = 'rgba(200,175,255,' + (Math.sin(rp * Math.PI) * 0.42).toFixed(3) + ')';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(rx0, ry0);
        ctx.lineTo(rx0 - 12, ry0 + 18);
        ctx.stroke();
      }
      // 5. Tia sét nhánh nội bộ chớp ngẫu nhiên giữa các tầng mây
      var boltBeat = Math.floor(time * 5 + h.phase * 3);
      if (fxHash(boltBeat * 9.1) > 0.52 || flashS > 0.15) {
        var bx0 = (fxHash(boltBeat + 1) - 0.5) * 44;
        var by0 = -78 + fxHash(boltBeat + 2) * 32;
        var bx1 = (fxHash(boltBeat + 3) - 0.5) * 46;
        var by1 = 44 + fxHash(boltBeat + 4) * 38;
        drawElectricArc(bx0, by0, bx1, by1, 8, 16, boltBeat * 3.7,
          'rgba(248,238,255,0.95)', 'rgba(170,115,255,0.38)', 2.1);
        drawElectricArc((bx0 + bx1) * 0.5, (by0 + by1) * 0.5, bx1 + (fxHash(boltBeat + 5) - 0.5) * 52, by1 - 24,
          4, 9, boltBeat * 5.2, 'rgba(225,205,255,0.75)', 'rgba(145,90,255,0.22)', 1.2);
      }
    }
  ```

#### Task `P3.4` — Lột xác `meteor` → Thiên Thạch Rực Cháy Khí Quyển (`V3-08`)
- **File:** `assets/js/11_render_world.js` (nhánh `else if (h.type === 'meteor')`).
- **Chi tiết bắt buộc:**
  1. Đuôi plasma hình nón nhiều stop (`#fff7d6` → `#ff9b38` → `#d9301e` → khói xám tan biến).
  2. Lớp sóng xung kích **bow shock** cong nóng rực ở mũi phía trước thiên thạch (góc hướng về bên trái nơi nó bay tới!).
  3. Mảng hạt tàn lửa nhỏ lùi ra phía sau theo `time` (dùng `fxHash` cố định seed, **0 cấp phát bộ nhớ**).
  4. Thân đá bazan xoay `mrot`: vẽ bằng `drawLitPolygon()` (sáng xám ấm góc trên-trái → nâu xám sẫm → đen cháy góc dưới-phải) + **3 vết nứt dung nham** màu cam sáng `#ff8d2b` / `#ffe49a` phát sáng ngay trên bề mặt!
  5. Chốt bán kính đa giác quanh `h.r * (0.86..1.12)` khớp đúng hitbox va chạm!

#### Task `P3.5` — Lột xác `plasma` → Cầu Sét Từ Trường (`V3-09`)
- **File:** `assets/js/11_render_world.js` (nhánh `else if (h.type === 'plasma')`).
- **Chi tiết bắt buộc:**
  1. `drawVolumetricGlow(h.x, h.y, PLASMA_R + 22, 'rgba(220,250,255,0.6)', 'rgba(70,190,255,0.28)', 'rgba(0,40,120,0)')`.
  2. **2 vòng từ trường elip nghiêng 3D** (`+0.55 rad` và `-0.55 rad`) quay ngược chiều quanh lõi, mặt trước sáng trắng-lam, mặt sau mờ sâu!
  3. **3–4 hồ quang sống động** gọi `drawElectricArc(...)` chạy dọc theo quỹ đạo cầu!
  4. **Lõi nhiệt hạt nhân** nhiều tầng (viền ngoài lam điện `#46c8ff` → trung tâm trắng xanh `#e6fcff` → điểm nóng giữa `#ffffff`).
  5. Bán kính giữ nguyên theo `PLASMA_R`.

#### Task `P3.6` — Lột xác `diagbolt` → Tia Sét Thượng Tầng (`V3-10`)
- **File:** `assets/js/11_render_world.js` (nhánh `else if (h.type === 'diagbolt')`).
- **Chi tiết bắt buộc:**
  1. Pha nạp (`cyc < 0.9`): **đường plasma mỏng nhấp nháy + 6 hạt tích điện hội tụ** chạy dọc theo quỹ đạo nghiêng để người chơi biết 100% đường giật sắp tới + đốm sáng chập chờn ở đỉnh trời!
  2. Pha giật (`cyc >= 0.9`):
     - `globalCompositeOperation = 'lighter'`
     - **Tia chính** dùng `drawElectricArc(..., 14, 15, ...)` với 3 lớp ánh sáng (tím lam mờ rộng → xanh lam điện → lõi trắng tinh khiết).
     - **3 nhánh phụ fractal** tách ra từ giữa thân tia!
     - Đốm bùng sáng (`drawVolumetricGlow`) ở đỉnh mây và điểm chạm mặt đất!
     - Reset `globalCompositeOperation = 'source-over'`!

#### Task `P3.7` — Lột xác `satellite` → Xác Vệ Tinh Quỹ Đạo Hư Hỏng (`V3-11`)
- **File:** `assets/js/11_render_world.js` (nhánh `else if (h.type === 'satellite')`).
- **Chi tiết bắt buộc:**
  1. Thân hợp kim vát cạnh phủ **bọc nhiệt vàng foil (MLI gold foil)** + mặt kim loại xước có gradient sáng/tối 3D.
  2. Hai cánh **pin năng lượng mặt trời** có nghiêng phối cảnh nhẹ, lưới ô quang điện xanh dương thẫm + vệt phản quang ánh sao chạy qua (`linearGradient` chéo) + 1 góc bị gãy xém đen!
  3. **Đĩa ăng-ten parabol** bên trên + đèn beacon cảnh báo màu đỏ nhấp nháy (kèm halo nhỏ).
  4. Một vệt **tia lửa chập điện** nhỏ bắn ra từ khung hỏng bằng `drawElectricArc` ngắn 10px!

#### Task `P3.8` — Lột xác `ring` → Cổng Gia Tốc Không Gian 3D (`V3-12`)
- **File:** `assets/js/11_render_world.js` — CẢ **`drawHazard` (nửa sau)** lẫn **`drawRingFront` (nửa trước)**!
- **Chi tiết bắt buộc:**
  1. Giữ nguyên cấu trúc 2 pass (nửa sau `-Math.PI/2..Math.PI/2`, nửa trước `Math.PI/2..Math.PI*1.5`) để chim **bay xuyên qua giữa vòng 3D**!
  2. Thân cổng bằng **hợp kim titan 4 lớp gradient** + **đường chạy năng lượng cyan/gold** chuyển động dọc mép trong cổng!
  3. **4 chốt neo phát sáng** (trên/dưới/giữa) gắn chặt vào vành kim loại.
  4. Khi chưa luồn tâm (`!h.threaded`): dải ánh sáng màng cổng mờ cực mỏng ở giữa + vạch tâm phát quang thở nhẹ để người chơi thấy rõ đích luồn tâm!
  5. Khi đã luồn tâm (`h.threaded`): bừng sáng cực quang cyan-trắng cực phê!

#### Task `P3.9` — Lột xác `jaw` (Hàm Nghiền Cơ Khí) & `shards` (Mảnh Tinh Thể Đá) (`V3-13`)
- **File:** `assets/js/11_render_world.js` (nhánh `else if (h.type === 'jaw')` và `else if (h.type === 'shards')`).
- **`jaw`:**
  1. Khối họng máy sâu tối có lõi lò nhiệt đỏ cam hắt sáng răng cưa từ bên trong.
  2. Hai hàm bằng **thép công nghiệp đa diện có gân gia cường + dải sọc cảnh báo vàng-đen (hazard stripes)** dọc mép ngoài!
  3. **Pittông thuỷ lực** co giãn theo `jawOpen` nối thân trên và thân dưới gần bản lề.
  4. **Răng cưa titan sắc bén** có cạnh sáng/tối 2 mặt (không phải tam giác phẳng trắng!).
  5. Khi `warn` (sắp sập): đèn LED đỏ chớp mạnh + tia lửa nhỏ tóe ra; vừa sập: vòng sóng hơi trắng mờ!
- **`shards`:**
  1. Giữ nguyên `shardDist(h)` để hitbox không đổi.
  2. Vẽ mỗi mảnh bằng `drawLitPolygon()` (6–7 cạnh sắc góc) + **vệt tinh thể băng/cyan** phản sáng bên trong mỗi viên đá!
  3. Thêm 1 vòng **bụi quỹ đạo mịn** liên kết nhẹ 3 mảnh để người chơi đọc rõ vùng xoay nguy hiểm!
- **Commit cuối Phase 3:** Chạy `node tests/smoke.js && node tests/i18n.js && node tests/audit_suite.js`, sau đó:
  `git add -A && git commit -m "feat(phase3): cinematic layered Canvas2D overhaul for all 9 hazards"`

---

### PHASE 4 — ĐẠI TU ĐIỆN ẢNH BỐI CẢNH, CỘT BÃO, BOSS 30 & HẬU KỲ

#### Task `P4.1` — Bầu trời & khí quyển 3 lớp parallax (`drawSkyLive`, `drawStoryBackgroundArt`)
- **File:** `assets/js/11_render_world.js` (`drawSkyLive()`), `assets/js/07_layers.js` (`drawStoryBackgroundArt()`).
- **Nâng cấp cụ thể:**
  1. Thêm **dải cực quang Sao Mộc mềm** (2 dải sine-ribbon alpha thấp `0.06–0.14`, đổi màu theo theme, tắt khi `gfx.bgDetail === 0`).
  2. Thêm **sương chân trời (horizon scattering glow)** chuyển màu ấm/lạnh tự nhiên ngay trên `FLOOR`.
  3. Thêm **bụi sao 3 tầng parallax** (xa: nhỏ chậm mờ; gần: to sáng nhanh) khi `gfx.bgDetail >= 1`.

#### Task `P4.2` — Vết Đỏ Lớn & Mặt trăng lưỡi liềm nổi khối (`drawGreatRedSpot`, `drawMoon`)
- **File:** `assets/js/11_render_world.js` (dòng 184–232).
- **Nâng cấp:**
  - `drawMoon`: thêm terminator bóng tối lệch trục, vài hố va chạm (craters) mềm + **rim atmosphere glow** mỏng mặt sáng.
  - `drawGreatRedSpot`: nhiều vòng xoáy elip lệch tâm có chuyển sắc đỏ gạch → cam đào → kem nhạt + chớp sét nhỏ bên trong mắt bão!

#### Task `P4.3` — Cột bão & mặt đất vật liệu công nghiệp vũ trụ (`drawPipeBody`, `drawPipeCap`, `drawGroundArt`)
- **File:** `assets/js/11_render_world.js` (dòng 370–635).
- **Nâng cấp:**
  - Cột bão: thêm **dải sáng phản quang specular dọc** (giả lập ống trụ 3D kim loại), **đường nối tấm giáp + đinh tán** tinh tế, **bóng tiếp giáp dưới nắp cột (ambient occlusion)** và **đèn báo nguy hiểm mảnh** gần mép khe hở!
  - Mặt đất: thêm chiều sâu tầng sàn kép, vạch dẫn đường công nghiệp mờ phản chiếu ánh sáng bầu trời phía trên!

#### Task `P4.4` — Hiệu ứng đạn & tia của Boss 30 (`ember`, `rain`, `beam`, `plasmabeam`, `wave`)
- **File:** `assets/js/10_boss.js` (dòng 1940–2190).
- **Nâng cấp:**
  - `ember`: lõi plasma trắng vàng → áo lửa cam đỏ xoáy → **đuôi khói tối nóng** + 3 tàn lửa bay lệch!
  - `rain`: vệt cháy khí quyển dài hơn, sóng xung kích mũi, vạch bóng mờ trên mặt đất khi gần chạm!
  - `beam` & `plasmabeam`: **3 lớp độ rộng** (`lighter`), **flare bùng sáng tại mắt Boss**, tia sét mảnh quấn quanh chùm tia chính!
  - `wave`: sóng xung kích có **dải ánh sáng mép ngoài/mép trong** + **đánh dấu rõ khe an toàn** (2 chốt sáng cyan nhấp nháy ở 2 đầu khe để người chơi phản xạ siêu sướng!).

#### Task `P4.5` — Đại tu `drawKeyMonster()` & `drawRedThing()`
- **File:** `assets/js/11_render_world.js` (dòng 1261+ cho `drawKeyMonster`) và `assets/js/10_boss.js` (hàm vẽ `redThing`).
- **Nâng cấp:** Chất liệu đồng/vàng/sắt tối khắc rãnh, phản quang specular theo góc xoay, mắt Boss phát sáng đỏ/tím mạnh dần khi vào **Phase 2 (`isBossPhase2()`)**, thêm hào quang nhiệt nhẹ quanh miệng Boss!

#### Task `P4.6` — Hậu kỳ điện ảnh nhẹ `drawCinematicPass()`
- **File:** `assets/js/11_render_world.js` (gọi cuối world pass ngay trước HUD trong `render()`).
- **Nội dung:** Khi `gfx.glow > 0`:
  - **Vignette khí quyển cực nhẹ** (góc màn hình tối `0.26` → giữa trong suốt `0`, làm nổi bật nhân vật và hazard rực rỡ!).
  - Ở màn Boss 30 khi `isBossPhase2()`: hơi thở đỏ ấm mờ cực nhẹ (`0.04–0.09`) ở mép trên/dưới!
  - Giữ hiệu năng tối đa bằng 1 gradient cache theo `W + 'x' + H`!
- **Commit cuối Phase 4:** Chạy 3 test → `git add -A && git commit -m "feat(phase4): cinematic atmosphere, lit pipes/moons, boss VFX & vignette"`

---

### PHASE 5 — CÂN BẰNG BOSS 30 & LỬA LIÊN THANH CÓ KẼ HỞ (`V3-14`, `V3-15`)

#### Task `P5.1` — Áp dụng thông số HP & Nhịp chìa mới (User đã duyệt)
- **File 1:** `assets/js/04_story_data.js` (`storyStaminaFor`):
  ```js
    if (cfg && cfg.boss === 'key') {
      if (dKey === 'easy') return 20;
      if (dKey === 'hard') return 15;
      return 16;
    }
  ```
- **File 2:** `assets/js/10_boss.js` (dòng 4–17):
  ```js
  function bossKeyInterval() {
    if (!level) return 20;
    if (level.diff === 'easy') return 16;
    if (level.diff === 'hard') return 22;
    return 20;
  }

  function bossKeyRetryInterval() {
    if (!level) return 12;
    if (level.diff === 'easy') return 9;
    if (level.diff === 'hard') return 13;
    return 12;
  }
  ```
- **Kiểm tra toán học:** Easy `5×16 = 80s` (20 HP chim), Normal `8×20 = 160s` (16 HP chim), Hard `10×22 = 220s` (15 HP chim). Thực chiến cả né skill & retry = **~2.0 → 4.0 phút** cực kỳ cân đối và kịch tính!

#### Task `P5.2` — Thuật toán `ember` liên thanh có kẽ hở tất định
- **File:** `assets/js/10_boss.js` (`bossEmberSpec()` dòng 291–303 & `fireBossEmberBurst()` dòng 419–439).
- **Lý do cũ fail:** Góc random + tốc độ random khiến đạn wave sau nhanh hơn wave trước và **khóa chết đường thoát**.
- **Code thay thế hoàn chỉnh:**
  ```js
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
      // Phase 2 bắn nhịp nhanh hơn nhẹ, GIỮ NGUYÊN khe hở rộng để không bao giờ bất khả thi!
      spec.gap = Math.max(0.20, spec.gap * 0.88);
      spec.speed += 12;
      spec.speedMin = spec.speed;
      spec.speedMax = spec.speed;
    }
    return spec;
  }

  function fireBossEmberBurst(idx) {
    var spec = (bossSkill && bossSkill.spec) || bossEmberSpec();
    var m = redThingPos();
    // Liên thanh có nhịp: đợt lẻ/chẵn xen kẽ số viên nhưng LUÔN giữ góc chia đều
    var n = (idx % spec.cycle === spec.cycle - 1) ? spec.alt : spec.n;
    // Khóa tâm quạt dao động sin mượt -> tạo hành lang uốn lượn đọc trước được!
    var base = Math.atan2(bird.y - m.y, bird.x - m.x) * 0.45 + Math.PI * 0.55;
    base = Math.atan2(clamp(bird.y, 120, FLOOR - 120) - m.y, bird.x - m.x)
      + Math.sin(idx * 0.75) * spec.sweepAmp;
    // So le nửa bước giữa các đợt chẵn/lẻ (bullet-hell fair pattern!)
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
  ```
- **Lưu ý tương thích `tests/smoke.js`:** Vẫn giữ `speedMin`, `speedMax`, `spread`, `dur`, `gap` trong object trả về từ `bossEmberSpec()` để mọi kiểm tra so sánh `easy/normal/hard` đều chạy chuẩn!

#### Task `P5.3` — Telegraph nạp nhiệt quanh miệng Boss trước loạt phun lửa
- **File:** `assets/js/10_boss.js` (dòng 1901–1940 trong `drawBossAttacks()`, nhánh `bossSkill.kind === 'ember'`).
- **Thêm vào pha `tell` của `ember`:** Vòng năng lượng cam-trắng thu nhỏ dần về miệng Boss (`m.x - 14, m.y - 2`) + 3 chấm lửa xoáy tụ lại + đường định hướng góc trung tâm cực mảnh mờ (`alpha 0.22`)! Người chơi thấy Boss hít lửa trước `0.68–0.78s` là tự phản xạ mượt ngay!

#### Task `P5.4` — Rà soát Phase 2 không bít kín kẽ hở
- **Kiểm tra:** Trong `bossSkillCooldown()`, `bossBeamSpec()`, `bossWaveSpec()`: đảm bảo `isBossPhase2()` chỉ tăng tốc/nhịp hợp lý (`gap >= 0.20`, `wave.gapW >= 1.15`). Không bao giờ cho phép 2 đạn `ember` cùng góc chồng lên nhau ở khoảng cách nhỏ hơn `2.6 × BIRD_R × 2`.

#### Task `P5.5` — Kiểm toán nhịp rơi chìa & độ dễ đọc của lỗ khoá
- **File:** `assets/js/10_boss.js` (`spawnBossKeyhole()`). Đảm bảo khoảng cách thời gian giữa 3 lỗ khoá đủ dài để người chơi né `ember` xong vẫn kịp luồn vào lỗ khoá.
- **Commit cuối Phase 5:** `git add -A && git commit -m "feat(phase5): rebalance Boss 30 stamina/timing & deterministic rapid ember lanes"`

---

### PHASE 6 — HỆ THỐNG 6 BẬC MÀU RARITY & NÂNG CẤP SHOP SKIN v3.0 (`V3-16`)

#### Task `P6.1` — Định nghĩa `SKIN_TIERS`, `SKIN_TIER_ORDER`, `SKIN_TIER` và helper `skinTierInfo(key)`
- **File:** `assets/js/04_story_data.js` (đặt ngay trên `SKIN_ORDER`).
- **Dán nguyên khối code ở PHẦN 4.1!** (gồm đủ 6 bậc màu: `common`, `uncommon`, `rare`, `epic`, `legendary`, `mythic` và ánh xạ cho toàn bộ **32 skin**).

#### Task `P6.2` — Thêm thanh Tab Lọc Bậc Màu trong Shop Skin
- **File:** `assets/js/05_state.js` (thêm `var skinFilter = 'all';`), `assets/js/12_ui_layout.js` (`skinPanelLayout()`), `assets/js/14_input.js` (nhận chạm tab lọc).
- **Thiết kế responsive cho cả `W=320` lẫn `W=412`:**
  - Hàng tab đặt tại `y = L.py + 70`, chiều cao `24px`, gồm **7 nút tròn/pill** ngang nhau (`All` + 6 chấm màu bậc `xám`, `lá`, `lam`, `vàng`, `đỏ`, `tím` có viền sáng khi chọn!).
  - Vùng list dịch xuống `view.y = L.py + 100`, `view.h = L.ph - 122`.
  - Helper `filteredSkinOrder()` trả về mảng skin theo `skinFilter` (`'all'` → toàn bộ `SKIN_ORDER`).
  - Khi đổi tab lọc nhớ reset `skinScroll = 0`!

#### Task `P6.3` — Nâng cấp giao diện từng card skin theo bậc màu
- **File:** `assets/js/13_ui_draw.js` (`drawSkinPanel()`).
- **Mỗi card skin hiển thị:**
  1. Dải viền/accent màu bên trái + border ngoài đúng `tier.color` (sáng hơn khi `selected`).
  2. Preview chim: **đã mở** = `skinPreviewLayers[key]` trên nền sáng/aura màu tier; **chưa mở** = `drawMysteryPreview(key, pvx, pvy, 21)`.
  3. Tên skin + **pill badge bậc màu nhỏ** (`THƯỜNG`, `ÍT GẶP`, `HIẾM`, `SỬ THI`, `HUYỀN THOẠI`, `THẦN THOẠI`).
  4. Giá xu (căn chỉnh không đè nút `?` góc phải trên) hoặc nhãn `ĐANG DÙNG` / `ĐÃ MỞ`.

#### Task `P6.4` — Hiển thị bậc màu trong `drawSkinConfirm()` & popup `?` `SKIN_INFO`
- **File:** `assets/js/13_ui_draw.js`.
- **Nâng cấp:**
  - Viền thẻ `drawSkinConfirm()` ánh nhẹ màu `tier.color` (thay vì luôn 1 màu vàng chung).
  - Thêm badge bậc màu ngay dưới tên skin (`L.py + 128`, đẩy 3 dòng giá/xu xuống nhẹ `+10px` và tăng `skinConfirmLayout().ph` từ `286` → `304` để bố cục thoáng đẹp không chạm nhau!).
  - Nút `?` mở popup thông tin skin hiện đúng tiêu đề + badge bậc màu + 2 dòng mô tả nội tại.
- **Commit cuối Phase 6:** `git add -A && git commit -m "feat(phase6): 6-tier rarity system, color filter tabs & themed skin shop cards"`

---

### PHASE 7 — THÊM 16 SKIN MỚI (TỔNG 32 SKIN) & TÁI CÂN BẰNG GIÁ (`V3-17`)

#### Task `P7.1` — Thêm 16 bảng màu mới vào `skins` (`assets/js/01_config.js`)
- **Quy tắc:** GIỮ NGUYÊN 16 key cũ (`default` → `phoenix`). Thêm đủ 16 key mới từ **PHẦN 4.2**:
  `paperplane`, `moss`, `jade`, `scout`, `glacier`, `cobalt`, `diver`, `solar`, `clockwork`, `valkyrie`, `magma`, `crimson`, `supernova`, `voidwalker`, `nebula`, `celestial`.

#### Task `P7.2` — Cập nhật `SKIN_ORDER`, `SKIN_NAMES`, `SKIN_INFO`, `SKIN_PRICES` (32 skin)
- **File:** `assets/js/04_story_data.js` (`SKIN_ORDER`, `SKIN_NAMES`, `SKIN_INFO`, `SKIN_TIER`), `assets/js/02_i18n.js` (`SKIN_PRICES`).
- **Dán chính xác 100% từ PHẦN 4.1 & 4.2!** Kiểm tra giá dao động đúng `0 → 3,200 xu` (đúng thang giá vừa phải user đã chốt!).

#### Task `P7.3` — Vẽ phụ kiện đặc trưng cho 16 skin mới trong `drawBirdBody()` (`assets/js/11_render_world.js`)
- **Đặt ngay sau khối `if (skin === 'banhmi')` (dòng 2225+).**
- **Gợi ý thiết kế riêng cho từng skin (nhỏ gọn 8–18 dòng/skin, tuyệt đối đẹp trong cả preview 72×72 lẫn in-game!):**
  - `paperplane`: cánh tam giác gấp giấy origami + đường nếp gấp xanh nhạt
  - `moss`: lá mầm xanh nhú trên đỉnh đầu + đốm rêu phát quang trên thân
  - `jade`: ấn ngọc tròn lấp lánh trên ngực + dải lụa ngọc nhỏ phía sau
  - `scout`: kính phi công 1 mắt xanh lá phát sáng + ăng-ten nhỏ trên mũ
  - `glacier`: tinh thể băng nhô ở đuôi & mào + sương lạnh mờ quanh thân
  - `cobalt`: cặp tia sét xanh dương cách điệu sau cánh + mắt điện sáng
  - `diver`: mũ lặn đồng tròn kính xanh + 2 ống thở nhỏ sau lưng
  - `solar`: vành hào quang tia nắng xoay/phóng quanh thân vàng rực
  - `clockwork`: bánh răng đồng xoay bên hông + chìa dây cót nhỏ sau lưng
  - `valkyrie`: mũ giáp cánh thiên thần vàng + vệt ánh kim sắc sảo
  - `magma`: vết nứt dung nham phát sáng cam-đỏ chạy dọc thân đá đen + sừng nhỏ
  - `crimson`: bờm lông lửa đỏ thẫm + đôi cánh nhọn chim ưng rực viền
  - `supernova`: nhân sao chói lọi ở ngực + vòng xung kích nóng rực bao quanh
  - `voidwalker`: khăn/choàng bóng tối tím đen + cặp mắt hư không trắng sáng rực
  - `nebula`: bụi tinh vân tím-lam-hồng điểm quanh thân + vòng sáng thiên hà mảnh
  - `celestial`: vương miện 3 ngôi sao vàng-tím lơ lửng + hào quang hoàng gia 2 lớp!

#### Task `P7.4` — Thêm Aura, Flap Particle & Ribbon Trail (`assets/js/08_fx.js`)
- **Mở rộng `SKIN_FX`, `TRAIL_SKINS`, `TRAIL_COLORS`:**
  - Mọi skin từ bậc `rare` trở lên có vỗ cánh particle (`flap`).
  - Mọi skin từ bậc `epic` trở lên có **ribbon trail** độc quyền (`solar` vàng rực, `clockwork` đồng-kem, `valkyrie` vàng-trắng, `magma` cam-đỏ than, `crimson` đỏ thẫm-hồng, `supernova` trắng-cam-tím, `voidwalker` tím đen-trắng, `nebula` tím-lam-hồng, `celestial` dải ngân hà đa sắc!).

#### Task `P7.5` — Lập trình nội tại thực chiến cho skin mới & tinh chỉnh nhẹ skin cũ
- **Thêm cờ state trong `assets/js/05_state.js` & reset trong `09_world.js` (`startGame` / `resetRun`):**
  - `var magmaCdUntil = 0;` (`magma`: hồi `10s`)
  - `var novaCdUntil = 0;` (`supernova`: hồi `18s`)
  - `var voidCdUntil = 0;` (`voidwalker`: hồi `20s`)
  - `var celestialShieldUsed = false;` (`celestial`: 1 khiên hồi sinh/lán chắn vũ trụ mỗi ván)
  - `var clockCdUntil = 0;` (`clockwork`: mỗi `15s` làm chậm hazard `1.5s`)
  - `var valkyrieHeals = 0; var valkyrieCoinStreak = 0;` (`valkyrie`: mỗi `12` xu hồi `+1 HP`, tối đa `2`/ván)
  - `var jadePipeCount = 0;` (`jade`: mỗi `10` ống tặng `+3` xu)
- **Áp dụng chính xác từng nội tại ở đúng điểm hook:**
  - `09_world.js` (trong `updatePowerups` / `updateHazards` / `hitHazard` / `birdR`):
    - `neon`: `ringCombo >= 2` thưởng thêm `+10%` xu (làm tròn lên)
    - `redeyes`: bán kính nhặt power-up `+10%`
    - `moss`: trọng lực rơi nhẹ `GRAVITY * 0.85` khi `bird.vy > 0`
    - `jade`: cứ mỗi 10 điểm ống (`score % 10 === 0`) cộng `+3` xu + toast ngắn
    - `scout`: bán kính va chạm thân chim `× 0.92`
    - `ufo`: tầm cảnh báo ra-đa tăng `150 → 180`
    - `ring`: bán kính hút xu tăng `90 → 115`
    - `glacier`: thời gian choáng/chậm `× 0.75`
    - `cobalt`: nhặt power-up cộng `+0.4s` bonus + hồi `20%` `brakeEnergy`
    - `diver`: lực gió/đẩy từ bão/storm giảm `35%`
    - `whale`: hồi chiêu phun nước giảm `8.5s → 7.5s`
    - `solar`: `+15%` xu nhặt (`Math.ceil(val * 1.15)`)
    - `clockwork`: mỗi `15s` tự kích hoạt `slowUntil = time + 1.5` khi có nguy hiểm gần (`d < 160`)
    - `valkyrie`: cộng `valkyrieCoinStreak` khi nhặt xu; đạt `12` và `stamina > 0 && stamina < staminaMax && valkyrieHeals < 2` → `+1 HP`, `valkyrieHeals++`
    - `jupiter`: giảm `50%` lực hút `vortex` + miễn 1 mảnh `shards` đầu tiên
    - `magma`: khi vỗ cánh lúc `time >= magmaCdUntil`, tự huỷ thiên thạch/ember trong `42px` → đặt `magmaCdUntil = time + 10`
    - `crimson`: tiêu hao phanh `-35%` + cộng `+20%` xu thưởng clear màn
    - `supernova`: lần đầu dính hit khi `time >= novaCdUntil`, nổ sóng xung kích đẩy lùi `chaseGap += 65` & xoá `hazards` nhỏ (`meteor`, `plasma`, `shards`) trong `110px`, đặt `novaCdUntil = time + 18`
    - `voidwalker`: bán kính hitbox chim `× 0.82` + pha mờ né 1 đòn sét/Boss mỗi `20s`
    - `nebula`: hút xu `150px` + `+25%` xu + power-up kéo dài `+30%`
    - `celestial`: 1 khiên hồi sinh/lá chắn vũ trụ mỗi ván (giống Phoenix/Robot nhưng tách cờ riêng) + giảm `40%` lực hút `vortex`!
- **Bẫy cực quan trọng:** Đừng làm nội tại `supernova`, `voidwalker` hay `celestial` kích hoạt trước khi `robotShieldUsed` hoặc gây xung đột với `phoenixRevived` trong test! Chỉ kích hoạt khi `skin === '<key>'`!

#### Task `P7.6` — Đồng bộ 100% i18n (`STRINGS.en`) & Chạy script kiểm toán 32 skin
- **File:** `assets/js/02_i18n.js` — dán toàn bộ key mới ở **PHẦN 4.3**.
- **Chạy lệnh kiểm toán nhanh:**
  ```bash
  cd /storage/emulated/0/Agents/Opencode/JupiterBird/flappy
  node -e "
    const fs = require('fs'), vm = require('vm');
    const c = { window:{}, document:{documentElement:{},getElementById:()=>({getContext:()=>({})})}, console, Math, Date, JSON, Object, Array, Number, String, Boolean, RegExp, parseInt, parseFloat, isFinite, setTimeout, clearTimeout, localStorage:{getItem:()=>null,setItem:()=>{}} };
    c.window = c;
    vm.createContext(c);
    for (const f of ['01_config.js','02_i18n.js','04_story_data.js']) {
      vm.runInContext(fs.readFileSync('assets/js/' + f, 'utf8'), c);
    }
    const order = vm.runInContext('SKIN_ORDER', c);
    const prices = vm.runInContext('SKIN_PRICES', c);
    const names = vm.runInContext('SKIN_NAMES', c);
    const info = vm.runInContext('SKIN_INFO', c);
    const tier = vm.runInContext('SKIN_TIER', c);
    const skins = vm.runInContext('skins', c);
    const errs = [];
    if (order.length !== 32) errs.push('SKIN_ORDER length=' + order.length);
    for (const k of order) {
      if (!skins[k]) errs.push('missing skins.' + k);
      if (typeof prices[k] !== 'number') errs.push('missing SKIN_PRICES.' + k);
      if (!names[k]) errs.push('missing SKIN_NAMES.' + k);
      if (!tier[k]) errs.push('missing SKIN_TIER.' + k);
      if (tier[k] !== 'common' && !info[k]) errs.push('missing SKIN_INFO.' + k);
    }
    if (errs.length) { console.error(errs); process.exit(1); }
    console.log('OK: 32/32 skins fully synced!');
  "
  ```
- **Commit cuối Phase 7:** `git add -A && git commit -m "feat(phase7): 16 new skins (32 total), rebalanced prices, perks, trails & i18n"`

---

### PHASE 8 — KIỂM THỬ, TỐI ƯU FPS, BUMP v3.0 & BUILD APK

#### Task `P8.1` — Cập nhật assertion cũ & bổ sung test v3.0
- **Xem bảng dòng chính xác ở PHẦN 4.5!** Cập nhật:
  - `tests/audit_suite.js:220` (`16` → `32`)
  - `tests/smoke.js:1692–1735` (Boss 30 `staminaMax`: `20/16/15`, `bossKeyWait`: `16/20/22`)
  - Thêm test mới kiểm chứng trực tiếp 5 yêu cầu của user:
    1. `drawLevelSelect()` KHÔNG vẽ text `'9'` đơn lẻ làm header chương, và CÓ `'CHƯƠNG I — SỰ CỐ'`!
    2. `panel === 'story'` khi `state === 'ready'` KHÔNG gọi `drawSkinButton()`!
    3. `drawStoryCard()` trên Boss 30 hiện đúng `'15 HP'` (Hard) / `'16 HP'` (Normal) / `'20 HP'` (Easy)!
    4. `drawSkinConfirm()` cho skin chưa mở gọi `drawMysteryPreview` (dấu `?` + bóng mờ), KHÔNG vẽ trực tiếp `skinPreviewLayers[key]`!
    5. `bossEmberSpec()` có `speedMin === speedMax` (tốc độ wave ổn định, không đâm đè kín khe hở)!

#### Task `P8.2` — Chạy full test suite
```bash
cd /storage/emulated/0/Agents/Opencode/JupiterBird/flappy
node tests/smoke.js && node tests/i18n.js && node tests/audit_suite.js
```
Yêu cầu: **3/3 PASS, 0 lỗi**.

#### Task `P8.3` — Kiểm toán cân đối `save`/`restore`, `globalCompositeOperation` & FPS
```bash
cd /storage/emulated/0/Agents/Opencode/JupiterBird/flappy
node -e "
  const fs = require('fs');
  for (const f of fs.readdirSync('assets/js').filter(x=>x.endsWith('.js')).sort()) {
    const t = fs.readFileSync('assets/js/'+f, 'utf8');
    const s = (t.match(/ctx\.save\(\)/g)||[]).length;
    const r = (t.match(/ctx\.restore\(\)/g)||[]).length;
    const gco = (t.match(/globalCompositeOperation\s*=\s*'(?!source-over)[^']+'/g)||[]).length;
    const rst = (t.match(/globalCompositeOperation\s*=\s*'source-over'/g)||[]).length;
    const bad = (t.match(/ctx\.filter\s*=|roundRect\(|createConicGradient\(/g)||[]).length;
    console.log(f, 'save='+s, 'restore='+r, 'gco='+gco+'/'+rst, 'forbidden='+bad);
  }
"
```
Đảm bảo `forbidden=0` ở tất cả các file và mọi chỗ dùng `globalCompositeOperation` đều có reset `'source-over'` (bên trong cặp `save`/`restore` hoặc ngay sau đó)!

#### Task `P8.4` — Bump version `3.0` (`versionCode: 5`)
- `flappy/version.json`:
  ```json
  {"version":"3.0","versionCode":5,"url":"https://github.com/Dat-12/JupiterBird/releases/tag/v3.0","note":"JupiterBird v3.0 - Cinematic Hazards & World FX, Boss 30 Rebalance, Mystery Skin Confirm, 6-Tier Rarity & 32 Skins"}
  ```
- `flappy/assets/js/15_update_main.js`: `var CURRENT_VERSION = '3.0';`

#### Task `P8.5` — Build & kiểm chứng APK cuối
```bash
cd /storage/emulated/0/Agents/Opencode/JupiterBird/flappy
./build.sh
unzip -l build/unsigned.apk | grep -E "assets/(index\.html|css/|js/|keys_alert\.mp3)" | head -n 30
git status --short
git add -A && git commit -m "release(v3.0): cinematic hazards, boss 30 rebalance, mystery confirm & 32 tiered skins"
```
> **NHẮC LẠI:** Dừng sau `git commit` và báo cáo cho user! **KHÔNG `git push`, KHÔNG tạo Release trên GitHub** khi chưa có lệnh rõ ràng từ user!

---

## PHẦN 4 — PHỤ LỤC COPY-PASTE AN TOÀN CHO AI YẾU

### 4.1. `SKIN_TIERS`, `SKIN_ORDER` (32), `SKIN_TIER` (32), `SKIN_NAMES` (32), `SKIN_INFO` (32)
*(Dán thay thế phần đầu file `assets/js/04_story_data.js`, trước `var DIFFICULTIES`.)*

```js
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

  var SKIN_INFO = {
    // Ít gặp (Xanh lá)
    neon:       ['Phát quang:', 'combo luồn vòng +10% xu.'],
    nonla:      ['Nón lá bền bỉ:', 'hồi phục choáng nhanh gấp đôi.'],
    redeyes:    ['Mắt săn mồi:', 'tăng 10% tầm nhặt power-up.'],
    moss:       ['Lá mầm nhẹ:', 'giảm 15% lực rơi khi lượn.'],
    jade:       ['Lộc ngọc:', 'mỗi 10 cột tặng thêm 3 xu.'],
    scout:      ['Thân gọn:', 'hitbox chim nhỏ hơn 8%.'],
    // Hiếm (Xanh dương)
    banhmi:     ['Vụn bánh che chở:', 'sau choáng thêm 0.6s bất tử.'],
    ufo:        ['Ra-đa đĩa bay:', 'cảnh báo mối nguy trong 180px.'],
    ring:       ['Vành đai hút xu:', 'kéo xu gần trong 115px.'],
    glacier:    ['Áo băng:', 'giảm 25% thời gian choáng/chậm.'],
    cobalt:     ['Sạc điện:', 'nhặt buff +0.4s và hồi 20% phanh.'],
    diver:      ['Giáp áp suất:', 'giảm 35% lực đẩy bão gió.'],
    // Sử thi (Vàng)
    whale:      ['Phun nước:', 'diệt thiên thạch/đá vụn, hồi 7.5s.'],
    galileo:    ['Thấu kính:', 'mọi power-up kéo dài +25%.'],
    solar:      ['Hào quang vàng:', 'tăng 15% xu nhặt được.'],
    clockwork:  ['Chậm thời gian:', 'mỗi 15s làm chậm nguy hiểm 1.5s.'],
    valkyrie:   ['Hồi sức bền:', '12 xu hồi 1 HP (tối đa 2/ván).'],
    // Huyền thoại (Đỏ)
    robot:      ['Khiên sắt:', 'miễn 1 va chạm + sét/plasma.'],
    jupiter:    ['Vết đỏ lớn:', 'giảm 50% hút vortex + miễn 1 đá.'],
    magma:      ['Vỏ dung nham:', 'đốt ember/meteor gần, hồi 10s.'],
    crimson:    ['Cánh huyết ưng:', 'phanh -35% hao, +20% xu màn.'],
    supernova:  ['Sóng xung kích:', 'bị đánh nổ đẩy khoá 110px, hồi 18s.'],
    // Thần thoại (Tím)
    phoenix:    ['Hồi sinh lửa:', 'sống lại 1 lần cả khi cạn HP.'],
    voidwalker: ['Bước hư không:', 'hitbox -18%, né 1 sét/boss mỗi 20s.'],
    nebula:     ['Từ trường sao:', 'hút xu 150px, +25% xu, +30% buff.'],
    celestial:  ['Vương miện Mộc:', '1 khiên vũ trụ + giảm 40% vortex.']
  };
```

### 4.2. `SKIN_PRICES` (32 skin — thang giá chống lạm phát vừa phải) + 16 bảng màu mới

*(Cập nhật `SKIN_PRICES` trong `assets/js/02_i18n.js`)*:

```js
  var SKIN_PRICES = {
    // XÁM — Thường (0–150)
    'default': 0,
    retro: 60,
    pink: 90,
    blackbird: 110,
    vest: 130,
    paperplane: 150,
    // XANH LÁ — Ít gặp (200–350)
    neon: 210,
    nonla: 240,
    redeyes: 270,
    moss: 290,
    jade: 320,
    scout: 350,
    // XANH DƯƠNG — Hiếm (450–700)
    banhmi: 480,
    ufo: 540,
    ring: 600,
    glacier: 640,
    cobalt: 670,
    diver: 700,
    // VÀNG — Sử thi (850–1,200)
    whale: 900,
    galileo: 1000,
    solar: 1080,
    clockwork: 1140,
    valkyrie: 1200,
    // ĐỎ — Huyền thoại (1,400–2,000)
    robot: 1480,
    jupiter: 1620,
    magma: 1740,
    crimson: 1860,
    supernova: 2000,
    // TÍM — Thần thoại (2,400–3,200)
    phoenix: 2450,
    voidwalker: 2700,
    nebula: 2950,
    celestial: 3200
  };
```

*(Thêm 16 palette vào cuối object `skins` trong `assets/js/01_config.js`)*:

```js
  paperplane: {
    ink: '#34495e', yellow: '#f4f7fb', belly: '#dfe8f2', bellyLo: '#c5d4e6',
    orange: '#e67e22', orangeLo: '#c06113', gray: '#b8c9dc', darkgray: '#7b92ad', red: '#e74c3c'
  },
  moss: {
    ink: '#1d3321', yellow: '#6ab04c', belly: '#dff2d8', bellyLo: '#bde0b4',
    orange: '#b7950b', orangeLo: '#8c7007', gray: '#557d4d', darkgray: '#2f4d29', red: '#eb4d4b'
  },
  jade: {
    ink: '#0d362d', yellow: '#26c29d', belly: '#d8fff4', bellyLo: '#aef2e1',
    orange: '#f0b23a', orangeLo: '#bf851d', gray: '#4ea894', darkgray: '#1e6e5d', red: '#ff6b6b'
  },
  scout: {
    ink: '#1a2b1f', yellow: '#7ea650', belly: '#dce8cf', bellyLo: '#b8cca6',
    orange: '#e69a2e', orangeLo: '#b57116', gray: '#5a6e4f', darkgray: '#314229', red: '#4dff9c'
  },
  glacier: {
    ink: '#16354d', yellow: '#9be4ff', belly: '#eefaff', bellyLo: '#c8ecfa',
    orange: '#5bb4e5', orangeLo: '#3282b8', gray: '#73b8d9', darkgray: '#366f8f', red: '#6cf0ff'
  },
  cobalt: {
    ink: '#0c1f4a', yellow: '#2f7bff', belly: '#d8e8ff', bellyLo: '#a9ccff',
    orange: '#ffd34e', orangeLo: '#d19a1b', gray: '#4f86d6', darkgray: '#1d4485', red: '#5ce1ff'
  },
  diver: {
    ink: '#241b12', yellow: '#d49a4c', belly: '#a8d8e6', bellyLo: '#6faec4',
    orange: '#e8762c', orangeLo: '#b04e10', gray: '#8a6842', darkgray: '#4d3720', red: '#ff6f3c'
  },
  solar: {
    ink: '#4d2200', yellow: '#ffd447', belly: '#fff6c2', bellyLo: '#ffe07d',
    orange: '#ff8c24', orangeLo: '#d95800', gray: '#ffb84d', darkgray: '#c96f0a', red: '#ff4e1a'
  },
  clockwork: {
    ink: '#2b1b0e', yellow: '#cfa052', belly: '#f5e6c4', bellyLo: '#dec695',
    orange: '#a86b2d', orangeLo: '#704215', gray: '#997a4f', darkgray: '#5c4326', red: '#e0a93a'
  },
  valkyrie: {
    ink: '#2e2108', yellow: '#ffe07a', belly: '#ffffff', bellyLo: '#e6ecf5',
    orange: '#f2a629', orangeLo: '#b8740c', gray: '#c9b37e', darkgray: '#7d6838', red: '#ffdf6b'
  },
  magma: {
    ink: '#1a0a06', yellow: '#402621', belly: '#ff7b29', bellyLo: '#c93814',
    orange: '#ffaa33', orangeLo: '#d95300', gray: '#5e352c', darkgray: '#29120e', red: '#ff3b14'
  },
  crimson: {
    ink: '#24050a', yellow: '#d62839', belly: '#ffd6da', bellyLo: '#f59fa8',
    orange: '#ff5d47', orangeLo: '#b81d18', gray: '#8f2534', darkgray: '#4d0d17', red: '#ff1f40'
  },
  supernova: {
    ink: '#1f0b2e', yellow: '#fff1a8', belly: '#ff9654', bellyLo: '#d6457d',
    orange: '#ff4f9a', orangeLo: '#a11b63', gray: '#ffcb70', darkgray: '#70204d', red: '#ff365e'
  },
  voidwalker: {
    ink: '#090314', yellow: '#2b144d', belly: '#6a3ca8', bellyLo: '#3a1b66',
    orange: '#a366ff', orangeLo: '#6329b8', gray: '#492a75', darkgray: '#1a0b30', red: '#e0b3ff'
  },
  nebula: {
    ink: '#180833', yellow: '#9d5cff', belly: '#4de8ff', bellyLo: '#ff69d9',
    orange: '#ff78c8', orangeLo: '#a82b88', gray: '#7a63c4', darkgray: '#351f75', red: '#ff5ec4'
  },
  celestial: {
    ink: '#210e3d', yellow: '#ffe680', belly: '#f5e8ff', bellyLo: '#d3a8ff',
    orange: '#ff9b42', orangeLo: '#c95a9e', gray: '#b38cff', darkgray: '#5629a3', red: '#ff6bff'
  }
```

### 4.3. Các key mới bắt buộc thêm vào `STRINGS.en` (`assets/js/02_i18n.js`)

```js
    "THƯỜNG": "COMMON",
    "ÍT GẶP": "UNCOMMON",
    "HIẾM": "RARE",
    "SỬ THI": "EPIC",
    "HUYỀN THOẠI": "LEGENDARY",
    "THẦN THOẠI": "MYTHIC",
    "TẤT CẢ": "ALL",
    "Chim Giấy": "Paper Bird",
    "Rêu Europa": "Europa Moss",
    "Ngọc Bích": "Jade",
    "Trinh Sát": "Scout",
    "Băng Hà": "Glacier",
    "Tia Chớp Lam": "Cobalt Bolt",
    "Thợ Lặn": "Cloud Diver",
    "Mặt Trời Nhỏ": "Mini Sun",
    "Đồng Hồ Cát": "Clockwork",
    "Chim Sắt Vàng": "Gold Valkyrie",
    "Dung Nham": "Magma",
    "Huyết Ưng": "Crimson Hawk",
    "Siêu Tân Tinh": "Supernova",
    "Kẻ Dạo Hư Không": "Voidwalker",
    "Tinh Vân Odyssey": "Odyssey Nebula",
    "Thần Mộc Tinh": "Celestial Jupiter",
    "Phát quang:": "Bioluminescent:",
    "combo luồn vòng +10% xu.": "ring combo grants +10% coins.",
    "Mắt săn mồi:": "Predator eyes:",
    "tăng 10% tầm nhặt power-up.": "+10% power-up pickup range.",
    "Lá mầm nhẹ:": "Soft moss:",
    "giảm 15% lực rơi khi lượn.": "-15% fall gravity while gliding.",
    "Lộc ngọc:": "Jade fortune:",
    "mỗi 10 cột tặng thêm 3 xu.": "every 10 pipes grants +3 coins.",
    "Thân gọn:": "Compact frame:",
    "hitbox chim nhỏ hơn 8%.": "bird hitbox is 8% smaller.",
    "cảnh báo mối nguy trong 180px.": "warns hazards within 180px.",
    "kéo xu gần trong 115px.": "pulls coins within 115px.",
    "Áo băng:": "Frost coat:",
    "giảm 25% thời gian choáng/chậm.": "-25% stun and slow duration.",
    "Sạc điện:": "Surge charge:",
    "nhặt buff +0.4s và hồi 20% phanh.": "pickups add +0.4s & 20% brake.",
    "Giáp áp suất:": "Pressure hull:",
    "giảm 35% lực đẩy bão gió.": "-35% storm wind push.",
    "diệt thiên thạch/đá vụn, hồi 7.5s.": "clears meteors/shards, 7.5s cd.",
    "Hào quang vàng:": "Solar halo:",
    "tăng 15% xu nhặt được.": "+15% coins collected.",
    "Chậm thời gian:": "Time warp:",
    "mỗi 15s làm chậm nguy hiểm 1.5s.": "slows hazards 1.5s every 15s.",
    "Hồi sức bền:": "Vital wing:",
    "12 xu hồi 1 HP (tối đa 2/ván).": "12 coins heal 1 HP (max 2/run).",
    "giảm 50% hút vortex + miễn 1 đá.": "-50% vortex pull + 1 shard block.",
    "Vỏ dung nham:": "Magma shell:",
    "đốt ember/meteor gần, hồi 10s.": "burns nearby ember/meteor, 10s cd.",
    "Cánh huyết ưng:": "Crimson wings:",
    "phanh -35% hao, +20% xu màn.": "-35% brake drain, +20% clear coins.",
    "Sóng xung kích:": "Shockwave:",
    "bị đánh nổ đẩy khoá 110px, hồi 18s.": "blast knocks keys 110px, 18s cd.",
    "sống lại 1 lần cả khi cạn HP.": "revives once even from faint.",
    "Bước hư không:": "Void step:",
    "hitbox -18%, né 1 sét/boss mỗi 20s.": "-18% hitbox, phase 1 hit / 20s.",
    "Từ trường sao:": "Nebula pull:",
    "hút xu 150px, +25% xu, +30% buff.": "150px magnet, +25% coin, +30% buff.",
    "Vương miện Mộc:": "Jupiter crown:",
    "1 khiên vũ trụ + giảm 40% vortex.": "1 cosmic shield + -40% vortex pull."
```

> **LƯU Ý QUAN TRỌNG:** Khi thay đổi text của các key `SKIN_INFO` cũ (`ufo`, `ring`, `whale`, `jupiter`, `phoenix`), nhớ **giữ nguyên hoặc thêm key EN mới** và chạy `node tests/i18n.js` để đảm bảo 0 missing key!

### 4.4. Bảng dòng chính xác cần cập nhật trong `tests/*.js` (Task `P8.1`)

| File | Dòng | Assertion cũ | Cập nhật thành |
|---|---|---|---|
| `tests/audit_suite.js` | `220` | `assert(d.SKIN_ORDER.length === 16, ...)` | `32` |
| `tests/smoke.js` | `1693` | `assert(dbg.staminaMax === 14, ...)` | `16` |
| `tests/smoke.js` | `1694` | `Math.abs(dbg.bossKeyWait - 24) < 0.5` | `20` |
| `tests/smoke.js` | `1701` | `Math.abs(dbg.bossKeyWait - 18) < 0.5` | `16` |
| `tests/smoke.js` | `1703` | `assert(dbg.staminaMax === 18, ...)` | `20` |
| `tests/smoke.js` | `1716` | `Math.abs(dbg.bossKeyWait - 30) < 0.5` | `22` |
| `tests/smoke.js` | `1718` & `1735` | `assert(dbg.staminaMax === 10, ...)` | `15` |

### 4.5. Ma trận QA thủ công 20 tình huống bắt buộc (trước khi bàn giao)

- [ ] 1. Mở **Cốt Truyện**: tiêu đề hiện đúng `CHƯƠNG I — SỰ CỐ`, `CHƯƠNG II`, `CHƯƠNG III`, `CHƯƠNG IV` — **TUYỆT ĐỐI KHÔNG** còn chữ `"9"`.
- [ ] 2. Dòng `.../90 SAO` nằm gọn trong pill vàng, không đè lên header chương 1 khi kéo lên đầu.
- [ ] 3. Chạm màn **30 (`Chìa Khóa Đỏ`)**: nút `SKIN` và bánh răng góc phải **biến mất hoàn toàn** khỏi nền tối.
- [ ] 4. Thẻ màn 30 hiện đúng `20 HP` (Dễ), `16 HP` (Vừa), `15 HP` (Khó) nằm gọn trong viền nút; vào trận thực tế khớp đúng số HP đó!
- [ ] 5. Mở **Shop Skin**, bấm vào skin **chưa sở hữu** (ví dụ `Robot 2011`): hộp thoại `XÁC NHẬN MUA` hiện **bóng mờ bí ẩn + aura màu đỏ + sương mù + `?`**, KHÔNG lộ chi tiết mắt/giáp!
- [ ] 6. Chuyển qua 7 tab lọc màu (`All`, `Xám`, `Lá`, `Lam`, `Vàng`, `Đỏ`, `Tím`): số lượng skin đúng `32 / 6 / 6 / 6 / 5 / 5 / 4`.
- [ ] 7. Kiểm tra màn hình hẹp `W=320`: không chữ/nút nào tràn hoặc chồng lên nhau ở Menu, Shop, Story, Boss 30.
- [ ] 8. Kiểm tra ngôn ngữ **English**: toàn bộ 32 skin, 6 tier, story headers dịch đủ, không lọt tiếng Việt.
- [ ] 9. Ngắm **`vortex`**: đĩa bồi tụ xoắn nhiều tầng, chân trời sự kiện đen + vành photon sáng, bụi bị hút vào tâm (0 mũi tên que).
- [ ] 10. Ngắm **`storm`**: siêu bão sấm sét nhiều cuộn mây + mưa ion + tia sét nhánh nội bộ (0 hình elip tím phẳng!).
- [ ] 11. Ngắm **`meteor`**: đá bazan có sáng/tối 3D + nứt dung nham + sóng xung kích mũi + đuôi lửa khói.
- [ ] 12. Ngắm **`plasma`**: lõi nhiệt + 2 vòng từ trường nghiêng 3D + hồ quang điện sống động.
- [ ] 13. Ngắm **`diagbolt`**: pha nạp rõ ràng + tia giật phân nhánh fractal rực sáng.
- [ ] 14. Ngắm **`satellite`**: thân bọc foil vàng + pin năng lượng chia ô + ăng-ten + đèn đỏ + tia lửa chập.
- [ ] 15. Ngắm **`ring`**: 2 nửa 3D trước/sau, chim bay **xuyên qua giữa**, luồn tâm bừng cực quang cyan.
- [ ] 16. Ngắm **`jaw`** & **`shards`**: thép sọc vàng-đen + pittông + răng 2 mặt sáng/tối; đá có mặt tinh thể băng.
- [ ] 17. Test **Boss 30 (`ember`)**: bắn liên thanh theo nhịp nhưng **luôn nhìn thấy và luồn qua được kẽ hở** ở cả Easy, Normal, Hard & Phase 2!
- [ ] 18. Test **thời lượng Boss 30**: Normal ~2.5–3.5 phút, Hard ~3.5–4.5 phút (không còn lê thê 10 phút!).
- [ ] 19. Kiểm tra cài đặt đồ hoạ **Low / Medium / High / Ultra**: trên Low tắt bớt glow/particle nhưng gameplay vẫn rõ nét 100%, trên High/Ultra "ồ wow" rực rỡ.
- [ ] 20. `./build.sh` thành công, `unzip -l build/unsigned.apk` chứa đủ `assets/index.html`, `assets/css/style.css`, 16 file `assets/js/*.js`, `assets/keys_alert.mp3`, `versionName=3.0`.

### 4.6. Prompt 1 đoạn copy gửi thẳng cho AI thực thi

```text
Hãy thực hiện nâng cấp Jupiter Bird 2011 từ v2.0 lên v3.0 theo ĐÚNG từng bước trong file
/storage/emulated/0/Agents/Opencode/JupiterBird/flappy/UPGRADE_MASTER_PLAN.md.
Bắt đầu từ Task P0.1, đọc kỹ PHẦN 0 (10 luật tuyệt đối & 12 bẫy chết người) trước khi sửa.
Làm tuần tự từng task (P0.1 -> P8.5), không bỏ qua task nào, không sáng tạo sai đặc tả.
Sau mỗi Phase phải chạy `node tests/smoke.js && node tests/i18n.js && node tests/audit_suite.js`
đạt 100% PASS, tick [x] checklist ở mục 0.5, rồi mới `git commit`.
Tuyệt đối KHÔNG `git push` hoặc tạo Release khi chưa hỏi tôi.
Nếu gặp bẫy hoặc lỗi test không rõ nguyên nhân, dừng lại kiểm tra đúng dòng code và báo cáo ngắn gọn.
```

---

## PHẦN 5 — BỔ SUNG CHÍNH THỨC (BẢN CHỈNH SỬA `v2.0` — KHÔNG THAY THẾ PHẦN 0→4)

> **QUY TẮC ƯU TIÊN CAO NHẤT CHO PHẦN 5:**
> Các yêu cầu dưới đây được **bổ sung thêm** vào kế hoạch trên theo yêu cầu trực tiếp của user (ngày `2026-12-21`). **KHÔNG xóa, KHÔNG bỏ qua** bất kỳ task nào từ `P0.1 → P8.3`. Riêng phần **version ở `P8.4` / `P8.5`** phải **tuân theo Mục 5.0** dưới đây!

### 5.0. Hiệu chỉnh Phiên bản — GIỮ NGUYÊN `v2.0` (`versionCode: 4`)

- **KHÔNG bump lên `3.0` / `versionCode: 5`!** Toàn bộ nâng cấp trong sổ tay này là **bản chỉnh sửa hoàn thiện của `v2.0`**.
- `flappy/version.json` giữ nguyên:
  ```json
  {"version":"2.0","versionCode":4,"url":"https://github.com/Dat-12/JupiterBird/releases/tag/v2.0","note":"JupiterBird v2.0 (Revised) - Cinematic Hazards, Cosmos UI Consistency, Car-Brake L28, 10 Story Mechanics, Boss 30 Rebalance, Mystery Confirm & 32 Tiered Skins"}
  ```
- `flappy/assets/js/15_update_main.js`: giữ nguyên `var CURRENT_VERSION = '2.0';`.
- Thông điệp commit cuối cùng ở `P8.5` (và sau Phase 9–11): dùng tiền tố `fix(v2.0-rev): ...` (KHÔNG dùng `release(v3.0)`!).
- Checklist bổ sung (tick `[x]` khi hoàn tất):
  - [ ] `P9.1` Đồng bộ `drawDeadPanel()` sang `uiPalette()` + tăng độ tương phản nút `CHẠM ĐỂ CHƠI LẠI`
  - [ ] `P9.2` Đồng bộ `drawStoryCard()` (cả `clear`, `intro`, `end`) sang `uiPalette()` — KHÔNG ép giấy vàng `#fdf5d8` khi chọn `cosmos`!
  - [ ] `P9.3` Đồng bộ `drawLevelSelect()` sang `uiPalette()`
  - [ ] `P9.4` Đồng bộ khung ngoài, scrim, nút `‹`/`›` của `drawJournalPanel()` sang `uiPalette()`
  - [ ] `P9.5` Audit sạch mọi mã màu `#fdf5d8` / `#fff7dd` / `#0d0a14` cứng còn sót ở UI panel
  - [ ] `P10.1` Giảm tốc độ nền Màn 28 (`STORY_LEVELS[27].speed`): `1.02 → 0.82`
  - [ ] `P10.2` Chuyển phanh Màn 28 sang giảm tốc mạnh có quán tính như phanh đĩa xe (`brakeFactor` ease-out `~0.42s` dừng hẳn, thả `~0.50s` tăng tốc lại)
  - [ ] `P10.3` Thêm FX phanh (mũi chim chúi nhẹ, khói/tia lửa ma sát sau thân chim, vòng màu nhiệt trên nút `PHANH`)
  - [ ] `P10.4` Cập nhật test Màn 28 kiểm tra tốc độ giảm mượt thay vì về `0` ngay frame đầu
  - [ ] `P11.1` Khai báo `MECHANIC_HINTS` (VI + EN) cho toàn bộ 13 cơ chế (10 mới + 3 cũ Màn 27/28/30)
  - [ ] `P11.2` Hiển thị badge **luật chơi cơ chế đặc biệt** ngay trên thẻ chọn độ khó (`drawStoryCard()` khi `c.kind === 'intro'`, tự giãn `bh` không chồng chữ!)
  - [ ] `P11.3` Gắn metadata cơ chế cho các màn tương ứng trong `STORY_LEVELS` (`assets/js/04_story_data.js`)
  - [ ] `P11.4` Lập trình toàn bộ **10 cơ chế mới**, trong đó **Màn 24 "Ba tiếng gõ"** (`rhythm`: 2 tiếng báo → tiếng thứ 3 sập đá + vỗ đúng nhịp nhận +1 khiên sóng âm!)
  - [ ] `P11.5` Viết test cho `cosmos` theme panel, phanh quán tính Màn 28, nhịp "Ba tiếng gõ" Màn 24, và hiển thị badge luật chơi ở menu chọn độ khó; chạy `smoke.js && i18n.js && audit_suite.js` = 100% PASS!

---

### 5.1. PHASE 9 — Đồng bộ 100% UI Theme `cosmos` / `classic` (`V2R-01 → V2R-05`)

> **Lỗi đã xác nhận từ ảnh chụp mới (`drawDeadPanel`):** Người chơi đang bật theme **`cosmos`** (nền trời tối tím-vũ trụ), nhưng khi thua hiện ra bảng **kem giấy vàng `#fdf5d8` của `classic`** và chữ `CHẠM ĐỂ CHƠI LẠI` mờ nhạt cực khó đọc! Khi thắng màn (`drawStoryCard`), biến `var paper = clear;` cũng luôn ép về `#fdf5d8`!

#### Task `P9.1` — Đồng bộ `drawDeadPanel()` sang `uiPalette()`
- **File:** `assets/js/13_ui_draw.js` (dòng 944–1065).
- **Quy tắc sửa:**
  1. Thêm `var P = uiPalette(); var classic = gfx.visualTheme === 'classic';` ngay đầu hàm `drawDeadPanel()`.
  2. Thay toàn bộ màu cứng:
     - Nền panel: `ctx.fillStyle = P.panelBg;` · Viền ngoài: `ctx.strokeStyle = P.panelBorder;` · Viền trong: `ctx.strokeStyle = P.panelInner;`
     - Tiêu đề `GAME OVER` / `MÀN X THẤT BẠI`: `drawText(..., P.accent, P.accentEdge);`
     - Lý do chết (`Chim rơi vào mây bão!`,...): `P.textSecondary`
     - Đường kẻ ngang: `P.panelInner`
     - Nhãn (`ĐIỂM`, `KỶ LỤC`, `MÀN`, `TIẾN ĐỘ`, `THỜI GIAN`, `ĐỘ KHÓ`): `P.textSecondary`
     - Giá trị số lớn (`0`, `67`,...): `P.textPrimary` với stroke `classic ? '#5a4a2a' : 'rgba(6,3,16,0.85)'` (để rõ sắc nét trên cả nền tối `cosmos` lẫn nền kem `classic`!).
     - Xu thưởng (`+runCoins`): `P.gold`
     - **Sửa triệt để nút `CHẠM ĐỂ CHƠI LẠI` mờ:**
       - Đổi biên độ nhịp thở `a` từ `0.55 + 0.45 * sin(...)` (bị mờ đục xuống 0.1!) thành **`0.82 + 0.18 * Math.sin(time * 4.5)`**.
       - Nền pill: `classic ? 'rgba(90,58,26,0.82)' : 'rgba(255,159,67,0.22)'`, viền `1.5px` màu `P.accent`, chữ **`#ffffff`** với stroke `P.accentEdge` → **rõ nét 100% ở mọi khoảnh khắc!**
     - Nút `CHỌN MÀN` / `QUAY VỀ MENU`: dùng `drawPanelButton(r, label, primary ? P.accent : P.muted, primary ? P.accentEdge : P.mutedEdge, 13)` (đồng bộ hoàn toàn với Pause/Settings/Skin!).
- **Tiêu chí xong:** Ở `gfx.visualTheme = 'cosmos'`, menu thua là **bảng tím vũ trụ tối `#161028` viền sáng `#6a55a8`**, chữ trắng sắc nét; ở `classic`, vẫn là bảng kem vàng `#fdf5d8` đẹp đẽ!

#### Task `P9.2` — Đồng bộ `drawStoryCard()` (Thắng / Giới thiệu / Kết thúc) sang `uiPalette()`
- **File:** `assets/js/13_ui_draw.js` (dòng 1344–1460).
- **Code cũ (lỗi):**
  ```js
  var paper = clear;
  ctx.fillStyle = paper ? '#fdf5d8' : '#0d0a14';
  ctx.strokeStyle = paper ? '#c9b46a' : '#c99a4a';
  ```
- **Sửa thành:**
  ```js
  var P = uiPalette();
  var classic = gfx.visualTheme === 'classic';
  var paper = clear && classic;
  ctx.fillStyle = P.backdrop;
  ctx.fillRect(-20, -20, W + 40, H + 40);
  // Bóng đổ + thẻ panel dùng đúng palette hiện hành:
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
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
  ```
  - Cập nhật đường kẻ chia, nút `BẮT ĐẦU` / `MÀN TIẾP THEO` / `CHƠI LẠI` / `MENU CHÍNH` / các nút `DỄ`/`VỪA`/`KHÓ` chưa chọn (`rgba(255,255,255,0.06)` trên `cosmos`, `rgba(0,0,0,0.05)` trên `classic`) đều theo `P`!
- **Tiêu chí xong:** Thắng màn ở chế độ `cosmos` hiện thẻ **tím vũ trụ tối viền vàng `#ffd75e` + sao rực rỡ** — đồng bộ tuyệt đối 100%!

#### Task `P9.3` — Đồng bộ `drawLevelSelect()` sang `uiPalette()`
- **File:** `assets/js/13_ui_draw.js` (dòng 1166–1260).
- Thay `rgba(0,0,0,0.66)`, `#0d0a14`, `#c99a4a`, `#ffe9b0`, `#efe2c4` cứng bằng `P.backdrop`, `P.panelBg`, `P.panelBorder`, `P.accent`, `P.textPrimary`, `P.textSecondary` (vẫn giữ màu riêng của từng Chương `chapterColor(i)` cho vạch viền trái mỗi ô màn!).

#### Task `P9.4` — Đồng bộ khung ngoài & điều hướng `drawJournalPanel()` sang `uiPalette()`
- **File:** `assets/js/13_ui_draw.js` (dòng 1645–1708).
- Scrim nền dùng `P.backdrop`; tiêu đề dùng `P.accent`; nút `‹` / `›` dùng `P.muted`/`P.accent` theo `uiPalette()`; trên `cosmos` có thể giữ bìa da nâu cổ điển + viền ánh tím/vàng hài hoà với trang giấy bên trong.

#### Task `P9.5` — Audit toàn bộ màu nền cứng trong `assets/js/13_ui_draw.js`
- Chạy:
  ```bash
  cd /storage/emulated/0/Agents/Opencode/JupiterBird/flappy
  grep -nE "#fdf5d8|#fff7dd|#0d0a14|#c9b46a" assets/js/13_ui_draw.js
  ```
- Mọi kết quả còn lại **chỉ được phép** nằm trong nhánh `classic ? ... : ...` hoặc `paper ? ... : ...` (khi `classic === true`)!

---

### 5.2. PHASE 10 — Phanh đĩa xe có quán tính & giảm tốc Màn 28 (`V2R-06`, `V2R-07`)

> **Cảm giác người chơi mục tiêu:** Màn 28 (`Hàm Răng Khoá`) chậm lại đầm tay hơn (`1.02 → 0.82`); giữ `PHANH` **giảm tốc mạnh theo quán tính rồi mới dừng hẳn** (`~0.42s` giống phanh đĩa xe hơi!), thả ra tăng tốc mượt lại (`~0.50s`), có khói/tia lửa phanh + mũi chim hơi chúi nhẹ!

#### Task `P10.1` — Giảm tốc độ nền Màn 28
- **File:** `assets/js/04_story_data.js` (dòng 282, màn `Hàm Răng Khoá`, `STORY_LEVELS[27]`):
  - Đổi `speed: 1.02` → **`speed: 0.82`**.

#### Task `P10.2` — Vật lý `brakeFactor` mượt như phanh xe
- **File 1:** `assets/js/05_state.js` (ngay sau `brakeEnergy`):
  ```js
  var brakeFactor = 1; // 1 = chạy bình thường, 0 = dừng hẳn (giảm tốc mượt như phanh xe)
  var BRAKE_DECEL_TIME = 0.42; // giữ PHANH ~0.42s để dừng hẳn
  var BRAKE_ACCEL_TIME = 0.50; // thả PHANH ~0.50s để tăng tốc lại
  ```
- **File 2:** `assets/js/09_world.js` (ngay sau `brakeEnergy = 1;`):
  ```js
  brakeFactor = 1;
  ```
- **File 3:** `assets/js/15_update_main.js` (dòng 92–94, thay dòng `if (braking) worldSpeed = 0;`):
  ```js
    if (level && level.boss === 'jaw') {
      if (braking) {
        // Phanh đĩa xe: giảm mạnh ban đầu (cảm giác ăn phanh), rồi ghìm êm về 0.
        var decel = (2.6 + (1 - brakeFactor) * 1.4) / BRAKE_DECEL_TIME;
        brakeFactor = Math.max(0, brakeFactor - dt * Math.min(decel, 3.2) * (0.45 + 0.55 * brakeFactor));
        // Ép dừng sạch trong ~0.42s tránh trôi mãi ở 0.01
        if (brakeFactor < 0.03) brakeFactor = 0;
        // Dựng khói/tia lửa ma sát phanh khi đang hãm tốc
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
  ```
  *(Kiểm tra toán học tích phân nhanh: với `dt = 0.016s`, `brakeFactor` đi từ `1.0 → ~0.35` trong `0.15s`, `→ ~0.10` trong `0.28s`, và chạm `0` ở `~0.42s` — cảm giác **ăn phanh gắt đầu rồi đầm êm về đứng yên** cực kỳ thật tay!)*

#### Task `P10.3` — Phản hồi thị giác: mũi chim chúi nhẹ + vòng nhiệt nút `PHANH`
- **File 1:** `assets/js/11_render_world.js` (khi vẽ `drawBird(bird.x, bird.y, bird.rot, wing, stunned > 0)`):
  - Nếu `level && level.boss === 'jaw' && brakeFactor < 0.98`: cộng thêm góc chúi nhẹ **`(1 - brakeFactor) * (brakeHeld || brakeKeyHeld ? 0.14 : 0.04)`** (chỉ ảnh hưởng hiển thị, KHÔNG đổi vật lý rơi!).
- **File 2:** `assets/js/10_boss.js` (dòng ~2290–2310 nơi vẽ nút `PHANH`):
  - Hiển thị màu viền & tia nhiệt dựa trên mức ăn phanh `1 - brakeFactor` (vàng khi đang hãm → đỏ cam rực khi gần dừng hẳn / năng lượng thấp).

#### Task `P10.4` — Cập nhật test phanh Màn 28
- Tìm `grep -n "brake\|PHANH\|jaw" tests/smoke.js`: nếu có assert kiểm tra thế giới dừng ngay ở frame đầu khi giữ `PHANH`, đổi thành kiểm tra **`worldSpeed` giảm mạnh khi giữ `PHANH` trong 0.2s và về `0` sau `0.5s`**, rồi hồi tốc khi thả ra!

---

### 5.3. PHASE 11 — 10 Cơ chế gameplay mới rải rác 30 màn + Luật chơi trên thẻ chọn độ khó (`V2R-08 → V2R-18`)

#### 5.3.1. Bản đồ phân bổ cơ chế toàn bộ 30 màn Story

| Màn | Tên | Chương | Cơ chế đặc biệt (key) | Luật chơi hiển thị ở thẻ chọn độ khó |
|---|---|---|---|---|
| 1 | Cape Canaveral | I | *(thuần dễ học)* | — |
| 2 | Khoang Nhiên Liệu | I | *(thuần dễ học + vệ tinh nhẹ)* | — |
| 3 | **Callisto** | I | `lowGrav` | `Trọng lực yếu`: rơi chậm & lượn xa hơn 28% |
| 4 | **39 Giây Cuối** | I | `alarmStrobe` | `Báo động đỏ`: đếm ngược gấp gáp, 10s cuối nháy cảnh báo nhanh |
| 5 | **Sơ Tán** | I | `crosswind` | `Gió bão ngang`: luồng gió đổi chiều đẩy chim theo chu kỳ |
| 6 | **Xác Tàu Bỏ Hoang** | I | `blackout` | `Đèn pha khoang tối`: tầm nhìn hẹp trong hình nón ánh sáng |
| 7 | Khoang Lạc | II | *(thuần + săn kỷ vật)* | — |
| 8 | **Khoang Máy** | II | `driftPipes` | `Cột trượt nhịp`: khe hở dao động lên xuống theo chu kỳ |
| 9 | **Tín Hiệu Từ Europa** | II | `sonar` | `Sóng Sonar`: phát xung quét làm hiện chướng ngại vật phía trước |
| 10 | Buồng Khoa Học | II | *(thuần + săn kỷ vật)* | — |
| 11 | **Xác Đội Tìm Kiếm** | II | `sonar` | `Sóng Sonar`: quét rõ mảnh vỡ & thiên thạch trong sương mù |
| 12 | **Cánh Cổng Băng** | II | `lowGrav` | `Trọng lực yếu`: băng mỏng làm chim bay bổng & khó ghìm hơn |
| 13 | **Hầm Nhiên Liệu** | II | `driftPipes` | `Cột trượt nhịp`: ống máy rung chuyển theo nhịp động cơ |
| 14 | Buồng Lái | II | *(keys dồn dập)* | — |
| 15 | **Dấu Vết Đỏ** | III | `thermal` | `Dòng khí nhiệt`: cột khí ấm nâng nhẹ chim khi bay xuyên qua |
| 16 | **Vành Mây Sét** | III | `crosswind` | `Gió bão ngang`: gió sét thổi giật từng đợt có vệt gió báo trước |
| 17 | Tín Hiệu Từ Trái Đất | III | *(noPipes + satellite dày)* | — |
| 18 | **Khoang Ký Ức** | III | `invGravPulse` | `Đảo trọng lực`: có báo trước rồi đảo lực hút trong 2.2s |
| 19 | Hộp Đen Thứ Hai | III | *(noPipes + plasma/bolts)* | — |
| 20 | Mặt Trận Cuối | III | *(đại tiệc hazard)* | — |
| 21 | **Trang Xé Rời** | IV | `blackout` | `Đèn pha khoang tối`: chiếu sáng hình nón qua khoang cháy |
| 22 | **Giọng Còn Sót** | IV | `mirage` | `Ảo ảnh nhiễu`: bóng Keys mờ vô hại xuất hiện gây nhiễu |
| 23 | **Lối Xuống** | IV | `mirage` | `Ảo ảnh nhiễu`: phân biệt bóng Keys mờ với Keys thật đang săn |
| 24 | **Đáy Hố** | IV | **`rhythm` (Ba tiếng gõ!)** | **`Ba tiếng gõ`**: 2 tiếng báo → tiếng 3 sập đá! Vỗ đúng nhịp nhận khiên! |
| 25 | **Giao Kèo** | IV | `thermal` | `Dòng khí nhiệt`: luồng hơi nóng đáy hố đẩy bổng chim lên |
| 26 | **Khe Nứt Đỏ** | IV | `invGravPulse` | `Đảo trọng lực`: khe nứt hút ngược trong 2.2s (có mũi tên báo!) |
| 27 | **Vòng Thép** | IV | `ring` *(boss cũ)* | `Cổng thép 3D`: luồn đúng tâm vòng; chạm vành là tử nạn |
| 28 | **Hàm Răng Khoá** | IV | `jaw` *(nâng cấp phanh xe!)* | `Phanh đĩa`: giữ PHANH giảm tốc mượt rồi dừng chờ hàm mở |
| 29 | Lối Thoát Cuối | IV | *(noPipes nước rút)* | — |
| 30 | **Chìa Khóa Đỏ** | IV | `key` *(Boss cuối!)* | `Boss cuối`: né đòn lửa có khe hở & dẫn chìa vàng vào 3 ổ khoá |

#### Task `P11.1` — Khai báo `MECHANIC_HINTS` & helper `levelMechanicKey(cfg)` (`assets/js/04_story_data.js`)

```js
  var MECHANIC_HINTS = {
    lowGrav:      { icon: '🪶', title: 'Trọng lực yếu',       desc: 'Rơi chậm và lượn xa hơn 28%.' },
    alarmStrobe:  { icon: '🚨', title: 'Báo động đỏ',         desc: '10s cuối nháy cảnh báo tăng nhịp.' },
    crosswind:    { icon: '💨', title: 'Gió bão ngang',       desc: 'Gió đổi chiều đẩy nhẹ chim theo đợt.' },
    blackout:     { icon: '🔦', title: 'Đèn pha khoang tối',  desc: 'Tầm nhìn giới hạn trong nón đèn.' },
    driftPipes:   { icon: '↕',  title: 'Cột trượt nhịp',      desc: 'Khe cột trôi lên xuống theo sóng sin.' },
    sonar:        { icon: '📡', title: 'Sóng Sonar',          desc: 'Xung quét làm lộ vật cản phía trước.' },
    thermal:      { icon: '♨',  title: 'Dòng khí nhiệt',      desc: 'Cột khí ấm nâng nhẹ chim khi đi qua.' },
    invGravPulse: { icon: '⇅',  title: 'Đảo trọng lực',       desc: 'Có báo trước rồi đảo lực hút 2.2s.' },
    mirage:       { icon: '👻', title: 'Ảo ảnh nhiễu',        desc: 'Bóng Keys mờ là giả, Keys sáng là thật.' },
    rhythm:       { icon: '🔔', title: 'Ba tiếng gõ',         desc: 'Tiếng 3 sập đá! Vỗ đúng nhịp nhận khiên!' },
    ring:         { icon: '◎',  title: 'Cổng thép 3D',        desc: 'Luồn qua tâm vòng, chạm vành là thua.' },
    jaw:          { icon: '🛑', title: 'Phanh đĩa',           desc: 'Giữ PHANH hãm tốc mượt rồi dừng hẳn.' },
    key:          { icon: '🗝', title: 'Boss Chìa Khoá Đỏ',   desc: 'Dẫn chìa vàng vào ổ khoá, né khe lửa.' }
  };

  function levelMechanicKey(cfg) {
    if (!cfg) return null;
    if (cfg.boss === 'key') return 'key';
    if (cfg.boss === 'jaw') return 'jaw';
    if (cfg.boss === 'rings') return 'ring';
    if (cfg.rhythm) return 'rhythm';
    return cfg.mechanic || null;
  }
```
> **Nhớ thêm toàn bộ `title` & `desc` tiếng Việt trên vào `STRINGS.en` trong `assets/js/02_i18n.js`!**
> **Lưu ý an toàn font:** Nếu trên WebView cũ emoji có nguy cơ vẽ xấu, có thể thay bằng ký hiệu hình học/Unicode gọn như `◈`, `!`, `≈`, `◉`, `↕`, `◎`, `♨`, `⇅`, `◇`, `♪`, `○`, `■`, `✦` (hoặc vẽ icon nhỏ Canvas2D!). Khuyến nghị **không phụ thuộc emoji** để đồng bộ phong cách Cosmos!

#### Task `P11.2` — Hiển thị badge **luật chơi cơ chế đặc biệt** ngay trên thẻ chọn độ khó (`drawStoryCard()` + `storyCardLayout()`)
- **File:** `assets/js/13_ui_draw.js` (`storyCardLayout()` dòng ~1290–1340 và `drawStoryCard()` dòng ~1420–1455).
- **Thiết kế bố cục:**
  - Khi `c.kind === 'intro'` và `var mk = levelMechanicKey(L.cfg)` tồn tại:
    - Tính `hintLines = wrapText(tr(MECHANIC_HINTS[mk].desc), bw - 54, 8.5)` (tối đa 2 dòng).
    - Chiều cao hộp badge: `hintH = 22 + hintLines.length * 12`.
    - Cộng `hintH + 10` vào `L.bh`, đặt `L.mechRect = { x: bx + 18, y: L.by + 78 + lines.length * lh + 8, w: bw - 36, h: hintH }`.
    - Đẩy `diffY = L.mechRect.y + hintH + 22` và `L.start.y = diffY + 72`! (Kiểm tra `L.bh <= H - 24` để không bao giờ tràn màn nhỏ!)
  - Trong `drawStoryCard()`:
    - Vẽ hộp `L.mechRect` nền `P.panelInner` (trên `cosmos`: `rgba(110,85,200,0.16)`, viền `P.info` / `P.accent` `1.4px`).
    - Dòng 1: `tr('CƠ CHẾ:') + ' ' + tr(h.title)` màu `P.gold`, chữ đậm `9px`.
    - Dòng 2+: `hintLines` màu `P.textPrimary`, `8.5px`.
- **Tiêu chí xong:** Mở bất kỳ màn nào có cơ chế đặc biệt (như Màn 3, 24, 27, 28, 30) đều đọc được rõ ràng luật chơi ngay trên thẻ trước khi bấm `BẮT ĐẦU`!

#### Task `P11.3` — Gắn `mechanic: '...'` vào `STORY_LEVELS` (`assets/js/04_story_data.js`)
- Thêm đúng key vào các index (0-based):
  - `[2]` Màn 3: `mechanic: 'lowGrav'`
  - `[3]` Màn 4: `mechanic: 'alarmStrobe'`
  - `[4]` Màn 5: `mechanic: 'crosswind'`
  - `[5]` Màn 6: `mechanic: 'blackout'`
  - `[7]` Màn 8: `mechanic: 'driftPipes'`
  - `[8]` Màn 9: `mechanic: 'sonar'`
  - `[10]` Màn 11: `mechanic: 'sonar'`
  - `[11]` Màn 12: `mechanic: 'lowGrav'`
  - `[12]` Màn 13: `mechanic: 'driftPipes'`
  - `[14]` Màn 15: `mechanic: 'thermal'`
  - `[15]` Màn 16: `mechanic: 'crosswind'`
  - `[17]` Màn 18: `mechanic: 'invGravPulse'`
  - `[20]` Màn 21: `mechanic: 'blackout'`
  - `[21]` Màn 22: `mechanic: 'mirage'`
  - `[22]` Màn 23: `mechanic: 'mirage'`
  - `[23]` Màn 24: đã có `rhythm: true`!
  - `[24]` Màn 25: `mechanic: 'thermal'`
  - `[25]` Màn 26: `mechanic: 'invGravPulse'`
  - *(Màn 27, 28, 30 tự động lấy từ `boss: 'rings' | 'jaw' | 'key'`!)*

#### Task `P11.4` — Lập trình chi tiết 10 cơ chế gameplay (gọn, sạch, 60 FPS!)
- **State mới** trong `assets/js/05_state.js` (reset hết trong `startGame()` ở `09_world.js`!):
  ```js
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
  var mirageKeys = [];         // Màn 22/23: bóng Keys ảo ảnh vô hại
  ```
- **Triển khai từng cơ chế ngắn gọn, chuẩn xác:**
  1. **`lowGrav` (Màn 3, 12):** Nhân trọng lực `GRAVITY * 0.72` (và lực vỗ `FLAP * 0.88` cho không bị bay chạm trần quá dễ!).
  2. **`alarmStrobe` (Màn 4):** Trong 10s cuối (`levelTimer <= 10`), viền màn hình chớp đỏ theo nhịp tăng dần + phát tiếng cảnh báo nhẹ mỗi giây!
  3. **`crosswind` (Màn 5, 16):** Đổi `windDir = Math.sin(time * 0.55) >= 0 ? 1 : -1`; tác dụng lực gió đứng/ngang nhẹ lên tốc độ trôi của `bird.y` hoặc tốc độ thế giới `±14%` + vẽ **vệt gió mảnh** nghiêng bay theo chiều gió!
  4. **`blackout` (Màn 6, 21):** Phủ lớp bóng tối `rgba(6,4,16,0.62)` lên thế giới và **tạo vùng sáng đèn pha hình nón** phát ra từ trước mặt chim (dùng `RadialGradient` sáng ở giữa + trong suốt thay vì `destination-out` trên main canvas để tránh xóa nhầm nền WebView — hoặc vẽ trực tiếp 1 radial scrim tối xung quanh chim: trong `r=75px` alpha `0`, ngoài `r=210px` alpha `0.68`!).
  5. **`sonar` (Màn 9, 11):** Phủ sương xanh tối nhẹ `0.48` phía bên phải `bird.x + 115`; mỗi `1.7s` phát 1 **vòng sóng sonar cyan** nở rộng từ chim (`r: 18 → 340px`), khi mép sóng đi qua vật cản thì bừng viền phát sáng sáng rõ trong `0.9s`!
  6. **`driftPipes` (Màn 8, 13):** Khi cập nhật `pipes`, mỗi cột có `p.baseGapY` và dịch mượt `p.gapY = p.baseGapY + Math.sin(time * 1.65 + p.x * 0.01) * 32` (giữ kẹp an toàn trong `[110, FLOOR - 110]`).
  7. **`thermal` (Màn 15, 25):** Spawn 1–2 cột khí nhiệt thẳng đứng (rộng `62px`, vẽ dải hạt hơi nóng bay lên mờ màu cam-vàng) trôi theo thế giới; khi `bird.x` nằm trong cột, cộng lực nâng `bird.vy -= 420 * dt` (tạo cảm giác lướt nhiệt cực sướng!).
  8. **`invGravPulse` (Màn 18, 26):** Chu kỳ `11s`: `0..7.6s` bình thường (`'off'`), `7.6..8.8s` cảnh báo (`'warn'` + hiện mũi tên `⇅` trên đầu chim + tiếng báo), `8.8..11.0s` đảo nhẹ trọng lực (`'on'`: `bird.vy -= GRAVITY * 1.35 * dt` — cảm giác bay ngược kiểm soát được bằng tap nhẹ hạ xuống, hoặc trọng lực ngược `-0.55 * GRAVITY` để **không làm người chơi chết oan**!). *Khuyến nghị chắc chắn cho AI yếu: ở pha `'on'`, đảo `gravity` thành `-0.48 * GRAVITY` và tap vẫn đẩy lên/ổn định nhẹ — luôn ghi rõ hướng trên màn hình!*
  9. **`mirage` (Màn 22, 23):** Mỗi `3.5s` spawn 1 bóng Keys mờ (`alpha = 0.28 + 0.14 * sin(...)`, viền tím nhiễu nhẹ, rung ngang nhẹ) trôi ngang từ phải sang trái — **0 sát thương, chỉ làm hồi hộp tâm lý**! Khi đến gần chim, nó vỡ tan thành hạt bụi tím.
  10. **`rhythm` — "Ba tiếng gõ" (Màn 24 `Đáy Hố` — ĐÃ CHỐT với user!):**
      - Thay đoạn cũ trong `assets/js/15_update_main.js:63–72` bằng:
        ```js
        if (mode === 'story' && level && level.rhythm && state === 'play' && introDone()) {
          var prevT = knockCycleT;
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
              spawnHazard(W + 46, clamp(rockY, 85, FLOOR - 85), 'meteor');
            }
          }
        }
        ```
      - **Hook thưởng kỹ năng khi vỗ cánh (`flap()` trong `assets/js/14_input.js` hoặc `09_world.js`):**
        ```js
        if (mode === 'story' && level && level.rhythm && state === 'play' && introDone()) {
          if (Math.abs(knockCycleT - 0.72) <= 0.16 && knockLastBonusCycle !== knockCycleCount) {
            knockLastBonusCycle = knockCycleCount;
            knockShieldUntil = time + 2.5; // +1 khiên sóng âm miễn 1 va đá vụn!
            sfxRingCombo(2);
            spawnBurst(bird.x, bird.y, '#7ee8ff', tr('NHỊP CHUẨN!'));
            showToast(tr('NHỊP CHUẨN! +KHIÊN'), '#7ee8ff');
          }
        }
        ```
      - **Chặn sát thương đá vụn khi còn `knockShieldUntil > time`:** trong `hitHazard()` (`09_world.js`), nếu `knockShieldUntil > time && (h.type === 'meteor' || h.type === 'shards')`, tiêu hao `knockShieldUntil = 0`, phá viên đá + `spawnBurst` cyan + `shakeScreen(0.18)` + miễn hoàn toàn sát thương!
      - **Hiển thị trực quan trong `10_boss.js` (cạnh dòng `2312` cũ):** vẽ **vòng tròn nhịp đồng tâm thu nhỏ dần về `bird`** từ `0.0s → 0.72s` (trắng → cam → cyan đúng cửa sổ `0.56..0.88s` để người chơi bấm **100% theo cảm giác thị giác lẫn âm thanh**!), 3 chấm nhịp nhỏ dưới thanh tiến độ (`● ● ●`), và vòng khiên sóng âm cyan quanh chim khi `knockShieldUntil > time`!

#### Task `P11.5` — Kiểm tra Test & Bổ sung `STRINGS.en` cho toàn bộ Phần 5
- Bổ sung vào `STRINGS.en` (`assets/js/02_i18n.js`) các chuỗi mới:
  - `"CƠ CHẾ:"`, `"NHỊP CHUẨN!"`, `"NHỊP CHUẨN! +KHIÊN"`
  - Tất cả 13 cặp `title` & `desc` trong `MECHANIC_HINTS` ở Task `P11.1`!
- Thêm các assert tự động vào `tests/audit_suite.js` (hoặc `tests/smoke.js`):
  1. `gfx.visualTheme === 'cosmos'` → `drawDeadPanel()` KHÔNG vẽ màu nền `#fdf5d8`.
  2. `gfx.visualTheme === 'cosmos'` → `drawStoryCard()` khi `clear` KHÔNG vẽ màu nền `#fdf5d8`.
  3. Màn 28 (`STORY_LEVELS[27].speed === 0.82`); giữ phanh 1 frame `brakeFactor` **chưa bằng 0** (có quán tính!), giữ 0.5s thì `brakeFactor === 0`.
  4. Màn 24 (`rhythm`): `knockCycleT` tiến qua `0.72s` kích hoạt tiếng thứ 3; vỗ cánh đúng lúc `knockCycleT === 0.72` cấp `knockShieldUntil > time`.
  5. Mọi màn trong `STORY_LEVELS` có `levelMechanicKey(cfg)` đều tồn tại entry trong `MECHANIC_HINTS` và hiện chữ luật chơi trên thẻ `intro`.
- Chạy xác nhận cuối cùng:
  ```bash
  cd /storage/emulated/0/Agents/Opencode/JupiterBird/flappy
  node tests/smoke.js && node tests/i18n.js && node tests/audit_suite.js
  ```
- Chạy `./build.sh` và xác nhận `versionName=2.0`, `versionCode=4`!

---

### 5.4. Ma trận QA bổ sung (cộng thêm vào mục 4.5)

- [ ] 21. Chế độ UI **`cosmos`**: thua ván hiện bảng **tím vũ trụ tối `#161028`**, nút `CHẠM ĐỂ CHƠI LẠI` **rõ nét ở mọi frame**, thắng màn Story hiện thẻ **tím vũ trụ viền vàng** (0 còn sót thẻ kem giấy vàng `#fdf5d8`!).
- [ ] 22. Chế độ UI **`classic`**: menu thua/thắng/chọn màn vẫn giữ đúng tông giấy kem cổ điển đẹp đẽ.
- [ ] 23. **Màn 28 (`Hàm Răng Khoá`)**: tốc độ nền chậm rõ (`0.82`); bấm giữ `PHANH` **giảm tốc mạnh có quán tính rồi dừng hẳn (~0.42s)** kèm khói/tia lửa phanh và mũi chim hơi chúi nhẹ; thả ra tăng tốc mượt lại (~0.50s).
- [ ] 24. **Màn 24 (`Đáy Hố` — Ba tiếng gõ)**: nghe rõ nhịp `cộc – cộc – BÙM!`, vòng tròn nhịp thu nhỏ đúng tiếng thứ 3, vỗ cánh trúng nhịp bật **`NHỊP CHUẨN! +KHIÊN`** đỡ được 1 viên đá vụn!
- [ ] 25. **10 cơ chế rải rác 30 màn**: kiểm tra ngẫu nhiên Màn 3 (`lowGrav`), Màn 5 (`crosswind`), Màn 6 (`blackout`), Màn 8 (`driftPipes`), Màn 9 (`sonar`), Màn 15 (`thermal`), Màn 18 (`invGravPulse`), Màn 22 (`mirage`), Màn 24 (`rhythm`) — đều có **badge luật chơi** ngay trên thẻ chọn độ khó và chạy mượt không lỗi!
- [ ] 26. **Kiểm tra phiên bản**: `version.json`, `CURRENT_VERSION`, và `build/unsigned.apk` đều giữ đúng **`2.0` (`versionCode: 4`)**!
