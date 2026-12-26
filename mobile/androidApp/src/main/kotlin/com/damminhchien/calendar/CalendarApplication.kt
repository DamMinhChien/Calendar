package com.damminhchien.calendar

import android.app.Application
import com.damminhchien.calendar.di.sharedModule
import com.russhwolf.settings.Settings
import com.russhwolf.settings.SharedPreferencesSettings
import org.koin.android.ext.koin.androidContext
import org.koin.core.context.startKoin
import org.koin.dsl.module

class CalendarApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        startKoin {
            androidContext(this@CalendarApplication)
            modules(
                sharedModule,
                module {
                    single<Settings> {
                        SharedPreferencesSettings(
                            this@CalendarApplication.getSharedPreferences("calendar_settings", MODE_PRIVATE),
                        )
                    }
                },
            )
        }
    }
}
