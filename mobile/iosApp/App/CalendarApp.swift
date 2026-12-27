import SwiftUI
import CalendarCore

@main
struct CalendarApp: App {
    @AppStorage("appDarkMode") private var darkMode = ""

    @State private var tab = UserDefaults.standard.integer(forKey: "shotTab")

    var body: some Scene {
        WindowGroup {
            TabView(selection: $tab) {
                WeatherScreen()
                    .tabItem { Label("Thời tiết", systemImage: "sun.max") }
                    .tag(0)
                CalendarScreen()
                    .tabItem { Label("Lịch", systemImage: "calendar") }
                    .tag(1)
            }
            .tint(Palette.accent)
            .preferredColorScheme(darkMode == "dark" ? .dark : darkMode == "light" ? .light : nil)
        }
    }
}
