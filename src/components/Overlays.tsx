import { useEffect } from 'react'
import { Toaster } from 'sonner'
import { useAppStore } from '../store/useAppStore'
import ContactModal from './ContactModal'
import FallingEffect from './FallingEffect'

/** Island toàn cục: đồng bộ theme, các modal, hiệu ứng rơi và Toaster thông báo. */
export default function Overlays() {
  const { theme, isFallingEffectActive } = useAppStore()

  // Đồng bộ class dark/light lên <html>
  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove('light', 'dark')
    if (theme === 'system') {
      root.classList.add(
        window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light',
      )
      return
    }
    root.classList.add(theme)
  }, [theme])

  return (
    <>
      <ContactModal />
      <FallingEffect active={isFallingEffectActive} />
      <Toaster position="bottom-right" richColors closeButton />
    </>
  )
}
