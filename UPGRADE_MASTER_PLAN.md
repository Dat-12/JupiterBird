# JUPITER BIRD 2011 — KẾ HOẠCH ĐẠI TU ĐỒ HOẠ ĐIỆN ẢNH, 32 SKIN & HÀM RĂNG MÀN 28 (v2.0-rev2)

> **TÀI LIỆU DUY NHẤT (Single Source of Truth)** — Ghi đè toàn bộ kế hoạch cũ (`v2.0-rev1`, đã commit xong tại `d395d63`).  
> **Phiên bản giữ nguyên:** `version: "2.0"` / `versionCode: 4` (KHÔNG bump lên `2.1` hay `3.0`).  
> **Đối tượng thực thi:** AI lập trình yếu hơn — mọi file, tên hàm, số dòng, hằng số, quy tắc an toàn và code mẫu đều đã được kiểm chứng trực tiếp trên repo tại commit `d395d63`. **Làm đúng tuần tự từ `P0.1 → P7.4`, không bỏ bước, không tự chế thêm.**

---

## PHẦN 0: SỔ TAY VẬN HÀNH CHO AI THỰC THI

### 0.1 Bối cảnh repo hiện tại
- **Thư mục làm việc:** `/storage/emulated/0/Agents/Opencode/JupiterBird/flappy` (**`.git` nằm bên trong `flappy/`**, KHÔNG phải thư mục cha).
- **Commit nền:** `d395d63 chore(rebuild): sync built assets into repo (v2.0/versionCode 4, Phase 10-11)`.
- **Cấu trúc:** Không dùng npm/bundler. Game chạy từ `assets/css/style.css` + **16 file JS** nạp theo thứ tự số trong `assets/js/`:
  - `01_config.js` (680 dòng): canvas, `skins`, `SKIN_ACCENT`, `gfx`, `UI_THEME`, `uiPalette()`
  - `02_i18n.js` (682 dòng): `STRINGS.en`, `SKIN_PRICES`
  - `03_storage.js`: save/load localStorage
  - `04_story_data.js` (422 dòng): `SKIN_TIERS`, `SKIN_TIER`, `SKIN_ORDER`, `SKIN_NAMES`, `SKIN_INFO`, `DIFFICULTIES`, `STORY_LEVELS`, `MECHANIC_HINTS`, `levelMechanicKey()`
  - `05_state.js` (201 dòng): toàn bộ biến trạng thái & cooldown skin
  - `06_audio.js`: WebAudio + mixer
  - `07_layers.js` (881 dòng): `resize()`, `buildGlowSprites()`, `drawGlow()`, `makeLayer()`, `drawStoryBackground()`, `drawStoryBackgroundArt()`, `drawCameo()`
  - `08_fx.js` (988 dòng): `crumbPool`, `SKIN_FX`, `TRAIL_SKINS`, `TRAIL_COLORS`, `skinGlow()`, `drawMechanicFx()`, `drawElectricArc()`, `drawLitPolygon()`
  - `09_world.js` (1007 dòng): `resetChase()`, `flap()`, `birdR()`, `spawnHazard()`, `grantPower()`, `collectPowerups()`, `updateCoins()`, `updateHazards()`, `applyHazardEffects()`, `hitsHazard()`, `hitPipe()`
  - `10_boss.js` (2378 dòng): Boss 30 Chìa Khoá Đỏ, `drawRedThing()`, `bossPhase2Announced`
  - `11_render_world.js` (3707 dòng): `drawSky()`, `drawSkyLive()`, `drawMoon()`, `drawGreatRedSpot()`, `drawCloud()`, `drawHills()`, `drawPipeBody()`, `drawPipeCap()`, `drawGroundArt()`, `drawPowerup()`, `drawCoin()`, `drawHazard()`, `drawKeyMonster()`, `drawBirdBody()`, `drawBirdWing()`, `drawBird()`, `drawCinematicPass()`, `render()`
  - `12_ui_layout.js`, `13_ui_draw.js`, `14_input.js`, `15_update_main.js`, `99_boot.js`
- **Build APK:** `./build.sh` tự đồng bộ `assets/` → `android/android_asset/` và đóng gói APK.
- **Môi trường:** Android Termux (`bash`). File tạm chỉ dùng `$TMPDIR`, **KHÔNG** dùng `/tmp`, **KHÔNG** dùng `sudo`.

### 0.2 10 Luật tuyệt đối (vi phạm = hỏng game / fail test)
1. **KHÔNG** tăng `version` hoặc `versionCode` (giữ `2.0` / `4` trong `version.json`, `CURRENT_VERSION`, `AndroidManifest.xml`).
2. **KHÔNG** tách, gộp, đổi tên file JS/CSS hoặc cài thêm thư viện npm/CDN.
3. **KHÔNG** dùng `ctx.filter`, `ctx.roundRect`, `ctx.createConicGradient` (lỗi trên WebView Android cũ và mock canvas trong `tests/`). Dùng helper `rr(x, y, w, h, r)` sẵn có.
4. **KHÔNG** dùng `ctx.shadowBlur` / `ctx.shadowColor` trong vòng lặp render (rất lag trên WebView). Dùng `drawGlow(name, x, y, r, alpha)` từ `glowSprites`.
5. **Mọi text tiếng Việt mới** trong `SKIN_INFO`, `MECHANIC_HINTS`, `showToast()`, `spawnBurst()` **BẮT BUỘC** thêm bản dịch vào `STRINGS.en` trong `assets/js/02_i18n.js`.
6. **Không hardcode màu classic** (`#fdf5d8`, `#fff7dd`, `#0d0a14`, `#c9b46a`) ngoài nhánh ternary có chữ `classic`/`paper` trên **cùng dòng** trong `13_ui_draw.js` (test `audit_suite.js` mục `1b` sẽ chặn!).
7. **Không tạo cấp phát rác (`new`/object/array lớn)** trong `render()` hoặc `frame()` mỗi khung hình. Dùng cache gradient, mảng hằng, và pool sẵn có (`crumbPool`, `trailPool`).
8. **Không chạm vào các file bảo vệ:** `keys/flappy.keystore`, `sdk/android.jar`, `assets/keys_alert.mp3`, `../opencode_forward.js`.
9. **Không `git push` hay tạo GitHub Release** khi user chưa cho phép trực tiếp.
10. **Giữ pass 100% 3 bộ test sau mỗi Phase:** `node tests/smoke.js && node tests/i18n.js && node tests/audit_suite.js`.

### 0.3 10 Bẫy chí mạng phải tránh
1. **Bẫy `storyBgLayers` đóng băng animation (`07_layers.js:245-256`):** Hiện tại `drawStoryBackgroundArt(th)` được cache **1 lần** thành ảnh tĩnh nhưng bên trong lại chứa `Math.sin(time * ...)`, `groundScroll`, lửa tên lửa `pad`, đèn `alarm`, mưa/sét `storm`, mắt `deep`, màn hình `bridge`, hạt bụi & cực quang! **Phải tách phần động sang `drawStoryBackgroundLive(th)` vẽ sau `ctx.drawImage(layer, ...)` mỗi frame.**
2. **Bẫy `pipeLayers` / `groundLayers` cache:** `drawPipeBody`, `drawPipeCap`, `drawGroundArt` chỉ được gọi lại khi `buildLayers()` / `resize()` chạy — **KHÔNG** nhúng animation phụ thuộc `time` vào chúng; mọi hiệu ứng động của ống (đèn chạy, tia lửa, phản xạ nhịp thở) phải vẽ trong `drawPipes()` hoặc hàm riêng gọi mỗi frame.
3. **Bẫy `birdLayer` / `birdDizzyLayer` cache:** `drawBirdBody()` được render vào ảnh cache `96×96` (tâm tại `48,48`, tương ứng `(0,0)`). Vẽ hình lớn hơn bán kính `~32px` sẽ bị cắt viền! Mọi hào quang xoay, tia điện, vòng quỹ đạo, đốm lửa chuyển động phải vẽ trong `skinGlow()` (live trên `render()`).
4. **Bẫy `birdLayer` bị stale khi đổi skin:** Luôn giữ nguyên cơ chế `rebuildBirdLayer()` khi đổi skin (không xoá lời gọi).
5. **Bẫy `drawKeyMonster()` có `ctx.shadowBlur = 6` (`11_render_world.js:1766`):** Phải xoá hoàn toàn `shadowBlur`/`shadowColor` và thay bằng `drawGlow('dangerRed', ...)`.
6. **Bẫy biến cooldown skin không được reset:** Mọi biến mới thêm trong `05_state.js` (`novaPipeCount`, `novaTimer`, `nebulaAuraUntil`, `jupiterShardsLeft`, `celestialRecharged`, ...) **BẮT BUỘC** reset về `0`/`false`/`2` bên trong `resetChase()` ở `09_world.js`.
7. **Bẫy `supernova` quay lại kiểu "chặn đòn / hồi sinh":** TUYỆT ĐỐI KHÔNG cho `supernova` chặn va chạm, cho bất tử khi bị đánh, hay hồi sinh — đó là lãnh thổ riêng của `robot` / `phoenix` / `voidwalker` / `celestial`. `supernova` là skin **TẤN CÔNG theo nhịp** (đủ 8 cột hoặc 20s tự nổ quét sạch đạn/thiên thạch & choáng Keys).
8. **Bẫy Hàm Răng Màn 28 (`audit_suite.js:404-407`):** Test truyền trực tiếp `{ type: 'jaw', ..., r: 58 }` vào `lethalHit()`. Do đó **KHÔNG** hardcode hằng số `87` trong `hitsHazard()`; luôn tính hitbox từ `h.r` động! Chỉ scale `h.r` tại `spawnHazard()` trong `09_world.js`.
9. **Bẫy test `smoke.js` & `audit_suite.js`:** Khi đổi skill của `supernova`, `voidwalker`, `glacier`, `cobalt`, `diver`, `solar`, `nebula`, `nonla`, nhớ kiểm tra xem có assertion cũ trong `tests/smoke.js` hay `tests/audit_suite.js` đang test giá trị cũ không rồi cập nhật tương ứng.
10. **Bẫy `gfx.glow === 0` / `gfx.bgDetail === 0`:** Mọi lớp ánh sáng mới (`drawCinematicPass`, god rays, bloom, `skinGlow`) phải tôn trọng `gfx.glow` và `gfx.bgDetail` để máy yếu preset `ultra_low` vẫn chạy mượt 30+ FPS không crash.

