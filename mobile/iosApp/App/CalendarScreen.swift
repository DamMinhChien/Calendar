import SwiftUI
import CalendarCore

private let weekdays = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]

private func lunarDate(_ date: Date) -> (solar: DateComponents, lunar: LunarDate) {
    let parts = Calendar(identifier: .gregorian).dateComponents([.day, .month, .year], from: date)
    let lunar = LunarCalendarKt.solarToLunar(day: Int32(parts.day!), month: Int32(parts.month!), year: Int32(parts.year!))
    return (parts, lunar)
}

/// Lịch tháng dương kèm âm lịch.
struct CalendarScreen: View {
    private let calendar = Calendar(identifier: .gregorian)
    @State private var month = Date()
    @State private var selected = Date()

    private var days: [Date?] {
        let start = calendar.date(from: calendar.dateComponents([.year, .month], from: month))!
        let leading = (calendar.component(.weekday, from: start) + 5) % 7
        let count = calendar.range(of: .day, in: .month, for: start)!.count
        return Array(repeating: nil, count: leading) + (0..<count).map { calendar.date(byAdding: .day, value: $0, to: start) }
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 12) {
                    HStack {
                        Button { move(-1) } label: { Image(systemName: "chevron.left") }
                        Spacer()
                        Text("Tháng \(String(calendar.component(.month, from: month)))/\(String(calendar.component(.year, from: month)))").font(.title2)
                        Spacer()
                        Button { move(1) } label: { Image(systemName: "chevron.right") }
                    }
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 7), spacing: 8) {
                        ForEach(weekdays, id: \.self) { Text($0).font(.caption).foregroundStyle(.secondary) }
                        ForEach(Array(days.enumerated()), id: \.offset) { _, day in
                            if let day {
                                cell(day)
                            } else {
                                Color.clear
                            }
                        }
                    }
                    details
                }
                .padding()
            }
            .navigationTitle("Lịch")
        }
    }

    private func cell(_ day: Date) -> some View {
        let value = lunarDate(day)
        return VStack {
            Text("\(value.solar.day!)").fontWeight(calendar.isDateInToday(day) ? .bold : .regular)
            Text(value.lunar.day == 1 ? "1/\(value.lunar.month)" : "\(value.lunar.day)").font(.caption2).foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, minHeight: 44)
        .background(calendar.isDate(day, inSameDayAs: selected) ? Color.accentColor.opacity(0.2) : .clear)
        .clipShape(RoundedRectangle(cornerRadius: 10))
        .onTapGesture { selected = day }
    }

    private var details: some View {
        let value = lunarDate(selected)
        let solar = value.solar
        let lunar = value.lunar
        let dayName = LunarCalendarKt.canChiDay(day: Int32(solar.day!), month: Int32(solar.month!), year: Int32(solar.year!))
        return VStack(alignment: .leading, spacing: 4) {
            Text("\(String(solar.day!))/\(String(solar.month!))/\(String(solar.year!))").font(.headline)
            Text("Âm lịch: \(lunar.day)/\(lunar.month)\(lunar.leap ? " (nhuận)" : ""), năm \(LunarCalendarKt.canChiYear(year: lunar.year))")
            Text("Ngày \(dayName), tháng \(LunarCalendarKt.canChiMonth(date: lunar))").foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func move(_ offset: Int) {
        month = calendar.date(byAdding: .month, value: offset, to: month)!
    }
}
