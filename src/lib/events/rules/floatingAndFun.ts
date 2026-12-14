import type { CalendarEventRule } from '../types'

export const floatingAndFunRules: CalendarEventRule[] = [
  // Floating Weekday Events
  {
    id: 'fun_mothers_day',
    name: "Ngày của Mẹ (Mother's Day)",
    shortName: 'Ngày của Mẹ',
    icon: '👩‍👧',
    description:
      'Ngày tôn vinh người mẹ và tình mẫu tử cao cả (Chủ nhật thứ 2 của tháng 5).',
    category: 'floating_fun',
    importance: 'major',
    isOffDay: false,
    ruleType: 'nth_weekday_of_month',
    month: 5,
    weekday: 0, // Sunday
    n: 2, // 2nd Sunday
  },
  {
    id: 'fun_fathers_day',
    name: "Ngày của Cha (Father's Day)",
    shortName: 'Ngày của Cha',
    icon: '👔',
    description:
      'Ngày tôn vinh người cha và sự hy sinh thầm lặng (Chủ nhật thứ 3 của tháng 6).',
    category: 'floating_fun',
    importance: 'major',
    isOffDay: false,
    ruleType: 'nth_weekday_of_month',
    month: 6,
    weekday: 0, // Sunday
    n: 3, // 3rd Sunday
  },
  {
    id: 'fun_thanksgiving',
    name: 'Lễ Tạ Ơn (Thanksgiving)',
    shortName: 'Lễ Tạ Ơn',
    icon: '🦃',
    description:
      'Lễ Tạ Ơn truyền thống phương Tây (Thứ Năm thứ 4 của tháng 11).',
    category: 'floating_fun',
    importance: 'major',
    isOffDay: false,
    ruleType: 'nth_weekday_of_month',
    month: 11,
    weekday: 4, // Thursday
    n: 4, // 4th Thursday
  },
  {
    id: 'fun_black_friday',
    name: 'Ngày Black Friday',
    shortName: 'Black Friday',
    icon: '🛍️',
    description:
      'Ngày hội mua sắm giảm giá lớn nhất năm (Thứ Sáu thứ 4 của tháng 11).',
    category: 'floating_fun',
    importance: 'major',
    isOffDay: false,
    ruleType: 'nth_weekday_of_month',
    month: 11,
    weekday: 5, // Friday
    n: 4, // 4th Friday
  },

  // Day of Year Events
  {
    id: 'fun_programmer_day',
    name: "Ngày Lập trình viên (Programmer's Day)",
    shortName: 'Lập trình viên',
    icon: '💻',
    description:
      'Ngày tôn vinh các Coder / Developer (Ngày thứ 256 trong năm = 2^8).',
    category: 'floating_fun',
    importance: 'major',
    isOffDay: false,
    ruleType: 'day_of_year',
    dayOfYear: 256,
  },

  // Fixed Fun & Cultural Events
  {
    id: 'fun_april_fools',
    name: "Ngày Cá tháng Tư (April Fools' Day)",
    shortName: 'Cá tháng Tư',
    icon: '🃏',
    description: 'Ngày nói dối hài hước, tạo không khí vui vẻ nhẹ nhàng.',
    category: 'floating_fun',
    importance: 'fun',
    isOffDay: false,
    ruleType: 'fixed_solar',
    solarDay: 1,
    solarMonth: 4,
  },
  {
    id: 'fun_cat_day',
    name: 'Ngày Quốc tế Mèo (International Cat Day)',
    shortName: 'Quốc tế Mèo',
    icon: '🐱',
    description: 'Tôn vinh loài mèo và ý thức chăm sóc động vật nuôi.',
    category: 'floating_fun',
    importance: 'fun',
    isOffDay: false,
    ruleType: 'fixed_solar',
    solarDay: 8,
    solarMonth: 8,
  },
  {
    id: 'fun_dog_day',
    name: 'Ngày Quốc tế Chó (International Dog Day)',
    shortName: 'Quốc tế Chó',
    icon: '🐶',
    description: 'Tôn vinh loài chó - người bạn trung thành của con người.',
    category: 'floating_fun',
    importance: 'fun',
    isOffDay: false,
    ruleType: 'fixed_solar',
    solarDay: 26,
    solarMonth: 8,
  },
  {
    id: 'fun_coffee_day',
    name: 'Ngày Cà phê Thế giới (International Coffee Day)',
    shortName: 'Ngày Cà phê',
    icon: '☕',
    description:
      'Tôn vinh hạt cà phê và người trồng cà phê trên toàn thế giới.',
    category: 'floating_fun',
    importance: 'fun',
    isOffDay: false,
    ruleType: 'fixed_solar',
    solarDay: 1,
    solarMonth: 10,
  },
  {
    id: 'fun_nnn_start',
    name: 'Thử thách No Nut November (NNN)',
    shortName: 'Bắt đầu NNN',
    icon: '🥜',
    description:
      'Thử thách văn hóa Internet nổi tiếng diễn ra trong suốt tháng 11.',
    category: 'floating_fun',
    importance: 'fun',
    isOffDay: false,
    ruleType: 'fixed_solar',
    solarDay: 1,
    solarMonth: 11,
  },
  {
    id: 'fun_mens_day',
    name: "Ngày Quốc tế Nam giới (International Men's Day)",
    shortName: 'Quốc tế Nam giới',
    icon: '👔',
    description:
      'Tôn vinh những đóng góp tích cực của nam giới đối với gia đình và xã hội.',
    category: 'floating_fun',
    importance: 'major',
    isOffDay: false,
    ruleType: 'fixed_solar',
    solarDay: 19,
    solarMonth: 11,
  },
  {
    id: 'fun_ddd_start',
    name: 'Thử thách Destroy Dick December (DDD)',
    shortName: 'Bắt đầu DDD',
    icon: '💥',
    description:
      'Thử thách văn hóa Internet tiếp nối NNN diễn ra trong suốt tháng 12.',
    category: 'floating_fun',
    importance: 'fun',
    isOffDay: false,
    ruleType: 'fixed_solar',
    solarDay: 1,
    solarMonth: 12,
  },
  {
    id: 'fun_christmas_eve',
    name: 'Đêm Giáng Sinh (Christmas Eve)',
    shortName: 'Đêm Giáng Sinh',
    icon: '🎄',
    description:
      'Đêm trước ngày lễ Giáng Sinh với đèn hoa rực rỡ và tụ họp gia đình.',
    category: 'floating_fun',
    importance: 'major',
    isOffDay: false,
    ruleType: 'fixed_solar',
    solarDay: 24,
    solarMonth: 12,
  },
  {
    id: 'fun_new_years_eve',
    name: "Đêm Giao Thừa Dương Lịch (New Year's Eve)",
    shortName: 'Đêm Giao Thừa DL',
    icon: '🎆',
    description:
      'Đêm 31 tháng 12 đón chờ khoảnh khắc bước sang năm mới Dương Lịch.',
    category: 'floating_fun',
    importance: 'major',
    isOffDay: false,
    ruleType: 'fixed_solar',
    solarDay: 31,
    solarMonth: 12,
  },
]
