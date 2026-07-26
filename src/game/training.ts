import type { AttrKey, Attributes, Player, TrainingProgram } from './types'
import { ATTR_LABELS, applyDeltas } from './attributes'
import { hasTrait } from './traits'
import { gaussian, pick, type Rng } from './rng'

// Entraînement d'intersaison interactif. Combine trois leviers simples :
//  (a) le PROGRAMME choisi définit les attributs travaillables (focus) ;
//  (b) un BUDGET de points que le joueur répartit sur ces attributs ;
//  (c) un MINI-DÉFI : un jet pondéré par l'attribut principal qui offre un bonus variable.
// Pousser le budget fatigue le corps (coût de forme) — sauf le programme de récupération.

export const TRAINING_PROGRAMS: TrainingProgram[] = [
  { id: 'adresse', nom: 'Atelier shoot', icone: '🎯', description: 'Tir, tir à 3 points et finition.', cibles: ['tir', 'tir3', 'finition'] },
  { id: 'physique', nom: 'Salle de muscu', icone: '💪', description: 'Athlétisme, physique et rebond.', cibles: ['athletisme', 'physique', 'rebond'] },
  { id: 'defense', nom: 'Laboratoire défensif', icone: '🛡️', description: 'Défense, QI basket et athlétisme.', cibles: ['defense', 'qi', 'athletisme'] },
  { id: 'meneur', nom: 'Vision de jeu', icone: '🧠', description: 'Passe, QI basket et mental.', cibles: ['passe', 'qi', 'mental'] },
  { id: 'recuperation', nom: 'Récupération', icone: '❤️', description: 'Restaure la forme et renforce le mental.', cibles: ['mental', 'physique'] },
]

/**
 * Programmes spécialisés, débloqués selon l'identité du joueur (archétype/poste), pour que
 * le choix d'entraînement reflète le profil construit à la création plutôt qu'un menu générique.
 */
const SPECIALIZED_PROGRAMS: { program: TrainingProgram; unlock: (player: Player) => boolean }[] = [
  {
    program: {
      id: 'finition-explosive',
      nom: 'Finition explosive',
      icone: '💥',
      description: 'Finition au cercle, athlétisme et mental — la marque du slasher.',
      cibles: ['finition', 'athletisme', 'mental'],
    },
    unlock: (p) => p.archetypeId === 'slasher',
  },
  {
    program: {
      id: 'muraille',
      nom: 'Muraille défensive',
      icone: '🧱',
      description: 'Défense, rebond et physique — verrouille la peinture.',
      cibles: ['defense', 'rebond', 'physique'],
    },
    unlock: (p) => p.archetypeId === 'protecteur' || p.poste === 'C',
  },
]

/** Nombre de points d'entraînement à répartir chaque intersaison. */
export const TRAINING_BUDGET = 6

/** Programmes disponibles pour ce joueur : le socle commun + les spécialisations débloquées. */
export function programsForPlayer(player: Player): TrainingProgram[] {
  const unlocked = SPECIALIZED_PROGRAMS.filter((s) => s.unlock(player)).map((s) => s.program)
  return [...TRAINING_PROGRAMS, ...unlocked]
}

export function getProgram(id: string): TrainingProgram {
  const p = TRAINING_PROGRAMS.find((t) => t.id === id) ?? SPECIALIZED_PROGRAMS.find((s) => s.program.id === id)?.program
  if (!p) throw new Error(`Programme d'entraînement inconnu : ${id}`)
  return p
}

export interface TrainingResult {
  attrs: Attributes
  santeDelta: number
  /** Résumé du mini-défi (pour l'écran de conséquence). */
  defiTexte: string
  defiGain: { attr: AttrKey; valeur: number }
}

/**
 * Applique un entraînement : répartition de points + mini-défi, borné au programme.
 * `allocations` ne doit porter que sur les attributs `cibles` du programme (les autres sont ignorés).
 * Déterministe pour un `rng` donné.
 */
export function applyTraining(
  rng: Rng,
  player: Player,
  programId: string,
  allocations: Partial<Record<AttrKey, number>>,
  traits: string[] = [],
): TrainingResult {
  const program = getProgram(programId)
  const cibles = program.cibles

  // (b) Répartition de points, restreinte aux cibles et au budget.
  const deltas: Partial<Attributes> = {}
  let total = 0
  for (const k of cibles) {
    const raw = Math.max(0, Math.round(allocations[k] ?? 0))
    const allowed = Math.min(raw, TRAINING_BUDGET - total)
    if (allowed > 0) {
      deltas[k] = (deltas[k] ?? 0) + allowed
      total += allowed
    }
  }

  // (c) Mini-défi : jet pondéré par l'attribut principal du programme. Un bourreau de
  // travail réussit un peu mieux ses défis, saison après saison. Une séance peut aussi
  // mal tourner (mauvaise mécanique répétée, petite gêne) : le défi peut coûter un point.
  const principal = cibles[0]
  const niveau = player.attrs[principal]
  const bosseurBonus = hasTrait(traits, 'bosseur') ? 0.6 : 0
  const defiAttr = pick(rng, cibles)
  // Moyenne volontairement modeste face à l'écart-type : à niveau moyen (~50), le défi
  // échoue environ 1 fois sur 15, et un peu plus souvent encore pour un attribut faible.
  const valeur = gaussian(rng, 0.2 + niveau / 100 + bosseurBonus, 2.3, -3, 5)
  if (valeur !== 0) deltas[defiAttr] = (deltas[defiAttr] ?? 0) + valeur

  const attrs = applyDeltas(player.attrs, deltas)

  // Forme : la récupération recharge, l'effort fatigue proportionnellement aux points poussés.
  const santeDelta = program.id === 'recuperation' ? 10 + Math.round(total * 0.8) : -Math.round(total * 0.7)

  const defiTexte =
    valeur > 0
      ? `Défi réussi : +${valeur} en ${ATTR_LABELS[defiAttr]}.`
      : valeur < 0
        ? `Défi manqué : ${valeur} en ${ATTR_LABELS[defiAttr]} (mauvaise séance).`
        : `Défi neutre : pas de bonus cette fois.`

  return { attrs, santeDelta, defiTexte, defiGain: { attr: defiAttr, valeur } }
}
