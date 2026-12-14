import { SolarDate } from 'lunar-date-vn'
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

/** Lấy đầy đủ thông tin Âm - Dương & Tra cứu từ điển Sự kiện cho một ngày */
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

  // Tính số ngày trong năm
  const startOfYear = new Date(yyyy, 0, 1)
  const isLeapYear = (yyyy % 4 === 0 && yyyy % 100 !== 0) || yyyy % 400 === 0
  const totalDaysInYear = isLeapYear ? 366 : 365

  const diffTime = Math.abs(date.getTime() - startOfYear.getTime())
  const dayOfYear = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1
  const daysRemaining = totalDaysInYear - dayOfYear

  // Tính số tuần trong năm (ISO-8601 week)
  const tempDate = new Date(date.valueOf())
  const dayNum = (date.getDay() + 6) % 7
  tempDate.setDate(tempDate.getDate() - dayNum + 3)
  const firstThursday = tempDate.valueOf()
  tempDate.setMonth(0, 1)
  if (tempDate.getDay() !== 4) {
    tempDate.setMonth(0, 1 + ((4 - tempDate.getDay() + 7) % 7))
  }
  const weekOfYear =
    1 + Math.round((firstThursday - tempDate.valueOf()) / 604800000)

  const dayOfWeek = date.getDay() // 0 = Chủ nhật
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
