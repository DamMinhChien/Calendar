package com.damminhchien.calendar.events

import com.damminhchien.calendar.lunar.LunarDate
import com.damminhchien.calendar.lunar.solarToLunar
import kotlinx.datetime.DateTimeUnit
import kotlinx.datetime.LocalDate
import kotlinx.datetime.isoDayNumber
import kotlinx.datetime.number
import kotlinx.datetime.plus

/** Thứ tự khai báo là thứ tự ưu tiên hiển thị. */
enum class EventImportance { NATIONAL_HOLIDAY, MAJOR, MINOR, FUN }

data class CalendarEvent(
    val id: String,
    val name: String,
    val shortName: String,
    val icon: String,
    val importance: EventImportance,
    val isOffDay: Boolean,
) {
    /** Mùng 1 và Rằm thường: đã có màu riêng trên ô lịch nên không coi là sự kiện. */
    val isMoonMarker: Boolean get() = id == "vn_lunar_mong_1" || id == "vn_lunar_ram"
}

data class UpcomingEvent(val event: CalendarEvent, val day: Int, val month: Int, val year: Int, val daysUntil: Int)

internal sealed interface EventWhen {
    data class Solar(val day: Int, val month: Int) : EventWhen
    data class Lunar(val day: Int, val month: Int) : EventWhen

    /** [weekday] theo web: 0 là Chủ nhật; [n] là lần thứ mấy trong tháng. */
    data class NthWeekday(val month: Int, val weekday: Int, val n: Int) : EventWhen
    data class DayOfYear(val day: Int) : EventWhen
    data object LunarYearEnd : EventWhen
    data object LunarFirst : EventWhen
    data object LunarFull : EventWhen
}

private const val DAYS_PER_WEEK = 7
private const val LAST_LUNAR_MONTH = 12
private const val YEAR_END_DAY = 29
private const val FULL_MOON_DAY = 15

/** Các tháng âm mà Rằm đã có tên riêng. */
private val namedFullMoons = setOf(1, 4, 7, 8, 10)

private fun EventWhen.matches(date: LocalDate, lunar: LunarDate): Boolean = when (this) {
    is EventWhen.Solar -> date.day == day && date.month.number == month
    is EventWhen.Lunar -> lunar.day == day && lunar.month == month
    is EventWhen.NthWeekday -> matches(date)
    is EventWhen.DayOfYear -> date.dayOfYear == day
    EventWhen.LunarYearEnd -> lunar.month == LAST_LUNAR_MONTH && lunar.day >= YEAR_END_DAY
    EventWhen.LunarFirst -> lunar.day == 1 && lunar.month != 1
    EventWhen.LunarFull -> lunar.day == FULL_MOON_DAY && lunar.month !in namedFullMoons
}

private fun EventWhen.NthWeekday.matches(date: LocalDate): Boolean {
    val sameDay = date.month.number == month && date.dayOfWeek.isoDayNumber % DAYS_PER_WEEK == weekday
    return sameDay && (date.day - 1) / DAYS_PER_WEEK + 1 == n
}

private fun eventsOn(date: LocalDate): List<CalendarEvent> {
    val lunar = solarToLunar(date.day, date.month.number, date.year)
    return eventRules.filter { it.first.matches(date, lunar) }.map { it.second }.sortedBy { it.importance }
}

/** Sự kiện của một ngày dương lịch, quan trọng nhất đứng đầu. */
fun eventsOn(day: Int, month: Int, year: Int): List<CalendarEvent> = eventsOn(LocalDate(year, month, day))

/** Sự kiện từ ngày cho trước, bỏ Mùng 1 và Rằm thường (giống mục "Sắp tới" trên web). */
fun upcomingEvents(day: Int, month: Int, year: Int, daysAhead: Int = 60, limit: Int = 3): List<UpcomingEvent> {
    val start = LocalDate(year, month, day)
    return (0..daysAhead).asSequence().flatMap { offset ->
        val date = start.plus(offset, DateTimeUnit.DAY)
        eventsOn(date).filterNot { it.isMoonMarker }
            .map { UpcomingEvent(it, date.day, date.month.number, date.year, offset) }
    }.take(limit).toList()
}

/** Emoji lớn in mờ trong ô lịch: hình riêng của ngày nếu có, không thì biểu tượng của sự kiện chính. */
fun stickerFor(day: Int, month: Int, year: Int): String? {
    val lunar = solarToLunar(day, month, year)
    fun key(m: Int, d: Int) = "${m.toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}"
    return dayStickers[key(month, day)]
        ?: dayStickers["lunar-${key(lunar.month, lunar.day)}"]
        ?: eventsOn(day, month, year).firstOrNull { !it.isMoonMarker }?.icon?.ifEmpty { null }
}
