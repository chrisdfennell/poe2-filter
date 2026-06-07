// ---------------------------------------------------------------------------
// Curated PoE2 item Classes and notable BaseTypes for autocomplete.
//
// These are a STARTING POINT for convenience, not an exhaustive or guaranteed
// up-to-date dump — GGG renames things between patches. Free text is always
// allowed in the editor, so you can type anything not listed here.
// ---------------------------------------------------------------------------

// Item classes usable in a `Class "..."` condition.
export const ITEM_CLASSES: string[] = [
  // Currency & consumables
  'Currency',
  'Waystones',
  'Socketable',
  'Tablet',
  'Relic',
  'Trial Coins',
  'Inscribed Ultimatum',
  'Omen',
  'Jewels',
  'Charms',
  'Life Flasks',
  'Mana Flasks',
  // Gems
  'Skill Gems',
  'Support Gems',
  'Spirit Gems',
  // Armour
  'Body Armours',
  'Helmets',
  'Gloves',
  'Boots',
  'Shields',
  'Quivers',
  'Foci',
  // Jewellery
  'Amulets',
  'Rings',
  'Belts',
  // Weapons
  'Bows',
  'Crossbows',
  'Wands',
  'Sceptres',
  'Staves',
  'Quarterstaves',
  'Spears',
  'Flails',
  'Daggers',
  'Claws',
  'One Hand Maces',
  'Two Hand Maces',
  'One Hand Swords',
  'Two Hand Swords',
  'One Hand Axes',
  'Two Hand Axes',
]

// Notable BaseTypes — most useful where exact spelling matters (currency, gems,
// runes, soul cores). Grouped only for readability; the export is one flat list.
export const BASE_TYPES: string[] = [
  // --- Currency: orbs ---
  'Mirror of Kalandra',
  'Mirror Shard',
  'Divine Orb',
  'Orb of Annulment',
  'Annulment Shard',
  'Exalted Orb',
  'Exalted Shard',
  'Chaos Orb',
  'Chaos Shard',
  'Vaal Orb',
  'Regal Orb',
  'Regal Shard',
  'Orb of Alchemy',
  'Orb of Chance',
  'Orb of Augmentation',
  'Orb of Transmutation',
  'Transmutation Shard',
  'Fracturing Orb',
  // --- Currency: jeweller's / crafting ---
  "Perfect Jeweller's Orb",
  "Greater Jeweller's Orb",
  "Lesser Jeweller's Orb",
  "Gemcutter's Prism",
  "Glassblower's Bauble",
  "Artificer's Orb",
  "Artificer's Shard",
  "Blacksmith's Whetstone",
  "Armourer's Scrap",
  "Arcanist's Etcher",
  'Scroll of Wisdom',
  'Gold',
  // --- Gems ---
  'Uncut Skill Gem',
  'Uncut Support Gem',
  'Uncut Spirit Gem',
  // --- Maps / atlas ---
  'Waystone',
  'Precursor Tablet',
  'Overseer Precursor Tablet',
  'Breach Precursor Tablet',
  'Expedition Precursor Tablet',
  'Delirium Precursor Tablet',
  'Ritual Precursor Tablet',
  // --- Splinters / fragments ---
  'Breach Splinter',
  'Simulacrum Splinter',
  'Crisis Fragment',
  // --- Runes & Soul Cores (Class "Socketable") ---
  'Iron Rune',
  'Desert Rune',
  'Glacial Rune',
  'Storm Rune',
  'Mountain Rune',
  'Body Rune',
  'Rebirth Rune',
  'Inspiration Rune',
  'Vision Rune',
  'Soul Core of Tacati',
  'Soul Core of Zalatl',
  'Soul Core of Topotante',
  'Soul Core of Citaqualotl',
  'Soul Core of Puhuarte',
]
