import CoreLocation
import CalendarCore

/// Vị trí gần đúng hiện tại; hỏi quyền khi chạy lần đầu.
final class LocationProvider: NSObject, ObservableObject, CLLocationManagerDelegate {
    enum State {
        case waiting
        case denied
        case failed
        case found(Coordinates)
    }

    @Published var state: State = .waiting
    private let manager = CLLocationManager()

    override init() {
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyKilometer
    }

    func refresh() {
        state = .waiting
        switch manager.authorizationStatus {
        case .notDetermined: manager.requestWhenInUseAuthorization()
        case .denied, .restricted: state = .denied
        default: manager.requestLocation()
        }
    }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        if manager.authorizationStatus != .notDetermined { refresh() }
    }

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let location = locations.last else { return }
        state = .found(Coordinates(latitude: location.coordinate.latitude, longitude: location.coordinate.longitude))
    }

    func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        state = .failed
    }
}
