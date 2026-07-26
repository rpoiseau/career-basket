import type { AttrKey, Player } from './types'
import { hasTrait } from './traits'
import { randInt, type Rng } from './rng'

// ─────────────────────────────────────────────────────────────────────────────
// Blessures typées : chaque saison comporte un risque de blessure réelle, avec une
// durée en matchs manqués (pas un simple malus de forme abstrait). Les plus graves
// laissent une séquelle durable et grignotent une partie de la saison suivante.
// ─────────────────────────────────────────────────────────────────────────────

export type Gravite = 'legere' | 'moderee' | 'severe'

export interface InjuryType {
  id: string
  label: string
  zone: string
  gravite: Gravite
  matchsMin: number
  matchsMax: number
  /** Risque de rechute si l'on force un retour anticipé (voir l'évènement « La reprise »). */
  risqueRechute: number
  /** Pénalité durable sur un attribut, pour les blessures les plus graves. */
  sequelle?: { attr: AttrKey; valeur: number }
  /** Fraction de la saison suivante encore amputée (rupture de LCA, tendon d'Achille...). */
  saisonSuivanteAmputee?: number
}

export const INJURIES: InjuryType[] = [
  { id: 'cheville', label: 'Entorse de la cheville', zone: 'cheville', gravite: 'legere', matchsMin: 2, matchsMax: 6, risqueRechute: 0.1 },
  { id: 'epaule', label: 'Contusion à l’épaule', zone: 'épaule', gravite: 'legere', matchsMin: 3, matchsMax: 8, risqueRechute: 0.08 },
  { id: 'dos', label: 'Douleurs chroniques au dos', zone: 'dos', gravite: 'legere', matchsMin: 4, matchsMax: 14, risqueRechute: 0.22 },
  { id: 'commotion', label: 'Commotion cérébrale', zone: 'tête', gravite: 'moderee', matchsMin: 3, matchsMax: 10, risqueRechute: 0.05 },
  { id: 'main', label: 'Fracture de la main', zone: 'main', gravite: 'moderee', matchsMin: 8, matchsMax: 12, risqueRechute: 0.08 },
  { id: 'ischio', label: 'Déchirure aux ischio-jambiers', zone: 'ischio-jambiers', gravite: 'moderee', matchsMin: 10, matchsMax: 20, risqueRechute: 0.18 },
  {
    id: 'genou-lca',
    label: 'Rupture du ligament croisé (genou)',
    zone: 'genou',
    gravite: 'severe',
    matchsMin: 58,
    matchsMax: 82,
    risqueRechute: 0.06,
    sequelle: { attr: 'athletisme', valeur: -3 },
    saisonSuivanteAmputee: 0.35,
  },
  {
    id: 'achille',
    label: 'Rupture du tendon d’Achille',
    zone: 'cheville',
    gravite: 'severe',
    matchsMin: 55,
    matchsMax: 75,
    risqueRechute: 0.06,
    sequelle: { attr: 'athletisme', valeur: -5 },
    saisonSuivanteAmputee: 0.3,
  },
]

const BY_ID = new Map(INJURIES.map((i) => [i.id, i]))

export function getInjury(id: string): InjuryType {
  const i = BY_ID.get(id)
  if (!i) throw new Error(`Blessure inconnue : ${id}`)
  return i
}

/** Répartit les blessures par gravité, pondérées par l'âge : les organismes âgés sont plus exposés aux graves. */
function poolForAge(age: number): { injury: InjuryType; poids: number }[] {
  const facteurGrave = Math.max(0, age - 28) * 0.15
  return INJURIES.map((injury) => {
    let poids = injury.gravite === 'legere' ? 3 : injury.gravite === 'moderee' ? 1.4 : 0.12
    if (injury.gravite === 'severe') poids += facteurGrave * 0.1
    return { injury, poids }
  })
}

function pickWeighted(rng: Rng, pool: { injury: InjuryType; poids: number }[]): InjuryType {
  const total = pool.reduce((s, p) => s + p.poids, 0)
  let r = rng() * total
  for (const p of pool) {
    r -= p.poids
    if (r <= 0) return p.injury
  }
  return pool[pool.length - 1].injury
}

export interface SeasonInjuryResult {
  injury: InjuryType | null
  /** Matchs manqués sur la saison en cours (0 si indemne). */
  matchsManques: number
  /** Texte affiché au joueur (résumé, sans le détail de résolution qui vient de l'évènement dédié). */
  recit: string | null
}

/**
 * Tire le risque de blessure d'une saison entière : plus probable si la santé est basse
 * ou l'âge élevé, modulé par les traits Ironman (encaisse mieux) et Verre en cristal
 * (rechute plus souvent). Applique immédiatement la perte de forme et l'éventuelle
 * séquelle durable ; le nombre de matchs manqués nourrit directement `simulateStats`.
 */
export function rollSeasonInjury(rng: Rng, player: Player, traits: string[] = []): SeasonInjuryResult {
  const traitMult = hasTrait(traits, 'ironman') ? 0.72 : hasTrait(traits, 'verre-cristal') ? 1.35 : 1
  const risk = (0.1 + (100 - player.sante) / 420 + Math.max(0, player.age - 30) * 0.018) * traitMult
  if (rng() >= risk) return { injury: null, matchsManques: 0, recit: null }

  const injury = pickWeighted(rng, poolForAge(player.age))
  const matchsManques = randInt(rng, injury.matchsMin, injury.matchsMax)
  const recit = `${injury.label} (−${matchsManques} match${matchsManques > 1 ? 's' : ''} de forme).`
  return { injury, matchsManques, recit }
}

/** Perte de forme immédiate causée par une blessure, proportionnelle à sa gravité. */
export function injuryHealthPenalty(injury: InjuryType, matchsManques: number): number {
  return Math.round(6 + matchsManques * 0.35)
}
