import type { Poste, Profil, StatLine, Team } from './types'
import { gaussian, pick, randInt, type Rng } from './rng'
import { TEAMS, getTeam } from '../data/teams'
import { REAL_ROSTERS, ROSTER_SEASON } from '../data/rosters'
import { randomNom, randomPrenom } from '../data/names'

// ─────────────────────────────────────────────────────────────────────────────
// La ligue vivante : les 30 effectifs NBA existent, jouent, vieillissent, changent
// d'équipe et prennent leur retraite pendant que le joueur mène sa carrière. C'est ce
// qui donne un sens concret aux courses individuelles (on est 3e derrière quelqu'un)
// et à la hiérarchie dans son propre vestiaire (voir `role.ts`).
// Tout est déterministe : un même seed rejoue exactement la même ligue.
// ─────────────────────────────────────────────────────────────────────────────

export interface LeaguePlayer {
  id: string
  prenom: string
  nom: string
  poste: Poste
  age: number
  /** Niveau global 0–99. */
  ovr: number
  profil: Profil
  teamId: string
  contratAnnees: number
  /** Stat line de la dernière saison simulée. */
  stats: StatLine
  accolades: { mvp: number; dpoy: number; allNBA: number; allStar: number; titres: number }
  /** Saison d'entrée dans la ligue : identifie la classe de draft. */
  rookieSaison: number
}

/** Bilan d'une franchise sur la saison en cours. */
export interface TeamStanding {
  victoires: number
  defaites: number
  /** Rang dans sa conférence, 1–15. */
  rangConf: number
}

export interface LeagueState {
  /** Année de fin de saison (2026 = exercice 2025-26). */
  saison: number
  players: LeaguePlayer[]
  /** Force courante par franchise, recalculée depuis les effectifs. */
  force: Record<string, number>
  standings: Record<string, TeamStanding>
  /** Rival de la classe de draft du joueur, suivi tout au long de la carrière. */
  rivalId: string | null
}

/** Au-delà, une franchise coupe ses joueurs marginaux — ils sortent de la ligue. */
const MAX_ROSTER = 8
/** Un noyau descend rarement plus bas sans que la franchise ne recrute. */
const MIN_ROSTER = 5

// ─────────────────────────── Production par profil ───────────────────────────

/** Stat line de référence d'un joueur de profil donné, au niveau d'une superstar. */
const PROFIL_SHAPE: Record<Profil, { pts: number; reb: number; ast: number; stl: number; blk: number; tpm: number; minutes: number }> = {
  creation: { pts: 27, reb: 6, ast: 7, stl: 1.3, blk: 0.6, tpm: 2.5, minutes: 35 },
  scoring: { pts: 28, reb: 5.5, ast: 4.5, stl: 1.1, blk: 0.5, tpm: 3.0, minutes: 35 },
  shooting: { pts: 21, reb: 4, ast: 3.5, stl: 1.0, blk: 0.3, tpm: 4.0, minutes: 33 },
  slashing: { pts: 26, reb: 7, ast: 5, stl: 1.2, blk: 0.8, tpm: 1.2, minutes: 34 },
  playmaking: { pts: 16, reb: 4.5, ast: 8, stl: 1.3, blk: 0.3, tpm: 2.0, minutes: 32 },
  defense: { pts: 13, reb: 5, ast: 3, stl: 1.8, blk: 0.8, tpm: 1.5, minutes: 31 },
  'rim-protection': { pts: 20, reb: 11, ast: 3, stl: 1.0, blk: 2.6, tpm: 1.0, minutes: 33 },
  'stretch-big': { pts: 19, reb: 8, ast: 2.5, stl: 0.8, blk: 1.3, tpm: 2.4, minutes: 31 },
  'two-way': { pts: 22, reb: 6, ast: 4.5, stl: 1.4, blk: 0.7, tpm: 2.0, minutes: 34 },
  glue: { pts: 11, reb: 8, ast: 3, stl: 0.9, blk: 1.0, tpm: 0.6, minutes: 28 },
}

/** Le poste redistribue rebonds, passes et contres autour du profil. */
const POSTE_SHAPE: Record<Poste, { reb: number; ast: number; blk: number }> = {
  PG: { reb: 0.7, ast: 1.25, blk: 0.3 },
  SG: { reb: 0.8, ast: 1.0, blk: 0.4 },
  SF: { reb: 0.9, ast: 0.9, blk: 0.6 },
  PF: { reb: 1.25, ast: 0.75, blk: 1.3 },
  C: { reb: 1.5, ast: 0.7, blk: 1.8 },
}

