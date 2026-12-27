package com.damminhchien.calendar.ui.app

import androidx.compose.runtime.Composable
import androidx.compose.runtime.State
import androidx.compose.runtime.produceState
import com.damminhchien.calendar.weather.Places
import com.damminhchien.calendar.weather.Weather

internal sealed interface WeatherState {
    data object Loading : WeatherState
    data object NoPermission : WeatherState
    data object NoLocation : WeatherState
    data object Failed : WeatherState
    data class Ready(val weather: Weather) : WeatherState
}

private fun toState(weather: Weather?): WeatherState =
    if (weather == null) WeatherState.Failed else WeatherState.Ready(weather)

/** Thời tiết nơi đang đứng; đổi [reload] để tải lại. */
@Composable
internal fun rememberHereWeather(reload: Int): State<WeatherState> {
    val actions = LocalAppActions.current
    return produceState<WeatherState>(WeatherState.Loading, actions.locationGranted, reload) {
        value = WeatherState.Loading
        value = if (!actions.locationGranted) {
            WeatherState.NoPermission
        } else {
            val place = actions.currentLocation()
            if (place == null) WeatherState.NoLocation else toState(actions.loadWeather(place))
        }
    }
}

/** Thời tiết ở quê (Cường Lợi, Thái Nguyên). */
@Composable
internal fun rememberHomeWeather(reload: Int): State<WeatherState> {
    val actions = LocalAppActions.current
    return produceState<WeatherState>(WeatherState.Loading, reload) {
        value = WeatherState.Loading
        value = toState(actions.loadWeather(Places.homeTown))
    }
}
