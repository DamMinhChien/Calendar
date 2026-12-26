package com.damminhchien.calendar.update

import android.util.Log
import com.damminhchien.calendar.AppInfo
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

/** Hỏi GitHub Releases xem có bản mới không; yêu cầu không mang dữ liệu cá nhân nào ngoài địa chỉ IP và User-Agent chung. */
class UpdateChecker(private val currentVersion: String) {
    suspend fun check(): UpdateResult = withContext(Dispatchers.IO) {
        try {
            checkReleases(download(), currentVersion)
        } catch (e: IOException) {
            Log.w(TAG, "Không kiểm tra được bản mới", e)
            UpdateResult.Failed
        }
    }

    private fun download(): String {
        val connection = URL(RELEASES_URL).openConnection() as HttpURLConnection
        try {
            connection.connectTimeout = TIMEOUT_MILLIS
            connection.readTimeout = TIMEOUT_MILLIS
            connection.setRequestProperty("Accept", "application/vnd.github+json")
            connection.setRequestProperty("User-Agent", AppInfo.USER_AGENT)
            val code = connection.responseCode
            if (code != HttpURLConnection.HTTP_OK) throw IOException("HTTP $code")
            return connection.inputStream.bufferedReader().use { it.readText() }
        } finally {
            connection.disconnect()
        }
    }

    private companion object {
        const val TAG = "UpdateChecker"
        const val RELEASES_URL = "https://api.github.com/repos/${AppInfo.GITHUB_REPO}/releases?per_page=100"
        const val TIMEOUT_MILLIS = 10_000
    }
}
