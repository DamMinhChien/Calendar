package com.damminhchien.calendar.ui.app

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import calendar.shared.generated.resources.Res
import calendar.shared.generated.resources.calendar_weekdays
import calendar.shared.generated.resources.legend_holiday
import calendar.shared.generated.resources.legend_lunar
import calendar.shared.generated.resources.legend_moon
import calendar.shared.generated.resources.legend_today
import com.damminhchien.calendar.events.CalendarEvent
import com.damminhchien.calendar.events.eventsOn
import com.damminhchien.calendar.events.stickerFor
import com.damminhchien.calendar.lunar.LunarDate
import com.damminhchien.calendar.lunar.solarToLunar
import com.damminhchien.calendar.ui.Alpha
import com.damminhchien.calendar.ui.BorderWidth
import com.damminhchien.calendar.ui.ControlSize
import com.damminhchien.calendar.ui.Corner
import com.damminhchien.calendar.ui.FontSize
import com.damminhchien.calendar.ui.IconSize
import com.damminhchien.calendar.ui.LocalPalette
import com.damminhchien.calendar.ui.Palette
import com.damminhchien.calendar.ui.Spacing
import com.damminhchien.calendar.ui.serifFamily
import com.kizitonwose.calendar.compose.CalendarState
import com.kizitonwose.calendar.compose.HorizontalCalendar
import com.kizitonwose.calendar.core.CalendarDay
import com.kizitonwose.calendar.core.DayPosition
import kotlinx.datetime.DayOfWeek
import kotlinx.datetime.LocalDate
import kotlinx.datetime.number
import org.jetbrains.compose.resources.stringArrayResource
import org.jetbrains.compose.resources.stringResource

private const val RING_COUNT = 7
private const val FULL_MOON_DAY = 15

/** Tờ lịch tháng: vòng lò xo, hàng thứ và lưới ngày. */
@Composable
internal fun MonthSheet(state: CalendarState, today: LocalDate, selected: LocalDate, onSelect: (LocalDate) -> Unit) {
    val palette = LocalPalette.current
    val weekdays = stringArrayResource(Res.array.calendar_weekdays)
    Surface(
        shape = RoundedCornerShape(bottomStart = Corner.lg, bottomEnd = Corner.lg),
        color = palette.surface,
        contentColor = palette.ink,
        shadowElevation = Spacing.xs,
    ) {
        Column {
            Rings()
            Row(Modifier.fillMaxWidth().padding(vertical = Spacing.md)) {
                weekdays.forEachIndexed { index, name ->
                    Text(
                        name,
                        modifier = Modifier.weight(1f),
                        textAlign = TextAlign.Center,
                        fontSize = FontSize.xs,
                        fontWeight = FontWeight.SemiBold,
                        color = if (index == weekdays.lastIndex) palette.accent else palette.inkSoft,
                        maxLines = 1,
                    )
                }
            }
            HorizontalCalendar(
                state = state,
                dayContent = { day -> DayCell(day, day.date == today, day.date == selected) { onSelect(day.date) } },
            )
        }
    }
}

/** Hàng khoen đôi của lịch để bàn. */
@Composable
private fun Rings(modifier: Modifier = Modifier) {
    val palette = LocalPalette.current
    Canvas(modifier.fillMaxWidth().height(ControlSize.rings)) {
        val hole = Size(Spacing.sm.toPx(), Spacing.lg.toPx())
        val gap = Spacing.xs.toPx()
        repeat(RING_COUNT) { index ->
            val center = size.width * (index + 0.5f) / RING_COUNT
            listOf(center - hole.width - gap / 2, center + gap / 2).forEach { x ->
                drawRoundRect(palette.inkSoft, Offset(x, (size.height - hole.height) / 2), hole, CornerRadius(hole.width / 2))
            }
        }
    }
}

/** Những gì một ô lịch cần biết về ngày của nó. */
private data class CellInfo(val lunar: LunarDate, val event: CalendarEvent?, val sticker: String?, val isOff: Boolean)

private fun cellInfo(date: LocalDate): CellInfo {
    val month = date.month.number
    val events = eventsOn(date.day, month, date.year).filterNot { it.isMoonMarker }
    return CellInfo(
        lunar = solarToLunar(date.day, month, date.year),
        event = events.firstOrNull(),
        sticker = stickerFor(date.day, month, date.year),
        isOff = date.dayOfWeek == DayOfWeek.SUNDAY || events.any { it.isOffDay },
    )
}

