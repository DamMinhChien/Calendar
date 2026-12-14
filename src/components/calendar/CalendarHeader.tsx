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

export const CalendarHeader: React.FC = () => {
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
