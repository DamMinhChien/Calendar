package com.damminhchien.calendar.lunar

import kotlin.test.Test
import kotlin.test.assertEquals

class LunarCalendarTest {
    @Test
    fun `mùng 1 Tết các năm`() {
        assertEquals(LunarDate(1, 1, 2024, false), solarToLunar(10, 2, 2024))
        assertEquals(LunarDate(1, 1, 2025, false), solarToLunar(29, 1, 2025))
        assertEquals(LunarDate(1, 1, 2026, false), solarToLunar(17, 2, 2026))
        assertEquals(LunarDate(1, 1, 2027, false), solarToLunar(6, 2, 2027))
    }

    @Test
    fun `trung thu và giao thừa`() {
        assertEquals(LunarDate(15, 8, 2026, false), solarToLunar(25, 9, 2026))
        assertEquals(LunarDate(29, 12, 2025, false), solarToLunar(16, 2, 2026))
    }

    @Test
    fun `tháng 6 nhuận năm 2025`() {
        assertEquals(LunarDate(1, 6, 2025, true), solarToLunar(25, 7, 2025))
    }

    @Test
    fun `can chi`() {
        assertEquals("Bính Ngọ", canChiYear(2026))
        assertEquals("Giáp Thìn", canChiDay(10, 2, 2024))
        assertEquals("Bính Dần", canChiMonth(LunarDate(1, 1, 2024, false)))
    }
}
