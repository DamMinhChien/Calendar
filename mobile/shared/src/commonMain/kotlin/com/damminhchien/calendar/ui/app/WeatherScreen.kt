package com.damminhchien.calendar.ui.app

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import calendar.shared.generated.resources.Res
import calendar.shared.generated.resources.nav_weather
import calendar.shared.generated.resources.weather_allow
import calendar.shared.generated.resources.weather_clear
import calendar.shared.generated.resources.weather_cloudy
import calendar.shared.generated.resources.weather_details
import calendar.shared.generated.resources.weather_drizzle
import calendar.shared.generated.resources.weather_failed
import calendar.shared.generated.resources.weather_fog
import calendar.shared.generated.resources.weather_here
import calendar.shared.generated.resources.weather_home
import calendar.shared.generated.resources.weather_no_location
import calendar.shared.generated.resources.weather_no_permission
import calendar.shared.generated.resources.weather_partly_cloudy
import calendar.shared.generated.resources.weather_rain
import calendar.shared.generated.resources.weather_rain_chance
import calendar.shared.generated.resources.weather_reload
import calendar.shared.generated.resources.weather_showers
import calendar.shared.generated.resources.weather_snow
import calendar.shared.generated.resources.weather_source
import calendar.shared.generated.resources.weather_thunderstorm
import com.damminhchien.calendar.ui.Corner
import com.damminhchien.calendar.ui.Spacing
import com.damminhchien.calendar.weather.Places
import com.damminhchien.calendar.weather.Weather
import com.damminhchien.calendar.weather.WeatherKind
import org.jetbrains.compose.resources.stringResource
import kotlin.math.roundToInt

private sealed interface WeatherState {
    data object Loading : WeatherState
    data object NoPermission : WeatherState
    data object NoLocation : WeatherState
    data object Failed : WeatherState
    data class Ready(val weather: Weather) : WeatherState
}

private fun toState(weather: Weather?): WeatherState =
    if (weather == null) WeatherState.Failed else WeatherState.Ready(weather)

/** Trên: thời tiết nơi đang đứng. Dưới: thời tiết ở quê (Cường Lợi, Thái Nguyên). */
@Composable
internal fun WeatherScreen() {
    val actions = LocalAppActions.current
    var reload by remember { mutableIntStateOf(0) }
    val here by produceState<WeatherState>(WeatherState.Loading, actions.locationGranted, reload) {
        value = WeatherState.Loading
        value = if (!actions.locationGranted) {
            WeatherState.NoPermission
        } else {
            val place = actions.currentLocation()
            if (place == null) WeatherState.NoLocation else toState(actions.loadWeather(place))
        }
    }
    val home by produceState<WeatherState>(WeatherState.Loading, reload) {
        value = WeatherState.Loading
        value = toState(actions.loadWeather(Places.homeTown))
    }
    Column(
        Modifier.fillMaxSize().statusBarsPadding().verticalScroll(rememberScrollState()).padding(Spacing.xxl),
        verticalArrangement = Arrangement.spacedBy(Spacing.xl),
    ) {
        ScreenTitle(stringResource(Res.string.nav_weather))
        WeatherCard(stringResource(Res.string.weather_here), here, actions.onRequestLocation)
        WeatherCard(stringResource(Res.string.weather_home), home, actions.onRequestLocation)
        TextButton(onClick = { reload++ }) { Text(stringResource(Res.string.weather_reload)) }
        Text(
            stringResource(Res.string.weather_source),
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}

@Composable
private fun WeatherCard(title: String, state: WeatherState, onAllow: () -> Unit, modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(Corner.xxl),
        color = MaterialTheme.colorScheme.surfaceContainerHigh,
    ) {
        Column(Modifier.padding(Spacing.xxl), verticalArrangement = Arrangement.spacedBy(Spacing.md)) {
            Text(title, style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.primary)
            when (state) {
                WeatherState.Loading -> CircularProgressIndicator()
                WeatherState.NoPermission -> {
                    Text(stringResource(Res.string.weather_no_permission))
                    Button(onClick = onAllow) { Text(stringResource(Res.string.weather_allow)) }
                }
                WeatherState.NoLocation -> Text(stringResource(Res.string.weather_no_location))
                WeatherState.Failed -> Text(stringResource(Res.string.weather_failed))
                is WeatherState.Ready -> WeatherDetails(state.weather)
            }
        }
    }
}

@Composable
private fun WeatherDetails(weather: Weather, modifier: Modifier = Modifier) {
    Column(modifier, verticalArrangement = Arrangement.spacedBy(Spacing.xs)) {
        Text(
            "${weather.temperature.roundToInt()}°C",
            style = MaterialTheme.typography.displayMedium,
            fontWeight = FontWeight.Bold,
        )
        Text(kindLabel(weather.kind), style = MaterialTheme.typography.titleLarge)
        Text(
            stringResource(
                Res.string.weather_details,
                weather.feelsLike.roundToInt(),
                weather.max.roundToInt(),
                weather.min.roundToInt(),
                weather.humidity,
                weather.windSpeed.roundToInt(),
            ),
        )
        weather.rainChance?.let { Text(stringResource(Res.string.weather_rain_chance, it)) }
    }
}

@Composable
private fun kindLabel(kind: WeatherKind): String = stringResource(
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
