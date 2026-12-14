import { SolarDate } from 'lunar-date-vn'
import {
  getDay,
  getDayOfYear,
  getDaysInYear,
  getDaysInMonth,
  isLeapYear,
  format,
  startOfDay,
  addDays,
} from 'date-fns'
import { ALL_CALENDAR_RULES } from './rules'
import type {
  CalendarEventResult,
  CalendarEventRule,
  DayContext,
} from './types'

export type {
  CalendarEventResult,
  CalendarEventRule,
  DayContext,
  EventCategory,
  EventImportance,
} from './types'

/** Tạo ngữ cảnh thông tin ngày sử dụng date-fns & lunar-date-vn */
export function createDayContext(date: Date): DayContext {
  const solarDay = date.getDate()
  const solarMonth = date.getMonth() + 1
  const solarYear = date.getFullYear()

  const solarDateInstance = new SolarDate(date)
  const lunarDateInstance = solarDateInstance.toLunarDate()
  const lunarDetails = lunarDateInstance ? lunarDateInstance.get() : undefined

  const lunarDay = lunarDetails ? lunarDetails.day : solarDay
  const lunarMonth = lunarDetails ? lunarDetails.month : solarMonth
  const lunarYear = lunarDetails ? lunarDetails.year : solarYear
  const isLeapLunarMonth = Boolean(lunarDetails?.leap_month)

  const dayOfWeek = getDay(date) // 0 = Sun, 1 = Mon, ..., 6 = Sat
  const isLeap = isLeapYear(date)
  const totalDaysInYear = getDaysInYear(date)
  const dayOfYear = getDayOfYear(date)

  return {
    solarDate: date,
    solarDay,
    solarMonth,
    solarYear,
    lunarDay,
    lunarMonth,
    lunarYear,
    isLeapLunarMonth,
    dayOfWeek,
    dayOfYear,
    totalDaysInYear,
    isLeapYear: isLeap,
    lunarDateInstance,
    solarDateInstance,
  }
}

/** Tính tổng số ngày của một tháng Dương Lịch sử dụng date-fns */
function getDaysInSolarMonth(year: number, month: number): number {
  return getDaysInMonth(new Date(year, month - 1, 1))
}

/** Đánh giá xem một quy tắc event có khớp với ngày hiện tại hay không */
export function matchRule(rule: CalendarEventRule, ctx: DayContext): boolean {
  switch (rule.ruleType) {
    case 'fixed_solar':
      return (
        ctx.solarDay === rule.solarDay && ctx.solarMonth === rule.solarMonth
      )

    case 'fixed_lunar':
      return (
        ctx.lunarDay === rule.lunarDay && ctx.lunarMonth === rule.lunarMonth
      )

    case 'day_of_year':
      return ctx.dayOfYear === rule.dayOfYear

    case 'nth_weekday_of_month': {
      if (rule.month !== undefined && ctx.solarMonth !== rule.month)
        return false
      if (rule.weekday !== undefined && ctx.dayOfWeek !== rule.weekday)
        return false

      if (rule.n !== undefined && rule.n > 0) {
        const occurrence = Math.floor((ctx.solarDay - 1) / 7) + 1
        return occurrence === rule.n
      }

      if (rule.n === -1) {
        // Thứ X cuối cùng của tháng
        const totalDays = getDaysInSolarMonth(ctx.solarYear, ctx.solarMonth)
        return ctx.solarDay + 7 > totalDays
      }

      return true
    }

    case 'custom_fn':
      return rule.matchFn ? rule.matchFn(ctx) : false

    default:
      return false
  }
}

const IMPORTANCE_WEIGHT: Record<string, number> = {
  national_holiday: 4,
  major: 3,
  minor: 2,
  fun: 1,
}

/** Tra cứu toàn bộ các sự kiện cho một ngày bất kỳ */
export function resolveEventsForDate(
  date: Date,
  rules: CalendarEventRule[] = ALL_CALENDAR_RULES,
): CalendarEventResult[] {
  const ctx = createDayContext(date)
  const matchedRules = rules.filter((rule) => matchRule(rule, ctx))

  // Chuyển đổi sang CalendarEventResult và sắp xếp theo mức độ quan trọng
  const results: CalendarEventResult[] = matchedRules.map((rule) => {
    const isLunar =
      rule.category === 'vn_lunar' || rule.ruleType === 'fixed_lunar'
    const displayDateText = isLunar
      ? `Ngày ${ctx.lunarDay}/${ctx.lunarMonth} Âm lịch`
      : `Ngày ${ctx.solarDay}/${ctx.solarMonth} Dương lịch`

    return {
      id: rule.id,
      name: rule.name,
      shortName: rule.shortName || rule.name,
      description: rule.description,
      icon: rule.icon,
      category: rule.category,
      importance: rule.importance,
      isOffDay: Boolean(rule.isOffDay),
      isLunar,
      displayDateText,
    }
  })

  return results.sort(
    (a, b) =>
      (IMPORTANCE_WEIGHT[b.importance] || 0) -
      (IMPORTANCE_WEIGHT[a.importance] || 0),
  )
}

/** Lấy sự kiện tiêu biểu hàng đầu của ngày (nếu có) */
export function getPrimaryEventForDate(date: Date): CalendarEventResult | null {
  const events = resolveEventsForDate(date)
  return events.length > 0 ? events[0] : null
}

/** Kiểm tra ngày này có phải là ngày lễ được nghỉ làm tại VN hay không */
export function isNationalOffDay(date: Date): boolean {
  const events = resolveEventsForDate(date)
  return events.some((e) => e.isOffDay)
}

export interface UpcomingEventResult extends CalendarEventResult {
  date: Date
  daysUntil: number // 0 = Hôm nay, 1 = Ngày mai, ...
  dateFormatted: string // e.g. "19/12/2026"
}

/** Lấy danh sách sự kiện sắp tới tính từ một mốc thời gian sử dụng date-fns */
export function getUpcomingEvents(
  fromDate: Date = new Date(),
  daysAhead: number = 45,
  limit: number = 8,
): UpcomingEventResult[] {
  const upcoming: UpcomingEventResult[] = []
  const start = startOfDay(fromDate)

  for (let i = 0; i <= daysAhead; i++) {
    const targetDate = addDays(start, i)

    const events = resolveEventsForDate(targetDate)
    // Bỏ qua Mùng 1 & Rằm thông thường để ưu tiên cho sự kiện thực sự
    const filteredEvents = events.filter(
      (e) => e.id !== 'vn_lunar_mong_1' && e.id !== 'vn_lunar_ram',
    )

    for (const ev of filteredEvents) {
      upcoming.push({
        ...ev,
        date: targetDate,
        daysUntil: i,
        dateFormatted: format(targetDate, 'dd/MM/yyyy'),
      })

      if (upcoming.length >= limit) break
    }
    if (upcoming.length >= limit) break
  }

  return upcoming
}
