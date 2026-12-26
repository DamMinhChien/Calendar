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
}
