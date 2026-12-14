import React, { useState } from 'react'
import { Moon, Sun } from '@phosphor-icons/react'
import { type Locale, localePath } from '../../i18n/config'
import {
  changeLanguageNoReload,
  currentLocale,
  useTranslation,
} from '../../i18n/react'
import { useAppStore } from '../../store/useAppStore'
import { USFlag, VietnamFlag } from './shared/FlagIcon'
import type { WeatherMode } from './shared/WeatherAmbientOverlay'

interface CalendarHeaderProps {
  demoWeatherMode?: WeatherMode
  onSelectWeatherMode?: (mode: WeatherMode) => void
}

export const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  demoWeatherMode = 'auto',
  onSelectWeatherMode,
}) => {
  const { theme, setTheme } = useAppStore()
  const [activeLang, setActiveLang] = useState<Locale>(currentLocale())
  const { t } = useTranslation('common')

  const otherLang: Locale = activeLang === 'vi' ? 'en' : 'vi'
  const isDark = theme === 'dark'

  const handleToggleLang = () => {
    const nextLang: Locale = activeLang === 'vi' ? 'en' : 'vi'
    setActiveLang(nextLang)
    changeLanguageNoReload(nextLang)
  }

  const handleToggleTheme = () => {
    const nextTheme = isDark ? 'light' : 'dark'
    setTheme(nextTheme)
  }

  return (
    <header className="vn-header">
      <a
        href={localePath(activeLang, '/')}
        className="vn-logo flex items-center gap-2.5"
      >
        <img
          src="/logo.png"
          alt="Logo Lịch Vạn Niên"
          className="w-9 h-9 object-contain drop-shadow-md"
        />
        <span>Lịch Vạn Niên</span>
      </a>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        {/* DEV MODE ONLY: Weather Demo Selector (Tự động ẩn ở Production) */}
        {import.meta.env.DEV && onSelectWeatherMode && (
          <select
            value={demoWeatherMode}
            onChange={(e) => onSelectWeatherMode(e.target.value as WeatherMode)}
            className="vn-iconbtn"
            style={{
              fontSize: 12,
              fontWeight: 600,
              padding: '0 6px',
              cursor: 'pointer',
            }}
            title="Dev Mode: Chọn nhanh thời tiết để kiểm thử"
          >
            <option value="auto">🌤️ Tự động</option>
            <option value="sunny">☀️ Nắng</option>
            <option value="drizzle">🌧️ Mưa phùn</option>
            <option value="rain">🌧️ Mưa rào</option>
            <option value="thunderstorm">⚡ Giông sét</option>
            <option value="snow">❄️ Tuyết</option>
            <option value="fog">🌫️ Sương mù</option>
          </select>
        )}

        {/* Nút Toggle đổi Ngôn ngữ Tức thì kèm Cờ 2 nước 🇻🇳 🇺🇸 */}
        <button
          type="button"
          className="vn-iconbtn"
          title={t('nav.switchTo', { language: otherLang })}
          aria-label={t('nav.switchTo', { language: otherLang })}
          onClick={handleToggleLang}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          {activeLang === 'vi' ? (
            <>
              <VietnamFlag />
              <span style={{ fontWeight: 600 }}>VI</span>
            </>
          ) : (
            <>
              <USFlag />
              <span style={{ fontWeight: 600 }}>EN</span>
            </>
          )}
        </button>

        {/* Nút Toggle đổi Dark Mode Tức thì dùng Phosphor Moon / Sun Icon */}
        <button
          type="button"
          className="vn-iconbtn"
          aria-label={t('nav.themeLabel')}
          onClick={handleToggleTheme}
        >
          {isDark ? (
            <Sun size={18} weight="bold" />
          ) : (
            <Moon size={18} weight="bold" />
          )}
        </button>
      </div>
    </header>
  )
}
