export interface SpecialStickerConfig {
  image?: string // Đường dẫn ảnh tĩnh (vd: '/stickers/santa.png', '.webp', '.svg')
  emoji?: string // Vector/Emoji fallback sắc nét
  alt: string
  size?: number // Kích thước sticker (mặc định 38px)
  position?: 'center' | 'bottom-right' | 'center-right'
  rotate?: number // Góc nghiêng dán sticker (-10deg đến 10deg)
}

/**
 * Từ điển Cấu hình Sticker / Minh họa bài bản cho các ngày lễ đặc biệt
 * - Key Dương Lịch: 'MM-DD' (vd: '12-25', '02-22')
 * - Key Âm Lịch: 'lunar-MM-DD' (vd: 'lunar-01-01', 'lunar-08-15')
 */
export const SPECIAL_DAY_STICKERS: Record<string, SpecialStickerConfig> = {
  // --- DƯƠNG LỊCH ---
  '01-01': { emoji: '🎆', alt: 'Tết Dương lịch', rotate: -4, size: 38 },
  '02-03': { emoji: '🚩', alt: 'Thành lập Đảng', rotate: 3, size: 36 },
  '02-14': { emoji: '💝', alt: 'Lễ Tình nhân Valentine', rotate: 6, size: 38 },
  '02-22': {
    emoji: '🎂',
    alt: 'Sinh nhật Đàm Minh Chiến',
    rotate: -6,
    size: 40,
  },
  '02-27': { emoji: '🩺', alt: 'Thầy thuốc Việt Nam', rotate: 4, size: 36 },
  '03-03': { emoji: '🛡️', alt: 'Bộ đội Biên phòng', rotate: -3, size: 36 },
  '03-08': { emoji: '💐', alt: 'Quốc tế Phụ nữ', rotate: 4, size: 38 },
  '03-20': { emoji: '😊', alt: 'Quốc tế Hạnh phúc', rotate: 5, size: 38 },
  '03-26': { emoji: '🚩', alt: 'Thành lập Đoàn', rotate: -4, size: 36 },
  '03-27': { emoji: '⚽', alt: 'Thể thao Việt Nam', rotate: 3, size: 36 },
  '04-21': { emoji: '📚', alt: 'Ngày Sách Việt Nam', rotate: -5, size: 36 },
  '04-22': { emoji: '🌍', alt: 'Ngày Trái Đất', rotate: 4, size: 38 },
  '04-30': { emoji: '🇻🇳', alt: 'Giải phóng miền Nam', rotate: -3, size: 40 },
  '05-01': { emoji: '🛠️', alt: 'Quốc tế Lao động', rotate: 5, size: 38 },
  '05-07': {
    emoji: '🎖️',
    alt: 'Chiến thắng Điện Biên Phủ',
    rotate: -4,
    size: 38,
  },
  '05-19': { emoji: '🌟', alt: 'Sinh nhật Bác Hồ', rotate: 3, size: 38 },
  '06-01': { emoji: '🎈', alt: 'Quốc tế Thiếu nhi', rotate: -5, size: 38 },
  '06-05': { emoji: '🌱', alt: 'Môi trường Thế giới', rotate: 4, size: 36 },
  '06-21': { emoji: '📰', alt: 'Báo chí Cách mạng', rotate: -3, size: 36 },
  '06-28': { emoji: '🏠', alt: 'Gia đình Việt Nam', rotate: 4, size: 36 },
  '07-27': { emoji: '🕯️', alt: 'Thương binh Liệt sĩ', rotate: -3, size: 36 },
  '08-19': { emoji: '⭐', alt: 'Cách mạng Tháng 8', rotate: 4, size: 38 },
  '09-02': { emoji: '🇻🇳', alt: 'Quốc khánh Việt Nam', rotate: 4, size: 40 },
  '10-10': { emoji: '🏙️', alt: 'Giải phóng Thủ đô', rotate: -4, size: 38 },
  '10-20': { emoji: '🌹', alt: 'Ngày Phụ nữ Việt Nam', rotate: -5, size: 38 },
  '10-31': { emoji: '🎃', alt: 'Lễ hội Halloween', rotate: 8, size: 40 },
  '11-01': {
    emoji: '🥜',
    alt: 'Bắt đầu No Nut November (NNN)',
    rotate: 4,
    size: 38,
  },
  '11-19': {
    emoji: '🚽',
    alt: 'Ngày Bồn cầu Thế giới (World Toilet Day)',
    rotate: 6,
    size: 40,
  },
  '11-20': { emoji: '🎓', alt: 'Ngày Nhà giáo Việt Nam', rotate: -4, size: 38 },
  '12-01': {
    emoji: '💥',
    alt: 'Bắt đầu Destroy Dick December (DDD)',
    rotate: 5,
    size: 38,
  },
  '12-19': { emoji: '✊', alt: 'Toàn quốc kháng chiến', rotate: 3, size: 36 },
  '12-22': {
    emoji: '🎖️',
    alt: 'Thành lập Quân đội Nhân dân',
    rotate: -4,
    size: 38,
  },
  '12-24': { emoji: '🎄', alt: 'Đêm Giáng Sinh', rotate: -5, size: 38 },
  '12-25': { emoji: '🎅', alt: 'Lễ Giáng sinh (Noel)', rotate: 5, size: 42 },
  '12-31': { emoji: '🎆', alt: 'Đêm Giao Thừa DL', rotate: -3, size: 38 },

  // --- ÂM LỊCH ---
  'lunar-01-01': {
    emoji: '🧧',
    alt: 'Tết Nguyên Đán Mùng 1',
    rotate: -6,
    size: 42,
  },
  'lunar-01-02': {
    emoji: '🌸',
    alt: 'Tết Nguyên Đán Mùng 2',
    rotate: 5,
    size: 38,
  },
  'lunar-01-03': {
    emoji: '🌼',
    alt: 'Tết Nguyên Đán Mùng 3',
    rotate: -4,
    size: 38,
  },
  'lunar-01-04': { emoji: '🧧', alt: 'Mùng 4 Tết', rotate: 4, size: 36 },
  'lunar-01-05': {
    emoji: '🎖️',
    alt: 'Mùng 5 Tết Đống Đa',
    rotate: -4,
    size: 36,
  },
  'lunar-01-10': { emoji: '💰', alt: 'Vía Thần Tài', rotate: 5, size: 38 },
  'lunar-01-15': { emoji: '🏮', alt: 'Tết Nguyên Tiêu', rotate: 4, size: 38 },
  'lunar-03-03': { emoji: '🍡', alt: 'Tết Hàn Thực', rotate: -5, size: 36 },
  'lunar-03-10': { emoji: '🛕', alt: 'Giỗ tổ Hùng Vương', rotate: 3, size: 40 },
  'lunar-04-15': { emoji: '🪷', alt: 'Đại lễ Phật Đản', rotate: -4, size: 38 },
  'lunar-05-05': { emoji: '🌾', alt: 'Tết Đoan Ngọ', rotate: 5, size: 36 },
  'lunar-07-07': { emoji: '🌌', alt: 'Thất Tịch', rotate: -4, size: 36 },
  'lunar-07-15': { emoji: '🪷', alt: 'Lễ Vu Lan', rotate: -4, size: 38 },
  'lunar-08-15': { emoji: '🥮', alt: 'Tết Trung Thu', rotate: 6, size: 40 },
  'lunar-12-23': { emoji: '🎏', alt: 'Tết Ông Táo', rotate: -5, size: 38 },
}

