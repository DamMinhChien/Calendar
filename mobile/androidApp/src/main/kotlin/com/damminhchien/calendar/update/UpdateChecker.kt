package com.damminhchien.calendar.update

import android.util.Log
import com.damminhchien.calendar.AppInfo
import com.damminhchien.calendar.net.httpGet
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.IOException

/** Hỏi GitHub Releases xem có bản mới không; yêu cầu không mang dữ liệu cá nhân nào ngoài địa chỉ IP và User-Agent chung. */
class UpdateChecker(private val currentVersion: String) {
    suspend fun check(): UpdateResult = withContext(Dispatchers.IO) {
        try {
            checkReleases(httpGet(RELEASES_URL, "application/vnd.github+json"), currentVersion)
        } catch (e: IOException) {
            Log.w(TAG, "Không kiểm tra được bản mới", e)
            UpdateResult.Failed
        }
    }

    private companion object {
        const val TAG = "UpdateChecker"
        const val RELEASES_URL = "https://api.github.com/repos/${AppInfo.GITHUB_REPO}/releases?per_page=100"
    }
}