/** Traduit un overall en facteur de production (1 ≈ superstar). */
export function productionLevel(ovr: number): number {
  return Math.max(0.22, (ovr - 52) / 40)
}

/** Simule la stat line d'un joueur de la ligue pour une saison. Déterministe. */
export function simulateLeagueStats(rng: Rng, p: Pick<LeaguePlayer, 'ovr' | 'poste' | 'profil' | 'age'>): StatLine {
  const shape = PROFIL_SHAPE[p.profil]
  const ps = POSTE_SHAPE[p.poste]
  const level = productionLevel(p.ovr)
  // Les organismes vieillissants jouent un peu moins.
  const usure = p.age >= 34 ? 0.9 : p.age >= 31 ? 0.96 : 1

  const matchs = Math.round(gaussian(rng, 70 * usure, 8, 20, 82))
  const minutes = round1(clamp(gaussian(rng, shape.minutes * (0.55 + 0.45 * level) * usure, 2.5, 8, 38), 8, 38))
  const facteur = level * (minutes / shape.minutes)

  const pts = round1(Math.max(1.5, gaussian(rng, shape.pts * facteur, shape.pts * 0.09, 1, 38)))
  const reb = round1(Math.max(0.5, gaussian(rng, shape.reb * ps.reb * facteur, 0.8, 0.4, 16)))
  const ast = round1(Math.max(0.3, gaussian(rng, shape.ast * ps.ast * facteur, 0.7, 0.2, 13)))
  const stl = round1(Math.max(0.1, gaussian(rng, shape.stl * facteur, 0.25, 0.1, 3.2)))
  const blk = round1(Math.max(0, gaussian(rng, shape.blk * ps.blk * facteur, 0.25, 0, 4)))
  const tpm = round1(Math.max(0, gaussian(rng, shape.tpm * facteur, 0.4, 0, 6)))
  const to = round1(Math.max(0.2, gaussian(rng, 0.6 + pts * 0.05 + ast * 0.18, 0.3, 0.2, 5.5)))

  const fgPct = round1(clamp(gaussian(rng, 45 + (p.ovr - 75) * 0.15, 2, 38, 66), 38, 66))
  const tpPct = round1(clamp(gaussian(rng, 34 + (p.ovr - 75) * 0.12, 2.5, 24, 46), 24, 46))
  const ftPct = round1(clamp(gaussian(rng, 76 + (p.ovr - 75) * 0.2, 5, 45, 94), 45, 94))

  const { doubleDoubles, tripleDoubles } = countDoubles(rng, pts, reb, ast, matchs)
  return { matchs, minutes, pts, reb, ast, stl, blk, to, tpm, fgPct, tpPct, ftPct, doubleDoubles, tripleDoubles }
}

/**
 * Estime les double-doubles et triple-doubles d'une saison à partir des moyennes :
 * plus une moyenne approche 10, plus la catégorie tombe souvent sur un match donné.
 */
export function countDoubles(
  rng: Rng,
  pts: number,
  reb: number,
  ast: number,
  matchs: number,
): { doubleDoubles: number; tripleDoubles: number } {
  const p = (moyenne: number) => Math.max(0, Math.min(0.97, (moyenne - 4) / 9))
  const [a, b, c] = [p(pts), p(reb), p(ast)].sort((x, y) => y - x)
  const triple = a * b * c
  const double = a * b + a * c + b * c - 2 * triple
  const jitter = 0.85 + rng() * 0.3
  return {
    doubleDoubles: Math.round(double * matchs * jitter),
    tripleDoubles: Math.round(triple * matchs * jitter),
  }
}

// ─────────────────────────────── Force d'équipe ───────────────────────────────

/**
 * Force d'une franchise (0–100) déduite de son effectif : les deux meilleurs joueurs
 * pèsent le plus lourd, la profondeur compte ensuite. C'est ce qui remplace la `force`
 * figée de `src/data/teams.ts` dès qu'une ligue vivante existe.
 */
export function computeTeamForce(players: LeaguePlayer[]): number {
  if (players.length === 0) return 40
  const tri = [...players].sort((a, b) => b.ovr - a.ovr)
  const poids = [3.2, 2.4, 1.6, 1.2, 0.9, 0.7, 0.5, 0.4]
  let somme = 0
  let total = 0
  for (let i = 0; i < Math.min(tri.length, poids.length); i++) {
    somme += tri[i].ovr * poids[i]
    total += poids[i]
  }
  const moyennePonderee = somme / total
  // Recentre l'échelle : un effectif moyen (~75 pondéré) donne une force autour de 65.
  return clamp(Math.round((moyennePonderee - 55) * 2.1), 25, 99)
}

