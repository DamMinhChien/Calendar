<div align="center">

**Tiếng Việt** | [English](README.en.md)

<img src="public/logo.png" width="112" alt="Logo Lịch">

# Calendar

**Lịch âm dương và thời tiết cho Android, iOS và web.**

[![Tải APK](https://img.shields.io/badge/T%E1%BA%A2I%20APK%20(ANDROID)-28a745?style=for-the-badge&logo=android&logoColor=white)](https://github.com/DamMinhChien/Calendar/releases/latest)
[![Bản web](https://img.shields.io/badge/M%E1%BB%9E%20B%E1%BA%A2N%20WEB-3F4FD8?style=for-the-badge)](https://calendar.devtoools.tech)

[![Android CI](https://github.com/DamMinhChien/Calendar/actions/workflows/app-ci.yml/badge.svg)](https://github.com/DamMinhChien/Calendar/actions/workflows/app-ci.yml)
[![iOS CI](https://github.com/DamMinhChien/Calendar/actions/workflows/app-ios-ci.yml/badge.svg)](https://github.com/DamMinhChien/Calendar/actions/workflows/app-ios-ci.yml)
[![Giấy phép: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

</div>

## Tính năng (app)

- Thời tiết hiện tại nơi bạn đang đứng và ở Cường Lợi, Thái Nguyên (dữ liệu [Open-Meteo](https://open-meteo.com)).
- Lịch tháng dương kèm âm lịch, can chi ngày, tháng, năm.
- Giao diện sáng và tối, tiếng Việt và tiếng Anh (Android).
- Tự báo khi có bản mới (Android). Không tài khoản, không quảng cáo.

## Cài đặt

- **Android 9+:** tải `calendar-<phiên bản>.apk` ở [Releases](https://github.com/DamMinhChien/Calendar/releases/latest), mở tệp và cho phép cài từ nguồn này.
- **iOS 16+:** từ bản phát hành kế tiếp có `calendar-<phiên bản>-unsigned.ipa`, chưa ký nên phải ký lại mới cài được lên iPhone ([chi tiết](mobile/README.md#ipa-ios-chưa-ký)).

Kiểm tra tệp tải về: `sha256sum -c calendar-<phiên bản>.apk.sha256`.

## Quyền riêng tư

App chỉ xin vị trí gần đúng để hỏi thời tiết; tọa độ được gửi tới Open-Meteo, không lưu lại.

## Tự build

Web (Astro + React + TypeScript + Tailwind + shadcn UI + Biome):

```bash
pnpm install
pnpm dev
pnpm build
```

App: xem [`mobile/README.md`](mobile/README.md).

## Đóng góp

Xem [CONTRIBUTING.md](CONTRIBUTING.md), [quy tắc ứng xử](CODE_OF_CONDUCT.md) và [chính sách bảo mật](SECURITY.md). Giấy phép [MIT](LICENSE).