### 0.4 Quy trình 5 bước cho MỖI task
1. **Đọc đúng đoạn code** (đúng dòng ghi trong task, không đoán).
2. **Viết chỉnh sửa nhỏ gọn** đúng phạm vi task, không reformat toàn file.
3. **Kiểm tra cú pháp / mock-safe** (không dùng API cấm ở 0.2).
4. **Chạy test:** `node tests/smoke.js && node tests/i18n.js && node tests/audit_suite.js`.
5. **Tick `[x]` trong Checklist 0.5** và `git commit` cuối mỗi Phase (ghi rõ `feat(rev2-pX): ...`).

### 0.5 Checklist tiến độ tổng thể
- [x] `P0.1` Backup `assets/`, `tests/`, `version.json`, `build.sh` vào `$TMPDIR/jb_rev2_backup`
- [x] `P0.2` Chạy 3 test nền xác nhận PASS tại commit `d395d63`
- [x] `P0.3` Kiểm tra `git status --short` sạch
- [x] `P1.1` Mở rộng `glowSprites` thêm `violet`, `gold`, `amber` (`07_layers.js`)
- [x] `P1.2` Tách `drawStoryBackgroundArt()` (tĩnh) & `drawStoryBackgroundLive()` (động) cho cả 9 theme Story (`07_layers.js`)
- [x] `P1.3` Đại tu `drawSky()`, `drawSkyLive()`, `drawMoon()`, `drawGreatRedSpot()` (`11_render_world.js`)
- [x] `P1.4` Đại tu `drawCloud()`, `drawHills()` — mây khối 3 tầng có rim light + đồi khí quyển parallax (`11_render_world.js`)
- [x] `P2.1` Đại tu `drawPipeBody()`, `drawPipeCap()`, `drawPipes()` — thép rèn/đèn cảnh báo/bóng tiếp xúc/phản chiếu động (`11_render_world.js`)
- [x] `P2.2` Đại tu `drawGroundArt()` — kết cấu 3 lớp có chiều sâu & phản xạ ánh trời (`11_render_world.js`)
- [x] `P2.3` Đại tu `drawKeyMonster()` — xoá `shadowBlur`, vàng rèn cổ + ổ mắt sâu + glow (`11_render_world.js`)
- [x] `P2.4` Đại tu `drawPowerup()`, `drawCoin()` — ngọc năng lượng nhiều mặt + đồng xu xoay lấp lánh (`11_render_world.js`)
- [x] `P2.5` Đại tu `drawCinematicPass()` + lớp hạt tiền cảnh + god rays trong `render()` (`11_render_world.js`)
- [x] `P3.1` Scale bán kính hàm răng Màn 28 theo độ khó: `easy 1.0× (58)`, `normal 1.25× (72)`, `hard 1.5× (87)` (`09_world.js`)
- [x] `P3.2` Phóng to & vẽ lại răng nanh công nghiệp to dày so le + piston/lò nung uy lực hơn (`11_render_world.js`)
- [x] `P3.3` Đồng bộ `MECHANIC_HINTS.jaw` + `STRINGS.en` (`04_story_data.js`, `02_i18n.js`)
- [x] `P4.1` Vẽ lại toàn bộ **16 skin mới** (xoá kiểu sticker; dáng riêng cho `paperplane`, `supernova`, `voidwalker`, `nebula`, `celestial`...) (`11_render_world.js`)
- [x] `P4.2` Đánh bóng thêm chi tiết & rim light cho **16 skin cũ** (`11_render_world.js`)
- [x] `P4.3` Nâng cấp `drawBird()` lửa đẩy riêng theo skin & `drawBirdWing()` cánh dáng riêng (`11_render_world.js`)
- [x] `P4.4` Bổ sung `skinGlow()` live effect cho **cả 16 skin mới** + chỉnh `SKIN_FX` / `TRAIL_COLORS` (`08_fx.js`)
- [x] `P5.1` Thêm/reset biến trạng thái skill mới trong `05_state.js` & `09_world.js:resetChase()`
- [x] `P5.2` Cài đặt bộ skill độc nhất & cân bằng cho cả **32 skin** (`09_world.js`, `15_update_main.js`, `10_boss.js`)
- [x] `P5.3` Xoá logic OP cũ của `supernova` (chặn đòn 18s) & thay bằng **Nổ Nhịp tấn công mỗi 8 cột / 20s**
- [x] `P5.4` Cập nhật `SKIN_INFO` (`04_story_data.js`) & `STRINGS.en` (`02_i18n.js`) cho toàn bộ 32 skin
- [x] `P5.5` Vẽ vòng sạc `supernova` / khiên `celestial` / hào quang `nebula` quanh chim trong `drawBird()` / `skinGlow()`
- [x] `P6.1` Cập nhật & bổ sung test trong `tests/smoke.js`, `tests/audit_suite.js`, `tests/i18n.js`
- [x] `P6.2` Chạy full 3 suite PASS 100%
- [x] `P6.3` Quét regex kiểm tra sạch `shadowBlur` trong render loop, `ctx.filter`, `roundRect`, `createConicGradient`
- [x] `P7.1` Xác nhận `version.json` vẫn là `2.0` / `versionCode: 4`
- [x] `P7.2` Chạy `./build.sh` và xác nhận APK đóng gói thành công
- [x] `P7.3` Kiểm tra `git status` & `git diff --stat`
- [x] `P7.4` Báo cáo tổng kết (KHÔNG `git push`)

---

## PHẦN 1: CHẨN ĐOÁN GỐC RỄ (TẠI SAO v2.0-rev1 CHƯA ĐẠT)

| Phản ánh của user | Bằng chứng thực tế trong repo (`d395d63`) | Hậu quả |
|---|---|---|
| Đồ hoạ tổng thể gần như chẳng đổi so với trước, kém xa hazard mới | `07_layers.js:245-256` cache **cả animation** (`time`, `groundScroll`) vào ảnh tĩnh `storyBgLayers`; `drawCloud()` chỉ là 3 hình elip mờ; `drawHills()` là cung tròn `ctx.arc` phẳng; `drawCinematicPass()` chỉ là 1 vignette 26%; `drawKeyMonster()` còn dùng `shadowBlur = 6` (`11_render_world.js:1766`). | Nền đứng im như ảnh JPEG cũ, ống/đất/chìa khoá trông phẳng & nhựa khi đặt cạnh hazard mới. |
| 16 skin mới xấu, kiểu "dán sticker", `supernova` xấu | `11_render_world.js:2689-3038` vẽ 16 skin mới bằng 4–8 nét đơn giản trên cùng dáng trứng (`supernova` chỉ là 1 ngôi sao vàng 5 cánh dán lên trán!). `08_fx.js:203-325` (`skinGlow()`) **không có 1 dòng nào** cho 16 skin mới! `drawBird()` (`11_render_world.js:3424-3428`) không có màu lửa đẩy cho 16 skin mới! | Skin đắt 2.000–3.200 xu trông rẻ tiền hơn cả skin 240 xu cũ (`nonla`, `phoenix`). |
| Skill nhiều skin na ná nhau | `robot`/`celestial`/`supernova`/`voidwalker` đều chặn va chạm; `ring`/`nebula` đều hút xu; `solar`/`nebula`/`crimson`/`neon` đều tăng xu; `galileo`/`nebula` đều tăng thời gian buff; `nonla`/`glacier` đều giảm stun; `whale`/`magma` đều phá đá/thiên thạch; `scout`/`voidwalker` đều giảm hitbox. | Người chơi không có lý do rõ ràng để sưu tập hoặc đổi skin. |
| `supernova` (Đỏ) quá OP, mạnh hơn cả `phoenix` (Tím) | `09_world.js:942-959`: `supernova` chặn MỌI va chạm mỗi **18s vô hạn**, đẩy lùi Keys `+65px`, xoá đạn trong `110px`, cho `0.9s` bất tử! Trong khi `phoenix` chỉ cứu 1 lần/ván, `celestial` chỉ 1 khiên/ván, `voidwalker` 20s không đẩy lùi. | Phá vỡ hoàn toàn bậc hiếm Đỏ < Tím. |
| Hàm răng Màn 28 nhỏ quá | `09_world.js:429` cố định `h.r = 58` cho mọi độ khó; `11_render_world.js:1544-1565` vẽ răng nanh chỉ rộng `±5px` và cao `10.5px` (chỉ bằng 18% bán kính hàm!). | Trông hiền, thiếu cảm giác boss cơ khí đáng sợ ở Màn 28. |

---

## PHẦN 2: THIẾT KẾ MỤC TIÊU

### 2.1 Bảng `glowSprites` mở rộng (`07_layers.js`)
Thêm 3 sprite phát sáng mềm (0 chi phí CPU runtime, KHÔNG `shadowBlur`):
- `fire`, `ember`, `cyan`, `green`, `dangerRed` (giữ nguyên)
- **MỚI `violet`:** `[[0,'rgba(240,205,255,0.95)'], [0.42,'rgba(170,95,255,0.58)'], [1,'rgba(85,20,160,0)']]`
- **MỚI `gold`:** `[[0,'rgba(255,250,210,1)'], [0.4,'rgba(255,205,85,0.62)'], [1,'rgba(220,130,20,0)']]`
- **MỚI `amber`:** `[[0,'rgba(255,230,175,0.9)'], [0.5,'rgba(245,145,65,0.45)'], [1,'rgba(180,60,20,0)']]`

### 2.2 Bảng thiết kế lại toàn bộ 32 SKIN (6 bậc màu — KHÔNG TRÙNG SKILL)

