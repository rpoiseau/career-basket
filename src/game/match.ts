import type { AttrKey, Player, Standing } from './types'
import { overall } from './attributes'
import { hasTrait } from './traits'
import { gaussian, pick, randInt, type Rng } from './rng'
import { TEAMS } from '../data/teams'

// ─────────────────────────────────────────────────────────────────────────────
// Money time jouable : au lieu d'un choix unique qui décide de tout, le money time se
// joue en 3 décisions enchaînées sur un état vivant (temps, score, fatigue, élan). Le
// choix précédent influence le suivant — un money time perdu au bout de la fatigue et
// du momentum adverse, pas un simple jet isolé.
// ─────────────────────────────────────────────────────────────────────────────

export interface MatchChoice {
  label: string
  /** Attribut qui pilote la réussite de l'option. */
  attr: AttrKey
}

/** Options tactiques partagées par tous les moments (saison régulière et playoffs). */
export const TACTIQUES: MatchChoice[] = [
  { label: 'Attaquer le cercle', attr: 'finition' },
  { label: 'Dégainer de loin', attr: 'tir3' },
  { label: 'Faire jouer le collectif', attr: 'passe' },
  { label: 'Verrouiller en défense', attr: 'defense' },
  { label: 'Prendre le match à ton compte', attr: 'mental' },
]

export interface MatchState {
  /** Secondes restantes avant la fin du match. */
  tempsRestant: number
  scoreToi: number
  scoreEux: number
  /** Fatigue accumulée sur ce money time, 0–100. */
  fatigue: number
  /** Élan du moment, -100..100 : positif = tu contrôles le rythme. */
  momentum: number
}

export interface MatchMoment {
  numero: 1 | 2 | 3
  titre: string
  text: string
  momentText: string
  scoreAvant: string
  choices: MatchChoice[]
}

export interface MatchScenario {
  adversaire: string
  adversaireId: string
  adversaireForce: number
  moment: MatchMoment
  state: MatchState
}

export interface MomentResult {
  ligne: string
  reussite: boolean
  state: MatchState
  pointsPerso: number
  assistsPerso: number
}

export interface MatchOutcome {
  gagne: boolean
  adversaire: string
  resultat: string
  ligne: string
  points: number
  standingDelta: Partial<Standing>
  alchimieDelta: number
  statMult: number
  resultText: string
  /** Les 3 lignes de play-by-play du money time, dans l'ordre. */
  log: string[]
}

/**
 * Tire `count` tactiques distinctes, pondérées par la situation du joueur : un vestiaire
 * en tension pousse vers le collectif, un corps fatigué détourne des options physiques.
 */
export function weightedTactics(rng: Rng, player: Player, count: number, fatigue = 0): MatchChoice[] {
  const remaining = TACTIQUES.map((t) => {
    let w = 1
    if (player.alchimie < 45) {
      if (t.attr === 'passe') w *= 2
      if (t.attr === 'mental') w *= 0.6
    }
    if (player.sante < 60 || fatigue > 55) {
      if (t.attr === 'finition') w *= 0.5
      if (t.attr === 'tir3') w *= 1.3
    }
    return { t, w }
  })
  const chosen: MatchChoice[] = []
  for (let i = 0; i < count && remaining.length > 0; i++) {
    const total = remaining.reduce((s, x) => s + x.w, 0)
    let r = rng() * total
    let idx = remaining.length - 1
    for (let j = 0; j < remaining.length; j++) {
      r -= remaining[j].w
      if (r <= 0) {
        idx = j
        break
      }
    }
    chosen.push(remaining[idx].t)
    remaining.splice(idx, 1)
  }
  return chosen
}

function buildMomentTexts(numero: 1 | 2 | 3, state: MatchState): { titre: string; text: string; momentText: string } {
  const diff = state.scoreToi - state.scoreEux
  const situation = diff > 0 ? 'devant' : diff < 0 ? 'mené' : 'à égalité'
  if (numero === 3) {
    return {
      titre: 'Dernier ballon',
      text: `${state.tempsRestant} secondes à jouer, tu es ${situation}. Une dernière possession pour sceller le sort du match.`,
      momentText: 'Dernier ballon',
    }
  }
  const titre = numero === 1 ? 'Entame du money time' : 'Le money time se resserre'
  return {
    titre,
    text: `${state.tempsRestant} secondes restantes, tu es ${situation}. Comment prends-tu cette possession ?`,
    momentText: numero === 1 ? 'Début du dernier quart-temps' : 'Money time',
  }
}

