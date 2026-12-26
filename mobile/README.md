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