/**
 * Force de chaque franchise. `extra` permet d'injecter le joueur du user, qui ne vit pas
 * dans `state.players` mais pèse bel et bien sur le niveau de son équipe.
 */
export function forcesFromPlayers(
  players: LeaguePlayer[],
  extra?: Pick<LeaguePlayer, 'teamId' | 'ovr'> | null,
): Record<string, number> {
  const out: Record<string, number> = {}
  for (const t of TEAMS) {
    const roster = players.filter((p) => p.teamId === t.id)
    if (extra && extra.teamId === t.id) {
      roster.push({ ...PLACEHOLDER, teamId: extra.teamId, ovr: extra.ovr })
    }
    out[t.id] = computeTeamForce(roster)
  }
  return out
}

/** Gabarit minimal servant à injecter un overall dans un calcul de force. */
const PLACEHOLDER: LeaguePlayer = {
  id: '__extra__',
  prenom: '',
  nom: '',
  poste: 'SF',
  age: 25,
  ovr: 70,
  profil: 'two-way',
  teamId: '',
  contratAnnees: 1,
  stats: {
    matchs: 0, minutes: 0, pts: 0, reb: 0, ast: 0, stl: 0, blk: 0, to: 0,
    tpm: 0, fgPct: 0, tpPct: 0, ftPct: 0, doubleDoubles: 0, tripleDoubles: 0,
  },
  accolades: { mvp: 0, dpoy: 0, allNBA: 0, allStar: 0, titres: 0 },
  rookieSaison: 0,
}

// ────────────────────────────────── Standings ─────────────────────────────────

/**
 * Bilans de la saison régulière : chaque conférence distribue exactement 615 victoires
 * (15 équipes × 82 matchs / 2), pour que les classements affichés tiennent debout.
 */
export function simulateStandings(rng: Rng, force: Record<string, number>): Record<string, TeamStanding> {
  const standings: Record<string, TeamStanding> = {}
  for (const conference of ['Est', 'Ouest'] as const) {
    const teams = TEAMS.filter((t) => t.conference === conference)
    const moyenne = teams.reduce((s, t) => s + force[t.id], 0) / teams.length
    // Part de victoires brute, avant normalisation à l'échelle de la conférence.
    const bruts = teams.map((t) => ({
      id: t.id,
      pct: clamp(0.5 + (force[t.id] - moyenne) / 62 + (rng() - 0.5) * 0.09, 0.15, 0.85),
    }))
    const cible = teams.length * 41 // 615 victoires pour 15 équipes
    const sommeBrute = bruts.reduce((s, b) => s + b.pct * 82, 0)
    const facteur = cible / sommeBrute

    const ajustes = bruts
      .map((b) => ({ id: b.id, victoires: clamp(Math.round(b.pct * 82 * facteur), 10, 73) }))
      .sort((a, b) => b.victoires - a.victoires)

    // Répartit l'écart d'arrondi restant sur les équipes du haut puis du bas de tableau.
    let ecart = cible - ajustes.reduce((s, a) => s + a.victoires, 0)
    for (let i = 0; ecart !== 0 && i < ajustes.length * 3; i++) {
      const cible2 = ajustes[i % ajustes.length]
      const delta = ecart > 0 ? 1 : -1
      const suivant = cible2.victoires + delta
      if (suivant >= 10 && suivant <= 73) {
        cible2.victoires = suivant
        ecart -= delta
      }
    }

    ajustes.sort((a, b) => b.victoires - a.victoires)
    ajustes.forEach((a, i) => {
      standings[a.id] = { victoires: a.victoires, defaites: 82 - a.victoires, rangConf: i + 1 }
    })
  }
  return standings
}

// ──────────────────────────────── Cycle annuel ────────────────────────────────

/** Dérive d'overall d'une année sur l'autre : progression jusqu'au prime, puis déclin. */
export function ovrDrift(rng: Rng, age: number, ovr: number): number {
  let base: number
  if (age <= 21) base = 3.2
  else if (age <= 24) base = 2.0
  else if (age <= 27) base = 0.8
  else if (age <= 30) base = 0
  else if (age <= 33) base = -1.8
  else base = -3.4
  // Les très bons joueurs plafonnent : plus l'overall est haut, plus la marge est faible.
  const plafonnement = ovr >= 90 ? 0.4 : ovr >= 84 ? 0.7 : 1
  return base * plafonnement + (rng() - 0.5) * 1.6
}

