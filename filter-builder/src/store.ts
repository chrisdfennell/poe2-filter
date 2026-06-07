import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Rule, RuleStyle, Conditions, FilterState } from './types'
import { makeDefaultFilter } from './data/defaults'
import { importFilterState } from './filter/parse'

export type Profile = { id: string; filter: FilterState }

type Store = {
  profiles: Profile[]
  activeProfileId: string
  selectedRuleId: string | null

  // profiles
  selectProfile: (id: string) => void
  addProfile: () => void
  duplicateProfile: () => void
  deleteProfile: (id: string) => void

  // selection
  selectRule: (id: string | null) => void

  // active-filter top-level
  setName: (name: string) => void
  setStrictness: (s: number) => void
  resetToDefault: () => void
  importText: (text: string, name: string) => void

  // rule mutations (operate on the active profile)
  updateRule: (id: string, patch: Partial<Rule>) => void
  updateStyle: (id: string, patch: Partial<RuleStyle>) => void
  updateConditions: (id: string, patch: Partial<Conditions>) => void
  toggleRule: (id: string) => void
  duplicateRule: (id: string) => void
  deleteRule: (id: string) => void
  moveRule: (id: string, dir: -1 | 1) => void
  moveRuleBefore: (draggedId: string, targetId: string) => void
  moveRuleToCategoryEnd: (draggedId: string, categoryId: string) => void
}

// Deterministic id helpers (no Math.random / Date — keeps persistence stable).
const hash = (s: string): number => {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i)
  return h
}
const nextProfileId = (profiles: Profile[]): string => {
  const max = profiles.reduce((m, p) => {
    const n = parseInt(p.id.replace(/^p/, ''), 10)
    return Number.isFinite(n) ? Math.max(m, n) : m
  }, 0)
  return `p${max + 1}`
}

const patchRule = (rules: Rule[], id: string, fn: (r: Rule) => Rule): Rule[] =>
  rules.map((r) => (r.id === id ? fn(r) : r))

