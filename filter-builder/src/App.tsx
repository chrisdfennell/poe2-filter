import { useRef } from 'react'
import { useStore, useActiveFilter } from './store'
import { STRICTNESS_LEVELS } from './types'
import { Sidebar } from './components/Sidebar'
import { RuleEditor } from './components/RuleEditor'
import { RightPanel } from './components/RightPanel'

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

  const onImport = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const name = file.name.replace(/\.filter$/i, '')
      importText(String(reader.result), name)
    }
    reader.readAsText(file)
  }

  return (
    <div className="app">
      <div className="topbar">
        <h1>⚒ PoE2 Filter Builder</h1>

        <div className="profile-bar">
          <select
            value={activeProfileId}
            onChange={(e) => selectProfile(e.target.value)}
            title="Active profile"
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.filter.name}
              </option>
            ))}
          </select>
          <button onClick={addProfile} title="New profile">
            +
          </button>
          <button onClick={duplicateProfile} title="Duplicate profile">
            ⧉
          </button>
          <button
            className="danger"
            disabled={profiles.length <= 1}
            onClick={() => {
              if (confirm(`Delete profile “${filter.name}”?`)) deleteProfile(activeProfileId)
            }}
            title="Delete profile"
          >
            🗑
          </button>
        </div>

        <input
          type="text"
          value={filter.name}
          onChange={(e) => setName(e.target.value)}
          title="Filter name (used for the downloaded file)"
        />

        <div className="strictness">
          <span className="pill">Strictness</span>
          <input
            type="range"
            min={0}
            max={4}
            value={filter.strictness}
            onChange={(e) => setStrictness(+e.target.value)}
          />
          <span className="pill" style={{ minWidth: 90, textAlign: 'center', color: 'var(--gold)' }}>
            {STRICTNESS_LEVELS[filter.strictness]}
          </span>
        </div>

        <div className="spacer" />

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
          onClick={() => {
            if (confirm('Reset this profile to the default all-purpose filter? Current edits will be lost.'))
              resetToDefault()
          }}
        >
          Reset
        </button>
      </div>

      <div className="cols">
        <Sidebar />
        <RuleEditor />
        <RightPanel />
      </div>
    </div>
  )
}
