// ---------------------------------------------------------------------------
// Domain types for the PoE2 filter model.
// A filter is an ordered list of Rules grouped into Categories. Generation is
// first-match-wins, top to bottom, mirroring how PoE2 evaluates .filter files.
// ---------------------------------------------------------------------------

export type RGBA = { r: number; g: number; b: number; a: number }

export type Rarity = 'Normal' | 'Magic' | 'Rare' | 'Unique'

// Valid PlayEffect / MinimapIcon colours in PoE2.
export const FILTER_COLORS = [
  'Red', 'Green', 'Blue', 'Brown', 'White', 'Yellow',
  'Cyan', 'Grey', 'Orange', 'Pink', 'Purple',
] as const
export type FilterColor = (typeof FILTER_COLORS)[number]

// Valid MinimapIcon shapes in PoE2.
export const ICON_SHAPES = [
  'Circle', 'Diamond', 'Hexagon', 'Square', 'Star', 'Triangle',
  'Cross', 'Moon', 'Raindrop', 'Kite', 'Pentagon', 'UpsideDownHouse',
] as const
export type IconShape = (typeof ICON_SHAPES)[number]

export type MinimapIcon = {
  size: 0 | 1 | 2 // 0 = largest, 2 = smallest
  color: FilterColor
  shape: IconShape
}

export type AlertSound = {
  id: number // 1-16
  volume: number // 0-300
}

export type Beam = {
  color: FilterColor
  temp: boolean // Temp = only flashes briefly on drop
}

export type RuleStyle = {
  textColor: RGBA
  borderColor: RGBA
  backgroundColor: RGBA
  fontSize: number // 18-45
  alertSound: AlertSound | null
  minimapIcon: MinimapIcon | null
  beam: Beam | null
}

// All supported filter conditions. Undefined = condition not applied.
export type Conditions = {
  class?: string[]
  baseType?: string[]
  rarity?: Rarity[]
  itemLevelMin?: number
  areaLevelMin?: number
  areaLevelMax?: number
  waystoneTierMin?: number
  qualityMin?: number
  stackSizeMin?: number
}

export type Rule = {
  id: string
  name: string
  categoryId: string
  enabled: boolean
  action: 'Show' | 'Hide'
  // Strictness level (0-4) at which this rule is forced to Hide.
  // null = always shown regardless of strictness.
  hiddenFromStrictness: number | null
  conditions: Conditions
  style: RuleStyle
}

export type Category = {
  id: string
  name: string
}

export const STRICTNESS_LEVELS = [
  'Soft',
  'Regular',
  'Semi-Strict',
  'Strict',
  'Very Strict',
] as const

export type FilterState = {
  name: string
  strictness: number // index into STRICTNESS_LEVELS
  categories: Category[]
  rules: Rule[]
}
