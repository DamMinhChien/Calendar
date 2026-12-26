package com.damminhchien.calendar.weather

import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.double
import kotlinx.serialization.json.int
import kotlinx.serialization.json.intOrNull
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

data class Coordinates(val latitude: Double, val longitude: Double)

object Places {
    /** Xã Cường Lợi, tỉnh Thái Nguyên (xã Cường Lợi thuộc huyện Na Rì, Bắc Kạn trước đây). */
    val homeTown = Coordinates(latitude = 22.2744, longitude = 106.2109)
}

/** Nhóm trạng thái trời theo mã WMO mà Open-Meteo trả về. */
enum class WeatherKind { CLEAR, PARTLY_CLOUDY, CLOUDY, FOG, DRIZZLE, RAIN, SNOW, SHOWERS, THUNDERSTORM }

data class Weather(
    val temperature: Double,
    val feelsLike: Double,
    val humidity: Int,
    val windSpeed: Double,
    val code: Int,
    val max: Double,
    val min: Double,
    /** Khả năng mưa trong ngày (%), null nếu nguồn không có. */
    val rainChance: Int?,
) {
    val kind: WeatherKind get() = weatherKind(code)
}

@Suppress("MagicNumber") // Bảng mã WMO.
fun weatherKind(code: Int): WeatherKind = when (code) {
    0 -> WeatherKind.CLEAR
    1, 2 -> WeatherKind.PARTLY_CLOUDY
    45, 48 -> WeatherKind.FOG
    in 51..57 -> WeatherKind.DRIZZLE
    in 61..67 -> WeatherKind.RAIN
    in 71..77, 85, 86 -> WeatherKind.SNOW
    in 80..82 -> WeatherKind.SHOWERS
    in 95..99 -> WeatherKind.THUNDERSTORM
    else -> WeatherKind.CLOUDY
}

/** Open-Meteo: miễn phí cho mục đích phi thương mại, không cần khóa. */
fun weatherUrl(place: Coordinates): String = "https://api.open-meteo.com/v1/forecast" +
    "?latitude=${place.latitude}&longitude=${place.longitude}" +
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m" +
    "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
    "&timezone=auto&forecast_days=1"

private val lenientJson = Json { ignoreUnknownKeys = true }

/** Đọc phản hồi của [weatherUrl]; null khi JSON hỏng hoặc thiếu trường bắt buộc. */
fun parseWeather(json: String): Weather? = runCatching {
    val root = lenientJson.parseToJsonElement(json).jsonObject
    val current = root.getValue("current").jsonObject
    val daily = root.getValue("daily").jsonObject
    Weather(
        temperature = current.number("temperature_2m"),
        feelsLike = current.number("apparent_temperature"),
        humidity = current.getValue("relative_humidity_2m").jsonPrimitive.int,
        windSpeed = current.number("wind_speed_10m"),
        code = current.getValue("weather_code").jsonPrimitive.int,
        max = daily.getValue("temperature_2m_max").jsonArray.first().jsonPrimitive.double,
        min = daily.getValue("temperature_2m_min").jsonArray.first().jsonPrimitive.double,
        rainChance = daily["precipitation_probability_max"]?.jsonArray?.firstOrNull()?.jsonPrimitive?.intOrNull,
    )
}.getOrNull()

private fun JsonObject.number(key: String): Double = getValue(key).jsonPrimitive.double