export const useStore = create<Store>()(
  persist(
    (set) => {
      // Apply a transform to the active profile's filter.
      const mutate = (fn: (f: FilterState) => FilterState) =>
        set((st) => ({
          profiles: st.profiles.map((p) =>
            p.id === st.activeProfileId ? { ...p, filter: fn(p.filter) } : p,
          ),
        }))

      const mutateRules = (fn: (rules: Rule[]) => Rule[]) =>
        mutate((f) => ({ ...f, rules: fn(f.rules) }))

      const firstProfile = (): Profile => ({ id: 'p1', filter: makeDefaultFilter() })

      return {
        profiles: [firstProfile()],
        activeProfileId: 'p1',
        selectedRuleId: makeDefaultFilter().rules[0]?.id ?? null,

        selectProfile: (id) =>
          set((st) => {
            const p = st.profiles.find((x) => x.id === id) ?? st.profiles[0]
            return { activeProfileId: p.id, selectedRuleId: p.filter.rules[0]?.id ?? null }
          }),

        addProfile: () =>
          set((st) => {
            const id = nextProfileId(st.profiles)
            const filter = makeDefaultFilter()
            filter.name = `Filter ${st.profiles.length + 1}`
            return {
              profiles: [...st.profiles, { id, filter }],
              activeProfileId: id,
              selectedRuleId: filter.rules[0]?.id ?? null,
            }
          }),

        duplicateProfile: () =>
          set((st) => {
            const src = st.profiles.find((p) => p.id === st.activeProfileId)
            if (!src) return st
            const id = nextProfileId(st.profiles)
            const filter: FilterState = JSON.parse(JSON.stringify(src.filter))
            filter.name = `${src.filter.name} (copy)`
            return {
              profiles: [...st.profiles, { id, filter }],
              activeProfileId: id,
              selectedRuleId: filter.rules[0]?.id ?? null,
            }
          }),

        deleteProfile: (id) =>
          set((st) => {
            if (st.profiles.length <= 1) return st // always keep one
            const profiles = st.profiles.filter((p) => p.id !== id)
            const active =
              st.activeProfileId === id ? profiles[0] : profiles.find((p) => p.id === st.activeProfileId)!
            return {
              profiles,
              activeProfileId: active.id,
              selectedRuleId: active.filter.rules[0]?.id ?? null,
            }
          }),

        selectRule: (id) => set({ selectedRuleId: id }),

        setName: (name) => mutate((f) => ({ ...f, name })),
        setStrictness: (s) => mutate((f) => ({ ...f, strictness: Math.max(0, Math.min(4, s)) })),

        resetToDefault: () => {
          const filter = makeDefaultFilter()
          mutate(() => filter)
          set({ selectedRuleId: filter.rules[0]?.id ?? null })
        },

        importText: (text, name) =>
          set((st) => {
            const filter = importFilterState(text, name)
            const id = nextProfileId(st.profiles)
            return {
              profiles: [...st.profiles, { id, filter }],
              activeProfileId: id,
              selectedRuleId: filter.rules[0]?.id ?? null,
            }
          }),

        updateRule: (id, patch) => mutateRules((rs) => patchRule(rs, id, (r) => ({ ...r, ...patch }))),
        updateStyle: (id, patch) =>
          mutateRules((rs) => patchRule(rs, id, (r) => ({ ...r, style: { ...r.style, ...patch } }))),
        updateConditions: (id, patch) =>
          mutateRules((rs) =>
            patchRule(rs, id, (r) => ({ ...r, conditions: { ...r.conditions, ...patch } })),
          ),
        toggleRule: (id) => mutateRules((rs) => patchRule(rs, id, (r) => ({ ...r, enabled: !r.enabled }))),

        duplicateRule: (id) =>
          mutate((f) => {
            const idx = f.rules.findIndex((r) => r.id === id)
            if (idx < 0) return f
            const copy: Rule = JSON.parse(JSON.stringify(f.rules[idx]))
            copy.id = `dup${Math.abs(hash(id + f.rules.length)).toString(36)}`
            copy.name = `${f.rules[idx].name} (copy)`
            const rules = [...f.rules]
            rules.splice(idx + 1, 0, copy)
            set({ selectedRuleId: copy.id })
            return { ...f, rules }
          }),

        deleteRule: (id) =>
          set((st) => {
            const profiles = st.profiles.map((p) =>
              p.id === st.activeProfileId
                ? { ...p, filter: { ...p.filter, rules: p.filter.rules.filter((r) => r.id !== id) } }
                : p,
            )
            const active = profiles.find((p) => p.id === st.activeProfileId)!
            const selectedRuleId =
              st.selectedRuleId === id ? active.filter.rules[0]?.id ?? null : st.selectedRuleId
            return { profiles, selectedRuleId }
          }),

        moveRule: (id, dir) =>
          mutateRules((rs) => {
            const rules = [...rs]
            const idx = rules.findIndex((r) => r.id === id)
            const next = idx + dir
            if (idx < 0 || next < 0 || next >= rules.length) return rs
            ;[rules[idx], rules[next]] = [rules[next], rules[idx]]
            return rules
          }),

        moveRuleBefore: (draggedId, targetId) =>
          mutateRules((rs) => {
            if (draggedId === targetId) return rs
            const rules = [...rs]
            const from = rules.findIndex((r) => r.id === draggedId)
            if (from < 0) return rs
            const [moved] = rules.splice(from, 1)
            const to = rules.findIndex((r) => r.id === targetId)
            if (to < 0) return [...rules, moved]
            moved.categoryId = rules[to].categoryId
            rules.splice(to, 0, moved)
            return rules
          }),

        moveRuleToCategoryEnd: (draggedId, categoryId) =>
          mutateRules((rs) => {
            const rules = [...rs]
            const from = rules.findIndex((r) => r.id === draggedId)
            if (from < 0) return rs
            const [moved] = rules.splice(from, 1)
            moved.categoryId = categoryId
            let lastIdx = -1
            rules.forEach((r, i) => {
              if (r.categoryId === categoryId) lastIdx = i
            })
            if (lastIdx < 0) rules.push(moved)
            else rules.splice(lastIdx + 1, 0, moved)
            return rules
          }),
      }
    },
    {
      name: 'poe2-filter-builder',
      version: 2,
      // Migrate the old single-filter shape into a one-profile list.
      migrate: (persisted: unknown, version: number) => {
        const p = persisted as Record<string, unknown> | undefined
        if (p && version < 2 && p.filter) {
          return {
            profiles: [{ id: 'p1', filter: p.filter }],
            activeProfileId: 'p1',
            selectedRuleId: p.selectedRuleId ?? null,
          } as unknown as Store
        }
        return persisted as Store
      },
    },
  ),
)

// Reactive selector for the active profile's filter.
export const useActiveFilter = (): FilterState =>
  useStore((s) => {
    const p = s.profiles.find((x) => x.id === s.activeProfileId)
    return (p ?? s.profiles[0]).filter
  })