/** Génère le scénario initial du money time (adversaire réel fort), déterministe par seed. */
export function generateMatch(rng: Rng, player: Player, forcedAdversaireId?: string): MatchScenario {
  const pool = TEAMS.filter((t) => t.id !== player.teamId)
  const adv = forcedAdversaireId
    ? (pool.find((t) => t.id === forcedAdversaireId) ?? pick(rng, pool))
    : pick(rng, [...pool].sort((a, b) => b.force - a.force).slice(0, 12))

  const base = 92 + Math.round(rng() * 14)
  const ecart = Math.round(rng() * 5) * (rng() < 0.5 ? 1 : -1)
  const state: MatchState = {
    tempsRestant: randInt(rng, 85, 118),
    scoreToi: base,
    scoreEux: base - ecart,
    fatigue: 0,
    momentum: 0,
  }
  const choices = weightedTactics(rng, player, 3)
  return {
    adversaire: `${adv.ville} ${adv.nom}`,
    adversaireId: adv.id,
    adversaireForce: adv.force,
    moment: { numero: 1, choices, scoreAvant: `${state.scoreToi}–${state.scoreEux}`, ...buildMomentTexts(1, state) },
    state,
  }
}

/** Construit le moment suivant à partir de l'état mis à jour. */
export function nextMoment(rng: Rng, player: Player, state: MatchState, numero: 2 | 3): MatchMoment {
  const choices = weightedTactics(rng, player, 3, state.fatigue)
  return { numero, choices, scoreAvant: `${state.scoreToi}–${state.scoreEux}`, ...buildMomentTexts(numero, state) }
}

/**
 * Résout un moment du money time : jet pondéré par l'attribut choisi, la fatigue et
 * l'élan accumulés, plus un léger bonus pour un joueur au trait Clutch. Aux moments 1
 * et 2, l'adversaire répond aussitôt ; au moment 3 (dernier ballon), il n'y a plus de
 * temps pour une réponse : le résultat de la possession scelle le match.
 */
