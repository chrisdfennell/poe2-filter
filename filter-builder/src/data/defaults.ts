import type { Category, FilterState, Rule, RuleStyle } from '../types'
import { rgba } from '../filter/color'

// Small factory so rule definitions below stay terse and readable.
let seq = 0
const uid = () => `r${(seq++).toString(36)}`

const style = (s: Partial<RuleStyle>): RuleStyle => ({
  textColor: rgba(200, 200, 200),
  borderColor: rgba(0, 0, 0, 0),
  backgroundColor: rgba(0, 0, 0, 0),
  fontSize: 32,
  alertSound: null,
  minimapIcon: null,
  beam: null,
  ...s,
})

const rule = (r: Omit<Rule, 'id' | 'enabled'> & { enabled?: boolean }): Rule => ({
  id: uid(),
  enabled: r.enabled ?? true,
  ...r,
})

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'currency', name: 'Currency' },
  { id: 'waystones', name: 'Waystones' },
  { id: 'gems', name: 'Uncut Gems' },
  { id: 'socketables', name: 'Runes & Soul Cores' },
  { id: 'special', name: 'Endgame Specials' },
  { id: 'jewels', name: 'Jewels' },
  { id: 'flasks', name: 'Flasks & Charms' },
  { id: 'jewellery', name: 'Rare Jewellery' },
  { id: 'gear', name: 'Armour & Weapons' },
  { id: 'catchall', name: 'Catch-All' },
]