> **Quy tắc giá:** Giữ nguyên thang giá `SKIN_PRICES` hiện tại (`0 → 3,200 xu`) trong `02_i18n.js`.  
> **Quy tắc bậc:**  
> - **Xám (6):** thuần thẩm mỹ, KHÔNG skill.  
> - **Xanh lá (6):** 1 tiện ích nhẹ, riêng biệt.  
> - **Xanh dương (6):** 1 cơ chế điều khiển/hỗ trợ độc nhất.  
> - **Vàng (5):** 1 cơ chế chủ động/đặc trưng có nhịp.  
> - **Đỏ (5):** mạnh, tạo lối chơi riêng **nhưng có trần/đánh đổi rõ** (KHÔNG vượt Tím).  
> - **Tím (4):** đỉnh cao thực sự, mỗi skin giữ 1 "đặc quyền tối thượng" không ai trùng.

| # | Bậc | Key | Tên | Giá | Tạo hình mới (không sticker!) | Skill DUY NHẤT (0 trùng lặp) |
|---|---|---|---|---:|---|---|
| 1 | Xám | `default` | Mặc định | 0 | Phi hành gia Odyssey 9 trau chuốt: kính mũ phản xạ 2 lớp, viền jetpack thép | Không (thuần thẩm mỹ) |
| 2 | Xám | `retro` | Cổ điển | 60 | Kính phi công đồng thau + khăn đỏ tung bay động | Không (thuần thẩm mỹ) |
| 3 | Xám | `pink` | Hồng | 90 | Nơ lụa sakura trên đỉnh + má hồng mịn + viền cánh hoa | Không (thuần thẩm mỹ) |
| 4 | Xám | `blackbird` | Chim đen | 110 | Mào quạ góc cạnh + vỏ đen bóng phản xạ lam-vàng | Không (thuần thẩm mỹ) |
| 5 | Xám | `vest` | Vest | 130 | Cổ áo tuxedo + nơ vàng + kính một mắt + khăn túi | Không (thuần thẩm mỹ) |
| 6 | Xám | `paperplane` | Chim Giấy | 150 | **Dáng máy bay giấy origami thật** (mũi tam giác sắc, nếp gấp sáng-tối, đuôi vây giấy — che/thay dáng bầu dục!) | Không (thuần thẩm mỹ) |
| 7 | Lá | `neon` | Neon | 210 | Kính visor cyber + mạch neon xanh-hồng sáng viền | **Combo vòng:** luồn vòng liên tiếp x2+ thưởng **+2 xu** phụ thêm |
| 8 | Lá | `nonla` | Nón lá | 240 | Nón lá đan nan tre tinh xảo + cờ đỏ sao vàng tung bay | **Tĩnh tâm:** giảm **40% thời gian choáng** (`stunned`) |
| 9 | Lá | `redeyes` | Mắt đỏ | 270 | Mặt nạ cú đêm rạn nứt + đồng tử đỏ rực dạng khe dọc | **Thị giác săn:** **+20% tầm nhặt** power-up (31.2px) & vòng dẫn hướng mờ |
| 10 | Lá | `moss` | Rêu Europa | 290 | Vỏ đá rêu phát quang + bào tử xanh ngọc + mầm lá 3 cánh | **Cánh nhẹ:** giảm **12% trọng lực rơi** khi `vy > 0` |
| 11 | Lá | `jade` | Ngọc Bích | 320 | Vỏ ngọc bích trong mờ có ánh quét + tua rua vàng | **Lộc ống:** mỗi **10 cột** vượt qua cộng **+3 xu** |
| 12 | Lá | `scout` | Trinh Sát | 350 | Mũ trinh sát + ống kính kép đo xa + ăng-ten beacon | **Thân gọn (DUY NHẤT):** hitbox chim nhỏ hơn **10%** |
| 13 | Lam | `banhmi` | Bánh Mì | 480 | Ổ bánh mì vàng rộm có khứa vỏ + vừng + lá ngò xanh | **Thoát hiểm:** sau choáng thêm **+0.7s bất tử** & **Keys đuổi chậm 35%** khi đang bị choáng |
| 14 | Lam | `ufo` | Đĩa Bay | 540 | **Thân đĩa kim loại rộng** + vòm kính cầu vồng + đèn chạy vòng quanh | **Ra-đa 190px:** cảnh báo mối nguy + vạch tia quỹ đạo sớm |
| 15 | Lam | `ring` | Vành Đai | 600 | **Vành Sao Thổ 3D nghiêng** ôm trước & sau thân + bụi băng | **Hấp dẫn xu (DUY NHẤT):** hút xu thụ động trong **120px** |
| 16 | Lam | `glacier` | Băng Hà | 640 | Giáp băng tinh thể vát cạnh + chỏm nhũ băng + hơi sương lạnh | **Hơi sương đóng băng:** nhặt power-up hoặc luồn tâm vòng **làm chậm nguy hiểm 1.2s** |
| 17 | Lam | `cobalt` | Tia Chớp Lam | 670 | Mào lôi điện kép + lõi tụ điện ngực + cánh tia sắc | **Sạc phản lực:** nhặt power-up hồi **+30% phanh** & đẩy Keys lùi **+14px** |
| 18 | Lam | `diver` | Thợ Lặn | 700 | Mũ lặn đồng đinh tán + ô kính tròn dày + ống khí + bọt khí | **Chân chì:** kháng **50% gió ngang (`crosswind`)** & giảm **40% phạt bay mây bão** |
| 19 | Vàng | `whale` | Cá Voi Trời | 900 | **Dáng cá voi tròn** + vây ngực + đuôi ngang + vòi nước động | **Phun nước:** mỗi **9s** bắn tia nước phá **1 `meteor`/`shards`** gần `85px` |
| 20 | Vàng | `galileo` | Galileo | 1000 | Tàu thăm dò đồng + ống kính thiên văn + cánh pin mặt trời | **Thấu kính hội tụ (DUY NHẤT):** mọi power-up kéo dài **+30%** |
| 21 | Vàng | `solar` | Mặt Trời Nhỏ | 1080 | **Vành nhật hoa nhiều lớp** + lưỡi lửa xoay + lõi vàng rực | **Ánh kim (DUY NHẤT):** **+25% xu** mỗi đồng nhặt được |
| 22 | Vàng | `clockwork` | Đồng Hồ Cát | 1140 | Bánh răng đồng lộ cơ + bụng đồng hồ cát rơi + chìa vặn cót | **Khép thời gian:** mỗi **20s** làm chậm nguy hiểm **1.8s** khi có nguy trong `150px` |
| 23 | Vàng | `valkyrie` | Chim Sắt Vàng | 1200 | Mũ cánh valkyrie hoàng kim + áo choàng giáp + mắt nắng | **Khải hoàn:** cứ mỗi **15 xu** hồi **+1 HP** (tối đa **2 lần/ván**) |
| 24 | Đỏ | `robot` | Robot 2011 | 1480 | **Thân hộp thép phay xước** + mắt quang học đỏ + ăng-ten + lửa ion xanh | **Giáp Faraday:** miễn nhiễm **100% sét/plasma** + **1 khiên sắt/ván** |
| 25 | Đỏ | `jupiter` | Sao Mộc | 1620 | Thân hành tinh dải mây xoáy + **Vết Đỏ Lớn** động + mặt trăng bay quanh | **Trọng trường đỏ:** kháng **65% hút `vortex`** + miễn **2 mảnh `shards`** đầu ván |
| 26 | Đỏ | `magma` | Dung Nham | 1740 | Vỏ đá đen nứt lộ dung nham cam + khe khói tro + sừng lửa | **Hơi thở nham:** vỗ cánh (hồi **12s**) đốt cháy **đạn `ember` Boss & sỏi** trong `65px` |
| 27 | Đỏ | `crimson` | Huyết Ưng | 1860 | Mào ưng đỏ sắc + kính khe hẹp + cánh lông kiếm nhiều tầng | **Động cơ đỏ:** phanh Màn 28 **-40% hao nhiệt** & **+25% xu qua màn Story** |
| 28 | Đỏ | `supernova` | Siêu Tân Tinh | 2000 | **TÁI THIẾT KẾ HOÀN TOÀN:** lõi sao trắng-vàng chói + **đĩa bồi tụ nghiêng hồng-cyan** + 4 sừng plasma cong + tia loé 4 cánh (XOÁ sao vàng dán trán!) | **NỔ NHỊP (TẤN CÔNG — KHÔNG PHẢI KHIÊN/HỒI SINH!):** mỗi **8 cột** (hoặc mỗi **20s** màn không cột), tự phát **Sóng Siêu Tân Tinh `160px`**: quét sạch `meteor`/`plasma`/`shards`/`ember` + làm choáng Keys **1.8s**. **Chạm cột/bẫy vẫn chết bình thường!** |
| 29 | Tím | `phoenix` | Phượng Hoàng | 2450 | **Mào lửa uy nghi** + chùm đuôi dài 3 lớp đỏ-cam-vàng + hào quang lửa sống + mắt nắng | **Tái sinh tro tàn (DUY NHẤT):** hồi sinh **1 lần/ván** (cả cạn HP, bị bắt, `ring`/`jaw`) + **2.5s bất tử** & thiêu lùi Keys |
| 30 | Tím | `voidwalker` | Kẻ Dạo Hư Không | 2700 | **Mũ trùm hắc ám** + mắt hố đen phát sáng tím + mảnh vỡ không gian quay quanh | **Bước hư không:** mỗi **26s**, sắp chạm hiểm hoạ/cột sẽ tự **pha xuyên qua 0.8s** (KHÔNG kèm giảm hitbox!) |
| 31 | Tím | `nebula` | Tinh Vân Odyssey | 2950 | **Dải thiên hà xoáy bên trong thân** + 2 sao chổi nhỏ quay quanh + đuôi bụi cầu vồng | **Tâm tinh vân:** khi **kích hoạt power-up**, mở hào quang **5s**: **hút xu + power-up trong 180px** & mỗi xu **+1 xu thưởng** |
| 32 | Tím | `celestial` | Thần Mộc Tinh | 3200 | **Vương miện Mộc 5 đỉnh vàng** + vòng thánh sau đầu + đầu cánh khắc rune sáng | **Quyền năng Mộc Tinh:** **1 khiên bất bại/ván** (đỡ cả `ring`/`jaw`/Boss), **tự nạp lại khi Boss qua Phase 2 hoặc qua nửa màn Story**, kháng **50% `vortex` & gió ngang** |

