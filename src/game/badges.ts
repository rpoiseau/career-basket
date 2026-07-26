import { isHallOfFame } from './awards'
import type { Career } from './types'

/** Libellés des paliers, index = niveau (0 = non débloqué). */
export const TIER_LABELS = ['', 'Bronze', 'Argent', 'Or', 'Hall of Fame']

/** Renvoie le plus haut palier atteint (0 à `thresholds.length`) pour une valeur cumulée. */
function tierFromThresholds(value: number, thresholds: number[]): number {
  let level = 0
  for (const t of thresholds) if (value >= t) level++
  return level
}

/** Badge transversal aux carrières : débloqué une fois, jamais retiré, persisté dans le panthéon. */
export interface Badge {
  id: string
  label: string
  description: string
  icone: string
  check: (career: Career) => boolean
  /**
   * Badges à paliers uniquement : niveau atteint (1 = Bronze … 4 = Hall of Fame).
   * Absent pour les badges tout-ou-rien (`check` seul fait foi).
   */
  tier?: (career: Career) => number
}

function maxSameTeamSeasons(career: Career): number {
  const counts = new Map<string, number>()
  for (const s of career.saisons) counts.set(s.teamId, (counts.get(s.teamId) ?? 0) + 1)
  return Math.max(0, ...counts.values())
}

function maxConsecutiveTitles(career: Career): number {
  let best = 0
  let current = 0
  for (const s of career.saisons) {
    if (s.trophies.includes('Champion NBA')) {
      current += 1
      best = Math.max(best, current)
    } else {
      current = 0
    }
  }
  return best
}

export const BADGES: Badge[] = [
  {
    id: 'hall-of-fame',
    label: 'Hall of Fame',
    description: 'Intronisé au Hall of Fame en fin de carrière.',
    icone: '🏛️',
    check: (c) => isHallOfFame(c),
  },
  {
    id: 'goat',
    label: 'GOAT',
    description: 'Score de légende hors norme (> 4000) et Hall of Fame.',
    icone: '🐐',
    check: (c) => isHallOfFame(c) && c.legendScore > 4000,
  },
  {
    id: 'dynastie',
    label: 'Dynastie',
    description: 'Champion NBA deux saisons de suite.',
    icone: '👑',
    check: (c) => maxConsecutiveTitles(c) >= 2,
  },
  {
    id: 'franchise-player',
    label: 'Franchise Player',
    description: '8 saisons ou plus dans la même franchise.',
    icone: '🎽',
    check: (c) => maxSameTeamSeasons(c) >= 8,
  },
  {
    id: 'iron-man',
    label: 'Iron Man',
    description: 'Longévité en carrière : 10 saisons (Bronze) à 20 saisons (Hall of Fame).',
    icone: '🛡️',
    tier: (c) => tierFromThresholds(c.saisons.length, [10, 15, 18, 20]),
    check: (c) => c.saisons.length >= 10,
  },
  {
    id: 'multi-mvp',
    label: 'Multi-MVP',
    description: 'Trophées de MVP en carrière : 1 (Bronze) à 5 (Hall of Fame).',
    icone: '⭐',
    tier: (c) => tierFromThresholds(c.cumul.mvp, [1, 2, 3, 5]),
    check: (c) => c.cumul.mvp >= 1,
  },
  {
    id: 'cendrillon',
    label: 'Cendrillon',
    description: 'Drafté hors du top 20, devenu joueur du Hall of Fame.',
    icone: '🥿',
    check: (c) => (c.draftRang ?? 0) > 20 && isHallOfFame(c),
  },
  {
    id: 'increvable',
    label: 'Increvable',
    description: 'Revenu de 3 blessures ou plus sans quitter la ligue.',
    icone: '🩹',
    check: (c) => c.blessuresSubies >= 3,
  },
  {
    id: 'sniper',
    label: 'Sniper',
    description: 'Un match à 50 points ou plus en carrière.',
    icone: '🎯',
    check: (c) => c.careerHighs.ptsMatch >= 50,
  },
  {
    id: 'century-club',
    label: 'Club des points',
    description: 'Points marqués en carrière : 10 000 (Bronze) à 25 000 (Hall of Fame).',
    icone: '💯',
    tier: (c) => tierFromThresholds(c.cumul.pts, [10000, 15000, 20000, 25000]),
    check: (c) => c.cumul.pts >= 10000,
  },
]

/** Évalue tous les badges pour une carrière terminée et renvoie les ids débloqués. */
export function evaluateBadges(career: Career): string[] {
  return BADGES.filter((b) => b.check(career)).map((b) => b.id)
}

/** Niveau atteint pour un badge donné (0 = non débloqué). Retombe sur 0/1 pour les badges tout-ou-rien. */
export function badgeTier(badge: Badge, career: Career): number {
  if (badge.tier) return badge.tier(career)
  return badge.check(career) ? 1 : 0
}

/** Niveaux atteints pour tous les badges d'une carrière terminée, indexés par id (0 = absent). */
export function evaluateBadgeTiers(career: Career): Record<string, number> {
  const out: Record<string, number> = {}
  for (const b of BADGES) {
    const level = badgeTier(b, career)
    if (level > 0) out[b.id] = level
  }
  return out
}
