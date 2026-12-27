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
