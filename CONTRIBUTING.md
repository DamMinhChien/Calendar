# Contributing to Calendar

Thanks for your interest. Calendar is a lunar calendar and weather app: a web app (Astro, React) and native Android and iOS apps (Kotlin Multiplatform) in `mobile/`.

By participating, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Before you start

- Small bugs and typos: open a pull request directly.
- New features or larger changes: open an [issue](https://github.com/DamMinhChien/Calendar/issues/new/choose) to discuss it first.

## Workflow

1. Fork the repository and create a branch from `dev`.
2. Make your change and run the checks below.
3. Open a pull request against **`dev`**. `main` only receives merges from `dev`.

## Setup

Web: Node and pnpm.

```bash
pnpm install
pnpm typecheck && pnpm build
```

App: JDK 21 and the Android SDK; iOS also needs a Mac with Xcode and XcodeGen.

```bash
cd mobile
git config core.hooksPath mobile/.githooks
./gradlew detekt :core:testAndroidHostTest :androidApp:testDebugUnitTest :androidApp:assembleDebug
```

## Commit messages

Use a [Conventional Commits](https://www.conventionalcommits.org) prefix: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `build:`, `ci:`, `chore:`.

## Project structure

| Path | Role |
|---|---|
| `src/`, `public/` | Web app. |
| `mobile/core/` | Pure Kotlin logic (lunar calendar, weather, settings). Unit tested. |
| `mobile/shared/` | Compose UI for Android. |
| `mobile/androidApp/`, `mobile/iosApp/` | The Android and iOS apps. |
| `site/` | Landing page (plain HTML), deployed to GitHub Pages from `main`. |

## Never commit

Secrets, keystores, `.env`, `local.properties`.
