package com.damminhchien.calendar.weather

import kotlinx.datetime.LocalDate
import kotlinx.datetime.number
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.double
import kotlinx.serialization.json.doubleOrNull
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
    /** Lượng mưa cả ngày (mm). */
    val precipitation: Double = 0.0,
    val uvIndex: Double? = null,
    /** 24 giờ tới, tính từ giờ hiện tại. */
    val hours: List<HourForecast> = emptyList(),
    /** Dự báo các ngày, bắt đầu từ hôm nay. */
    val days: List<DayForecast> = emptyList(),
) {
    val kind: WeatherKind get() = weatherKind(code)
}

data class HourForecast(val hour: Int, val temperature: Double)

data class DayForecast(val day: Int, val month: Int, val year: Int, val code: Int, val max: Double, val min: Double) {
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
    "&hourly=temperature_2m" +
    "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,uv_index_max" +
    "&timezone=auto&forecast_days=7"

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
        precipitation = daily.firstDouble("precipitation_sum") ?: 0.0,
        uvIndex = daily.firstDouble("uv_index_max"),
        hours = parseHours(root["hourly"]?.jsonObject, current["time"]?.jsonPrimitive?.content),
        days = parseDays(daily),
    )
}.getOrNull()

private const val HOURS_SHOWN = 24

/** Độ dài "yyyy-MM-ddTHH", đủ để so hai mốc cùng giờ. */
private const val HOUR_PREFIX = 13

private fun JsonObject.values(key: String): List<JsonPrimitive> =
    this[key]?.jsonArray?.map { it.jsonPrimitive }.orEmpty()

private fun JsonObject.firstDouble(key: String): Double? = values(key).firstOrNull()?.doubleOrNull

private fun parseHours(hourly: JsonObject?, now: String?): List<HourForecast> {
    if (hourly == null || now == null) return emptyList()
    return hourly.values("time").map { it.content }
        .zip(hourly.values("temperature_2m"))
        .dropWhile { (time, _) -> time.take(HOUR_PREFIX) < now.take(HOUR_PREFIX) }
        .take(HOURS_SHOWN)
        .mapNotNull { (time, value) ->
            value.doubleOrNull?.let { HourForecast(time.drop(HOUR_PREFIX - 2).take(2).toInt(), it) }
        }
}

private fun parseDays(daily: JsonObject): List<DayForecast> {
    val codes = daily.values("weather_code")
    val max = daily.values("temperature_2m_max")
    val min = daily.values("temperature_2m_min")
    return daily.values("time").mapIndexedNotNull { index, time ->
        val date = LocalDate.parse(time.content)
        val code = codes.getOrNull(index)?.intOrNull
        val high = max.getOrNull(index)?.doubleOrNull
        val low = min.getOrNull(index)?.doubleOrNull
        if (code == null || high == null || low == null) null else DayForecast(date.day, date.month.number, date.year, code, high, low)
    }
}

private fun JsonObject.number(key: String): Double = getValue(key).jsonPrimitive.double
