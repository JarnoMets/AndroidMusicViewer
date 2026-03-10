#!/bin/bash

# Configuration
PROJECT_ROOT="/home/jarno/Homelab/AndroidMusicViewer"
APK_PATH="$PROJECT_ROOT/src-tauri/gen/android/app/build/outputs/apk/universal/debug/app-universal-debug.apk"
REMOTE_TMP="/data/local/tmp/MusicViewer.apk"
export JAVA_HOME=/opt/android-studio/jbr

echo "🚀 Starting Release Build..."
cd "$PROJECT_ROOT"

# Build the APK in debug mode, targeting ONLY aarch64 to avoid ring/linker mismatch
npm run tauri -- android build --debug -- --target aarch64-linux-android

if [ $? -ne 0 ]; then
    echo "❌ Build failed!"
    exit 1
fi

# Try to find a specific ARCH build first to reduce size, fallback to universal
APK_PATH=$(find "$PROJECT_ROOT/src-tauri/gen/android/app/build/outputs/apk/" -name "*arm64*debug.apk" | head -n 1)

if [ -z "$APK_PATH" ]; then
    APK_PATH=$(find "$PROJECT_ROOT/src-tauri/gen/android/app/build/outputs/apk/" -name "*universal*debug.apk" | head -n 1)
fi

echo "📦 Using APK: $APK_PATH"
echo "📦 Build finished. Checking if device is connected..."

if ! adb get-state > /dev/null 2>&1; then
    echo "❌ No device found! Connect your tablet via USB and try again."
    exit 1
fi

echo "⬆️ Pushing APK to device using split-push logic..."

# Use the python script for reliable chunked transfer
python3 "$PROJECT_ROOT/src-tauri/scripts/split_push.py" "$APK_PATH"

if [ $? -ne 0 ]; then
    echo "❌ Failed to push and install APK!"
    exit 1
fi

echo "✅ Success! The app has been updated on your tablet."
