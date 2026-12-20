import React from 'react'
import { ArrowsClockwise } from '@phosphor-icons/react'
import {
  getUvIndexInfo,
  VIETNAM_LOCATIONS,
  type DayWeatherData,
  type LocationInfo,
} from '../../../lib/weather/openMeteo'

interface WeatherCardProps {
  weather: DayWeatherData | null
  loading: boolean
  selectedLocation: LocationInfo
  locationName: string
  onSelectLocation: (loc: LocationInfo) => void
  onDetectGps: () => void
  onRefresh?: () => void
  className?: string
}

export const WeatherCard: React.FC<WeatherCardProps> = ({
  weather,
  loading,
  selectedLocation,
  locationName,
  onSelectLocation,
  onDetectGps,
  onRefresh,
  className = '',
}) => {
  const uvInfo =
    weather?.uvIndexMax !== undefined
      ? getUvIndexInfo(weather.uvIndexMax)
      : null

  return (
    <div
      className={`rounded-2xl border border-border/80 bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-cyan-500/10 p-4 relative overflow-hidden ${className}`}
    >
      {/* Header Toolbar: Single Line Label + Location Select + GPS + Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
          <span className="material-symbols-outlined text-[18px]">cloud</span>
          <span>THỜI TIẾT</span>
        </div>

        <div className="flex items-center gap-1.5">
          <select
            value={selectedLocation.name}
            onChange={(e) => {
              const loc = VIETNAM_LOCATIONS.find(
                (l) => l.name === e.target.value,
              )
              if (loc) onSelectLocation(loc)
            }}
            className="text-xs bg-background text-foreground font-semibold px-2 py-1 rounded-lg border border-border cursor-pointer focus:outline-none"
          >
            {VIETNAM_LOCATIONS.map((loc) => (
              <option key={loc.name} value={loc.name}>
                {loc.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onDetectGps}
            title="Định vị GPS tự động"
            className="p-1 rounded-lg bg-background hover:bg-muted text-foreground border border-border transition-colors flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[16px]">
              my_location
            </span>
          </button>

          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              title="Làm mới dữ liệu thời tiết"
              className="p-1 rounded-lg bg-background hover:bg-muted text-foreground border border-border transition-colors flex items-center justify-center disabled:opacity-50"
            >
              <ArrowsClockwise
                className={`h-4 w-4 ${loading ? 'animate-spin text-emerald-600' : ''}`}
                weight="bold"
              />
            </button>
          )}
        </div>
      </div>

      {/* Body Content */}
      {loading ? (
        <div className="py-8 flex flex-col items-center justify-center gap-2 text-muted-foreground">
          <ArrowsClockwise
            className="animate-spin text-[32px] text-emerald-600 h-8 w-8"
            weight="bold"
          />
          <span className="text-xs font-semibold">
            Đang cập nhật thời tiết...
          </span>
        </div>
      ) : weather?.outOfRangeMessage ? (
        <div className="py-6 px-3 text-center rounded-xl bg-background/50 border border-border/50 text-xs text-muted-foreground space-y-1">
          <span className="material-symbols-outlined text-[24px] text-amber-500 block mx-auto mb-1">
            info
          </span>
          <span className="font-semibold text-foreground block">
            {weather.outOfRangeMessage}
          </span>
          <span className="text-[11px] block">Khu vực: {locationName}</span>
        </div>
      ) : weather ? (
        <div className="space-y-4">
          {/* Weather Status & Temp */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span
                className={`material-symbols-outlined text-[48px] sm:text-[56px] ${weather.weatherInfo.colorClass}`}
              >
                {weather.weatherInfo.icon}
              </span>
              <div>
                <div className="text-base sm:text-lg font-extrabold text-foreground">
                  {weather.weatherInfo.label}
                </div>
                <div className="text-xs text-muted-foreground">
                  Khu vực:{' '}
                  <strong className="text-foreground">{locationName}</strong>
                </div>
              </div>
            </div>

            {/* Nhiệt độ HIỆN TẠI To Nổi Bật 32px - 36px */}
            <div className="text-right shrink-0">
              <div className="text-3xl sm:text-4xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight leading-none">
                {weather.currentTemp !== undefined
                  ? `${weather.currentTemp}°C`
                  : `${weather.tempMax}°C`}
              </div>
              <div className="text-xs font-extrabold text-muted-foreground mt-1">
                {weather.currentTemp !== undefined
                  ? `${weather.tempMin}° - ${weather.tempMax}°C`
                  : `Thấp nhất: ${weather.tempMin}°C`}
              </div>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-border/40 text-xs">
            {weather.currentHumidity !== undefined && (
              <div className="p-2 rounded-xl bg-background/60 dark:bg-card/60 border border-border/50">
                <span className="text-muted-foreground block text-[10px] font-semibold uppercase">
                  Độ ẩm
                </span>
                <span className="font-bold text-foreground text-sm">
                  {weather.currentHumidity}%
                </span>
              </div>
            )}

            {weather.apparentTempMax !== undefined && (
              <div className="p-2 rounded-xl bg-background/60 dark:bg-card/60 border border-border/50">
                <span className="text-muted-foreground block text-[10px] font-semibold uppercase">
                  Cảm nhận
                </span>
                <span className="font-bold text-foreground text-sm">
                  {weather.apparentTempMax}°C
                </span>
              </div>
            )}

            <div className="p-2 rounded-xl bg-background/60 dark:bg-card/60 border border-border/50">
              <span className="text-muted-foreground block text-[10px] font-semibold uppercase">
                Lượng mưa
              </span>
              <span className="font-bold text-foreground text-sm">
                {weather.precipitationSum} mm
              </span>
            </div>

            <div className="p-2 rounded-xl bg-background/60 dark:bg-card/60 border border-border/50">
              <span className="text-muted-foreground block text-[10px] font-semibold uppercase">
                Sức gió
              </span>
              <span className="font-bold text-foreground text-sm">
                {weather.windSpeedMax} km/h
              </span>
            </div>

            {weather.uvIndexMax !== undefined && uvInfo && (
              <div className="col-span-2 p-2 rounded-xl bg-background/60 dark:bg-card/60 border border-border/50 flex items-center justify-between">
                <span className="text-muted-foreground text-[10px] font-semibold uppercase">
                  Chỉ số UV
                </span>
                <span className={`font-bold text-xs ${uvInfo.colorClass}`}>
                  {weather.uvIndexMax} - {uvInfo.label}
                </span>
              </div>
            )}

            <div className="col-span-2 p-2 rounded-xl bg-background/60 dark:bg-card/60 border border-border/50 flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Nguồn mô hình:</span>
              <span className="font-semibold text-foreground">
                {weather.isHistorical
                  ? 'Dữ liệu quá khứ (Archive)'
                  : 'Dự báo (ECMWF/JMA)'}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-4 text-center text-xs text-muted-foreground">
          Không thể tải dữ liệu thời tiết cho ngày này.
        </div>
      )}
    </div>
  )
}
