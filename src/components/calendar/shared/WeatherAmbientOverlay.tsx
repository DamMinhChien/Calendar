import React, { useEffect, useRef, useState } from 'react'
import { type DayWeatherData } from '../../../lib/weather/openMeteo'

export type WeatherMode =
  | 'auto'
  | 'sunny'
  | 'drizzle'
  | 'rain'
  | 'thunderstorm'
  | 'snow'
  | 'fog'

interface WeatherAmbientOverlayProps {
  weather: DayWeatherData | null
  overrideMode?: WeatherMode // Chế độ test demo (Nắng / Mưa phùn / Mưa rào / Giông sét / Tuyết / Sương mù)
}

export const WeatherAmbientOverlay: React.FC<WeatherAmbientOverlayProps> = ({
  weather,
  overrideMode = 'auto',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [lightningFlash, setLightningFlash] = useState<boolean>(false)
  const [lightningPath, setLightningPath] = useState<string>('')

  // Xác định mode thời tiết thực tế
  const activeMode = React.useMemo<WeatherMode>(() => {
    if (overrideMode !== 'auto') return overrideMode
    if (!weather) return 'sunny'

    const code = weather.weatherCode
    if (code === 95 || code === 96 || code === 99) return 'thunderstorm'
    if (code >= 51 && code <= 57) return 'drizzle' // Mưa phun / Mưa phùn nhẹ
    if (code >= 61 && code <= 82) return 'rain' // Mưa rào / Mưa to
    if (code >= 71 && code <= 86) return 'snow'
    if (code === 45 || code === 48) return 'fog'
    return 'sunny'
  }, [weather, overrideMode])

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

    // --- CẤU HÌNH HẠT PHÂN BIỆT RÕ MƯA PHÙN vs MƯA RÀO ---
    if (activeMode === 'drizzle') {
      // Mưa phùn: Hạt nhỏ mịn, rơi chậm, mật độ mờ nhẹ lơ lửng
      raindrops = Array.from({ length: 70 }, () => ({
        x: Math.random() * (width + 100) - 50,
        y: Math.random() * height,
        vx: -0.4 - Math.random() * 0.5,
        vy: 3.5 + Math.random() * 2.5,
        len: 4 + Math.random() * 4,
        alpha: 0.45 + Math.random() * 0.35,
        thickness: 1.1,
      }))
    } else if (activeMode === 'rain' || activeMode === 'thunderstorm') {
      // Mưa rào: Hạt dài xiên, rơi rất nhanh, mật độ dày đặc & nảy bắn tóe mạnh
      raindrops = Array.from(
        { length: activeMode === 'thunderstorm' ? 130 : 95 },
        () => ({
          x: Math.random() * (width + 250) - 100,
          y: Math.random() * height,
          vx: -2.5 - Math.random() * 3,
          vy: 16 + Math.random() * 10,
          len: 16 + Math.random() * 14,
          alpha: 0.5 + Math.random() * 0.45,
          thickness: 2.0,
        }),
      )
    } else if (activeMode === 'snow') {
      snowflakes = Array.from({ length: 85 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 1.8 + Math.random() * 4.5,
        vy: 0.8 + Math.random() * 1.8,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.015 + Math.random() * 0.03,
        alpha: 0.65 + Math.random() * 0.35,
      }))
    } else if (activeMode === 'sunny') {
      sunDusts = Array.from({ length: 45 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.8 + Math.random() * 3.2,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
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

      // --- 2. RENDER TUYẾT RƠI (SNOW) ---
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

      // --- 3. RENDER HẠT BỤI NẮNG VÀNG LƠ LỬNG (SUN DUST) ---
      if (activeMode === 'sunny') {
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
  }, [activeMode])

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

      {/* 2. TRỜI NẮNG RỰC RỠ: Tia Nắng God Rays + Bóng Râm Lá Cây 2 Bên */}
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

          {/* Cảnh quan 2 bên: Bóng nhánh lá cây mùa hè che nhẹ ở rìa phải */}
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

      {/* 3. SƯƠNG MÙ LỮNG LỜ (FOG / MIST): Dải Sương Mù Mờ Áo & Mây 3 Lớp */}
      {activeMode === 'fog' && (
        <>
          {/* Lớp sương phủ hơi nước nhạt toàn màn hình */}
          <div className="absolute inset-0 bg-slate-300/20 dark:bg-slate-700/25 backdrop-blur-[1.5px] pointer-events-none" />

          {/* Dải mây sương mù 1 trôi chậm ở đỉnh */}
          <div
            className="absolute top-0 left-0 w-[200%] h-48 bg-gradient-to-r from-white/30 via-slate-200/50 to-white/30 dark:from-slate-800/40 dark:via-slate-700/60 dark:to-slate-800/40 blur-2xl pointer-events-none animate-pulse"
            style={{ animationDuration: '8s' }}
          />
          {/* Dải mây sương mù 2 trôi tầm giữa */}
          <div
            className="absolute top-1/3 left-0 w-[200%] h-64 bg-gradient-to-r from-slate-100/30 via-white/40 to-slate-100/30 dark:from-slate-900/30 dark:via-slate-800/50 dark:to-slate-900/30 blur-3xl pointer-events-none animate-pulse"
            style={{ animationDuration: '12s' }}
          />
        </>
      )}

      {/* 4. TRỜI TUYẾT: Lớp Tuyết Phủ Đọng Mép Lịch & Cành Thông Mùa Đông 2 Bên Trống */}
      {activeMode === 'snow' && (
        <>
          {/* Cảnh quan 2 bên: Cành thông mùa đông phủ tuyết ở rìa trái & rìa phải */}
          <div className="absolute inset-y-0 left-0 w-64 pointer-events-none opacity-40 dark:opacity-30 flex items-center justify-start pl-4">
            <svg
              viewBox="0 0 200 600"
              className="w-[300px] h-[550px] text-slate-200/80 dark:text-slate-700/80 filter drop-shadow-sm"
            >
              <path
                d="M 0 100 L 90 150 L 30 160 L 110 220 L 40 230 L 130 300 L 0 350 Z"
                fill="currentColor"
              />
              <circle cx="90" cy="150" r="8" fill="#ffffff" opacity="0.9" />
              <circle cx="110" cy="220" r="10" fill="#ffffff" opacity="0.9" />
              <circle cx="130" cy="300" r="12" fill="#ffffff" opacity="0.9" />
            </svg>
          </div>
          <div className="absolute inset-y-0 right-0 w-64 pointer-events-none opacity-40 dark:opacity-30 flex items-center justify-end pr-4">
            <svg
              viewBox="0 0 200 600"
              className="w-[300px] h-[550px] text-slate-200/80 dark:text-slate-700/80 filter drop-shadow-sm transform scale-x-[-1]"
            >
              <path
                d="M 0 100 L 90 150 L 30 160 L 110 220 L 40 230 L 130 300 L 0 350 Z"
                fill="currentColor"
              />
              <circle cx="90" cy="150" r="8" fill="#ffffff" opacity="0.9" />
              <circle cx="110" cy="220" r="10" fill="#ffffff" opacity="0.9" />
              <circle cx="130" cy="300" r="12" fill="#ffffff" opacity="0.9" />
            </svg>
          </div>
        </>
      )}

      {/* 5. Mảng Mây Đen khi Mưa / Giông bão */}
      {(activeMode === 'rain' ||
        activeMode === 'drizzle' ||
        activeMode === 'thunderstorm') && (
        <div className="absolute top-0 left-0 right-0 h-52 bg-gradient-to-b from-slate-900/45 via-slate-800/25 to-transparent pointer-events-none" />
      )}

      {/* 6. Mảng Giọt Nước Đọng Ướt Giấy Lịch (Water Droplets) khi trời mưa */}
      {(activeMode === 'rain' ||
        activeMode === 'thunderstorm' ||
        activeMode === 'drizzle') && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Giọt nước 1 */}
          <div className="absolute top-[28%] left-[22%] w-3.5 h-3.5 rounded-full bg-gradient-to-br from-white/80 to-transparent border border-white/70 shadow-[inset_0_1px_3px_rgba(255,255,255,0.95),0_3px_6px_rgba(0,0,0,0.2)] backdrop-blur-[1px] opacity-90" />
          {/* Giọt nước 2 */}
          <div className="absolute top-[32%] left-[23.5%] w-2.5 h-2.5 rounded-full bg-gradient-to-br from-white/80 to-transparent border border-white/70 shadow-[inset_0_1px_2px_rgba(255,255,255,0.95),0_2px_4px_rgba(0,0,0,0.2)] backdrop-blur-[1px] opacity-85" />
          {/* Giọt nước 3 */}
          <div className="absolute top-[65%] left-[58%] w-4 h-4 rounded-full bg-gradient-to-br from-white/80 to-transparent border border-white/70 shadow-[inset_0_1px_3px_rgba(255,255,255,0.95),0_3px_6px_rgba(0,0,0,0.2)] backdrop-blur-[1px] opacity-90" />
          {/* Vệt loang ẩm nhẹ góc dưới */}
          <div className="absolute bottom-[10%] left-[18%] w-56 h-36 bg-sky-900/10 dark:bg-sky-400/10 rounded-full blur-2xl" />
        </div>
      )}
    </div>
  )
}
