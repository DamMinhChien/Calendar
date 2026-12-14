import React from 'react'
import { getStickerForDateInfo } from '../../../lib/events/specialDayStickers'
import type { CalendarEventResult } from '../../../lib/events/resolver'
import type { LunarDateInfo } from '../../../lib/lunarCalendar'

interface CellBackgroundPatternProps {
  info?: LunarDateInfo
  primaryEvent?: CalendarEventResult | null
  eventId?: string
}

export const CellBackgroundPattern: React.FC<CellBackgroundPatternProps> = ({
  info,
  primaryEvent,
}) => {
  if (!info) return null

  const sticker = getStickerForDateInfo(
    info.solarMonth,
    info.solarDay,
    info.lunarMonth,
    info.lunarDay,
    primaryEvent?.icon,
    primaryEvent?.name,
  )

  if (!sticker) return null

  const rotateDeg = sticker.rotate ?? 0
  const sizePx = sticker.size ?? 38

  return (
    <div
      className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none flex items-center justify-center transition-all"
      aria-hidden="true"
    >
      <div
        className="transform transition-transform hover:scale-105"
        style={{
          transform: `rotate(${rotateDeg}deg)`,
          filter: 'drop-shadow(0 2px 5px rgba(0, 0, 0, 0.22))',
          opacity: 0.88,
        }}
      >
        {sticker.image ? (
          <img
            src={sticker.image}
            alt={sticker.alt}
            style={{ width: sizePx, height: sizePx }}
            className="object-contain"
          />
        ) : (
          <span
            style={{ fontSize: sizePx }}
            className="leading-none select-none block filter drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)] dark:drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
          >
            {sticker.emoji}
          </span>
        )}
      </div>
    </div>
  )
}
