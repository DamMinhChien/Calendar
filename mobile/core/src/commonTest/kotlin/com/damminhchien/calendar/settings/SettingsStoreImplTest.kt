package com.damminhchien.calendar.settings

import com.russhwolf.settings.MapSettings
import kotlin.test.Test
import kotlin.test.assertEquals

class SettingsStoreImplTest {
    @Test
    fun `chưa lưu gì thì dùng mặc định`() {
        assertEquals(AppSettings(), SettingsStoreImpl(MapSettings()).settings.value)
    }

    @Test
    fun `lưu rồi đọc lại được`() {
        val storage = MapSettings()
        SettingsStoreImpl(storage).update { it.copy(appDarkMode = "dark", notifyUpdate = true) }
        assertEquals(AppSettings(appDarkMode = "dark", notifyUpdate = true), SettingsStoreImpl(storage).settings.value)
    }
}