### 2.3 Bảng tỷ lệ Hàm Răng Màn 28 theo độ khó
Trong `spawnHazard()` (`09_world.js:426-431`):
- `easy`: **`1.0×`** → `h.r = 58` (giữ bằng hiện tại, nhưng răng nanh vẽ to/dày hơn gấp ~2×!)
- `normal`: **`1.25×`** → `h.r = 72`
- `hard`: **`1.5×`** → `h.r = 87`
- Trong `11_render_world.js`, răng nanh tính theo `h.r` (`toothW = h.r * 0.21`, `toothH = h.r * 0.36`, **6 răng so le hàm trên/dưới**) nên càng lên độ khó cao hàm càng đồ sộ và đáng sợ!

---

## PHẦN 3: KẾ HOẠCH THỰC THI CHI TIẾT (`PHASE 0 → PHASE 7`)

---

### PHASE 0: Chuẩn bị & Backup (`P0.1 → P0.3`)

- **`P0.1` Backup:**
```bash
cd /storage/emulated/0/Agents/Opencode/JupiterBird/flappy
mkdir -p "$TMPDIR/jb_rev2_backup"
cp -r assets tests version.json build.sh "$TMPDIR/jb_rev2_backup/"
```
- **`P0.2` Kiểm tra test nền:**
```bash
node tests/smoke.js && node tests/i18n.js && node tests/audit_suite.js
```
Phải ra 3 dòng `PASS`. Nếu không PASS → dừng và kiểm tra trước khi sửa.
- **`P0.3` Kiểm tra git sạch:** `git status --short` phải rỗng.

---

### PHASE 1: Lột xác Bầu trời, Hậu cảnh Vũ trụ & 9 Theme Story (`P1.1 → P1.4`)

#### `P1.1` — Mở rộng `glowSprites` (`assets/js/07_layers.js:71-85`)
Thêm 3 sprite mới vào `buildGlowSprites()`:
```js
      violet: makeGlowSprite([[0, 'rgba(240,205,255,0.95)'], [0.42, 'rgba(170,95,255,0.58)'], [1, 'rgba(85,20,160,0)']]),
      gold: makeGlowSprite([[0, 'rgba(255,250,210,1)'], [0.4, 'rgba(255,205,85,0.62)'], [1, 'rgba(220,130,20,0)']]),
      amber: makeGlowSprite([[0, 'rgba(255,230,175,0.9)'], [0.5, 'rgba(245,145,65,0.45)'], [1, 'rgba(180,60,20,0)']])
```

#### `P1.2` — Sửa lỗi đóng băng animation & lột xác 9 theme Story (`assets/js/07_layers.js:245-813`)
**Vấn đề gốc:** `storyBgLayers` cache toàn bộ `drawStoryBackgroundArt(theme)` thành ảnh tĩnh 1 lần → mọi `time` / `groundScroll` bên trong đều **chết cứng**.

**Cách sửa bắt buộc:**
1. Trong `drawStoryBackground(th)`:
   - Giữ cache `storyBgLayers[key]` **CHỈ chứa phần kiến trúc/trời tĩnh** (`drawStoryBackgroundArt(theme)`).
   - Xoá mọi đoạn phụ thuộc `time` hoặc `groundScroll` khỏi `drawStoryBackgroundArt(theme)`.
   - **Tạo mới `drawStoryBackgroundLive(theme)`** gọi ngay sau `ctx.drawImage(layer, 0, 0, W, H);` mỗi khung hình!
2. Nội dung **bắt buộc phải sống động** trong `drawStoryBackgroundLive(theme)` (giữ nhẹ, 0 `shadowBlur`, kiểm tra `gfx.bgDetail >= 1`):
   - **`pad` (Cape Canaveral):** sao nhấp nháy, **khói & lửa phóng tên lửa `Odyssey 9`** rung theo `time * 14` kèm `drawGlow('amber', rx, ry + 8, 52, 0.45)`, tia sáng phản chiếu lấp lánh trên mặt biển (`sin(time * 2.2 + i)`).
   - **`cabin` / `alarm`:** dải panel tàu cuộn chậm (`groundScroll * 0.08`) theo `ctx.strokeStyle`; sao trôi ngoài cửa sổ; với `alarm`, 3 đèn báo động đỏ quét nón sáng + chớp vòng `drawGlow('dangerRed', ...)` theo nhịp!
   - **`storm`:** mây bão trôi parallax (`groundScroll * 0.14` & `0.26`), **mưa xiên tốc độ cao**, tia chớp rẽ nhánh bằng `drawElectricArc(...)` có flash nền nhẹ (chỉ khi `gfx.glow > 0`).
   - **`wreck`:** đèn khẩn cấp chớp đỏ lập loè, mảnh vỡ + mũ phi hành gia lơ lửng trôi theo `sin(time * 0.6)` và cuộn chậm, **tia lửa chập mạch** nhỏ bằng `drawElectricArc` trên vỏ tàu rách.
   - **`ice`:** **cực quang Bắc Cực xanh-tím** gợn sóng trên đỉnh trời, **tuyết/tinh thể băng** bay nghiêng parallax, ánh phản xạ xanh lạnh trên vách băng.
   - **`bridge`:** **sao trôi qua kính buồng lái**, sóng radar/đồ thị động trên 3 màn hình console, vạch sáng xanh ngọc chạy dọc vòm kính.
   - **`deep`:** **mây đỏ cuộn xoáy 2 lớp**, **đôi mắt/lõi đỏ khổng lồ bên dưới đáy** thở phập phồng (`drawGlow('dangerRed', W/2, FLOOR-16, 140, pulse)`), tro bụi đỏ bay ngược lên trên!
   - **`earth`:** **dải mây trắng trôi quanh Trái Đất**, **vành khí quyển xanh dương** (`drawGlow('cyan', earthX, earthY, earthR * 1.38, 0.42)`), tia nắng bình minh ló sau đường chân trời (`drawGlow('gold', ...)`).
   - **Mọi theme (`gfx.bgDetail >= 2`):** thêm 12 hạt bụi sáng/tàn lửa trôi mượt theo hướng gió.
3. Trong `drawStoryBackgroundArt(th)` nâng cấp chiều sâu **tĩnh**:
   - Đổi gradient bầu trời từ 2–3 stop sang **4–5 stop sâu hơn** (ví dụ `deep`: `#090105 → #21040b → #4c0e18 → #7c2224`).
   - Thêm bóng rìa cửa sổ / khung vòm sắt có **highlight cạnh trên** và **bóng tối cạnh dưới** cho `cabin`, `alarm`, `bridge`, `wreck`.
   - Thêm đường vát facet (sáng/tối) trên vách băng `ice` (dùng `drawLitPolygon`) và đường viền lục địa mềm + bóng đêm terminator trên `earth`.

#### `P1.3` — Đại tu `drawSky()`, `drawSkyLive()`, `drawMoon()`, `drawGreatRedSpot()` (`assets/js/11_render_world.js:74-317`)
- **`drawSky()` (tĩnh, cache trong `skyLayer`):**
  - Gradient 6 stop giàu tương phản hơn (`#090418 → #1b0b32 → #3b173c → #7a2d3a → #c46840 → #f2b46d`).
  - Thêm **dải ngân hà / bụi tinh vân chéo** mềm bằng 3 elip gradient nghiêng mờ (`rgba(150,120,255,0.09)`, `rgba(255,170,120,0.08)`).
  - Thêm **mặt trăng lớn Io / Europa** có ánh sáng khí quyển vòng ngoài (`drawGlow` khi vẽ live hoặc gradient 3 stop trong `skyLayer`).
- **`drawSkyLive()`:**
  - Tăng sao nhấp nháy lên 42 ngôi (phân màu: trắng ấm `#fff4de`, xanh băng `#cfe8ff`, hổ phách `#ffd79a`).
  - Sao băng mỗi `9s` có **đuôi gradient mờ dần + đầu sao sáng `drawGlow('gold', shx, shy, 9, 0.7)`**.
  - Thêm **vệt ánh sáng đường chân trời dạng god-ray dịu** (2 chùm tia nghiêng `alpha ~0.045–0.075` chuyển động rất chậm).
- **`drawGreatRedSpot()`:**
  - Thêm **hào quang ấm quanh bão** (`drawGlow('amber', 0, 0, grx * 1.45, 0.34)`), 4 vòng xoáy màu phân lớp tương phản gạch đỏ → cam cháy → kem sáng, kèm chớp nội tâm bão.

