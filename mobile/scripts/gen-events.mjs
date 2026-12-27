// Sinh EventData.kt cho app từ luật ngày lễ của web (src/lib/events), để hai bên hiện cùng một danh sách.
// Chạy ở gốc repo: node --experimental-strip-types mobile/scripts/gen-events.mjs
import { writeFileSync } from 'node:fs'

const web = new URL('../../src/lib/events/', import.meta.url)
const lists = [
  ['vnSolar', 'vnSolarRules'],
  ['vnLunar', 'vnLunarRules'],
  ['international', 'internationalRules'],
  ['floatingAndFun', 'floatingAndFunRules'],
]
const rules = []
for (const [file, name] of lists) rules.push(...(await import(new URL(`rules/${file}.ts`, web)))[name])
const { SPECIAL_DAY_STICKERS } = await import(new URL('specialDayStickers.ts', web))

const text = (value) => JSON.stringify(value ?? '').replaceAll('$', '\\$')
const custom = { vn_lunar_12_last: 'LunarYearEnd', vn_lunar_mong_1: 'LunarFirst', vn_lunar_ram: 'LunarFull' }
const when_ = (r) => {
  if (r.ruleType === 'fixed_solar') return `Solar(${r.solarDay}, ${r.solarMonth})`
  if (r.ruleType === 'fixed_lunar') return `Lunar(${r.lunarDay}, ${r.lunarMonth})`
  if (r.ruleType === 'nth_weekday_of_month') return `NthWeekday(${r.month}, ${r.weekday}, ${r.n})`
  if (r.ruleType === 'day_of_year') return `DayOfYear(${r.dayOfYear})`
  if (custom[r.id]) return custom[r.id]
  throw new Error(`Chưa hỗ trợ luật ${r.id}`)
}
const importance = { national_holiday: 'NATIONAL_HOLIDAY', major: 'MAJOR', minor: 'MINOR', fun: 'FUN' }

const out = `// Tệp sinh tự động bởi mobile/scripts/gen-events.mjs từ src/lib/events. Đừng sửa tay.
@file:Suppress("MagicNumber", "MatchingDeclarationName")

package com.damminhchien.calendar.events

import com.damminhchien.calendar.events.EventWhen.DayOfYear
import com.damminhchien.calendar.events.EventWhen.Lunar
import com.damminhchien.calendar.events.EventWhen.LunarFirst
import com.damminhchien.calendar.events.EventWhen.LunarFull
import com.damminhchien.calendar.events.EventWhen.LunarYearEnd
import com.damminhchien.calendar.events.EventWhen.NthWeekday
import com.damminhchien.calendar.events.EventWhen.Solar

internal val eventRules: List<Pair<EventWhen, CalendarEvent>> = listOf(
${rules.map((r) => `    ${when_(r)} to CalendarEvent(${text(r.id)}, ${text(r.name)}, ${text(r.shortName || r.name)}, ${text(r.icon)}, EventImportance.${importance[r.importance]}, ${Boolean(r.isOffDay)}),`).join('\n')}
)

/** Hình dán của ngày đặc biệt: khóa "MM-DD" là dương lịch, "lunar-MM-DD" là âm lịch. */
internal val dayStickers: Map<String, String> = mapOf(
${Object.entries(SPECIAL_DAY_STICKERS).filter(([, s]) => s.emoji).map(([k, s]) => `    ${text(k)} to ${text(s.emoji)},`).join('\n')}
)
`
writeFileSync(new URL('../core/src/commonMain/kotlin/com/damminhchien/calendar/events/EventData.kt', import.meta.url), out)
console.log(`${rules.length} luật`)
