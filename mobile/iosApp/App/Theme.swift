import SwiftUI
import UIKit

/// Màu lấy từ giao diện web, cùng giá trị với Palette.kt bên Android.
enum Palette {
    static let gradientTop = color(0xE6F3EA, 0x16271D)
    static let background = color(0xF4FAF6, 0x111713)
    static let surface = color(0xFFFFFF, 0x18201B)
    static let ink = color(0x1B2620, 0xE9F1EB)
    static let inkSoft = color(0x3D4A42, 0xC5D3C9)
    static let muted = color(0x5F6B63, 0x9AAA9F)
    static let line = color(0xDDE5DD, 0x2B382F)
    static let button = color(0xCBD6CC, 0x3B4A40)
    static let otherMonth = color(0xF0F4EF, 0x141B16)
    static let chip = color(0xEDF2EC, 0x222D26)
    static let accent = color(0x1F7A4D, 0x5FC08A)
    static let accentTint = color(0xDDF0E3, 0x1F3A2A)
    static let topBar = color(0x1F7A4D, 0x1F5C3D)
    static let hero = color(0xE3F1E8, 0x1F3A2A)
    static let heroSoft = color(0x4B6355, 0xA9C4B3)
    static let heroLine = color(0xB9D3C2, 0x3B5A47)
    static let heroAccent = color(0x1F7A4D, 0x8FD5AC)
    static let today = color(0xFFE9CF, 0x4A3820)
    static let warm = color(0xF59E0B, 0xFBBF24)
    static let rain = color(0x0EA5E9, 0x38BDF8)

    private static func color(_ light: UInt, _ dark: UInt) -> Color {
        Color(UIColor { traits in
            let value = traits.userInterfaceStyle == .dark ? dark : light
            return UIColor(
                red: CGFloat((value >> 16) & 0xFF) / 255,
                green: CGFloat((value >> 8) & 0xFF) / 255,
                blue: CGFloat(value & 0xFF) / 255,
                alpha: 1
            )
        })
    }
}

extension Font {
    /// Lora: tên app, tiêu đề tháng, số ngày.
    static func serif(_ size: CGFloat) -> Font { .custom("Lora-SemiBold", size: size) }

    static func sans(_ size: CGFloat, _ weight: Font.Weight = .regular) -> Font {
        let name: String
        switch weight {
        case .medium: name = "BeVietnamPro-Medium"
        case .semibold: name = "BeVietnamPro-SemiBold"
        case .bold: name = "BeVietnamPro-Bold"
        default: name = "BeVietnamPro-Regular"
        }
        return .custom(name, size: size)
    }
}

/// Khung chung: nền chuyển màu, đầu trang có logo và nút đổi sáng tối.
struct Page<Content: View>: View {
    /// Có thì vuốt xuống để tải lại thời tiết.
    var refreshing: WeatherStore?
    @ViewBuilder var content: Content
    @Environment(\.colorScheme) private var scheme
    @AppStorage("appDarkMode") private var darkMode = ""

    var body: some View {
        ScrollView {
            VStack(spacing: 16) {
                HStack(spacing: 12) {
                    if let logo = UIImage(named: "logo.png") {
                        Image(uiImage: logo).resizable().frame(width: 36, height: 36)
                    }
                    Text(tr("app_title")).font(.serif(20))
                    Spacer()
                    Button {
                        darkMode = scheme == .dark ? "light" : "dark"
                    } label: {
                        Image(systemName: scheme == .dark ? "sun.max" : "moon")
                            .frame(width: 38, height: 38)
                            .background(Palette.surface, in: RoundedRectangle(cornerRadius: 10))
                            .overlay(RoundedRectangle(cornerRadius: 10).stroke(Palette.button))
                    }
                    .foregroundStyle(Palette.ink)
                    .accessibilityLabel(tr(scheme == .dark ? "toggle_to_light" : "toggle_to_dark"))
                }
                content
            }
            .padding(12)
        }
        .modifier(ShotAnchor())
        .modifier(PullToRefresh(store: refreshing))
        // Che nội dung cuộn dưới thanh trạng thái.
        .safeAreaInset(edge: .top, spacing: 0) {
            Color.clear.frame(height: 0).background(Palette.gradientTop, ignoresSafeAreaEdges: .top)
        }
        .foregroundStyle(Palette.ink)
        .font(.sans(14))
        .background(
            LinearGradient(colors: [Palette.gradientTop, Palette.background], startPoint: .top, endPoint: .center)
                .ignoresSafeArea()
        )
    }
}

private struct PullToRefresh: ViewModifier {
    let store: WeatherStore?

    func body(content: Content) -> some View {
        if let store {
            // Task riêng để SwiftUI vẽ lại màn hình giữa chừng không hủy lần tải.
            content.refreshable { await Task { await store.refresh(force: true) }.value }
        } else {
            content
        }
    }
}

extension View {
    /// Thẻ giấy: bo 16, viền mảnh, bóng nhẹ.
    func paperCard(_ color: Color = Palette.surface) -> some View {
        frame(maxWidth: .infinity, alignment: .leading)
            .background(
                RoundedRectangle(cornerRadius: 16)
                    .fill(color)
                    .shadow(color: .black.opacity(0.08), radius: 6, y: 3)
            )
            .overlay(RoundedRectangle(cornerRadius: 16).stroke(Palette.line))
    }
}

private struct ShotAnchor: ViewModifier {
    func body(content: Content) -> some View {
        if #available(iOS 17, *), UserDefaults.standard.bool(forKey: "shotBottom") {
            content.defaultScrollAnchor(.bottom)
        } else { content }
    }
}
