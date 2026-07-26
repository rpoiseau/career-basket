import { isHallOfFame } from './awards'
import type { Career } from './types'

/** Badge transversal aux carrières : débloqué une fois, jamais retiré, persisté dans le panthéon. */
export interface Badge {
  id: string
  label: string
  description: string
  icone: string
  check: (career: Career) => boolean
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
    description: 'Une carrière de 15 saisons ou plus.',
    icone: '🛡️',
    check: (c) => c.saisons.length >= 15,
  },
  {
    id: 'multi-mvp',
    label: 'Multi-MVP',
    description: 'Au moins 2 trophées de MVP en carrière.',
    icone: '⭐',
    check: (c) => c.cumul.mvp >= 2,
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
    label: 'Club des 20 000',
    description: '20 000 points ou plus marqués en carrière.',
    icone: '💯',
    check: (c) => c.cumul.pts >= 20000,
  },
]

/** Évalue tous les badges pour une carrière terminée et renvoie les ids débloqués. */
export function evaluateBadges(career: Career): string[] {
  return BADGES.filter((b) => b.check(career)).map((b) => b.id)
}
