import SwiftUI
import CalendarCore

private func loadWeather(_ place: Coordinates) async -> Weather? {
    guard let url = URL(string: WeatherKt.weatherUrl(place: place)),
          let (data, _) = try? await URLSession.shared.data(from: url),
          let json = String(data: data, encoding: .utf8) else { return nil }
    return WeatherKt.parseWeather(json: json)
}

private let kindLabels = [
    "CLEAR": "Trời quang", "PARTLY_CLOUDY": "Ít mây", "CLOUDY": "Nhiều mây", "FOG": "Sương mù", "DRIZZLE": "Mưa phun",
    "RAIN": "Mưa", "SNOW": "Tuyết", "SHOWERS": "Mưa rào", "THUNDERSTORM": "Dông",
]

/// Trên: thời tiết nơi đang đứng. Dưới: thời tiết ở quê.
struct WeatherScreen: View {
    @StateObject private var location = LocationProvider()
    @State private var home: Weather?
    @State private var homeFailed = false
    @Environment(\.openURL) private var openURL

    var body: some View {
        NavigationStack {
            List {
                Section("Nơi bạn đang đứng") { here }
                Section("Quê: Cường Lợi, Thái Nguyên") {
                    if let home {
                        WeatherDetails(weather: home)
                    } else if homeFailed {
                        Text("Không tải được thời tiết.")
                    } else {
                        ProgressView()
                    }
                }
                Section {
                    Text("Dữ liệu: Open-Meteo.com").font(.footnote).foregroundStyle(.secondary)
                }
            }
            .navigationTitle("Thời tiết")
            .toolbar {
                Button("Tải lại") {
                    location.refresh()
                    Task { await loadHome() }
                }
            }
        }
        .task {
            location.refresh()
            await loadHome()
        }
    }

    @ViewBuilder private var here: some View {
        switch location.state {
        case .waiting:
            ProgressView()
        case .denied:
            Text("Chưa được phép dùng vị trí.")
            Button("Mở Cài đặt") { openURL(URL(string: UIApplication.openSettingsURLString)!) }
        case .failed:
            Text("Không lấy được vị trí.")
        case .found(let place):
            HereWeather(place: place).id("\(place.latitude),\(place.longitude)")
        }
    }

    private func loadHome() async {
        home = nil
        homeFailed = false
        home = await loadWeather(Places.shared.homeTown)
        homeFailed = home == nil
    }
}

private struct HereWeather: View {
    let place: Coordinates
    @State private var weather: Weather?
    @State private var failed = false

    var body: some View {
        Group {
            if let weather {
                WeatherDetails(weather: weather)
            } else if failed {
                Text("Không tải được thời tiết.")
            } else {
                ProgressView()
            }
        }
        .task {
            weather = await loadWeather(place)
            failed = weather == nil
        }
    }
}

private struct WeatherDetails: View {
    let weather: Weather

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("\(Int(weather.temperature.rounded()))°C").font(.system(size: 44, weight: .bold))
            Text(kindLabels[weather.kind.name] ?? "").font(.title3)
            Text("Cảm giác như \(Int(weather.feelsLike.rounded()))°C · Cao \(Int(weather.max.rounded()))° · Thấp \(Int(weather.min.rounded()))°")
            Text("Độ ẩm \(weather.humidity)% · Gió \(Int(weather.windSpeed.rounded())) km/h")
        }
    }
}
