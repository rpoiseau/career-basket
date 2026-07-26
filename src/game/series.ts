import type { Team } from './types'
import { gaussian, pick, type Rng } from './rng'
import { TEAMS } from '../data/teams'

// ─────────────────────────────────────────────────────────────────────────────
// Playoffs jouables : play-in réel, seeding réel au premier tour (1v8, 2v7…), puis des
// séries au meilleur des 7. Toutes les manches d'une série sont simulées automatiquement
// sauf la manche décisive (celle qui peut clore la série) : c'est elle que le joueur dispute
// via le money time séquentiel de `match.ts`.
// ─────────────────────────────────────────────────────────────────────────────

export const PLAYOFF_ROUNDS = 4
export const PLAYOFF_ROUND_LABELS = ['1er tour', 'Demi de conférence', 'Finale de conférence', 'Finale NBA'] as const

export interface SeriesGameLog {
  numero: number
  gagne: boolean
  resultat: string
  ligne: string
  points: number
  /** Manche simulée automatiquement (`false`) ou disputée par le joueur (`true`). */
  decisif: boolean
}

/** Probabilité de gain d'un match donné, à partir de l'écart de force et de l'overall du joueur. */
function winChance(teamForce: number, adversaireForce: number, ovr: number): number {
  const forceDiff = (teamForce - adversaireForce) / 100
  return Math.max(0.2, Math.min(0.85, 0.5 + forceDiff + (ovr - 78) / 200))
}

/** Simule un match automatique (hors manche décisive) : résultat + ligne de stats plausible. */
function simulateAutoGame(rng: Rng, numero: number, teamForce: number, adversaireForce: number, ovr: number): SeriesGameLog {
  const gagne = rng() < winChance(teamForce, adversaireForce, ovr)
  const points = Math.max(6, Math.round(gaussian(rng, 16 + (ovr - 65) * 0.45, 6, 6, 45)))
  const reb = Math.max(1, Math.round(gaussian(rng, 5, 2, 1, 18)))
  const ast = Math.max(0, Math.round(gaussian(rng, 4, 2, 0, 15)))
  const baseScore = 96 + Math.round(rng() * 16)
  const ecart = 3 + Math.round(rng() * 9)
  const scoreToi = gagne ? baseScore + ecart : baseScore
  const scoreEux = gagne ? baseScore : baseScore + ecart
  return {
    numero,
    gagne,
    resultat: `${gagne ? 'Victoire' : 'Défaite'} ${scoreToi}–${scoreEux}`,
    ligne: `${points} pts, ${reb} reb, ${ast} pd`,
    points,
    decisif: false,
  }
}

export interface SeriesBuildup {
  games: SeriesGameLog[]
  scoreToi: number
  scoreEux: number
  /** Numéro de la manche suivante : toujours décisive, l'un des deux camps étant à 3 victoires. */
  prochaineManche: number
}

/**
 * Simule les manches d'une série jusqu'à ce que l'un des deux camps atteigne 3 victoires :
 * comme il faut 4 victoires pour l'emporter, la manche suivante est nécessairement
 * décisive (elle peut clore la série) — c'est elle que le joueur dispute, jamais avant.
 */
export function simulateSeriesBuildup(rng: Rng, teamForce: number, adversaireForce: number, ovr: number): SeriesBuildup {
  const games: SeriesGameLog[] = []
  let scoreToi = 0
  let scoreEux = 0
  let numero = 1
  while (scoreToi < 3 && scoreEux < 3) {
    const game = simulateAutoGame(rng, numero, teamForce, adversaireForce, ovr)
    games.push(game)
    if (game.gagne) scoreToi += 1
    else scoreEux += 1
    numero += 1
  }
  return { games, scoreToi, scoreEux, prochaineManche: numero }
}

/**
 * Poursuit la simulation automatique après la manche décisive, jusqu'à ce que la série
 * se termine (4 victoires d'un côté). Utilisé quand la manche décisive n'a pas suffi à
 * clore la série (ex. le joueur l'emporte alors qu'il était mené 1-3).
 */
export function simulateSeriesRemainder(
  rng: Rng,
  teamForce: number,
  adversaireForce: number,
  ovr: number,
  scoreToi: number,
  scoreEux: number,
  prochainNumero: number,
): SeriesGameLog[] {
  const games: SeriesGameLog[] = []
  let numero = prochainNumero
  let s1 = scoreToi
  let s2 = scoreEux
  while (s1 < 4 && s2 < 4 && numero <= 7) {
    const game = simulateAutoGame(rng, numero, teamForce, adversaireForce, ovr)
    games.push(game)
    if (game.gagne) s1 += 1
    else s2 += 1
    numero += 1
  }
  return games
}

