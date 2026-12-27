import SwiftUI
import CalendarCore

@main
struct CalendarApp: App {
    @AppStorage("appDarkMode") private var darkMode = ""

    var body: some Scene {
        WindowGroup {
            TabView {
                WeatherScreen()
                    .tabItem { Label("Thời tiết", systemImage: "sun.max") }
                CalendarScreen()
                    .tabItem { Label("Lịch", systemImage: "calendar") }
            }
            .tint(Palette.accent)
            .preferredColorScheme(darkMode == "dark" ? .dark : darkMode == "light" ? .light : nil)
        }
    }
}
