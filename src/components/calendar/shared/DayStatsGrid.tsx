import React from 'react'
import type { LunarDateInfo } from '../../../lib/lunarCalendar'

interface DayStatsGridProps {
  info: LunarDateInfo
  onEventClick?: () => void
  className?: string
}

export const DayStatsGrid: React.FC<DayStatsGridProps> = ({
  info,
  onEventClick,
  className = '',
}) => {
  const dayOfWeekName = [
    'Chủ nhật',
    'Thứ hai',
    'Thứ ba',
    'Thứ tư',
    'Thứ năm',
    'Thứ sáu',
    'Thứ bảy',
  ][info.dayOfWeek]
  const activeHoliday = info.holiday || info.lunarHoliday
  const eventsCount = info.allEvents?.length || 0

  return (
    <div
      className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs sm:text-sm ${className}`}
    >
      {/* Day of Year */}
      <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-emerald-500/10 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200 border border-emerald-500/20">
        <span className="material-symbols-outlined text-emerald-600 text-[20px]">
          calendar_today
        </span>
        <div>
          <span className="font-semibold block">
            Ngày {info.dayOfYear} / {info.totalDaysInYear} trong năm
          </span>
          <span className="text-xs text-muted-foreground">
            Còn {info.daysRemaining} ngày là hết năm
          </span>
        </div>
      </div>

      {/* Week of Year */}
      <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-blue-500/10 dark:bg-blue-950/30 text-blue-800 dark:text-blue-200 border border-blue-500/20">
        <span className="material-symbols-outlined text-blue-600 text-[20px]">
          date_range
        </span>
        <div>
          <span className="font-semibold block">
            Tuần thứ {info.weekOfYear} trong năm
          </span>
          <span className="text-xs text-muted-foreground">
            {dayOfWeekName}, {info.solarDay}/{info.solarMonth}/{info.solarYear}
          </span>
        </div>
      </div>

      {/* Event / Holiday Summary */}
      <div
        onClick={onEventClick}
        className={`sm:col-span-2 lg:col-span-1 flex items-center gap-2.5 p-2.5 rounded-xl bg-rose-500/10 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200 border border-rose-500/20 ${
          onEventClick
            ? 'cursor-pointer hover:bg-rose-500/20 transition-colors'
            : ''
        }`}
      >
        <span className="material-symbols-outlined text-rose-600 text-[20px]">
          event
        </span>
        <div className="min-w-0 flex-1">
          <span className="font-semibold block truncate">
            {activeHoliday ? activeHoliday : 'Không có sự kiện đặc biệt'}
          </span>
          <span className="text-xs text-muted-foreground truncate block">
            {eventsCount > 1
              ? `${eventsCount} sự kiện kỷ niệm (Bấm xem chi tiết)`
              : info.holiday
                ? `Lễ Dương lịch (${info.solarDay}/${info.solarMonth})`
                : info.lunarHoliday
                  ? `Lễ Âm lịch (${info.lunarDay}/${info.lunarMonth})`
                  : 'Ngày bình thường (Bấm xem thời tiết)'}
          </span>
        </div>
      </div>
    </div>
  )
}
