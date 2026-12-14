import { SolarDate } from 'lunar-date-vn'
import {
  getDay,
  getDayOfYear,
  getDaysInYear,
  getISOWeek,
  differenceInCalendarDays,
  endOfYear,
} from 'date-fns'
import {
  resolveEventsForDate,
  type CalendarEventResult,
} from './events/resolver'

export interface LunarDateInfo {
  solarDay: number
  solarMonth: number
  solarYear: number
  solarDate: Date
  lunarDay: number
  lunarMonth: number
  lunarYear: number
  isLeap: boolean
  dayCanChi: string
  monthCanChi: string
  yearCanChi: string
  dayOfYear: number
  totalDaysInYear: number
  daysRemaining: number
  weekOfYear: number
  dayOfWeek: number // 0 = Sunday, 1 = Mon, ..., 6 = Sat
  isSunday: boolean
  isSaturday: boolean
  holiday?: string
  lunarHoliday?: string
  allEvents: CalendarEventResult[]
  primaryEvent?: CalendarEventResult
  isOffDay: boolean
}

/** Lấy đầy đủ thông tin Âm - Dương & Tra cứu từ điển Sự kiện cho một ngày sử dụng date-fns & lunar-date-vn */
export function getFullDateInfo(date: Date): LunarDateInfo {
  const dd = date.getDate()
  const mm = date.getMonth() + 1
  const yyyy = date.getFullYear()

  // Dùng thư viện lunar-date-vn để chuyển đổi sang Âm lịch
  const solar = new SolarDate(date)
  const lunar = solar.toLunarDate()
  const lunarDetails = lunar ? lunar.get() : undefined

  const lunarDay = lunarDetails ? lunarDetails.day : dd
  const lunarMonth = lunarDetails ? lunarDetails.month : mm
  const lunarYear = lunarDetails ? lunarDetails.year : yyyy
  const isLeap = Boolean(lunarDetails?.leap_month)

  const yearCanChi = lunar ? lunar.getYearName() : ''
  const monthCanChi = lunar ? lunar.getMonthName() : ''
  const dayCanChi = lunar ? lunar.getDayName() : ''

  // Dùng date-fns để tính toán các thông số ngày trong năm chuẩn xác 100%
  const dayOfYear = getDayOfYear(date)
  const totalDaysInYear = getDaysInYear(date)
  const daysRemaining = differenceInCalendarDays(endOfYear(date), date)
  const weekOfYear = getISOWeek(date)
  const dayOfWeek = getDay(date) // 0 = Chủ nhật

  const isSunday = dayOfWeek === 0
  const isSaturday = dayOfWeek === 6

  // Tra cứu từ điển sự kiện bằng resolver
  const allEvents = resolveEventsForDate(date)
  const primaryEvent = allEvents.length > 0 ? allEvents[0] : undefined
  const isOffDay = allEvents.some((e) => e.isOffDay)

  let holiday: string | undefined
  let lunarHoliday: string | undefined

  for (const ev of allEvents) {
    if (ev.isLunar && !lunarHoliday) {
      lunarHoliday = ev.name
    } else if (!ev.isLunar && !holiday) {
      holiday = ev.name
    }
  }

  return {
    solarDay: dd,
    solarMonth: mm,
    solarYear: yyyy,
    solarDate: date,
    lunarDay,
    lunarMonth,
    lunarYear,
    isLeap,
    dayCanChi,
    monthCanChi,
    yearCanChi,
    dayOfYear,
    totalDaysInYear,
    daysRemaining,
    weekOfYear,
    dayOfWeek,
    isSunday,
    isSaturday,
    holiday,
    lunarHoliday,
    allEvents,
    primaryEvent,
    isOffDay,
  }
}

/** Tên thứ tiếng Việt */
export const VIETNAMESE_DAYS = [
  'Chủ nhật',
  'Thứ hai',
  'Thứ ba',
  'Thứ tư',
  'Thứ năm',
  'Thứ sáu',
  'Thứ bảy',
]
export const VIETNAMESE_DAYS_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
export const VIETNAMESE_DAYS_FULL_GRID = [
  'Thứ hai',
  'Thứ ba',
  'Thứ tư',
  'Thứ năm',
  'Thứ sáu',
  'Thứ bảy',
  'Chủ nhật',
]

/** Tên thứ tiếng Anh */
export const ENGLISH_DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]
export const ENGLISH_DAYS_SHORT = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
]
export const ENGLISH_DAYS_FULL_GRID = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]
