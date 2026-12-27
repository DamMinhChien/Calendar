package com.damminhchien.calendar.ui.app

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import calendar.shared.generated.resources.Res
import calendar.shared.generated.resources.calendar_month_short
import calendar.shared.generated.resources.calendar_today
import calendar.shared.generated.resources.upcoming_days
import calendar.shared.generated.resources.upcoming_title
import com.damminhchien.calendar.events.UpcomingEvent
import com.damminhchien.calendar.events.upcomingEvents
import com.damminhchien.calendar.ui.ControlSize
import com.damminhchien.calendar.ui.Corner
import com.damminhchien.calendar.ui.FontSize
import com.damminhchien.calendar.ui.LocalPalette
import com.damminhchien.calendar.ui.Spacing
import com.damminhchien.calendar.ui.serifFamily
import kotlinx.datetime.LocalDate
import kotlinx.datetime.number
import org.jetbrains.compose.resources.stringResource

/** "Sắp tới": ba ngày lễ gần nhất tính từ hôm nay, bấm để nhảy tới. */
@Composable
internal fun Upcoming(today: LocalDate, onSelect: (LocalDate) -> Unit, modifier: Modifier = Modifier) {
    val items = remember(today) { upcomingEvents(today.day, today.month.number, today.year) }
    PaperCard(modifier) {
        Column(Modifier.padding(Spacing.xl)) {
            Text(stringResource(Res.string.upcoming_title), fontFamily = serifFamily(), fontSize = FontSize.title)
            items.forEach { item ->
                HorizontalDivider(Modifier.padding(top = Spacing.md), color = LocalPalette.current.lineSoft)
                UpcomingRow(item, onClick = { onSelect(LocalDate(item.year, item.month, item.day)) })
            }
        }
    }
}

@Composable
private fun UpcomingRow(item: UpcomingEvent, onClick: () -> Unit, modifier: Modifier = Modifier) {
    val palette = LocalPalette.current
    val soon = item.daysUntil == 0
    Row(
        modifier.fillMaxWidth().clickable(onClick = onClick).padding(top = Spacing.md),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(Modifier.width(ControlSize.iconBox), horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                "${item.day}",
                fontFamily = serifFamily(),
                fontSize = FontSize.heading,
                color = if (item.event.isOffDay) palette.accent else palette.ink,
            )
            Text(stringResource(Res.string.calendar_month_short, item.month), fontSize = FontSize.xxs, color = palette.muted)
        }
        Text(
            "${item.event.icon} ${item.event.shortName}",
            Modifier.weight(1f).padding(horizontal = Spacing.lg),
            fontSize = FontSize.md,
            fontWeight = FontWeight.Medium,
        )
        Text(
            if (soon) stringResource(Res.string.calendar_today) else stringResource(Res.string.upcoming_days, item.daysUntil),
            modifier = Modifier
                .background(if (soon) palette.accentTint else palette.chip, RoundedCornerShape(Corner.xs))
                .padding(horizontal = Spacing.sm, vertical = Spacing.xxs),
            fontSize = FontSize.xs,
            color = if (soon) palette.accent else palette.muted,
        )
    }
}
