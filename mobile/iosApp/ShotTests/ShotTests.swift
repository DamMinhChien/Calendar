import XCTest
final class ShotTests: XCTestCase {
    func save(_ n: String) { try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "/tmp/out/\(n).png")) }
    func testFlow() {
        let app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages", "(vi)", "-appDarkMode", "light"]
        app.launch(); sleep(20)
        for name in ["Lịch", "Cài đặt", "Thời tiết", "Lịch"] { app.tabBars.buttons[name].tap(); sleep(2) }
        NSLog("SHOT-TEST tabs done")
        save("flow-1-calendar")
        for tab in ["Lịch", "Thời tiết"] {
            app.tabBars.buttons[tab].tap(); sleep(1)
            let w = app.windows.firstMatch
            w.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0.3)).press(forDuration: 0.05, thenDragTo: w.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0.85)))
            sleep(8)
        }
        save("flow-2-after-pull")
        app.terminate()
        app.launchArguments += ["-shotVersion", "0.2.0"]
        app.launch()
        let open = app.alerts.buttons["Xem bản mới"]
        XCTAssertTrue(open.waitForExistence(timeout: 40)); save("ios-update")
        open.tap(); sleep(15); save("flow-3-release-page")
    }
}
