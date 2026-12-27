import SwiftUI
import CalendarCore

private let kindStyles: [String: (symbol: String, color: Color)] = [
    "CLEAR": ("sun.max", Palette.warm),
    "PARTLY_CLOUDY": ("cloud.sun", Palette.warm),
    "CLOUDY": ("cloud", Palette.muted),
    "FOG": ("cloud.fog", Palette.muted),
    "DRIZZLE": ("cloud.drizzle", Palette.rain),
    "RAIN": ("cloud.rain", Palette.rain),
    "SNOW": ("snowflake", Palette.rain),
    "SHOWERS": ("cloud.heavyrain", Palette.rain),
    "THUNDERSTORM": ("cloud.bolt.rain", Palette.warm),
]

private func degrees(_ value: Double) -> Int { Int(value.rounded()) }

struct WeatherIcon: View {
    let kind: WeatherKind
    var size: CGFloat = 28

    var body: some View {
        let style = kindStyles[kind.name]
        Image(systemName: style?.symbol ?? "cloud")
            .font(.system(size: size))
            .foregroundStyle(style?.color ?? Palette.muted)
    }
}

func weatherLabel(_ kind: WeatherKind) -> String { tr("weather_\(kind.name.lowercased())") }

func temperatureRange(_ min: Double, _ max: Double) -> String { "\(degrees(min))° - \(degrees(max))°C" }

/// Thời tiết hiện tại: biểu tượng, nhãn, nhiệt độ lớn, các chỉ số.
struct WeatherSummary: View {
    let state: WeatherState
    @Environment(\.openURL) private var openURL

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            switch state {
            case .loading:
                ProgressView()
            case .noPermission:
                Text(tr("weather_no_permission")).font(.sans(13))
                Button(tr("weather_allow")) { openURL(URL(string: UIApplication.openSettingsURLString)!) }
                    .font(.sans(14, .semibold))
                    .foregroundStyle(Palette.surface)
                    .buttonStyle(.borderedProminent)
            case .noLocation:
                Text(tr("weather_no_location")).font(.sans(13))
            case .failed:
                Text(tr("weather_failed")).font(.sans(13))
            case .ready(let weather):
                headline(weather)
                Text(metrics(weather)).font(.sans(12)).foregroundStyle(Palette.heroSoft)
            }
        }
    }

    private func headline(_ weather: Weather) -> some View {
        HStack(spacing: 10) {
            WeatherIcon(kind: weather.kind)
            Text(weatherLabel(weather.kind)).font(.sans(14, .bold))
            Spacer()
            VStack(alignment: .trailing) {
                Text("\(degrees(weather.temperature))°C").font(.sans(40, .bold)).foregroundStyle(Palette.heroAccent)
                Text(temperatureRange(weather.min, weather.max)).font(.sans(12, .semibold)).foregroundStyle(Palette.heroSoft)
            }
        }
    }

    private func metrics(_ weather: Weather) -> String {
        var items = [
            "💧 " + tr("weather_humidity", weather.humidity),
            "🌧️ " + tr("weather_rain_amount", weather.precipitation),
            "💨 " + tr("weather_wind", degrees(weather.windSpeed)),
            "🌡️ " + tr("weather_feels", degrees(weather.feelsLike)),
        ]
        if let uv = weather.uvIndex { items.append("☀️ " + tr("weather_uv", uv.doubleValue)) }
        if let chance = weather.rainChance { items.append("☂️ " + tr("weather_rain_chance", chance.intValue)) }
        // Khoảng trắng không ngắt để mỗi chỉ số nằm trọn một dòng.
        return items.map { $0.replacingOccurrences(of: " ", with: "\u{00A0}") }.joined(separator: "   ")
    }
}

/// Đường 24 giờ và dự báo 7 ngày.
struct WeatherForecast: View {
    let weather: Weather

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            if weather.hours.count > 1 {
                sectionLabel(tr("weather_next_hours"))
                HourChart(hours: weather.hours)
            }
            if !weather.days.isEmpty {
                sectionLabel(tr("weather_next_days"))
                dayStrip
            }
        }
    }

    private func sectionLabel(_ text: String) -> some View {
        Text(text.uppercased()).font(.sans(11, .semibold)).foregroundStyle(Palette.heroSoft)
    }

    private var dayStrip: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(Array(weather.days.enumerated()), id: \.offset) { _, day in
                    VStack(spacing: 4) {
                        Text("\(day.day)/\(day.month)").font(.sans(12)).foregroundStyle(Palette.muted)
                        WeatherIcon(kind: day.kind, size: 22).frame(height: 28)
                        Text("\(degrees(day.max))°").font(.sans(14, .bold))
                        Text("\(degrees(day.min))°").font(.sans(12)).foregroundStyle(Palette.muted)
                    }
                    .frame(width: 70)
                    .padding(.vertical, 8)
                    .background(Palette.surface, in: RoundedRectangle(cornerRadius: 12))
                    .overlay(RoundedRectangle(cornerRadius: 12).stroke(Palette.heroLine))
                }
            }
        }
    }
}

private struct HourChart: View {
    let hours: [HourForecast]

    var body: some View {
        VStack(spacing: 4) {
            GeometryReader { proxy in
                let points = points(in: proxy.size)
                Path { path in
                    path.move(to: points[0])
                    // Catmull-Rom: đường cong mượt đi qua mọi điểm.
                    for index in 1..<points.count {
                        let from = points[index - 1], to = points[index]
                        let before = points[max(index - 2, 0)], after = points[min(index + 1, points.count - 1)]
                        path.addCurve(
                            to: to,
                            control1: CGPoint(x: from.x + (to.x - before.x) / 6, y: from.y + (to.y - before.y) / 6),
                            control2: CGPoint(x: to.x - (after.x - from.x) / 6, y: to.y - (after.y - from.y) / 6)
                        )
                    }
                }
                .stroke(Palette.warm, style: StrokeStyle(lineWidth: 3, lineCap: .round, lineJoin: .round))
            }
            .frame(height: 80)
            HStack(spacing: 0) {
                ForEach(Array(hours.enumerated()).filter { $0.offset % 4 == 0 }, id: \.offset) { item in
                    VStack(alignment: .leading) {
                        Text("\(degrees(item.element.temperature))°").font(.sans(12, .semibold))
                        Text("\(item.element.hour)h").font(.sans(11)).foregroundStyle(Palette.heroSoft)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
        }
    }

    private func points(in size: CGSize) -> [CGPoint] {
        let values = hours.map(\.temperature)
        let low = values.min() ?? 0
        let span = max((values.max() ?? 0) - low, 1)
        return values.enumerated().map { index, value in
            CGPoint(
                x: size.width * CGFloat(index) / CGFloat(values.count),
                y: 8 + (size.height - 16) * CGFloat(1 - (value - low) / span)
            )
        }
    }
}
