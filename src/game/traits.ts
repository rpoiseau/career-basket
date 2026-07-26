import type { Career } from './types'

// Traits de caractère : une fois cristallisés, ils ne se retirent jamais et modifient
// durablement les probabilités du jeu (money time, blessures, rôle, contrats...).
// Sept se construisent à partir de tendances latentes accumulées par les choix
// narratifs ; un seul (« Verre en cristal ») se déclenche mécaniquement, sur le vécu
// réel de la carrière plutôt que sur une intention affichée.

export type TendanceKey = 'travail' | 'ego' | 'showman' | 'durete' | 'collectif' | 'loyaute' | 'clutch'

export interface Trait {
  id: string
  label: string
  icone: string
  description: string
  /** Tendance latente qui alimente ce trait. Absent pour les traits mécaniques. */
  tendance?: TendanceKey
  /** Seuil cumulé de la tendance au-delà duquel le trait se cristallise. */
  seuil?: number
  /** Condition alternative pour les traits qui ne viennent pas d'une tendance. */
  check?: (career: Career) => boolean
}

export const TRAITS: Trait[] = [
  {
    id: 'bosseur',
    label: 'Bourreau de travail',
    icone: '💪',
    description: 'Le premier arrivé, le dernier parti en salle. Les mini-défis d’entraînement lui réussissent mieux.',
    tendance: 'travail',
    seuil: 18,
  },
  {
    id: 'diva',
    label: 'Diva',
    icone: '💅',
    description: 'L’image et l’argent avant le collectif. Les dirigeants s’en méfient un peu.',
    tendance: 'ego',
    seuil: 18,
  },
  {
    id: 'chouchou-medias',
    label: 'Chouchou des médias',
    icone: '🎤',
    description: 'La presse t’adore : ta cote médiatique se maintient d’elle-même, saison après saison.',
    tendance: 'showman',
    seuil: 18,
  },
  {
    id: 'ironman',
    label: 'Ironman',
    icone: '🦾',
    description: 'Tu as l’habitude de jouer à travers la douleur. Ton corps encaisse mieux qu’un autre.',
    tendance: 'durete',
    seuil: 18,
  },
  {
    id: 'leader-vocal',
    label: 'Leader vocal',
    icone: '📣',
    description: 'Le vestiaire t’écoute : les coachs t’accordent un peu plus de crédit qu’à un joueur de ton niveau.',
    tendance: 'collectif',
    seuil: 18,
  },
  {
    id: 'loyal',
    label: 'Loyal',
    icone: '🤝',
    description: 'Tu tiens parole et tu restes. Les franchises que tu défends s’en souviennent.',
    tendance: 'loyaute',
    seuil: 18,
  },
  {
    id: 'clutch',
    label: 'Clutch',
    icone: '🥶',
    description: 'Le money time ne te fait pas peur : tes chances y sont légèrement meilleures que la moyenne.',
    tendance: 'clutch',
    seuil: 5,
  },
  {
    id: 'verre-cristal',
    label: 'Verre en cristal',
    icone: '🩹',
    description: 'Ton corps a déjà beaucoup morflé. Le risque de blessure reste plus élevé qu’avant.',
    check: (c) => c.blessuresSubies >= 3,
  },
]

const BY_ID = new Map(TRAITS.map((t) => [t.id, t]))

export function getTrait(id: string): Trait {
  const t = BY_ID.get(id)
  if (!t) throw new Error(`Trait inconnu : ${id}`)
  return t
}

export function hasTrait(traits: string[], id: string): boolean {
  return traits.includes(id)
}

/** Incrémente des tendances latentes, sans plafond (le seuil de cristallisation les lira). */
export function bumpTendances(
  tendances: Record<string, number>,
  deltas: Partial<Record<TendanceKey, number>> | undefined,
): Record<string, number> {
  if (!deltas) return tendances
  const next = { ...tendances }
  for (const [k, v] of Object.entries(deltas)) {
    if (!v) continue
    next[k] = (next[k] ?? 0) + v
  }
  return next
}

/** Traits nouvellement cristallisés depuis la dernière vérification (jamais réévalués une fois acquis). */
export function checkNewTraits(career: Career): string[] {
  const unlocked: string[] = []
  for (const t of TRAITS) {
    if (career.traits.includes(t.id)) continue
    const declenche = t.check ? t.check(career) : (career.tendances[t.tendance!] ?? 0) >= (t.seuil ?? Infinity)
    if (declenche) unlocked.push(t.id)
  }
  return unlocked
}
