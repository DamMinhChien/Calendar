package com.damminhchien.calendar.ui.app

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.KeyboardArrowLeft
import androidx.compose.material.icons.automirrored.outlined.KeyboardArrowRight
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import calendar.shared.generated.resources.Res
import calendar.shared.generated.resources.calendar_can_chi
import calendar.shared.generated.resources.calendar_leap
import calendar.shared.generated.resources.calendar_lunar
import calendar.shared.generated.resources.calendar_month_title
import calendar.shared.generated.resources.calendar_next
import calendar.shared.generated.resources.calendar_previous
import calendar.shared.generated.resources.calendar_weekdays
import calendar.shared.generated.resources.nav_calendar
import com.damminhchien.calendar.lunar.canChiDay
import com.damminhchien.calendar.lunar.canChiMonth
import com.damminhchien.calendar.lunar.canChiYear
import com.damminhchien.calendar.lunar.solarToLunar
import com.damminhchien.calendar.ui.Alpha
import com.damminhchien.calendar.ui.BorderWidth
import com.damminhchien.calendar.ui.Corner
import com.damminhchien.calendar.ui.Spacing
import com.kizitonwose.calendar.compose.HorizontalCalendar
import com.kizitonwose.calendar.compose.rememberCalendarState
import com.kizitonwose.calendar.core.CalendarDay
import com.kizitonwose.calendar.core.DayPosition
import com.kizitonwose.calendar.core.minusMonths
import com.kizitonwose.calendar.core.now
import com.kizitonwose.calendar.core.plusMonths
import kotlinx.coroutines.launch
import kotlinx.datetime.DayOfWeek
import kotlinx.datetime.LocalDate
import kotlinx.datetime.number
import kotlinx.datetime.yearMonth
import org.jetbrains.compose.resources.stringArrayResource
import org.jetbrains.compose.resources.stringResource

/** Số tháng lật được về mỗi phía kể từ tháng hiện tại. */
private const val MONTH_RANGE = 1200

@Composable
internal fun CalendarScreen() {
    val today = remember { LocalDate.now() }
    var selected by remember { mutableStateOf(today) }
    val state = rememberCalendarState(
        startMonth = today.yearMonth.minusMonths(MONTH_RANGE),
        endMonth = today.yearMonth.plusMonths(MONTH_RANGE),
        firstVisibleMonth = today.yearMonth,
        firstDayOfWeek = DayOfWeek.MONDAY,
    )
    val scope = rememberCoroutineScope()
    val month = state.firstVisibleMonth.yearMonth
    val weekdays = stringArrayResource(Res.array.calendar_weekdays)
    Column(Modifier.fillMaxSize().statusBarsPadding().verticalScroll(rememberScrollState()).padding(Spacing.xl)) {
        ScreenTitle(stringResource(Res.string.nav_calendar))
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = { scope.launch { state.animateScrollToMonth(month.minusMonths(1)) } }) {
                Icon(Icons.AutoMirrored.Outlined.KeyboardArrowLeft, stringResource(Res.string.calendar_previous))
            }
            Text(
                stringResource(Res.string.calendar_month_title, month.month.number, month.year),
                modifier = Modifier.weight(1f),
                textAlign = TextAlign.Center,
                style = MaterialTheme.typography.titleLarge,
            )
            IconButton(onClick = { scope.launch { state.animateScrollToMonth(month.plusMonths(1)) } }) {
                Icon(Icons.AutoMirrored.Outlined.KeyboardArrowRight, stringResource(Res.string.calendar_next))
            }
        }
        Row(Modifier.fillMaxWidth().padding(bottom = Spacing.md)) {
            weekdays.forEach {
                Text(
                    it,
                    modifier = Modifier.weight(1f),
                    textAlign = TextAlign.Center,
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        HorizontalCalendar(
            state = state,
            dayContent = { day -> DayCell(day, day.date == today, day.date == selected) { selected = day.date } },
        )
        DayDetails(selected, Modifier.padding(top = Spacing.xl))
    }
}

@Composable
private fun DayCell(day: CalendarDay, isToday: Boolean, isSelected: Boolean, onClick: () -> Unit) {
    val date = day.date
    val lunar = remember(date) { solarToLunar(date.day, date.month.number, date.year) }
    val colors = MaterialTheme.colorScheme
    val inMonth = day.position == DayPosition.MonthDate
    Column(
        Modifier
            .aspectRatio(1f)
            .padding(Spacing.xxs)
            .clip(RoundedCornerShape(Corner.md))
            .background(if (isSelected) colors.primaryContainer else Color.Transparent)
            .border(BorderWidth.medium, if (isToday) colors.primary else Color.Transparent, RoundedCornerShape(Corner.md))
            .clickable(onClick = onClick)
            .alpha(if (inMonth) 1f else Alpha.MUTED_TEXT),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Text("${date.day}", style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.Medium)
        Text(
            if (lunar.day == 1) "${lunar.day}/${lunar.month}" else "${lunar.day}",
            style = MaterialTheme.typography.labelSmall,
            color = if (lunar.day == 1) colors.primary else colors.onSurfaceVariant,
        )
    }
}

@Composable
private fun DayDetails(date: LocalDate, modifier: Modifier = Modifier) {
    val lunar = remember(date) { solarToLunar(date.day, date.month.number, date.year) }
    val leap = if (lunar.leap) stringResource(Res.string.calendar_leap) else ""
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(Corner.xxl),
        color = MaterialTheme.colorScheme.surfaceContainerHigh,
    ) {
        Column(Modifier.padding(Spacing.xxl), verticalArrangement = Arrangement.spacedBy(Spacing.xs)) {
            Text("${date.day}/${date.month.number}/${date.year}", style = MaterialTheme.typography.titleLarge)
            Text(stringResource(Res.string.calendar_lunar, lunar.day, lunar.month, leap, canChiYear(lunar.year)))
            Text(
                stringResource(Res.string.calendar_can_chi, canChiDay(date.day, date.month.number, date.year), canChiMonth(lunar)),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}
