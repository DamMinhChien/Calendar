import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../ui/dialog'
import { Button } from '../ui/button'
import { useTranslation } from '../../i18n/react'

interface QuickDatePickerModalProps {
  isOpen: boolean
  onClose: () => void
  currentDate: Date
  onSelectDate: (date: Date) => void
}

export const QuickDatePickerModal: React.FC<QuickDatePickerModalProps> = ({
  isOpen,
  onClose,
  currentDate,
  onSelectDate,
}) => {
  const { t, i18n } = useTranslation('common')
  const isEn = i18n.language === 'en'

  const [month, setMonth] = useState<number>(currentDate.getMonth() + 1)
  const [year, setYear] = useState<number>(currentDate.getFullYear())

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose()
    } else {
      setMonth(currentDate.getMonth() + 1)
      setYear(currentDate.getFullYear())
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const validYear = Math.max(1900, Math.min(2100, year))
    const validMonth = Math.max(1, Math.min(12, month))
    // Jump to the 1st of that month and year
    const newDate = new Date(validYear, validMonth - 1, 1)
    onSelectDate(newDate)
    onClose()
  }

  const handleToday = () => {
    const today = new Date()
    onSelectDate(today)
    onClose()
  }

  // Generate Year options from 1950 to 2050
  const yearOptions = Array.from({ length: 101 }, (_, i) => 1950 + i)

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl border border-emerald-900/20 bg-card p-6 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-lg">
            <span className="material-symbols-outlined text-emerald-600">
              calendar_month
            </span>
            {isEn ? 'Select Month & Year' : 'Đến ngày - Chọn Tháng & Năm'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 py-3">
          {/* 2 Combobox Chọn Tháng & Năm */}
          <div className="grid grid-cols-2 gap-4">
            {/* Combobox 1: Tháng */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                {isEn ? 'Month' : 'Tháng'}
              </label>
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="w-full h-11 px-3 rounded-xl border border-input bg-background font-bold text-base text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    {isEn ? `Month ${m}` : `Tháng ${m}`}
                  </option>
                ))}
              </select>
            </div>

            {/* Combobox 2: Năm */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                {isEn ? 'Year' : 'Năm'}
              </label>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full h-11 px-3 rounded-xl border border-input bg-background font-bold text-base text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {isEn ? `Year ${y}` : `Năm ${y}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <DialogFooter className="flex flex-row justify-between sm:justify-between items-center gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleToday}
              className="border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-xl"
            >
              {t('calendar.today')}
            </Button>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                className="rounded-xl"
              >
                {isEn ? 'Cancel' : 'Hủy'}
              </Button>
              <Button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl px-5"
              >
                {isEn ? 'Go to' : 'Đi đến'}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
