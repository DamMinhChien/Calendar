import React from 'react'

interface WashiTapeProps {
  className?: string
  text?: string
}

export const WashiTape: React.FC<WashiTapeProps> = ({
  className = '',
  text,
}) => {
  return (
    <div
      className={`relative h-6 px-4 bg-amber-100/75 dark:bg-amber-950/60 backdrop-blur-xs border-t border-b border-amber-300/40 dark:border-amber-700/30 text-[11px] font-bold text-amber-900 dark:text-amber-200 flex items-center justify-center shadow-[0_2px_4px_rgba(0,0,0,0.06)] select-none pointer-events-none ${className}`}
      style={{
        clipPath:
          'polygon(0% 15%, 4% 0%, 8% 20%, 12% 0%, 16% 15%, 20% 0%, 100% 0%, 96% 15%, 92% 0%, 88% 20%, 84% 0%, 80% 15%, 0% 15%)',
      }}
    >
      {text && (
        <span className="opacity-80 tracking-wide uppercase">{text}</span>
      )}
    </div>
  )
}
