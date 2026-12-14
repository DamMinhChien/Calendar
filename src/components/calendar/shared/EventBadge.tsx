import React from 'react'
import type { CalendarEventResult } from '../../../lib/events/types'

interface EventBadgeProps {
  event: CalendarEventResult
  onClick?: () => void
  size?: 'sm' | 'md'
}

export const EventBadge: React.FC<EventBadgeProps> = ({
  event,
  onClick,
  size = 'md',
}) => {
  const isSm = size === 'sm'

  const colorClasses = event.isOffDay
    ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30 hover:bg-rose-500/25'
    : event.category === 'vn_lunar'
      ? 'bg-amber-500/15 text-amber-800 dark:text-amber-200 border-amber-500/30 hover:bg-amber-500/25'
      : event.category === 'international'
        ? 'bg-blue-500/15 text-blue-800 dark:text-blue-200 border-blue-500/30 hover:bg-blue-500/25'
        : 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border-emerald-500/30 hover:bg-emerald-500/25'

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-xl border font-semibold transition-all ${colorClasses} ${
        onClick ? 'cursor-pointer' : ''
      } ${isSm ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1.5 text-xs'}`}
      title={event.description || event.name}
    >
      <span
        className={`material-symbols-outlined ${isSm ? 'text-[13px]' : 'text-[15px]'}`}
      >
        {event.isOffDay ? 'verified' : 'star'}
      </span>
      <span className="truncate">{event.name}</span>
    </div>
  )
}
