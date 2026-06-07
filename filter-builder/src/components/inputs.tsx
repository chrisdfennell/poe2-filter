import { useState, type KeyboardEvent } from 'react'
import type { RGBA } from '../types'
import { hexToRgba, rgbaToHex } from '../filter/color'

export function ColorRow({
  label,
  value,
  onChange,
}: {
  label: string
  value: RGBA
  onChange: (v: RGBA) => void
}) {
  return (
    <div className="color-row">
      <label>{label}</label>
      <input
        type="color"
        value={rgbaToHex(value)}
        onChange={(e) => onChange(hexToRgba(e.target.value, value.a))}
      />
      <input
        className="alpha"
        type="range"
        min={0}
        max={255}
        value={value.a}
        onChange={(e) => onChange({ ...value, a: +e.target.value })}
        title="Opacity"
      />
      <span className="aval">α {value.a}</span>
    </div>
  )
}

// Editable list of string tokens with autocomplete (Class / BaseType conditions).
export function TagList({
  values,
  placeholder,
  suggestions = [],
  onChange,
}: {
  values: string[]
  placeholder: string
  suggestions?: string[]
  onChange: (v: string[]) => void
}) {
  const [draft, setDraft] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  const add = (raw: string) => {
    const v = raw.trim()
    if (v && !values.includes(v)) onChange([...values, v])
    setDraft('')
    setActive(0)
  }

  const q = draft.trim().toLowerCase()
  const matches = q
    ? suggestions
        .filter((s) => !values.includes(s) && s.toLowerCase().includes(q))
        .slice(0, 8)
    : []
  const showMenu = open && matches.length > 0

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, matches.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      add(showMenu && matches[active] ? matches[active] : draft)
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="tag-input">
      {values.map((v) => (
        <span className="tag" key={v}>
          {v}
          <button onClick={() => onChange(values.filter((x) => x !== v))} title="Remove">
            ×
          </button>
        </span>
      ))}
      <div className="combo">
        <input
          type="text"
          value={draft}
          placeholder={placeholder}
          onChange={(e) => {
            setDraft(e.target.value)
            setOpen(true)
            setActive(0)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          onBlur={() => {
            // Delay so a suggestion click registers before the menu closes.
            setTimeout(() => setOpen(false), 120)
            add(draft)
          }}
        />
        {showMenu && (
          <ul className="combo-menu">
            {matches.map((m, i) => (
              <li
                key={m}
                className={`combo-item ${i === active ? 'active' : ''}`}
                onMouseDown={(e) => {
                  e.preventDefault()
                  add(m)
                }}
                onMouseEnter={() => setActive(i)}
              >
                {m}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

// Number field that can be cleared back to "unset" (undefined).
export function OptNumber({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  value: number | undefined
  min?: number
  max?: number
  onChange: (v: number | undefined) => void
}) {
  return (
    <label className="inline">
      <span style={{ color: 'var(--muted)', fontSize: 12 }}>{label}</span>
      <input
        type="number"
        style={{ width: 80 }}
        min={min}
        max={max}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? undefined : +e.target.value)}
      />
    </label>
  )
}
