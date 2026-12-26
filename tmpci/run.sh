adb install -g mobile/androidApp/build/outputs/apk/debug/*.apk
adb logcat -c
adb shell cmd location set-location-enabled true
adb shell am start -n com.damminhchien.calendar/.MainActivity
sleep 20; adb emu geo fix 105.8542 21.0285; sleep 30
dump() { adb shell uiautomator dump /sdcard/u.xml >/dev/null; adb shell cat /sdcard/u.xml > u.xml; echo "== $1"; grep -o 'text="[^"]*"' u.xml | grep -v 'text=""' | tr '\n' ' '; echo; }
tap() { read x y < <(python3 -c "
import re,sys
m=[m for m in re.finditer(r'text=\"([^\"]*)\"[^>]*?bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]\"',open('u.xml').read()) if m.group(1)==sys.argv[1]][-1]
print((int(m.group(2))+int(m.group(4)))//2,(int(m.group(3))+int(m.group(5)))//2)
" "$1"); adb shell input tap $x $y; sleep 6; }
dump first
grep -q 'text="Got it"' u.xml && { tap "Got it"; dump weather; }
tap "Calendar"; dump calendar
tap "Settings"; dump settings
tap "Check for updates"; dump update
echo "== crashes"; adb logcat -d -s AndroidRuntime:E | tail -40