#### `P1.4` — Đại tu `drawCloud()` & `drawHills()` (`assets/js/11_render_world.js:319-390`)
- **`drawCloud(c)`:** Thay 3 elip phẳng bằng **cụm 5 khối mây có tầng bóng tím lạnh phía dưới + tầng sáng vàng cam phía trên + dải rim-light mảnh theo cạnh nắng**:
```js
  function drawCloud(c) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.s, c.s);
    // Bóng đáy mây (tím lạnh tạo chiều sâu khí quyển)
    var under = ctx.createLinearGradient(0, -16, 0, 16);
    under.addColorStop(0, 'rgba(255,228,186,0.34)');
    under.addColorStop(0.45, 'rgba(186,118,124,0.22)');
    under.addColorStop(1, 'rgba(42,20,54,0.32)');
    ctx.fillStyle = under;
    ctx.beginPath();
    ctx.ellipse(-6, 3, 24, 9, 0, 0, Math.PI * 2);
    ctx.ellipse(22, -5, 32, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(52, 2, 24, 9, 0, 0, Math.PI * 2);
    ctx.ellipse(8, -8, 18, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(38, -7, 17, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Khối sáng trên cùng đón nắng chân trời
    var crest = ctx.createLinearGradient(0, -16, 0, 4);
    crest.addColorStop(0, 'rgba(255,244,216,0.44)');
    crest.addColorStop(1, 'rgba(255,212,158,0)');
    ctx.fillStyle = crest;
    ctx.beginPath();
    ctx.ellipse(22, -8, 26, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(8, -10, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Rim light sắc nét phía trên
    ctx.strokeStyle = 'rgba(255,242,206,0.58)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(22, -5, 31, 12, 0, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.restore();
  }
```
- **`drawHills()`:** Thay cung tròn đơn điệu `ctx.arc` bằng **3 tầng đồi/sóng mây uốn lượn sine nhiều tần số** + dải sương chân trời mỏng xen giữa từng tầng (`atmospheric perspective`) để tạo cảm giác độ sâu hàng km!
  - Tầng xa (`0.09×` tốc độ): tông hồng-tím mờ, đỉnh mịn.
  - Tầng giữa (`0.22×` tốc độ): tông cam đất pha tím, thêm dải viền sáng mỏng `rgba(255,205,150,0.22)` dọc sống đỉnh.
  - Tầng gần (`0.40×` tốc độ): tông nâu-đỏ đậm có độ tương phản cao, sương cam ấm ở chân sát `FLOOR`.

**Test sau Phase 1:** `node tests/smoke.js && node tests/i18n.js && node tests/audit_suite.js` → Commit `feat(rev2-p1): cinematic sky, story live backgrounds & volumetric parallax`.

---

### PHASE 2: Lột xác Ống/Cột, Mặt Đất, Quái Chìa Khoá, Vật Phẩm & Lớp Điện Ảnh (`P2.1 → P2.5`)

#### `P2.1` — Đại tu `drawPipeBody()`, `drawPipeCap()`, `drawPipes()` (`assets/js/11_render_world.js:456-646`)
- **`drawPipeBody()` (vẫn cache trong `pipeLayers`):**
  - Gradient trụ tròn **6 stop** có rim light trái lạnh mỏng (`0.06` stop) + highlight kim loại sắc (`0.68` stop) + rãnh tối sâu sát mép phải (`0.95` stop).
  - Thêm **tấm giáp ngang bắt vít mỗi `56px`** (đường tối + highlight mảnh 1px bên dưới tạo cảm giác thép ghép khối thật).
  - Thêm **lõi dẫn năng lượng dọc** rộng `4px` ở giữa thân (màu lấy từ `P.line` đậm hơn gấp 2) để ống trông như cấu trúc trạm vũ trụ Odyssey 9 chứ không phải ống nhựa!
- **`drawPipeCap()`:**
  - Tạo **nắp mặt bích 2 tầng**: tầng ngoài dày bóng kim loại + rãnh ốc vít 4 góc + vát cạnh trên sáng trắng mờ (`capHi`) + dải sọc cảnh báo **chống trơn** sắc hơn trên theme `alarm`/`deep`/`pad`.
- **`drawPipes()` (live mỗi frame):**
  - Giữ `drawPipeLightning(...)` nhưng đổi sang ánh mảnh đẹp hơn, chỉ vẽ khi `gfx.glow >= 1`.
  - Thêm **đèn dẫn hướng khe cột** (2 chấm tròn nhỏ ở hai góc nắp đối diện khe): dùng `drawGlow` màu theo theme (`dangerRed` cho `alarm`/`deep`, `cyan` cho `ice`/`earth`, `amber` cho mặc định) giúp **đọc khe cực rõ + cực điện ảnh**!

#### `P2.2` — Đại tu `drawGroundArt()` (`assets/js/11_render_world.js:647-734`)
- Mặt sàn **3 tầng kết cấu tàu vũ trụ**:
  1. **Mép dẫn hướng (0 → 18px):** dải gờ kim loại bắt sáng trời trên cùng + khe sọc chéo có bóng đổ + vạch trắng-vàng phản quang.
  2. **Sàn chính (18 → 58px):** tấm hợp kim cắt ô chéo mỗi `36px` + đinh tán kép sáng/tối + bóng gờ nổi.
  3. **Sàn hầm dưới (58 → 96px):** chìm dần vào bóng tối sâu (`rgba(4,2,10,0.52)`) kèm đường ống ngang nhỏ có điểm sáng phản xạ.
- Thêm **haze sáng mềm** ngay trên `FLOOR - 14..FLOOR` phản ánh màu chân trời của từng theme.

#### `P2.3` — Đại tu `drawKeyMonster()` (`assets/js/11_render_world.js:1668-1858`)
**BẮT BUỘC:** **XOÁ `ctx.shadowColor` và `ctx.shadowBlur = 6` tại dòng ~1765–1775!**
- Thay hào quang vàng phẳng bằng `drawGlow('gold', 0, -24, 38, 0.24)`.
- **Thân chìa khoá:** gradient vàng đồng 6 stop + vết xước/chạm khắc ngang trên thân + răng chìa có viền highlight bóng kim loại.
- **Đầu chìa khoá (mặt quỷ vàng rèn):**
  - Vòng trong đúc nổi 2 lớp bevel.
  - **Ổ mắt khoét sâu tối** (`#261006`) + tròng đỏ rực **KHÔNG `shadowBlur`** mà dùng **`drawGlow('dangerRed', -5.2, -35, 9, 0.72)`** và **`drawGlow('dangerRed', 6.8, -35, 9, 0.72)`** (mạnh hơn khi `isBossPhase2()`!).
  - Mày sắc góc cạnh kim loại tối + miệng răng cưa khít sắc nét có khe đỏ rực bên trong.

#### `P2.4` — Đại tu `drawPowerup()` & `drawCoin()` (`assets/js/11_render_world.js:947-1020`)
- **`drawPowerup(pu)`:**
  - Dùng `drawGlow` thay radial gradient đắt tiền cho vầng sáng nền.
  - Đổi hình tròn nền trắng phẳng thành **lõi pha lê bát giác có mặt cắt sáng-tối** (`drawLitPolygon` 8 cạnh hoặc vòng trong tối nhẹ giúp icon màu phát sáng nổi bật!).
  - Giữ vòng đứt nét quay + 1 hạt lấp lánh chạy quanh quỹ đạo.
- **`drawCoin(c)`:**
  - Dùng `drawGlow('gold', 0, 0, 17, 0.30 * spin)` mềm mại dưới đồng xu.
  - Khi xoay gần cạnh (`spin < 0.75`), vẽ cạnh khía răng cưa kim loại rõ khối thay vì 1 hình elip trơn.
  - Thêm tia lóe chéo 1 nhịp ngắn theo `Math.sin(time * 5 + c.phase)`.

#### `P2.5` — Nâng cấp `drawCinematicPass()` & hạt tiền cảnh (`assets/js/11_render_world.js:3547-3685`)
Trong `drawCinematicPass()` (tôn trọng `gfx.glow` và `gfx.bgDetail`):
1. **God rays / Tia sáng xiên (khi `gfx.glow >= 2`):** 2 dải ánh sáng chéo mảnh cực mềm (alpha `0.03–0.055`, cache/dùng 1 linear gradient đơn giản) lướt nhẹ từ góc trên trái xuống sân chơi — đổi màu theo `currentTheme()` (`cyan` cho `ice`/`earth`, `dangerRed` cho `alarm`/`deep`, `amber` cho `default`/`cabin`).
2. **Viền tối điện ảnh (vignette):** giữ vignette cache sẵn, thêm tint tím-chàm nhẹ ở 4 góc (`rgba(8,4,22,0.34)`).
3. **Sương bụi tiền cảnh (khi `gfx.bgDetail >= 2`):** 8 hạt bụi/tàn lửa **lớn hơn & nhanh hơn** lớp nền (`1.35×` tốc độ) trôi ngang tạo chiều sâu điện ảnh 3D tức thì!
4. **Phản chiếu Boss Phase 2:** giữ nhịp thở đỏ nhưng thêm tia ấm nhạt từ đáy khi `isBossPhase2()`.

**Test sau Phase 2:** `node tests/smoke.js && node tests/i18n.js && node tests/audit_suite.js` → Commit `feat(rev2-p2): cinematic pipes, ground, key monsters, pickups & post-fx`.

---

### PHASE 3: Hàm Răng Màn 28 Scale Theo Độ Khó & Răng Nanh Khổng Lồ (`P3.1 → P3.3`)

#### `P3.1` — Scale `h.r` theo độ khó (`assets/js/09_world.js:426-431`)
Thay đoạn `if (type === 'jaw')`:
```js
    if (type === 'jaw') {
      // Màn 28: phóng to hàm theo độ khó (Dễ 1.0x, Vừa 1.25x, Khó 1.5x).
      var jawScale = (level && level.diff === 'hard') ? 1.5 : ((level && level.diff === 'easy') ? 1.0 : 1.25);
      h.r = Math.round(58 * jawScale);
      h.x = W + h.r + 18;
      var padY = Math.round(h.r * 0.45);
      h.y = gRand(175 + padY, FLOOR - 125 - padY);
      h.jawPassed = false;
    }
```
> **Lưu ý:** `hitsHazard()` (`09_world.js:884-894`) đã tính động từ `h.r` (`jcx = h.x - h.r * 0.55`, `jrx = h.r * 0.90 + r * 0.7`, `jry = h.r * 0.36 + r`), **KHÔNG sửa sang hằng số cố định** để giữ `tests/audit_suite.js:404-407` PASS!

#### `P3.2` — Phóng to & vẽ lại răng nanh công nghiệp cực uy lực (`assets/js/11_render_world.js:1458-1596`)
Thay đổi trong nhánh `else if (h.type === 'jaw')`:
1. **Giữ tỷ lệ khớp `h.r`** cho mọi độ khó (`58 / 72 / 87`) nhưng **tăng độ dày khung hàm & kích thước răng nanh ~2×**:
   - Đổi vòng `for (var jt = 0; jt < 5; jt++)` thành **6 răng so le dày & dài** (`jt = 0..5`):
     - `var toothStep = h.r * 0.255;`
     - `var jtx = h.r * 0.08 - jt * toothStep + (jh ? toothStep * 0.35 : 0);` (so le khít hàm trên–dưới!)
     - `var halfBase = Math.max(5.5, h.r * 0.115);`
     - `var jty = Math.max(18, h.r * (0.34 - Math.abs(jt - 2.5) * 0.032));` (cao gấp ~2× bản cũ!)
     - Vẽ 2 mặt sáng/tối + sọc máu/rỉ sắt mờ trên răng để nhìn sắc & dữ.
