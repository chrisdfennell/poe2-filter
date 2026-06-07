# PoE2 Filter Builder

A FilterBlade-style web tool for building **Path of Exile 2** loot filters. Edit rules
visually, see a live in-game-style preview, and export a ready-to-use `.filter` file.

## Features (v1)

- **Category toggles + strictness** — a 5-level strictness slider (Soft → Very Strict).
  Each rule has a *“hidden from strictness”* threshold, so raising strictness auto-converts
  low-value rules to `Hide`. One filter covers leveling and endgame.
- **Per-rule style editor** — text / border / background colour (with opacity), font size,
  alert sound, minimap icon (size / colour / shape), and drop beam (`PlayEffect`).
- **Live preview** — renders each rule the way it will look on the ground in-game.
- **Export + import** — download a valid `.filter`, or import an existing one to edit it.
- Your work is auto-saved to the browser (localStorage).

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
```

Build a static site (deployable to GitHub Pages / Vercel / Netlify):

```bash
npm run build    # outputs to dist/
npm run preview  # preview the production build locally
```

## Install a generated filter

1. Click **Download .filter**.
2. Copy the file to `Documents\My Games\Path of Exile 2\`.
3. In-game: **Options → Game → Item Filter** → select it.

## Architecture

| Path | Purpose |
|------|---------|
| `src/types.ts` | Domain model: rules, conditions, styles, strictness, valid colours/shapes |
| `src/data/defaults.ts` | Seed filter (the all-purpose semi-strict ruleset) |
| `src/filter/generate.ts` | Rules → `.filter` text (first-match-wins ordering) |
| `src/filter/parse.ts` | `.filter` text → rules (best-effort import) |
| `src/store.ts` | Zustand store + localStorage persistence |
| `src/components/*` | Sidebar, RuleEditor, RightPanel (preview + output), ItemLabel |

## Notes / accuracy

PoE2 `BaseType` and `Class` names must match the current patch exactly. If a rule never
triggers in-game, the name likely changed in a patch — update it in the rule editor. The
seed filter includes a catch-all rule so nothing is ever silently hidden.
