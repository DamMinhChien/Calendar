package com.damminhchien.calendar

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.collectAsState
import androidx.compose.ui.Modifier
import com.damminhchien.calendar.settings.SettingsStore
import com.damminhchien.calendar.ui.app.AppActions
import com.damminhchien.calendar.ui.DarkPalette
import com.damminhchien.calendar.ui.LightPalette
import com.damminhchien.calendar.ui.LocalPalette
import com.damminhchien.calendar.ui.app.AppScaffold
import com.damminhchien.calendar.ui.app.LocalAppActions
import com.damminhchien.calendar.ui.app.LocalAppDark
import com.damminhchien.calendar.ui.app.UpdateDialog
import com.damminhchien.calendar.ui.app.WhatsNew
import com.damminhchien.calendar.ui.appTypography
import com.damminhchien.calendar.ui.toColorScheme
import org.koin.compose.koinInject

/** Gốc giao diện app. */
@Composable
fun App(modifier: Modifier = Modifier, appActions: AppActions = AppActions()) {
    val store = koinInject<SettingsStore>()
    val dark = when (store.settings.collectAsState().value.appDarkMode) {
        "dark" -> true
        "light" -> false
        else -> isSystemInDarkTheme()
    }
    val palette = if (dark) DarkPalette else LightPalette
    MaterialTheme(colorScheme = palette.toColorScheme(dark), typography = appTypography()) {
        Surface(modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) {
            CompositionLocalProvider(LocalAppActions provides appActions, LocalAppDark provides dark, LocalPalette provides palette) {
                AppScaffold()
                appActions.availableUpdate?.let { UpdateDialog(it, appActions.openUrl, appActions.onDismissUpdate) }
                appActions.whatsNewVersion?.let { WhatsNew(it, appActions.onDismissWhatsNew) }
            }
        }
    }
}