// ────────────────────────────────── Play-in & seeding ─────────────────────────

export interface PlayInOutcome {
  /** Équipe qui décroche le 7e seed direct. */
  seed7: Team
  /** Équipe qui décroche le 8e et dernier ticket. */
  seed8: Team
  recit: string[]
}

/** Probabilité de victoire d'un match de play-in, à partir du seul écart de force. */
export function beatsInPlayIn(rng: Rng, a: Team, b: Team): boolean {
  return rng() < Math.max(0.2, Math.min(0.8, 0.5 + (a.force - b.force) / 150))
}

/**
 * Résout le format réel du play-in NBA à partir des 4 équipes classées 7e à 10e de la
 * conférence : le vainqueur du 7v8 prend le 7e seed direct, le perdant affronte le
 * vainqueur du 9v10 pour le dernier ticket.
 */
export function resolvePlayIn(rng: Rng, seeds7to10: [Team, Team, Team, Team]): PlayInOutcome {
  const [s7, s8, s9, s10] = seeds7to10
  const win78 = beatsInPlayIn(rng, s7, s8) ? s7 : s8
  const lose78 = win78.id === s7.id ? s8 : s7
  const win910 = beatsInPlayIn(rng, s9, s10) ? s9 : s10
  const seed8 = beatsInPlayIn(rng, lose78, win910) ? lose78 : win910

  const recit = [
    `Play-in : ${s7.ville} ${s7.nom} ${win78.id === s7.id ? 'valide sa place de 7e face à' : 's’incline face à'} ${s8.ville} ${s8.nom}.`,
    `Play-in : ${s9.ville} ${s9.nom} vs ${s10.ville} ${s10.nom} pour une dernière chance — ${win910.ville} ${win910.nom} l’emporte.`,
    `Match du 8e seed : ${lose78.ville} ${lose78.nom} vs ${win910.ville} ${win910.nom} → ${seed8.ville} ${seed8.nom} décroche le dernier ticket.`,
  ]
  return { seed7: win78, seed8, recit }
}

/** Équipes 1 à 8 d'une conférence, seeds 7/8 déjà tranchés par le play-in. */
export function seedsOneToEight(teamsRank1to6: Team[], playIn: PlayInOutcome): Team[] {
  return [...teamsRank1to6, playIn.seed7, playIn.seed8]
}

/** Adversaire du premier tour selon le seeding réel (1v8, 2v7, 3v6, 4v5). */
export function firstRoundOpponent(seedToi: number, bySeed1to8: Team[]): Team {
  const seedAdversaire = 9 - seedToi
  return bySeed1to8[seedAdversaire - 1]
}

/**
 * Adversaire des tours suivants (2 à 4) : on ne simule pas l'intégralité du tableau des
 * 29 autres franchises, donc l'adversaire est tiré parmi les équipes les plus fortes de
 * la zone concernée — cohérent avec un tour qui avance, sans complexité inutile.
 */
export function laterRoundOpponent(rng: Rng, round: number, team: Team): Team {
  const pool = TEAMS.filter((t) => t.id !== team.id && (round < 4 ? t.conference === team.conference : t.conference !== team.conference))
  const sorted = [...pool].sort((a, b) => b.force - a.force)
  const windowSize = Math.max(3, Math.round(sorted.length * (round / PLAYOFF_ROUNDS)))
  return pick(rng, sorted.slice(0, windowSize))
}

/** Libellé du parcours playoffs selon le tour où l'élimination survient (ou le titre). */
export function playoffResultLabel(round: number, wonLastRound: boolean): string {
  if (round === PLAYOFF_ROUNDS && wonLastRound) return 'Champion'
  return PLAYOFF_ROUND_LABELS[round - 1]
}

/** Contexte narratif de la manche décisive, tiré au seed selon son numéro dans la série. */
export function decisiveGameFlavor(rng: Rng, numero: number): string {
  if (numero <= 4) return pick(rng, ['Balai en vue', 'Avantage du terrain en jeu'])
  if (numero <= 5) return pick(rng, ['Retour à la maison', 'Dos au mur'])
  if (numero === 6) return pick(rng, ['Élimination directe', 'Le dos au mur'])
  return pick(rng, ['Dernier acte', 'Winner-take-all'])
}
