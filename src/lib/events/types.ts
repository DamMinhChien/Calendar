import type { SolarDate, LunarDate } from 'lunar-date-vn'

export type EventCategory =
  | 'vn_solar'
  | 'vn_lunar'
  | 'international'
  | 'floating_fun'

export type EventImportance = 'national_holiday' | 'major' | 'minor' | 'fun'

export type CalendarEventType =
  | 'fixed_solar'
  | 'fixed_lunar'
  | 'nth_weekday_of_month'
  | 'day_of_year'
  | 'custom_fn'

export interface DayContext {
  solarDate: Date
  solarDay: number
  solarMonth: number
  solarYear: number
  lunarDay: number
  lunarMonth: number
  lunarYear: number
  isLeapLunarMonth: boolean
  dayOfWeek: number // 0 = Sun, 1 = Mon, ..., 6 = Sat
  dayOfYear: number
  totalDaysInYear: number
  isLeapYear: boolean
  lunarDateInstance: LunarDate | null
  solarDateInstance: SolarDate
}

export interface CalendarEventRule {
  id: string
  name: string
  shortName?: string
  description?: string
  icon?: string // Biểu tượng / Họa tiết minh họa sự kiện (với Noel: 🎅/🎄, Tết: 🧧/🌸...)
  category: EventCategory
  importance: EventImportance
  isOffDay?: boolean // Được nghỉ làm / nghỉ học tại VN
  ruleType: CalendarEventType

  // Cấu hình theo từng ruleType
  solarDay?: number
  solarMonth?: number

  lunarDay?: number
  lunarMonth?: number
  isLeapMonthAllowed?: boolean

  // Cho nth_weekday_of_month
  month?: number // 1 - 12
  weekday?: number // 0 = Sun, 1 = Mon, ..., 6 = Sat
  n?: number // 1 = 1st, 2 = 2nd, 3 = 3rd, 4 = 4th, -1 = last

  // Cho day_of_year
  dayOfYear?: number // vd: 256 (ngày Lập trình viên trong năm thường)

  // Custom callback logic nếu cần tính động nâng cao
  matchFn?: (ctx: DayContext) => boolean
}

export interface CalendarEventResult {
  id: string
  name: string
  shortName?: string
  description?: string
  icon?: string // Biểu tượng minh họa sự kiện
  category: EventCategory
  importance: EventImportance
  isOffDay: boolean
  isLunar: boolean
  displayDateText: string
}
