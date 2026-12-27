import SwiftUI
import CalendarCore

/// Hỏi GitHub Releases khi mở hoặc quay lại app, cách nhau ít nhất 15 phút.
@MainActor
final class UpdateNotice: ObservableObject {
    private static let recheckInterval: TimeInterval = 15 * 60

    /// Bản mới chờ người dùng xem.
    @Published var release: ReleaseInfo?
    private var lastCheck: Date?

    func check() async {
        if let lastCheck, Date().timeIntervalSince(lastCheck) < Self.recheckInterval { return }
        lastCheck = Date()
        guard let url = URL(string: "https://api.github.com/repos/\(AppInfo.shared.GITHUB_REPO)/releases?per_page=100"),
              let (data, _) = try? await URLSession.shared.data(from: url),
              let json = String(data: data, encoding: .utf8) else { return }
        NSLog("SHOT releases \(data.count)")
        let result = UpdateCheckKt.checkReleases(json: json, currentVersion: appVersion)
        if let available = result as? UpdateResultAvailable { release = available.release_ } // release_: tên release đã là của Objective-C
    }
}

let appVersion = UserDefaults.standard.string(forKey: "shotVersion") ?? Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? ""

/// iOS không tự cài được nên chỉ dẫn tới trang phát hành.
struct UpdateAlert: ViewModifier {
    @ObservedObject var notice: UpdateNotice
    @Environment(\.openURL) private var openURL

    func body(content: Content) -> some View {
        content.alert(
            tr("update_title", notice.release?.version ?? ""),
            isPresented: Binding(get: { notice.release != nil }, set: { if !$0 { notice.release = nil } }),
            presenting: notice.release
        ) { release in
            Button(tr("update_open")) {
                if let url = URL(string: release.pageUrl) { openURL(url) }
            }
            Button(tr("update_later"), role: .cancel) {}
        } message: { _ in
            Text(tr("update_default_notes"))
        }
    }
}
