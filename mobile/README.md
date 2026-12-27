# Calendar cho Android và iOS

App lịch và thời tiết, dựng từ bộ khung của [Keyboard](https://github.com/DamMinhChien/Keyboard): Kotlin Multiplatform, Compose (Android), SwiftUI (iOS), Koin. Bản web ở thư mục gốc repo, không liên quan.

| Thư mục | Nội dung |
| --- | --- |
| `core/` | Lõi dùng chung: âm lịch, thời tiết (Open-Meteo), cài đặt, kiểm tra cập nhật |
| `shared/` | Giao diện Compose |
| `androidApp/` | App Android |
| `iosApp/` | App iOS (XcodeGen) |

## Build

Chạy trong thư mục `mobile/` (JDK 21):

```bash
./gradlew detekt :core:testAndroidHostTest :androidApp:testDebugUnitTest :androidApp:assembleDebug
```

iOS (máy Mac): `cd iosApp && xcodegen`, rồi mở `Calendar.xcodeproj`.

## Phát hành

Tag dạng `app-v1.2.3` trên `main` chạy workflow `app-release.yml` (tag `v…` là của web). Script: `bash mobile/scripts/release.sh <X.Y.Z>`.

Secret cần thêm ở Settings > Secrets and variables > Actions:

- `KEYSTORE_BASE64`: keystore mới của app này, mã hóa base64
- `KEYSTORE_PASSWORD`
- `KEY_ALIAS`
- `KEY_PASSWORD`

Ký ở máy thì chép `.env.example` thành `.env`.

## IPA iOS (chưa ký)

Sau khi APK đã lên Release, job `ios` của `app-release.yml` đăng thêm `calendar-<phiên bản>-unsigned.ipa` và tệp `.sha256`. Job này lỗi thì APK vẫn còn nguyên, chỉ cần chạy lại riêng job đó. Build ở máy Mac: `bash iosApp/scripts/package-ipa.sh <phiên bản>`.

**IPA chưa ký nên không cài thẳng lên iPhone được.** iOS chỉ chạy app đã ký và có provisioning profile hợp lệ ([Apple TN3125](https://developer.apple.com/documentation/technotes/tn3125-inside-code-signing-provisioning-profiles)), nên phải ký lại bằng chứng chỉ của bạn trước khi cài. Muốn thử trên máy mình mà không trả phí thì mở dự án bằng Xcode với Apple Account miễn phí (Personal Team); [profile hết hạn sau 7 ngày](https://developer.apple.com/help/account/basics/about-your-developer-account/), khi đó phải build và cài lại.

### Cần thêm gì để lên TestFlight

Hiện chưa có bước ký hay tải lên TestFlight. Cần chuẩn bị:

1. Tài khoản [Apple Developer Program](https://developer.apple.com/help/account/membership/program-enrollment/) trả phí (99 USD mỗi năm, giá có thể khác theo khu vực), Apple Account bật xác thực hai lớp.
2. App ID tường minh `com.damminhchien.calendar` và bản ghi app trong App Store Connect dùng bundle ID đó.
3. Chứng chỉ **Apple Distribution**, xuất ra `.p12` có mật khẩu.
4. Provisioning profile loại **App Store Connect** cho App ID trên, gắn với chứng chỉ ở mục 3.
5. [Team API key](https://developer.apple.com/documentation/appstoreconnectapi/creating-api-keys-for-app-store-connect-api) của App Store Connect để CI tải bản build lên (tệp `.p8` chỉ tải về được một lần).

Tên GitHub secret đề xuất (Settings > Secrets and variables > Actions):

| Secret | Nội dung |
| --- | --- |
| `BUILD_CERTIFICATE_BASE64` | Tệp `.p12` mã hóa base64 |
| `P12_PASSWORD` | Mật khẩu của tệp `.p12` |
| `BUILD_PROVISION_PROFILE_BASE64` | Provisioning profile mã hóa base64 |
| `KEYCHAIN_PASSWORD` | Chuỗi ngẫu nhiên tự đặt, cho keychain tạm trên máy build |
| `APPLE_TEAM_ID` | Team ID của tài khoản developer |
| `ASC_KEY_ID` | Key ID của API key |
| `ASC_ISSUER_ID` | Issuer ID của team |
| `ASC_API_KEY_P8_BASE64` | Tệp `.p8` mã hóa base64 |

Nếu để Xcode tự ký bằng API key (cloud signing) thì bỏ được bốn secret đầu và mục 3, 4; API key khi đó cần quyền Admin.

Trước lần tải lên đầu tiên, app còn cần `PrivacyInfo.xcprivacy` khai báo việc dùng UserDefaults, vì [App Store Connect không nhận app thiếu khai báo này](https://developer.apple.com/documentation/bundleresources/describing-use-of-required-reason-api).
