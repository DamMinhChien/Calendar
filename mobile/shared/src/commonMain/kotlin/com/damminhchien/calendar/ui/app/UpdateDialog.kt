package com.damminhchien.calendar.ui.app

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import calendar.shared.generated.resources.Res
import calendar.shared.generated.resources.update_default_notes
import calendar.shared.generated.resources.update_download
import calendar.shared.generated.resources.update_later
import calendar.shared.generated.resources.update_title
import calendar.shared.generated.resources.update_whats_new
import com.damminhchien.calendar.update.ReleaseInfo
import org.jetbrains.compose.resources.stringResource

private val NOTES_MAX_HEIGHT = 280.dp

/** Báo có bản mới: "Tải về" mở APK (hoặc trang phát hành nếu không có APK), "Để sau" đóng hộp. */
@Composable
internal fun UpdateDialog(release: ReleaseInfo, openUrl: (String) -> Unit, onDismiss: () -> Unit) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(stringResource(Res.string.update_title, release.version)) },
        text = {
            Column(Modifier.heightIn(max = NOTES_MAX_HEIGHT).verticalScroll(rememberScrollState())) {
                Text(
                    text = stringResource(Res.string.update_whats_new),
                    style = MaterialTheme.typography.titleSmall,
                    color = MaterialTheme.colorScheme.primary,
                )
                Text(
                    text = release.notes.ifBlank { stringResource(Res.string.update_default_notes) },
                    style = MaterialTheme.typography.bodyMedium,
                    modifier = Modifier.padding(top = 8.dp),
                )
            }
        },
        confirmButton = {
            TextButton(
                onClick = {
                    openUrl(release.apkUrl ?: release.pageUrl)
                    onDismiss()
                },
            ) { Text(stringResource(Res.string.update_download)) }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text(stringResource(Res.string.update_later)) } },
    )
}
