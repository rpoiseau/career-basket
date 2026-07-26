import type { Coach, Player, Poste } from './types'
import { overall } from './attributes'
import { hasTrait } from './traits'
import { POSTES_VOISINS } from '../data/rosters'
import type { LeaguePlayer } from './league'

// ─────────────────────────────────────────────────────────────────────────────
// Le rôle dans la rotation. C'est ce qui manquait le plus au réalisme : on ne
// débarque pas titulaire en NBA. Le temps de jeu se dispute contre des coéquipiers
// nommés, sur son propre poste, sous l'œil d'un coach qui a un style et une patience.
// Minutes et usage en découlent — et donc toute la production statistique.
// ─────────────────────────────────────────────────────────────────────────────

export type Role = 'bout-de-banc' | 'rotation' | 'sixieme-homme' | 'titulaire' | 'option-2' | 'franchise'

export const ROLE_ORDER: Role[] = ['bout-de-banc', 'rotation', 'sixieme-homme', 'titulaire', 'option-2', 'franchise']

export const ROLE_LABELS: Record<Role, string> = {
  'bout-de-banc': 'Bout de banc',
  rotation: 'Joueur de rotation',
  'sixieme-homme': 'Sixième homme',
  titulaire: 'Titulaire',
  'option-2': 'Option n°2',
  franchise: 'Franchise player',
}

export const ROLE_DESC: Record<Role, string> = {
  'bout-de-banc': 'Tu entres en fin de match quand l’écart est fait. Chaque minute est à voler.',
  rotation: 'Tu as ta place dans la rotation, sans garantie d’un soir à l’autre.',
  'sixieme-homme': 'Premier relanceur du banc : tu portes la second unit.',
  titulaire: 'Tu démarres les matchs et tu finis la plupart d’entre eux.',
  'option-2': 'Deuxième option offensive : le plan B quand la star est prise.',
  franchise: 'Le système tourne autour de toi. La franchise vit et meurt avec tes soirs.',
}

/** Minutes et part de la charge offensive attachées à chaque rôle. */
const ROLE_PROFILE: Record<Role, { minutes: number; usage: number }> = {
  'bout-de-banc': { minutes: 9, usage: 0.11 },
  rotation: { minutes: 18, usage: 0.15 },
  'sixieme-homme': { minutes: 25, usage: 0.19 },
  titulaire: { minutes: 30, usage: 0.21 },
  'option-2': { minutes: 34, usage: 0.26 },
  franchise: { minutes: 36, usage: 0.31 },
}

/** Concurrent direct sur le créneau de rotation du joueur. */
export interface Concurrent {
  nom: string
  ovr: number
  poste: Poste
  /** Écart d'overall : positif = il est devant. */
  ecart: number
}

export interface RoleContext {
  role: Role
  /** Minutes par match attendues. */
  minutes: number
  /** Part de la charge offensive de l'équipe, 0–1. */
  usage: number
  /** Rang dans la hiérarchie de l'effectif (1 = meilleur joueur de l'équipe). */
  rangEffectif: number
  /** Rang sur son poste et ses postes voisins (1 = titulaire indiscutable au poste). */
  rangPoste: number
  /** Le coéquipier qui bloque directement le créneau, s'il y en a un. */
  concurrent: Concurrent | null
  /** Phrase qui explique au joueur d'où vient son rôle. */
  explication: string
}

/** Confiance du coach envers le joueur, 0–100 : 50 = neutre. */
export const CONFIANCE_NEUTRE = 50

/**
 * Ce qu'un coach accorde de lui-même. Un `player-coach` patient fait jouer les jeunes ;
 * un `exigeant` ne donne rien. Le style pèse aussi sur la liberté offensive.
 */
function coachBias(coach: Coach | null, age: number): { rangBonus: number; usageMult: number } {
  if (!coach) return { rangBonus: 0, usageMult: 1 }
  const jeune = age <= 23
  // La patience ne joue vraiment que pour les jeunes joueurs.
  const patience = jeune ? (coach.patience - 60) / 25 : 0
  const styleUsage =
    coach.style === 'offensif' ? 1.08 : coach.style === 'defensif' ? 0.93 : coach.style === 'exigeant' ? 0.97 : 1
  const styleRang = coach.style === 'exigeant' && jeune ? -0.6 : coach.style === 'player-coach' ? 0.4 : 0
  return { rangBonus: patience + styleRang, usageMult: styleUsage }
}

/**
 * Valeur d'un joueur dans la hiérarchie d'un vestiaire : le niveau brut, corrigé par
 * l'ancienneté (un vétéran installé garde son statut un peu plus longtemps qu'il ne le
 * mérite) et par le contrat (un gros contrat appelle des minutes).
 */
