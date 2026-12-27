package com.damminhchien.calendar.ui.app

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material.icons.outlined.WbSunny
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import cafe.adriel.voyager.navigator.tab.CurrentTab
import cafe.adriel.voyager.navigator.tab.LocalTabNavigator
import cafe.adriel.voyager.navigator.tab.Tab
import cafe.adriel.voyager.navigator.tab.TabNavigator
import cafe.adriel.voyager.navigator.tab.TabOptions
import calendar.shared.generated.resources.Res
import calendar.shared.generated.resources.nav_calendar
import calendar.shared.generated.resources.nav_settings
import calendar.shared.generated.resources.nav_weather
import com.damminhchien.calendar.settings.SettingsStore
import com.damminhchien.calendar.ui.LocalPalette
import org.jetbrains.compose.resources.stringResource
import org.koin.compose.koinInject

private object WeatherTab : Tab {
    override val options: TabOptions
        @Composable get() {
            val title = stringResource(Res.string.nav_weather)
            return remember(title) { TabOptions(0u, title) }
        }

    @Composable
    override fun Content() {
        WeatherScreen()
    }
}

private object CalendarTab : Tab {
    override val options: TabOptions
        @Composable get() {
            val title = stringResource(Res.string.nav_calendar)
            return remember(title) { TabOptions(1u, title) }
        }

    @Composable
    override fun Content() {
        CalendarScreen()
    }
}

private object SettingsTab : Tab {
    override val options: TabOptions
        @Composable get() {
            val title = stringResource(Res.string.nav_settings)
            return remember(title) { TabOptions(2u, title) }
        }

    @Composable
    override fun Content() {
        val store = koinInject<SettingsStore>()
        val settings by store.settings.collectAsState()
        SettingsScreen(settings) { transform -> store.update(transform) }
    }
}

@Composable
internal fun AppScaffold() {
    TabNavigator(WeatherTab) {
        Scaffold(
            containerColor = MaterialTheme.colorScheme.background,
            // Mỗi màn tự chừa thanh trạng thái, thanh dưới tự chừa thanh điều hướng.
            contentWindowInsets = WindowInsets(0, 0, 0, 0),
            bottomBar = {
                NavigationBar(containerColor = LocalPalette.current.surface) {
                    TabItem(WeatherTab, Icons.Outlined.WbSunny)
                    TabItem(CalendarTab, Icons.Outlined.CalendarMonth)
                    TabItem(SettingsTab, Icons.Outlined.Settings)
                }
            },
        ) { padding ->
            Box(Modifier.padding(padding)) { CurrentTab() }
        }
    }
}

@Composable
private fun RowScope.TabItem(tab: Tab, icon: ImageVector) {
    val navigator = LocalTabNavigator.current
    NavigationBarItem(
        selected = navigator.current.key == tab.key,
        onClick = { navigator.current = tab },
        icon = { Icon(icon, contentDescription = null) },
        label = { Text(tab.options.title) },
    )
}
