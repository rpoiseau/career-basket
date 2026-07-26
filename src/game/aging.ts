import type { Player } from './types'
import { ATTR_KEYS, clampAttr } from './attributes'
import { randInt, type Rng } from './rng'

export interface AgingResult {
  player: Player
}

/**
 * Fait vieillir le joueur d'un an : progression jusqu'au prime (~27-30), déclin ensuite,
 * récupération de forme à l'intersaison. Le risque de blessure, lui, se joue saison par
 * saison dans `injuries.ts` (il doit réduire les matchs joués de la saison en cours, pas
 * seulement pénaliser la suivante).
 */
export function ageOneYear(rng: Rng, player: Player): AgingResult {
  const next: Player = { ...player, attrs: { ...player.attrs } }
  next.age += 1

  // Courbe de développement selon l'âge, modulée par le potentiel caché (≥ 1) : un
  // prospect prometteur progresse plus vite jeune et décline plus lentement en fin de
  // carrière, sans jamais être pénalisé par rapport à la courbe standard.
  const potentiel = player.potentiel ?? 1
  const declineSoftening = 2 - potentiel // ≤ 1 puisque potentiel ≥ 1
  let drift: number
  if (next.age <= 21) drift = 2.4 * potentiel
  else if (next.age <= 27) drift = 1.1 * potentiel
  else if (next.age <= 30) drift = 0
  else if (next.age <= 33) drift = -1.6 * declineSoftening
  else drift = -3.2 * declineSoftening

  // Le mental progresse avec l'expérience, même en fin de carrière.
  for (const key of ATTR_KEYS) {
    const base = key === 'qi' || key === 'mental' ? Math.max(drift, 0.6) : drift
    const jitter = randInt(rng, -1, 1)
    // Les qualités athlétiques déclinent plus vite avec l'âge.
    const athleticPenalty = next.age > 30 && (key === 'athletisme' || key === 'physique') ? -1.2 : 0
    next.attrs[key] = clampAttr(next.attrs[key] + base + jitter + athleticPenalty)
  }

  // Santé : récupération partielle chaque intersaison, plafond baissant avec l'âge.
  const plafond = next.age > 32 ? 88 : 100
  next.sante = Math.min(plafond, next.sante + randInt(rng, 8, 18))

  return { player: next }
}

/** Probabilité que le joueur envisage la retraite (déclin + âge). */
export function shouldConsiderRetirement(player: Player): boolean {
  return player.age >= 34
}
