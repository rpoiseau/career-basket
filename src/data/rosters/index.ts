import type { Poste, RealPlayerSeed } from '../../game/types'
import { EAST_ROSTERS } from './east'
import { WEST_ROSTERS } from './west'

/**
 * Saison de référence de l'instantané des effectifs. La ligue vivante part de cette
 * année puis vieillit et se repeuple d'elle-même (retraites + drafts générées), donc
 * rafraîchir ces données ne demande de toucher qu'à `east.ts` / `west.ts`.
 */
export const ROSTER_SEASON = 2026

export const REAL_ROSTERS: RealPlayerSeed[] = [...EAST_ROSTERS, ...WEST_ROSTERS]

const BY_ID = new Map(REAL_ROSTERS.map((p) => [p.id, p]))

export function getRealPlayer(id: string): RealPlayerSeed | undefined {
  return BY_ID.get(id)
}

export function rosterOf(teamId: string): RealPlayerSeed[] {
  return REAL_ROSTERS.filter((p) => p.teamId === teamId)
}

/** Nom complet d'affichage. */
export function fullName(p: { prenom: string; nom: string }): string {
  return `${p.prenom} ${p.nom}`
}

/** Postes voisins, pour évaluer la concurrence réelle sur un créneau de rotation. */
export const POSTES_VOISINS: Record<Poste, Poste[]> = {
  PG: ['PG', 'SG'],
  SG: ['SG', 'PG', 'SF'],
  SF: ['SF', 'SG', 'PF'],
  PF: ['PF', 'SF', 'C'],
  C: ['C', 'PF'],
}

export { EAST_ROSTERS, WEST_ROSTERS }