/** Un joueur quitte la ligue par l'âge, ou parce que son niveau ne suffit plus. */
export function shouldLeaveLeague(rng: Rng, p: LeaguePlayer): boolean {
  if (p.age >= 42) return true
  if (p.ovr < 58) return true
  if (p.age >= 34) {
    const risque = (p.age - 33) * 0.14 + Math.max(0, 74 - p.ovr) * 0.03
    return rng() < risque
  }
  return false
}

/** Prospect généré pour alimenter la draft d'une saison. */
export function generateProspect(rng: Rng, saison: number, rang: number, teamId: string): LeaguePlayer {
  const postes: Poste[] = ['PG', 'SG', 'SF', 'PF', 'C']
  const poste = pick(rng, postes)
  const profils: Profil[] = PROFILS_PAR_POSTE[poste]
  const profil = pick(rng, profils)
  // Le rang de draft porte l'espérance : un premier choix démarre plus haut.
  const ovr = clamp(Math.round(gaussian(rng, 74 - rang * 0.42, 3.5, 58, 84)), 58, 84)
  return {
    id: `gen-${saison}-${rang}-${Math.floor(rng() * 1e6).toString(36)}`,
    prenom: randomPrenom(rng),
    nom: randomNom(rng),
    poste,
    age: randInt(rng, 19, 22),
    ovr,
    profil,
    teamId,
    contratAnnees: rang <= 30 ? 4 : 2,
    stats: emptyStatLine(),
    accolades: { mvp: 0, dpoy: 0, allNBA: 0, allStar: 0, titres: 0 },
    rookieSaison: saison,
  }
}

/** Profils crédibles pour un poste donné, à la génération d'un prospect. */
const PROFILS_PAR_POSTE: Record<Poste, Profil[]> = {
  PG: ['creation', 'playmaking', 'shooting', 'scoring', 'defense'],
  SG: ['scoring', 'shooting', 'defense', 'slashing', 'two-way'],
  SF: ['two-way', 'shooting', 'slashing', 'scoring', 'defense'],
  PF: ['stretch-big', 'two-way', 'slashing', 'rim-protection', 'glue'],
  C: ['rim-protection', 'stretch-big', 'glue', 'creation'],
}

export function emptyStatLine(): StatLine {
  return {
    matchs: 0,
    minutes: 0,
    pts: 0,
    reb: 0,
    ast: 0,
    stl: 0,
    blk: 0,
    to: 0,
    tpm: 0,
    fgPct: 0,
    tpPct: 0,
    ftPct: 0,
    doubleDoubles: 0,
    tripleDoubles: 0,
  }
}

/** Construit la ligue de départ à partir des effectifs NBA réels. */
export function createLeague(rng: Rng): LeagueState {
  const players: LeaguePlayer[] = REAL_ROSTERS.map((seed) => ({
    id: seed.id,
    prenom: seed.prenom,
    nom: seed.nom,
    poste: seed.poste,
    age: seed.age,
    ovr: seed.ovr,
    profil: seed.profil,
    teamId: seed.teamId,
    contratAnnees: seed.contratAnnees,
    stats: emptyStatLine(),
    accolades: { mvp: 0, dpoy: 0, allNBA: 0, allStar: 0, titres: 0 },
    // Estimation de l'entrée dans la ligue : la plupart sont draftés vers 20 ans.
    rookieSaison: ROSTER_SEASON - Math.max(0, seed.age - 20),
  }))
  const force = forcesFromPlayers(players)
  return {
    saison: ROSTER_SEASON,
    players,
    force,
    standings: simulateStandings(rng, force),
    rivalId: null,
  }
}

/**
 * Avance la ligue d'une saison : les joueurs vieillissent, certains raccrochent, les
 * fins de contrat changent d'air, une classe de draft arrive, et les forces d'équipe
 * comme les bilans sont recalculés. `protectedIds` reste intouché (le joueur, son rival).
 */
