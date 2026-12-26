## What changed and why

<!-- Short description. If it fixes an issue, write "Closes #123". -->

## How it was tested

- [ ] `cd mobile && ./gradlew :androidApp:assembleDebug`
- [ ] `cd mobile && ./gradlew :core:testAndroidHostTest :androidApp:testDebugUnitTest`
- [ ] `cd mobile && ./gradlew detekt`
- [ ] `pnpm typecheck && pnpm build` (web changes)
- [ ] Tried on an emulator or a real device (say so if not)

## Checklist

- [ ] The PR targets `dev` (only `dev` is merged into `main`)
- [ ] Commits use a Conventional Commits prefix (`feat:`, `fix:`, ...)
- [ ] No secrets, keystores or `.env` files
