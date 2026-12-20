import React, { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog'
import { getFullDateInfo, VIETNAMESE_DAYS } from '../../lib/lunarCalendar'
import {
  fetchWeatherForDate,
  getAutoUserLocation,
  VIETNAM_LOCATIONS,
  type DayWeatherData,
  type LocationInfo,
} from '../../lib/weather/openMeteo'
import { useTranslation } from '../../i18n/react'
import { EventBadge } from './shared/EventBadge'
import { WeatherCard } from './shared/WeatherCard'
import { GoogleWeatherWidget } from './shared/GoogleWeatherWidget'

interface DateWeatherDetailModalProps {
  date: Date | null
  isOpen: boolean
  onClose: () => void
}

export const DateWeatherDetailModal: React.FC<DateWeatherDetailModalProps> = ({
  date,
  isOpen,
  onClose,
}) => {
  const { i18n } = useTranslation('common')
  const isEn = i18n.language === 'en'

  const [selectedLocation, setSelectedLocation] = useState<LocationInfo>(
    VIETNAM_LOCATIONS[0],
  )
  const [weather, setWeather] = useState<DayWeatherData | null>(null)
  const [loadingWeather, setLoadingWeather] = useState<boolean>(false)
  const [locationName, setLocationName] = useState<string>(
    VIETNAM_LOCATIONS[0].name,
  )

  const info = date ? getFullDateInfo(date) : null

  // 1. Tự động xác định vị trí người dùng (GPS) hoặc fallback Hà Nội khi mở modal lần đầu
  useEffect(() => {
    if (!isOpen) return

    let isMounted = true
    getAutoUserLocation().then((loc) => {
      if (isMounted) {
        setSelectedLocation(loc)
        setLocationName(loc.name)
      }
    })

    return () => {
      isMounted = false
    }
  }, [isOpen])

  // 2. Tải thời tiết cho ngày và tọa độ đang chọn
  useEffect(() => {
    if (!date || !isOpen) return

    let isMounted = true
    setLoadingWeather(true)

    fetchWeatherForDate(selectedLocation.lat, selectedLocation.lon, date, isEn)
      .then((data) => {
        if (isMounted) {
          setWeather(data)
          setLoadingWeather(false)
        }
      })
      .catch(() => {
        if (isMounted) {
          setWeather(null)
          setLoadingWeather(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [date, selectedLocation, isOpen, isEn])

  // Định vị lại vị trí hiện tại người dùng qua nút GPS thủ công
  const handleDetectLocation = () => {
    if (!navigator.geolocation) return

    setLoadingWeather(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const userLoc: LocationInfo = {
          name: isEn ? 'GPS Location' : 'Vị trí GPS',
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        }
        setSelectedLocation(userLoc)
        setLocationName(userLoc.name)
        try {
          sessionStorage.setItem(
            'user_weather_location',
            JSON.stringify(userLoc),
          )
        } catch (e) {}
      },
      () => {
        setLoadingWeather(false)
      },
    )
  }

  const handleRefreshWeather = () => {
    if (!date) return
    setLoadingWeather(true)
    fetchWeatherForDate(
      selectedLocation.lat,
      selectedLocation.lon,
      date,
      isEn,
      true,
    )
      .then((data) => {
        setWeather(data)
        setLoadingWeather(false)
      })
      .catch(() => {
        setWeather(null)
        setLoadingWeather(false)
      })
  }

  if (!date || !info) return null

  const dayOfWeekName = VIETNAMESE_DAYS[info.dayOfWeek]
  const events = info.allEvents || []

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl p-5 sm:p-7 border border-border/80 shadow-2xl bg-card text-card-foreground">
        <DialogHeader className="space-y-1.5 text-left border-b border-border/50 pb-4">
          <div className="flex items-center gap-2">
            <span className="bg-[#1f7a4d]/10 text-[#1f7a4d] dark:text-[#8fd5ac] border border-[#1f7a4d]/20 text-xs px-3 py-0.5 rounded-full font-semibold">
              {dayOfWeekName}
            </span>
            {info.isOffDay && (
              <span className="bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-xs px-3 py-0.5 rounded-full font-semibold">
                Nghỉ làm
              </span>
            )}
          </div>

          {/* Tiêu đề Ngày Dương Lịch dùng Font Lora Serif đồng bộ với màn hình chính */}
          <DialogTitle className="vn-serif text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            {isEn
              ? `Date ${info.solarDay}/${info.solarMonth}/${info.solarYear}`
              : `Ngày ${format(date, 'dd/MM/yyyy')}`}
          </DialogTitle>

          <p className="text-sm font-semibold text-[#1f7a4d] dark:text-[#8fd5ac]">
            Âm lịch: Ngày {info.lunarDay}/{info.lunarMonth}{' '}
            {info.isLeap ? '(Nhuận)' : ''} • Năm {info.yearCanChi} (
            {info.dayCanChi})
          </p>
        </DialogHeader>

        <div className="space-y-6 pt-3">
          {/* Weather Widget Component */}
          <WeatherCard
            weather={weather}
            loading={loadingWeather}
            selectedLocation={selectedLocation}
            locationName={locationName}
            onSelectLocation={(loc) => {
              setSelectedLocation(loc)
              setLocationName(loc.name)
            }}
            onDetectGps={handleDetectLocation}
            onRefresh={handleRefreshWeather}
          />

          {/* Biểu đồ Đường 24 Giờ & Dự báo 7 Ngày Kiểu Google Weather */}
          {weather && (
            <GoogleWeatherWidget
              hourlyForecast={weather.hourlyForecast}
              dailyForecast={weather.dailyForecast}
              isEn={isEn}
            />
          )}

          {/* Sự kiện & Ngày kỷ niệm */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-rose-500">
                stars
              </span>
              Sự kiện & Ngày kỷ niệm ({events.length})
            </h4>

            {events.length > 0 ? (
              <div className="space-y-2.5">
                {events.map((ev) => (
                  <div
                    key={ev.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      ev.isOffDay
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-900 dark:text-rose-100'
                        : 'bg-muted/30 border-border/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm sm:text-base text-foreground flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[18px] text-amber-500">
                          {ev.isOffDay ? 'verified' : 'star'}
                        </span>
                        {ev.name}
                      </span>
                      <EventBadge event={ev} size="sm" />
                    </div>

                    {ev.description && (
                      <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                        {ev.description}
                      </p>
                    )}

                    <div className="mt-2 text-[11px] font-semibold text-[#1f7a4d] dark:text-[#8fd5ac]">
                      {ev.displayDateText}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 text-xs font-medium text-muted-foreground text-center">
                Không có sự kiện đặc biệt trong ngày này.
              </div>
            )}
          </div>

          {/* Thống kê ngày trong năm */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-border/50 text-xs">
            <div className="p-3 rounded-2xl bg-muted/40 border border-border/40">
              <span className="text-muted-foreground block text-[10px] font-semibold uppercase tracking-wider">
                Thứ tự trong năm
              </span>
              <span className="font-bold text-foreground text-sm tabular-nums">
                Ngày {info.dayOfYear} / {info.totalDaysInYear}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-muted/40 border border-border/40">
              <span className="text-muted-foreground block text-[10px] font-semibold uppercase tracking-wider">
                Số ngày còn lại
              </span>
              <span className="font-bold text-foreground text-sm tabular-nums">
                Còn {info.daysRemaining} ngày
              </span>
            </div>

            <div className="col-span-2 sm:col-span-1 p-3 rounded-2xl bg-muted/40 border border-border/40">
              <span className="text-muted-foreground block text-[10px] font-semibold uppercase tracking-wider">
                Tuần trong năm
              </span>
              <span className="font-bold text-foreground text-sm tabular-nums">
                Tuần thứ {info.weekOfYear}
              </span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
