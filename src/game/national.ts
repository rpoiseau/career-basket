import type { Standing } from './types'
import { competitionFor, nationalTeamOf, type Competition, type Medaille, type NationalTeam } from '../data/nationalTeams'
import { gaussian, type Rng } from './rng'

// ─────────────────────────────────────────────────────────────────────────────
// Étés de sélection nationale : les grandes compétitions internationales (JO, Coupe
// du monde FIBA) tombent certaines années sur le calendrier réel. Un joueur assez coté
// peut représenter son pays d'origine — arbitrage entre gloire immédiate (médaille,
// standing) et fraîcheur pour la saison suivante (santé entamée, intersaison écourtée).
// ─────────────────────────────────────────────────────────────────────────────

export interface NationalInvite {
  competition: Competition
  team: NationalTeam
}

/**
 * Le joueur est-il invité en sélection cette année ? Exige une compétition au calendrier,
 * une sélection existante pour son pays d'origine, et un niveau suffisant (avec une
 * marge : les sélections piochent aussi des joueurs prometteurs, pas seulement les stars).
 */
export function checkNationalInvite(paysOrigine: string, annee: number, ovr: number): NationalInvite | null {
  const competition = competitionFor(annee)
  if (!competition) return null
  const team = nationalTeamOf(paysOrigine)
  if (!team) return null
  if (ovr < team.exigence - 10) return null
  return { competition, team }
}

export interface NationalCampResult {
  medaille: Medaille
  recit: string
  standingDelta: Partial<Standing>
  /** Coût en forme, à répercuter avant l'intersaison suivante. */
  santeDelta: number
}

/**
 * Simule le parcours du joueur avec sa sélection : plus l'équipe est forte, plus la
 * médaille est probable. Le prestige de la compétition (JO > Mondial) pèse sur les
 * gains de standing. Toujours coûteux en forme : l'été est amputé de repos.
 */
export function resolveNationalCamp(rng: Rng, ovr: number, invite: NationalInvite): NationalCampResult {
  const { competition, team } = invite
  // Mérite composite : force de la sélection + apport individuel du joueur.
  const merite = team.force * 0.7 + Math.min(ovr, 95) * 0.3
  const rang = Math.max(1, Math.round(gaussian(rng, 9 - merite / 12, 2.5, 1, 16)))

  let medaille: Medaille = null
  if (rang === 1) medaille = 'Or'
  else if (rang === 2) medaille = 'Argent'
  else if (rang === 3) medaille = 'Bronze'

  const prestigeFactor = competition.prestige / 80
  const standingDelta: Partial<Standing> =
    medaille === 'Or'
      ? { medias: Math.round(14 * prestigeFactor), fans: Math.round(16 * prestigeFactor) }
      : medaille
        ? { medias: Math.round(8 * prestigeFactor), fans: Math.round(9 * prestigeFactor) }
        : { medias: Math.round(3 * prestigeFactor), fans: Math.round(3 * prestigeFactor) }

  const medailleTexte = medaille === 'Or' ? 'médaille d’or' : medaille === 'Argent' ? 'médaille d’argent' : medaille === 'Bronze' ? 'médaille de bronze' : `${rang}e place, sans médaille`
  const recit = `${competition.nom} ${competition.annee} avec ${team.pays} ${team.drapeau} : ${medailleTexte}.`

  return {
    medaille,
    recit,
    standingDelta,
    santeDelta: -Math.round(8 + competition.prestige / 12),
  }
}
