import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'
import {
  defaultLocale,
  isLocale,
  localeFromPath,
  localePath,
  LANG_STORAGE_KEY,
  type Locale,
} from './config'
import { resources } from './resources'

/** Locale của trang hiện tại, lấy từ <html lang> (do layout đặt) hoặc từ URL */
export function currentLocale(): Locale {
  if (typeof document === 'undefined') return defaultLocale
  const attr = document.documentElement.lang
  return isLocale(attr) ? attr : localeFromPath(window.location.pathname)
}

// Mỗi React island là một root riêng nhưng dùng chung 1 instance i18next đã khởi tạo đồng bộ
if (!i18next.isInitialized) {
  void i18next.use(initReactI18next).init({
    resources,
    lng: currentLocale(),
    fallbackLng: defaultLocale,
    defaultNS: 'common',
    ns: Object.keys(resources[defaultLocale] ?? {}),
    interpolation: { escapeValue: false },
    initAsync: false,
    returnNull: false,
  })
}

/** Tắt/Bật ngôn ngữ tức thì trên Client mà KHÔNG cần reload trang */
export function changeLanguageNoReload(targetLocale: Locale) {
  if (typeof document === 'undefined') return

  // 1. Đổi ngôn ngữ trong i18next (cập nhật lại React components)
  i18next.changeLanguage(targetLocale)

  // 2. Cập nhật thuộc tính lang của document
  document.documentElement.lang = targetLocale

  // 3. Lưu lại vào localStorage
  localStorage.setItem(LANG_STORAGE_KEY, targetLocale)

  // 4. Cập nhật lại URL thanh địa chỉ trình duyệt một cách âm thầm
  const currentPath = window.location.pathname
  const newPath = localePath(targetLocale, currentPath)
  if (newPath !== currentPath) {
    window.history.replaceState(
      null,
      '',
      newPath + window.location.search + window.location.hash,
    )
  }
}

export { useTranslation, Trans } from 'react-i18next'
export { i18next }