export function resolveMatchMoment(
  rng: Rng,
  player: Player,
  scenario: MatchScenario,
  choiceIndex: number,
  traits: string[] = [],
): MomentResult {
  const { moment, state, adversaireForce } = scenario
  const choice = moment.choices[choiceIndex] ?? moment.choices[0]
  const ovr = overall(player.attrs, player.poste)
  const niveau = player.attrs[choice.attr]
  const clutchBonus = hasTrait(traits, 'clutch') ? 0.05 : 0
  const fatiguePenalty = state.fatigue / 480
  const momentumBonus = state.momentum / 420
  const chance = Math.max(
    0.15,
    Math.min(0.92, 0.32 + (niveau - 55) / 130 + (ovr - 70) / 210 + clutchBonus + momentumBonus - fatiguePenalty),
  )
  const reussite = rng() < chance

  let pointsPerso = 0
  let assistsPerso = 0
  let scoreToi = state.scoreToi
  let scoreEux = state.scoreEux
  let ligne: string

  if (choice.attr === 'defense') {
    if (reussite) {
      ligne = 'Tu prends l’adversaire à la gorge : stop défensif, ballon récupéré.'
    } else {
      scoreEux += 2
      ligne = 'La défense craque : panier facile en face.'
    }
  } else if (choice.attr === 'passe') {
    if (reussite) {
      scoreToi += 2
      assistsPerso += 1
      ligne = 'Tu trouves le coéquipier démarqué : panier et passe décisive.'
    } else {
      ligne = 'La passe est lue, l’attaque repart de zéro.'
    }
  } else {
    const pts = choice.attr === 'tir3' ? 3 : 2
    if (reussite) {
      scoreToi += pts
      pointsPerso += pts
      ligne =
        choice.attr === 'tir3'
          ? 'Le tir à 3 points rentre en pleine figure de la défense !'
          : choice.attr === 'finition'
            ? 'Tu forces le passage et marques au cercle.'
            : 'Tu prends le money time à ton compte et marques dans le money time.'
    } else {
      ligne =
        choice.attr === 'tir3'
          ? 'Le tir à 3 points ne rentre pas, rebond contesté.'
          : choice.attr === 'finition'
            ? 'Ta tentative au cercle est repoussée.'
            : 'Ta tentative sous pression ne passe pas.'
    }
  }

  // Réponse immédiate de l'adversaire, sauf sur le tout dernier ballon (plus le temps).
  if (moment.numero < 3) {
    const chanceAdv = Math.max(0.25, Math.min(0.75, 0.45 + (adversaireForce - overall(player.attrs, player.poste)) / 250))
    if (rng() < chanceAdv) {
      const ptsAdv = rng() < 0.35 ? 3 : 2
      scoreEux += ptsAdv
      ligne += ` En face, l’adversaire répond (+${ptsAdv}).`
    } else {
      ligne += ' En face, la réponse adverse échoue.'
    }
  }

  const fatigueGain = (choice.attr === 'finition' || choice.attr === 'defense' ? 11 : 6) + Math.round(rng() * 3)
  const momentum = clamp(Math.round((reussite ? state.momentum + 18 : state.momentum - 12) * 0.7), -100, 100)
  const tempsRestant = moment.numero < 3 ? Math.max(0, state.tempsRestant - randInt(rng, 18, 34)) : 0

  const nextState: MatchState = {
    tempsRestant,
    scoreToi,
    scoreEux,
    fatigue: clamp(state.fatigue + fatigueGain, 0, 100),
    momentum,
  }

  return { ligne, reussite, state: nextState, pointsPerso, assistsPerso }
}

/**
 * Agrège les 3 moments en un résultat complet : la production du money time s'ajoute à
 * une estimation du reste du match pour produire une ligne de stats plausible.
 * `stakes` amplifie les effets sur le statut public en playoffs.
 */
export function finalizeMatch(
  rng: Rng,
  player: Player,
  scenario: MatchScenario,
  finalState: MatchState,
  tally: { pointsPerso: number; assistsPerso: number },
  log: string[],
  stakes: 'saison' | 'playoffs' = 'saison',
): MatchOutcome {
  const ovr = overall(player.attrs, player.poste)
  const gagne = finalState.scoreToi > finalState.scoreEux || (finalState.scoreToi === finalState.scoreEux && finalState.momentum >= 0)

  const baseline = Math.max(4, gaussian(rng, 13 + (ovr - 60) * 0.42, 5, 4, 30))
  const points = Math.round(baseline + tally.pointsPerso)
  const reb = Math.max(1, gaussian(rng, 4 + player.attrs.rebond / 18, 2, 1, 22))
  const ast = Math.max(0, gaussian(rng, 2.5 + player.attrs.passe / 22 + tally.assistsPerso, 1.6, 0, 18))

  const scale = stakes === 'playoffs' ? 1.4 : 1
  const standingDelta: Partial<Standing> = gagne
    ? { medias: Math.round(5 * scale), fans: Math.round(4 * scale) }
    : { medias: Math.round(1 * scale), fans: Math.round(1 * scale) }

  return {
    gagne,
    adversaire: scenario.adversaire,
    resultat: `${gagne ? 'Victoire' : 'Défaite'} ${finalState.scoreToi}–${finalState.scoreEux}`,
    ligne: `${points} pts, ${reb} reb, ${ast} pd`,
    points,
    standingDelta,
    alchimieDelta: tally.assistsPerso > 0 ? 4 : gagne ? 2 : -1,
    statMult: gagne ? 1.05 : 0.98,
    resultText: gagne
      ? `Tu craques le money time et fais tomber ${scenario.adversaire}. ${points} points qui marquent les esprits.`
      : `Malgré tes ${points} points, ${scenario.adversaire} arrache la victoire dans le money time.`,
    log,
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}
