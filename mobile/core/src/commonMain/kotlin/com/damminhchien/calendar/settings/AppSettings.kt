package com.damminhchien.calendar.settings

data class AppSettings(
    /** Tự hỏi GitHub xem có bản mới không khi mở app. */
    val autoCheckUpdate: Boolean = true,
    /** Báo bằng thông báo khi có bản mới, kể cả lúc không mở app (kiểm tra ngầm khoảng 12 giờ một lần). */
    val notifyUpdate: Boolean = false,
    /** Giao diện của app: "system", "light" hoặc "dark". */
    val appDarkMode: String = "system",
)

fun AppSettings.toMap(): Map<String, Any> = mapOf(
    "autoCheckUpdate" to autoCheckUpdate,
    "notifyUpdate" to notifyUpdate,
    "appDarkMode" to appDarkMode,
)

/** Giá trị thiếu hoặc sai kiểu rơi về mặc định. */
fun settingsFromMap(map: Map<String, Any?>): AppSettings {
    val default = AppSettings()
    return AppSettings(
        autoCheckUpdate = map["autoCheckUpdate"] as? Boolean ?: default.autoCheckUpdate,
        notifyUpdate = map["notifyUpdate"] as? Boolean ?: default.notifyUpdate,
        appDarkMode = map["appDarkMode"] as? String ?: default.appDarkMode,
    )
}