/** Tra cứu Sticker theo ngày Dương Lịch, Âm Lịch hoặc Event Icon Fallback */
export function getStickerForDateInfo(
  solarMonth: number,
  solarDay: number,
  lunarMonth?: number,
  lunarDay?: number,
  fallbackEventIcon?: string,
  fallbackEventName?: string,
): SpecialStickerConfig | null {
  const mm = String(solarMonth).padStart(2, '0')
  const dd = String(solarDay).padStart(2, '0')
  const solarKey = `${mm}-${dd}`

  if (SPECIAL_DAY_STICKERS[solarKey]) {
    return SPECIAL_DAY_STICKERS[solarKey]
  }

  if (lunarMonth !== undefined && lunarDay !== undefined) {
    const lmm = String(lunarMonth).padStart(2, '0')
    const ldd = String(lunarDay).padStart(2, '0')
    const lunarKey = `lunar-${lmm}-${ldd}`
    if (SPECIAL_DAY_STICKERS[lunarKey]) {
      return SPECIAL_DAY_STICKERS[lunarKey]
    }
  }

  // Tự động tạo sticker từ icon của sự kiện nếu ngày đó có sự kiện đặc biệt
  if (fallbackEventIcon) {
    return {
      emoji: fallbackEventIcon,
      alt: fallbackEventName || 'Sự kiện đặc biệt',
      size: 38,
      rotate: -3,
    }
  }

  return null
}
