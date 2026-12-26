---
description: Thông tin riêng dự án Calendar - stack, cấu trúc, CodeGraph, verify
---

# Dự án Calendar

## Tổng quan
- Tên: Calendar (Lịch) — lịch âm dương và thời tiết. Ba phần trong một repo:
  - **Web** (gốc repo): Astro + React + TypeScript + Tailwind, triển khai bằng Vercel từ `main`.
  - **App** (`mobile/`): Kotlin Multiplatform; Android (Compose), iOS (SwiftUI). Package `com.damminhchien.calendar`.
  - **Trang giới thiệu** (`site/`): HTML thuần, GitHub Pages từ `main`.
- Quy ước chi tiết: `CLAUDE.md` ở gốc repo.

## Verify
- Web: `pnpm typecheck && pnpm build`.
- App (trong `mobile/`): `./gradlew detekt :core:testAndroidHostTest :androidApp:testDebugUnitTest :androidApp:assembleDebug`.
- CI: `.github/workflows/app-ci.yml`, `app-ios-ci.yml`.

## Commit
- Tiếng Việt, tiền tố Conventional Commits (`feat:`, `fix:`…); hook `mobile/.githooks/commit-msg` kiểm tra.
