#!/bin/bash
# Membangun public/psdm-timtengka.apk. Jalankan: KUNCI=/tempat/psdm.keystore SANDI=... bash aplikasi-android/bangun.sh
# Perlu (Ubuntu): apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 openjdk-21-jdk
# Naikkan VERSI setiap kali dibangun ulang. Kunci tanda tangannya jangan pernah disimpan di repo ini.
set -e
VERSI=1
cd "$(dirname "$0")"
JAR=${JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
K=$(mktemp -d); trap 'rm -rf "$K"' EXIT
aapt package -f -0 arsc -M AndroidManifest.xml -S res -I "$JAR" -F "$K/isi.apk" \
  --min-sdk-version 24 --target-sdk-version 34 --version-code $VERSI --version-name "$VERSI.0"
mkdir "$K/kelas"
javac -nowarn -source 8 -target 8 -bootclasspath "$JAR" -d "$K/kelas" java/id/ppidk/psdm/*.java
dalvik-exchange --dex --min-sdk-version=24 --output="$K/classes.dex" "$K/kelas"
(cd "$K" && aapt add isi.apk classes.dex > /dev/null)
zipalign -f -p 4 "$K/isi.apk" "$K/rata.apk"
export SANDI
apksigner sign --ks "$KUNCI" --ks-pass env:SANDI --min-sdk-version 24 --out "$K/jadi.apk" "$K/rata.apk"
cp "$K/jadi.apk" ../public/psdm-timtengka.apk
# Android 11 ke atas menolak APK yang daftar sumbernya dipadatkan.
unzip -v ../public/psdm-timtengka.apk | grep -q "Stored.*resources.arsc"
apksigner verify --verbose ../public/psdm-timtengka.apk | grep -v WARNING
