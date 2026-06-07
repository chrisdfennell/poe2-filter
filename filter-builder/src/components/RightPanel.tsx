import { useMemo } from 'react'
import { useStore, useActiveFilter } from '../store'
import { generateFilter, effectiveAction } from '../filter/generate'
import { ItemLabel } from './ItemLabel'
import type { Rule } from '../types'

// Pick a realistic-looking ground label for a rule.
const sampleLabel = (rule: Rule): string => {
  const c = rule.conditions
  if (c.baseType?.length) return c.baseType[0]
  if (c.class?.length) return c.class[0].replace(/s$/, '')
  if (c.rarity?.length) return `${c.rarity[0]} Item`
  return rule.name
}

export function RightPanel() {
  const filter = useActiveFilter()
  const { selectedRuleId, selectRule } = useStore()

  const output = useMemo(() => generateFilter(filter), [filter])

  // Everything currently visible on the ground, in filter order.
  const visible = filter.rules.filter(
    (r) => r.enabled && effectiveAction(r, filter.strictness) === 'Show',
  )

  const download = () => {
    const blob = new Blob([output], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const safe = filter.name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'filter'
    a.href = url
    a.download = `${safe}.filter`
    a.click()
    URL.revokeObjectURL(url)
  }

  const copy = () => navigator.clipboard?.writeText(output)

  return (
    <div className="col right">
      <div className="right-section">
        <h3>Loot Preview — {visible.length} shown</h3>
        <div className="preview-stage loot-pile">
          {visible.length === 0 ? (
            <span className="preview-hidden">
              Nothing is shown at this strictness. Lower it, or enable some rules.
            </span>
          ) : (
            visible.map((rule) => (
              <button
                key={rule.id}
                className="loot-row"
                onClick={() => selectRule(rule.id)}
                title="Click to edit this rule"
              >
                <ItemLabel rule={rule} sample={sampleLabel(rule)} selected={rule.id === selectedRuleId} />
              </button>
            ))
          )}
        </div>
        <p className="preview-cap">Click any item to jump to its rule.</p>
      </div>

      <div className="right-section output">
        <h3>Generated .filter</h3>
        <textarea readOnly value={output} spellCheck={false} />
        <div className="out-actions">
          <button className="primary" onClick={download}>
            ⬇ Download .filter
          </button>
          <button onClick={copy}>Copy</button>
        </div>
      </div>
    </div>
  )
}
