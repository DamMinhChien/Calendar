import CoreLocation
import CalendarCore

enum WeatherState {
    case loading
    case noPermission
    case noLocation
    case failed
    case ready(Weather)
}

/// Kết quả của một nơi, kèm giờ tải để biết khi nào cần tải lại.
struct WeatherSlot {
    /// Tự tải lại sau chừng này; muốn mới hơn thì người dùng vuốt xuống.
    static let maxAge: TimeInterval = 60 * 60

    private(set) var state = WeatherState.loading
    private var loadedAt: Date?

    func isFresh(at now: Date = Date()) -> Bool {
        guard let loadedAt else { return false }
        return now.timeIntervalSince(loadedAt) < Self.maxAge
    }

    mutating func apply(_ next: WeatherState, at now: Date = Date()) {
        switch (next, state) {
        case (.ready, _):
            state = next
            loadedAt = now
        case (.noPermission, _):
            state = next
            loadedAt = nil
        case (_, .ready):
            break // Mất mạng thì vẫn giữ số liệu cũ.
        default:
            state = next
        }
    }
}

/// Thời tiết nơi đang đứng và ở quê, dùng chung cho tab Thời tiết và tờ lịch ngày.
@MainActor
final class WeatherStore: NSObject, ObservableObject, CLLocationManagerDelegate {
    @Published private var hereSlot = WeatherSlot()
    @Published private var homeSlot = WeatherSlot()
    @Published private(set) var locationGranted = false
    private let manager = CLLocationManager()
    /// Quyền ở lần xem trước, để không lấy vị trí hai lần khi hệ thống báo lại cùng một quyền.
    private var lastStatus: CLAuthorizationStatus?
    private var locationWaiter: CheckedContinuation<Coordinates?, Never>?
    /// Lần tải đang chạy của mỗi nơi; gọi thêm thì chờ chung.
    private var hereTask: Task<Void, Never>?
    private var homeTask: Task<Void, Never>?

    var here: WeatherState { hereSlot.state }
    var home: WeatherState { homeSlot.state }

    override init() {
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyKilometer
    }

    /// `force`: người dùng vuốt xuống, tải ngay. Còn lại chỉ tải nơi nào đã quá `maxAge`.
    func refresh(force: Bool) async {
        async let here: Void = loadHere(force: force)
        async let home: Void = loadHome(force: force)
        _ = await (here, home)
    }

    private func loadHere(force: Bool) async {
        if hereTask == nil {
            guard force || !hereSlot.isFresh() else { return }
            hereTask = Task {
                hereSlot.apply(await fetchHere())
                hereTask = nil
            }
        }
        await hereTask?.value
    }

    private func loadHome(force: Bool) async {
        if homeTask == nil {
            guard force || !homeSlot.isFresh() else { return }
            homeTask = Task {
                homeSlot.apply(await loadWeather(Places.shared.homeTown))
                homeTask = nil
            }
        }
        await homeTask?.value
    }

    private func fetchHere() async -> WeatherState {
        let status = manager.authorizationStatus
        lastStatus = status
        locationGranted = status == .authorizedWhenInUse || status == .authorizedAlways
        if status == .notDetermined {
            manager.requestWhenInUseAuthorization()
            return .loading
        }
        guard locationGranted else { return .noPermission }
        let place = await withCheckedContinuation { waiter in
            locationWaiter = waiter
            manager.requestLocation()
        }
        guard let place else { return .noLocation }
        return await loadWeather(place)
    }

    private func finishLocating(_ place: Coordinates?) {
        locationWaiter?.resume(returning: place)
        locationWaiter = nil
    }

    nonisolated func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        Task { @MainActor in
            // Lần đầu do `refresh` lo; ở đây chỉ xử lý khi quyền thay đổi.
            guard let lastStatus, lastStatus != self.manager.authorizationStatus else { return }
            await loadHere(force: true)
        }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let place = locations.last?.coordinate else { return }
        Task { @MainActor in finishLocating(Coordinates(latitude: place.latitude, longitude: place.longitude)) }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        Task { @MainActor in finishLocating(nil) }
    }
}

private func loadWeather(_ place: Coordinates) async -> WeatherState {
    NSLog("SHOT fetch \(place.latitude)")
    guard let url = URL(string: WeatherKt.weatherUrl(place: place)),
          let (data, _) = try? await URLSession.shared.data(from: url),
          let json = String(data: data, encoding: .utf8),
          let weather = WeatherKt.parseWeather(json: json) else { return .failed }
    return .ready(weather)
}
