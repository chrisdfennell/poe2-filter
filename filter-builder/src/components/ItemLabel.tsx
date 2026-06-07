import type { FilterColor, Rule } from '../types'
import { rgbaToCss } from '../filter/color'

// Map PoE2 filter colour names to CSS for the preview swatches.
const COLOR_CSS: Record<FilterColor, string> = {
  Red: '#e23b3b',
  Green: '#3bd16a',
  Blue: '#4a78ff',
  Brown: '#9c6b3f',
  White: '#f0f0f0',
  Yellow: '#ecd24a',
  Cyan: '#3bd1c4',
  Grey: '#9a9a9a',
  Orange: '#e08a35',
  Pink: '#e87fc4',
  Purple: '#a64ad1',
}

// Tiny shape glyph for the minimap icon.
const shapeGlyph: Record<string, string> = {
  Circle: '●', Diamond: '◆', Hexagon: '⬡', Square: '■', Star: '★', Triangle: '▲',
  Cross: '✚', Moon: '☾', Raindrop: '💧', Kite: '◇', Pentagon: '⬠', UpsideDownHouse: '⌂',
}

export function ItemLabel({
  rule,
  sample,
  selected,
  scale = 0.55,
}: {
  rule: Rule
  sample?: string
  selected?: boolean
  scale?: number
}) {
  const s = rule.style
  // Scale the in-game 18-45 font range down to something sensible in the UI.
  const fontPx = Math.round(s.fontSize * scale)
  const name = sample ?? rule.name

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div
        className="item-label"
        style={{
          color: rgbaToCss(s.textColor),
          borderColor: rgbaToCss(s.borderColor),
          background: rgbaToCss(s.backgroundColor),
          fontSize: fontPx,
          boxShadow: selected ? '0 0 0 2px var(--gold-bright), 0 0 14px rgba(242,221,156,0.4)' : undefined,
        }}
      >
        {s.minimapIcon && (
          <span
            className="mini-icon"
            style={{ color: COLOR_CSS[s.minimapIcon.color], fontSize: fontPx }}
            title={`Minimap: ${s.minimapIcon.color} ${s.minimapIcon.shape} (size ${s.minimapIcon.size})`}
          >
            {shapeGlyph[s.minimapIcon.shape] ?? '●'}
          </span>
        )}
        {name}
      </div>
      <div className="item-meta">
        {s.beam && (
          <span className="inline" title="Drop beam">
            <span className="beam-dot" style={{ color: COLOR_CSS[s.beam.color] }} />
            beam{s.beam.temp ? ' (temp)' : ''}
          </span>
        )}
        {s.alertSound && <span title="Alert sound">🔊 {s.alertSound.id} · vol {s.alertSound.volume}</span>}
      </div>
    </div>
  )
}