export function advanceLeagueYear(
  rng: Rng,
  state: LeagueState,
  protectedIds: string[] = [],
  extra?: Pick<LeaguePlayer, 'teamId' | 'ovr'> | null,
): LeagueState {
  const saison = state.saison + 1
  const protege = new Set(protectedIds)

  // 1. Vieillissement, puis départs.
  const survivants: LeaguePlayer[] = []
  for (const p of state.players) {
    const next: LeaguePlayer = {
      ...p,
      age: p.age + 1,
      ovr: clamp(Math.round(p.ovr + ovrDrift(rng, p.age + 1, p.ovr)), 45, 99),
      contratAnnees: Math.max(0, p.contratAnnees - 1),
      accolades: { ...p.accolades },
    }
    if (!protege.has(next.id) && shouldLeaveLeague(rng, next)) continue
    survivants.push(next)
  }

  // 2. Agence libre : les fins de contrat rejoignent une franchise qui a de la place.
  const parEquipe = countByTeam(survivants)
  for (const p of survivants) {
    if (p.contratAnnees > 0 || protege.has(p.id)) continue
    const destination = chooseFreeAgentTeam(rng, p, parEquipe, state.force)
    if (destination !== p.teamId) {
      parEquipe[p.teamId] -= 1
      parEquipe[destination] += 1
      p.teamId = destination
    }
    p.contratAnnees = randInt(rng, 1, p.ovr > 80 ? 4 : 3)
  }

  // 3. Draft : les moins bons bilans choisissent en premier.
  const ordre = [...TEAMS]
    .map((t) => ({ id: t.id, v: state.standings[t.id]?.victoires ?? 41 }))
    .sort((a, b) => a.v - b.v)
  ordre.forEach((t, i) => {
    survivants.push(generateProspect(rng, saison, i + 1, t.id))
  })

  // 4. Écrêtage des effectifs : au-delà du plafond, les moins précieux quittent la ligue.
  const final: LeaguePlayer[] = []
  for (const t of TEAMS) {
    const roster = survivants
      .filter((p) => p.teamId === t.id)
      .sort((a, b) => rosterValue(b) - rosterValue(a))
    const gardes = roster.slice(0, MAX_ROSTER)
    // Un effectif trop court se complète d'agents libres de fin de banc.
    while (gardes.length < MIN_ROSTER) {
      gardes.push(generateProspect(rng, saison, 40 + gardes.length, t.id))
    }
    // Un joueur protégé n'est jamais coupé, même s'il sort du top 8 de son effectif.
    for (const p of roster.slice(MAX_ROSTER)) {
      if (protege.has(p.id)) gardes.push(p)
    }
    final.push(...gardes)
  }

  return {
    saison,
    players: final,
    force: forcesFromPlayers(final, extra),
    // Les bilans restent ceux de la saison écoulée jusqu'à ce que la nouvelle se joue :
    // inventer un classement pour une saison que personne n'a disputée fausserait tout
    // ce qui s'y réfère (récap, ordre de draft, seeding).
    standings: state.standings,
    rivalId: state.rivalId,
  }
}

/**
 * Désigne le rival du joueur : le prospect de sa propre classe de draft dont la carrière
 * sera suivie et comparée à la sienne, saison après saison. On prend le meilleur rookie
 * d'une autre franchise — celui à qui on sera inévitablement comparé.
 */
export function designateRival(state: LeagueState, playerTeamId: string): string | null {
  const rookies = state.players
    .filter((p) => p.rookieSaison === state.saison && p.teamId !== playerTeamId)
    .sort((a, b) => b.ovr - a.ovr)
  return rookies[0]?.id ?? null
}

/**
 * Désigne un nouveau rival en cours de carrière (contrairement à `designateRival`, pas
 * restreint à une classe de draft) : le joueur de ligue le plus proche en niveau, hors
 * de sa propre équipe. Sert à relancer une rivalité quand la précédente prend sa retraite.
 */
export function designateCurrentRival(state: LeagueState, playerTeamId: string, playerOvr: number): string | null {
  const candidats = state.players.filter((p) => p.teamId !== playerTeamId)
  if (candidats.length === 0) return null
  return [...candidats].sort((a, b) => Math.abs(a.ovr - playerOvr) - Math.abs(b.ovr - playerOvr) || b.ovr - a.ovr)[0].id
}

/**
 * Valeur d'un joueur aux yeux de sa franchise, qui décide qui est conservé quand
 * l'effectif déborde. Le niveau brut prime, mais la jeunesse compte : une organisation
 * garde son premier choix de draft plutôt qu'un vétéran au même niveau.
 */
function rosterValue(p: LeaguePlayer): number {
  return p.ovr + Math.max(0, 26 - p.age) * 0.9
}

