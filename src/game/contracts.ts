import type { Player, Team } from './types'
import { overall } from './attributes'
import { hasTrait } from './traits'
import { SALARY_CAP, SECOND_APRON, TEAMS } from '../data/teams'
import { pick, randInt, type Rng } from './rng'

export interface ContractOffer {
  team: Team
  annees: number
  salaireParAn: number // M$
  total: number
  argument: string
  /** Statut sportif de la franchise : Contender / Playoffs / Reconstruction. */
  statut: string
  /** Contrat au plafond de sa tranche d'ancienneté (max) ou au-delà (supermax). */
  max: boolean
}

/** Statut sportif d'une franchise à partir de sa force de simulation. */
export function teamStatut(force: number): string {
  if (force > 78) return 'Contender'
  if (force > 66) return 'Playoffs'
  return 'Reconstruction'
}

// ─────────────────────────────────────────────────────────────────────────────
// Barème rookie (approximatif, saison de référence) : le salaire de première année
// décroît avec le rang de draft, sur un contrat de 4 ans (2 garanties + 2 options
// d'équipe, simplifiées ici en une seule durée fixe côté simulation).
// ─────────────────────────────────────────────────────────────────────────────
const ROOKIE_SCALE_FIRST_PICK = 12.5
const ROOKIE_SCALE_LAST_PICK = 1.1
export const ROOKIE_CONTRACT_YEARS = 4

/** Salaire de première année d'un contrat rookie, selon le rang de draft (1–60). */
export function rookieScaleSalary(rang: number): number {
  const r = Math.max(1, Math.min(60, rang))
  const t = (r - 1) / 59
  // Décroissance plus marquée en tête de draft (les tout premiers choix se détachent).
  const valeur = ROOKIE_SCALE_FIRST_PICK * Math.pow(1 - t, 1.6) + ROOKIE_SCALE_LAST_PICK * t
  return round1(Math.max(ROOKIE_SCALE_LAST_PICK, valeur))
}

// ─────────────────────────────────────────────────────────────────────────────
// Max et supermax : plafonds réels exprimés en % du cap salarial, croissants avec
// l'ancienneté. Le supermax (désignation de vétéran) exige une sélection individuelle
// majeure lors de la saison précédente ET de re-signer avec sa franchise actuelle.
// ─────────────────────────────────────────────────────────────────────────────
export function maxSalaryPercentage(experienceYears: number, supermaxEligible: boolean): number {
  if (experienceYears >= 10) return 0.35
  if (experienceYears >= 7) return supermaxEligible ? 0.35 : 0.3
  return 0.25
}

export function maxSalaryFor(experienceYears: number, supermaxEligible: boolean): number {
  return round1(SALARY_CAP * maxSalaryPercentage(experienceYears, supermaxEligible))
}

/** Une franchise a-t-elle la place d'aligner un gros contrat pour un joueur extérieur ? */
function hasCapSpace(team: Team, salaireVise: number): boolean {
  if (salaireVise < 8) return true // exceptions et minimums restent toujours accessibles.
  return team.masseSalariale + salaireVise <= SECOND_APRON
}

/**
 * Génère un plateau d'offres de contrat en fin de saison, dépendant du niveau du joueur,
 * de son ancienneté (plafonds max/supermax) et de son aura publique. `traits` nuance
 * l'attractivité : un joueur Loyal voit son équipe actuelle se montrer plus généreuse,
 * une Diva attire plus d'attention (plus d'offres) mais pas forcément plus de sérénité.
 */
