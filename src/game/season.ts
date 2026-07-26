import type { Player, StatLine } from './types'
import { gaussian, type Rng } from './rng'

/** Modificateurs de saison issus de l'entraînement / du match-clé. */
export interface SeasonMods {
  /** Multiplicateur léger appliqué aux stats offensives (défaut 1). */
  statMult?: number
}

/** Contexte de rotation dans lequel la saison se joue (voir `role.ts`). */
export interface RoleInput {
  /** Minutes par match accordées par le coach. */
  minutes: number
  /** Part de la charge offensive de l'équipe, 0–1. */
  usage: number
  /** Matchs manqués sur blessure. */
  matchsManques?: number
}

/**
 * Simule la stat line d'une saison. La production ne découle pas du niveau brut mais de
 * la **charge réelle** : minutes accordées × part du ballon. C'est ce qui fait qu'un
 * second choix de draft sur une équipe en reconstruction explose ses stats pendant qu'un
 * même joueur, placé derrière une superstar, tourne à huit points.
 * Déterministe par seed.
 */
export function simulateStats(
  rng: Rng,
  player: Player,
  role: RoleInput,
  mods: SeasonMods = {},
): StatLine {
  const a = player.attrs
  const health = player.sante / 100
  const mult = mods.statMult ?? 1

  const matchs = Math.max(0, Math.min(82, 82 - (role.matchsManques ?? 0)))
  // La forme grignote les minutes sans faire manquer de match.
  const minutes = round1(clamp(role.minutes * (0.9 + 0.1 * health), 5, 40))
  // Possessions finies par le joueur : le moteur de toute sa production offensive.
  const charge = minutes * role.usage

  const qualiteTir = (a.tir * 0.35 + a.tir3 * 0.3 + a.finition * 0.35) / 70
  const pts = round1(gaussian(rng, charge * 2.5 * qualiteTir, charge * 0.16, 0.4, 38) * mult)

  // Rebonds et passes suivent surtout les minutes, avec une courbe non linéaire :
  // seuls les vrais spécialistes atteignent les gros volumes.
  const rebBase = Math.pow((a.rebond * 0.8 + a.physique * 0.2) / 100, 1.6)
  const reb = round1(gaussian(rng, rebBase * minutes * 0.45, 0.7, 0.2, 16) * mult)

  const astBase = Math.pow((a.passe * 0.7 + a.qi * 0.3) / 100, 1.7)
  const ast = round1(gaussian(rng, astBase * minutes * 0.36 * (1 + role.usage), 0.6, 0.1, 13) * mult)

  const stl = round1(gaussian(rng, ((a.defense * 0.5 + a.athletisme * 0.5) / 100) * minutes * 0.055, 0.25, 0.05, 3.2))
  const blk = round1(gaussian(rng, ((a.defense * 0.5 + a.physique * 0.5) / 100) * minutes * 0.055, 0.25, 0, 3.6))

  const fgPct = clampPct(gaussian(rng, 42 + (a.finition - 55) * 0.18 + (a.tir - 55) * 0.12, 2, 36, 62))
  const tpPct = clampPct(gaussian(rng, 32 + (a.tir3 - 55) * 0.22, 2.5, 22, 46))
  const ftPct = clampPct(gaussian(rng, 70 + (a.tir - 55) * 0.28, 4, 45, 93))

  // Un joueur qui a beaucoup le ballon en perd davantage.
  const to = round1(gaussian(rng, 0.4 + pts * 0.05 + ast * 0.18, 0.3, 0.2, 5.5))
  const tpm = round1(Math.min(pts / 3, (a.tir3 / 100) * charge * 0.33))

  return {
    matchs,
    minutes,
    pts,
    reb,
    ast,
    stl,
    blk,
    to,
    tpm,
    fgPct,
    tpPct,
    ftPct,
    ...countDoubles(rng, pts, reb, ast, matchs),
  }
}

/**
 * Estime le nombre de double-doubles et triple-doubles d'une saison à partir des moyennes :
 * plus une moyenne approche 10, plus la catégorie tombe souvent sur un match donné.
 */
function countDoubles(
  rng: Rng,
  pts: number,
  reb: number,
  ast: number,
  matchs: number,
): { doubleDoubles: number; tripleDoubles: number } {
  // Probabilité qu'une catégorie atteigne 10 sur un match donné, à partir de sa moyenne.
  const p = (moyenne: number) => Math.max(0, Math.min(0.97, (moyenne - 4) / 9))
  const [a, b, c] = [p(pts), p(reb), p(ast)].sort((x, y) => y - x)
  const triple = a * b * c
  // Au moins deux catégories à 10 : total des paires, moins le triple compté trois fois.
  const double = a * b + a * c + b * c - 2 * triple
  const jitter = 0.85 + rng() * 0.3
  return {
    doubleDoubles: Math.round(double * matchs * jitter),
    tripleDoubles: Math.round(triple * matchs * jitter),
  }
}

/**
 * Estime le meilleur match (points) d'une saison à partir de la moyenne : une pointe
 * plausible au-dessus de la moyenne. Sert aux records de match. Déterministe par seed.
 */
export function seasonBestGame(rng: Rng, ptsMoyen: number): number {
  return Math.round(gaussian(rng, ptsMoyen * 1.7 + 10, 6, Math.ceil(ptsMoyen), 81))
}

/**
 * Même principe pour les rebonds et les passes : une pointe plausible au-dessus de la
 * moyenne, plafonnée sous les records absolus (55 rebonds, 30 passes).
 */
export function seasonBestRebounds(rng: Rng, rebMoyen: number): number {
  return Math.round(gaussian(rng, rebMoyen * 1.9 + 4, 3, Math.ceil(rebMoyen), 40))
}

export function seasonBestAssists(rng: Rng, astMoyen: number): number {
  return Math.round(gaussian(rng, astMoyen * 1.9 + 3, 2.5, Math.ceil(astMoyen), 25))
}

function round1(v: number): number {
  return Math.round(v * 10) / 10
}
function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}
function clampPct(v: number): number {
  return Math.round(Math.max(30, Math.min(65, v)) * 10) / 10
}
