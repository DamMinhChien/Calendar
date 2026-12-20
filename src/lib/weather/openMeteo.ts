import ky from 'ky'
import {
  format,
  addDays,
  startOfDay,
  isBefore,
  isAfter,
  getDay,
} from 'date-fns'
import { toast } from 'sonner'

export interface LocationInfo {
  name: string
  lat: number
  lon: number
}

export const VIETNAM_LOCATIONS: LocationInfo[] = [
  { name: 'Hà Nội', lat: 21.0285, lon: 105.8542 },
  { name: 'TP. Hồ Chí Minh', lat: 10.8231, lon: 106.6297 },
  { name: 'Đà Nẵng', lat: 16.0544, lon: 108.2022 },
  { name: 'Hải Phòng', lat: 20.8449, lon: 106.6881 },
  { name: 'Cần Thơ', lat: 10.0452, lon: 105.7469 },
  { name: 'Huế', lat: 16.4637, lon: 107.5909 },
  { name: 'Nha Trang', lat: 12.2388, lon: 109.1967 },
  { name: 'Đà Lạt', lat: 11.9404, lon: 108.4583 },
  { name: 'Quy Nhơn', lat: 13.782, lon: 109.2194 },
  { name: 'Vũng Tàu', lat: 10.346, lon: 107.0843 },
]

export interface WmoWeatherCode {
  code: number
  label: string
  labelEn: string
  icon: string
  colorClass: string
}

export const WMO_WEATHER_CODES: Record<number, WmoWeatherCode> = {
  0: {
    code: 0,
    label: 'Trời quang đẵng, nắng',
    labelEn: 'Clear & Sunny',
    icon: 'wb_sunny',
    colorClass: 'text-amber-500',
  },
  1: {
    code: 1,
    label: 'Ít mây, nắng nhẹ',
    labelEn: 'Mainly Clear',
    icon: 'wb_twilight',
    colorClass: 'text-amber-400',
  },
  2: {
    code: 2,
    label: 'Mây rải rác',
    labelEn: 'Partly Cloudy',
    icon: 'partly_cloudy_day',
    colorClass: 'text-sky-400',
  },
  3: {
    code: 3,
    label: 'Nhiều mây, âm u',
    labelEn: 'Overcast',
    icon: 'cloud',
    colorClass: 'text-slate-400',
  },
  45: {
    code: 45,
    label: 'Có sương mù',
    labelEn: 'Foggy',
    icon: 'foggy',
    colorClass: 'text-slate-400',
  },
  48: {
    code: 48,
    label: 'Sương mù giá lạnh',
    labelEn: 'Freezing Fog',
    icon: 'foggy',
    colorClass: 'text-slate-400',
  },
  51: {
    code: 51,
    label: 'Mưa phun nhẹ',
    labelEn: 'Light Drizzle',
    icon: 'rainy',
    colorClass: 'text-sky-500',
  },
  53: {
    code: 53,
    label: 'Mưa phun vừa',
    labelEn: 'Moderate Drizzle',
    icon: 'rainy',
    colorClass: 'text-sky-500',
  },
  55: {
    code: 55,
    label: 'Mưa phun nặng hạt',
    labelEn: 'Heavy Drizzle',
    icon: 'rainy',
    colorClass: 'text-blue-600',
  },
  56: {
    code: 56,
    label: 'Mưa phun băng nhẹ',
    labelEn: 'Freezing Drizzle',
    icon: 'ac_unit',
    colorClass: 'text-cyan-400',
  },
  57: {
    code: 57,
    label: 'Mưa phun băng nặng',
    labelEn: 'Heavy Freezing Drizzle',
    icon: 'ac_unit',
    colorClass: 'text-cyan-500',
  },
  61: {
    code: 61,
    label: 'Mưa nhỏ rải rác',
    labelEn: 'Slight Rain',
    icon: 'water_drop',
    colorClass: 'text-sky-500',
  },
  63: {
    code: 63,
    label: 'Mưa vừa',
    labelEn: 'Moderate Rain',
    icon: 'rainy',
    colorClass: 'text-blue-500',
  },
  65: {
    code: 65,
    label: 'Mưa to nặng hạt',
    labelEn: 'Heavy Rain',
    icon: 'rainy',
    colorClass: 'text-blue-700',
  },
  66: {
    code: 66,
    label: 'Mưa băng nhẹ',
    labelEn: 'Freezing Rain',
    icon: 'ac_unit',
    colorClass: 'text-cyan-500',
  },
  67: {
    code: 67,
    label: 'Mưa băng nặng',
    labelEn: 'Heavy Freezing Rain',
    icon: 'ac_unit',
    colorClass: 'text-cyan-600',
  },
  71: {
    code: 71,
    label: 'Tuyết rơi nhẹ',
    labelEn: 'Slight Snow',
    icon: 'ac_unit',
    colorClass: 'text-indigo-300',
  },
  73: {
    code: 73,
    label: 'Tuyết rơi vừa',
    labelEn: 'Moderate Snow',
    icon: 'ac_unit',
    colorClass: 'text-indigo-400',
  },
  75: {
    code: 75,
    label: 'Tuyết rơi nhiều',
    labelEn: 'Heavy Snow',
    icon: 'ac_unit',
    colorClass: 'text-indigo-500',
  },
  77: {
    code: 77,
    label: 'Hạt tuyết',
    labelEn: 'Snow Grains',
    icon: 'ac_unit',
    colorClass: 'text-indigo-300',
  },
  80: {
    code: 80,
    label: 'Mưa rào nhẹ',
    labelEn: 'Slight Rain Showers',
    icon: 'rainy',
    colorClass: 'text-sky-500',
  },
  81: {
    code: 81,
    label: 'Mưa rào vừa',
    labelEn: 'Moderate Rain Showers',
    icon: 'rainy',
    colorClass: 'text-blue-600',
  },
  82: {
    code: 82,
    label: 'Mưa rào rất to',
    labelEn: 'Heavy Rain Showers',
    icon: 'thunderstorm',
    colorClass: 'text-indigo-600',
  },
  85: {
    code: 85,
    label: 'Mưa rào tuyết nhẹ',
    labelEn: 'Slight Snow Showers',
    icon: 'ac_unit',
    colorClass: 'text-indigo-400',
  },
  86: {
    code: 86,
    label: 'Mưa rào tuyết nặng',
    labelEn: 'Heavy Snow Showers',
    icon: 'ac_unit',
    colorClass: 'text-indigo-600',
  },
  95: {
    code: 95,
    label: 'Có dông bão',
    labelEn: 'Thunderstorm',
    icon: 'thunderstorm',
    colorClass: 'text-purple-600',
  },
  96: {
    code: 96,
    label: 'Dông bão có mưa đá nhẹ',
    labelEn: 'Thunderstorm with Hail',
    icon: 'thunderstorm',
    colorClass: 'text-purple-700',
  },
  99: {
    code: 99,
    label: 'Dông bão có mưa đá nặng',
    labelEn: 'Heavy Thunderstorm with Hail',
    icon: 'thunderstorm',
    colorClass: 'text-purple-800',
  },
}

