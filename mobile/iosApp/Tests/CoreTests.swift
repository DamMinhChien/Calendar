import XCTest
import CalendarCore
@testable import Calendar

/// Kiểm app iOS gọi được lõi Kotlin.
final class CoreTests: XCTestCase {
    func testAppInfoFromCore() {
        XCTAssertEqual(AppInfo.shared.NAME, "Calendar")
    }

    func testVersionCompareFromCore() {
        XCTAssertTrue(UpdateCheckKt.isNewerVersion(remote: "1.10.0", current: "1.9.0"))
        XCTAssertFalse(UpdateCheckKt.isNewerVersion(remote: "1.0.0", current: "1.0.0"))
    }

    func testCheckReleasesFindsNewerAppRelease() throws {
        let json = #"[{"tag_name":"app-v0.3.0","html_url":"https://example.com/r","draft":false,"prerelease":false,"assets":[],"body":""}]"#
        let result = UpdateCheckKt.checkReleases(json: json, currentVersion: "0.2.1")
        let available = try XCTUnwrap(result as? UpdateResultAvailable)
        XCTAssertEqual(available.release_.version, "0.3.0")
        XCTAssertFalse(UpdateCheckKt.checkReleases(json: json, currentVersion: "0.3.0") is UpdateResultAvailable)
    }

    func testWeatherIsKeptAfterFailedReloadAndExpiresAfterAnHour() throws {
        let json = #"{"current":{"time":"2026-01-01T10:00","temperature_2m":18.4,"relative_humidity_2m":81,"apparent_temperature":17.9,"weather_code":61,"wind_speed_10m":5.2},"daily":{"temperature_2m_max":[22.1],"temperature_2m_min":[14.0],"precipitation_probability_max":[70]}}"#
        let weather = try XCTUnwrap(WeatherKt.parseWeather(json: json))
        let start = Date()
        var slot = WeatherSlot()
        slot.apply(.failed, at: start)
        XCTAssertFalse(slot.isFresh(at: start))
        slot.apply(.ready(weather), at: start)
        XCTAssertTrue(slot.isFresh(at: start.addingTimeInterval(3599)))
        XCTAssertFalse(slot.isFresh(at: start.addingTimeInterval(3601)))
        slot.apply(.failed, at: start.addingTimeInterval(3700))
        guard case .ready = slot.state else { return XCTFail("mất số liệu cũ") }
        XCTAssertFalse(slot.isFresh(at: start.addingTimeInterval(3700)))
        slot.apply(.noPermission, at: start)
        guard case .noPermission = slot.state else { return XCTFail("phải báo mất quyền") }
    }

    func testPrivacyManifestIsBundled() {
        XCTAssertNotNil(Bundle.main.url(forResource: "PrivacyInfo", withExtension: "xcprivacy"))
    }

    func testEnglishAndVietnameseHaveSameKeys() throws {
        func table(_ language: String) throws -> [String: String] {
            let url = try XCTUnwrap(Bundle.main.url(forResource: "Localizable", withExtension: "strings", subdirectory: nil, localization: language))
            return try XCTUnwrap(NSDictionary(contentsOf: url) as? [String: String])
        }
        let vietnamese = try table("vi"), english = try table("en")
        XCTAssertFalse(vietnamese.isEmpty)
        XCTAssertEqual(Set(vietnamese.keys), Set(english.keys))
    }
}