@Composable
private fun DayCell(day: CalendarDay, isToday: Boolean, isSelected: Boolean, onClick: () -> Unit) {
    val palette = LocalPalette.current
    val info = remember(day.date) { cellInfo(day.date) }
    val inMonth = day.position == DayPosition.MonthDate
    Box(
        Modifier.fillMaxWidth().height(ControlSize.dayCell)
            .background(cellColor(palette, inMonth, isToday))
            .drawBehind {
                val width = BorderWidth.thin.toPx()
                drawLine(palette.lineSoft, Offset(size.width, 0f), Offset(size.width, size.height), width)
                drawLine(palette.lineSoft, Offset(0f, 0f), Offset(size.width, 0f), width)
            }
            .border(BorderWidth.medium, edgeColor(palette, isSelected, isToday), RoundedCornerShape(Corner.xs))
            .clickable(onClick = onClick),
    ) {
        info.sticker?.let {
            Text(
                it,
                modifier = Modifier.align(Alignment.Center).alpha(if (inMonth) Alpha.STICKER else Alpha.MUTED_TEXT),
                fontSize = FontSize.sticker,
            )
        }
        Column(Modifier.fillMaxSize().padding(Spacing.xs).alpha(if (inMonth) 1f else Alpha.MUTED_TEXT)) {
            CellNumbers(day.date.day, info, inMonth)
            Box(Modifier.weight(1f))
            info.event?.let { EventTag(it) }
        }
    }
}

private fun cellColor(palette: Palette, inMonth: Boolean, isToday: Boolean): Color = when {
    isToday -> palette.today
    !inMonth -> palette.otherMonth
    else -> palette.surface
}

private fun edgeColor(palette: Palette, isSelected: Boolean, isToday: Boolean): Color = when {
    isSelected -> palette.accent
    isToday -> palette.todayLine
    else -> Color.Transparent
}

/** Số ngày dương bên trái, ngày âm bên phải. */
@Composable
private fun CellNumbers(day: Int, info: CellInfo, inMonth: Boolean, modifier: Modifier = Modifier) {
    val palette = LocalPalette.current
    val lunar = info.lunar
    val isMoon = lunar.day == 1 || lunar.day == FULL_MOON_DAY
    Row(modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        Text(
            "$day",
            fontFamily = serifFamily(),
            fontSize = FontSize.title,
            color = if (info.isOff && inMonth) palette.accent else palette.ink,
        )
        Text(
            if (lunar.day == 1) "1/${lunar.month}" else "${lunar.day}",
            fontSize = FontSize.xxs,
            fontWeight = if (isMoon) FontWeight.SemiBold else FontWeight.Medium,
            color = if (isMoon) palette.accent else palette.muted,
        )
    }
}

@Composable
private fun EventTag(event: CalendarEvent, modifier: Modifier = Modifier) {
    val palette = LocalPalette.current
    val shape = RoundedCornerShape(Corner.xxs)
    Text(
        event.shortName,
        modifier = modifier.fillMaxWidth()
            .background(if (event.isOffDay) palette.holidayBack else palette.accentTint, shape)
            .border(BorderWidth.thin, if (event.isOffDay) palette.holidayLine else palette.heroLine, shape)
            .padding(horizontal = Spacing.xxs),
        color = if (event.isOffDay) palette.holidayInk else palette.heroAccent,
        fontSize = FontSize.xxs,
        fontWeight = FontWeight.SemiBold,
        maxLines = 1,
        overflow = TextOverflow.Ellipsis,
    )
}

/** Chú thích màu dưới lịch. */
@Composable
internal fun Legend(modifier: Modifier = Modifier) {
    val palette = LocalPalette.current
    FlowRow(
        modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(Spacing.xl, Alignment.CenterHorizontally),
        verticalArrangement = Arrangement.spacedBy(Spacing.xs),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                Modifier.size(IconSize.sm).background(palette.today, CircleShape)
                    .border(BorderWidth.thin, palette.todayLine, CircleShape),
            )
            Text(stringResource(Res.string.legend_today), Modifier.padding(start = Spacing.sm), fontSize = FontSize.xs, color = palette.muted)
        }
        LegendItem("12", palette.accent, stringResource(Res.string.legend_holiday))
        LegendItem("1/11", palette.accent, stringResource(Res.string.legend_moon))
        LegendItem("12", palette.ink, stringResource(Res.string.legend_lunar))
    }
}

@Composable
private fun LegendItem(sample: String, color: Color, label: String) {
    Row(horizontalArrangement = Arrangement.spacedBy(Spacing.sm)) {
        Text(sample, fontSize = FontSize.xs, fontWeight = FontWeight.Bold, color = color)
        Text(label, fontSize = FontSize.xs, color = LocalPalette.current.muted)
    }
}