// Ordered top-to-bottom (first-match-wins). Mirrors the hand-written filter.
export const DEFAULT_RULES: Rule[] = [
  // --- Currency -----------------------------------------------------------
  rule({
    name: 'Mirror of Kalandra',
    categoryId: 'currency',
    action: 'Show',
    hiddenFromStrictness: null,
    conditions: { class: ['Currency'], baseType: ['Mirror of Kalandra', 'Mirror Shard'] },
    style: style({
      fontSize: 45,
      textColor: rgba(255, 0, 0),
      borderColor: rgba(255, 0, 0),
      backgroundColor: rgba(255, 255, 255),
      alertSound: { id: 6, volume: 300 },
      beam: { color: 'Red', temp: false },
      minimapIcon: { size: 0, color: 'Red', shape: 'Star' },
    }),
  }),
  rule({
    name: 'Top Currency (Divine / Annul)',
    categoryId: 'currency',
    action: 'Show',
    hiddenFromStrictness: null,
    conditions: {
      class: ['Currency'],
      baseType: ['Divine Orb', "Perfect Jeweller's Orb", 'Orb of Annulment'],
    },
    style: style({
      fontSize: 45,
      textColor: rgba(255, 255, 255),
      borderColor: rgba(255, 200, 60),
      backgroundColor: rgba(120, 50, 0),
      alertSound: { id: 1, volume: 300 },
      beam: { color: 'Yellow', temp: false },
      minimapIcon: { size: 0, color: 'Yellow', shape: 'Star' },
    }),
  }),
  rule({
    name: 'High Currency (Exalt / Chaos / Vaal)',
    categoryId: 'currency',
    action: 'Show',
    hiddenFromStrictness: null,
    conditions: {
      class: ['Currency'],
      baseType: [
        'Exalted Orb', 'Chaos Orb', 'Vaal Orb', 'Regal Orb', 'Orb of Chance',
        "Greater Jeweller's Orb", "Gemcutter's Prism", 'Fracturing Orb',
      ],
    },
    style: style({
      fontSize: 40,
      textColor: rgba(255, 255, 255),
      borderColor: rgba(255, 170, 60),
      backgroundColor: rgba(90, 35, 0),
      alertSound: { id: 2, volume: 250 },
      beam: { color: 'Orange', temp: false },
      minimapIcon: { size: 1, color: 'Orange', shape: 'Diamond' },
    }),
  }),
  rule({
    name: 'Mid Currency (Alch / Aug / shards)',
    categoryId: 'currency',
    action: 'Show',
    hiddenFromStrictness: null,
    conditions: {
      class: ['Currency'],
      baseType: [
        'Orb of Alchemy', "Lesser Jeweller's Orb", "Artificer's Orb",
        "Glassblower's Bauble", 'Orb of Augmentation', 'Regal Shard', 'Chaos Shard',
      ],
    },
    style: style({
      fontSize: 38,
      textColor: rgba(255, 220, 150),
      borderColor: rgba(200, 140, 60),
      backgroundColor: rgba(50, 25, 10),
      alertSound: { id: 3, volume: 200 },
      minimapIcon: { size: 1, color: 'Orange', shape: 'Circle' },
    }),
  }),
  rule({
    name: 'Basic Currency (Transmute / Whetstone)',
    categoryId: 'currency',
    action: 'Show',
    hiddenFromStrictness: 4, // hidden only at Very Strict
    conditions: {
      class: ['Currency'],
      baseType: [
        'Orb of Transmutation', "Blacksmith's Whetstone", "Armourer's Scrap",
        "Arcanist's Etcher", 'Scroll of Wisdom',
      ],
    },
    style: style({
      fontSize: 32,
      textColor: rgba(255, 215, 170),
      borderColor: rgba(120, 90, 60),
      minimapIcon: { size: 2, color: 'Orange', shape: 'Circle' },
    }),
  }),
  rule({
    name: 'Any other currency (catch-all)',
    categoryId: 'currency',
    action: 'Show',
    hiddenFromStrictness: null,
    conditions: { class: ['Currency'] },
    style: style({
      fontSize: 36,
      textColor: rgba(255, 220, 150),
      borderColor: rgba(200, 140, 60),
      alertSound: { id: 3, volume: 180 },
      minimapIcon: { size: 1, color: 'Orange', shape: 'Circle' },
    }),
  }),

  // --- Waystones ----------------------------------------------------------
  rule({
    name: 'High Waystones (T11+)',
    categoryId: 'waystones',
    action: 'Show',
    hiddenFromStrictness: null,
    conditions: { class: ['Waystones'], waystoneTierMin: 11 },
    style: style({
      fontSize: 40,
      textColor: rgba(255, 255, 255),
      borderColor: rgba(220, 100, 220),
      backgroundColor: rgba(60, 0, 60),
      alertSound: { id: 4, volume: 200 },
      beam: { color: 'Purple', temp: false },
      minimapIcon: { size: 0, color: 'Purple', shape: 'Square' },
    }),
  }),
  rule({
    name: 'Mid Waystones (T6-10)',
    categoryId: 'waystones',
    action: 'Show',
    hiddenFromStrictness: null,
    conditions: { class: ['Waystones'], waystoneTierMin: 6 },
    style: style({
      fontSize: 38,
      textColor: rgba(255, 220, 255),
      borderColor: rgba(200, 100, 200),
      backgroundColor: rgba(40, 0, 40),
      alertSound: { id: 4, volume: 160 },
      minimapIcon: { size: 1, color: 'Purple', shape: 'Square' },
    }),
  }),
  rule({
    name: 'Low Waystones (T1-5)',
    categoryId: 'waystones',
    action: 'Show',
    hiddenFromStrictness: 3,
    conditions: { class: ['Waystones'] },
    style: style({
      fontSize: 34,
      textColor: rgba(230, 200, 230),
      borderColor: rgba(150, 80, 150),
      minimapIcon: { size: 2, color: 'Purple', shape: 'Square' },
    }),
  }),

  // --- Uncut Gems ---------------------------------------------------------
  rule({
    name: 'Uncut Spirit Gem',
    categoryId: 'gems',
    action: 'Show',
    hiddenFromStrictness: null,
    conditions: { baseType: ['Uncut Spirit Gem'] },
    style: style({
      fontSize: 40,
      textColor: rgba(255, 255, 255),
      borderColor: rgba(30, 200, 180),
      backgroundColor: rgba(0, 60, 55),
      alertSound: { id: 5, volume: 220 },
      beam: { color: 'Cyan', temp: false },
      minimapIcon: { size: 0, color: 'Cyan', shape: 'Hexagon' },
    }),
  }),
  rule({
    name: 'Uncut Skill & Support Gems',
    categoryId: 'gems',
    action: 'Show',
    hiddenFromStrictness: null,
    conditions: { baseType: ['Uncut Skill Gem', 'Uncut Support Gem'] },
    style: style({
      fontSize: 38,
      textColor: rgba(220, 255, 250),
      borderColor: rgba(30, 180, 160),
      backgroundColor: rgba(0, 45, 40),
      alertSound: { id: 5, volume: 180 },
      minimapIcon: { size: 1, color: 'Cyan', shape: 'Hexagon' },
    }),
  }),

  // --- Socketables --------------------------------------------------------
  rule({
    name: 'Runes & Soul Cores',
    categoryId: 'socketables',
    action: 'Show',
    hiddenFromStrictness: null,
    conditions: { class: ['Socketable'] },
    style: style({
      fontSize: 38,
      textColor: rgba(255, 255, 255),
      borderColor: rgba(200, 200, 255),
      backgroundColor: rgba(30, 30, 70),
      alertSound: { id: 9, volume: 180 },
      minimapIcon: { size: 1, color: 'Blue', shape: 'Triangle' },
    }),
  }),

  // --- Endgame specials ---------------------------------------------------
  rule({
    name: 'Tablets / Relics / Trial keys / Omens',
    categoryId: 'special',
    action: 'Show',
    hiddenFromStrictness: null,
    conditions: { class: ['Tablet', 'Relic', 'Trial Coins', 'Inscribed Ultimatum', 'Omen'] },
    style: style({
      fontSize: 40,
      textColor: rgba(255, 255, 255),
      borderColor: rgba(255, 120, 40),
      backgroundColor: rgba(70, 30, 0),
      alertSound: { id: 7, volume: 220 },
      beam: { color: 'Orange', temp: false },
      minimapIcon: { size: 0, color: 'Orange', shape: 'Kite' },
    }),
  }),

  // --- Jewels -------------------------------------------------------------
  rule({
    name: 'Jewels',
    categoryId: 'jewels',
    action: 'Show',
    hiddenFromStrictness: null,
    conditions: { class: ['Jewels'] },
    style: style({
      fontSize: 38,
      textColor: rgba(255, 255, 255),
      borderColor: rgba(220, 60, 60),
      backgroundColor: rgba(50, 0, 0),
      alertSound: { id: 8, volume: 160 },
      minimapIcon: { size: 1, color: 'Red', shape: 'Diamond' },
    }),
  }),

  // --- Flasks & Charms ----------------------------------------------------
  rule({
    name: 'Charms',
    categoryId: 'flasks',
    action: 'Show',
    hiddenFromStrictness: 3,
    conditions: { class: ['Charms'] },
    style: style({
      fontSize: 34,
      textColor: rgba(220, 255, 220),
      borderColor: rgba(100, 200, 100),
      minimapIcon: { size: 2, color: 'Green', shape: 'Moon' },
    }),
  }),
  rule({
    name: 'Quality Flasks',
    categoryId: 'flasks',
    action: 'Show',
    hiddenFromStrictness: null,
    conditions: { class: ['Life Flasks', 'Mana Flasks'], qualityMin: 1 },
    style: style({
      fontSize: 34,
      textColor: rgba(200, 255, 255),
      borderColor: rgba(80, 160, 160),
      minimapIcon: { size: 2, color: 'Cyan', shape: 'Raindrop' },
    }),
  }),
  rule({
    name: 'Flasks while leveling',
    categoryId: 'flasks',
    action: 'Show',
    hiddenFromStrictness: 2,
    conditions: { class: ['Life Flasks', 'Mana Flasks'], areaLevelMax: 64 },
    style: style({ fontSize: 32, textColor: rgba(200, 230, 230) }),
  }),

  // --- Rare jewellery -----------------------------------------------------
  rule({
    name: 'Rare Jewellery',
    categoryId: 'jewellery',
    action: 'Show',
    hiddenFromStrictness: null,
    conditions: { rarity: ['Rare'], class: ['Rings', 'Amulets', 'Belts'] },
    style: style({
      fontSize: 36,
      textColor: rgba(255, 255, 100),
      borderColor: rgba(255, 230, 100),
      backgroundColor: rgba(45, 40, 0),
      alertSound: { id: 2, volume: 150 },
      minimapIcon: { size: 1, color: 'Yellow', shape: 'Circle' },
    }),
  }),
  rule({
    name: 'Magic Jewellery',
    categoryId: 'jewellery',
    action: 'Show',
    hiddenFromStrictness: 3,
    conditions: { rarity: ['Magic'], class: ['Rings', 'Amulets', 'Belts'] },
    style: style({
      fontSize: 32,
      textColor: rgba(150, 200, 255),
      borderColor: rgba(90, 130, 200),
    }),
  }),

  // --- Armour & Weapons ---------------------------------------------------
  rule({
    name: 'High-ilvl Rares (75+)',
    categoryId: 'gear',
    action: 'Show',
    hiddenFromStrictness: null,
    conditions: { rarity: ['Rare'], itemLevelMin: 75 },
    style: style({
      fontSize: 36,
      textColor: rgba(255, 255, 120),
      borderColor: rgba(255, 220, 80),
      backgroundColor: rgba(40, 35, 0),
      alertSound: { id: 2, volume: 140 },
      minimapIcon: { size: 1, color: 'Yellow', shape: 'Diamond' },
    }),
  }),
  rule({
    name: 'Mid-ilvl Rares (60-74)',
    categoryId: 'gear',
    action: 'Show',
    hiddenFromStrictness: 3,
    conditions: { rarity: ['Rare'], itemLevelMin: 60 },
    style: style({
      fontSize: 34,
      textColor: rgba(255, 255, 150),
      borderColor: rgba(200, 180, 80),
      minimapIcon: { size: 2, color: 'Yellow', shape: 'Diamond' },
    }),
  }),
  rule({
    name: 'Rares while leveling',
    categoryId: 'gear',
    action: 'Show',
    hiddenFromStrictness: 2,
    conditions: { rarity: ['Rare'], areaLevelMax: 64 },
    style: style({ fontSize: 32, textColor: rgba(255, 255, 170) }),
  }),
  rule({
    name: 'Magic gear while leveling',
    categoryId: 'gear',
    action: 'Show',
    hiddenFromStrictness: 2,
    conditions: { rarity: ['Magic'], areaLevelMax: 64 },
    style: style({
      fontSize: 30,
      textColor: rgba(140, 140, 255),
      borderColor: rgba(70, 70, 160),
    }),
  }),
  rule({
    name: 'Normal gear while leveling',
    categoryId: 'gear',
    action: 'Show',
    hiddenFromStrictness: 2,
    conditions: { rarity: ['Normal'], areaLevelMax: 64 },
    style: style({ fontSize: 28, textColor: rgba(200, 200, 200) }),
  }),

  // --- Catch-all ----------------------------------------------------------
  rule({
    name: 'Everything else (safety net)',
    categoryId: 'catchall',
    action: 'Show',
    hiddenFromStrictness: null,
    conditions: {},
    style: style({
      fontSize: 30,
      textColor: rgba(180, 180, 180),
      borderColor: rgba(60, 60, 60),
    }),
  }),
]

export const makeDefaultFilter = (): FilterState => ({
  name: 'PoE2 All-Purpose',
  strictness: 2, // Semi-Strict
  categories: DEFAULT_CATEGORIES,
  // Deep clone so edits never mutate the module-level defaults.
  rules: JSON.parse(JSON.stringify(DEFAULT_RULES)) as Rule[],
})
