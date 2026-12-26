package com.damminhchien.calendar.ui.app

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Code
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import calendar.shared.generated.resources.Res
import calendar.shared.generated.resources.nav_settings
import calendar.shared.generated.resources.settings_section_support
import calendar.shared.generated.resources.settings_source_code
import com.damminhchien.calendar.AppInfo
import com.damminhchien.calendar.settings.AppSettings
import com.damminhchien.calendar.ui.Spacing
import org.jetbrains.compose.resources.stringResource

@Composable
internal fun SettingsScreen(settings: AppSettings, onChange: SettingsChange) {
    val actions = LocalAppActions.current
    Column(Modifier.fillMaxSize().statusBarsPadding().verticalScroll(rememberScrollState()).padding(bottom = Spacing.xxxl)) {
        ScreenTitle(stringResource(Res.string.nav_settings), Modifier.padding(horizontal = Spacing.xxxl, vertical = Spacing.xl))
        UpdateSection(settings, onChange)
        SettingsCard(stringResource(Res.string.settings_section_support).uppercase()) {
            item {
                LinkRow(Icons.Outlined.Code, stringResource(Res.string.settings_source_code)) {
                    actions.openUrl(AppInfo.GITHUB_URL)
                }
            }
        }
    }
}
