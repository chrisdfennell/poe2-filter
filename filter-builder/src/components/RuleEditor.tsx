import { useStore, useActiveFilter } from '../store'
import { FILTER_COLORS, ICON_SHAPES, STRICTNESS_LEVELS } from '../types'
import type { Rarity } from '../types'
import { ColorRow, OptNumber, TagList } from './inputs'
import { ITEM_CLASSES, BASE_TYPES } from '../data/basetypes'
import { ItemLabel } from './ItemLabel'
import { effectiveAction } from '../filter/generate'

const RARITIES: Rarity[] = ['Normal', 'Magic', 'Rare', 'Unique']

export function RuleEditor() {
  const filter = useActiveFilter()
  const {
    selectedRuleId,
    updateRule,
    updateStyle,
    updateConditions,
    duplicateRule,
    deleteRule,
    moveRule,
  } = useStore()

  const rule = filter.rules.find((r) => r.id === selectedRuleId)
  if (!rule) {
    return (
      <div className="col editor">
        <div className="editor-empty">Select a rule on the left to recolour and restyle it.</div>
      </div>
    )
  }
  const isHidden = effectiveAction(rule, filter.strictness) === 'Hide'

  const c = rule.conditions
  const s = rule.style

  const toggleRarity = (r: Rarity) => {
    const cur = c.rarity ?? []
    const next = cur.includes(r) ? cur.filter((x) => x !== r) : [...cur, r]
    updateConditions(rule.id, { rarity: next.length ? next : undefined })
  }

  return (
    <div className="col editor">
      <div className="editor-inner">
        <div className="rule-title-row">
          <input
            type="text"
            value={rule.name}
            onChange={(e) => updateRule(rule.id, { name: e.target.value })}
            title="Rule name (just a label for you)"
          />
        </div>

        {/* live preview of THIS rule, right where you edit it */}
        <div className="inline-preview">
          {isHidden ? (
            <span className="preview-hidden">
              <b>Hidden</b> at current strictness — this item won’t appear on the ground.
            </span>
          ) : (
            <ItemLabel rule={rule} />
          )}
        </div>

        <div className="row">
          <label className="inline">
            <span style={{ color: 'var(--muted)', fontSize: 12 }}>Action</span>
            <select
              value={rule.action}
              onChange={(e) => updateRule(rule.id, { action: e.target.value as 'Show' | 'Hide' })}
            >
              <option>Show</option>
              <option>Hide</option>
            </select>
          </label>

          <label className="inline">
            <span style={{ color: 'var(--muted)', fontSize: 12 }}>Auto-hide when strictness ≥</span>
            <select
              value={rule.hiddenFromStrictness ?? ''}
              onChange={(e) =>
                updateRule(rule.id, {
                  hiddenFromStrictness: e.target.value === '' ? null : +e.target.value,
                })
              }
            >
              <option value="">Never — always show</option>
              {STRICTNESS_LEVELS.map((lvl, i) => (
                <option key={i} value={i}>
                  {lvl} and stricter
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="hint">
          Set <b>Auto-hide</b> so this rule turns into <b>Hide</b> once you raise the strictness to that
          level — that’s how a single filter can suit both leveling and the endgame.
        </p>

        {/* -------- Conditions -------- */}
        <div className="section-title">
          <span className="si">🎯</span> Match — which items
        </div>

        <div className="field">
          <label>Rarity</label>
          <div className="row">
            {RARITIES.map((r) => (
              <label className="toggle" key={r}>
                <input
                  type="checkbox"
                  checked={c.rarity?.includes(r) ?? false}
                  onChange={() => toggleRarity(r)}
                />
                {r}
              </label>
            ))}
          </div>
        </div>

        <div className="field">
          <label>Item Class</label>
          <TagList
            values={c.class ?? []}
            placeholder="e.g. Currency, Body Armours…"
            suggestions={ITEM_CLASSES}
            onChange={(v) => updateConditions(rule.id, { class: v.length ? v : undefined })}
          />
        </div>

        <div className="field">
          <label>Base Type</label>
          <TagList
            values={c.baseType ?? []}
            placeholder="e.g. Divine Orb…"
            suggestions={BASE_TYPES}
            onChange={(v) => updateConditions(rule.id, { baseType: v.length ? v : undefined })}
          />
        </div>

        <div className="field">
          <label>Numeric conditions (leave blank to ignore)</label>
          <div className="row">
            <OptNumber
              label="ItemLevel ≥"
              value={c.itemLevelMin}
              min={0}
              max={100}
              onChange={(v) => updateConditions(rule.id, { itemLevelMin: v })}
            />
            <OptNumber
              label="AreaLevel ≥"
              value={c.areaLevelMin}
              min={0}
              max={100}
              onChange={(v) => updateConditions(rule.id, { areaLevelMin: v })}
            />
            <OptNumber
              label="AreaLevel ≤"
              value={c.areaLevelMax}
              min={0}
              max={100}
              onChange={(v) => updateConditions(rule.id, { areaLevelMax: v })}
            />
          </div>
          <div className="row" style={{ marginTop: 8 }}>
            <OptNumber
              label="WaystoneTier ≥"
              value={c.waystoneTierMin}
              min={1}
              max={16}
              onChange={(v) => updateConditions(rule.id, { waystoneTierMin: v })}
            />
            <OptNumber
              label="Quality ≥"
              value={c.qualityMin}
              min={0}
              max={20}
              onChange={(v) => updateConditions(rule.id, { qualityMin: v })}
            />
            <OptNumber
              label="StackSize ≥"
              value={c.stackSizeMin}
              min={1}
              onChange={(v) => updateConditions(rule.id, { stackSizeMin: v })}
            />
          </div>
        </div>

        {/* -------- Appearance -------- */}
        <div className="section-title">
          <span className="si">🎨</span> Style — how it looks
        </div>

        <ColorRow label="Text" value={s.textColor} onChange={(v) => updateStyle(rule.id, { textColor: v })} />
        <ColorRow label="Border" value={s.borderColor} onChange={(v) => updateStyle(rule.id, { borderColor: v })} />
        <ColorRow
          label="Background"
          value={s.backgroundColor}
          onChange={(v) => updateStyle(rule.id, { backgroundColor: v })}
        />

        <div className="field" style={{ marginTop: 12 }}>
          <label>Font size: {s.fontSize}</label>
          <input
            type="range"
            min={18}
            max={45}
            value={s.fontSize}
            style={{ width: 220, accentColor: 'var(--gold)' }}
            onChange={(e) => updateStyle(rule.id, { fontSize: +e.target.value })}
          />
        </div>

        {/* -------- Alert sound -------- */}
        <div className="field">
          <label className="toggle">
            <input
              type="checkbox"
              checked={!!s.alertSound}
              onChange={(e) =>
                updateStyle(rule.id, { alertSound: e.target.checked ? { id: 1, volume: 200 } : null })
              }
            />
            Alert sound
          </label>
          {s.alertSound && (
            <div className="row" style={{ marginTop: 8 }}>
              <label className="inline">
                Sound
                <select
                  value={s.alertSound.id}
                  onChange={(e) =>
                    updateStyle(rule.id, { alertSound: { ...s.alertSound!, id: +e.target.value } })
                  }
                >
                  {Array.from({ length: 16 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      Sound {n}
                    </option>
                  ))}
                </select>
              </label>
              <label className="inline">
                Volume {s.alertSound.volume}
                <input
                  type="range"
                  min={0}
                  max={300}
                  value={s.alertSound.volume}
                  style={{ accentColor: 'var(--gold)' }}
                  onChange={(e) =>
                    updateStyle(rule.id, { alertSound: { ...s.alertSound!, volume: +e.target.value } })
                  }
                />
              </label>
            </div>
          )}
        </div>

        {/* -------- Minimap icon -------- */}
        <div className="field">
          <label className="toggle">
            <input
              type="checkbox"
              checked={!!s.minimapIcon}
              onChange={(e) =>
                updateStyle(rule.id, {
                  minimapIcon: e.target.checked ? { size: 1, color: 'White', shape: 'Circle' } : null,
                })
              }
            />
            Minimap icon
          </label>
          {s.minimapIcon && (
            <div className="row" style={{ marginTop: 8 }}>
              <label className="inline">
                Size
                <select
                  value={s.minimapIcon.size}
                  onChange={(e) =>
                    updateStyle(rule.id, {
                      minimapIcon: { ...s.minimapIcon!, size: +e.target.value as 0 | 1 | 2 },
                    })
                  }
                >
                  <option value={0}>0 (large)</option>
                  <option value={1}>1 (medium)</option>
                  <option value={2}>2 (small)</option>
                </select>
              </label>
              <label className="inline">
                Colour
                <select
                  value={s.minimapIcon.color}
                  onChange={(e) =>
                    updateStyle(rule.id, {
                      minimapIcon: { ...s.minimapIcon!, color: e.target.value as never },
                    })
                  }
                >
                  {FILTER_COLORS.map((col) => (
                    <option key={col}>{col}</option>
                  ))}
                </select>
              </label>
              <label className="inline">
                Shape
                <select
                  value={s.minimapIcon.shape}
                  onChange={(e) =>
                    updateStyle(rule.id, {
                      minimapIcon: { ...s.minimapIcon!, shape: e.target.value as never },
                    })
                  }
                >
                  {ICON_SHAPES.map((sh) => (
                    <option key={sh}>{sh}</option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>

        {/* -------- Beam -------- */}
        <div className="field">
          <label className="toggle">
            <input
              type="checkbox"
              checked={!!s.beam}
              onChange={(e) =>
                updateStyle(rule.id, { beam: e.target.checked ? { color: 'White', temp: false } : null })
              }
            />
            Drop beam (PlayEffect)
          </label>
          {s.beam && (
            <div className="row" style={{ marginTop: 8 }}>
              <label className="inline">
                Colour
                <select
                  value={s.beam.color}
                  onChange={(e) =>
                    updateStyle(rule.id, { beam: { ...s.beam!, color: e.target.value as never } })
                  }
                >
                  {FILTER_COLORS.map((col) => (
                    <option key={col}>{col}</option>
                  ))}
                </select>
              </label>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={s.beam.temp}
                  onChange={(e) => updateStyle(rule.id, { beam: { ...s.beam!, temp: e.target.checked } })}
                />
                Temp (flash on drop only)
              </label>
            </div>
          )}
        </div>

        {/* -------- Rule actions -------- */}
        <div className="editor-actions">
          <button onClick={() => moveRule(rule.id, -1)}>↑ Move up</button>
          <button onClick={() => moveRule(rule.id, 1)}>↓ Move down</button>
          <button onClick={() => duplicateRule(rule.id)}>Duplicate</button>
          <button className="danger" onClick={() => deleteRule(rule.id)}>
            Delete
          </button>
        </div>
        <p className="hint">
          Order matters — PoE2 evaluates rules top-to-bottom and stops at the first match. Move
          more specific rules above broader ones.
        </p>
      </div>
    </div>
  )
}
