package com.damminhchien.calendar.ui.app

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import calendar.shared.generated.resources.Res
import calendar.shared.generated.resources.home_placeholder
import calendar.shared.generated.resources.home_title
import com.damminhchien.calendar.ui.Spacing
import org.jetbrains.compose.resources.stringResource

/** Màn khung: tính năng lịch sẽ viết ở đây. */
@Composable
internal fun HomeScreen() {
    Column(Modifier.fillMaxSize().statusBarsPadding().padding(Spacing.xxxl)) {
        ScreenTitle(stringResource(Res.string.home_title))
        Text(
            stringResource(Res.string.home_placeholder),
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.padding(top = Spacing.xl),
        )
    }
}