2. **Tấm giáp thép hàm:** mở rộng biên dọc từ `-19..+5` thành `-h.r * 0.42 .. +h.r * 0.10` để tấm hàm nặng nề tương xứng với răng khổng lồ!
3. **Bản lề & piston thủy lực:** tăng bán kính bản lề lên `h.r * 0.30` và độ dày piston `Math.max(4, h.r * 0.07)`.
4. **Lò nung bên trong họng:** tăng cường `drawGlow('amber', -h.r * 0.6, 0, h.r * (0.65 + jawOpen * 0.4), 0.38)` để họng rực đỏ cam rõ nét trên nền `deep`.

#### `P3.3` — Cập nhật ghi chú luật chơi Màn 28 (`04_story_data.js` & `02_i18n.js`)
Trong `MECHANIC_HINTS.jaw`:
- `desc`: `'Giữ PHANH hãm tốc. Độ khó cao hàm càng to.'`
Thêm vào `STRINGS.en` (`02_i18n.js`):
- `"Giữ PHANH hãm tốc. Độ khó cao hàm càng to.": "Hold BRAKE to slow down. Harder = bigger jaws."`

**Test sau Phase 3:** `node tests/smoke.js && node tests/i18n.js && node tests/audit_suite.js` → Commit `feat(rev2-p3): scale L28 iron jaws by difficulty with oversized fangs`.

---

### PHASE 4: Vẽ Lại 16 Skin Mới, Đánh Bóng 16 Skin Cũ & Thêm `skinGlow()` Động (`P4.1 → P4.4`)

> **Quan trọng:** Trong `drawBirdBody()`, `r = 15`, ảnh cache kích thước `96×96` (vẽ trong khoảng `[-36..+36]`). Nếu muốn skin **thay đổi hình dáng cơ thể** (`paperplane`, `ufo`, `whale`, `robot`, `supernova`), vẽ **đè/thay thân chính trước khi vẽ mắt & mỏ** (bọc điều kiện `if (skin === '...')` quanh phần thân bầu dục/jetpack/đuôi mặc định khi cần).

#### `P4.1` — Tái thiết kế đồ hoạ **16 skin mới** (`assets/js/11_render_world.js:2689-3038`)
**Bắt buộc xoá toàn bộ kiểu vẽ "1–2 hình sticker đơn giản"** và thay bằng tạo hình giàu chất liệu (gradient 3+ stop + rim light + viền ink sắc):

1. **`paperplane` (Chim Giấy):** Vẽ thân **tam giác gấp giấy origami** nhọn về trước, chia 3 mặt (mặt trên sáng `#ffffff`, mặt giữa `#dde7f2`, mặt gập dưới `#9fb4cc`) + nét nếp gấp sắc `#526d8a` + đuôi vây giấy xòe; bỏ jetpack kim loại mặc định!
2. **`moss` (Rêu Europa):** Vỏ đá-gỗ nứt rãnh dọc, mảng rêu gradient xanh lá→xanh ngọc, 4 đốm bào tử phát sáng, chỏm mầm lá 3 cánh có gân sáng.
3. **`jade` (Ngọc Bích):** Vỏ ngọc đa diện bóng kính (gradient chéo ngọc sáng → lục thẫm), vạch sáng chéo phản xạ mặt nước, đai vàng chạm quanh cổ + đồng xu ngọc đính tua đỏ ở đuôi.
4. **`scout` (Trinh Sát):** Mũ chiến thuật phủ trán + kính ngắm kép xanh lá phát sáng trên mắt phải + đai đeo ngực + ăng-ten mảnh đầu có chấm cam.
5. **`glacier` (Băng Hà):** 5 mảnh nhũ băng sắc có 2 mặt sáng/tối xếp thành bờm trên lưng + mảng sương băng dọc bụng + sọc nứt pha lê xanh trắng.
6. **`cobalt` (Tia Chớp Lam):** Thân khí động có vạch lam neon chéo, cặp sừng tụ điện thép ở sau gáy nối vòng tia sáng xanh-vàng, lõi năng lượng tròn sáng trên ngực (bỏ tia sét vẽ nguệch ngoạc!).
7. **`diver` (Thợ Lặn):** Vòm mũ lặn đồng đỏ có **8 đinh tán** quanh vành kính, kính mắt tròn dày phản xạ cong trắng, ống dẫn khí cong nối bình sau lưng + dây da ngang ngực có khoá đồng.
8. **`solar` (Mặt Trời Nhỏ):** Gradient thân rực từ lõi trắng vàng → cam đỏ biên; vòng nhật hoa đa lớp 12 tia nhọn so le dài/ngắn gradient vàng→cam mờ dần.
9. **`clockwork` (Đồng Hồ Cát):** Vỏ đồng thau chia tấm, bụng kính trong suốt thấy **hình đồng hồ cát vàng đang chảy**, 2 bánh răng đồng nhiều răng hở trên lưng, chìa vặn cót lớn phía sau.
10. **`valkyrie` (Chim Sắt Vàng):** Mũ chiến binh có đôi cánh vàng xoè 2 bên gáy, giáp ngực chữ V chạm sáng bạc-vàng, mắt kính chói hẹp + vệt phản kim loại.
11. **`magma` (Dung Nham):** Vỏ đá bazan đen xám **chia mảnh đa giác**, rãnh nứt sâu phát sáng lõi **trắng-vàng ở tâm → cam rực → đỏ sẫm**, 2 sừng đá nhọn trên đỉnh đầu có hơi nóng.
12. **`crimson` (Huyết Ưng):** Mào lông 3 tầng vuốt ngược sắc lẹm đỏ thẫm→đỏ tươi, vệt mặt nạ đen quanh mắt tạo thần thái chim săn mồi, chùm lông đuôi hình mũi kiếm!
13. **`supernova` (Siêu Tân Tinh — ĐẠI TU HOÀN TOÀN):**
    - **XOÁ BỎ HOÀN TOÀN ngôi sao vàng 5 cánh dán trên trán!**
    - Lõi thân chuyển sắc **trắng-vàng rực ở tâm → hồng đào → tím thẫm ở viền**.
    - **4 sừng plasma cong** toả đối xứng ra sau (dạng bùng nổ sao).
    - **Đĩa bồi tụ elip nghiêng `-0.35 rad`** nửa sau vẽ dưới thân, nửa trước vẽ đè phía trước (chuyển sắc `#4de8ff → #fff1a8 → #ff4f9a`).
    - Ngôi sao 4 cánh loé sắc nhọn nhỏ gọn ở **lõi ngực** (chỉ là điểm sáng trung tâm, không phải sticker trán!).
14. **`voidwalker` (Kẻ Dạo Hư Không):** Thân phủ **mũ trùm tà áo tối cắt sắc cạnh**, khuôn mặt ẩn trong hốc đen tuyền với **con ngươi hố đen có vòng sáng tím `accretion`** phát sáng lạnh; 3 mảnh đá vỡ hư không lơ lửng quanh áo.
15. **`nebula` (Tinh Vân Odyssey):** Bụng chứa **dải thiên hà xoáy mini** (2 cánh xoắn gradient cyan + magenta + nhân trắng sáng), rắc bụi sao li ti nhiều cỡ, đường viền thân chuyển sắc tím→xanh ngọc không cứng màu đen.
16. **`celestial` (Thần Mộc Tinh):** Thân áo choàng vũ trụ xanh-tím đậm dát viền vàng sáng, **vương miện 5 đỉnh vàng** đính đá tím ở đỉnh giữa, **vòng thánh kép** nghiêng trên đầu, 2 chấm rune sáng đối xứng trên vai.

#### `P4.2` — Đánh bóng 16 skin cũ (`assets/js/11_render_world.js`)
Thêm rim-light mỏng phía trên lưng (`rgba(255,255,255,0.22)` hoặc xanh băng cho skin lạnh) + độ chuyển sắc sắc nét hơn trên phụ kiện của `phoenix`, `jupiter`, `robot`, `ufo`, `ring`, `whale`, `galileo`, `nonla`, `retro`, `banhmi` — **không phá vỡ nét nhận diện cũ** mà user đã quen.

#### `P4.3` — Màu lửa đẩy & dáng cánh riêng (`assets/js/11_render_world.js:3370-3442`)
1. Trong `drawBird()` thay dãy `if/else` lửa đẩy ngắn bằng bảng hằng `THRUSTER_PAL` hỗ trợ toàn bộ 32 skin:
   - `paperplane`: không vẽ lửa đẩy (giữ đúng chất máy bay giấy!)
   - `moss`: xanh ngọc dịu (`#5ce09e` / `#d8fff0`)
   - `jade`: ngọc-vàng (`#26c29d` / `#fff1b8`)
   - `glacier`: xanh băng sắc (`#8ceeff` / `#ffffff`)
   - `cobalt`: lam điện chói (`#2f7bff` / `#e8f6ff`)
   - `solar`: trắng-vàng chói (`#ffd447` / `#ffffff`)
   - `clockwork`: hơi nước ấm (`#e8d5a8` / `#ffffff`)
   - `valkyrie`: vàng thánh (`#ffe07a` / `#ffffff`)
   - `magma`: cam nham đen (`#ff5a14` / `#ffd066`)
   - `crimson`: đỏ huyết (`#ff2244` / `#ffc2cc`)
   - `supernova`: hồng-vàng siêu sáng (`#ff4f9a` / `#fff6b8`)
   - `voidwalker`: tím hư không (`#9944ff` / `#f0d8ff`)
   - `nebula`: cyan-tím (`#4de8ff` / `#ffb8f0`)
   - `celestial`: vàng-lam thần thoại (`#ffe680` / `#d8f4ff`)
