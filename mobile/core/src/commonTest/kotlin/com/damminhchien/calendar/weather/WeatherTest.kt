package com.damminhchien.calendar.weather

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull
import kotlin.test.assertTrue

class WeatherTest {
    @Test
    fun `đọc phản hồi của Open-Meteo`() {
        val json = """
            {"latitude":22.25,"current":{"time":"2026-01-01T10:00","temperature_2m":18.4,"relative_humidity_2m":81,
             "apparent_temperature":17.9,"weather_code":61,"wind_speed_10m":5.2},
             "daily":{"temperature_2m_max":[22.1],"temperature_2m_min":[14.0],"precipitation_probability_max":[70]}}
        """.trimIndent()
        assertEquals(Weather(18.4, 17.9, 81, 5.2, 61, 22.1, 14.0, 70), parseWeather(json))
        assertEquals(WeatherKind.RAIN, parseWeather(json)?.kind)
    }

    @Test
    fun `đọc dự báo theo giờ từ giờ hiện tại và theo ngày`() {
        val json = """
            {"current":{"time":"2026-01-01T10:15","temperature_2m":18.4,"relative_humidity_2m":81,
             "apparent_temperature":17.9,"weather_code":0,"wind_speed_10m":5.2},
             "hourly":{"time":["2026-01-01T09:00","2026-01-01T10:00","2026-01-01T11:00"],"temperature_2m":[17.0,18.0,19.0]},
             "daily":{"time":["2026-01-01"],"weather_code":[61],"temperature_2m_max":[22.1],"temperature_2m_min":[14.0],
             "precipitation_sum":[1.5],"uv_index_max":[5.7]}}
        """.trimIndent()
        val weather = parseWeather(json)!!
        assertEquals(listOf(HourForecast(10, 18.0), HourForecast(11, 19.0)), weather.hours)
        assertEquals(listOf(DayForecast(1, 1, 2026, 61, 22.1, 14.0)), weather.days)
        assertEquals(1.5, weather.precipitation)
        assertEquals(5.7, weather.uvIndex)
    }

    @Test
    fun `JSON hỏng hoặc lỗi từ máy chủ thì trả null`() {
        assertNull(parseWeather("không phải json"))
        assertNull(parseWeather("""{"error":true}"""))
    }

    @Test
    fun `địa chỉ có đúng tọa độ quê`() {
        assertTrue("latitude=22.2744&longitude=106.2109" in weatherUrl(Places.homeTown))
    }
}
