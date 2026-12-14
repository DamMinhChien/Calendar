import { vnSolarRules } from './rules/vnSolar'
import { vnLunarRules } from './rules/vnLunar'
import { internationalRules } from './rules/international'
import { floatingAndFunRules } from './rules/floatingAndFun'
import type { CalendarEventRule } from './types'

export { vnSolarRules } from './rules/vnSolar'
export { vnLunarRules } from './rules/vnLunar'
export { internationalRules } from './rules/international'
export { floatingAndFunRules } from './rules/floatingAndFun'

export const ALL_CALENDAR_RULES: CalendarEventRule[] = [
  ...vnSolarRules,
  ...vnLunarRules,
  ...internationalRules,
  ...floatingAndFunRules,
]
