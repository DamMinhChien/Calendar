package com.damminhchien.calendar.ui.app

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Code
import androidx.compose.runtime.Composable
import calendar.shared.generated.resources.Res
import calendar.shared.generated.resources.settings_section_support
import calendar.shared.generated.resources.settings_source_code
import com.damminhchien.calendar.AppInfo
import com.damminhchien.calendar.settings.AppSettings
import org.jetbrains.compose.resources.stringResource

@Composable
internal fun SettingsScreen(settings: AppSettings, onChange: SettingsChange) {
    val actions = LocalAppActions.current
    Page {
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
