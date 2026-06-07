import { useMemo } from 'react'
import { useStore, useActiveFilter } from '../store'
import { generateFilter, effectiveAction } from '../filter/generate'
import { ItemLabel } from './ItemLabel'

export function RightPanel() {
  const filter = useActiveFilter()
  const selectedRuleId = useStore((s) => s.selectedRuleId)
  const rule = filter.rules.find((r) => r.id === selectedRuleId)

  const output = useMemo(() => generateFilter(filter), [filter])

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
        <h3>Live Preview</h3>
        <div className="preview-stage">
          {rule ? (
            effectiveAction(rule, filter.strictness) === 'Hide' ? (
              <span style={{ color: 'var(--muted)' }}>
                This rule is <b>hidden</b> at the current strictness — item won’t drop on screen.
              </span>
            ) : (
              <ItemLabel rule={rule} />
            )
          ) : (
            <span style={{ color: 'var(--muted)' }}>No rule selected</span>
          )}
        </div>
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
