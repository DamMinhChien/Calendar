package com.damminhchien.calendar.ui.app

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.State
import androidx.compose.runtime.mutableStateOf
import com.damminhchien.calendar.weather.Places
import com.damminhchien.calendar.weather.Weather
import kotlinx.coroutines.delay
import kotlin.time.Clock
import kotlin.time.Duration.Companion.hours
import kotlin.time.Duration.Companion.minutes
import kotlin.time.Instant

internal sealed interface WeatherState {
    data object Loading : WeatherState
    data object NoPermission : WeatherState
    data object NoLocation : WeatherState
    data object Failed : WeatherState
    data class Ready(val weather: Weather) : WeatherState
}

/** Tự tải lại sau chừng này; muốn mới hơn thì người dùng vuốt xuống. */
private val MAX_AGE = 1.hours

/** Bao lâu xem lại một lần khi màn hình đang mở. */
private val RECHECK = 5.minutes

/** Giữ kết quả ngoài màn hình để chuyển qua lại không gọi API lại. */
private class WeatherHolder {
    val state: MutableState<WeatherState> = mutableStateOf(WeatherState.Loading)
    private var loadedAt: Instant? = null

    suspend fun load(force: Boolean, fetch: suspend () -> WeatherState) {
        val last = loadedAt
        if (!force && last != null && Clock.System.now() - last < MAX_AGE) return
        val next = fetch()
        if (next is WeatherState.Ready) {
            state.value = next
            loadedAt = Clock.System.now()
        } else if (next is WeatherState.NoPermission || state.value !is WeatherState.Ready) {
            // Mất mạng thì vẫn giữ số liệu cũ.
            state.value = next
            loadedAt = null
        }
    }
}

private val hereHolder = WeatherHolder()
private val homeHolder = WeatherHolder()

private fun toState(weather: Weather?): WeatherState =
    if (weather == null) WeatherState.Failed else WeatherState.Ready(weather)

private suspend fun fetchHere(actions: AppActions): WeatherState {
    if (!actions.locationGranted) return WeatherState.NoPermission
    val place = actions.currentLocation() ?: return WeatherState.NoLocation
    return toState(actions.loadWeather(place))
}

/** Người dùng vuốt xuống: tải lại cả hai nơi ngay. */
internal suspend fun refreshWeather(actions: AppActions) {
    hereHolder.load(force = true) { fetchHere(actions) }
    homeHolder.load(force = true) { toState(actions.loadWeather(Places.homeTown)) }
}

/** Thời tiết nơi đang đứng. */
@Composable
internal fun rememberHereWeather(): State<WeatherState> {
    val actions = LocalAppActions.current
    LaunchedEffect(actions.locationGranted) {
        while (true) {
            hereHolder.load(force = false) { fetchHere(actions) }
            delay(RECHECK)
        }
    }
    return hereHolder.state
}

/** Thời tiết ở quê (Cường Lợi, Thái Nguyên). */
@Composable
internal fun rememberHomeWeather(): State<WeatherState> {
    val actions = LocalAppActions.current
    LaunchedEffect(Unit) {
        while (true) {
            homeHolder.load(force = false) { toState(actions.loadWeather(Places.homeTown)) }
            delay(RECHECK)
        }
    }
    return homeHolder.state
}
