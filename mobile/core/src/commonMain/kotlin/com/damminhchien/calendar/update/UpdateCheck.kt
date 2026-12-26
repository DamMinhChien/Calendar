package com.damminhchien.calendar.update

import com.damminhchien.calendar.AppInfo
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

/** Một bản phát hành của app trên GitHub Releases. */
data class ReleaseInfo(
    val tag: String,
    val pageUrl: String,
    /** Liên kết tải APK, null nếu bản phát hành không đính kèm APK. */
    val apkUrl: String?,
    val notes: String,
) {
    /** Số phiên bản, ví dụ "1.2.0" từ tag "app-v1.2.0". */
    val version: String get() = tag.removePrefix(AppInfo.TAG_PREFIX)
}

/** Kết quả một lần kiểm tra cập nhật. */
sealed interface UpdateResult {
    data class Available(val release: ReleaseInfo) : UpdateResult
    data object UpToDate : UpdateResult
    data object Failed : UpdateResult
}

/** Tách "v1.2.3-beta" thành các số [1, 2, 3] (bỏ hậu tố); null nếu không phải dạng số phiên bản. */
private fun parseVersion(text: String): List<Int>? {
    val core = text.trim().removePrefix("v").removePrefix("V").substringBefore('-').substringBefore('+')
    return core.split('.').map { it.toIntOrNull() ?: return null }
}

/** true khi các số của [remote] lớn hơn [current] (thiếu thành phần coi là 0); không hiểu được thì false. */
fun isNewerVersion(remote: String, current: String): Boolean {
    val r = parseVersion(remote) ?: return false
    val c = parseVersion(current) ?: return false
    for (i in 0 until maxOf(r.size, c.size)) {
        val diff = r.getOrElse(i) { 0 } - c.getOrElse(i) { 0 }
        if (diff != 0) return diff > 0
    }
    // Cùng số thì không mới hơn, kể cả bản tiền phát hành (1.0.0-beta so với 1.0.0).
    return false
}

private val lenientJson = Json { ignoreUnknownKeys = true }

/**
 * Đọc phản hồi `GET /repos/{owner}/{repo}/releases`, chỉ giữ bản phát hành chính thức của app (tag "app-v...");
 * null khi JSON hỏng.
 */
fun parseAppReleases(json: String): List<ReleaseInfo>? = runCatching {
    lenientJson.parseToJsonElement(json).jsonArray.mapNotNull { toAppRelease(it.jsonObject) }
}.getOrNull()

/** So bản mới nhất trong [json] với bản [currentVersion] đang chạy. */
fun checkReleases(json: String, currentVersion: String): UpdateResult {
    val releases = parseAppReleases(json) ?: return UpdateResult.Failed
    val latest = releases.fold<ReleaseInfo, ReleaseInfo?>(null) { best, next ->
        if (best == null || isNewerVersion(next.version, best.version)) next else best
    }
    return if (latest != null && isNewerVersion(latest.version, currentVersion)) {
        UpdateResult.Available(latest)
    } else {
        UpdateResult.UpToDate
    }
}

private fun toAppRelease(root: JsonObject): ReleaseInfo? {
    val tag = root.str("tag_name")?.takeIf { it.startsWith(AppInfo.TAG_PREFIX) } ?: return null
    if (root.flag("draft") || root.flag("prerelease")) return null
    val apk = root["assets"]?.jsonArray
        ?.map { it.jsonObject }
        ?.firstOrNull { it.str("name")?.endsWith(".apk", ignoreCase = true) == true }
        ?.str("browser_download_url")
    return ReleaseInfo(tag, root.str("html_url").orEmpty(), apk, cleanReleaseNotes(root.str("body").orEmpty()))
}

private fun JsonObject.str(key: String): String? = this[key]?.jsonPrimitive?.takeIf { it.isString }?.content

private fun JsonObject.flag(key: String): Boolean = this[key]?.jsonPrimitive?.booleanOrNull == true
