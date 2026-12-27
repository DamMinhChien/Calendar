import SwiftUI
import CalendarCore

@main
struct CalendarApp: App {
    @AppStorage("appDarkMode") private var darkMode = ""
    @StateObject private var weather = WeatherStore()

    var body: some Scene {
        WindowGroup {
            TabView {
                WeatherScreen()
                    .tabItem { Label(tr("nav_weather"), systemImage: "sun.max") }
                CalendarScreen()
                    .tabItem { Label(tr("nav_calendar"), systemImage: "calendar") }
                SettingsScreen()
                    .tabItem { Label(tr("nav_settings"), systemImage: "gearshape") }
            }
            .environmentObject(weather)
            .task { await weather.reload() }
            .tint(Palette.accent)
            .preferredColorScheme(darkMode == "dark" ? .dark : darkMode == "light" ? .light : nil)
        }
    }
}