function hierarchyValue(ovr: number, age: number, saisonsDansLaLigue: number): number {
  const experience = Math.min(saisonsDansLaLigue, 6) * 0.35
  const jeunesse = age <= 21 ? -1.2 : 0
  return ovr + experience + jeunesse
}

/**
 * Calcule le rôle du joueur dans son effectif réel. `confiance` (0–100) est la cote
 * auprès du coach, qui évolue au fil des matchs-clés et des évènements de vestiaire.
 */
export function computeRole(
  player: Player,
  teammates: LeaguePlayer[],
  coach: Coach | null,
  confiance: number,
  saisonsDansLaLigue: number,
  traits: string[] = [],
): RoleContext {
  const ovr = overall(player.attrs, player.poste)
  const maValeur = hierarchyValue(ovr, player.age, saisonsDansLaLigue)

  // Hiérarchie générale de l'effectif.
  const devant = teammates.filter(
    (t) => hierarchyValue(t.ovr, t.age, Math.max(0, t.age - 20)) > maValeur,
  )
  const rangEffectif = devant.length + 1

  // Concurrence sur le créneau : même poste ou poste voisin.
  const voisins = POSTES_VOISINS[player.poste]
  const concurrents = teammates
    .filter((t) => voisins.includes(t.poste))
    .sort((a, b) => b.ovr - a.ovr)
  const devantAuPoste = concurrents.filter(
    (t) => hierarchyValue(t.ovr, t.age, Math.max(0, t.age - 20)) > maValeur,
  )
  const rangPoste = devantAuPoste.length + 1

  const bias = coachBias(coach, player.age)
  // Un leader vocal reconnu obtient un peu plus de crédit qu'un joueur de son niveau.
  const leaderBonus = hasTrait(traits, 'leader-vocal') ? 0.35 : 0
  // Un rang effectif « ressenti » : la confiance du coach et son style peuvent faire
  // gagner ou perdre un cran par rapport à la stricte hiérarchie des niveaux.
  const ajustement = (confiance - CONFIANCE_NEUTRE) / 22 + bias.rangBonus + leaderBonus
  const rangRessenti = rangEffectif + rangPoste * 0.5 - ajustement

  const role = roleForRank(rangRessenti, ovr)
  const profile = ROLE_PROFILE[role]

  // Les minutes s'ajustent finement autour du socle du rôle.
  const minutesBonus = clamp((confiance - CONFIANCE_NEUTRE) / 12, -3, 3)
  const minutes = round1(clamp(profile.minutes + minutesBonus, 6, 38))
  const usage = round3(clamp(profile.usage * bias.usageMult, 0.08, 0.36))

  const bloqueur = devantAuPoste.sort((a, b) => a.ovr - b.ovr)[devantAuPoste.length - 1]
  const concurrent: Concurrent | null = bloqueur
    ? { nom: `${bloqueur.prenom} ${bloqueur.nom}`, ovr: bloqueur.ovr, poste: bloqueur.poste, ecart: bloqueur.ovr - ovr }
    : null

  return {
    role,
    minutes,
    usage,
    rangEffectif,
    rangPoste,
    concurrent,
    explication: explain(role, rangPoste, concurrent, coach),
  }
}

function roleForRank(rang: number, ovr: number): Role {
  // Le tout meilleur joueur d'un effectif n'est « franchise player » que s'il a le niveau.
  if (rang <= 1.5) return ovr >= 82 ? 'franchise' : 'option-2'
  if (rang <= 2.6) return ovr >= 78 ? 'option-2' : 'titulaire'
  if (rang <= 4.2) return 'titulaire'
  if (rang <= 5.6) return 'sixieme-homme'
  if (rang <= 7.5) return 'rotation'
  return 'bout-de-banc'
}

function explain(role: Role, rangPoste: number, concurrent: Concurrent | null, coach: Coach | null): string {
  const nomCoach = coach ? `${coach.prenom} ${coach.nom}` : 'le staff'
  if (role === 'franchise') return `${nomCoach} a construit l’attaque autour de toi.`
  if (concurrent && concurrent.ecart > 0) {
    return `${concurrent.nom} (${concurrent.ovr}) te passe devant sur le créneau — il faudra le déloger.`
  }
  if (rangPoste === 1) return `Tu es l’homme du poste aux yeux de ${nomCoach}.`
  return `${nomCoach} te fait une place dans la rotation.`
}

/** Ajuste la confiance du coach, bornée 0–100. */
export function adjustConfiance(confiance: number, delta: number): number {
  return clamp(Math.round(confiance + delta), 0, 100)
}

/** Un rôle est-il meilleur que l'autre ? Sert à annoncer les promotions au joueur. */
export function roleRank(role: Role): number {
  return ROLE_ORDER.indexOf(role)
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}
function round1(v: number): number {
  return Math.round(v * 10) / 10
}
function round3(v: number): number {
  return Math.round(v * 1000) / 1000
}
