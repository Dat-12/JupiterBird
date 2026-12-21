# Jupiter Bird 2011

Flappy Bird bối cảnh Sao Mộc: chú chim phi hành gia bay qua cột bão, nghe nhịp gõ ở màn nhịp điệu, và bị bầy Chìa Khoá Đỏ quỷ dữ truy đuổi. Viết bằng HTML5 Canvas, đóng gói trong WebView Android. **Chơi offline 100%, không thu thập dữ liệu.**

## Nội dung game

- **Story 30 màn** qua 4 chương, mỗi màn 3 độ khó (Easy / Normal / Hard) → 1–3 sao.
- **Boss Chìa Khoá Đỏ**: phá khoá bằng hitbox khoá lỗ (keyhole), có **Phase 2** (luồng plasma, vòi/tốc độ mạnh hơn) khi HP ≤ 50%.
- **Màn 27** luồn tâm vòng thép (combo +xu), **Màn 28** jaw/khớp nhảy, **Màn 24** nhịp điệu 3 chấm sáng.
- **Endless** vô tận (cột lệch dần, speed mult) + **Daily Challenge** theo ngày (streak, best).
- **Journal** ghi chú truyện, **16 skin** có nội tại riêng (robot, UFO, whale, galileo, phoenix hồi sinh, jupiter...).
- **Mixer âm thanh** 6 nhóm + sóng khoá + nhạc nền ambient drone (toggle `NHẠC NỀN`).
- **Cài đặt đồ hoạ**: 4 preset (ultra_low → high) + 9 toggle (particles, glow, trail, Auto-FPS Guard...).
- **Song ngữ** Tiếng Việt / English.

## Quyền `INTERNET`

Quyền mạng **chỉ dùng để kiểm tra cập nhật** (`GET version.json` trên GitHub sau khi vào menu ~2 giây, không tự tải/cài gì). Game không gửi dữ liệu gì đi, chơi offline hoàn toàn. Xoá quyền vẫn chơi được, chỉ mất thông báo bản mới.

## Cài đặt

APK nằm ở `../JupiterBird2011.apk` (so với thư mục này), ~200 KB. Yêu cầu Android 6.0+.

1. Chuyển APK sang điện thoại, mở bằng trình quản lý file.
2. Cho phép "cài ứng dụng không rõ nguồn" nếu được hỏi.
3. Mở **Jupiter Bird 2011**.

## Điều khiển

- Chạm màn hình để vỗ cánh; giữ nút **PHANH** (hoặc Shift / phím xuống) để ép tốc.
- Bàn phím: Space / Enter / phím lên để bay.
- Nút Back Android: đóng panel → pause → thoát an toàn.
- Điểm, xu, skin, sao lưu trên máy (localStorage).

## Kiểm thử

```bash
node tests/smoke.js   # smoke test headless toàn luồng chính
node tests/i18n.js    # quét literal tiếng Việt + độ phủ STRINGS.en
```

## Build lại

```bash
cd flappy
./build.sh            # build thường (tái dùng icon nếu không đổi)
./build.sh --icons    # ép sinh lại icon từ icon.py
```

Cần: `aapt2`, `d8`/`apksigner` (build-tools 35), JDK, Python + Pillow. `sdk/android.jar` (API 33) có sẵn trong repo — **không nâng target SDK vượt 33** nếu chưa thay `android.jar`; lên Play Store API 35 thì cần cập nhật `android.jar` và dùng `OnBackInvokedCallback` thay `onBackPressed`.

APK ký bằng `keys/flappy.keystore` (mật khẩu mặc định `flappy123`, alias `flappy`; override được qua env `JB_KS_PASS` / `JB_KEY_PASS`). Giữ keystore để cập nhật APK mà không phải gỡ bản cũ.

`version.json` trong repo là nguồn phiên bản; `build.sh` đọc nó để gắn `versionCode`/`versionName` vào APK.
