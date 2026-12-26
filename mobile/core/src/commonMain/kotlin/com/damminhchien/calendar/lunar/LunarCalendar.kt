@file:Suppress("MagicNumber", "MatchingDeclarationName") // Hằng số thiên văn của thuật toán.

package com.damminhchien.calendar.lunar

import kotlin.math.PI
import kotlin.math.floor
import kotlin.math.sin

/*
 * Âm lịch Việt Nam (múi giờ +7) theo thuật toán của Hồ Ngọc Đức, dựa trên công thức trong
 * "Astronomical Algorithms" của Jean Meeus.
 */

data class LunarDate(val day: Int, val month: Int, val year: Int, val leap: Boolean)

private const val TIME_ZONE = 7.0
private const val SYNODIC_MONTH = 29.530588853
private const val DEGREE = PI / 180

private val CAN = listOf("Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý")
private val CHI = listOf("Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi")

fun solarToLunar(day: Int, month: Int, year: Int): LunarDate {
    val dayNumber = julianDay(day, month, year)
    val k = floor((dayNumber - 2415021.076998695) / SYNODIC_MONTH).toInt()
    var monthStart = newMoonDay(k + 1)
    if (monthStart > dayNumber) monthStart = newMoonDay(k)
    var a11 = lunarMonth11(year)
    var b11 = a11
    var lunarYear: Int
    if (a11 >= monthStart) {
        lunarYear = year
        a11 = lunarMonth11(year - 1)
    } else {
        lunarYear = year + 1
        b11 = lunarMonth11(year + 1)
    }
    val diff = (monthStart - a11) / 29
    var lunarMonth = diff + 11
    var leap = false
    if (b11 - a11 > 365) {
        val leapOffset = leapMonthOffset(a11)
        if (diff >= leapOffset) {
            lunarMonth = diff + 10
            leap = diff == leapOffset
        }
    }
    if (lunarMonth > 12) lunarMonth -= 12
    if (lunarMonth >= 11 && diff < 4) lunarYear -= 1
    return LunarDate(dayNumber - monthStart + 1, lunarMonth, lunarYear, leap)
}

fun canChiDay(day: Int, month: Int, year: Int): String {
    val jd = julianDay(day, month, year)
    return "${CAN[(jd + 9) % 10]} ${CHI[(jd + 1) % 12]}"
}

fun canChiMonth(date: LunarDate): String =
    "${CAN[(date.year * 12 + date.month + 3) % 10]} ${CHI[(date.month + 1) % 12]}"

fun canChiYear(year: Int): String = "${CAN[(year + 6) % 10]} ${CHI[(year + 8) % 12]}"

private fun julianDay(day: Int, month: Int, year: Int): Int {
    val a = (14 - month) / 12
    val y = year + 4800 - a
    val m = month + 12 * a - 3
    return day + (153 * m + 2) / 5 + 365 * y + y / 4 - y / 100 + y / 400 - 32045
}

/** Ngày Julius (theo giờ Việt Nam) của lần trăng non thứ [k] tính từ 1/1/1900. */
private fun newMoonDay(k: Int): Int {
    val t = k / 1236.85
    val t2 = t * t
    val t3 = t2 * t
    var jd = 2415020.75933 + 29.53058868 * k + 0.0001178 * t2 - 0.000000155 * t3
    jd += 0.00033 * sin((166.56 + 132.87 * t - 0.009173 * t2) * DEGREE)
    val m = (359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3) * DEGREE
    val mp = (306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3) * DEGREE
    val f = (21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3) * DEGREE
    var c = (0.1734 - 0.000393 * t) * sin(m) + 0.0021 * sin(2 * m)
    c += -0.4068 * sin(mp) + 0.0161 * sin(2 * mp) - 0.0004 * sin(3 * mp)
    c += 0.0104 * sin(2 * f) - 0.0051 * sin(m + mp) - 0.0074 * sin(m - mp)
    c += 0.0004 * sin(2 * f + m) - 0.0004 * sin(2 * f - m) - 0.0006 * sin(2 * f + mp)
    c += 0.0010 * sin(2 * f - mp) + 0.0005 * sin(2 * mp + m)
    val deltaT = if (t < -11) {
        0.001 + 0.000839 * t + 0.0002261 * t2 - 0.00000845 * t3 - 0.000000081 * t * t3
    } else {
        -0.000278 + 0.000265 * t + 0.000262 * t2
    }
    return floor(jd + c - deltaT + 0.5 + TIME_ZONE / 24).toInt()
}

/** Cung hoàng đạo (0..11, mỗi cung 30 độ) của mặt trời lúc nửa đêm ngày [dayNumber] giờ Việt Nam. */
private fun sunSector(dayNumber: Int): Int {
    val t = (dayNumber - 0.5 - TIME_ZONE / 24 - 2451545.0) / 36525
    val t2 = t * t
    val m = (357.52910 + 35999.05030 * t - 0.0001559 * t2 - 0.00000048 * t * t2) * DEGREE
    val l0 = 280.46645 + 36000.76983 * t + 0.0003032 * t2
    var dl = (1.914600 - 0.004817 * t - 0.000014 * t2) * sin(m)
    dl += (0.019993 - 0.000101 * t) * sin(2 * m) + 0.000290 * sin(3 * m)
    var longitude = (l0 + dl) * DEGREE
    longitude -= 2 * PI * floor(longitude / (2 * PI))
    return floor(longitude / PI * 6).toInt()
}

/** Ngày bắt đầu tháng 11 âm lịch (tháng chứa đông chí) của năm dương [year]. */
private fun lunarMonth11(year: Int): Int {
    val k = floor((julianDay(31, 12, year) - 2415021) / SYNODIC_MONTH).toInt()
    val newMoon = newMoonDay(k)
    return if (sunSector(newMoon) >= 9) newMoonDay(k - 1) else newMoon
}

/** Tháng nhuận là tháng đầu tiên sau tháng 11 không chứa trung khí. */
private fun leapMonthOffset(a11: Int): Int {
    val k = floor((a11 - 2415021.076998695) / SYNODIC_MONTH + 0.5).toInt()
    var i = 1
    var arc = sunSector(newMoonDay(k + i))
    do {
        val last = arc
        i++
        arc = sunSector(newMoonDay(k + i))
    } while (arc != last && i < 14)
    return i - 1
}
