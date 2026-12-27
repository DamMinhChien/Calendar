package com.damminhchien.calendar.update

/**
 * Bản phát hành mới hơn [currentVersion] trong [json], null nếu không có hoặc JSON hỏng.
 * Swift không đọc thẳng được `UpdateResult.Available.release` vì trùng tên hàm `release` của NSObject.
 */
fun newerRelease(json: String, currentVersion: String): ReleaseInfo? =
    (checkReleases(json, currentVersion) as? UpdateResult.Available)?.release
