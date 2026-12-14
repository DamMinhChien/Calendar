export function VietnamFlag({
  className = 'w-5 h-3.5 rounded-[2px] overflow-hidden shadow-sm',
}: {
  className?: string
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 30 20"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="30" height="20" fill="#DA251D" />
      <polygon
        fill="#FFFF00"
        points="15,4 16.47,8.53 21.23,8.53 17.38,11.33 18.85,15.86 15,13.06 11.15,15.86 12.62,11.33 8.77,8.53 13.53,8.53"
      />
    </svg>
  )
}

export function USFlag({
  className = 'w-5 h-3.5 rounded-[2px] overflow-hidden shadow-sm',
}: {
  className?: string
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 30 20"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="30" height="20" fill="#B22234" />
      <rect y="1.54" width="30" height="1.54" fill="#FFFFFF" />
      <rect y="4.62" width="30" height="1.54" fill="#FFFFFF" />
      <rect y="7.69" width="30" height="1.54" fill="#FFFFFF" />
      <rect y="10.77" width="30" height="1.54" fill="#FFFFFF" />
      <rect y="13.85" width="30" height="1.54" fill="#FFFFFF" />
      <rect y="16.92" width="30" height="1.54" fill="#FFFFFF" />
      <rect width="12" height="10.77" fill="#3C3B6E" />
      <circle cx="2" cy="2" r="0.6" fill="#FFFFFF" />
      <circle cx="6" cy="2" r="0.6" fill="#FFFFFF" />
      <circle cx="10" cy="2" r="0.6" fill="#FFFFFF" />
      <circle cx="4" cy="4.2" r="0.6" fill="#FFFFFF" />
      <circle cx="8" cy="4.2" r="0.6" fill="#FFFFFF" />
      <circle cx="2" cy="6.4" r="0.6" fill="#FFFFFF" />
      <circle cx="6" cy="6.4" r="0.6" fill="#FFFFFF" />
      <circle cx="10" cy="6.4" r="0.6" fill="#FFFFFF" />
      <circle cx="4" cy="8.6" r="0.6" fill="#FFFFFF" />
      <circle cx="8" cy="8.6" r="0.6" fill="#FFFFFF" />
    </svg>
  )
}
