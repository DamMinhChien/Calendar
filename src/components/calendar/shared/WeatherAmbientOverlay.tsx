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

  // Tự động chuyển giao diện sang Dark Mode khi trời mưa rào / giông bão / tuyết để đồng bộ bầu trời
  useEffect(() => {
    if (
      activeMode === 'rain' ||
      activeMode === 'thunderstorm' ||
      activeMode === 'snow'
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

    const count = wmoOverlayConfig?.particleCount ?? 45
    const speedMult = wmoOverlayConfig?.speedMultiplier ?? 1.0
    const customDropLen = wmoOverlayConfig?.dropLength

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

      const cardEl = document.querySelector('.vn-card')
      const cardRect = cardEl ? cardEl.getBoundingClientRect() : null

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

        for (let i = splashes.length - 1; i >= 0; i--) {
          const s = splashes[i]
          s.x += s.vx
          s.y += s.vy
          s.vy += 0.38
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
            h.vy = -h.vy * 0.35
            h.vx = (Math.random() - 0.5) * 6
          } else if (h.y > height) {
            h.y = -20
            h.x = Math.random() * width
            h.vy = (18 + Math.random() * 8) * speedMult
          }
        }
      }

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

  const snowBankHeight = Math.round(3 + accumulationProgress * 22)
  const rainPuddleHeight = Math.round(2 + accumulationProgress * 16)

  return (
    <div
      className="fixed inset-0 pointer-events-none z-40 overflow-hidden select-none"
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* 1. GIÔNG SÉT & MƯA ĐÁ */}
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

      {/* 2. TRỜI NẮNG (SUNNY) */}
      {activeMode === 'sunny' && (
        <>
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-gradient-to-br from-amber-300/60 via-yellow-200/40 to-transparent blur-2xl pointer-events-none" />
          <div
            className="absolute -top-48 -right-48 w-[850px] h-[850px] rounded-full pointer-events-none opacity-60 mix-blend-screen animate-spin-slow"
            style={{
              background:
                'conic-gradient(from 0deg, rgba(254,240,138,0.55) 0deg, transparent 25deg, rgba(254,240,138,0.35) 50deg, transparent 75deg, rgba(254,240,138,0.4) 120deg, transparent 150deg, rgba(254,240,138,0.45) 210deg, transparent 270deg)',
              animationDuration: '75s',
            }}
          />
          {/* Cảnh quan 2 bên: Hướng dương bên trái, cành lá bên phải */}
          <div className="absolute bottom-6 left-6 hidden lg:flex items-center gap-2 opacity-85 filter drop-shadow-md">
            <span
              className="text-4xl animate-bounce"
              style={{ animationDuration: '3s' }}
            >
              🌻
            </span>
          </div>
          <div className="absolute bottom-6 right-6 hidden lg:flex items-center gap-2 opacity-80 filter drop-shadow-md">
            <span
              className="text-4xl animate-pulse"
              style={{ animationDuration: '4s' }}
            >
              🌿
            </span>
          </div>
        </>
      )}

      {/* 2.1 TRỜI MÂY (CLOUDY) */}
      {activeMode === 'cloudy' && (
        <>
          <div
            className="absolute top-0 left-0 right-0 h-44 bg-gradient-to-b from-slate-500/25 via-slate-400/10 to-transparent pointer-events-none animate-pulse"
            style={{ animationDuration: '5s' }}
          />
          <div className="absolute bottom-6 left-6 hidden lg:flex items-center gap-2 opacity-80 filter drop-shadow-md">
            <span className="text-4xl">🌥️</span>
          </div>
          <div className="absolute bottom-6 right-6 hidden lg:flex items-center gap-2 opacity-80 filter drop-shadow-md">
            <span className="text-4xl">🍃</span>
          </div>
        </>
      )}

      {/* 3. TRỜI TUYẾT (SNOW) */}
      {activeMode === 'snow' && (
        <>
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
          {/* Cảnh quan 2 bên: Người tuyết bên trái, cây thông bên phải */}
          <div className="absolute bottom-7 left-8 hidden lg:flex flex-col items-center opacity-95 filter drop-shadow-lg z-50">
            <span
              className="text-5xl transform -rotate-6 animate-pulse"
              style={{ animationDuration: '4s' }}
            >
              ⛄
            </span>
          </div>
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

      {/* 4. MƯA / GIÔNG BÃO / MƯA PHÙN (RAIN / THUNDERSTORM / DRIZZLE) */}
      {(activeMode === 'rain' ||
        activeMode === 'thunderstorm' ||
        activeMode === 'drizzle') && (
        <>
          <div
            className="absolute bottom-0 left-0 right-0 border-t border-sky-300/40 backdrop-blur-[1px] pointer-events-none z-50 transition-all duration-300"
            style={{
              height: `${rainPuddleHeight}px`,
              background: `linear-gradient(to top, rgba(56, 189, 248, ${0.15 + accumulationProgress * 0.25}), rgba(125, 211, 252, ${0.05 + accumulationProgress * 0.1}), transparent)`,
              opacity: 0.4 + accumulationProgress * 0.55,
            }}
          />
          {/* Cảnh quan 2 bên: Ô che mưa bên trái, ếch con hoặc lá sen bên phải */}
          <div className="absolute bottom-6 left-8 hidden lg:flex items-center gap-2 opacity-90 filter drop-shadow-md z-50">
            <span className="text-4xl transform -rotate-12">☂️</span>
            <span
              className="text-2xl animate-bounce"
              style={{ animationDuration: '2s' }}
            >
              🐸
            </span>
          </div>
          <div className="absolute bottom-6 right-8 hidden lg:flex items-center gap-2 opacity-85 filter drop-shadow-md z-50">
            <span className="text-3xl">🌿</span>
          </div>
          <div className="absolute top-0 left-0 right-0 h-52 bg-gradient-to-b from-slate-900/45 via-slate-800/25 to-transparent pointer-events-none" />
        </>
      )}

      {/* 5. SƯƠNG MÙ (FOG) */}
      {activeMode === 'fog' && (
        <>
          <div className="absolute inset-0 bg-slate-300/20 dark:bg-slate-700/25 backdrop-blur-[1.5px] pointer-events-none" />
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
