import React from 'react'
import { type LunarDateInfo, VIETNAMESE_DAYS } from '../../lib/lunarCalendar'
import { DayStatsGrid } from './shared/DayStatsGrid'
import { EventBadge } from './shared/EventBadge'

interface DailyCalendarCardProps {
  info: LunarDateInfo
  onPrevDay: () => void
  onNextDay: () => void
  onOpenQuickPicker: () => void
  onOpenDetail?: () => void
}

export const DailyCalendarCard: React.FC<DailyCalendarCardProps> = ({
  info,
  onPrevDay,
  onNextDay,
  onOpenQuickPicker,
  onOpenDetail,
}) => {
  const dayOfWeekName = VIETNAMESE_DAYS[info.dayOfWeek]
  const events = info.allEvents || []

  return (
    <div className="w-full bg-card/80 backdrop-blur-xl rounded-3xl border border-border/80 shadow-2xl shadow-slate-900/5 dark:shadow-none overflow-hidden transition-all duration-300">
      {/* Sleek Top Action Bar */}
      <div className="px-4 sm:px-8 pt-5 pb-3 flex flex-wrap items-center justify-between gap-3 border-b border-border/40">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/25">
            <span className="material-symbols-outlined text-[22px]">
              calendar_today
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-lg sm:text-xl tracking-tight text-foreground">
                Lịch Vạn Niên
              </h2>
              <span className="bg-emerald-500/10 dark:bg-emerald-400/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs px-3 py-0.5 rounded-full font-bold">
                {dayOfWeekName}
              </span>
              {info.isOffDay && (
                <span className="bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-xs px-2.5 py-0.5 rounded-full font-bold animate-pulse">
                  Nghỉ lễ
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground font-medium">
              Âm Dương Lịch Việt Nam & Dự báo Thời tiết
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {onOpenDetail && (
            <button
              onClick={onOpenDetail}
              className="inline-flex items-center gap-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 active:scale-95 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-2xl transition-all shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">
                cloud
              </span>
              <span>Thời tiết & Chi tiết</span>
            </button>
          )}

          <button
            onClick={onOpenQuickPicker}
            className="inline-flex items-center gap-1.5 bg-muted/70 hover:bg-muted active:scale-95 text-foreground text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-2xl border border-border/80 transition-all shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">
              manage_search
            </span>
            <span className="hidden sm:inline">Xem nhanh ngày</span>
          </button>
        </div>
      </div>

      {/* Hero Dual Date Section */}
      <div className="p-4 sm:p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8 relative items-center">
          {/* Glowing Vertical Divider for desktop */}
          <div className="hidden md:block absolute left-1/2 top-4 bottom-4 w-px bg-gradient-to-b from-transparent via-border/80 to-transparent -translate-x-1/2" />

          {/* Left Card: Dương Lịch */}
          <div className="flex flex-col items-center justify-center p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-slate-50/80 to-emerald-50/30 dark:from-slate-900/60 dark:to-emerald-950/20 border border-border/60 relative group hover:border-emerald-500/40 transition-all duration-300 shadow-sm">
            {/* Prev Day Button */}
            <button
              onClick={onPrevDay}
              aria-label="Ngày trước"
              className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-background/90 hover:bg-emerald-600 hover:text-white border border-border/80 flex items-center justify-center shadow-lg transition-all text-foreground hover:scale-110 active:scale-95 group/btn"
            >
              <span className="material-symbols-outlined text-[24px]">
                chevron_left
              </span>
            </button>

            <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 mb-2">
              DƯƠNG LỊCH
            </span>

            {/* Solar Big Number */}
            <div className="text-7xl sm:text-8xl md:text-9xl font-black tracking-tighter my-1 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-400 bg-clip-text text-transparent drop-shadow-sm">
              {info.solarDay < 10 ? `0${info.solarDay}` : info.solarDay}
            </div>

            <div className="text-lg sm:text-xl font-extrabold text-foreground tracking-tight">
              Tháng {info.solarMonth}, {info.solarYear}
            </div>
          </div>

          {/* Right Card: Âm Lịch */}
          <div className="flex flex-col items-center justify-center p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-slate-50/80 to-amber-50/30 dark:from-slate-900/60 dark:to-amber-950/20 border border-border/60 relative group hover:border-amber-500/40 transition-all duration-300 shadow-sm">
            {/* Next Day Button */}
            <button
              onClick={onNextDay}
              aria-label="Ngày sau"
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-background/90 hover:bg-emerald-600 hover:text-white border border-border/80 flex items-center justify-center shadow-lg transition-all text-foreground hover:scale-110 active:scale-95 group/btn"
            >
              <span className="material-symbols-outlined text-[24px]">
                chevron_right
              </span>
            </button>

            <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20 mb-2">
              ÂM LỊCH
            </span>

            {/* Lunar Big Number */}
            <div className="text-7xl sm:text-8xl md:text-9xl font-black tracking-tighter my-1 bg-gradient-to-br from-amber-600 via-emerald-600 to-teal-700 dark:from-amber-400 dark:via-emerald-300 dark:to-teal-400 bg-clip-text text-transparent drop-shadow-sm">
              {info.lunarDay < 10 ? `0${info.lunarDay}` : info.lunarDay}
            </div>

            <div className="text-lg sm:text-xl font-extrabold text-foreground tracking-tight text-center">
              Tháng {info.lunarMonth} {info.isLeap ? '(Nhuận)' : ''} • Năm{' '}
              {info.yearCanChi}
            </div>

            <div className="text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-300 mt-1 text-center bg-emerald-500/10 px-3 py-0.5 rounded-full border border-emerald-500/20">
              Ngày {info.dayCanChi} • Tháng {info.monthCanChi}
            </div>
          </div>
        </div>

        {/* Stats Grid Component */}
        <DayStatsGrid
          info={info}
          onEventClick={onOpenDetail}
          className="mt-6 pt-5 border-t border-border/50"
        />

        {/* List of Events */}
        {events.length > 0 && (
          <div className="mt-5 pt-4 border-t border-border/40">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-amber-500">
                  stars
                </span>
                Sự kiện & Ngày kỷ niệm ({events.length})
              </span>
              {onOpenDetail && (
                <button
                  onClick={onOpenDetail}
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                >
                  <span>Xem chi tiết thời tiết</span>
                  <span className="material-symbols-outlined text-[14px]">
                    arrow_forward
                  </span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {events.map((ev) => (
                <EventBadge key={ev.id} event={ev} onClick={onOpenDetail} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
