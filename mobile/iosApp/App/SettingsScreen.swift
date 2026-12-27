import SwiftUI
import CalendarCore

/// iOS không tự cập nhật ngoài App Store nên chỉ dẫn tới trang phát hành.
struct SettingsScreen: View {
    private let version = Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? ""

    var body: some View {
        Page {
            card(tr("settings_section_update")) {
                linkRow("arrow.down.circle", tr("settings_releases"), AppInfo.shared.GITHUB_URL + "/releases", value: tr("settings_version", version))
            }
            card(tr("settings_section_support")) {
                linkRow("chevron.left.forwardslash.chevron.right", tr("settings_source_code"), AppInfo.shared.GITHUB_URL)
            }
        }
    }

    private func card<Content: View>(_ title: String, @ViewBuilder content: () -> Content) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(title.uppercased()).font(.sans(12, .semibold)).foregroundStyle(Palette.muted).padding(.leading, 16)
            VStack(spacing: 0, content: content).paperCard()
        }
    }

    private func linkRow(_ icon: String, _ label: String, _ url: String, value: String? = nil) -> some View {
        Link(destination: URL(string: url)!) {
            HStack(spacing: 16) {
                Image(systemName: icon)
                    .font(.system(size: 17))
                    .foregroundStyle(Palette.muted)
                    .frame(width: 40, height: 40)
                    .background(Palette.chip, in: RoundedRectangle(cornerRadius: 12))
                Text(label).font(.sans(15)).foregroundStyle(Palette.ink).multilineTextAlignment(.leading)
                Spacer(minLength: 0)
                if let value { Text(value).font(.sans(12)).foregroundStyle(Palette.muted) }
                Image(systemName: "chevron.right").font(.system(size: 13, weight: .semibold)).foregroundStyle(Palette.muted)
            }
            .padding(16)
            .contentShape(Rectangle())
        }
    }
}
