package com.damminhchien.calendar.weather

import android.util.Log
import com.damminhchien.calendar.net.httpGet
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.IOException

private const val TAG = "WeatherClient"

/** Hỏi Open-Meteo thời tiết tại [place]; null khi mất mạng hoặc phản hồi lạ. */
suspend fun fetchWeather(place: Coordinates): Weather? = withContext(Dispatchers.IO) {
    try {
        parseWeather(httpGet(weatherUrl(place)))
    } catch (e: IOException) {
        Log.w(TAG, "Không lấy được thời tiết", e)
        null
    }
}
