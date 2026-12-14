import React, { useState } from 'react'
import './calendar.css'
import { CalendarHeader } from './CalendarHeader'
import { DateWeatherDetailModal } from './DateWeatherDetailModal'
import { DayDetailPanel } from './DayDetailPanel'
import { MonthCalendarGrid } from './MonthCalendarGrid'

export const VanNienCalendar: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)

  return (
    <div className="vn">
      <CalendarHeader />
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