function countByTeam(players: LeaguePlayer[]): Record<string, number> {
  const out: Record<string, number> = {}
  for (const t of TEAMS) out[t.id] = 0
  for (const p of players) out[p.teamId] = (out[p.teamId] ?? 0) + 1
  return out
}

/**
 * Destination d'un agent libre : les bons joueurs visent les projets ambitieux, les
 * autres suivent le temps de jeu disponible. Une franchise pleine n'attire personne.
 */
function chooseFreeAgentTeam(
  rng: Rng,
  p: LeaguePlayer,
  parEquipe: Record<string, number>,
  force: Record<string, number>,
): string {
  const candidats = TEAMS.filter((t) => parEquipe[t.id] < MAX_ROSTER)
  if (candidats.length === 0) return p.teamId
  const poids = candidats.map((t) => {
    let w = 1
    // Un joueur de niveau veut gagner ; un joueur de rotation veut jouer.
    if (p.ovr >= 78) w *= 1 + Math.max(0, force[t.id] - 60) / 40
    else w *= 1 + Math.max(0, MAX_ROSTER - parEquipe[t.id]) / 6
    if (t.fenetre === 'contender') w *= p.ovr >= 78 ? 1.6 : 0.8
    if (t.fenetre === 'tanking') w *= p.ovr >= 78 ? 0.5 : 1.4
    if (t.marche === 'grand') w *= 1.15
    // La fidélité reste la norme : rester est toujours l'option la plus probable.
    if (t.id === p.teamId) w *= 3.5
    return w
  })
  const total = poids.reduce((s, w) => s + w, 0)
  let r = rng() * total
  for (let i = 0; i < candidats.length; i++) {
    r -= poids[i]
    if (r <= 0) return candidats[i].id
  }
  return candidats[candidats.length - 1].id
}

// ───────────────────────────── Courses individuelles ─────────────────────────

export type RaceKind = 'mvp' | 'dpoy' | 'roy' | 'scoring' | 'rebound' | 'assist'

export interface RaceEntry {
  id: string
  nom: string
  teamId: string
  /** Valeur affichée dans le classement (points de mérite ou moyenne). */
  valeur: number
  /** Résumé statistique lisible, ex. « 28,4 pts · 7,1 reb ». */
  ligne: string
}

/** Mérite MVP : production, efficacité et surtout victoires de l'équipe. */
export function mvpMerit(stats: StatLine, ovr: number, victoires: number): number {
  const box = stats.pts + stats.reb * 0.7 + stats.ast * 0.9 + stats.stl * 1.5 + stats.blk * 1.2 - stats.to * 0.7
  return box * 1.6 + (ovr - 70) * 0.8 + Math.max(0, victoires - 41) * 0.9
}

/** Mérite DPOY : production défensive, niveau défensif et bilan de l'équipe. */
export function dpoyMerit(stats: StatLine, ovr: number, victoires: number, profil: Profil): number {
  const defensif = profil === 'rim-protection' || profil === 'defense' ? 14 : profil === 'two-way' || profil === 'glue' ? 7 : 0
  return stats.stl * 9 + stats.blk * 9 + stats.reb * 1.1 + defensif + (ovr - 70) * 0.5 + Math.max(0, victoires - 41) * 0.5
}

/** Mérite Rookie de l'année : la production prime, le bilan compte peu. */
export function royMerit(stats: StatLine, ovr: number): number {
  return (stats.pts + stats.reb * 0.7 + stats.ast * 0.8) * 1.8 + (ovr - 60) * 0.6
}

function formatLigne(stats: StatLine): string {
  const n = (v: number) => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return `${n(stats.pts)} pts · ${n(stats.reb)} reb · ${n(stats.ast)} pd`
}

/**
 * Classement d'une course individuelle sur toute la ligue. Le joueur du user est fourni
 * à part (`challenger`) puisqu'il ne vit pas dans `state.players` : le classement rendu
 * est donc une vraie comparaison nommée, pas un jet abstrait.
 */
