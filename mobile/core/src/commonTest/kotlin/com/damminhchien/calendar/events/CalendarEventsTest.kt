package com.damminhchien.calendar.events

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class CalendarEventsTest {
    private fun ids(day: Int, month: Int, year: Int) = eventsOn(day, month, year).map { it.id }

    @Test
    fun `ngày lễ dương lịch và âm lịch`() {
        assertTrue(eventsOn(2, 9, 2026).first().isOffDay)
        assertTrue("vn_lunar_01_01" in ids(17, 2, 2026))
    }

    @Test
    fun `ngày tính theo thứ trong tháng`() {
        assertTrue("fun_mothers_day" in ids(10, 5, 2026))
        assertTrue("fun_thanksgiving" in ids(26, 11, 2026))
    }

    @Test
    fun `sắp tới bỏ Mùng 1 và Rằm, sắp theo ngày`() {
        val upcoming = upcomingEvents(27, 12, 2026)
        assertEquals(3, upcoming.size)
        assertTrue(upcoming.none { it.event.isMoonMarker })
        assertEquals(upcoming.sortedBy { it.daysUntil }, upcoming)
    }

    @Test
    fun `hình dán của Giáng sinh`() {
        assertEquals("🎅", stickerFor(25, 12, 2026))
    }
}
