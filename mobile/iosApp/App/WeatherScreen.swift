import SwiftUI
import CalendarCore

/// Trên: thời tiết nơi đang đứng. Dưới: thời tiết ở quê.
struct WeatherScreen: View {
    @StateObject private var location = LocationProvider()
    @State private var home: Weather?
    @State private var homeFailed = false
    @Environment(\.openURL) private var openURL

    var body: some View {
        Page {
            card("Nơi bạn đang đứng") { here }
            card("Quê: Cường Lợi, Thái Nguyên") {
                if let home {
                    WeatherDetails(weather: home)
                } else if homeFailed {
                    Text("Không tải được thời tiết.")
                } else {
                    ProgressView()
                }
            }
            HStack {
                Text("Dữ liệu: Open-Meteo.com").font(.sans(12)).foregroundStyle(Palette.muted)
                Spacer()
                Button("Tải lại") {
                    location.refresh()
                    Task { await loadHome() }
                }
                .font(.sans(14, .semibold))
            }
        }
        .task {
            location.refresh()
            await loadHome()
        }
    }

    private func card<Content: View>(_ title: String, @ViewBuilder content: () -> Content) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(title).font(.serif(18))
            content()
        }
        .padding(16)
        .paperCard(Palette.hero)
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
