import SwiftUI
import CalendarCore

func loadWeather(_ place: Coordinates) async -> Weather? {
    guard let url = URL(string: WeatherKt.weatherUrl(place: place)),
          let (data, _) = try? await URLSession.shared.data(from: url),
          let json = String(data: data, encoding: .utf8) else { return nil }
    return WeatherKt.parseWeather(json: json)
}

private let kindStyles: [String: (label: String, symbol: String, color: Color)] = [
    "CLEAR": ("Trời quang", "sun.max", Palette.warm),
    "PARTLY_CLOUDY": ("Ít mây", "cloud.sun", Palette.warm),
    "CLOUDY": ("Nhiều mây", "cloud", Palette.muted),
    "FOG": ("Sương mù", "cloud.fog", Palette.muted),
    "DRIZZLE": ("Mưa phun", "cloud.drizzle", Palette.rain),
    "RAIN": ("Mưa", "cloud.rain", Palette.rain),
    "SNOW": ("Tuyết", "snowflake", Palette.rain),
    "SHOWERS": ("Mưa rào", "cloud.heavyrain", Palette.rain),
    "THUNDERSTORM": ("Dông", "cloud.bolt.rain", Palette.warm),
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

/// Nhiệt độ hiện tại, các chỉ số, đường 24 giờ và dự báo 7 ngày.
struct WeatherDetails: View {
    let weather: Weather

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 10) {
                WeatherIcon(kind: weather.kind)
                Text(kindStyles[weather.kind.name]?.label ?? "").font(.sans(14, .bold))
                Spacer()
                VStack(alignment: .trailing) {
                    Text("\(degrees(weather.temperature))°C").font(.sans(40, .bold)).foregroundStyle(Palette.heroAccent)
                    Text("\(degrees(weather.min))° - \(degrees(weather.max))°C").font(.sans(12, .semibold)).foregroundStyle(Palette.heroSoft)
                }
            }
            Text(metrics).font(.sans(12)).foregroundStyle(Palette.heroSoft)
            if weather.hours.count > 1 {
                sectionLabel("24 giờ tới")
                HourChart(hours: weather.hours)
            }
            if !weather.days.isEmpty {
                sectionLabel("7 ngày tới")
                dayStrip
            }
        }
    }

    private var metrics: String {
        var items = [
            "💧 \(weather.humidity)% độ ẩm",
            "🌧️ \(weather.precipitation) mm",
            "💨 \(degrees(weather.windSpeed)) km/h",
            "🌡️ Cảm giác \(degrees(weather.feelsLike))°C",
        ]
        if let uv = weather.uvIndex { items.append("☀️ UV \(uv.doubleValue)") }
        if let chance = weather.rainChance { items.append("☂️ Khả năng mưa \(chance.intValue)%") }
        return items.joined(separator: "   ")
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
