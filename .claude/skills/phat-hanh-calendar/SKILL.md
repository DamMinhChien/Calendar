---
name: phat-hanh-calendar
description: Dùng khi Chiến nói "đánh tag", "phát hành", "release", "ra bản mới", "deploy bản vX.Y.Z" hoặc muốn đưa một phiên bản Calendar lên GitHub Release. Chạy quy trình nâng phiên bản, ghi chú Có gì mới, kiểm tra, merge dev vào main và đẩy tag bằng scripts/release.sh.
---

# Phát hành Calendar

Tag `app-vX.Y.Z` kích hoạt `app-release.yml`: ký APK và tạo GitHub Release công khai. Chỉ làm khi Chiến yêu cầu phát hành. Tag `v…` là của web, không dùng cho app.

## Các bước

1. Chốt số phiên bản: `android-versionName` trong `mobile/gradle/libs.versions.toml`. Chiến chưa nói thì đề xuất tăng số cuối và hỏi lại.
2. Viết ghi chú "Có gì mới" (chưa commit) ở ba nơi trong `mobile/shared/src/commonMain/`: `composeResources/values/whats_new.xml`, `composeResources/values-en/whats_new.xml`, `kotlin/com/damminhchien/calendar/ui/app/WhatsNewCatalog.kt`.
3. Trên nhánh `dev`: `bash mobile/scripts/release.sh X.Y.Z --dry-run`, qua rồi chạy lại bỏ `--dry-run`. Script nâng phiên bản, kiểm tra, merge `dev` vào `main`, đánh tag và đẩy tag.
4. Báo số phiên bản, commit và kết quả workflow. Tag đã đẩy thì không xóa hay dời.
