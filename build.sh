#!/data/data/com.termux/files/usr/bin/bash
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
D8() { java -cp "$BT/lib/d8.jar" com.android.tools.r8.D8 "$@"; }
APKSIGNER() { java -jar "$BT/lib/apksigner.jar" "$@"; }

command -v java >/dev/null || { echo "java missing"; exit 1; }
[ -f "$BT/lib/d8.jar" ] || { echo "d8.jar missing"; exit 1; }
[ -f "$BT/lib/apksigner.jar" ] || { echo "apksigner.jar missing"; exit 1; }
[ -f sdk/android.jar ] || { echo "sdk/android.jar missing"; exit 1; }

python3 icon.py

# WebView cần index.html ở android/android_asset/
[ -f assets/index.html ] && [ ! -f android/android_asset/index.html ] && cp assets/index.html android/android_asset/

rm -rf build
mkdir -p build/classes build/dex build/gen

AAPT2 compile --dir android/res -o build/res.zip

AAPT2 link \
  --manifest android/AndroidManifest.xml \
  -I sdk/android.jar \
  --java build/gen \
  --min-sdk-version 23 \
  --target-sdk-version 33 \
  --version-code 2 \
  --version-name 1.1 \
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
python3 -c "import zipfile; z=zipfile.ZipFile('build/unsigned.apk','a'); z.write('android/android_asset/index.html','assets/index.html',zipfile.ZIP_DEFLATED); z.close()"

APKSIGNER sign \
  --ks keys/flappy.keystore \
  --ks-key-alias flappy \
  --ks-pass pass:flappy123 \
  --key-pass pass:flappy123 \
  --out ../JupiterBird2011.apk \
  build/unsigned.apk

AAPT2 dump badging ../JupiterBird2011.apk | head -3
echo "OK: ../JupiterBird2011.apk"
