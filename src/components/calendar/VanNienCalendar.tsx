import React, { useEffect, useState } from 'react'
import './calendar.css'
import { CalendarHeader } from './CalendarHeader'
import { DateWeatherDetailModal } from './DateWeatherDetailModal'
import { DayDetailPanel } from './DayDetailPanel'
import { MonthCalendarGrid } from './MonthCalendarGrid'
import {
  WeatherAmbientOverlay,
  type WeatherMode,
} from './shared/WeatherAmbientOverlay'
import {
  fetchWeatherForDate,
  getAutoUserLocation,
  type DayWeatherData,
} from '../../lib/weather/openMeteo'

export const VanNienCalendar: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [demoWeatherMode, setDemoWeatherMode] = useState<WeatherMode>('auto')
  const [weather, setWeather] = useState<DayWeatherData | null>(null)

  useEffect(() => {
    let isMounted = true
    getAutoUserLocation().then((loc) => {
      if (!isMounted) return
      fetchWeatherForDate(loc.lat, loc.lon, selectedDate).then((data) => {
        if (isMounted) setWeather(data)
      })
    })
    return () => {
      isMounted = false
    }
  }, [selectedDate])

  return (
    <div className="vn relative">
      {/* Weather Ambient Overlay: Hiệu ứng Thời tiết Môi trường 60fps toàn màn hình */}
      <WeatherAmbientOverlay weather={weather} overrideMode={demoWeatherMode} />

      <CalendarHeader
        demoWeatherMode={demoWeatherMode}
        onSelectWeatherMode={setDemoWeatherMode}
      />

      <main className="vn-main">
        <section aria-label="Lịch tháng" className="vn-left">
          <MonthCalendarGrid
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />
        </section>
        <aside className="vn-right">
          <DayDetailPanel
            date={selectedDate}
            onSelectDate={setSelectedDate}
            onOpenDetail={() => setIsDetailModalOpen(true)}
          />
        </aside>
      </main>

      <DateWeatherDetailModal
        date={selectedDate}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
      />
    </div>
  )
}

export default VanNienCalendar