2. Trong `drawBirdWing(wingAng)`:
   - Tạo dáng cánh riêng cho nhóm skin nổi bật: `paperplane` (cánh giấy tam giác), `valkyrie`/`celestial`/`phoenix` (cánh lông 2–3 tầng nhọn), `crimson`/`voidwalker` (cánh vuốt nhọn), `whale` (vây bo tròn xanh).

#### `P4.4` — Bổ sung `skinGlow()` live cho **CẢ 16 skin mới** (`assets/js/08_fx.js:203-325`)
Dùng `drawGlow(...)` / `stroke` / `arc` theo `time` (KHÔNG `shadowBlur`, kiểm tra `gfx.glow > 0`):
- `moss`: 2 bào tử xanh trôi lên chậm.
- `jade`: tia sáng quét nghiêng nhẹ qua thân mỗi 2.8s.
- `scout`: chấm beacon cam trên đầu chớp 2 nhịp.
- `glacier`: 3 hạt sương băng nhỏ rung quanh đuôi.
- `cobalt`: 1 tia điện mini (`drawElectricArc`) nối 2 sừng tụ điện chớp ngẫu nhiên.
- `diver`: 2 bọt khí nhỏ nổi lên từ ống thở.
- `solar`: 2 tia lửa nhật hoa quay chậm + `drawGlow('gold', 0, 0, r * 1.9, 0.20)`.
- `clockwork`: vòng chấm giờ nhỏ xoay theo `time * 0.7`.
- `valkyrie`: hào quang cánh vàng thở nhịp chậm (`drawGlow('gold', 0, 0, r * 1.85, 0.16)`).
- `magma`: 3 tàn lửa đỏ-cam bay chéo lên từ vết nứt + `drawGlow('ember', 0, 0, r * 1.75, 0.22)`.
- `crimson`: vệt tốc độ đỏ mảnh phía sau khi `bird.vy` lớn.
- `supernova`: **đĩa bồi tụ nghiêng sáng chuyển nhịp** + **vòng nạp năng lượng `nova` (xem `P5.5`)** + `drawGlow('violet', 0, 0, r * 2.0, 0.22)` & `drawGlow('gold', 0, 0, r * 1.3, 0.24)`.
- `voidwalker`: 3 mảnh đá tím quay lệch quỹ đạo quanh thân + chớp bóng hư không + `drawGlow('violet', 0, 0, r * 1.9, 0.24)`.
- `nebula`: 2 sao chổi nhỏ đuổi nhau theo elip + ánh sáng kép `cyan`/`violet`.
- `celestial`: vòng thánh xoay chậm trên đỉnh + `drawGlow('gold', 0, -r * 0.4, r * 2.1, 0.22)` + chấm rune nhấp nháy.

Cũng bổ sung `TRAIL_SKINS` + `TRAIL_COLORS` trong `08_fx.js` cho `glacier`, `cobalt`, `diver` (mảnh gọn) và giữ ribbon đẹp cho nhóm Vàng/Đỏ/Tím.

**Test sau Phase 4:** `node tests/smoke.js && node tests/i18n.js && node tests/audit_suite.js` → Commit `feat(rev2-p4): full redesign of 16 new skins, wings, thrusters & live skinGlow`.

---

### PHASE 5: Tái Thiết Kế & Cân Bằng Skill Cho Toàn Bộ 32 Skin (`P5.1 → P5.5`)

#### `P5.1` — Biến trạng thái mới (`assets/js/05_state.js` & `09_world.js:resetChase()`)
Thêm vào `05_state.js` (cạnh `novaCdUntil`, `voidCdUntil`):
```js
  var novaPipeCount = 0;       // Siêu Tân Tinh: đếm cột (8 cột = 1 lần nổ)
  var novaTimer = 0;           // Siêu Tân Tinh: đếm giây ở màn không cột (20s)
  var novaFlashUntil = 0;      // Thời gian hiển thị vòng sóng Siêu Tân Tinh
  var nebulaAuraUntil = 0;     // Tinh Vân: hào quang 5s khi kích hoạt power-up
  var jupiterShardsLeft = 2;   // Sao Mộc: số mảnh vỡ miễn phí còn lại
  var celestialRecharged = false; // Thần Mộc Tinh: cờ nạp lại khiên 1 lần (Phase 2 / nửa màn)
  var glacierSlowUntil = 0;    // Băng Hà: hiệu ứng đóng băng ngắn (1.2s)
```
Trong `resetChase()` (`09_world.js:4-45`), reset đầy đủ:
```js
    novaPipeCount = 0;
    novaTimer = 0;
    novaFlashUntil = 0;
    nebulaAuraUntil = 0;
    jupiterShardsLeft = 2;
    celestialRecharged = false;
    glacierSlowUntil = 0;
```

#### `P5.2` & `P5.3` — Áp dụng chính xác bộ skill độc nhất 32 skin (KHÔNG TRÙNG LẶP!)

Sửa từng file đúng như danh sách sau (đối chiếu 100% bảng 2.2):

1. **`assets/js/09_world.js`:**
   - **`flap()`:**
     - `diver`: `inStorm()` lực vỗ cánh `0.76` (giảm phạt 40% thay vì `0.74`).
     - `magma`: đổi hồi chiêu `10 → 12`, bán kính đốt `42 → 65`, **CHỈ đốt `ember` Boss và `shards`** (xoá `meteor` để không trùng `whale`!).
   - **`birdR()`:**
     - `scout`: `rr *= 0.90` (**-10% hitbox**).
     - **XOÁ dòng `if (skin === 'voidwalker') rr *= 0.82;`!** (`voidwalker` không còn giảm hitbox!).
   - **`grantPower(kind)`:**
     - `galileo`: **DUY NHẤT** có `var pw = (skin === 'galileo' ? 1.3 : 1);` (**XOÁ `nebula` khỏi `pw`!**).
     - `cobalt`: **XOÁ `pwAdd = 0.4`!** Chỉ giữ: `brakeEnergy = Math.min(1, brakeEnergy + 0.3); chaseGap = Math.min(CHASE_MAX, chaseGap + 14);`.
     - `glacier`: khi nhặt bất kỳ power-up nào → `slowUntil = Math.max(slowUntil, time + 1.2); showToast(tr('ĐÓNG BĂNG!'), '#9be4ff');`.
     - `nebula`: khi nhặt bất kỳ power-up nào → `nebulaAuraUntil = time + 5.0; showToast(tr('TÂM TINH VÂN!'), '#ff69d9');`.
   - **`collectPowerups()`:**
     - `redeyes`: `pwR = 31.2` (+20%).
     - `nebula` (khi `nebulaAuraUntil > time`): hút power-up trong **180px** về phía chim!
   - **`updateCoins()`:**
     - `ring`: **DUY NHẤT** hút xu thụ động `120px` (**XOÁ `nebula` khỏi nhánh thụ động!**).
     - `nebula` (CHỈ khi `nebulaAuraUntil > time`): hút xu trong **180px**!
     - `solar`: **DUY NHẤT** `gain = Math.ceil(gain * 1.25);` (bỏ `nebula` khỏi multiplier này; thay vào đó `nebula` khi `nebulaAuraUntil > time` cộng thẳng `gain += 1;`!).
     - `valkyrie`: đổi mốc `12 → 15` xu hồi `+1 HP` (tối đa `2` lần/ván).
   - **Luồn tâm vòng (`ring` trong `updateHazards()`):**
     - `neon`: `ringGain` thêm **+2 xu** phụ (`ringGain = skin === 'neon' ? 4 : 2`).
     - `glacier`: luồn tâm vòng cũng kích hoạt `slowUntil = Math.max(slowUntil, time + 1.2);`.
   - **`whale` (trong `updateHazards()`):**
     - Hồi chiêu `7.5 → 9.0`, tầm bắn `70 → 85` (`85 * 85`), phá `meteor`/`shards`.
   - **`clockwork` (trong `applyHazardEffects()`):**
     - Hồi chiêu `15 → 20`, làm chậm `1.5 → 1.8s`, tầm kích `150`.
   - **`vortex` pull (trong `applyHazardEffects()`):**
     - `jupiter`: `vk = 0.35` (kháng 65%).
     - `celestial`: `vk = 0.50` (kháng 50%).
   - **`shards` (trong `hitsHazard()`):**
     - `jupiter`: đổi `jupiterShardUsed` (1 lần) → `jupiterShardsLeft > 0` (**2 mảnh đầu mỗi ván**).
   - **`hitPipe()`:**
     - **XOÁ HOÀN TOÀN nhánh `if (skin === 'supernova' && time >= novaCdUntil)`!!**
     - `voidwalker`: đổi hồi chiêu `20 → 26`, tăng bất tử pha lên `0.8s`, thêm `spawnBurst(bird.x, bird.y, '#a366ff', tr('PHA XUYÊN!'))` + `sfxShield()`.
     - `celestial`: giữ 1 khiên vũ trụ (`!celestialShieldUsed`); thêm helper `rechargeCelestialShield()` để nạp lại **1 lần duy nhất** khi Boss vào Phase 2 hoặc vượt qua 50% mục tiêu màn Story (`score >= Math.ceil(level.goal * 0.5)` hoặc `levelTimer <= level.time * 0.5`)!
     - `nonla`: `stunMult = 0.6` (-40% choáng).
     - **XOÁ dòng `if (skin === 'glacier') stunMult *= 0.75;`!** (`glacier` không trùng `nonla` nữa!).

