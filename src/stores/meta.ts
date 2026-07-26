import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { PantheonEntry } from '../game/types'

const KEY = 'parquet:pantheon'
const BADGES_KEY = 'parquet:badges'

/** Migration douce des anciennes entrées (avant l'ajout des stats détaillées et des badges). */
function migrateEntry(e: PantheonEntry): PantheonEntry {
  return {
    ...e,
    moyennes: e.moyennes ?? { pts: 0, reb: 0, ast: 0 },
    cumul: e.cumul ?? { pts: 0, reb: 0, ast: 0 },
    careerHighs: e.careerHighs ?? { ptsSaison: 0, ptsMatch: 0 },
    equipes: e.equipes ?? [],
    blessuresSubies: e.blessuresSubies ?? 0,
    badges: e.badges ?? [],
  }
}

function load(): PantheonEntry[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    return (JSON.parse(raw) as PantheonEntry[]).map(migrateEntry)
  } catch {
    return []
  }
}

function loadBadges(): string[] {
  try {
    const raw = localStorage.getItem(BADGES_KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

export const useMetaStore = defineStore('meta', () => {
  const pantheon = ref<PantheonEntry[]>(load())
  const unlockedBadges = ref<string[]>(loadBadges())

  /** Ajoute une carrière au panthéon et fusionne ses badges dans le total débloqué (jamais retiré). */
  function addEntry(entry: PantheonEntry) {
    pantheon.value.unshift(entry)
    pantheon.value.sort((a, b) => b.legendScore - a.legendScore)
    pantheon.value = pantheon.value.slice(0, 50)
    const newlyUnlocked = entry.badges.filter((id) => !unlockedBadges.value.includes(id))
    unlockedBadges.value = [...unlockedBadges.value, ...newlyUnlocked]
    persist()
    return newlyUnlocked
  }

  function clear() {
    pantheon.value = []
    unlockedBadges.value = []
    persist()
  }

  function persist() {
    localStorage.setItem(KEY, JSON.stringify(pantheon.value))
    localStorage.setItem(BADGES_KEY, JSON.stringify(unlockedBadges.value))
  }

  return { pantheon, unlockedBadges, addEntry, clear }
})
