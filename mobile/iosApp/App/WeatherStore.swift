import CoreLocation
import CalendarCore

enum WeatherState {
    case loading
    case noPermission
    case noLocation
    case failed
    case ready(Weather)
}

/// Thời tiết nơi đang đứng và ở quê, dùng chung cho tab Thời tiết và tờ lịch ngày.
@MainActor
final class WeatherStore: NSObject, ObservableObject, CLLocationManagerDelegate {
    @Published private(set) var here: WeatherState = .loading
    @Published private(set) var home: WeatherState = .loading
    @Published private(set) var locationGranted = false
    private let manager = CLLocationManager()
    /// Quyền ở lần xem trước, để không lấy vị trí hai lần khi hệ thống báo lại cùng một quyền.
    private var lastStatus: CLAuthorizationStatus?

    override init() {
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyKilometer
    }

    func reload() async {
        refreshHere()
        await loadHome()
    }

    private func refreshHere() {
        here = .loading
        let status = manager.authorizationStatus
        lastStatus = status
        switch status {
        case .notDetermined:
            locationGranted = false
            manager.requestWhenInUseAuthorization()
        case .denied, .restricted:
            locationGranted = false
            here = .noPermission
        default:
            locationGranted = true
            manager.requestLocation()
        }
    }

    private func loadHome() async {
        home = .loading
        home = await loadWeather(Places.shared.homeTown)
    }

    nonisolated func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        Task { @MainActor in
            // Lần đầu do `reload` lo; ở đây chỉ xử lý khi quyền thay đổi.
            guard let lastStatus, lastStatus != self.manager.authorizationStatus else { return }
            refreshHere()
        }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let place = locations.last?.coordinate else { return }
        Task { @MainActor in
            here = await loadWeather(Coordinates(latitude: place.latitude, longitude: place.longitude))
        }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        Task { @MainActor in here = .noLocation }
    }
}

private func loadWeather(_ place: Coordinates) async -> WeatherState {
    guard let url = URL(string: WeatherKt.weatherUrl(place: place)),
          let (data, _) = try? await URLSession.shared.data(from: url),
          let json = String(data: data, encoding: .utf8),
          let weather = WeatherKt.parseWeather(json: json) else { return .failed }
    return .ready(weather)
}