export function computeRace(
  state: LeagueState,
  kind: RaceKind,
  challenger: { id: string; nom: string; teamId: string; stats: StatLine; ovr: number; profil: Profil; rookie: boolean },
): { classement: RaceEntry[]; rang: number } {
  const victoiresDe = (teamId: string) => state.standings[teamId]?.victoires ?? 41

  const candidats = state.players
    .filter((p) => p.stats.matchs > 0)
    .filter((p) => (kind === 'roy' ? p.rookieSaison === state.saison : true))
    .map((p) => ({
      id: p.id,
      nom: `${p.prenom} ${p.nom}`,
      teamId: p.teamId,
      stats: p.stats,
      ovr: p.ovr,
      profil: p.profil,
    }))

  if (kind === 'roy' && !challenger.rookie) {
    // Le joueur n'est pas concerné par cette course cette saison.
    const classement = candidats
      .map((c) => ({ id: c.id, nom: c.nom, teamId: c.teamId, valeur: royMerit(c.stats, c.ovr), ligne: formatLigne(c.stats) }))
      .sort((a, b) => b.valeur - a.valeur)
      .slice(0, 10)
    return { classement, rang: 0 }
  }

  const tous = [...candidats, { ...challenger }]
  const valeurDe = (c: (typeof tous)[number]): number => {
    switch (kind) {
      case 'mvp':
        return mvpMerit(c.stats, c.ovr, victoiresDe(c.teamId))
      case 'dpoy':
        return dpoyMerit(c.stats, c.ovr, victoiresDe(c.teamId), c.profil)
      case 'roy':
        return royMerit(c.stats, c.ovr)
      case 'scoring':
        return c.stats.pts
      case 'rebound':
        return c.stats.reb
      case 'assist':
        return c.stats.ast
    }
  }

  const classe = tous
    .map((c) => ({ id: c.id, nom: c.nom, teamId: c.teamId, valeur: round1(valeurDe(c)), ligne: formatLigne(c.stats) }))
    .sort((a, b) => b.valeur - a.valeur)

  const rang = classe.findIndex((c) => c.id === challenger.id) + 1
  return { classement: classe.slice(0, 10), rang }
}

/**
 * Simule la saison de tous les joueurs de la ligue (hors joueur du user), puis recalcule
 * forces et bilans. `extra` injecte le joueur du user dans la force de son équipe : c'est
 * ce qui fait qu'une superstar redresse à elle seule le bilan de sa franchise.
 */
export function simulateLeagueSeason(
  rng: Rng,
  state: LeagueState,
  extra?: Pick<LeaguePlayer, 'teamId' | 'ovr'> | null,
): LeagueState {
  const players = state.players.map((p) => ({ ...p, stats: simulateLeagueStats(rng, p) }))
  const force = forcesFromPlayers(players, extra)
  return { ...state, players, force, standings: simulateStandings(rng, force) }
}

/**
 * Distribue les distinctions de la saison aux joueurs de la ligue, d'après les
 * classements calculés. Le palmarès des autres se construit ainsi en parallèle du
 * sien : au bout de dix ans, le rival a un vrai CV à opposer.
 */
export function awardLeagueAccolades(
  state: LeagueState,
  races: { mvp: RaceEntry[]; dpoy: RaceEntry[] },
  championTeamId: string | null,
): LeagueState {
  const rangMvp = new Map(races.mvp.map((e, i) => [e.id, i + 1]))
  const rangDpoy = new Map(races.dpoy.map((e, i) => [e.id, i + 1]))
  const players = state.players.map((p) => {
    const mvp = rangMvp.get(p.id)
    const dpoy = rangDpoy.get(p.id)
    return {
      ...p,
      accolades: {
        mvp: p.accolades.mvp + (mvp === 1 ? 1 : 0),
        dpoy: p.accolades.dpoy + (dpoy === 1 ? 1 : 0),
        allNBA: p.accolades.allNBA + (mvp != null && mvp <= 15 ? 1 : 0),
        allStar: p.accolades.allStar + (mvp != null && mvp <= 24 ? 1 : 0),
        titres: p.accolades.titres + (championTeamId && p.teamId === championTeamId ? 1 : 0),
      },
    }
  })
  return { ...state, players }
}

/**
 * Désigne le champion NBA parmi les autres franchises, quand le joueur n'a pas gagné :
 * tirage pondéré par la force, restreint aux quatre meilleures équipes de chaque conférence.
 */
export function pickChampion(rng: Rng, state: LeagueState, exclureTeamId: string | null): string {
  const finalistes = TEAMS.filter((t) => (state.standings[t.id]?.rangConf ?? 15) <= 4 && t.id !== exclureTeamId)
  const pool = finalistes.length > 0 ? finalistes : TEAMS.filter((t) => t.id !== exclureTeamId)
  const poids = pool.map((t) => Math.pow(Math.max(1, state.force[t.id] - 50), 2))
  const total = poids.reduce((s, w) => s + w, 0)
  let r = rng() * total
  for (let i = 0; i < pool.length; i++) {
    r -= poids[i]
    if (r <= 0) return pool[i].id
  }
  return pool[pool.length - 1].id
}

