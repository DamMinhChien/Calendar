import React, { useEffect, useMemo, useState } from 'react'
import { ArrowsClockwise, Crosshair } from '@phosphor-icons/react'
import { format } from 'date-fns'
import {
  ENGLISH_DAYS,
  getFullDateInfo,
  VIETNAMESE_DAYS,
} from '../../lib/lunarCalendar'
import { getUpcomingEvents } from '../../lib/events/resolver'
import {
  fetchWeatherForDate,
  getAutoUserLocation,
  VIETNAM_LOCATIONS,
  type DayWeatherData,
  type LocationInfo,
} from '../../lib/weather/openMeteo'
import { useTranslation } from '../../i18n/react'
import { WashiTape } from './shared/WashiTape'

interface DayDetailPanelProps {
  date: Date
  onSelectDate: (date: Date) => void
  onOpenDetail?: () => void
}

export const DayDetailPanel: React.FC<DayDetailPanelProps> = ({
  date,
  onSelectDate,
  onOpenDetail,
}) => {
  const { t, i18n } = useTranslation('common')
  const isEn = i18n.language === 'en'

  const info = getFullDateInfo(date)
  const eventName = info.holiday || info.lunarHoliday

  const [selectedLocation, setSelectedLocation] = useState<LocationInfo>(
    VIETNAM_LOCATIONS[0],
  )
  const [weather, setWeather] = useState<DayWeatherData | null>(null)
  const [loadingWeather, setLoadingWeather] = useState<boolean>(false)

  // 1. Khởi tạo vị trí tự động (GPS / Fallback Hà Nội)
  useEffect(() => {
    let isMounted = true
    getAutoUserLocation().then((loc) => {
      if (isMounted) {
        setSelectedLocation(loc)
      }
    })
    return () => {
      isMounted = false
    }
  }, [])

  // 2. Tải thời tiết cho ngày đang chọn (truyền isEn)
  useEffect(() => {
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
  }, [date, selectedLocation, isEn])

  const handleDetectGps = () => {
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
      },
      () => {
        setLoadingWeather(false)
      },
    )
  }

  const handleRefreshWeather = () => {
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

  // 3. Sắp tới (Sự kiện sắp diễn ra - Luôn tính từ HÔM NAY)
  const upcomingList = useMemo(() => {
    return getUpcomingEvents(new Date(), 60, 3)
  }, [])

  const dayOfWeekName = isEn
    ? ENGLISH_DAYS[info.dayOfWeek]
    : VIETNAMESE_DAYS[info.dayOfWeek]
  const formattedSolarDateText = isEn
    ? `${new Date(info.solarYear, info.solarMonth - 1).toLocaleString('en-US', { month: 'long' })}, ${info.solarYear}`
    : format(date, 'dd/MM/yyyy')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Khối Lịch Ngày Chi Tiết Dạng Tờ Lịch Xé (Tear-off Daily Pad với Băng Dính Mờ Washi Tape) */}
      <div className="vn-hero">
        <WashiTape
          text={isEn ? 'Daily Pad' : 'Lịch xé tay'}
          className="-mt-6 mx-auto w-32"
        />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 16,
          }}
        >
          <div>
            <div
              style={{ fontSize: 13, color: 'var(--darksub)', fontWeight: 500 }}
            >
              {dayOfWeekName}
            </div>
            <div className="vn-big">{info.solarDay}</div>
            <div
              style={{
                fontSize: 14,
                marginTop: 6,
                color: 'var(--darksub)',
                fontWeight: 500,
              }}
            >
              {formattedSolarDateText}
            </div>
          </div>

          <div
            style={{
              textAlign: 'right',
              borderLeft: '1px solid var(--darkline)',
              paddingLeft: 18,
            }}
          >
            <div
              style={{
                fontSize: 11.5,
                color: 'var(--darksub)',
                letterSpacing: '.08em',
                textTransform: 'uppercase',
                fontWeight: 600,
              }}
            >
              {t('calendar.lunar')}
            </div>
            <div className="vn-lbig">{info.lunarDay}</div>
            <div
              style={{
                fontSize: 14,
                marginTop: 6,
                color: 'var(--darksub)',
                fontWeight: 500,
              }}
            >
              {isEn ? `Month ${info.lunarMonth}` : `Tháng ${info.lunarMonth}`}
              {info.isLeap ? (isEn ? ' (Leap)' : ' nhuận') : ''} ·{' '}
              {info.yearCanChi}
            </div>
          </div>
        </div>

        {/* Dòng Tag Can Chi gọn nhẹ kèm Icon Họa tiết sự kiện */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            paddingTop: 10,
            borderTop: '1px solid var(--darkline)',
            fontSize: 13.5,
            lineHeight: 1.4,
          }}
        >
          <div style={{ fontWeight: 600 }}>
            {info.dayCanChi} · {info.monthCanChi}
          </div>
          {eventName && (
            <div
              style={{
                color: 'var(--darkred)',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              {info.primaryEvent?.icon && (
                <span className="text-base">{info.primaryEvent.icon}</span>
              )}
              <span>{eventName}</span>
            </div>
          )}
        </div>

        {/* Khối Thời Tiết Open-Meteo Tích Hợp Trực Tiếp */}
        <div
          style={{
            paddingTop: 10,
            borderTop: '1px solid var(--darkline)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 600,
                color: 'var(--darksub)',
                textTransform: 'uppercase',
                letterSpacing: '.05em',
              }}
            >
              {t('calendar.weather')}
            </span>
            <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
              <select
                value={selectedLocation.name}
                onChange={(e) => {
                  const loc = VIETNAM_LOCATIONS.find(
                    (l) => l.name === e.target.value,
                  )
                  if (loc) {
                    setSelectedLocation(loc)
                  }
                }}
                style={{
                  fontSize: 11,
                  background: 'var(--surface)',
                  color: 'var(--ink)',
                  border: '1px solid var(--btn)',
                  borderRadius: 6,
                  padding: '2px 4px',
                  cursor: 'pointer',
                }}
              >
                {VIETNAM_LOCATIONS.map((loc) => (
                  <option key={loc.name} value={loc.name}>
                    {loc.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleDetectGps}
                title={isEn ? 'Auto GPS Location' : 'Định vị GPS tự động'}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--btn)',
                  borderRadius: 6,
                  padding: '2px 6px',
                  fontSize: 11,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Crosshair size={14} weight="bold" />
              </button>
              <button
                type="button"
                onClick={handleRefreshWeather}
                disabled={loadingWeather}
                title={isEn ? 'Refresh Weather' : 'Làm mới thời tiết'}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--btn)',
                  borderRadius: 6,
                  padding: '2px 6px',
                  fontSize: 11,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: loadingWeather ? 0.6 : 1,
                }}
              >
                <ArrowsClockwise
                  size={14}
                  weight="bold"
                  className={loadingWeather ? 'animate-spin' : ''}
                />
              </button>
            </div>
          </div>

          {loadingWeather ? (
            <div
              style={{
                fontSize: 11.5,
                color: 'var(--darksub)',
                textAlign: 'center',
                padding: '4px 0',
              }}
            >
              {t('calendar.weatherLoading')}
            </div>
          ) : weather?.outOfRangeMessage ? (
            <div
              style={{
                fontSize: 11,
                color: 'var(--darksub)',
                textAlign: 'center',
                padding: '2px 0',
                lineHeight: 1.3,
              }}
            >
              {weather.outOfRangeMessage}
            </div>
          ) : weather ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    className={`material-symbols-outlined ${weather.weatherInfo.colorClass}`}
                    style={{ fontSize: 32 }}
                  >
                    {weather.weatherInfo.icon}
                  </span>
                  <div>
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: 'var(--darkfg)',
                        display: 'block',
                      }}
                    >
                      {weather.weatherInfo.label}
                    </span>
                  </div>
                </div>

                {/* Nhiệt độ HIỆN TẠI to nổi bật 28px */}
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div
                    style={{
                      fontSize: 28,
                      fontWeight: 800,
                      color: 'var(--darkred)',
                      lineHeight: 1,
                      letterSpacing: '-0.02em',
                    }}
                  >
                    {weather.currentTemp !== undefined
                      ? `${weather.currentTemp}°C`
                      : `${weather.tempMax}°C`}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: 'var(--darksub)',
                      marginTop: 2,
                    }}
                  >
                    {weather.currentTemp !== undefined
                      ? `${weather.tempMin}° - ${weather.tempMax}°C`
                      : `Thấp nhất ${weather.tempMin}°C`}
                  </div>
                </div>
              </div>

              {/* Thông số phụ: Độ ẩm, lượng mưa, sức gió, UV */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '6px 12px',
                  fontSize: 11,
                  color: 'var(--darksub)',
                  paddingTop: 4,
                }}
              >
                {weather.currentHumidity !== undefined && (
                  <span>💧 {weather.currentHumidity}% độ ẩm</span>
                )}
                <span>🌧️ {weather.precipitationSum} mm</span>
                <span>💨 {weather.windSpeedMax} km/h</span>
                {weather.apparentTempMax !== undefined && (
                  <span>🌡️ {weather.apparentTempMax}°C</span>
                )}
                {weather.uvIndexMax !== undefined && (
                  <span>☀️ UV {weather.uvIndexMax}</span>
                )}
              </div>
            </div>
          ) : (
            <div
              style={{
                fontSize: 11.5,
                color: 'var(--darksub)',
                textAlign: 'center',
              }}
            >
              {t('calendar.weatherNoData')}
            </div>
          )}
        </div>

        {onOpenDetail && (
          <button type="button" onClick={onOpenDetail} className="vn-cta-btn">
            {t('calendar.dayDetails')}
          </button>
        )}
      </div>

      {/* Khối Sự Kiện Sắp Tới */}
      <section className="vn-card" style={{ padding: 14 }}>
        <h2 className="vn-h2" style={{ fontSize: 16, marginBottom: 6 }}>
          {t('calendar.upcoming')}
        </h2>

        {upcomingList.length === 0 && (
          <p style={{ fontSize: 12, color: 'var(--muted)' }}>
            {isEn ? 'No upcoming events.' : 'Chưa có sự kiện nào sắp tới.'}
          </p>
        )}

        {upcomingList.map((u) => (
          <button
            type="button"
            key={`${u.id}_${u.dateFormatted}`}
            className="vn-up"
            onClick={() => onSelectDate(u.date)}
            title={
              isEn
                ? `Click to jump to ${u.dateFormatted}`
                : `Bấm để chuyển tới ngày ${u.dateFormatted}`
            }
          >
            <span
              className="vn-serif"
              style={{
                width: 38,
                textAlign: 'center',
                fontSize: 21,
                fontWeight: 600,
                color: u.isOffDay ? 'var(--red)' : 'var(--ink)',
                lineHeight: 1,
              }}
            >
              {u.date.getDate()}
              <span
                style={{
                  display: 'block',
                  fontFamily: "'Be Vietnam Pro',sans-serif",
                  fontSize: 9.5,
                  color: 'var(--muted)',
                  fontWeight: 500,
                  marginTop: 1,
                }}
              >
                {isEn
                  ? new Date(u.date).toLocaleString('en-US', { month: 'short' })
                  : `Th${u.date.getMonth() + 1}`}
              </span>
            </span>
            <span
              style={{
                flex: 1,
                fontSize: 13,
                fontWeight: 500,
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              {u.icon && <span className="text-sm">{u.icon}</span>}
              <span>{u.shortName || u.name}</span>
            </span>
            <span
              style={{
                fontSize: 11,
                color: u.daysUntil === 0 ? 'var(--red)' : 'var(--muted)',
                fontWeight: u.daysUntil === 0 ? 600 : 500,
                whiteSpace: 'nowrap',
                background:
                  u.daysUntil === 0 ? 'var(--redtint)' : 'var(--chip)',
                padding: '2px 6px',
                borderRadius: 6,
              }}
            >
              {u.daysUntil === 0
                ? t('calendar.daysCountToday')
                : t('calendar.daysCount', { count: u.daysUntil })}
            </span>
          </button>
        ))}
      </section>
    </div>
  )
}
