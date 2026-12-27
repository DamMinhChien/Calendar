package com.damminhchien.calendar.ui.app

import androidx.compose.foundation.layout.Column
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import com.kizitonwose.calendar.compose.rememberCalendarState
import com.kizitonwose.calendar.core.minusMonths
import com.kizitonwose.calendar.core.now
import com.kizitonwose.calendar.core.plusMonths
import kotlinx.coroutines.launch
import kotlinx.datetime.DayOfWeek
import kotlinx.datetime.LocalDate
import kotlinx.datetime.YearMonth
import kotlinx.datetime.yearMonth

/** Số năm chọn được về mỗi phía kể từ năm hiện tại. */
private const val YEAR_SPAN = 100
private const val MONTHS_PER_YEAR = 12

/** Bố cục như trang web: thanh tháng xanh, lưới lịch giấy, tờ lịch xé của ngày đang chọn, mục sắp tới. */
@Composable
internal fun CalendarScreen() {
    val today = remember { LocalDate.now() }
    var selected by remember { mutableStateOf(today) }
    val state = rememberCalendarState(
        startMonth = today.yearMonth.minusMonths(YEAR_SPAN * MONTHS_PER_YEAR),
        endMonth = today.yearMonth.plusMonths(YEAR_SPAN * MONTHS_PER_YEAR),
        firstVisibleMonth = today.yearMonth,
        firstDayOfWeek = DayOfWeek.MONDAY,
    )
    val scope = rememberCoroutineScope()
    fun show(month: YearMonth) {
        if (month >= state.startMonth && month <= state.endMonth) scope.launch { state.animateScrollToMonth(month) }
    }
    val actions = LocalAppActions.current
    Page(onRefresh = { refreshWeather(actions) }) {
        // Thanh tháng, vòng lò xo và lưới dính liền thành một cuốn lịch nên không chèn khoảng hở.
        Column {
            MonthBar(
                month = state.firstVisibleMonth.yearMonth,
                years = (today.year - YEAR_SPAN + 1)..(today.year + YEAR_SPAN - 1),
                onShow = ::show,
                onToday = {
                    selected = today
                    show(today.yearMonth)
                },
            )
            MonthSheet(state, today, selected) { selected = it }
        }
        Legend()
        DayPad(selected, today)
        Upcoming(
            today,
            onSelect = {
                selected = it
                show(it.yearMonth)
            },
        )
    }
}
