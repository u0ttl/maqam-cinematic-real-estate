#!/usr/bin/env bash
set -euo pipefail

mkdir -p emulator-evidence

dismiss_anr() {
  if adb shell uiautomator dump /data/local/tmp/ui.xml >/dev/null 2>&1; then
    if adb shell grep -q "isn't responding" /data/local/tmp/ui.xml 2>/dev/null; then
      echo "Dismissing system ANR dialog..."
      WAIT_XY=$(adb shell cat /data/local/tmp/ui.xml | python3 -c "
import sys, re, xml.etree.ElementTree as ET
raw = sys.stdin.read()
try:
    root = ET.fromstring(raw)
    for n in root.iter('node'):
        txt = n.attrib.get('text', '')
        if txt in ('Close app', 'Wait'):
            m = re.match(r'\[(\d+),(\d+)\]\[(\d+),(\d+)\]', n.attrib.get('bounds', ''))
            if m:
                x1, y1, x2, y2 = map(int, m.groups())
                print(f'{(x1+x2)//2} {(y1+y2)//2}')
                break
except Exception:
    pass
" 2>/dev/null || true)
      if [ -n "$WAIT_XY" ]; then
        echo "Tapping ANR button at $WAIT_XY"
        adb shell input tap $WAIT_XY
        sleep 2
      else
        adb shell input tap 540 1365
        sleep 2
      fi
    fi
  fi
}

sleep 8
dismiss_anr

adb install -r native-android/app/build/outputs/apk/debug/app-debug.apk
adb logcat -c
adb shell am start -W -n run.cloud.maqama.app/.MainActivity
sleep 6
dismiss_anr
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

# 6-7. Real Google Filament PBR 3D Masterplan + MP4 Recording
adb shell screenrecord --time-limit 20 --bit-rate 2000000 /data/local/tmp/maqam_v51.mp4 &
REC_PID=$!
sleep 1
adb shell input tap 540 2210
sleep 12
dismiss_anr
adb exec-out screencap -p > emulator-evidence/06_filament_3d_golden.png

# Orbit drag across the 3D viewport
adb shell input swipe 320 1050 740 980 700
sleep 5
adb exec-out screencap -p > emulator-evidence/07_filament_3d_orbited.png

# Capture full Filament & crash logs + memory + gfxinfo
adb logcat -d -s AndroidRuntime:E FATAL:* MaqamFilament:* Filament:* > emulator-evidence/filament_and_crashes.txt || true
adb shell dumpsys meminfo run.cloud.maqama.app > emulator-evidence/meminfo.txt || true
adb shell dumpsys gfxinfo run.cloud.maqama.app > emulator-evidence/gfxinfo_3d.txt || true

# Finalize video cleanly
adb shell pkill -INT screenrecord || true
wait "$REC_PID" 2>/dev/null || true
sleep 2
adb pull /data/local/tmp/maqam_v51.mp4 emulator-evidence/maqam_v51.mp4 || true
ls -lh emulator-evidence/