export interface WmoOverlayConfig {
  code: number
  mode:
    | 'sunny'
    | 'cloudy'
    | 'fog'
    | 'drizzle'
    | 'rain'
    | 'thunderstorm'
    | 'snow'
  particleCount: number
  speedMultiplier: number
  dropLength?: number
  hasHail?: boolean // Mưa đá (Mã 96, 99)
  hailSize?: number
  isFreezing?: boolean // Đóng băng (Mã 48, 56, 57, 66, 67)
  description: string
}

/** Ánh xạ 100% ĐẦY ĐỦ, CHI TIẾT VÀ RIÊNG BIỆT cho tất cả 28 Mã WMO Weather Code */
export const WMO_CODE_OVERLAY_MAP: Record<number, WmoOverlayConfig> = {
  0: {
    code: 0,
    mode: 'sunny',
    particleCount: 55,
    speedMultiplier: 1.1,
    description: 'Trời quang đẵng, nắng gắt',
  },
  1: {
    code: 1,
    mode: 'sunny',
    particleCount: 40,
    speedMultiplier: 0.8,
    description: 'Ít mây, nắng nhẹ',
  },
  2: {
    code: 2,
    mode: 'cloudy',
    particleCount: 25,
    speedMultiplier: 0.7,
    description: 'Mây rải rác',
  },
  3: {
    code: 3,
    mode: 'cloudy',
    particleCount: 45,
    speedMultiplier: 0.85,
    description: 'Nhiều mây, âm u',
  },
  45: {
    code: 45,
    mode: 'fog',
    particleCount: 35,
    speedMultiplier: 0.4,
    description: 'Có sương mù tĩnh',
  },
  48: {
    code: 48,
    mode: 'fog',
    particleCount: 60,
    speedMultiplier: 0.5,
    isFreezing: true,
    description: 'Sương mù giá lạnh đóng băng',
  },
  51: {
    code: 51,
    mode: 'drizzle',
    particleCount: 45,
    speedMultiplier: 0.5,
    dropLength: 4,
    description: 'Mưa phun nhẹ',
  },
  53: {
    code: 53,
    mode: 'drizzle',
    particleCount: 65,
    speedMultiplier: 0.7,
    dropLength: 6,
    description: 'Mưa phun vừa',
  },
  55: {
    code: 55,
    mode: 'drizzle',
    particleCount: 85,
    speedMultiplier: 0.9,
    dropLength: 8,
    description: 'Mưa phun nặng hạt',
  },
  56: {
    code: 56,
    mode: 'drizzle',
    particleCount: 60,
    speedMultiplier: 0.6,
    dropLength: 5,
    isFreezing: true,
    description: 'Mưa phun băng nhẹ',
  },
  57: {
    code: 57,
    mode: 'drizzle',
    particleCount: 80,
    speedMultiplier: 0.8,
    dropLength: 7,
    isFreezing: true,
    description: 'Mưa phun băng nặng',
  },
  61: {
    code: 61,
    mode: 'rain',
    particleCount: 70,
    speedMultiplier: 1.0,
    dropLength: 12,
    description: 'Mưa nhỏ rải rác',
  },
  63: {
    code: 63,
    mode: 'rain',
    particleCount: 100,
    speedMultiplier: 1.3,
    dropLength: 17,
    description: 'Mưa vừa',
  },
  65: {
    code: 65,
    mode: 'rain',
    particleCount: 145,
    speedMultiplier: 1.7,
    dropLength: 23,
    description: 'Mưa to nặng hạt xối xả',
  },
  66: {
    code: 66,
    mode: 'rain',
    particleCount: 80,
    speedMultiplier: 1.1,
    dropLength: 14,
    isFreezing: true,
    description: 'Mưa băng nhẹ',
  },
  67: {
    code: 67,
    mode: 'rain',
    particleCount: 120,
    speedMultiplier: 1.5,
    dropLength: 21,
    isFreezing: true,
    description: 'Mưa băng nặng',
  },
  71: {
    code: 71,
    mode: 'snow',
    particleCount: 45,
    speedMultiplier: 0.6,
    description: 'Tuyết rơi nhẹ lất phất',
  },
  73: {
    code: 73,
    mode: 'snow',
    particleCount: 75,
    speedMultiplier: 0.9,
    description: 'Tuyết rơi vừa',
  },
  75: {
    code: 75,
    mode: 'snow',
    particleCount: 125,
    speedMultiplier: 1.3,
    description: 'Tuyết rơi nhiều bão tuyết',
  },
  77: {
    code: 77,
    mode: 'snow',
    particleCount: 60,
    speedMultiplier: 1.6,
    description: 'Hạt tuyết cứng',
  },
  80: {
    code: 80,
    mode: 'rain',
    particleCount: 75,
    speedMultiplier: 1.1,
    dropLength: 13,
    description: 'Mưa rào nhẹ',
  },
  81: {
    code: 81,
    mode: 'rain',
    particleCount: 110,
    speedMultiplier: 1.4,
    dropLength: 18,
    description: 'Mưa rào vừa',
  },
  82: {
    code: 82,
    mode: 'rain',
    particleCount: 160,
    speedMultiplier: 1.8,
    dropLength: 26,
    description: 'Mưa rào rất to dữ dội',
  },
  85: {
    code: 85,
    mode: 'snow',
    particleCount: 70,
    speedMultiplier: 0.8,
    description: 'Mưa rào tuyết nhẹ',
  },
  86: {
    code: 86,
    mode: 'snow',
    particleCount: 110,
    speedMultiplier: 1.2,
    description: 'Mưa rào tuyết nặng',
  },
  95: {
    code: 95,
    mode: 'thunderstorm',
    particleCount: 130,
    speedMultiplier: 1.6,
    dropLength: 22,
    description: 'Có dông bão sấm chớp',
  },
  96: {
    code: 96,
    mode: 'thunderstorm',
    particleCount: 145,
    speedMultiplier: 1.8,
    dropLength: 24,
    hasHail: true,
    hailSize: 3.5,
    description: 'Dông bão có mưa đá nhẹ',
  },
  99: {
    code: 99,
    mode: 'thunderstorm',
    particleCount: 175,
    speedMultiplier: 2.1,
    dropLength: 28,
    hasHail: true,
    hailSize: 5.5,
    description: 'Dông bão có mưa đá nặng tàn phá',
  },
}

