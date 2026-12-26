# Calendar

Lịch âm dương và thời tiết: web ở gốc repo (Astro + React, Vercel), app Android và iOS ở `mobile/` (Kotlin Multiplatform), trang giới thiệu ở `site/` (GitHub Pages).

## Nguyên tắc làm việc

- **Dùng thư viện đã được chứng minh trước, tự viết sau.**
- Phiên bản thư viện app khai ở `mobile/gradle/libs.versions.toml`.
- Không commit secret, keystore, `.env`, `local.properties`.
- **Nhánh và phát hành:** làm việc trên `dev`; `main` chỉ nhận merge từ `dev`. App phát hành bằng tag `app-vX.Y.Z` từ `main`; tag `vX.Y.Z` là của web.
- Commit tiếng Việt, tiền tố Conventional Commits.

## Lệnh thường dùng

- Web: `pnpm install`, `pnpm dev`, `pnpm typecheck`, `pnpm build`.
- App (trong `mobile/`): `./gradlew detekt`, `./gradlew :core:testAndroidHostTest`, `./gradlew :androidApp:assembleDebug`.
- Phát hành app: skill `phat-hanh-calendar` (`mobile/scripts/release.sh`).

## Bộ công cụ agent (APM)

`.apm/` là nguồn duy nhất cho rule, skill, agent; `.claude/`, `.agents/`, `.codex/` là bản sinh bởi `apm install`.
