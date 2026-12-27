package com.damminhchien.calendar.ui.app

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.DarkMode
import androidx.compose.material.icons.outlined.LightMode
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import calendar.shared.generated.resources.Res
import calendar.shared.generated.resources.app_title
import calendar.shared.generated.resources.logo
import calendar.shared.generated.resources.toggle_to_dark
import calendar.shared.generated.resources.toggle_to_light
import com.damminhchien.calendar.settings.SettingsStore
import com.damminhchien.calendar.ui.BorderWidth
import com.damminhchien.calendar.ui.ControlSize
import com.damminhchien.calendar.ui.Corner
import com.damminhchien.calendar.ui.FontSize
import com.damminhchien.calendar.ui.IconSize
import com.damminhchien.calendar.ui.LocalPalette
import com.damminhchien.calendar.ui.Spacing
import com.damminhchien.calendar.ui.serifFamily
import kotlinx.coroutines.launch
import org.jetbrains.compose.resources.painterResource
import org.jetbrains.compose.resources.stringResource
import org.koin.compose.koinInject

/** Giao diện app đang tối hay sáng (đã tính cả chế độ theo hệ thống). */
val LocalAppDark = compositionLocalOf { false }

/** Khung chung của mỗi màn: nền chuyển màu như web, đầu trang có logo, nội dung cuộn dọc. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
internal fun Page(
    modifier: Modifier = Modifier,
    onRefresh: (suspend () -> Unit)? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    val palette = LocalPalette.current
    val gradient = Brush.verticalGradient(listOf(palette.gradientTop, palette.gradientMiddle, palette.background))
    var refreshing by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    val body: @Composable () -> Unit = {
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(Spacing.lg),
            verticalArrangement = Arrangement.spacedBy(Spacing.lg),
        ) {
            AppHeader()
            content()
        }
    }
    Box(modifier.fillMaxSize().background(gradient).statusBarsPadding()) {
        if (onRefresh == null) {
            body()
        } else {
            PullToRefreshBox(
                isRefreshing = refreshing,
                onRefresh = {
                    scope.launch {
                        refreshing = true
                        onRefresh()
                        refreshing = false
                    }
                },
            ) { body() }
        }
    }
}

@Composable
private fun AppHeader(modifier: Modifier = Modifier) {
    val palette = LocalPalette.current
    Row(modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        Image(painterResource(Res.drawable.logo), contentDescription = null, Modifier.size(ControlSize.logo))
        Text(
            stringResource(Res.string.app_title),
            modifier = Modifier.weight(1f).padding(start = Spacing.lg),
            fontFamily = serifFamily(),
            fontSize = FontSize.heading,
            color = palette.ink,
        )
        DarkModeToggle()
    }
}

@Composable
private fun DarkModeToggle(modifier: Modifier = Modifier) {
    val store = koinInject<SettingsStore>()
    val palette = LocalPalette.current
    val dark = LocalAppDark.current
    Surface(
        onClick = { store.update { it.copy(appDarkMode = if (dark) "light" else "dark") } },
        modifier = modifier.size(ControlSize.headerButton),
        shape = RoundedCornerShape(Corner.sm),
        color = palette.surface,
        border = BorderStroke(BorderWidth.thin, palette.button),
    ) {
        Box(contentAlignment = Alignment.Center) {
            Icon(
                if (dark) Icons.Outlined.LightMode else Icons.Outlined.DarkMode,
                contentDescription = stringResource(if (dark) Res.string.toggle_to_light else Res.string.toggle_to_dark),
                modifier = Modifier.size(IconSize.lg),
                tint = palette.ink,
            )
        }
    }
}

/** Thẻ giấy: viền mảnh, bo 16, đổ bóng nhẹ. */
@Composable
internal fun PaperCard(
    modifier: Modifier = Modifier,
    color: Color = LocalPalette.current.surface,
    content: @Composable ColumnScope.() -> Unit,
) {
    val shape = RoundedCornerShape(Corner.lg)
    Surface(
        modifier = modifier.fillMaxWidth().shadow(Spacing.xs, shape),
        shape = shape,
        color = color,
        contentColor = LocalPalette.current.ink,
        border = BorderStroke(BorderWidth.thin, LocalPalette.current.line),
    ) {
        Column(content = content)
    }
}