/** Équipes d'une conférence, triées par rang de conférence (1 = meilleur bilan). */
export function teamsByConfRank(state: LeagueState, conference: Team['conference']): Team[] {
  return TEAMS.filter((t) => t.conference === conference).sort(
    (a, b) => (state.standings[a.id]?.rangConf ?? 15) - (state.standings[b.id]?.rangConf ?? 15),
  )
}

/**
 * Fil d'actu de la ligue à l'issue d'une saison : quelques brèves tirées de l'état déjà
 * simulé (meilleur marqueur, meilleure équipe, révélation rookie, blessure marquante).
 * Purement dérivé de `state` : aucun aléa, donc déterministe par construction.
 */
export function generateLeagueNews(state: LeagueState): string[] {
  const joueurs = state.players.filter((p) => p.stats.matchs > 0)
  const news: string[] = []

  const topScoreur = [...joueurs].sort((a, b) => b.stats.pts - a.stats.pts)[0]
  if (topScoreur) {
    news.push(`${leaguePlayerName(topScoreur)} termine meilleur marqueur de la ligue avec ${topScoreur.stats.pts} pts/match.`)
  }

  const meilleureEquipe = [...TEAMS].sort((a, b) => (state.standings[b.id]?.victoires ?? 0) - (state.standings[a.id]?.victoires ?? 0))[0]
  const bilan = meilleureEquipe ? state.standings[meilleureEquipe.id] : null
  if (meilleureEquipe && bilan) {
    news.push(`Les ${meilleureEquipe.ville} ${meilleureEquipe.nom} survolent la saison avec un bilan de ${bilan.victoires}-${bilan.defaites}.`)
  }

  const rookies = joueurs.filter((p) => p.rookieSaison === state.saison).sort((a, b) => b.ovr - a.ovr)
  if (rookies[0]) {
    news.push(`${leaguePlayerName(rookies[0])} s’impose déjà comme la révélation de sa classe de draft.`)
  }

  const blesse = [...joueurs].sort((a, b) => a.stats.matchs - b.stats.matchs)[0]
  if (blesse && blesse.stats.matchs < 45) {
    news.push(`${leaguePlayerName(blesse)} n’aura disputé que ${blesse.stats.matchs} matchs cette saison, freiné par les blessures.`)
  }

  const rival = findLeaguePlayer(state, state.rivalId)
  if (rival && rival.stats.matchs > 0) {
    news.push(
      `Rival à suivre : ${leaguePlayerName(rival)} (${leagueTeamName(rival)}) tourne à ${rival.stats.pts} pts, ${rival.stats.reb} reb et ${rival.stats.ast} pd/match.`,
    )
  }

  const parVictoires = [...TEAMS].sort(
    (a, b) => (state.standings[b.id]?.victoires ?? 0) - (state.standings[a.id]?.victoires ?? 0),
  )
  const dauphine = parVictoires[1]
  if (meilleureEquipe && dauphine && bilan) {
    const ecart = bilan.victoires - (state.standings[dauphine.id]?.victoires ?? 0)
    if (ecart <= 3) {
      news.push(
        `Course au titre serrée : les ${dauphine.ville} ${dauphine.nom} ne sont qu’à ${ecart} victoire${ecart > 1 ? 's' : ''} des ${meilleureEquipe.ville} ${meilleureEquipe.nom}.`,
      )
    }
  }

  return news.slice(0, 4)
}

/** Retrouve un joueur de la ligue par son identifiant. */
export function findLeaguePlayer(state: LeagueState, id: string | null): LeaguePlayer | null {
  if (!id) return null
  return state.players.find((p) => p.id === id) ?? null
}

/** Coéquipiers du joueur, du meilleur au moins bon. */
export function teammatesOf(state: LeagueState, teamId: string): LeaguePlayer[] {
  return state.players.filter((p) => p.teamId === teamId).sort((a, b) => b.ovr - a.ovr)
}

/** Nom complet lisible d'un joueur de la ligue. */
export function leaguePlayerName(p: LeaguePlayer): string {
  return `${p.prenom} ${p.nom}`
}

/** Équipe d'un joueur, sous forme « Ville Nom ». */
export function leagueTeamName(p: LeaguePlayer): string {
  const t = getTeam(p.teamId)
  return `${t.ville} ${t.nom}`
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}
function round1(v: number): number {
  return Math.round(v * 10) / 10
}
