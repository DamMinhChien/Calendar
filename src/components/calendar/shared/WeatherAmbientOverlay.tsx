import React, { useEffect, useRef, useState } from 'react'
import {
  WMO_CODE_OVERLAY_MAP,
  type DayWeatherData,
  type WmoOverlayConfig,
} from '../../../lib/weather/openMeteo'

export type WeatherMode =
  | 'auto'
  | 'sunny'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'thunderstorm'
  | 'snow'

interface WeatherAmbientOverlayProps {
  weather: DayWeatherData | null
  overrideMode?: WeatherMode // Chế độ test demo
  overrideWmoCode?: number | 'auto' // Chọn 1 trong 28 mã WMO trực tiếp để test
}

export const WeatherAmbientOverlay: React.FC<WeatherAmbientOverlayProps> = ({
  weather,
  overrideMode = 'auto',
  overrideWmoCode = 'auto',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [lightningFlash, setLightningFlash] = useState<boolean>(false)
  const [lightningPath, setLightningPath] = useState<string>('')
  const [accumulationProgress, setAccumulationProgress] = useState<number>(0.1)

  // Lấy mã WMO thực tế (từ API hoặc từ Dev Demo Code Selector)
  const effectiveWmoCode = React.useMemo<number | null>(() => {
    if (typeof overrideWmoCode === 'number') return overrideWmoCode
    if (weather) return weather.weatherCode
    return null
  }, [weather, overrideWmoCode])

  // Lấy cấu hình WMO Code Overlay trực tiếp từ 28 mã WMO chuẩn
  const wmoOverlayConfig = React.useMemo<WmoOverlayConfig | null>(() => {
    if (effectiveWmoCode === null) return null
    return WMO_CODE_OVERLAY_MAP[effectiveWmoCode] || null
  }, [effectiveWmoCode])

  // Xác định mode thời tiết thực tế dựa trên 28 mã WMO hoặc overrideMode demo
  const activeMode = React.useMemo<WeatherMode>(() => {
    if (overrideMode !== 'auto') return overrideMode
    if (wmoOverlayConfig) return wmoOverlayConfig.mode
    return 'sunny'
  }, [overrideMode, wmoOverlayConfig])

  // Tự động chuyển giao diện sang Dark Mode khi thời tiết mưa, tuyết hoặc sương mù để đồng bộ không khí
  useEffect(() => {
    if (
      activeMode === 'rain' ||
      activeMode === 'thunderstorm' ||
      activeMode === 'drizzle' ||
      activeMode === 'snow' ||
      activeMode === 'fog'
    ) {
      document.documentElement.classList.add('dark')
    }
  }, [activeMode])

  // Tăng dần mức độ đọng tuyết / đọng nước ở đáy màn hình theo thời gian (Vật lý đọng dần)
  useEffect(() => {
    setAccumulationProgress(0.1) // Reset mức đọng ban đầu (10%)
    const timer = setInterval(() => {
      setAccumulationProgress((prev) => Math.min(1.0, prev + 0.012))
    }, 200)

    return () => clearInterval(timer)
  }, [activeMode])

  // Canvas Vật lý Hạt 60fps sinh động (Collision với cạnh trên của Lịch Để Bàn)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number
    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const handleResize = () => {
      if (!canvas) return
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', handleResize)

    // Đọc tham số hạt theo 28 mã WMO chính xác
    const count =
      wmoOverlayConfig?.particleCount ??
      (activeMode === 'thunderstorm'
        ? 130
        : activeMode === 'rain'
          ? 95
          : activeMode === 'snow'
            ? 85
            : 45)
    const speedMult = wmoOverlayConfig?.speedMultiplier ?? 1.0
    const customDropLen = wmoOverlayConfig?.dropLength

    // Khởi tạo hệ thống hạt vật lý phân biệt rõ rệt từng trạng thái thời tiết
    let raindrops: {
      x: number
      y: number
      vx: number
      vy: number
      len: number
      alpha: number
      thickness: number
    }[] = []
    let splashes: {
      x: number
      y: number
      vx: number
      vy: number
      life: number
      maxLife: number
      size: number
    }[] = []
    let snowflakes: {
      x: number
      y: number
      radius: number
      vy: number
      sway: number
      swaySpeed: number
      alpha: number
    }[] = []
    let sunDusts: {
      x: number
      y: number
      r: number
      vx: number
      vy: number
      alpha: number
      pulse: number
    }[] = []
    let hailstones: {
      x: number
      y: number
      vx: number
      vy: number
      radius: number
    }[] = []

    // --- CẤU HÌNH HẠT THEO 28 MÃ WMO ---
    if (wmoOverlayConfig?.hasHail) {
      hailstones = Array.from({ length: 28 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: -2 - Math.random() * 2,
        vy: (18 + Math.random() * 8) * speedMult,
        radius: wmoOverlayConfig.hailSize ?? 3.5,
      }))
    }

    if (activeMode === 'drizzle') {
      // Mưa phùn: Hạt nhỏ mịn, rơi chậm, mật độ mờ nhẹ lơ lửng
      raindrops = Array.from({ length: count }, () => ({
        x: Math.random() * (width + 100) - 50,
        y: Math.random() * height,
        vx: (-0.4 - Math.random() * 0.5) * speedMult,
        vy: (3.5 + Math.random() * 2.5) * speedMult,
        len: customDropLen ?? 4 + Math.random() * 4,
        alpha: 0.45 + Math.random() * 0.35,
        thickness: 1.1,
      }))
    } else if (activeMode === 'rain' || activeMode === 'thunderstorm') {
      // Mưa rào: Hạt dài xiên, rơi rất nhanh, mật độ dày đặc & nảy bắn tóe mạnh
      raindrops = Array.from({ length: count }, () => ({
        x: Math.random() * (width + 250) - 100,
        y: Math.random() * height,
        vx: (-2.5 - Math.random() * 3) * speedMult,
        vy: (16 + Math.random() * 10) * speedMult,
        len: customDropLen ?? 16 + Math.random() * 14,
        alpha: 0.5 + Math.random() * 0.45,
        thickness: 2.0,
      }))
    } else if (activeMode === 'snow') {
      snowflakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 1.8 + Math.random() * 4.5,
        vy: (0.8 + Math.random() * 1.8) * speedMult,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.015 + Math.random() * 0.03,
        alpha: 0.65 + Math.random() * 0.35,
      }))
    } else if (activeMode === 'sunny' || activeMode === 'cloudy') {
      sunDusts = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.8 + Math.random() * 3.2,
        vx: (Math.random() - 0.5) * 0.6 * speedMult,
        vy: (Math.random() - 0.5) * 0.6 * speedMult,
        alpha: 0.3 + Math.random() * 0.6,
        pulse: Math.random() * Math.PI,
      }))
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height)

      // Lấy vị trí BoundingBox thực tế của Khối Lịch Để Bàn (.vn-card)
      const cardEl = document.querySelector('.vn-card')
      const cardRect = cardEl ? cardEl.getBoundingClientRect() : null

      // --- 1. RENDER MƯA PHÙN & MƯA RÀO ---
      if (
        activeMode === 'drizzle' ||
        activeMode === 'rain' ||
        activeMode === 'thunderstorm'
      ) {
        for (const p of raindrops) {
          ctx.strokeStyle =
            activeMode === 'drizzle'
              ? `rgba(224, 242, 254, ${p.alpha})`
              : activeMode === 'thunderstorm'
                ? `rgba(186, 230, 253, ${p.alpha})`
                : `rgba(125, 211, 252, ${p.alpha})`
          ctx.lineWidth = p.thickness
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(p.x + p.vx, p.y + p.len)
          ctx.stroke()

          p.x += p.vx
          p.y += p.vy

          // Mưa rào / giông bão mới bắn tóe nước mạnh khi chạm mép lịch
          if (
            (activeMode === 'rain' || activeMode === 'thunderstorm') &&
            cardRect &&
            p.y + p.len >= cardRect.top &&
            p.y + p.len <= cardRect.top + 18 &&
            p.x >= cardRect.left &&
            p.x <= cardRect.right
          ) {
            for (let k = 0; k < 4; k++) {
              splashes.push({
                x: p.x,
                y: cardRect.top,
                vx: (Math.random() - 0.5) * 5.5,
                vy: -2 - Math.random() * 3.5,
                life: 0,
                maxLife: 12 + Math.random() * 8,
                size: 1 + Math.random() * 1.8,
              })
            }
            p.y = -20
            p.x = Math.random() * (width + 250) - 100
          } else if (p.y > height) {
            p.y = -20
            p.x = Math.random() * (width + 250) - 100
          }
        }

        // Render Hạt Nước Bắn Tóe (Splashes)
        for (let i = splashes.length - 1; i >= 0; i--) {
          const s = splashes[i]
          s.x += s.vx
          s.y += s.vy
          s.vy += 0.38 // Trọng lực nảy nước
          s.life++

          const alpha = (1 - s.life / s.maxLife) * 0.9
          ctx.fillStyle = `rgba(186, 230, 253, ${alpha})`
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2)
          ctx.fill()

          if (s.life >= s.maxLife) {
            splashes.splice(i, 1)
          }
        }
      }

      // --- 2. RENDER MƯA ĐÁ NẢY TÓE (HAIL - Mã WMO 96 & 99) ---
      if (wmoOverlayConfig?.hasHail) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.8)'
        ctx.lineWidth = 1

        for (const h of hailstones) {
          ctx.beginPath()
          ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()

          h.x += h.vx
          h.y += h.vy

          if (
            cardRect &&
            h.y + h.radius >= cardRect.top &&
            h.y + h.radius <= cardRect.top + 20 &&
            h.x >= cardRect.left &&
            h.x <= cardRect.right
          ) {
            // Nảy bắn hạt mưa đá
            h.vy = -h.vy * 0.35
            h.vx = (Math.random() - 0.5) * 6
          } else if (h.y > height) {
            h.y = -20
            h.x = Math.random() * width
            h.vy = (18 + Math.random() * 8) * speedMult
          }
        }
      }

      // --- 3. RENDER TUYẾT RƠI (SNOW) ---
      if (activeMode === 'snow') {
        for (const s of snowflakes) {
          s.sway += s.swaySpeed
          s.x += Math.sin(s.sway) * 0.9
          s.y += s.vy

          ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2)
          ctx.fill()

          if (s.y > height) {
            s.y = -10
            s.x = Math.random() * width
          }
        }
      }

      // --- 4. RENDER HẠT BỤI NẮNG VÀNG LƠ LỬNG (SUN DUST) ---
      if (activeMode === 'sunny' || activeMode === 'cloudy') {
        for (const d of sunDusts) {
          d.x += d.vx
          d.y += d.vy
          d.pulse += 0.04

          if (d.x < 0 || d.x > width) d.vx *= -1
          if (d.y < 0 || d.y > height) d.vy *= -1

          const currentAlpha = d.alpha * (0.6 + Math.sin(d.pulse) * 0.4)
          ctx.fillStyle = `rgba(254, 240, 138, ${currentAlpha})`
          ctx.beginPath()
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      animationFrameId = requestAnimationFrame(render)
    }

    render()

    return () => {
      window.removeEventListener('resize', handleResize)
      cancelAnimationFrame(animationFrameId)
    }
  }, [activeMode, wmoOverlayConfig])

  // Tạo nhánh tia sét ngẫu nhiên sinh động khi mode = "thunderstorm"
  useEffect(() => {
    if (activeMode !== 'thunderstorm') {
      setLightningFlash(false)
      return
    }

    const generateLightningPath = () => {
      const startX = window.innerWidth * (0.3 + Math.random() * 0.4)
      let currentX = startX
      let currentY = 0
      let path = `M ${startX} 0`

      for (let i = 0; i < 6; i++) {
        currentX += (Math.random() - 0.5) * 130
        currentY += window.innerHeight * 0.12
        path += ` L ${currentX} ${currentY}`
      }
      return path
    }

    const interval = setInterval(() => {
      if (Math.random() < 0.7) {
        setLightningPath(generateLightningPath())
        setLightningFlash(true)
        setTimeout(() => setLightningFlash(false), 160)
      }
    }, 6500)

    return () => clearInterval(interval)
  }, [activeMode])

  // Chiều cao đọng tuyết / đọng nước nảy dần theo thời gian (Vật lý)
  const snowBankHeight = Math.round(3 + accumulationProgress * 22) // Tích tụ từ 3px -> 25px
  const rainPuddleHeight = Math.round(2 + accumulationProgress * 16) // Tích tụ từ 2px -> 18px

  return (
    <div
      className="fixed inset-0 pointer-events-none z-40 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Canvas Hạt Vật lý 60fps toàn màn hình */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* 1. GIÔNG SÉT: Chớp Sét Toàn Màn Hình & Tia Sét SVG */}
      {lightningFlash && (
        <>
          <div className="absolute inset-0 bg-sky-100/40 dark:bg-sky-200/45 backdrop-brightness-150 transition-opacity duration-75" />
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <path
              d={lightningPath}
              fill="none"
              stroke="#ffffff"
              strokeWidth="4"
              strokeLinecap="round"
              className="filter drop-shadow-[0_0_15px_rgba(56,189,248,0.95)]"
            />
          </svg>
        </>
      )}

      {/* 2. TRỜI NẮNG RỰC RỠ: Nắng Ấm + Dù Che Bãi Biển Bên Trái + Cành Trúc Đung Đưa Bên Phải */}
      {activeMode === 'sunny' && (
        <>
          {/* Quầng Nắng Mặt Trời Chói Lóa ở Góc Trên Phải */}
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-gradient-to-br from-amber-300/60 via-yellow-200/40 to-transparent blur-2xl pointer-events-none" />

          {/* Dải Tia Nắng Chiếu Chéo Xoay Chậm (God Rays) */}
          <div
            className="absolute -top-48 -right-48 w-[850px] h-[850px] rounded-full pointer-events-none opacity-60 mix-blend-screen animate-spin-slow"
            style={{
              background:
                'conic-gradient(from 0deg, rgba(254,240,138,0.55) 0deg, transparent 25deg, rgba(254,240,138,0.35) 50deg, transparent 75deg, rgba(254,240,138,0.4) 120deg, transparent 150deg, rgba(254,240,138,0.45) 210deg, transparent 270deg)',
              animationDuration: '75s',
            }}
          />

          {/* Cảnh quan bên trái: Hướng dương 🌻 / Ô che nắng ⛱️ nhã nhặn */}
          <div className="absolute bottom-6 left-6 hidden lg:flex items-center gap-2 opacity-80 filter drop-shadow-md">
            <span
              className="text-4xl animate-bounce"
              style={{ animationDuration: '3s' }}
            >
              🌻
            </span>
          </div>

          {/* Cảnh quan bên phải: Bóng cành trúc mùa hè che nhẹ */}
          <div className="absolute inset-y-0 right-0 w-64 pointer-events-none opacity-30 dark:opacity-20 flex items-center justify-end pr-6">
            <svg
              viewBox="0 0 400 600"
              className="w-[450px] h-[600px] text-slate-800/40 dark:text-black/60 filter blur-[3px] transform rotate-12 animate-pulse"
              style={{ animationDuration: '7s' }}
            >
              <path
                d="M 350 0 C 280 120, 200 180, 100 260 Q 180 200, 260 140 Z"
                fill="currentColor"
              />
              <path
                d="M 260 140 C 200 220, 130 280, 40 360 Q 130 280, 200 200 Z"
                fill="currentColor"
              />
            </svg>
          </div>
        </>
      )}

      {/* 2.1 TRỜI MÂY (CLOUDY): Đám Mây Đồ Họa Trôi Bồng Bềnh Sinh Động */}
      {activeMode === 'cloudy' && (
        <>
          {/* Đám mây 1 trôi bồng bềnh */}
          <div
            className="absolute top-4 left-0 w-72 h-20 bg-white/40 dark:bg-slate-300/20 rounded-full blur-xl pointer-events-none animate-pulse"
            style={{ animationDuration: '7s' }}
          />
          {/* Đám mây 2 trôi bồng bềnh */}
          <div
            className="absolute top-10 right-0 w-80 h-24 bg-white/35 dark:bg-slate-300/15 rounded-full blur-2xl pointer-events-none animate-pulse"
            style={{ animationDuration: '10s' }}
          />
          <div className="absolute bottom-6 left-6 hidden lg:flex items-center gap-2 opacity-80 filter drop-shadow-md">
            <span className="text-4xl">🌥️</span>
          </div>
          <div className="absolute bottom-6 right-6 hidden lg:flex items-center gap-2 opacity-80 filter drop-shadow-md">
            <span className="text-4xl">🍃</span>
          </div>
        </>
      )}

      {/* 3. TRỜI TUYẾT: ĐỌNG LỚP TUYẾT TÍCH TỤ DÀY DẦN Ở ĐÁY MÀN HÌNH + NGƯỜI TUYẾT ⛄ BÊN TRÁI & CÂY THÔNG 🎄 BÊN PHẢI */}
      {activeMode === 'snow' && (
        <>
          {/* Lớp Tuyết Đọng Dày Dần theo thời gian ở Đáy Màn Hình (Accumulated Snow Drift Bank) */}
          <div
            className="absolute bottom-0 left-0 right-0 pointer-events-none z-50 filter drop-shadow-[0_-3px_8px_rgba(255,255,255,0.85)] transition-all duration-300"
            style={{
              height: `${snowBankHeight}px`,
              background:
                'linear-gradient(to top, #ffffff, rgba(255, 255, 255, 0.95), transparent)',
              clipPath: 'ellipse(55% 85% at 50% 100%)',
              opacity: 0.3 + accumulationProgress * 0.68,
            }}
          />
          <div
            className="absolute bottom-0 left-0 right-0 bg-white pointer-events-none z-50 transition-all duration-300"
            style={{
              height: `${Math.max(2, Math.round(snowBankHeight * 0.4))}px`,
              opacity: 0.5 + accumulationProgress * 0.48,
            }}
          />

          {/* Cảnh quan bên trái: Chú Người Tuyết ⛄ Đứng Đón Tuyết Rơi */}
          <div className="absolute bottom-7 left-8 hidden lg:flex flex-col items-center opacity-95 filter drop-shadow-lg z-50">
            <span
              className="text-5xl transform -rotate-6 animate-pulse"
              style={{ animationDuration: '4s' }}
            >
              ⛄
            </span>
          </div>

          {/* Cảnh quan bên phải: Cây Thông Mùa Đông 🎄 Phủ Tuyết */}
          <div className="absolute bottom-7 right-8 hidden lg:flex flex-col items-center opacity-95 filter drop-shadow-lg z-50">
            <span
              className="text-5xl transform rotate-3 animate-pulse"
              style={{ animationDuration: '5s' }}
            >
              🎄
            </span>
          </div>
        </>
      )}

      {/* 4. TRỜI MƯA / GIÔNG: NƯỚC MƯA ĐỌNG TÍCH TỤ DÀY DẦN ĐÁY MÀN HÌNH + Ô CHE MƯA ☂️ BÊN TRÁI & CHÚ ẾCH CON 🐸 */}
      {(activeMode === 'rain' ||
        activeMode === 'thunderstorm' ||
        activeMode === 'drizzle') && (
        <>
          {/* Vũng Nước Mưa Đọng Dày Dần ở Đáy Màn Hình (Accumulated Rainwater Puddle) */}
          <div
            className="absolute bottom-0 left-0 right-0 border-t border-sky-300/40 backdrop-blur-[1px] pointer-events-none z-50 transition-all duration-300"
            style={{
              height: `${rainPuddleHeight}px`,
              background: `linear-gradient(to top, rgba(56, 189, 248, ${0.15 + accumulationProgress * 0.25}), rgba(125, 211, 252, ${0.05 + accumulationProgress * 0.1}), transparent)`,
              opacity: 0.4 + accumulationProgress * 0.55,
            }}
          />

          {/* Cảnh quan bên trái: Ô che mưa ☂️ & Chú ếch 🐸 */}
          <div className="absolute bottom-6 left-8 hidden lg:flex items-center gap-2 opacity-90 filter drop-shadow-md z-50">
            <span className="text-4xl transform -rotate-12">☂️</span>
            <span
              className="text-2xl animate-bounce"
              style={{ animationDuration: '2s' }}
            >
              🐸
            </span>
          </div>

          {/* Mảng mây đen phủ đỉnh */}
          <div className="absolute top-0 left-0 right-0 h-52 bg-gradient-to-b from-slate-900/45 via-slate-800/25 to-transparent pointer-events-none" />

          {/* Giọt nước đọng trên mặt lịch */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-[28%] left-[22%] w-3.5 h-3.5 rounded-full bg-gradient-to-br from-white/80 to-transparent border border-white/70 shadow-[inset_0_1px_3px_rgba(255,255,255,0.95),0_3px_6px_rgba(0,0,0,0.2)] backdrop-blur-[1px] opacity-90" />
            <div className="absolute top-[32%] left-[23.5%] w-2.5 h-2.5 rounded-full bg-gradient-to-br from-white/80 to-transparent border border-white/70 shadow-[inset_0_1px_2px_rgba(255,255,255,0.95),0_2px_4px_rgba(0,0,0,0.2)] backdrop-blur-[1px] opacity-85" />
            <div className="absolute top-[65%] left-[58%] w-4 h-4 rounded-full bg-gradient-to-br from-white/80 to-transparent border border-white/70 shadow-[inset_0_1px_3px_rgba(255,255,255,0.95),0_3px_6px_rgba(0,0,0,0.2)] backdrop-blur-[1px] opacity-90" />
            <div className="absolute bottom-[10%] left-[18%] w-56 h-36 bg-sky-900/10 dark:bg-sky-400/10 rounded-full blur-2xl" />
          </div>
        </>
      )}

      {/* 5. SƯƠNG MÙ NHẸ NHÀNG (FOG / MIST): Tinh khôi, mờ ảo viền ngoài, 100% rõ nét chữ ở trung tâm */}
      {activeMode === 'fog' && (
        <>
          {/* Lớp sương phủ mờ nhẹ nhàng ở viền ngoài, bảo đảm chữ ở trung tâm luôn rõ nét 100% */}
          <div className="absolute top-0 left-0 right-0 h-28 bg-gradient-to-b from-slate-200/30 via-white/15 to-transparent dark:from-slate-800/30 dark:via-slate-700/15 dark:to-transparent pointer-events-none opacity-50 blur-md" />
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-slate-200/25 via-white/10 to-transparent dark:from-slate-800/30 dark:via-slate-700/15 dark:to-transparent pointer-events-none opacity-40 blur-md" />

          <div className="absolute bottom-6 left-6 hidden lg:flex items-center gap-2 opacity-70 filter drop-shadow-md">
            <span className="text-4xl">🏮</span>
          </div>
          <div className="absolute bottom-6 right-6 hidden lg:flex items-center gap-2 opacity-70 filter drop-shadow-md">
            <span className="text-4xl">🌲</span>
          </div>
        </>
      )}
    </div>
  )
}
