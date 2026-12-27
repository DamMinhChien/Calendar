import SwiftUI
import CalendarCore

private let weekdays = ["Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy", "Chủ nhật"]
private let gregorian = Calendar(identifier: .gregorian)

private struct DayInfo {
    let day: Int32
    let month: Int32
    let year: Int32
    let lunar: LunarDate
    let events: [CalendarEvent]

    init(_ date: Date) {
        let parts = gregorian.dateComponents([.day, .month, .year], from: date)
        day = Int32(parts.day!)
        month = Int32(parts.month!)
        year = Int32(parts.year!)
        lunar = LunarCalendarKt.solarToLunar(day: day, month: month, year: year)
        events = CalendarEventsKt.eventsOn(day: day, month: month, year: year)
    }

    var realEvents: [CalendarEvent] { events.filter { !$0.isMoonMarker } }
}

/// Bố cục như trang web: thanh tháng xanh, lưới lịch giấy, tờ lịch xé, mục sắp tới.
struct CalendarScreen: View {
    @State private var month = Date()
    @State private var selected = Date()

    private var monthStart: Date {
        gregorian.date(from: gregorian.dateComponents([.year, .month], from: month))!
    }

    private var days: [Date] {
        let start = monthStart
        let leading = (gregorian.component(.weekday, from: start) + 5) % 7
        let count = gregorian.range(of: .day, in: .month, for: start)!.count
        let total = (leading + count + 6) / 7 * 7
        return (0..<total).map { gregorian.date(byAdding: .day, value: $0 - leading, to: start)! }
    }

    var body: some View {
        Page {
            VStack(spacing: 0) {
                monthBar
                grid
            }
            .background(Palette.surface)
            .clipShape(RoundedRectangle(cornerRadius: 16))
            .shadow(color: .black.opacity(0.1), radius: 6, y: 3)
            legend
            dayPad
            upcoming
        }
    }

