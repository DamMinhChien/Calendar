set -x
P=com.damminhchien.calendar
mkdir -p /tmp/shots
apk=$(ls mobile/androidApp/build/outputs/apk/debug/*.apk | head -1)
adb install -g "$apk"
ID=$(adb shell pm list packages | tr -d '\r' | sed 's/package://' | grep '^com.damminhchien.calendar' | head -1)
adb shell cmd locale set-app-locales $ID --locales vi-VN
adb shell cmd location set-location-enabled true
adb emu geo fix 105.8542 21.0285
adb shell monkey -p $ID -c android.intent.category.LAUNCHER 1
sleep 30
adb emu geo fix 105.8542 21.0285
shot() { adb exec-out screencap -p > /tmp/shots/$1.png; }
tap() { adb shell uiautomator dump /sdcard/u.xml; adb pull /sdcard/u.xml /tmp/u.xml; python3 - "$1" <<'P'
import re,sys,subprocess
m=re.search(r'(?:text|content-desc)="%s"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"'%sys.argv[1],open('/tmp/u.xml').read())
if m:
    a,b,c,d=map(int,m.groups()); subprocess.run(['adb','shell','input','tap',str((a+c)//2),str((b+d)//2)])
else: print('not found',sys.argv[1])
P
}
up() { adb shell input swipe 500 1800 500 600 600; sleep 3; }
shot weather
up; shot weather-2
tap "Lịch"; sleep 6; shot calendar
up; shot calendar-2
adb shell cmd uimode night yes; sleep 8; shot calendar-dark
tap "Thời tiết"; sleep 8; shot weather-dark
adb logcat -d | grep -E "FATAL EXCEPTION|AndroidRuntime" -A12 | head -60
