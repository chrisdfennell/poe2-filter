import { useState } from 'react'
import { useStore, useActiveFilter } from '../store'
import { rgbaToCss } from '../filter/color'
import { effectiveAction } from '../filter/generate'

export function Sidebar() {
  const filter = useActiveFilter()
  const { selectedRuleId, selectRule, toggleRule, moveRuleBefore, moveRuleToCategoryEnd } = useStore()
  const strictness = filter.strictness

  const [dragId, setDragId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)
  const [overCat, setOverCat] = useState<string | null>(null)

  return (
    <div className="col sidebar">
      {filter.categories.map((cat) => {
        const rules = filter.rules.filter((r) => r.categoryId === cat.id)
        if (rules.length === 0) return null
        return (
          <div className="cat" key={cat.id}>
            <div
              className={`cat-head ${overCat === cat.id ? 'dragover' : ''}`}
              onDragOver={(e) => {
                if (dragId) {
                  e.preventDefault()
                  setOverCat(cat.id)
                }
              }}
              onDragLeave={() => setOverCat((c) => (c === cat.id ? null : c))}
              onDrop={(e) => {
                e.preventDefault()
                if (dragId) moveRuleToCategoryEnd(dragId, cat.id)
                setDragId(null)
                setOverCat(null)
                setOverId(null)
              }}
            >
              {cat.name}
            </div>
            {rules.map((rule) => {
              const action = effectiveAction(rule, strictness)
              return (
                <div
                  key={rule.id}
                  draggable
                  className={[
                    'rule-item',
                    rule.id === selectedRuleId ? 'selected' : '',
                    rule.enabled ? '' : 'disabled',
                    overId === rule.id ? 'dragover' : '',
                    dragId === rule.id ? 'dragging' : '',
                  ].join(' ')}
                  onClick={() => selectRule(rule.id)}
                  onDragStart={(e) => {
                    setDragId(rule.id)
                    e.dataTransfer.effectAllowed = 'move'
                  }}
                  onDragOver={(e) => {
                    if (dragId && dragId !== rule.id) {
                      e.preventDefault()
                      setOverId(rule.id)
                    }
                  }}
                  onDragLeave={() => setOverId((o) => (o === rule.id ? null : o))}
                  onDrop={(e) => {
                    e.preventDefault()
                    if (dragId && dragId !== rule.id) moveRuleBefore(dragId, rule.id)
                    setDragId(null)
                    setOverId(null)
                    setOverCat(null)
                  }}
                  onDragEnd={() => {
                    setDragId(null)
                    setOverId(null)
                    setOverCat(null)
                  }}
                >
                  <span className="grip" title="Drag to reorder">
                    ⠿
                  </span>
                  <input
                    type="checkbox"
                    checked={rule.enabled}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => toggleRule(rule.id)}
                    title="Include in export"
                  />
                  <span className="swatch" style={{ background: rgbaToCss(rule.style.textColor) }} />
                  <span className="rule-name">{rule.name}</span>
                  <span className={`badge ${action === 'Hide' ? 'hide' : ''}`}>{action}</span>
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
