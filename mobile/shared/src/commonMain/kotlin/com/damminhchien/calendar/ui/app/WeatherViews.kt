package com.damminhchien.calendar.ui.app

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import calendar.shared.generated.resources.Res
import calendar.shared.generated.resources.ic_ac_unit
import calendar.shared.generated.resources.ic_cloud
import calendar.shared.generated.resources.ic_foggy
import calendar.shared.generated.resources.ic_partly_cloudy_day
import calendar.shared.generated.resources.ic_rainy
import calendar.shared.generated.resources.ic_thunderstorm
import calendar.shared.generated.resources.ic_water_drop
import calendar.shared.generated.resources.ic_wb_sunny
import calendar.shared.generated.resources.ic_wb_twilight
import calendar.shared.generated.resources.weather_allow
import calendar.shared.generated.resources.weather_clear
import calendar.shared.generated.resources.weather_cloudy
import calendar.shared.generated.resources.weather_drizzle
import calendar.shared.generated.resources.weather_failed
import calendar.shared.generated.resources.weather_feels
import calendar.shared.generated.resources.weather_fog
import calendar.shared.generated.resources.weather_humidity
import calendar.shared.generated.resources.weather_no_location
import calendar.shared.generated.resources.weather_no_permission
import calendar.shared.generated.resources.weather_partly_cloudy
import calendar.shared.generated.resources.weather_rain
import calendar.shared.generated.resources.weather_rain_amount
import calendar.shared.generated.resources.weather_rain_chance
import calendar.shared.generated.resources.weather_showers
import calendar.shared.generated.resources.weather_snow
import calendar.shared.generated.resources.weather_thunderstorm
import calendar.shared.generated.resources.weather_uv
import calendar.shared.generated.resources.weather_wind
import com.damminhchien.calendar.ui.FontSize
import com.damminhchien.calendar.ui.IconSize
import com.damminhchien.calendar.ui.LocalPalette
import com.damminhchien.calendar.ui.Spacing
import com.damminhchien.calendar.weather.Weather
import com.damminhchien.calendar.weather.WeatherKind
import org.jetbrains.compose.resources.painterResource
import org.jetbrains.compose.resources.stringResource
import kotlin.math.roundToInt

/** Biểu tượng Material Symbols, cùng bộ với web. */
@Composable
internal fun WeatherIcon(kind: WeatherKind, modifier: Modifier = Modifier) {
    val palette = LocalPalette.current
    val (icon, tint) = when (kind) {
        WeatherKind.CLEAR -> Res.drawable.ic_wb_sunny to palette.warm
        WeatherKind.PARTLY_CLOUDY -> Res.drawable.ic_wb_twilight to palette.warm
        WeatherKind.CLOUDY -> Res.drawable.ic_cloud to palette.muted
        WeatherKind.FOG -> Res.drawable.ic_foggy to palette.muted
        WeatherKind.DRIZZLE -> Res.drawable.ic_rainy to palette.rain
        WeatherKind.RAIN -> Res.drawable.ic_rainy to palette.rain
        WeatherKind.SNOW -> Res.drawable.ic_ac_unit to palette.rain
        WeatherKind.SHOWERS -> Res.drawable.ic_water_drop to palette.rain
        WeatherKind.THUNDERSTORM -> Res.drawable.ic_thunderstorm to palette.warm
    }
    Icon(painterResource(icon), contentDescription = null, modifier, tint)
}

@Composable
internal fun weatherLabel(kind: WeatherKind): String = stringResource(
    when (kind) {
        WeatherKind.CLEAR -> Res.string.weather_clear
        WeatherKind.PARTLY_CLOUDY -> Res.string.weather_partly_cloudy
        WeatherKind.CLOUDY -> Res.string.weather_cloudy
        WeatherKind.FOG -> Res.string.weather_fog
        WeatherKind.DRIZZLE -> Res.string.weather_drizzle
        WeatherKind.RAIN -> Res.string.weather_rain
        WeatherKind.SNOW -> Res.string.weather_snow
        WeatherKind.SHOWERS -> Res.string.weather_showers
        WeatherKind.THUNDERSTORM -> Res.string.weather_thunderstorm
    },
)

/** Khối thời tiết hiện tại trên nền xanh nhạt: biểu tượng, nhãn, nhiệt độ lớn, các chỉ số. */
@Composable
internal fun WeatherSummary(state: WeatherState, onAllow: () -> Unit, modifier: Modifier = Modifier) {
    val palette = LocalPalette.current
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(Spacing.md)) {
        when (state) {
            WeatherState.Loading -> CircularProgressIndicator(Modifier.size(IconSize.xxl))
            WeatherState.NoPermission -> {
                Text(stringResource(Res.string.weather_no_permission), fontSize = FontSize.md)
                Button(onClick = onAllow) { Text(stringResource(Res.string.weather_allow)) }
            }
            WeatherState.NoLocation -> Text(stringResource(Res.string.weather_no_location), fontSize = FontSize.md)
            WeatherState.Failed -> Text(stringResource(Res.string.weather_failed), fontSize = FontSize.md)
            is WeatherState.Ready -> {
                Headline(state.weather)
                Metrics(state.weather, color = palette.heroSoft)
            }
        }
    }
}

@Composable
private fun Headline(weather: Weather, modifier: Modifier = Modifier) {
    val palette = LocalPalette.current
    Row(modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        WeatherIcon(weather.kind, Modifier.size(IconSize.xxl))
        Text(
            weatherLabel(weather.kind),
            modifier = Modifier.weight(1f).padding(horizontal = Spacing.md),
            fontWeight = FontWeight.Bold,
            fontSize = FontSize.lg,
        )
        Column(horizontalAlignment = Alignment.End) {
            Text(
                "${weather.temperature.roundToInt()}°C",
                color = palette.heroAccent,
                fontWeight = FontWeight.Bold,
                fontSize = FontSize.temperature,
                textAlign = TextAlign.End,
            )
            Text(
                "${weather.min.roundToInt()}° - ${weather.max.roundToInt()}°C",
                color = palette.heroSoft,
                fontWeight = FontWeight.SemiBold,
                fontSize = FontSize.sm,
            )
        }
    }
}

@Composable
private fun Metrics(weather: Weather, color: Color, modifier: Modifier = Modifier) {
    val items = listOfNotNull(
        "💧 " + stringResource(Res.string.weather_humidity, weather.humidity),
        "🌧️ " + stringResource(Res.string.weather_rain_amount, weather.precipitation.toString()),
        "💨 " + stringResource(Res.string.weather_wind, weather.windSpeed.roundToInt()),
        "🌡️ " + stringResource(Res.string.weather_feels, weather.feelsLike.roundToInt()),
        weather.uvIndex?.let { "☀️ " + stringResource(Res.string.weather_uv, it.toString()) },
        weather.rainChance?.let { "☂️ " + stringResource(Res.string.weather_rain_chance, it) },
    )
    FlowRow(
        modifier,
        horizontalArrangement = Arrangement.spacedBy(Spacing.lg),
        verticalArrangement = Arrangement.spacedBy(Spacing.xs),
    ) {
        items.forEach { Text(it, fontSize = FontSize.sm, color = color) }
    }
}
