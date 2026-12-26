<div align="center">

[Tiếng Việt](README.md) | **English**

<img src="public/logo.png" width="112" alt="Calendar logo">

# Calendar

**Vietnamese lunar calendar and weather for Android, iOS and the web.**

[Download the APK](https://github.com/DamMinhChien/Calendar/releases/latest) · [Web app](https://calendar-app-chien.vercel.app)

</div>

## Features (mobile)

- Current weather where you are and in Cường Lợi, Thái Nguyên (data from [Open-Meteo](https://open-meteo.com)).
- Month calendar with lunar dates and sexagenary names.
- Light and dark themes, Vietnamese and English (Android).
- Update notifications (Android). No account, no ads.

## Install

- **Android 9+:** download `calendar-<version>.apk` from [Releases](https://github.com/DamMinhChien/Calendar/releases/latest), open it and allow installs from this source.
- **iOS 16+:** simulator builds only for now.

### Verify the download

Download the `.sha256` file next to the APK and run `sha256sum -c calendar-<version>.apk.sha256`.

## Privacy

The app asks for your approximate location only to request the weather; the coordinates are sent to Open-Meteo and not stored.

## Build from source

Web: `pnpm install && pnpm build`. Mobile: see [`mobile/README.md`](mobile/README.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Licensed under [MIT](LICENSE).
