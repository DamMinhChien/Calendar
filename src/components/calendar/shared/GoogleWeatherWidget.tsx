import React, { useState } from 'react'
import type {
  HourlyWeatherData,
  DailyForecastData,
} from '../../../lib/weather/openMeteo'

interface GoogleWeatherWidgetProps {
  hourlyForecast?: HourlyWeatherData[]
  dailyForecast?: DailyForecastData[]
  isEn?: boolean
}

type MetricTab = 'temp' | 'precipitation' | 'wind'

export const GoogleWeatherWidget: React.FC<GoogleWeatherWidgetProps> = ({
  hourlyForecast = [],
  dailyForecast = [],
  isEn = false,
}) => {
  const [activeTab, setActiveTab] = useState<MetricTab>('temp')

  if (!hourlyForecast.length && !dailyForecast.length) {
    return null
  }

  // Lấy 8 mốc thời gian cách nhau 3 giờ cho biểu đồ (0, 3, 6, 9, 12, 15, 18, 21)
  const displayHourly = hourlyForecast
    .filter((_, idx) => idx % 3 === 0)
    .slice(0, 8)

  // Tính min & max của metric được chọn để vẽ tọa độ SVG
  const values = displayHourly.map((h) => {
    if (activeTab === 'precipitation') return h.precipitation
    if (activeTab === 'wind') return h.windSpeed
    return h.temp
  })

  const minVal = values.length ? Math.min(...values) : 0
  const maxVal = values.length ? Math.max(...values) : 100
  const valRange = maxVal - minVal || 1

  // Tọa độ điểm SVG Graph (Chiều cao SVG: 80px, Rộng: 100%)
  const svgHeight = 70
  const svgPaddingTop = 15
  const svgPaddingBottom = 15
  const graphUsableHeight = svgHeight - svgPaddingTop - svgPaddingBottom

  const points = displayHourly.map((h, i) => {
    const x = (i / (displayHourly.length - 1 || 1)) * 100 // 0% -> 100%
    const val =
      activeTab === 'precipitation'
        ? h.precipitation
        : activeTab === 'wind'
          ? h.windSpeed
          : h.temp
    const norm = (val - minVal) / valRange // 0 -> 1
    const y = svgHeight - svgPaddingBottom - norm * graphUsableHeight
    return { x, y, val, time: h.timeFormatted }
  })

  // Tạo đường cong SVG Smooth Bezier Path (M ... C ...)
  const pathD = points.reduce((acc, pt, i, arr) => {
    if (i === 0) return `M 0,${pt.y}`
    const prev = arr[i - 1]
    const cx1 = prev.x + (pt.x - prev.x) / 2
    const cy1 = prev.y
    const cx2 = prev.x + (pt.x - prev.x) / 2
    const cy2 = pt.y
    return `${acc} C ${cx1},${cy1} ${cx2},${cy2} ${pt.x},${pt.y}`
  }, '')

  // Area Path khép kín đáy để tô màu Gradient
  const areaD = `${pathD} L 100,${svgHeight} L 0,${svgHeight} Z`

  return (
    <div className="space-y-4 pt-2 border-t border-border/60">
      {/* 1. Thanh Tab Selector kiểu Google Weather (Nhiệt độ | Lượng mưa | Gió) */}
      <div className="flex items-center gap-4 text-xs font-bold border-b border-border/40 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('temp')}
          className={`transition-colors relative pb-1 ${
            activeTab === 'temp'
              ? 'text-amber-500 dark:text-amber-400 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-amber-500'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {isEn ? 'Temperature' : 'Nhiệt độ'}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('precipitation')}
          className={`transition-colors relative pb-1 ${
            activeTab === 'precipitation'
              ? 'text-sky-500 dark:text-sky-400 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-sky-500'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {isEn ? 'Precipitation' : 'Lượng mưa'}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('wind')}
          className={`transition-colors relative pb-1 ${
            activeTab === 'wind'
              ? 'text-teal-500 dark:text-teal-400 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-teal-500'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {isEn ? 'Wind' : 'Gió'}
        </button>
      </div>

      {/* 2. Biểu đồ Đường Cong 24 Giờ Kiểu Google Weather (SVG Smooth Curve) */}
      {displayHourly.length > 0 && (
        <div className="space-y-1">
          {/* Con số trên đỉnh điểm đường cong */}
          <div className="grid grid-cols-8 text-center text-[11px] font-bold text-foreground pr-1">
            {points.map((pt, idx) => (
              <span key={idx}>
                {activeTab === 'precipitation'
                  ? `${pt.val}mm`
                  : activeTab === 'wind'
                    ? `${pt.val}k/h`
                    : `${pt.val}°`}
              </span>
            ))}
          </div>

          {/* SVG Smooth Curve Line */}
          <div className="relative w-full h-16 my-1">
            <svg
              viewBox={`0 0 100 ${svgHeight}`}
              preserveAspectRatio="none"
              className="w-full h-full overflow-visible"
            >
              <defs>
                <linearGradient
                  id="weatherTempGrad"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={
                      activeTab === 'precipitation'
                        ? '#38bdf8'
                        : activeTab === 'wind'
                          ? '#14b8a6'
                          : '#f59e0b'
                    }
                    stopOpacity="0.35"
                  />
                  <stop
                    offset="100%"
                    stopColor={
                      activeTab === 'precipitation'
                        ? '#38bdf8'
                        : activeTab === 'wind'
                          ? '#14b8a6'
                          : '#f59e0b'
                    }
                    stopOpacity="0.0"
                  />
                </linearGradient>
              </defs>

              {/* Mảng màu Gradient phủ bên dưới đường cong */}
              <path d={areaD} fill="url(#weatherTempGrad)" />

              {/* Đường cong Spline chính */}
              <path
                d={pathD}
                fill="none"
                stroke={
                  activeTab === 'precipitation'
                    ? '#0284c7'
                    : activeTab === 'wind'
                      ? '#0d9488'
                      : '#d97706'
                }
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Các điểm Dots trên đường cong */}
              {points.map((pt, idx) => (
                <circle
                  key={idx}
                  cx={pt.x}
                  cy={pt.y}
                  r="2.8"
                  fill="#ffffff"
                  stroke={
                    activeTab === 'precipitation'
                      ? '#0284c7'
                      : activeTab === 'wind'
                        ? '#0d9488'
                        : '#d97706'
                  }
                  strokeWidth="2"
                />
              ))}
            </svg>
          </div>

          {/* Các mốc giờ dưới đáy biểu đồ */}
          <div className="grid grid-cols-8 text-center text-[10px] font-semibold text-muted-foreground pr-1">
            {points.map((pt, idx) => (
              <span key={idx}>{pt.time}</span>
            ))}
          </div>
        </div>
      )}

      {/* 3. Dãy Card Dự Báo 7 Ngày Tiếp Theo kiểu Google Weather (Horizontal Cards Carousel) */}
      {dailyForecast.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-border/40">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground block">
            {isEn ? '7-Day Forecast' : 'Dự báo 7 ngày tiếp theo'}
          </span>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none text-center">
            {dailyForecast.map((day, idx) => (
              <div
                key={day.date}
                className={`flex-1 min-w-[62px] p-2 rounded-2xl border transition-all ${
                  idx === 0
                    ? 'bg-primary/10 border-primary/40 font-bold'
                    : 'bg-background/60 dark:bg-card/60 border-border/50 hover:border-border'
                }`}
              >
                <span className="block text-xs font-bold text-foreground">
                  {idx === 0 ? (isEn ? 'Today' : 'Hôm nay') : day.dayName}
                </span>

                <span
                  className={`material-symbols-outlined text-[26px] my-1 block ${day.weatherInfo.colorClass}`}
                >
                  {day.weatherInfo.icon}
                </span>

                <div className="text-[11px] font-extrabold tracking-tight text-foreground flex items-center justify-center gap-1">
                  <span>{day.tempMax}°</span>
                  <span className="text-muted-foreground font-semibold">
                    {day.tempMin}°
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
