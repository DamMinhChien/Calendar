package com.damminhchien.calendar.di

import com.damminhchien.calendar.settings.SettingsStore
import com.damminhchien.calendar.settings.SettingsStoreImpl
import org.koin.dsl.module

/** Phần Koin dùng chung; nền tảng khai báo thêm `Settings` cụ thể. */
val sharedModule = module {
    single<SettingsStore> { SettingsStoreImpl(get()) }
}
