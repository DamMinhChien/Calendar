import SwiftUI
import CalendarCore

@main
struct CalendarApp: App {
    var body: some Scene {
        WindowGroup {
            TabView {
                WeatherScreen()
                    .tabItem { Label("Thời tiết", systemImage: "sun.max") }
                CalendarScreen()
                    .tabItem { Label("Lịch", systemImage: "calendar") }
            }
        }
    }
}