export function getWeatherCodeInfo(
  code: number,
  isEn: boolean = false,
): WmoWeatherCode {
  const item = WMO_WEATHER_CODES[code]
  if (item) {
    return {
      ...item,
      label: isEn ? item.labelEn : item.label,
    }
  }
  return {
    code,
    label: isEn ? 'Unknown Weather' : 'Thời tiết không xác định',
    labelEn: 'Unknown Weather',
    icon: 'device_thermostat',
    colorClass: 'text-slate-500',
  }
}

export function getUvIndexInfo(
  uv: number,
  isEn: boolean = false,
): { label: string; colorClass: string } {
  if (uv <= 2)
    return {
      label: isEn ? 'Low (Safe)' : 'Thấp (An toàn)',
      colorClass: 'text-emerald-600 dark:text-emerald-400',
    }
  if (uv <= 5)
    return {
      label: isEn ? 'Moderate' : 'Trung bình (Che chắn nhẹ)',
      colorClass: 'text-amber-500',
    }
  if (uv <= 7)
    return {
      label: isEn ? 'High' : 'Cao (Cần bôi chống nắng)',
      colorClass: 'text-orange-500',
    }
  if (uv <= 10)
    return {
      label: isEn ? 'Very High' : 'Rất cao (Tránh ra ngoài trưa)',
      colorClass: 'text-rose-600 font-bold',
    }
  return {
    label: isEn ? 'Extreme' : 'Nguy hại (Rất nguy hiểm)',
    colorClass: 'text-purple-600 font-bold',
  }
}

