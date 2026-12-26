package com.damminhchien.calendar.net

import com.damminhchien.calendar.AppInfo
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

private const val TIMEOUT_MILLIS = 10_000

/** GET đơn giản; yêu cầu chỉ kèm User-Agent chung. Ném [IOException] khi máy chủ không trả 200. */
fun httpGet(url: String, accept: String = "application/json"): String {
    val connection = URL(url).openConnection() as HttpURLConnection
    try {
        connection.connectTimeout = TIMEOUT_MILLIS
        connection.readTimeout = TIMEOUT_MILLIS
        connection.setRequestProperty("Accept", accept)
        connection.setRequestProperty("User-Agent", AppInfo.USER_AGENT)
        val code = connection.responseCode
        if (code != HttpURLConnection.HTTP_OK) throw IOException("HTTP $code")
        return connection.inputStream.bufferedReader().use { it.readText() }
    } finally {
        connection.disconnect()
    }
}