export function generateOffers(
  rng: Rng,
  player: Player,
  experienceYears: number,
  supermaxEligible: boolean,
  traits: string[] = [],
): ContractOffer[] {
  const ovr = overall(player.attrs, player.poste)
  const aura = (player.standing.medias + player.standing.fans) / 2
  const desirability = ovr + aura / 3
  const plafond = maxSalaryFor(experienceYears, supermaxEligible)

  // Nombre d'équipes intéressées croît avec le niveau ; une Diva fait parler plus large.
  const nbOffers = Math.min(5, (ovr > 82 ? 4 : ovr > 72 ? 3 : ovr > 62 ? 2 : 1) + (hasTrait(traits, 'diva') ? 1 : 0))
  const base = Math.max(1.2, (desirability - 55) * 0.9)
  // Une franchise extérieure ne peut faire une offre que si elle a la place salariale.
  const pool = shuffle(rng, TEAMS.filter((t) => t.id !== player.teamId && hasCapSpace(t, base))).slice(0, nbOffers - 1)

  // L'équipe actuelle propose souvent une prolongation (sauf tout début de carrière sans club) :
  // elle garde toujours ses droits de négociation (Bird rights), même hors plafond.
  const currentTeam = TEAMS.find((t) => t.id === player.teamId)
  const teams = currentTeam ? [currentTeam, ...pool] : shuffle(rng, TEAMS.filter((t) => hasCapSpace(t, base))).slice(0, nbOffers)

  return teams.map((team, i) => {
    const contender = team.force > 78
    const annees = randInt(rng, 1, ovr > 78 ? 4 : 3)
    // Un joueur Loyal qui reste chez lui touche un petit geste réciproque de la franchise.
    const loyaute = i === 0 && currentTeam && hasTrait(traits, 'loyal') ? 1.08 : 1
    const salaireBrut = base * (0.85 + rng() * 0.4) * loyaute
    const salaireParAn = round1(Math.min(salaireBrut, plafond))
    const max = salaireParAn >= plafond - 0.5
    return {
      team,
      annees,
      salaireParAn,
      total: round1(salaireParAn * annees),
      argument:
        i === 0 && currentTeam
          ? 'Ta franchise veut te prolonger.'
          : max
            ? supermaxEligible
              ? 'Une désignation supermax, pour bâtir autour de toi.'
              : 'Un contrat maximum, pièce maîtresse du projet.'
            : contender
              ? 'Un contender qui vise le titre.'
              : 'Un projet où tu seras une pièce majeure.',
      statut: teamStatut(team.force),
      max,
    }
  })
}

/**
 * Agence libre restreinte : au terme d'un contrat rookie, la franchise d'origine peut
 * égaler n'importe quelle offre extérieure et conserver le joueur aux mêmes conditions.
 * Plus le joueur est apprécié de la direction, plus l'égalisation est probable.
 */
export function resolveRestrictedFreeAgency(
  rng: Rng,
  player: Player,
  chosen: ContractOffer,
  currentTeamOffer: ContractOffer | undefined,
): { offer: ContractOffer; matched: boolean } {
  if (!currentTeamOffer || chosen.team.id === currentTeamOffer.team.id) {
    return { offer: chosen, matched: false }
  }
  const matchChance = Math.max(0.15, Math.min(0.85, 0.5 + (player.standing.direction - 50) / 200))
  if (rng() < matchChance) {
    return { offer: { ...chosen, team: currentTeamOffer.team, argument: 'Ta franchise égale l’offre pour te garder.' }, matched: true }
  }
  return { offer: chosen, matched: false }
}

/**
 * Assigne une franchise au terme de la draft. `stockMod` (issu de la phase pré-draft)
 * améliore la cote : plus il est élevé, plus le joueur est choisi tôt.
 */
export function draftTeam(rng: Rng, player: Player, stockMod = 0): { team: Team; rang: number } {
  const ovr = overall(player.attrs, player.poste)
  // Meilleur prospect (ou belle cote pré-draft) = choisi tôt (haut de draft).
  const topChance = Math.min(0.92, Math.max(0, (ovr - 74) * 0.09 + stockMod * 0.03 + 0.15))
  const topPick = rng() < topChance
  const rang = topPick
    ? Math.max(1, randInt(rng, 1, 8) - Math.round(stockMod / 8))
    : Math.max(9, randInt(rng, 9, 45) - Math.round(stockMod / 4))
  // Les tout premiers choix vont aux équipes faibles ; sinon, tirage large.
  const candidates = rang <= 8 ? [...TEAMS].sort((a, b) => a.force - b.force).slice(0, 12) : TEAMS
  return { team: pick(rng, candidates), rang }
}

function shuffle<T>(rng: Rng, arr: readonly T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
function round1(v: number): number {
  return Math.round(v * 10) / 10
}