/** Tìm thành phố gần nhất với tọa độ GPS */
export function findClosestCity(lat: number, lon: number): LocationInfo {
  let minDistance = Infinity
  let closest = VIETNAM_LOCATIONS[0]

  for (const loc of VIETNAM_LOCATIONS) {
    const dist = Math.hypot(loc.lat - lat, loc.lon - lon)
    if (dist < minDistance) {
      minDistance = dist
      closest = loc
    }
  }

  if (minDistance < 0.5) {
    return { name: closest.name, lat, lon }
  }
  return { name: 'Vị trí GPS', lat, lon }
}

/** Tự động phát hiện vị trí hiện tại của user via GPS, tự động fall back về Hà Nội nếu không có quyền */
export async function getAutoUserLocation(): Promise<LocationInfo> {
  const defaultLocation = VIETNAM_LOCATIONS[0] // Hà Nội fallback

  if (typeof window === 'undefined') return defaultLocation

  try {
    const saved = sessionStorage.getItem('user_weather_location')
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (e) {
    // Ignore storage errors
  }

  if (navigator.geolocation) {
    return new Promise<LocationInfo>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude
          const lon = pos.coords.longitude
          const loc = findClosestCity(lat, lon)
          try {
            sessionStorage.setItem('user_weather_location', JSON.stringify(loc))
          } catch (e) {}
          resolve(loc)
        },
        () => {
          resolve(defaultLocation)
        },
        { timeout: 5000, enableHighAccuracy: false },
      )
    })
  }

  return defaultLocation
}

/** Tìm kiếm địa điểm bất kỳ toàn cầu qua Open-Meteo Geocoding API sử dụng thư viện ky */
export async function searchOpenMeteoLocations(
  query: string,
): Promise<LocationInfo[]> {
  if (!query || query.trim().length < 2) return []
  try {
    const data = await ky
      .get('https://geocoding-api.open-meteo.com/v1/search', {
        searchParams: {
          name: query.trim(),
          count: 6,
          language: 'vi',
          format: 'json',
        },
      })
      .json<{ results?: any[] }>()

    if (!data.results) return []
    return data.results.map((r: any) => ({
      name: `${r.name}${r.admin1 ? `, ${r.admin1}` : ''}${r.country ? ` (${r.country})` : ''}`,
      lat: r.latitude,
      lon: r.longitude,
    }))
  } catch (e: any) {
    if (
      typeof window !== 'undefined' &&
      (!navigator.onLine || e?.name === 'HTTPError')
    ) {
      toast.error('Lỗi kết nối mạng khi tìm kiếm địa điểm')
    }
    return []
  }
}

export interface HourlyWeatherData {
  timeFormatted: string // "20:00"
  temp: number
  precipitation: number
  windSpeed: number
  weatherCode: number
}

