import SwiftUI

/// Trên: thời tiết nơi đang đứng. Dưới: thời tiết ở quê.
struct WeatherScreen: View {
    @EnvironmentObject private var store: WeatherStore

    var body: some View {
        Page(refreshing: store) {
            card(tr("weather_here"), store.here)
            card(tr("weather_home"), store.home)
            Text(tr("weather_source"))
                .font(.sans(12))
                .foregroundStyle(Palette.muted)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    private func card(_ title: String, _ state: WeatherState) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(title).font(.serif(18))
            WeatherSummary(state: state)
            if case .ready(let weather) = state { WeatherForecast(weather: weather) }
        }
        .padding(16)
        .paperCard(Palette.hero)
    }
}
