# Jupiter Bird 2011

Một bản Flappy Bird lấy bối cảnh Sao Mộc: chú chim phi hành gia bay giữa các dải mây và cột bão, bị bầy chìa khoá quỷ đuổi phía sau. Viết bằng HTML5 Canvas, đóng gói trong WebView. Chơi offline, không cần quyền mạng.

## Cài đặt

APK nằm ở `../JupiterBird2011.apk` (từ thư mục này), khoảng 200 KB.

1. Chuyển `JupiterBird2011.apk` sang điện thoại (hoặc mở trực tiếp bằng trình quản lý file).
2. Mở file APK, cho phép "Cài đặt ứng dụng không rõ nguồn gốc" nếu được hỏi.
3. Mở **Jupiter Bird 2011**.

Yêu cầu: Android 6.0 trở lên. Không cần Internet.

## Điều khiển

- Chạm màn hình để vỗ cánh.
- Trên máy có bàn phím: Space / Enter / phím lên.
- Nút loa ở góc dưới bên phải để bật/tắt âm thanh.
- Điểm cao nhất được lưu trên máy.

## Luật chơi

- Ba con quái chìa khoá dọc, có mặt quỷ và xúc tua, lơ lửng đuổi phía sau chim. Thanh **CHÌA KHOÁ** cho biết khoảng cách.
- Đụng cột bão không chết ngay: chim bị choáng 0,75 giây và bầy khoá áp sát thêm. Rơi xuống mây vẫn chết ngay.
- Khoá chạm được chim trước khi thanh khoảng cách cạn hẳn.
- Nhặt trợ giúp trong lòng cột bão: **từ trường** (đỡ một cú đụng), **phản lực** (đẩy lùi bầy khoá), **bão đỏ** (khoá chậm lại 5 giây). Trợ giúp xuất hiện khá thưa.

## Build lại

```bash
cd flappy
./build.sh
```

Cần các gói Termux: `aapt2`, `d8`, `apksigner`, JDK 21, Python + Pillow. `sdk/android.jar` (API 33) đã có sẵn trong repo.

APK được ký bằng khóa tự tạo `keys/flappy.keystore` (mật khẩu `flappy123`, alias `flappy`). Giữ file này nếu muốn cập nhật APK mà không phải gỡ bản cũ.

## Kiểm thử

```bash
node tests/smoke.js
```

Test chạy game trong Node với canvas giả: kiểm tra màn hình bắt đầu, tính điểm, chết, lưu điểm cao, chơi lại, nút tắt tiếng, choáng khi đụng cột bão, từ trường, trợ giúp và khoá bắt chim.

## Cấu trúc

- `assets/index.html` – toàn bộ game (logic, đồ họa, âm thanh)
- `android/` – manifest, theme, icon, `MainActivity` (WebView toàn màn hình)
- `icon.py` – sinh icon PNG cho các mật độ màn hình
- `add_dex.py` – thêm `classes.dex` vào APK do aapt2 tạo
- `build.sh` – build + ký APK
