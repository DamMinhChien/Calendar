set -x
adb install -g mobile/androidApp/build/outputs/apk/debug/*.apk
adb logcat -c
adb emu geo fix 105.8542 21.0285
adb shell cmd location set-location-enabled true
adb shell am start -n com.damminhchien.calendar/.MainActivity
sleep 20
adb emu geo fix 105.8542 21.0285
sleep 30
mkdir -p shots
dump() { adb shell uiautomator dump /sdcard/u.xml >/dev/null; adb shell cat /sdcard/u.xml > shots/$1.xml; echo "== $1"; grep -o 'text="[^"]*"' shots/$1.xml | grep -v 'text=""' | tr '\n' ' '; echo; adb exec-out screencap -p > shots/$1.png; }
tap() { read x y < <(python3 -c "
import re,sys
x=open('shots/$1.xml').read()
m=[m for m in re.finditer(r'(?:text|content-desc)=\"([^\"]*)\"[^>]*?bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]\"',x) if m.group(1)==sys.argv[1]][-1]
print((int(m.group(2))+int(m.group(4)))//2,(int(m.group(3))+int(m.group(5)))//2)
" "$2"); adb shell input tap $x $y; sleep 5; }
dump weather
grep -q 'text="Got it"' shots/weather.xml && { tap weather "Got it"; dump weather; }
tap weather "Calendar"; dump calendar
tap calendar "Settings"; dump settings
echo "== crashes"; adb logcat -d -s AndroidRuntime:E WeatherClient:W LocationProvider:W | tail -40
