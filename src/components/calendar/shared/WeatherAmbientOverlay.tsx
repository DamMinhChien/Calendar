import React, { useEffect, useRef, useState } from 'react'
import { type DayWeatherData } from '../../../lib/weather/openMeteo'

export type WeatherMode =
  | 'auto'
  | 'sunny'
  | 'rain'
  | 'thunderstorm'
  | 'snow'
  | 'fog'

interface WeatherAmbientOverlayProps {
  weather: DayWeatherData | null
  overrideMode?: WeatherMode // Chế độ test demo (Nắng / Mưa / Giông sét / Tuyết)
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
    if (code >= 51 && code <= 82) return 'rain'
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

    // Khởi tạo hệ thống hạt vật lý
    let raindrops: {
      x: number
      y: number
      vx: number
      vy: number
      len: number
      alpha: number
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

    // Tăng mật độ hạt cho hiệu ứng sinh động, sắc nét
    if (activeMode === 'rain' || activeMode === 'thunderstorm') {
      raindrops = Array.from(
        { length: activeMode === 'thunderstorm' ? 110 : 80 },
        () => ({
          x: Math.random() * (width + 200) - 100,
          y: Math.random() * height,
          vx: -2 - Math.random() * 2.5,
          vy: 14 + Math.random() * 9,
          len: 14 + Math.random() * 12,
          alpha: 0.4 + Math.random() * 0.5,
        }),
      )
    } else if (activeMode === 'snow') {
      snowflakes = Array.from({ length: 70 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 1.8 + Math.random() * 4,
        vy: 0.8 + Math.random() * 1.8,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.015 + Math.random() * 0.03,
        alpha: 0.6 + Math.random() * 0.4,
      }))
    } else if (activeMode === 'sunny') {
      sunDusts = Array.from({ length: 40 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.5 + Math.random() * 2.8,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        alpha: 0.25 + Math.random() * 0.55,
        pulse: Math.random() * Math.PI,
      }))
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height)

      // Lấy vị trí BoundingBox thực tế của Khối Lịch Để Bàn (.vn-card)
      const cardEl = document.querySelector('.vn-card')
      const cardRect = cardEl ? cardEl.getBoundingClientRect() : null

      // --- 1. RENDER MƯA & VA CHẠM TÓE NƯỚC (RAIN & SPLASH) ---
      if (activeMode === 'rain' || activeMode === 'thunderstorm') {
        for (const p of raindrops) {
          ctx.strokeStyle =
            activeMode === 'thunderstorm'
              ? `rgba(186, 230, 253, ${p.alpha})`
              : `rgba(125, 211, 252, ${p.alpha})`
          ctx.lineWidth = 1.8
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(p.x + p.vx, p.y + p.len)
          ctx.stroke()

          p.x += p.vx
          p.y += p.vy

          // Kiểm tra va chạm với cạnh trên của Khối Lịch Để Bàn
          if (
            cardRect &&
            p.y + p.len >= cardRect.top &&
            p.y + p.len <= cardRect.top + 16 &&
            p.x >= cardRect.left &&
            p.x <= cardRect.right
          ) {
            // Bắn tóe 3-5 hạt nước nhỏ (Micro splash particles)
            for (let k = 0; k < 4; k++) {
              splashes.push({
                x: p.x,
                y: cardRect.top,
                vx: (Math.random() - 0.5) * 5,
                vy: -2 - Math.random() * 3,
                life: 0,
                maxLife: 12 + Math.random() * 8,
                size: 1 + Math.random() * 1.5,
              })
            }
            p.y = -20
            p.x = Math.random() * (width + 200) - 100
          } else if (p.y > height) {
            p.y = -20
            p.x = Math.random() * (width + 200) - 100
          }
        }

        // Render Hạt Nước Bắn Tóe Sinh Động (Splashes)
        for (let i = splashes.length - 1; i >= 0; i--) {
          const s = splashes[i]
          s.x += s.vx
          s.y += s.vy
          s.vy += 0.35 // Trọng lực nảy nước
          s.life++

          const alpha = (1 - s.life / s.maxLife) * 0.85
          ctx.fillStyle = `rgba(186, 230, 253, ${alpha})`
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2)
          ctx.fill()

          if (s.life >= s.maxLife) {
            splashes.splice(i, 1)
          }
        }
      }

      // --- 2. RENDER TUYẾT RƠI & ĐỌNG MÉP LỊCH (SNOW) ---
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
          d.pulse += 0.03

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
        currentX += (Math.random() - 0.5) * 120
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

      {/* 1. Hiệu ứng Chớp Sét Toàn Màn Hình & Tia Sét SVG Đánh Sắc Nét */}
      {lightningFlash && (
        <>
          <div className="absolute inset-0 bg-sky-100/35 dark:bg-sky-200/40 backdrop-brightness-150 transition-opacity duration-75" />
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <path
              d={lightningPath}
              fill="none"
              stroke="#ffffff"
              strokeWidth="3.5"
              strokeLinecap="round"
              className="filter drop-shadow-[0_0_12px_rgba(56,189,248,0.9)]"
            />
          </svg>
        </>
      )}

      {/* 2. Hiệu ứng Tia Nắng Rực Rỡ & Mặt Trời Chiếu Chéo (God Rays / Sunburst) */}
      {activeMode === 'sunny' && (
        <>
          <div
            className="absolute -top-40 -right-40 w-[750px] h-[750px] rounded-full pointer-events-none opacity-50 mix-blend-screen animate-spin-slow"
            style={{
              background:
                'conic-gradient(from 0deg, rgba(254,240,138,0.45) 0deg, transparent 25deg, rgba(254,240,138,0.3) 50deg, transparent 75deg, rgba(254,240,138,0.35) 120deg, transparent 150deg, rgba(254,240,138,0.4) 210deg, transparent 270deg)',
              animationDuration: '80s',
            }}
          />
          <div className="absolute top-4 right-6 w-32 h-32 rounded-full bg-amber-200/40 blur-3xl pointer-events-none" />
        </>
      )}

      {/* 3. Mây trôi & Sương mù lững lờ */}
      {(activeMode === 'rain' ||
        activeMode === 'thunderstorm' ||
        activeMode === 'fog') && (
        <div className="absolute top-0 left-0 right-0 h-48 bg-gradient-to-b from-slate-900/40 via-slate-800/20 to-transparent pointer-events-none" />
      )}

      {/* 4. Mảng Giọt Nước Đọng Ướt Giấy Lịch (Water Droplets) khi trời mưa */}
      {(activeMode === 'rain' || activeMode === 'thunderstorm') && (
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