    private var monthBar: some View {
        let first = DayInfo(monthStart)
        let last = DayInfo(gregorian.date(byAdding: DateComponents(month: 1, day: -1), to: monthStart)!)
        let range = first.lunar.month == last.lunar.month ? "\(first.lunar.month)" : "\(first.lunar.month) - \(last.lunar.month)"
        return VStack(alignment: .leading, spacing: 8) {
            Text("Tháng \(String(first.month)), \(String(first.year))").font(.serif(24))
            Text("Tháng \(range) Âm lịch · năm \(LunarCalendarKt.canChiYear(year: first.lunar.year))").font(.sans(12)).opacity(0.85)
            // Máy hẹp không đủ chỗ một hàng thì xuống hai hàng.
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 6) {
                    moveButtons
                    monthYearMenus(first)
                }
                VStack(alignment: .leading, spacing: 8) {
                    HStack(spacing: 6) { moveButtons }
                    HStack(spacing: 6) { monthYearMenus(first) }
                }
            }
        }
        .foregroundStyle(.white)
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Palette.topBar)
    }

    @ViewBuilder private var moveButtons: some View {
        barButton { move(-1) } label: { Image(systemName: "chevron.left") }
        barButton(filled: true) {
            selected = Date()
            month = Date()
        } label: { Text("Hôm nay").font(.sans(12, .semibold)).fixedSize() }
        barButton { move(1) } label: { Image(systemName: "chevron.right") }
    }

    @ViewBuilder private func monthYearMenus(_ first: DayInfo) -> some View {
        barMenu("Tháng", value: Int(first.month), options: Array(1...12)) { show(month: $0, year: Int(first.year)) }
        barMenu("Năm", value: Int(first.year), options: Array(1950...2050)) { show(month: Int(first.month), year: $0) }
    }

    private func barButton<Label: View>(filled: Bool = false, action: @escaping () -> Void, @ViewBuilder label: () -> Label) -> some View {
        Button(action: action) {
            label()
                .foregroundStyle(filled ? Palette.topBar : .white)
                .padding(.horizontal, 10)
                .frame(height: 34)
                .background(filled ? Color.white : Color.white.opacity(0.14), in: RoundedRectangle(cornerRadius: 10))
                .overlay(RoundedRectangle(cornerRadius: 10).stroke(Color.white.opacity(0.55)))
        }
    }

    private func barMenu(_ title: String, value: Int, options: [Int], onSelect: @escaping (Int) -> Void) -> some View {
        Menu {
            Picker(title, selection: Binding(get: { value }, set: onSelect)) {
                ForEach(options, id: \.self) { Text("\(title) \(String($0))").tag($0) }
            }
        } label: {
            HStack(spacing: 4) {
                Text("\(title) \(String(value))").font(.sans(12, .semibold)).fixedSize()
                Image(systemName: "chevron.down").font(.system(size: 10, weight: .semibold))
            }
            .foregroundStyle(.white)
            .padding(.horizontal, 8)
            .frame(height: 34)
            .background(Color.white.opacity(0.14), in: RoundedRectangle(cornerRadius: 10))
            .overlay(RoundedRectangle(cornerRadius: 10).stroke(Color.white.opacity(0.55)))
        }
    }

    private var grid: some View {
        let columns = Array(repeating: GridItem(.flexible(), spacing: 1), count: 7)
        return VStack(spacing: 0) {
            LazyVGrid(columns: columns, spacing: 0) {
                ForEach(weekdays.indices, id: \.self) { index in
                    Text(weekdays[index])
                        .font(.sans(10, .semibold))
                        .foregroundStyle(index == 6 ? Palette.accent : Palette.ink)
                        .lineLimit(1)
                        .minimumScaleFactor(0.7)
                        .padding(.vertical, 8)
                }
            }
            LazyVGrid(columns: columns, spacing: 1) {
                ForEach(days, id: \.self) { cell($0) }
            }
            .background(Palette.line)
        }
    }

    private func cell(_ date: Date) -> some View {
        let info = DayInfo(date)
        let inMonth = gregorian.isDate(date, equalTo: monthStart, toGranularity: .month)
        let isToday = gregorian.isDateInToday(date)
        let isOff = gregorian.component(.weekday, from: date) == 1 || info.realEvents.contains { $0.isOffDay }
        let isMoon = info.lunar.day == 1 || info.lunar.day == 15
        return ZStack {
            if let sticker = CalendarEventsKt.stickerFor(day: info.day, month: info.month, year: info.year) {
                Text(sticker).font(.system(size: 30)).opacity(inMonth ? 0.8 : 0.4)
            }
            VStack(spacing: 0) {
                HStack(alignment: .top) {
                    Text("\(info.day)").font(.serif(17)).foregroundStyle(isOff && inMonth ? Palette.accent : Palette.ink)
                    Spacer(minLength: 0)
                    Text(info.lunar.day == 1 ? "1/\(info.lunar.month)" : "\(info.lunar.day)")
                        .font(.sans(10, isMoon ? .semibold : .medium))
                        .foregroundStyle(isMoon ? Palette.accent : Palette.muted)
                }
                Spacer(minLength: 0)
                if let event = info.realEvents.first {
                    Text(event.shortName)
                        .font(.sans(9, .semibold))
                        .lineLimit(1)
                        .foregroundStyle(event.isOffDay ? Palette.holidayInk : Palette.heroAccent)
                        .frame(maxWidth: .infinity)
                        .background(event.isOffDay ? Palette.holidayBack : Palette.accentTint, in: RoundedRectangle(cornerRadius: 3))
                }
            }
            .padding(3)
            .opacity(inMonth ? 1 : 0.5)
        }
        .frame(height: 70)
        .background(isToday ? Palette.today : inMonth ? Palette.surface : Palette.otherMonth)
        .overlay(Rectangle().strokeBorder(Palette.accent, lineWidth: gregorian.isDate(date, inSameDayAs: selected) ? 1.5 : 0))
        .contentShape(Rectangle())
        .onTapGesture { selected = date }
    }

    private var legend: some View {
        HStack(spacing: 14) {
            HStack(spacing: 5) {
                Circle().fill(Palette.today).frame(width: 12, height: 12)
                Text("Hôm nay")
            }
            legendItem("12", Palette.accent, "Chủ nhật / Lễ")
            legendItem("1/11", Palette.accent, "Mùng 1, Rằm")
            legendItem("12", Palette.ink, "Ngày âm")
        }
        .font(.sans(11))
        .foregroundStyle(Palette.muted)
    }

    private func legendItem(_ sample: String, _ color: Color, _ label: String) -> some View {
        HStack(spacing: 4) {
            Text(sample).font(.sans(11, .bold)).foregroundStyle(color)
            Text(label)
        }
    }

    private var dayPad: some View {
        let info = DayInfo(selected)
        let weekday = weekdays[(gregorian.component(.weekday, from: selected) + 5) % 7]
        return VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .top) {
                VStack(alignment: .leading) {
                    Text(weekday).foregroundStyle(Palette.heroSoft)
                    Text("\(info.day)").font(.serif(48))
                    Text("\(String(info.day))/\(String(info.month))/\(String(info.year))").foregroundStyle(Palette.heroSoft)
                }
                Spacer()
                VStack(alignment: .trailing) {
                    Text("ÂM LỊCH").font(.sans(11, .semibold)).foregroundStyle(Palette.heroSoft)
                    Text("\(info.lunar.day)").font(.serif(34)).foregroundStyle(Palette.heroAccent)
                    Text("Tháng \(info.lunar.month)\(info.lunar.leap ? " (nhuận)" : "") · \(LunarCalendarKt.canChiYear(year: info.lunar.year))")
                        .foregroundStyle(Palette.heroSoft)
                }
            }
            Rectangle().fill(Palette.heroLine).frame(height: 1)
            Text("\(LunarCalendarKt.canChiDay(day: info.day, month: info.month, year: info.year)) · \(LunarCalendarKt.canChiMonth(date: info.lunar))")
                .font(.sans(14, .semibold))
            ForEach(info.events, id: \.id) { event in
                Text("\(event.icon) \(event.name)").font(.sans(13, .semibold)).foregroundStyle(Palette.heroAccent)
            }
        }
        .padding(16)
        .paperCard(Palette.hero)
    }

    private var upcoming: some View {
        let now = DayInfo(Date())
        let items = CalendarEventsKt.upcomingEvents(day: now.day, month: now.month, year: now.year, daysAhead: 60, limit: 3)
        return VStack(alignment: .leading, spacing: 8) {
            Text("Sắp tới").font(.serif(18))
            ForEach(Array(items.enumerated()), id: \.offset) { _, item in
                Divider()
                HStack(spacing: 12) {
                    VStack {
                        Text("\(item.day)").font(.serif(20)).foregroundStyle(item.event.isOffDay ? Palette.accent : Palette.ink)
                        Text("Th\(item.month)").font(.sans(10)).foregroundStyle(Palette.muted)
                    }
                    .frame(width: 40)
                    Text("\(item.event.icon) \(item.event.shortName)").font(.sans(13, .medium))
                    Spacer()
                    Text(item.daysUntil == 0 ? "Hôm nay" : "\(item.daysUntil) ngày")
                        .font(.sans(11))
                        .foregroundStyle(Palette.muted)
                        .padding(.horizontal, 6)
                        .padding(.vertical, 2)
                        .background(Palette.chip, in: RoundedRectangle(cornerRadius: 6))
                }
                .contentShape(Rectangle())
                .onTapGesture {
                    let parts = DateComponents(year: Int(item.year), month: Int(item.month), day: Int(item.day))
                    selected = gregorian.date(from: parts)!
                    month = selected
                }
            }
        }
        .padding(16)
        .paperCard()
    }

    private func show(month newMonth: Int, year: Int) {
        month = gregorian.date(from: DateComponents(year: year, month: newMonth, day: 1))!
    }

    private func move(_ offset: Int) {
        month = gregorian.date(byAdding: .month, value: offset, to: monthStart)!
    }
}
