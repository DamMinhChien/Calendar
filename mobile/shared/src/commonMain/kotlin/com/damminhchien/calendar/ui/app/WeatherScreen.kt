package com.damminhchien.calendar.ui.app

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import calendar.shared.generated.resources.Res
import calendar.shared.generated.resources.weather_here
import calendar.shared.generated.resources.weather_home
import calendar.shared.generated.resources.weather_next_days
import calendar.shared.generated.resources.weather_next_hours
import calendar.shared.generated.resources.weather_reload
import calendar.shared.generated.resources.weather_source
import com.damminhchien.calendar.ui.Alpha
import com.damminhchien.calendar.ui.BorderWidth
import com.damminhchien.calendar.ui.ControlSize
import com.damminhchien.calendar.ui.Corner
import com.damminhchien.calendar.ui.FontSize
import com.damminhchien.calendar.ui.IconSize
import com.damminhchien.calendar.ui.LocalPalette
import com.damminhchien.calendar.ui.Spacing
import com.damminhchien.calendar.ui.serifFamily
import com.damminhchien.calendar.weather.DayForecast
import com.damminhchien.calendar.weather.HourForecast
import org.jetbrains.compose.resources.stringResource
import kotlin.math.roundToInt

/** Số mốc giờ cách nhau bao nhiêu thì ghi nhãn dưới đường nhiệt độ. */
private const val HOUR_LABEL_STEP = 4

/** Trên: thời tiết nơi đang đứng. Dưới: thời tiết ở quê (Cường Lợi, Thái Nguyên). */
@Composable
internal fun WeatherScreen() {
    var reload by remember { mutableIntStateOf(0) }
    val here by rememberHereWeather(reload)
    val home by rememberHomeWeather(reload)
    val muted = LocalPalette.current.muted
    Page {
        PlaceWeather(stringResource(Res.string.weather_here), here)
        PlaceWeather(stringResource(Res.string.weather_home), home)
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Text(stringResource(Res.string.weather_source), Modifier.weight(1f), fontSize = FontSize.sm, color = muted)
            TextButton(onClick = { reload++ }) { Text(stringResource(Res.string.weather_reload)) }
        }
    }
}

@Composable
private fun PlaceWeather(title: String, state: WeatherState, modifier: Modifier = Modifier) {
    val palette = LocalPalette.current
    val actions = LocalAppActions.current
    PaperCard(modifier, color = palette.hero) {
        Column(Modifier.padding(Spacing.xl), verticalArrangement = Arrangement.spacedBy(Spacing.lg)) {
            Text(title, fontFamily = serifFamily(), fontSize = FontSize.title, color = palette.heroInk)
            WeatherSummary(state, actions.onRequestLocation)
            if (state is WeatherState.Ready) {
                if (state.weather.hours.size > 1) HourChart(state.weather.hours)
                if (state.weather.days.isNotEmpty()) DayStrip(state.weather.days)
            }
        }
    }
}

@Composable
private fun SectionLabel(text: String, modifier: Modifier = Modifier) {
    Text(
        text.uppercase(),
        modifier,
        fontSize = FontSize.xs,
        fontWeight = FontWeight.SemiBold,
        color = LocalPalette.current.heroSoft,
    )
}

/** Đường nhiệt độ 24 giờ tới màu hổ phách, như biểu đồ trên web. */
@Composable
private fun HourChart(hours: List<HourForecast>, modifier: Modifier = Modifier) {
    val palette = LocalPalette.current
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(Spacing.sm)) {
        SectionLabel(stringResource(Res.string.weather_next_hours))
        Canvas(Modifier.fillMaxWidth().height(ControlSize.hourChart)) {
            val low = hours.minOf { it.temperature }
            val span = (hours.maxOf { it.temperature } - low).coerceAtLeast(1.0)
            val top = Spacing.md.toPx()
            val points = hours.mapIndexed { index, item ->
                val y = top + (size.height - 2 * top) * (1 - (item.temperature - low) / span).toFloat()
                Offset(size.width * index / (hours.size - 1), y)
            }
            val line = Path().apply {
                moveTo(points.first().x, points.first().y)
                for ((from, to) in points.zipWithNext()) {
                    val middle = (from.x + to.x) / 2
                    cubicTo(middle, from.y, middle, to.y, to.x, to.y)
                }
            }
            val area = Path().apply {
                addPath(line)
                lineTo(size.width, size.height)
                lineTo(0f, size.height)
                close()
            }
            drawPath(area, palette.warm.copy(alpha = Alpha.CHART_FILL))
            drawPath(line, palette.warm, style = Stroke(BorderWidth.thick.toPx()))
        }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            hours.filterIndexed { index, _ -> index % HOUR_LABEL_STEP == 0 }.forEach {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("${it.temperature.roundToInt()}°", fontSize = FontSize.sm, fontWeight = FontWeight.SemiBold)
                    Text("${it.hour}h", fontSize = FontSize.xs, color = palette.heroSoft)
                }
            }
        }
    }
}

@Composable
private fun DayStrip(days: List<DayForecast>, modifier: Modifier = Modifier) {
    val palette = LocalPalette.current
    Column(modifier, verticalArrangement = Arrangement.spacedBy(Spacing.sm)) {
        SectionLabel(stringResource(Res.string.weather_next_days))
        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(Spacing.md)) {
            days.forEach { day ->
                Surface(
                    shape = RoundedCornerShape(Corner.md),
                    color = palette.surface,
                    border = BorderStroke(BorderWidth.thin, palette.heroLine),
                ) {
                    Column(
                        Modifier.width(ControlSize.dayColumn).padding(vertical = Spacing.md),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(Spacing.xs),
                    ) {
                        Text("${day.day}/${day.month}", fontSize = FontSize.sm, color = palette.muted)
                        WeatherIcon(day.kind, Modifier.size(IconSize.xxl))
                        Text("${day.max.roundToInt()}°", fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                        Text("${day.min.roundToInt()}°", fontSize = FontSize.sm, color = palette.muted)
                    }
                }
            }
        }
    }
}
