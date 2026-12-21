#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

command -v javac >/dev/null || { echo "javac missing"; exit 1; }
command -v python3 >/dev/null || { echo "python3 missing"; exit 1; }

# aapt2: Termux binary + its .so libs live in /opt/termux-libs.
if [ -x /opt/termux-libs/aapt2 ]; then
  # Env only for aapt2: termux libz breaks python3 if leaked.
  AAPT2() { LD_LIBRARY_PATH=/opt/termux-libs /opt/termux-libs/aapt2 "$@"; }
elif command -v aapt2 >/dev/null; then
  AAPT2() { aapt2 "$@"; }
else
  echo "aapt2 missing"; exit 1
fi

BT=/opt/android-sdk/build-tools/35.0.0
if [ ! -f "$BT/lib/d8.jar" ] && [ -f "$TMPDIR/opencode/bt/lib/d8.jar" ]; then
  BT="$TMPDIR/opencode/bt"
fi
D8() { java -cp "$BT/lib/d8.jar" com.android.tools.r8.D8 "$@"; }
APKSIGNER() { java -jar "$BT/lib/apksigner.jar" "$@"; }

command -v java >/dev/null || { echo "java missing"; exit 1; }
[ -f "$BT/lib/d8.jar" ] || { echo "d8.jar missing"; exit 1; }
[ -f "$BT/lib/apksigner.jar" ] || { echo "apksigner.jar missing"; exit 1; }
[ -f sdk/android.jar ] || { echo "sdk/android.jar missing"; exit 1; }

# Regenerate icons only when missing, stale, or explicitly requested.
if [ "${1:-}" = "--icons" ] || [ ! -f android/res/mipmap-xxxhdpi/ic_launcher.png ] || [ icon.py -nt android/res/mipmap-xxxhdpi/ic_launcher.png ]; then
  python3 icon.py
fi

# Đồng bộ toàn bộ assets/ sang android/android_asset/ mỗi lần build
rm -rf android/android_asset
mkdir -p android/android_asset
cp -a assets/. android/android_asset/

rm -rf build
mkdir -p build/classes build/dex build/gen

AAPT2 compile --dir android/res -o build/res.zip

VER_NAME="$(python3 -c "import json; print(json.load(open('version.json'))['version'])")"
VER_CODE="$(python3 -c "import json; print(json.load(open('version.json')).get('versionCode', 3))")"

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

# Thêm assets cho WebView (ERR_FILE_NOT_FOUND fix)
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

KS_PASS="${JB_KS_PASS:-flappy123}"
KEY_PASS="${JB_KEY_PASS:-$KS_PASS}"

APKSIGNER sign \
  --ks keys/flappy.keystore \
  --ks-key-alias flappy \
  --ks-pass pass:"$KS_PASS" \
  --key-pass pass:"$KEY_PASS" \
  --out ../JupiterBird2011.apk \
  build/unsigned.apk

APKSIGNER verify --print-certs ../JupiterBird2011.apk | head -n 4

python3 -c "
import zipfile, sys, struct
blob = open('../JupiterBird2011.apk','rb').read()
with zipfile.ZipFile('../JupiterBird2011.apk') as z:
  names = z.namelist()
  if len(set(names)) != len(names):
    sys.exit('DUPLICATE APK ENTRIES')
  nset = set(names)
  for req in ('assets/index.html', 'assets/keys_alert.mp3', 'classes.dex', 'resources.arsc'):
    if req not in nset:
      sys.exit('MISSING IN APK: ' + req)
  for info in z.infolist():
    if info.filename in ('resources.arsc', 'classes.dex'):
      off = info.header_offset
      fields = struct.unpack_from('<IHHHHHIIIHH', blob, off)
      data_off = off + 30 + fields[9] + fields[10]
      if info.compress_type != zipfile.ZIP_STORED:
        sys.exit(info.filename + ' is compressed')
      if data_off % 4 != 0:
        sys.exit(info.filename + ' is not 4-byte aligned')
print('APK asset check OK:', len(nset), 'entries')
print('APK size:', len(blob), 'bytes')
print('APK assets:')
for n in sorted(n for n in nset if n.startswith('assets/')):
  print('  ', n)
"

AAPT2 dump badging ../JupiterBird2011.apk | head -3
echo "OK: ../JupiterBird2011.apk"
