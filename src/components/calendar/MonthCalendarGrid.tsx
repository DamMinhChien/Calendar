import React, { useEffect, useMemo, useState } from 'react'
import { CaretLeft, CaretRight } from '@phosphor-icons/react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ENGLISH_DAYS_FULL_GRID,
  getFullDateInfo,
  type LunarDateInfo,
  VIETNAMESE_DAYS_FULL_GRID,
} from '../../lib/lunarCalendar'
import { useTranslation } from '../../i18n/react'
import { DeskCalendarRings } from './shared/DeskCalendarRings'
import { CellBackgroundPattern } from './shared/CellBackgroundPattern'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'
import { SimpleTooltip } from '../ui/tooltip'

interface MonthCalendarGridProps {
  selectedDate: Date
  onSelectDate: (date: Date) => void
}

interface Cell {
  date: Date
  info: LunarDateInfo
  isCurrentMonth: boolean
}

export const MonthCalendarGrid: React.FC<MonthCalendarGridProps> = ({
  selectedDate,
  onSelectDate,
}) => {
  const { t, i18n } = useTranslation('common')
  const isEn = i18n.language === 'en'

  const [viewMonth, setViewMonth] = useState(selectedDate.getMonth() + 1)
  const [viewYear, setViewYear] = useState(selectedDate.getFullYear())
  const [flipDirection, setFlipDirection] = useState<number>(1)
  const [isAnimating, setIsAnimating] = useState<boolean>(false)
  const [gridHeight, setGridHeight] = useState<number>(405)

  useEffect(() => {
    setViewMonth(selectedDate.getMonth() + 1)
    setViewYear(selectedDate.getFullYear())
  }, [selectedDate])

  // Co giãn chiều cao khung lịch linh hoạt theo độ phân giải màn hình lớn (1080p, 2K, 4K)
  useEffect(() => {
    const updateHeight = () => {
      const w = window.innerWidth
      if (w >= 1800) setGridHeight(520)
      else if (w >= 1440) setGridHeight(465)
      else setGridHeight(405)
    }
    updateHeight()
    window.addEventListener('resize', updateHeight)
    return () => window.removeEventListener('resize', updateHeight)
  }, [])

  const shiftMonth = (delta: number) => {
    if (isAnimating) return // Chặn click liên tục (debounce/lock) khi animation đang chạy
    setFlipDirection(delta)
    const d = new Date(viewYear, viewMonth - 1 + delta, 1)
    setViewMonth(d.getMonth() + 1)
    setViewYear(d.getFullYear())
  }

  const cells = useMemo<Cell[]>(() => {
    const lead = (new Date(viewYear, viewMonth - 1, 1).getDay() + 6) % 7
    const daysInMonth = new Date(viewYear, viewMonth, 0).getDate()
    const total = Math.ceil((lead + daysInMonth) / 7) * 7
    return Array.from({ length: total }, (_, i) => {
      const date = new Date(viewYear, viewMonth - 1, 1 - lead + i)
      return {
        date,
        info: getFullDateInfo(date),
        isCurrentMonth: date.getMonth() === viewMonth - 1,
      }
    })
  }, [viewMonth, viewYear])

  // Compute Lunar Month Range for the displayed solar month
  const lunarMonthRangeText = useMemo(() => {
    const currentMonthCells = cells.filter((c) => c.isCurrentMonth)
    if (currentMonthCells.length === 0) return ''
    const firstCell = currentMonthCells[0].info
    const lastCell = currentMonthCells[currentMonthCells.length - 1].info

    if (firstCell.lunarMonth === lastCell.lunarMonth) {
      return isEn
        ? `Lunar Month ${firstCell.lunarMonth} · Year ${firstCell.yearCanChi}`
        : `Tháng ${firstCell.lunarMonth} Âm lịch · năm ${firstCell.yearCanChi}`
    }
    return isEn
      ? `Lunar Months ${firstCell.lunarMonth} - ${lastCell.lunarMonth} · Year ${firstCell.yearCanChi}`
      : `Tháng ${firstCell.lunarMonth} - ${lastCell.lunarMonth} Âm lịch · năm ${firstCell.yearCanChi}`
  }, [cells, isEn])

  const monthTitle = useMemo(() => {
    if (isEn) {
      return new Date(viewYear, viewMonth - 1).toLocaleString('en-US', {
        month: 'long',
        year: 'numeric',
      })
    }
    return `Tháng ${viewMonth}, ${viewYear}`
  }, [viewMonth, viewYear, isEn])

  const daysHeader = isEn ? ENGLISH_DAYS_FULL_GRID : VIETNAMESE_DAYS_FULL_GRID

  const todayStr = new Date().toDateString()
  const selectedStr = selectedDate.toDateString()
  const rows = cells.length / 7

  const monthOptions = Array.from({ length: 12 }, (_, i) => i + 1)
  const yearOptions = Array.from({ length: 101 }, (_, i) => 1950 + i)

  return (
    <>
      {/* Top Controls Bar */}
      <div className="vn-top">
        <div style={{ marginRight: 'auto' }}>
          <h1 className="vn-title">{monthTitle}</h1>
          <div className="vn-sub">{lunarMonthRangeText}</div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 6,
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            aria-label={isEn ? 'Previous Month' : 'Tháng trước'}
            className="vn-iconbtn"
            disabled={isAnimating}
            onClick={() => shiftMonth(-1)}
          >
            <CaretLeft size={18} weight="bold" />
          </button>
          <button
            type="button"
            className="vn-primary"
            disabled={isAnimating}
            onClick={() => {
              if (isAnimating) return
              setFlipDirection(1)
              onSelectDate(new Date())
            }}
          >
            {t('calendar.today')}
          </button>
          <button
            type="button"
            aria-label={isEn ? 'Next Month' : 'Tháng sau'}
            className="vn-iconbtn"
            disabled={isAnimating}
            onClick={() => shiftMonth(1)}
          >
            <CaretRight size={18} weight="bold" />
          </button>

          {/* Combobox Radix UI 1: Trực tiếp chọn Tháng */}
          <Select
            value={String(viewMonth)}
            onValueChange={(val) => {
              const newMonth = Number(val)
              if (newMonth === viewMonth || isAnimating) return
              setFlipDirection(newMonth > viewMonth ? 1 : -1)
              setViewMonth(newMonth)
            }}
          >
            <SelectTrigger className="h-9 min-w-[96px]">
              <SelectValue
                placeholder={isEn ? `Month ${viewMonth}` : `Tháng ${viewMonth}`}
              />
            </SelectTrigger>
            <SelectContent>
              {monthOptions.map((m) => (
                <SelectItem key={m} value={String(m)}>
                  {isEn ? `Month ${m}` : `Tháng ${m}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Combobox Radix UI 2: Trực tiếp chọn Năm */}
          <Select
            value={String(viewYear)}
            onValueChange={(val) => {
              const newYear = Number(val)
              if (newYear === viewYear || isAnimating) return
              setFlipDirection(newYear > viewYear ? 1 : -1)
              setViewYear(newYear)
            }}
          >
            <SelectTrigger className="h-9 min-w-[88px]">
              <SelectValue
                placeholder={isEn ? `Year ${viewYear}` : `Năm ${viewYear}`}
              />
            </SelectTrigger>
            <SelectContent className="max-h-64">
              {yearOptions.map((y) => (
                <SelectItem key={y} value={String(y)}>
                  {isEn ? `Year ${y}` : `Năm ${y}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Vòng lò xo 3D Lịch Để Bàn (Desk Calendar Spiral Rings) */}
      <DeskCalendarRings ringCount={10} />

      {/* Main Grid Card với Hiệu ứng 3D Desk Calendar Page Flip */}
      <div
        className="vn-card"
        style={{ overflow: 'hidden', perspective: 1600 }}
      >
        {/* Weekday Header Row */}
        <div
          className="vn-grid"
          style={{ borderBottom: '1px solid var(--line)' }}
        >
          {daysHeader.map((name, idx) => (
            <div key={name} className={`vn-wd${idx === 6 ? ' sun' : ''}`}>
              <span className="hidden-sm">{name}</span>
            </div>
          ))}
        </div>

        {/* 3D Desk Calendar Page Flip Container (Trục xoay top center ngay vị trí lò xo) */}
        <AnimatePresence
          mode="popLayout"
          custom={flipDirection}
          initial={false}
        >
          <motion.div
            key={`${viewYear}-${viewMonth}`}
            custom={flipDirection}
            onAnimationStart={() => setIsAnimating(true)}
            onAnimationComplete={() => setIsAnimating(false)}
            initial={{
              rotateX: flipDirection > 0 ? -110 : 110,
              opacity: 0,
              transformOrigin: 'top center',
              boxShadow: '0 25px 35px rgba(0, 0, 0, 0.35)',
            }}
            animate={{
              rotateX: 0,
              opacity: 1,
              transformOrigin: 'top center',
              boxShadow: '0 0 0 rgba(0, 0, 0, 0)',
              transition: {
                duration: 0.48,
                ease: [0.22, 1, 0.36, 1],
              },
            }}
            exit={{
              rotateX: flipDirection > 0 ? 110 : -110,
              opacity: 0,
              transformOrigin: 'top center',
              boxShadow: '0 25px 35px rgba(0, 0, 0, 0.35)',
              transition: {
                duration: 0.32,
                ease: [0.36, 0, 0.66, -0.56],
              },
            }}
            style={{
              transformStyle: 'preserve-3d',
              gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
              height: gridHeight,
            }}
            className="vn-grid relative"
          >
            {cells.map(({ date, info, isCurrentMonth }, i) => {
              const isSelected = date.toDateString() === selectedStr
              const isToday = date.toDateString() === todayStr

              // Lọc bỏ Mùng 1 & Rằm khỏi dòng sự kiện văn bản để nhường chỗ cho sự kiện thực sự
              const realEvents = (info.allEvents || []).filter(
                (e) => e.id !== 'vn_lunar_mong_1' && e.id !== 'vn_lunar_ram',
              )
              const primaryRealEvent =
                realEvents.length > 0 ? realEvents[0] : null

              const isOffDay = primaryRealEvent?.isOffDay
              const isSundayOrOffDay = info.isSunday || isOffDay
              const isMong1OrRam = info.lunarDay === 1 || info.lunarDay === 15

              const lunarText =
                info.lunarDay === 1
                  ? `${info.lunarDay}/${info.lunarMonth}`
                  : `${info.lunarDay}`

              const cls = [
                'vn-cell',
                i % 7 === 6 ? 'col6' : '',
                Math.floor(i / 7) === rows - 1 ? 'last' : '',
                isCurrentMonth ? '' : 'other',
                isSelected ? 'sel' : '',
                isToday ? 'today' : '',
              ]
                .filter(Boolean)
                .join(' ')

              const cellButton = (
                <button
                  type="button"
                  key={date.toISOString()}
                  onClick={() => onSelectDate(date)}
                  aria-pressed={isSelected}
                  aria-label={`Date ${info.solarDay}/${info.solarMonth}, Lunar ${info.lunarDay}/${info.lunarMonth}`}
                  className={cls}
                >
                  {/* Hình nền Sticker Minh họa sự kiện đặc biệt Die-Cut (như 🎅 Noel, 🌸 Tết, 🎃 Halloween, 🎂 Sinh nhật...) */}
                  <CellBackgroundPattern
                    info={info}
                    primaryEvent={primaryRealEvent}
                    eventId={primaryRealEvent?.id}
                  />

                  {/* Top Row: Solar Day Number + Lunar Date */}
                  <span
                    className="vn-top2 relative z-10"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      width: '100%',
                    }}
                  >
                    <span
                      className={`vn-num${
                        !isCurrentMonth
                          ? ' dim'
                          : isSundayOrOffDay
                            ? ' red'
                            : ''
                      }`}
                    >
                      {info.solarDay}
                    </span>
                    <span
                      className={`vn-lunar${isMong1OrRam ? ' red' : ''}`}
                      style={{
                        fontWeight: isMong1OrRam ? 600 : 500,
                        color: isMong1OrRam ? 'var(--red)' : 'var(--muted)',
                      }}
                    >
                      {lunarText}
                    </span>
                  </span>

                  <span className="vn-lm relative z-10">{lunarText}</span>

                  {/* Event Label Line (Thuần chữ để hiển thị trọn vẹn tên sự kiện, không bị emoji chiếm diện tích) */}
                  {primaryRealEvent && (
                    <div
                      className="relative z-10"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        marginTop: 'auto',
                        width: '100%',
                      }}
                    >
                      <span
                        className={`vn-ev ${
                          primaryRealEvent.isOffDay
                            ? 'holiday'
                            : 'commemorative'
                        }`}
                        style={{
                          flex: 1,
                        }}
                      >
                        <span className="truncate">
                          {primaryRealEvent.shortName}
                        </span>
                      </span>
                      {realEvents.length > 1 && (
                        <span className="vn-more-badge">
                          +{realEvents.length - 1}
                        </span>
                      )}
                    </div>
                  )}

                  {primaryRealEvent && (
                    <span className="vn-dot relative z-10" />
                  )}
                </button>
              )

              // Chỉ hiển thị Tooltip khi ngày đó CÓ sự kiện thực sự, và chỉ hiển thị TÊN SỰ KIỆN kèm ICON
              if (realEvents.length > 0) {
                const tooltipContent = (
                  <div className="flex flex-col gap-1.5 text-left p-0.5 text-xs font-bold tracking-wide">
                    {realEvents.map((e) => (
                      <div
                        key={e.id}
                        className="flex items-center gap-2 text-white dark:text-emerald-50"
                      >
                        <span className="text-amber-400 text-sm">
                          {e.icon ? e.icon : '✦'}
                        </span>
                        <span>{e.name}</span>
                      </div>
                    ))}
                  </div>
                )

                return (
                  <SimpleTooltip
                    key={date.toISOString()}
                    side="top"
                    content={tooltipContent}
                  >
                    {cellButton}
                  </SimpleTooltip>
                )
              }

              return cellButton
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Legend Footer - i18n Concise Keywords */}
      <div className="vn-legend">
        <span>
          <i
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              background: '#FFE9CF',
              outline: '1px solid #E8C79E',
              display: 'inline-block',
            }}
          />
          {t('calendar.legend.today')}
        </span>
        <span>
          <b style={{ color: 'var(--red)', fontWeight: 600 }}>12</b>
          {t('calendar.legend.holiday')}
        </span>
        <span>
          <b style={{ color: 'var(--red)', fontWeight: 600 }}>1/11</b>
          {t('calendar.legend.lunarSpecial')}
        </span>
        <span>
          <b style={{ fontWeight: 600 }}>12</b>
          {t('calendar.legend.lunarDate')}
        </span>
      </div>
    </>
  )
}
