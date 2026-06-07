import type { Conditions, FilterState, Rarity, Rule, RuleStyle } from '../types'
import { FILTER_COLORS, ICON_SHAPES } from '../types'
import { rgba } from './color'

let seq = 0
const uid = () => `imp${(seq++).toString(36)}`

const baseStyle = (): RuleStyle => ({
  textColor: rgba(200, 200, 200),
  borderColor: rgba(0, 0, 0, 0),
  backgroundColor: rgba(0, 0, 0, 0),
  fontSize: 32,
  alertSound: null,
  minimapIcon: null,
  beam: null,
})

// Pull quoted "tokens" or bare words from the remainder of a condition line.
const tokens = (rest: string): string[] => {
  const quoted = [...rest.matchAll(/"([^"]*)"/g)].map((m) => m[1])
  if (quoted.length) return quoted
  return rest.trim().split(/\s+/).filter(Boolean)
}

const num = (rest: string): number | undefined => {
  const m = rest.match(/-?\d+/)
  return m ? parseInt(m[0], 10) : undefined
}

const asColor = (w?: string) =>
  FILTER_COLORS.includes(w as never) ? (w as (typeof FILTER_COLORS)[number]) : 'White'
const asShape = (w?: string) =>
  ICON_SHAPES.includes(w as never) ? (w as (typeof ICON_SHAPES)[number]) : 'Circle'

const rgbaFrom = (parts: string[]) =>
  rgba(+parts[0] || 0, +parts[1] || 0, +parts[2] || 0, parts[3] != null ? +parts[3] : 255)

// Parse a .filter text into rules. Unknown lines are ignored gracefully.
export const parseFilter = (text: string): Rule[] => {
  const rules: Rule[] = []
  let current: Rule | null = null

  const push = () => {
    if (current) rules.push(current)
  }

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\t/g, '    ')
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue

    const showHide = trimmed.match(/^(Show|Hide)\b(.*)$/)
    if (showHide) {
      push()
      const comment = showHide[2].match(/#\s*(.*)$/)
      current = {
        id: uid(),
        name: comment ? comment[1].trim() : `Imported ${rules.length + 1}`,
        categoryId: 'imported',
        enabled: true,
        action: showHide[1] as 'Show' | 'Hide',
        hiddenFromStrictness: null,
        conditions: {} as Conditions,
        style: baseStyle(),
      }
      continue
    }
    if (!current) continue

    const [keyword, ...rest_] = trimmed.split(/\s+/)
    const rest = rest_.join(' ')
    const c = current.conditions
    const s = current.style

    switch (keyword) {
      case 'Rarity':
        c.rarity = tokens(rest).filter((t) =>
          ['Normal', 'Magic', 'Rare', 'Unique'].includes(t),
        ) as Rarity[]
        break
      case 'Class':
        c.class = tokens(rest)
        break
      case 'BaseType':
        c.baseType = tokens(rest)
        break
      case 'ItemLevel':
        c.itemLevelMin = num(rest)
        break
      case 'AreaLevel':
        if (rest.includes('<=')) c.areaLevelMax = num(rest)
        else c.areaLevelMin = num(rest)
        break
      case 'WaystoneTier':
        c.waystoneTierMin = num(rest)
        break
      case 'Quality':
        c.qualityMin = num(rest)
        break
      case 'StackSize':
        c.stackSizeMin = num(rest)
        break
      case 'SetFontSize':
        s.fontSize = num(rest) ?? 32
        break
      case 'SetTextColor':
        s.textColor = rgbaFrom(rest.split(/\s+/))
        break
      case 'SetBorderColor':
        s.borderColor = rgbaFrom(rest.split(/\s+/))
        break
      case 'SetBackgroundColor':
        s.backgroundColor = rgbaFrom(rest.split(/\s+/))
        break
      case 'PlayAlertSound':
      case 'PlayAlertSoundPositional': {
        const p = rest.split(/\s+/)
        s.alertSound = { id: parseInt(p[0], 10) || 1, volume: p[1] ? parseInt(p[1], 10) : 100 }
        break
      }
      case 'PlayEffect': {
        const p = rest.split(/\s+/)
        s.beam = { color: asColor(p[0]), temp: /Temp/i.test(rest) }
        break
      }
      case 'MinimapIcon': {
        const p = rest.split(/\s+/)
        const size = Math.max(0, Math.min(2, parseInt(p[0], 10) || 0)) as 0 | 1 | 2
        s.minimapIcon = { size, color: asColor(p[1]), shape: asShape(p[2]) }
        break
      }
      default:
        break
    }
  }
  push()
  return rules
}

export const importFilterState = (text: string, name: string): FilterState => ({
  name,
  strictness: 2,
  categories: [{ id: 'imported', name: 'Imported' }],
  rules: parseFilter(text),
})
