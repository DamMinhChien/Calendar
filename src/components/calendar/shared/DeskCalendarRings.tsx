import React from 'react'

interface DeskCalendarRingsProps {
  ringCount?: number
  className?: string
}

export const DeskCalendarRings: React.FC<DeskCalendarRingsProps> = ({
  ringCount = 10,
  className = '',
}) => {
  return (
    <div
      className={`relative w-full h-6 flex items-center justify-between px-4 sm:px-8 -mb-3 z-30 pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {Array.from({ length: ringCount }).map((_, i) => (
        <div
          key={i}
          className={`relative flex items-center justify-center ${
            i >= 7 ? 'hidden sm:flex' : ''
          }`}
        >
          {/* Lỗ đục giấy đôi mỏng mờ (#0f3d26) */}
          <div className="flex items-center gap-1">
            <div className="w-2 h-2.5 rounded-full bg-[#0d2e1c] dark:bg-[#07190f] shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)] border border-black/20" />
            <div className="w-2 h-2.5 rounded-full bg-[#0d2e1c] dark:bg-[#07190f] shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)] border border-black/20" />
          </div>

          {/* Lò xo kép thanh mảnh màu bạc nhạt thanh thoát (#D1D5DB / #9CA3AF) */}
          <div className="absolute -top-1.5 flex items-center gap-1">
            <svg
              width="8"
              height="18"
              viewBox="0 0 8 18"
              fill="none"
              className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.22)]"
            >
              <path
                d="M 1.5 1.5 C 7 1.5, 7 16.5, 3 16.5 C 0.5 16.5, 1 1.5, 4 1.5"
                stroke="url(#silverGrad)"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient
                  id="silverGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="35%" stopColor="#e5e7eb" />
                  <stop offset="70%" stopColor="#9ca3af" />
                  <stop offset="100%" stopColor="#4b5563" />
                </linearGradient>
              </defs>
            </svg>

            <svg
              width="8"
              height="18"
              viewBox="0 0 8 18"
              fill="none"
              className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.22)]"
            >
              <path
                d="M 1.5 1.5 C 7 1.5, 7 16.5, 3 16.5 C 0.5 16.5, 1 1.5, 4 1.5"
                stroke="url(#silverGrad2)"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient
                  id="silverGrad2"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="35%" stopColor="#e5e7eb" />
                  <stop offset="70%" stopColor="#9ca3af" />
                  <stop offset="100%" stopColor="#4b5563" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
      ))}
    </div>
  )
}