2. **Tạo hàm `triggerSupernovaBurst()` trong `assets/js/09_world.js` (chỉ cho `supernova`):**
```js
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
    spawnBurst(bird.x, bird.y, '#fff1a8', tr('SIÊU TÂN TINH!'));
    showToast(cleared > 0 ? tr('SIÊU TÂN TINH!') : tr('XUNG NHỊP!'), '#fff1a8');
    sfxStun();
  }
```
   - Gọi `novaPipeCount++; if (novaPipeCount >= 8) triggerSupernovaBurst();` ngay tại vị trí tăng điểm cột (cạnh `jadePipeCount++` trong `15_update_main.js:366`).
   - Với màn không cột (`level && level.noPipes`) hoặc Boss: trong `updateHazards(dt)` (khi `skin === 'supernova' && state === 'play' && introDone()`), tăng `novaTimer += dt; if (novaTimer >= 20) triggerSupernovaBurst();`.

3. **`assets/js/15_update_main.js`:**
   - Dòng 49 (`moss`): `0.85 → 0.88` (-12% trọng lực rơi).
   - Dòng 164 (`crimson`): `0.65 → 0.60` (-40% hao nhiệt phanh).
   - Dòng 307 (`banhmi`): khi `stunned > 0`, Keys đuổi chậm hơn 35% (`(stunned > 0 && skin === 'banhmi' ? 1.04 : 1.6)`).
   - Dòng 312 (`banhmi`): `0.6 → 0.7` (+0.7s bất tử sau choáng).
   - Dòng 334 (`diver`): `1.195 → 1.18`; đồng thời tại vị trí lực đẩy `crosswind`, nhân `0.5` cho `diver` và `0.5` cho `celestial`!
   - Thêm check nạp lại khiên `celestial` khi đạt nửa mục tiêu màn Story (`if (skin === 'celestial' && !celestialRecharged && celestialShieldUsed && ...)`).

4. **`assets/js/10_boss.js`:**
   - Dòng 158 (khi Boss vào Phase 2): nạp lại khiên `celestial` nếu `!celestialRecharged && celestialShieldUsed`.
   - Dòng 839 (`crimson`): `1.2 → 1.25` (+25% xu qua màn).
   - Dòng 868 (`phoenix`): giữ hồi sinh 1 lần/ván; tăng bất tử sau hồi sinh lên `2.5s` để đúng chất Thần Thoại!

#### `P5.4` — Copy-paste bảng `SKIN_INFO` (`04_story_data.js`) & `STRINGS.en` (`02_i18n.js`)
Cập nhật `SKIN_INFO` trong `assets/js/04_story_data.js`:
```js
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
```
Và thêm **TOÀN BỘ** bản dịch tiếng Anh tương ứng vào `STRINGS.en` trong `assets/js/02_i18n.js` (cộng thêm các toast mới: `"ĐÓNG BĂNG!"`, `"TÂM TINH VÂN!"`, `"PHA XUYÊN!"`, `"SIÊU TÂN TINH!"`, `"XUNG NHỊP!"`, `"KHIÊN TÁI NẠP!"`).

#### `P5.5` — Vòng hiển thị trực quan kỹ năng quanh chim (`assets/js/08_fx.js` trong `skinGlow()`)
- **`supernova`:** vẽ cung tròn tiến độ nạp năng lượng quanh chim (`pct = level && level.noPipes ? novaTimer / 20 : novaPipeCount / 8`) màu `#fff1a8` → `#ff4f9a`. Khi `novaFlashUntil > time`, vẽ vòng sóng nổ giãn rộng `0 → 160px` mờ dần!
- **`nebula`:** khi `nebulaAuraUntil > time`, vẽ vòng hào quang 2 màu `cyan`/`magenta` co giãn dịu.
- **`celestial`:** khi `!celestialShieldUsed`, vẽ 3 điểm sáng thánh nhỏ quay quanh vành ngoài; khi đã vỡ và được nạp lại → nháy vàng rực + toast `KHIÊN TÁI NẠP!`.

**Test sau Phase 5:** `node tests/smoke.js && node tests/i18n.js && node tests/audit_suite.js` → Commit `feat(rev2-p5): rebalance all 32 unique skin skills & rework supernova to offensive burst`.

---

### PHASE 6: Cập Nhật Tests & Tự Động Kiểm Chứng (`P6.1 → P6.3`)

- **`P6.1` Bổ sung kiểm tra mới trong `tests/audit_suite.js`:**
  1. `supernova` KHÔNG chặn va chạm trực tiếp (bay vào cột khi `supernova` phải bị choáng / trừ HP, không kích hoạt khiên miễn phí!).
  2. `supernova` khi `novaPipeCount` chạm 8 thì tự kích hoạt nổ và reset `novaPipeCount === 0`.
  3. Hàm răng Màn 28 scale đúng `58` (easy) / `72` (normal) / `87` (hard) khi spawn.
  4. Không còn chuỗi `shadowBlur` trong hàm `drawKeyMonster` của `assets/js/11_render_world.js`.
  5. Cả 9 theme Story render tối thiểu 2 frame liên tiếp (để chạy cả `drawStoryBackgroundArt` + `drawStoryBackgroundLive`) mà không ném lỗi.
- **`P6.2` Chạy full test:**
```bash
node tests/smoke.js && node tests/i18n.js && node tests/audit_suite.js
```
Nếu `tests/i18n.js` báo thiếu chuỗi nào → thêm ngay vào `STRINGS.en` trong `02_i18n.js` rồi chạy lại.
- **`P6.3` Quét nhanh api cấm / leak:**
```bash
grep -nE "shadowBlur|ctx\.filter|roundRect|createConicGradient" assets/js/07_layers.js assets/js/08_fx.js assets/js/11_render_world.js
```
Xác nhận **0 dòng `shadowBlur` mới** (đặc biệt sạch trong `drawKeyMonster`, `drawHazard`, `drawBird`, `drawStoryBackgroundLive`).

---

### PHASE 7: Rebuild APK & Bàn Giao (`P7.1 → P7.4`)

- **`P7.1` Xác nhận giữ nguyên version `2.0` / `versionCode: 4`:**
```bash
cat version.json
```
- **`P7.2` Build APK:**
```bash
./build.sh
```
Chờ build xong không có lỗi. Xác nhận file APK mới được xuất và timestamp vừa cập nhật.
- **`P7.3` Kiểm tra git:**
```bash
git status --short && git log -n 6 --oneline
```
- **`P7.4` Báo cáo:** Tóm tắt rõ những thay đổi đã xong, kết quả 3 bộ test, trạng thái APK. **KHÔNG `git push` hoặc tạo Release khi chưa được user đồng ý.**

---

## PHẦN 4: MA TRẬN QA THỦ CÔNG (20 MỤC) & PROMPT BÀN GIAO

### 4.1 Ma trận QA thủ công
1. Menu chính (`default`): bầu trời sâu hơn, dải tinh vân + sao băng có đuôi + mây khối 3 tầng có rim light + đồi parallax uốn lượn rõ chiều sâu.
2. Story `pad` (Màn 1): lửa tên lửa `Odyssey 9` rung sống động, mặt biển lấp lánh (không còn đóng băng!).
3. Story `alarm` (Màn 4): 3 đèn báo động chớp quét đỏ thật sự.
4. Story `storm` (Màn 5/16): mưa xiên + mây trôi + tia sét rẽ nhánh động.
5. Story `wreck` (Màn 6/21): đèn đỏ chập chờn + tia lửa + mũ trôi.
6. Story `ice` (Màn 12): cực quang gợn sóng + tuyết bay.
7. Story `bridge` (Màn 14): sao trôi ngoài kính + sóng màn hình console động.
8. Story `deep` (Màn 28–30): mây đỏ cuộn + lõi đỏ thở ở đáy + tàn lửa bay lên.
9. Story `earth` (Màn 17): khí quyển xanh sáng quanh Trái Đất + mây trôi.
10. Ống/cột & mặt đất: giáp kim loại sắc nét, đèn dẫn khe cột sáng đẹp, bóng tiếp xúc rõ ràng.
11. Quái Chìa khoá: chất vàng rèn sắc lạnh, mắt đỏ glow mượt (không lag `shadowBlur`).
12. Xu & power-up: pha lê bát giác + xu xoay cạnh khía lấp lánh.
13. Màn 28 chế độ **Dễ**: hàm `r=58`, nhưng răng nanh to gấp ~2× bản cũ.
14. Màn 28 chế độ **Vừa**: hàm lớn hơn rõ (`r=72`).
15. Màn 28 chế độ **Khó**: hàm khổng lồ (`r=87`), hitbox công bằng, phanh xe mượt.
16. Skin `paperplane`: thân tam giác gấp giấy thật, không lửa đẩy.
17. Skin `supernova`: lõi sao + đĩa bồi tụ nghiêng cực ngầu (không còn sao dán trán!), nổ quét đạn sau đúng 8 cột / 20s, **chạm cột vẫn chết/choáng bình thường**!
18. Skin `phoenix`: hồi sinh 1 lần/ván rõ ràng, 2.5s bất tử — cảm nhận mạnh & giá trị hơn hẳn `supernova`.
19. Skin `nebula` / `celestial` / `voidwalker`: đúng chuẩn Thần Thoại 3k xu cả về ngoại hình, `skinGlow` động lẫn skill độc nhất.
20. Chuyển sang preset `SIÊU THẤP` (`ultra_low`): không crash, không tụt FPS nặng trên máy yếu.

### 4.2 Prompt bàn giao ngắn gọn cho AI yếu
> Hãy đọc kỹ và thực hiện đúng **từng task tuần tự từ `P0.1` đến `P7.4`** trong file `flappy/UPGRADE_MASTER_PLAN.md` (làm việc trong `/storage/emulated/0/Agents/Opencode/JupiterBird/flappy`). Giữ nguyên `version: "2.0"` / `versionCode: 4`. Tuyệt đối không dùng `shadowBlur`, `ctx.filter`, `ctx.roundRect`, hay `ctx.createConicGradient`. Đảm bảo `supernova` chỉ có skill **Nổ Nhịp tấn công mỗi 8 cột / 20s** (không chặn đòn/hồi sinh). Chạy `node tests/smoke.js && node tests/i18n.js && node tests/audit_suite.js` sau mỗi Phase, tick `[x]` checklist, commit theo Phase, cuối cùng chạy `./build.sh` và **KHÔNG `git push`**.
