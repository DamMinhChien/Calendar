package com.damminhchien.calendar.ui.app

import androidx.compose.runtime.compositionLocalOf
import com.damminhchien.calendar.update.ReleaseInfo
import com.damminhchien.calendar.update.UpdateResult
import com.damminhchien.calendar.weather.Coordinates
import com.damminhchien.calendar.weather.Weather

/** Việc chỉ Activity làm được, đưa xuống màn hình qua [LocalAppActions]. */
data class AppActions(
    /** Phiên bản đang chạy, ví dụ "1.0.0". */
    val appVersion: String = "",
    val locationGranted: Boolean = false,
    val onRequestLocation: () -> Unit = {},
    /** Vị trí hiện tại; null khi không lấy được. */
    val currentLocation: suspend () -> Coordinates? = { null },
    /** Thời tiết tại một nơi; null khi mất mạng. */
    val loadWeather: suspend (Coordinates) -> Weather? = { null },
    /** Hỏi GitHub Releases bản mới nhất (chạy ngoài luồng chính, không ném lỗi). */
    val checkUpdate: suspend () -> UpdateResult = { UpdateResult.Failed },
    /** Bản mới do lần tự kiểm tra tìm thấy và người dùng chưa bỏ qua; null nếu không có. */
    val availableUpdate: ReleaseInfo? = null,
    val onDismissUpdate: () -> Unit = {},
    /** Phiên bản cần báo "Có gì mới" (sau khi cập nhật); null nếu không cần hiện. */
    val whatsNewVersion: String? = null,
    val onDismissWhatsNew: () -> Unit = {},
    /** Mở liên kết bằng trình duyệt (trang phát hành hoặc tệp APK). */
    val openUrl: (String) -> Unit = {},
)

val LocalAppActions = compositionLocalOf { AppActions() }
