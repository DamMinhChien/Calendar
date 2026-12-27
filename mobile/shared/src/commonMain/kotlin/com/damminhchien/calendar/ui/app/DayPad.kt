package com.damminhchien.calendar.ui.app

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import calendar.shared.generated.resources.Res
import calendar.shared.generated.resources.calendar_leap
import calendar.shared.generated.resources.calendar_lunar_label
import calendar.shared.generated.resources.calendar_month
import calendar.shared.generated.resources.calendar_weekday_names
import calendar.shared.generated.resources.nav_weather
import calendar.shared.generated.resources.weather_here
import calendar.shared.generated.resources.weather_home
import com.damminhchien.calendar.events.eventsOn
import com.damminhchien.calendar.lunar.canChiDay
import com.damminhchien.calendar.lunar.canChiMonth
import com.damminhchien.calendar.lunar.canChiYear
import com.damminhchien.calendar.lunar.solarToLunar
import com.damminhchien.calendar.ui.FontSize
import com.damminhchien.calendar.ui.IconSize
import com.damminhchien.calendar.ui.LocalPalette
import com.damminhchien.calendar.ui.Spacing
import com.damminhchien.calendar.ui.serifFamily
import kotlinx.datetime.LocalDate
import kotlinx.datetime.isoDayNumber
import kotlinx.datetime.number
import org.jetbrains.compose.resources.stringArrayResource
import org.jetbrains.compose.resources.stringResource
import kotlin.math.roundToInt

/** "Lịch xé tay": tờ lịch của ngày đang chọn. */
@Composable
internal fun DayPad(date: LocalDate, today: LocalDate, modifier: Modifier = Modifier) {
    val palette = LocalPalette.current
    val number = date.month.number
    val lunar = solarToLunar(date.day, number, date.year)
    val leap = if (lunar.leap) stringResource(Res.string.calendar_leap) else ""
    PaperCard(modifier, color = palette.hero) {
        Column(Modifier.padding(Spacing.xl), verticalArrangement = Arrangement.spacedBy(Spacing.lg)) {
            Row(Modifier.fillMaxWidth()) {
                Column(Modifier.weight(1f)) {
                    Text(
                        stringArrayResource(Res.array.calendar_weekday_names)[date.dayOfWeek.isoDayNumber - 1],
                        fontSize = FontSize.md,
                        color = palette.heroSoft,
                    )
                    Text("${date.day}", fontFamily = serifFamily(), fontSize = FontSize.dayBig, color = palette.heroInk)
                    Text("${date.day}/$number/${date.year}", fontSize = FontSize.lg, color = palette.heroSoft)
                }
                Column(horizontalAlignment = Alignment.End) {
                    Text(
                        stringResource(Res.string.calendar_lunar_label).uppercase(),
                        fontSize = FontSize.xs,
                        fontWeight = FontWeight.SemiBold,
                        color = palette.heroSoft,
                    )
                    Text("${lunar.day}", fontFamily = serifFamily(), fontSize = FontSize.lunarBig, color = palette.heroAccent)
                    Text(
                        "${stringResource(Res.string.calendar_month, lunar.month)}$leap · ${canChiYear(lunar.year)}",
                        fontSize = FontSize.lg,
                        color = palette.heroSoft,
                    )
                }
            }
            HorizontalDivider(color = palette.heroLine)
            Text(
                "${canChiDay(date.day, number, date.year)} · ${canChiMonth(lunar)}",
                fontSize = FontSize.lg,
                fontWeight = FontWeight.SemiBold,
            )
            eventsOn(date.day, number, date.year).forEach {
                Text("${it.icon} ${it.name}", fontSize = FontSize.md, fontWeight = FontWeight.SemiBold, color = palette.heroAccent)
            }
            DayWeather(date, today)
        }
    }
}

/** Hôm nay: thời tiết hiện tại; các ngày còn trong dự báo: nhiệt độ cao thấp; xa hơn thì không hiện. */
@Composable
private fun DayWeather(date: LocalDate, today: LocalDate, modifier: Modifier = Modifier) {
    val palette = LocalPalette.current
    val actions = LocalAppActions.current
    val granted = actions.locationGranted
    val state by if (granted) rememberHereWeather(0) else rememberHomeWeather(0)
    val forecast = (state as? WeatherState.Ready)?.weather?.days
        ?.firstOrNull { it.day == date.day && it.month == date.month.number && it.year == date.year }
    if (date != today && forecast == null) return
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(Spacing.lg)) {
        HorizontalDivider(color = palette.heroLine)
        Text(
            "${stringResource(Res.string.nav_weather)} · ${stringResource(if (granted) Res.string.weather_here else Res.string.weather_home)}".uppercase(),
            fontSize = FontSize.xs,
            fontWeight = FontWeight.SemiBold,
            color = palette.heroSoft,
        )
        if (date == today) {
            WeatherSummary(state, actions.onRequestLocation)
        } else if (forecast != null) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                WeatherIcon(forecast.kind, Modifier.size(IconSize.xxl))
                Text(
                    weatherLabel(forecast.kind),
                    Modifier.weight(1f).padding(horizontal = Spacing.md),
                    fontSize = FontSize.lg,
                    fontWeight = FontWeight.Bold,
                )
                Text(
                    "${forecast.min.roundToInt()}° - ${forecast.max.roundToInt()}°C",
                    fontSize = FontSize.title,
                    fontWeight = FontWeight.Bold,
                    color = palette.heroAccent,
                )
            }
        }
    }
}
