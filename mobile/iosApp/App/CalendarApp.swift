import SwiftUI
import CalendarCore

@main
struct CalendarApp: App {
    var body: some Scene {
        WindowGroup {
            HomeScreen()
        }
    }
}

/// Màn khung: tính năng lịch sẽ viết ở đây.
struct HomeScreen: View {
    var body: some View {
        NavigationStack {
            Text("Tính năng lịch đang được xây dựng.")
                .foregroundStyle(.secondary)
                .padding()
                .navigationTitle("Lịch")
                .toolbar {
                    Link("GitHub", destination: URL(string: AppInfo.shared.GITHUB_URL)!)
                }
        }
    }
}
