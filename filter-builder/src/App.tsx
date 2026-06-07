import { useRef, useState } from 'react'
import { useStore, useActiveFilter } from './store'
import { STRICTNESS_LEVELS } from './types'
import { Sidebar } from './components/Sidebar'
import { RuleEditor } from './components/RuleEditor'
import { RightPanel } from './components/RightPanel'

// Plain-language explanation of each strictness level (shown live).
const STRICTNESS_DESC = [
  'Shows almost everything — great for a first character.',
  'Hides only obvious junk. Comfortable through the campaign.',
  'Hides low-tier whites & magic items in maps. A balanced default.',
  'Only currency, runes, strong bases and notable rares.',
  'Endgame minimalism — just the genuinely valuable drops.',
]

export default function App() {
  const filter = useActiveFilter()
  const {
    profiles,
    activeProfileId,
    selectProfile,
    addProfile,
    duplicateProfile,
    deleteProfile,
    setName,
    setStrictness,
    resetToDefault,
    importText,
  } = useStore()
  const fileRef = useRef<HTMLInputElement>(null)
  const [showHelp, setShowHelp] = useState(true)

  const onImport = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => importText(String(reader.result), file.name.replace(/\.filter$/i, ''))
    reader.readAsText(file)
  }

  return (
    <div className="app">
      {/* ---- masthead ---- */}
      <header className="masthead">
        <div className="brand">
          <div className="sigil">⚒</div>
          <div>
            <h1>Filter Forge</h1>
            <p className="tagline">Path of Exile 2 loot filter builder</p>
          </div>
        </div>

        <div className="spacer" />

        <div className="group">
          <span className="glabel">Filter Profile</span>
          <div className="grow profile-bar">
            <select value={activeProfileId} onChange={(e) => selectProfile(e.target.value)} title="Active profile">
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.filter.name}
                </option>
              ))}
            </select>
            <button className="icon" onClick={addProfile} title="New profile">＋</button>
            <button className="icon" onClick={duplicateProfile} title="Duplicate profile">⧉</button>
            <button
              className="icon danger"
              disabled={profiles.length <= 1}
              onClick={() => confirm(`Delete profile “${filter.name}”?`) && deleteProfile(activeProfileId)}
              title="Delete profile"
            >
              🗑
            </button>
          </div>
        </div>

        <div className="group">
          <span className="glabel">Filter Name</span>
          <input
            className="fname"
            type="text"
            value={filter.name}
            onChange={(e) => setName(e.target.value)}
            title="Used as the downloaded file name"
          />
        </div>

        <div className="group">
          <span className="glabel">File</span>
          <div className="grow">
            <button onClick={() => fileRef.current?.click()}>Import .filter</button>
            <input
              ref={fileRef}
              type="file"
              accept=".filter,text/plain"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) onImport(f)
                e.target.value = ''
              }}
            />
            <button
              className="ghost danger"
              onClick={() =>
                confirm('Reset this profile to the default filter? Current edits will be lost.') &&
                resetToDefault()
              }
            >
              Reset
            </button>
            <button className="ghost" onClick={() => setShowHelp((v) => !v)} title="Toggle help">
              {showHelp ? '✕ Help' : '? Help'}
            </button>
          </div>
        </div>
      </header>

      {/* ---- strictness spotlight ---- */}
      <div className="controlbar">
        <span className="ctitle">Strictness</span>
        <div className="seg">
          {STRICTNESS_LEVELS.map((lvl, i) => (
            <button key={lvl} className={i === filter.strictness ? 'on' : ''} onClick={() => setStrictness(i)}>
              {lvl}
            </button>
          ))}
        </div>
        <span className="strictness-desc">
          <b>{STRICTNESS_LEVELS[filter.strictness]}:</b> {STRICTNESS_DESC[filter.strictness]}
        </span>
      </div>

      {/* ---- how-it-works strip ---- */}
      {showHelp && (
        <div className="help-strip">
          <span className="step">
            <span className="num">1</span>
            Set <b>Strictness</b> for how much loot to show
          </span>
          <span className="step">
            <span className="num">2</span>
            Pick a rule on the left, then <b>recolor &amp; restyle</b> it
          </span>
          <span className="step">
            <span className="num">3</span>
            <b>Download .filter</b> and drop it in your PoE2 folder
          </span>
          <div className="spacer" />
          <span style={{ fontStyle: 'italic', color: 'var(--faint)' }}>Everything auto-saves in your browser.</span>
        </div>
      )}

      <div className="cols">
        <Sidebar />
        <RuleEditor />
        <RightPanel />
      </div>
    </div>
  )
}
