<div align="center">

[Tiếng Việt](README.md) | **English**

<img src="public/logo.png" width="112" alt="Calendar logo">

# Calendar

**Vietnamese lunar calendar and weather for Android, iOS and the web.**

[Download the APK](https://github.com/DamMinhChien/Calendar/releases/latest) · [Web app](https://calendar.devtoools.tech)

</div>

## Features (mobile)

- Current weather where you are and in Cường Lợi, Thái Nguyên (data from [Open-Meteo](https://open-meteo.com)).
- Month calendar with lunar dates and sexagenary names.
- Light and dark themes, Vietnamese and English (Android).
- Update notifications (Android). No account, no ads.

## Install

- **Android 9+:** download `calendar-<version>.apk` from [Releases](https://github.com/DamMinhChien/Calendar/releases/latest), open it and allow installs from this source.
- **iOS 16+:** from the next release, `calendar-<version>-unsigned.ipa`. It is unsigned, so it must be signed before it installs on an iPhone (see below).

### Verify the download

Download the `.sha256` file next to the APK and run `sha256sum -c calendar-<version>.apk.sha256`.

### iOS: unsigned IPA and TestFlight

iOS only runs apps that are signed and carry a valid provisioning profile ([Apple TN3125](https://developer.apple.com/documentation/technotes/tn3125-inside-code-signing-provisioning-profiles)), so sign the IPA with your own certificate before installing it. To try the app without paying, open the project in Xcode with a free Apple Account; [the profile expires after 7 days](https://developer.apple.com/help/account/basics/about-your-developer-account/).

TestFlight is not set up. It needs:

- a paid [Apple Developer Program](https://developer.apple.com/help/account/membership/program-enrollment/) membership (99 USD a year, may vary by region)
- the explicit App ID `com.damminhchien.calendar` and an app record in App Store Connect
- an Apple Distribution certificate and an App Store Connect provisioning profile: secrets `BUILD_CERTIFICATE_BASE64`, `P12_PASSWORD`, `BUILD_PROVISION_PROFILE_BASE64`, `KEYCHAIN_PASSWORD`
- an App Store Connect team API key for uploads: secrets `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_API_KEY_P8_BASE64`, plus `APPLE_TEAM_ID`
- a `PrivacyInfo.xcprivacy` file in the app that declares its use of UserDefaults

With Xcode cloud signing through an Admin API key, the certificate and profile secrets are not needed.

## Privacy

The app asks for your approximate location only to request the weather; the coordinates are sent to Open-Meteo and not stored.

## Build from source

Web: `pnpm install && pnpm build`. Mobile: see [`mobile/README.md`](mobile/README.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Licensed under [MIT](LICENSE).