export interface DailyForecastData {
  date: string // YYYY-MM-DD
  dayName: string // "CN", "Thứ 2", ...
  weatherCode: number
  weatherInfo: WmoWeatherCode
  tempMax: number
  tempMin: number
}

export interface DayWeatherData {
  date: string // YYYY-MM-DD
  weatherCode: number
  weatherInfo: WmoWeatherCode
  tempMax: number
  tempMin: number
  currentTemp?: number // Nhiệt độ thực tế theo giờ hiện tại
  currentHumidity?: number // Độ ẩm % hiện tại
  apparentTempMax?: number
  apparentTempMin?: number
  precipitationSum: number
  precipitationProbabilityMax?: number
  windSpeedMax: number
  windDirectionDominant?: number
  uvIndexMax?: number
  isHistorical: boolean
  outOfRangeMessage?: string
  hourlyForecast?: HourlyWeatherData[] // Dự báo 24 giờ tới (Biểu đồ đường nhiệt độ)
  dailyForecast?: DailyForecastData[] // Dự báo 7 ngày tiếp theo
}

// Memory cache to prevent redundant API fetches
const weatherCache = new Map<string, DayWeatherData>()

function formatDateToIso(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

const ENGLISH_DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** Tải dữ liệu thời tiết từ Open-Meteo sử dụng ky HTTP client & date-fns */
export async function fetchWeatherForDate(
  lat: number,
  lon: number,
  date: Date,
  isEn: boolean = false,
  bypassCache: boolean = false,
): Promise<DayWeatherData | null> {
  const dateStr = formatDateToIso(date)
  const cacheKey = `${lat.toFixed(2)}_${lon.toFixed(2)}_${dateStr}_${isEn ? 'en' : 'vi'}`

  if (!bypassCache && weatherCache.has(cacheKey)) {
    return weatherCache.get(cacheKey)!
  }

  const today = startOfDay(new Date())
  const targetDate = startOfDay(date)
  const maxForecastDate = addDays(today, 16)
  const minHistoricalDate = new Date(1940, 0, 1)

  if (isAfter(targetDate, maxForecastDate)) {
    return {
      date: dateStr,
      weatherCode: 0,
      weatherInfo: getWeatherCodeInfo(0, isEn),
      tempMax: 0,
      tempMin: 0,
      precipitationSum: 0,
      windSpeedMax: 0,
      isHistorical: false,
      outOfRangeMessage: isEn
        ? 'No weather forecast data for this date (Forecast available for 16 days ahead)'
        : 'Chưa có dữ liệu dự báo thời tiết cho ngày này (Open-Meteo mở dự báo cho 16 ngày tới)',
    }
  }

  if (isBefore(targetDate, minHistoricalDate)) {
    return {
      date: dateStr,
      weatherCode: 0,
      weatherInfo: getWeatherCodeInfo(0, isEn),
      tempMax: 0,
      tempMin: 0,
      precipitationSum: 0,
      windSpeedMax: 0,
      isHistorical: true,
      outOfRangeMessage: isEn
        ? 'No historical weather data prior to 1940'
        : 'Không có dữ liệu thời tiết trước năm 1940',
    }
  }

  const isHistorical = isBefore(targetDate, today)

  try {
    let data: any

    if (isHistorical) {
      data = await ky
        .get('https://archive-api.open-meteo.com/v1/archive', {
          searchParams: {
            latitude: lat,
            longitude: lon,
            start_date: dateStr,
            end_date: dateStr,
            daily:
              'weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_sum,wind_speed_10m_max,wind_direction_10m_dominant',
            timezone: 'Asia/Ho_Chi_Minh',
          },
        })
        .json<any>()
    } else {
      const endDate7Str = formatDateToIso(addDays(targetDate, 6))
      data = await ky
        .get('https://api.open-meteo.com/v1/forecast', {
          searchParams: {
            latitude: lat,
            longitude: lon,
            start_date: dateStr,
            end_date: endDate7Str,
            current:
              'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code',
            hourly: 'temperature_2m,precipitation,weather_code,wind_speed_10m',
            daily:
              'weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant,uv_index_max',
            timezone: 'Asia/Ho_Chi_Minh',
          },
        })
        .json<any>()
    }

    const daily = data.daily

    if (!daily || !daily.time || daily.time.length === 0) {
      return null
    }

    const weatherCode = daily.weather_code[0] ?? 0
    const weatherInfo = getWeatherCodeInfo(weatherCode, isEn)

    // Đọc nhiệt độ theo giờ thực tế (nếu là hôm nay hoặc có data.current)
    let currentTemp: number | undefined
    let currentHumidity: number | undefined

    if (data.current) {
      currentTemp = Math.round(data.current.temperature_2m ?? 0)
      currentHumidity = data.current.relative_humidity_2m
    }

    // Đọc dự báo 24 giờ tới cho biểu đồ đường (Hourly Forecast)
    let hourlyForecast: HourlyWeatherData[] | undefined
    if (data.hourly && data.hourly.time) {
      const times: string[] = data.hourly.time
      const temps: number[] = data.hourly.temperature_2m || []
      const precs: number[] = data.hourly.precipitation || []
      const winds: number[] = data.hourly.wind_speed_10m || []
      const codes: number[] = data.hourly.weather_code || []

      const currentHourIso = format(new Date(), "yyyy-MM-dd'T'HH:00")
      let startIdx = times.findIndex((t) => t.startsWith(currentHourIso))
      if (startIdx < 0) startIdx = 0

      hourlyForecast = times.slice(startIdx, startIdx + 24).map((t, idx) => {
        const d = new Date(t)
        const timeFormatted = format(d, 'HH:00')
        const realIdx = startIdx + idx
        return {
          timeFormatted,
          temp: Math.round(temps[realIdx] ?? 0),
          precipitation: Math.round((precs[realIdx] ?? 0) * 10) / 10,
          windSpeed: Math.round(winds[realIdx] ?? 0),
          weatherCode: codes[realIdx] ?? 0,
        }
      })
    }

    // Đọc dự báo 7 ngày tiếp theo (7-Day Forecast Cards)
    let dailyForecast: DailyForecastData[] | undefined
    if (data.daily && data.daily.time) {
      const times: string[] = data.daily.time
      const codes: number[] = data.daily.weather_code || []
      const maxs: number[] = data.daily.temperature_2m_max || []
      const mins: number[] = data.daily.temperature_2m_min || []

      dailyForecast = times.slice(0, 7).map((t, idx) => {
        const d = new Date(t)
        const dayOfWeek = getDay(d)
        const dayName = isEn
          ? ENGLISH_DAYS_SHORT[dayOfWeek]
          : dayOfWeek === 0
            ? 'CN'
            : `Thứ ${dayOfWeek + 1}`

        const code = codes[idx] ?? 0
        return {
          date: t,
          dayName,
          weatherCode: code,
          weatherInfo: getWeatherCodeInfo(code, isEn),
          tempMax: Math.round(maxs[idx] ?? 0),
          tempMin: Math.round(mins[idx] ?? 0),
        }
      })
    }

    const result: DayWeatherData = {
      date: dateStr,
      weatherCode,
      weatherInfo,
      tempMax: Math.round(daily.temperature_2m_max[0] ?? 0),
      tempMin: Math.round(daily.temperature_2m_min[0] ?? 0),
      currentTemp,
      currentHumidity,
      apparentTempMax: daily.apparent_temperature_max
        ? Math.round(daily.apparent_temperature_max[0])
        : undefined,
      apparentTempMin: daily.apparent_temperature_min
        ? Math.round(daily.apparent_temperature_min[0])
        : undefined,
      precipitationSum: daily.precipitation_sum
        ? Math.round(daily.precipitation_sum[0] * 10) / 10
        : 0,
      precipitationProbabilityMax: daily.precipitation_probability_max
        ? daily.precipitation_probability_max[0]
        : undefined,
      windSpeedMax: daily.wind_speed_10m_max
        ? Math.round(daily.wind_speed_10m_max[0])
        : 0,
      windDirectionDominant: daily.wind_direction_10m_dominant
        ? daily.wind_direction_10m_dominant[0]
        : undefined,
      uvIndexMax: daily.uv_index_max
        ? Math.round(daily.uv_index_max[0] * 10) / 10
        : undefined,
      isHistorical,
      hourlyForecast,
      dailyForecast,
    }

    weatherCache.set(cacheKey, result)
    return result
  } catch (err: any) {
    console.warn('Lỗi khi tải thời tiết từ Open-Meteo via ky:', err)
    if (
      typeof window !== 'undefined' &&
      (!navigator.onLine ||
        err?.name === 'HTTPError' ||
        err?.name === 'TypeError')
    ) {
      toast.error(
        isEn
          ? 'Network error: Unable to load weather data'
          : 'Lỗi kết nối mạng: Không thể tải dữ liệu thời tiết',
      )
    }
    return null
  }
}
