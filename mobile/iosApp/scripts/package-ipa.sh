#!/usr/bin/env bash
# Build app cho iPhone thật (arm64, Release), KHÔNG ký, rồi đóng gói IPA và mã băm SHA-256.
# Dùng (máy Mac, trong thư mục mobile/): bash iosApp/scripts/package-ipa.sh <phiên bản, ví dụ 0.2.0 hoặc 0.2.0-beta.1>
# Kết quả: mobile/calendar-<phiên bản>-unsigned.ipa và .sha256. Phải ký lại thì iPhone mới cho cài.
set -euo pipefail
cd "$(dirname "$0")/../.."

VERSION="${1:?Cần phiên bản, ví dụ 0.2.0}"
OUT="calendar-$VERSION-unsigned.ipa"
# Phiên bản lấy cùng nguồn với Android để hai app không lệch nhau.
NAME=$(sed -nE 's/^android-versionName = "([^"]*)".*/\1/p' gradle/libs.versions.toml)
CODE=$(sed -nE 's/^android-versionCode = "([^"]*)".*/\1/p' gradle/libs.versions.toml)
[ -n "$NAME" ] && [ -n "$CODE" ] || { echo "Không đọc được phiên bản trong gradle/libs.versions.toml" >&2; exit 1; }

(cd iosApp && xcodegen)

rm -rf iosApp/build/device
xcodebuild archive \
  -project iosApp/Calendar.xcodeproj \
  -scheme Calendar \
  -configuration Release \
  -sdk iphoneos \
  -destination 'generic/platform=iOS' \
  -archivePath iosApp/build/device/Calendar.xcarchive \
  ARCHS=arm64 \
  MARKETING_VERSION="$NAME" \
  CURRENT_PROJECT_VERSION="$CODE" \
  CODE_SIGN_IDENTITY="" \
  CODE_SIGNING_REQUIRED=NO \
  CODE_SIGNING_ALLOWED=NO

mkdir -p iosApp/build/device/Payload
cp -R iosApp/build/device/Calendar.xcarchive/Products/Applications/Calendar.app iosApp/build/device/Payload/

APP=iosApp/build/device/Payload/Calendar.app
[ "$(lipo -archs "$APP/Calendar")" = "arm64" ] || { echo "App không phải arm64" >&2; exit 1; }
[ "$(/usr/libexec/PlistBuddy -c 'Print :DTPlatformName' "$APP/Info.plist")" = "iphoneos" ] \
  || { echo "App không phải bản cho iPhone thật" >&2; exit 1; }
[ "$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$APP/Info.plist")" = "$NAME" ] \
  || { echo "Phiên bản trong app không khớp $NAME" >&2; exit 1; }

rm -f "$OUT" "$OUT.sha256"
(cd iosApp/build/device && zip -qry "$OLDPWD/$OUT" Payload)
shasum -a 256 "$OUT" > "$OUT.sha256"
cat "$OUT.sha256"
