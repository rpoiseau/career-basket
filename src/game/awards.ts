import type { Career, Player, SeasonRecord, StatLine } from './types'
import { overall } from './attributes'
import { awardLabel, isAllNBA } from '../data/awards'
import type { Rng } from './rng'

/** Rangs de courses individuelles (voir `mvpRank`/`dpoyRank`/`royRank` dans `season.ts`) : 1 = trophée gagné. */
export interface AwardRanks {
  mvp: number
  dpoy: number
  /** Uniquement défini en saison rookie. */
  roy?: number
}

/** Performance du joueur dans les tours décisifs de playoffs, pour les trophées qui en dépendent. */
export interface PlayoffPerf {
  wonConfFinals: boolean
  wonFinals: boolean
  /** Points marqués sur la manche jouée en finale de conférence (si disputée). */
  confFinalsPoints?: number
  /** Points marqués sur la manche jouée en Finale NBA (si disputée). */
  finalsPoints?: number
  conference: 'Est' | 'Ouest'
}

/** Attribue les trophées individuels d'une saison selon les perfs, l'overall et le rang dans les courses. */
export function computeTrophies(
  rng: Rng,
  player: Player,
  stats: StatLine,
  playoffs: string,
  ranks: AwardRanks,
  playoffPerf?: PlayoffPerf,
): string[] {
  const trophies: string[] = []
  const ovr = overall(player.attrs, player.poste)
  const box = stats.pts + stats.reb + stats.ast

  // All-Star : bon niveau de production et de standing.
  if (box > 24 && ovr > 74 && rng() < 0.85) trophies.push(awardLabel('all-star'))

  // MVP, Défenseur de l'année, Rookie de l'année : rang 1 de la course correspondante.
  if (ranks.mvp === 1) trophies.push(awardLabel('mvp'))
  if (ranks.dpoy === 1) trophies.push(awardLabel('dpoy'))
  if (ranks.roy === 1) trophies.push(awardLabel('roy'))

  // Équipes-types All-NBA : dérivées du rang MVP, qui classe la ligue entière.
  // 5 joueurs par équipe-type, donc le rang décide directement du niveau atteint.
  if (ranks.mvp <= 5) trophies.push(awardLabel('all-nba-1'))
  else if (ranks.mvp <= 10) trophies.push(awardLabel('all-nba-2'))
  else if (ranks.mvp <= 15) trophies.push(awardLabel('all-nba-3'))

  // Équipes-types défensives : même principe, sur le rang DPOY.
  if (ranks.dpoy <= 5) trophies.push(awardLabel('all-defensive-1'))
  else if (ranks.dpoy <= 10) trophies.push(awardLabel('all-defensive-2'))

  // Équipes-types rookies (saison rookie uniquement).
  if (ranks.roy != null) {
    if (ranks.roy <= 5) trophies.push(awardLabel('all-rookie-1'))
    else if (ranks.roy <= 10) trophies.push(awardLabel('all-rookie-2'))
  }

  // Titre NBA + trophées de playoffs, liés à la perf réelle des manches jouées.
  if (playoffPerf?.wonConfFinals) {
    const merit = (playoffPerf.confFinalsPoints ?? 0) * 0.6 + (ovr - 70) * 0.5
    if (rng() < clamp01(merit / 30)) {
      trophies.push(
        awardLabel(playoffPerf.conference === 'Est' ? 'conf-finals-mvp-est' : 'conf-finals-mvp-ouest'),
      )
    }
  }
  if (playoffs === 'Champion') {
    trophies.push(awardLabel('champion'))
    const merit = (playoffPerf?.finalsPoints ?? 0) * 0.6 + (ovr - 70) * 0.5
    if (rng() < clamp01(merit / 30)) trophies.push(awardLabel('finals-mvp'))
  }
  return trophies
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

export function isHallOfFame(career: Career): boolean {
  const c = career.cumul
  const score = c.titres * 3 + c.mvp * 4 + c.allStar + c.pts / 8000
  return score >= 8
}

/** Score de légende final : synthèse chiffrée d'une carrière. */
export function computeLegendScore(career: Career): number {
  const c = career.cumul
  const saisons = career.saisons.length
  let score = 0
  score += c.pts * 0.01
  score += c.reb * 0.008
  score += c.ast * 0.01
  score += c.titres * 250
  score += c.mvp * 400
  score += c.allStar * 90
  score += saisons * 20
  // Bonus de longévité au sommet.
  const peakOvr = Math.max(0, ...career.saisons.map((s) => s.overall))
  score += Math.max(0, peakOvr - 80) * 15
  return Math.round(score)
}

export function legendTitle(score: number, hof: boolean): string {
  if (hof && score > 4000) return 'GOAT — Immortel du basket'
  if (hof) return 'Légende — Hall of Fame'
  if (score > 2200) return 'Franchise player'
  if (score > 1200) return 'All-Star confirmé'
  if (score > 600) return 'Titulaire solide'
  if (score > 250) return 'Role player apprécié'
  return 'Passage en NBA'
}

/** Met à jour les cumuls de carrière avec une saison jouée. */
export function accumulate(cumul: Career['cumul'], season: SeasonRecord): Career['cumul'] {
  const s = season.stats
  const playoffPts = (season.playoffGames ?? []).reduce((sum, g) => sum + g.points, 0)
  return {
    pts: cumul.pts + Math.round(s.pts * s.matchs),
    reb: cumul.reb + Math.round(s.reb * s.matchs),
    ast: cumul.ast + Math.round(s.ast * s.matchs),
    stl: cumul.stl + Math.round(s.stl * s.matchs),
    blk: cumul.blk + Math.round(s.blk * s.matchs),
    tpm: cumul.tpm + Math.round(s.tpm * s.matchs),
    tripleDoubles: cumul.tripleDoubles + s.tripleDoubles,
    ptsPlayoffs: cumul.ptsPlayoffs + playoffPts,
    titres: cumul.titres + (season.trophies.includes(awardLabel('champion')) ? 1 : 0),
    mvp: cumul.mvp + (season.trophies.includes(awardLabel('mvp')) ? 1 : 0),
    finalsMvp: cumul.finalsMvp + (season.trophies.includes(awardLabel('finals-mvp')) ? 1 : 0),
    allStar: cumul.allStar + (season.trophies.includes(awardLabel('all-star')) ? 1 : 0),
    allNBA: cumul.allNBA + season.trophies.filter(isAllNBA).length,
  }
}

/** Cumuls vides d'une carrière qui démarre. */
export function emptyCumul(): Career['cumul'] {
  return {
    pts: 0,
    reb: 0,
    ast: 0,
    stl: 0,
    blk: 0,
    tpm: 0,
    tripleDoubles: 0,
    ptsPlayoffs: 0,
    titres: 0,
    mvp: 0,
    finalsMvp: 0,
    allStar: 0,
    allNBA: 0,
  }
}

/** Records personnels vides d'une carrière qui démarre. */
export function emptyCareerHighs(): Career['careerHighs'] {
  return { ptsSaison: 0, ptsMatch: 0, rebMatch: 0, astMatch: 0 }
}
