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

  // Canvas Vật lý Hạt 60fps (Collision với cạnh trên của Lịch Để Bàn)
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

    // Bổ sung hạt va chạm & mưa / tuyết
    let raindrops: {
      x: number
      y: number
      vx: number
      vy: number
      len: number
    }[] = []
    let splashes: {
      x: number
      y: number
      vx: number
      vy: number
      life: number
      maxLife: number
    }[] = []
    let snowflakes: {
      x: number
      y: number
      radius: number
      vy: number
      sway: number
      swaySpeed: number
    }[] = []
    let sunDusts: {
      x: number
      y: number
      r: number
      vx: number
      vy: number
      alpha: number
    }[] = []

    // Khởi tạo hạt
    if (activeMode === 'rain' || activeMode === 'thunderstorm') {
      raindrops = Array.from(
        { length: activeMode === 'thunderstorm' ? 90 : 65 },
        () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: -1.5 - Math.random() * 2,
          vy: 12 + Math.random() * 8,
          len: 12 + Math.random() * 10,
        }),
      )
    } else if (activeMode === 'snow') {
      snowflakes = Array.from({ length: 55 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 2 + Math.random() * 3.5,
        vy: 1 + Math.random() * 1.5,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.02 + Math.random() * 0.03,
      }))
    } else if (activeMode === 'sunny') {
      sunDusts = Array.from({ length: 30 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.5 + Math.random() * 2,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        alpha: 0.2 + Math.random() * 0.5,
      }))
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height)

      // Lấy vị trí BoundingBox thực tế của Khối Lịch Để Bàn (.vn-card)
      const cardEl = document.querySelector('.vn-card')
      const cardRect = cardEl ? cardEl.getBoundingClientRect() : null

      // --- 1. RENDER MƯA & VA CHẠM TÓE NƯỚC (RAIN & SPLASH) ---
      if (activeMode === 'rain' || activeMode === 'thunderstorm') {
        ctx.strokeStyle =
          activeMode === 'thunderstorm'
            ? 'rgba(186, 230, 253, 0.65)'
            : 'rgba(125, 211, 252, 0.55)'
        ctx.lineWidth = 1.6

        for (const p of raindrops) {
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
            p.y + p.len <= cardRect.top + 15 &&
            p.x >= cardRect.left &&
            p.x <= cardRect.right
          ) {
            // Bắn tóe 2-3 hạt nước nhỏ (Micro splash particles)
            for (let k = 0; k < 3; k++) {
              splashes.push({
                x: p.x,
                y: cardRect.top,
                vx: (Math.random() - 0.5) * 4,
                vy: -1.5 - Math.random() * 2.5,
                life: 0,
                maxLife: 10 + Math.random() * 8,
              })
            }
            p.y = -20
            p.x = Math.random() * width
          } else if (p.y > height) {
            p.y = -20
            p.x = Math.random() * width
          }
        }

        // Render Hạt Nước Bắn Tóe (Splashes)
        for (let i = splashes.length - 1; i >= 0; i--) {
          const s = splashes[i]
          s.x += s.vx
          s.y += s.vy
          s.vy += 0.3 // Trọng lực
          s.life++

          const alpha = 1 - s.life / s.maxLife
          ctx.fillStyle = `rgba(186, 230, 253, ${alpha * 0.7})`
          ctx.beginPath()
          ctx.arc(s.x, s.y, 1.2, 0, Math.PI * 2)
          ctx.fill()

          if (s.life >= s.maxLife) {
            splashes.splice(i, 1)
          }
        }
      }

      // --- 2. RENDER TUYẾT RƠI & ĐỌNG MÉP LỊCH (SNOW) ---
      if (activeMode === 'snow') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'

        for (const s of snowflakes) {
          s.sway += s.swaySpeed
          s.x += Math.sin(s.sway) * 0.8
          s.y += s.vy

          ctx.beginPath()
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2)
          ctx.fill()

          if (s.y > height) {
            s.y = -10
            s.x = Math.random() * width
          }
        }
      }

      // --- 3. RENDER HẠT BỤI NẮNG VÀNG (SUN DUST) ---
      if (activeMode === 'sunny') {
        for (const d of sunDusts) {
          d.x += d.vx
          d.y += d.vy

          if (d.x < 0 || d.x > width) d.vx *= -1
          if (d.y < 0 || d.y > height) d.vy *= -1

          ctx.fillStyle = `rgba(253, 224, 71, ${d.alpha * 0.5})`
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

  // Hiệu ứng Giông sét ngẫu nhiên mỗi 8 - 14 giây khi mode = "thunderstorm"
  useEffect(() => {
    if (activeMode !== 'thunderstorm') {
      setLightningFlash(false)
      return
    }

    const interval = setInterval(() => {
      // 30% xác suất tạo sét chớp sáng 150ms
      if (Math.random() < 0.6) {
        setLightningFlash(true)
        setTimeout(() => setLightningFlash(false), 140)
      }
    }, 9000)

    return () => clearInterval(interval)
  }, [activeMode])

  return (
    <div
      className="fixed inset-0 pointer-events-none z-40 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Canvas Hạt 60fps toàn màn hình */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* 1. Hiệu ứng Chớp Sét Toàn Màn Hình (Screen Flash) */}
      {lightningFlash && (
        <div className="absolute inset-0 bg-white/20 dark:bg-sky-200/25 backdrop-brightness-150 transition-opacity duration-75" />
      )}

      {/* 2. Hiệu ứng Tia Nắng Ấm (God Rays / Sunbeams) khi trời nắng */}
      {activeMode === 'sunny' && (
        <div
          className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full pointer-events-none opacity-40 mix-blend-screen animate-spin-slow"
          style={{
            background:
              'conic-gradient(from 0deg, rgba(254,240,138,0.3) 0deg, transparent 30deg, rgba(254,240,138,0.2) 60deg, transparent 90deg, rgba(254,240,138,0.25) 150deg, transparent 180deg, rgba(254,240,138,0.3) 240deg, transparent 300deg)',
            animationDuration: '90s',
          }}
        />
      )}

      {/* 3. Mây trôi khi trời mưa / giông bão */}
      {(activeMode === 'rain' ||
        activeMode === 'thunderstorm' ||
        activeMode === 'fog') && (
        <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-slate-900/30 via-slate-800/15 to-transparent pointer-events-none" />
      )}

      {/* 4. Mảng Giọt Nước Đọng Ướt Giấy Lịch (Water Droplets) khi trời mưa */}
      {(activeMode === 'rain' || activeMode === 'thunderstorm') && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Giọt nước 1 */}
          <div className="absolute top-[28%] left-[22%] w-3 h-3 rounded-full bg-gradient-to-br from-white/70 to-transparent border border-white/60 shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_2px_4px_rgba(0,0,0,0.15)] backdrop-blur-[1px] opacity-80" />
          {/* Giọt nước 2 */}
          <div className="absolute top-[32%] left-[23.5%] w-2 h-2 rounded-full bg-gradient-to-br from-white/70 to-transparent border border-white/60 shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_2px_4px_rgba(0,0,0,0.15)] backdrop-blur-[1px] opacity-75" />
          {/* Giọt nước 3 */}
          <div className="absolute top-[65%] left-[58%] w-3.5 h-3.5 rounded-full bg-gradient-to-br from-white/70 to-transparent border border-white/60 shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_2px_4px_rgba(0,0,0,0.15)] backdrop-blur-[1px] opacity-85" />
          {/* Vệt loang ẩm nhẹ góc dưới */}
          <div className="absolute bottom-[10%] left-[18%] w-48 h-32 bg-sky-900/5 dark:bg-sky-400/5 rounded-full blur-xl" />
        </div>
      )}
    </div>
  )
}
