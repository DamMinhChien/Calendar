import SwiftUI
import CalendarCore

@main
struct CalendarApp: App {
    @AppStorage("appDarkMode") private var darkMode = ""
    @StateObject private var weather = WeatherStore()
    @StateObject private var updates = UpdateNotice()
    @Environment(\.scenePhase) private var phase

    @State private var tab = UserDefaults.standard.integer(forKey: "shotTab")
    var body: some Scene {
        WindowGroup {
            TabView(selection: $tab) {
                WeatherScreen()
                    .tabItem { Label(tr("nav_weather"), systemImage: "sun.max") }.tag(0)
                CalendarScreen()
                    .tabItem { Label(tr("nav_calendar"), systemImage: "calendar") }.tag(1)
                SettingsScreen()
                    .tabItem { Label(tr("nav_settings"), systemImage: "gearshape") }.tag(2)
            }
            .environmentObject(weather)
            .task(id: phase) {
                guard phase == .active else { return }
                // Task riêng: hộp hỏi quyền vị trí làm app mất active, không được hủy lần kiểm tra.
                Task { await updates.check() }
            }
            .task(id: phase) {
                // Khi app đang mở, 5 phút xem lại một lần; chỉ tải nếu số liệu đã quá một giờ.
                while phase == .active, !Task.isCancelled {
                    await weather.refresh(force: false)
                    try? await Task.sleep(nanoseconds: 5 * 60 * 1_000_000_000)
                }
            }
            .modifier(UpdateAlert(notice: updates))
            .tint(Palette.accent)
            .preferredColorScheme(darkMode == "dark" ? .dark : darkMode == "light" ? .light : nil)
        }
    }
}
