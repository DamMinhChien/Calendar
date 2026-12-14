import React from 'react'

interface DeskCalendarRingsProps {
  ringCount?: number
  className?: string
}

export const DeskCalendarRings: React.FC<DeskCalendarRingsProps> = ({
  ringCount = 9,
  className = '',
}) => {
  return (
    <div
      className={`relative w-full h-10 flex items-center justify-between px-7 -mb-5 z-30 pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {Array.from({ length: ringCount }).map((_, i) => (
        <div key={i} className="relative flex items-center justify-center">
          {/* Lỗ đục giấy đôi tối màu (#0f3d26) */}
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-3.5 rounded-full bg-[#0f3d26] dark:bg-[#081e13] shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.8)] border border-black/30" />
            <div className="w-2.5 h-3.5 rounded-full bg-[#0f3d26] dark:bg-[#081e13] shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.8)] border border-black/30" />
          </div>

          {/* Lò xo kép kim loại đôi (Twin-wire metal loops) có ánh kim và đổ bóng */}
          <div className="absolute -top-2.5 flex items-center gap-1.5">
            <svg
              width="10"
              height="26"
              viewBox="0 0 10 26"
              fill="none"
              className="drop-shadow-[0_3px_4px_rgba(0,0,0,0.35)]"
            >
              <path
                d="M 2 2 C 9 2, 9 24, 4 24 C 0 24, 1 2, 5 2"
                stroke="url(#twinWireGrad)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient
                  id="twinWireGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="30%" stopColor="#e2e8f0" />
                  <stop offset="65%" stopColor="#94a3b8" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>
              </defs>
            </svg>

            <svg
              width="10"
              height="26"
              viewBox="0 0 10 26"
              fill="none"
              className="drop-shadow-[0_3px_4px_rgba(0,0,0,0.35)]"
            >
              <path
                d="M 2 2 C 9 2, 9 24, 4 24 C 0 24, 1 2, 5 2"
                stroke="url(#twinWireGrad2)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient
                  id="twinWireGrad2"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="30%" stopColor="#e2e8f0" />
                  <stop offset="65%" stopColor="#94a3b8" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
      ))}
    </div>
  )
}
