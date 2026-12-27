#!/usr/bin/env bash
set -euo pipefail

mkdir -p emulator-evidence

dismiss_anr() {
  for _ in 1 2 3; do
    if adb shell dumpsys window 2>/dev/null | grep -q "Application Not Responding"; then
      echo "ANR dialog detected! Closing stuck system dialog at (400, 1231)..."
      adb shell input tap 400 1231
      sleep 2
    else
      break
    fi
  done
}

adb shell settings put global anr_show_background 0 || true
adb shell settings put global window_animation_scale 0.0 || true
adb shell settings put global transition_animation_scale 0.0 || true
adb shell settings put global animator_duration_scale 0.0 || true
sleep 6
dismiss_anr

adb install -r native-android/app/build/outputs/apk/debug/app-debug.apk
adb logcat -c
adb shell am start -W -n run.cloud.maqama.app/.MainActivity
sleep 6
dismiss_anr
echo "=== FOCUS CHECK ==="
adb shell dumpsys window | grep -E "mCurrentFocus" || true

# 1. Onboarding
adb exec-out screencap -p > emulator-evidence/01_onboarding.png

# 2. Home (tap exact measured center of Skip button: 129, 235)
adb shell input tap 129 235
sleep 6
dismiss_anr
adb exec-out screencap -p > emulator-evidence/02_home.png

# 3. Explore (bottom bar Explore tab center: 756, 2210)
adb shell input tap 756 2210
sleep 6
dismiss_anr
adb exec-out screencap -p > emulator-evidence/03_explore.png

# 4. Favorites & Compare (Saved tab center: 324, 2210)
adb shell input tap 324 2210
sleep 4
dismiss_anr
adb exec-out screencap -p > emulator-evidence/04_favorites.png

# 5. Settings & More (More tab center: 108, 2210)
adb shell input tap 108 2210
sleep 4
dismiss_anr
adb exec-out screencap -p > emulator-evidence/05_settings.png

adb shell dumpsys gfxinfo run.cloud.maqama.app > emulator-evidence/gfxinfo_ui.txt || true

# 6-7. Real Google Filament PBR 3D Masterplan (stream logs live first, record MP4 after first shader compile)
adb logcat -s AndroidRuntime:E FATAL:* MaqamFilament:* Filament:* > emulator-evidence/filament_and_crashes.txt &
LOG_PID=$!
sleep 1
adb shell input tap 540 2210
sleep 10
dismiss_anr
adb exec-out screencap -p > emulator-evidence/06_filament_3d_golden.png

# Orbit drag sideways & slightly down (stays above ocean plane!) for dramatic 3/4 aerial angle
adb shell input swipe 300 940 680 1050 700
sleep 4
adb exec-out screencap -p > emulator-evidence/07_filament_3d_orbited.png

# Short clean walkthrough MP4 of interactive 3D + lighting toggle after shaders compiled
adb shell screenrecord --time-limit 10 --bit-rate 1500000 /data/local/tmp/maqam_v51.mp4 &
REC_PID=$!
sleep 2
adb shell input swipe 680 1020 340 990 700
sleep 4
adb shell pkill -INT screenrecord || true
wait "$REC_PID" 2>/dev/null || true
sleep 1
adb pull /data/local/tmp/maqam_v51.mp4 emulator-evidence/maqam_v51.mp4 || true

# Capture memory & gfxinfo & finalize live logcat
adb shell dumpsys meminfo run.cloud.maqama.app > emulator-evidence/meminfo.txt || true
adb shell dumpsys gfxinfo run.cloud.maqama.app > emulator-evidence/gfxinfo_3d.txt || true
kill "$LOG_PID" 2>/dev/null || true
wait "$LOG_PID" 2>/dev/null || true
ls -lh emulator-evidence/
