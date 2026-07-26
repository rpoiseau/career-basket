import type { Archetype, AttrKey, Attributes, Player, Poste } from './types'
import { applyDeltas, clampAttr, emptyAttrs } from './attributes'
import { gaussian, pick, randInt, type Rng } from './rng'
import { randomNom, randomPays, randomPrenom } from '../data/names'

export const POSTES: { id: Poste; nom: string; taille: [number, number]; poids: [number, number] }[] = [
  { id: 'PG', nom: 'Meneur', taille: [183, 193], poids: [78, 90] },
  { id: 'SG', nom: 'Arrière', taille: [190, 200], poids: [86, 98] },
  { id: 'SF', nom: 'Ailier', taille: [198, 206], poids: [95, 108] },
  { id: 'PF', nom: 'Ailier fort', taille: [203, 211], poids: [104, 118] },
  { id: 'C', nom: 'Pivot', taille: [208, 218], poids: [112, 132] },
]

/** Points de stats que le joueur peut répartir manuellement à la création. */
export const MANUAL_ATTR_BUDGET = 15

function clampToRange(v: number, range: [number, number]): number {
  return Math.max(range[0], Math.min(range[1], Math.round(v)))
}

/**
 * Conséquences de la morphologie (taille/poids) sur les attributs : plus grand/lourd
 * favorise le physique et le rebond au détriment de la vivacité et du tir extérieur.
 */
export function morphModifiers(poste: Poste, taille: number, poids: number): Partial<Attributes> {
  const posteDef = POSTES.find((p) => p.id === poste)!
  const tMid = (posteDef.taille[0] + posteDef.taille[1]) / 2
  const tHalf = (posteDef.taille[1] - posteDef.taille[0]) / 2 || 1
  const t = Math.max(-1, Math.min(1, (taille - tMid) / tHalf))

  const pMid = (posteDef.poids[0] + posteDef.poids[1]) / 2
  const pHalf = (posteDef.poids[1] - posteDef.poids[0]) / 2 || 1
  const p = Math.max(-1, Math.min(1, (poids - pMid) / pHalf))

  return {
    rebond: Math.round(5 * t + 4 * p),
    physique: Math.round(4 * t + 7 * p),
    defense: Math.round(3 * t + 2 * p),
    finition: Math.round(3 * t),
    athletisme: Math.round(-4 * t - 5 * p),
    tir3: Math.round(-3 * t - 2 * p),
    passe: Math.round(-2 * t),
  }
}

/** Somme des points manuels déjà dépensés. */
export function manualPointsSpent(points: Partial<Attributes>): number {
  return Object.values(points).reduce((acc: number, v) => acc + (v ?? 0), 0)
}

export const POSTE_LABELS: Record<Poste, string> = {
  PG: 'Meneur',
  SG: 'Arrière',
  SF: 'Ailier',
  PF: 'Ailier fort',
  C: 'Pivot',
}

export const ARCHETYPES: Archetype[] = [
  {
    id: 'scoreur',
    nom: 'Scoreur',
    postes: ['SG', 'SF'],
    description: 'Marqueur né, capable de créer son tir dans toutes les situations.',
    bonus: { tir: 8, tir3: 6, finition: 5, mental: 3 },
  },
  {
    id: 'meneur-jeu',
    nom: 'Meneur de jeu',
    postes: ['PG'],
    description: 'Le cerveau de l’équipe : vision, passe et lecture du jeu.',
    bonus: { passe: 9, qi: 7, tir3: 3, defense: 2 },
  },
  {
    id: '3-and-d',
    nom: '3&D',
    postes: ['SG', 'SF', 'PF'],
    description: 'Défenseur d’élite qui punit derrière l’arc.',
    bonus: { defense: 8, tir3: 7, athletisme: 3, qi: 2 },
  },
  {
    id: 'slasher',
    nom: 'Slasher',
    postes: ['PG', 'SG', 'SF'],
    description: 'Explosif vers le cercle, il vit dans la peinture.',
    bonus: { finition: 8, athletisme: 8, physique: 2, tir: 1 },
  },
  {
    id: 'pivot-mobile',
    nom: 'Pivot mobile',
    postes: ['PF', 'C'],
    description: 'Grand moderne qui écarte le jeu et court le terrain.',
    bonus: { tir3: 6, rebond: 6, athletisme: 4, finition: 3 },
  },
  {
    id: 'protecteur',
    nom: 'Protecteur de cercle',
    postes: ['PF', 'C'],
    description: 'Mur défensif : contres, rebonds et intimidation.',
    bonus: { defense: 9, rebond: 8, physique: 6, athletisme: 2 },
  },
]

export function archetypesForPoste(poste: Poste): Archetype[] {
  return ARCHETYPES.filter((a) => a.postes.includes(poste))
}

// Profil d'attributs de base par poste (avant archétype et bruit), moyennes de départ à 16 ans.
const BASE_BY_POSTE: Record<Poste, Partial<Attributes>> = {
  PG: { passe: 55, tir3: 50, qi: 52, tir: 50, athletisme: 55, defense: 45, finition: 48, rebond: 35, physique: 40, mental: 48 },
  SG: { tir: 54, tir3: 53, finition: 50, athletisme: 55, defense: 46, passe: 45, qi: 46, rebond: 38, physique: 44, mental: 48 },
  SF: { tir3: 50, defense: 50, athletisme: 55, finition: 52, tir: 49, rebond: 46, passe: 44, qi: 46, physique: 50, mental: 48 },
  PF: { rebond: 55, finition: 54, defense: 52, physique: 56, athletisme: 50, tir: 44, tir3: 40, passe: 38, qi: 44, mental: 48 },
  C: { rebond: 58, defense: 55, finition: 56, physique: 60, athletisme: 48, tir: 38, tir3: 32, passe: 36, qi: 44, mental: 48 },
}

/** Construit les attributs de départ à partir du poste, de l'archétype et du seed. */
export function deriveAttributes(rng: Rng, poste: Poste, archetype: Archetype): Attributes {
  const base = BASE_BY_POSTE[poste]
  const attrs = emptyAttrs()
  for (const key of Object.keys(attrs) as (keyof Attributes)[]) {
    const mean = (base[key] ?? 42) + (archetype.bonus[key] ?? 0)
    attrs[key] = clampAttr(gaussian(rng, mean, 6, 20, 75))
  }
  return attrs
}

/**
 * Tire le potentiel caché du prospect. Toujours ≥ 1 (jamais de pénalité) : environ la
 * moitié des joueurs tombent pile sur la courbe standard, l'autre moitié se répartit
 * jusqu'à un plafond de prospect générationnel.
 */
function rollPotentiel(rng: Rng): number {
  const g = (rng() + rng() + rng()) / 3 // ~triangulaire, centré sur 0.5
  const bonus = Math.max(0, (g - 0.5) * 2 * 0.3)
  return Math.round((1 + bonus) * 100) / 100
}

export interface CreationChoice {
  prenom: string
  nom: string
  poste: Poste
  archetypeId: string
  pays: string
  taille: number
  poids: number
  /** Points de stats répartis manuellement par le joueur (voir MANUAL_ATTR_BUDGET). */
  manualPoints: Partial<Attributes>
}

/** Tire une proposition de joueur aléatoire cohérente (poste ↔ archétype). */
export function randomCreation(rng: Rng): CreationChoice {
  const poste = pick(rng, POSTES).id
  const archetype = pick(rng, archetypesForPoste(poste))
  const posteDef = POSTES.find((p) => p.id === poste)!
  return {
    prenom: randomPrenom(rng),
    nom: randomNom(rng),
    poste,
    archetypeId: archetype.id,
    pays: randomPays(rng),
    taille: randInt(rng, posteDef.taille[0], posteDef.taille[1]),
    poids: randInt(rng, posteDef.poids[0], posteDef.poids[1]),
    manualPoints: {},
  }
}

/** Matérialise un Player prêt à jouer (16 ans, sans franchise : la draft l'assigne). */
export function buildPlayer(rng: Rng, choice: CreationChoice): Player {
  const posteDef = POSTES.find((p) => p.id === choice.poste)!
  const archetype = ARCHETYPES.find((a) => a.id === choice.archetypeId) ?? archetypesForPoste(choice.poste)[0]
  const taille = clampToRange(choice.taille, posteDef.taille)
  const poids = clampToRange(choice.poids, posteDef.poids)
  const rolled = deriveAttributes(rng, choice.poste, archetype)

  const deltas: Partial<Attributes> = { ...morphModifiers(choice.poste, taille, poids) }
  for (const key of Object.keys(choice.manualPoints) as AttrKey[]) {
    const v = choice.manualPoints[key]
    if (!v) continue
    deltas[key] = (deltas[key] ?? 0) + v
  }

  return {
    prenom: choice.prenom,
    nom: choice.nom,
    poste: choice.poste,
    archetypeId: archetype.id,
    paysOrigine: choice.pays,
    taille,
    poids,
    age: 16,
    attrs: applyDeltas(rolled, deltas),
    teamId: '',
    sante: 100,
    standing: { medias: 18, direction: 20, fans: 15 },
    alchimie: 55,
    argent: 0,
    salaireActuel: 0,
    contratAnnees: 0,
    contratRookie: false,
    matchsReportes: 0,
    potentiel: rollPotentiel(rng),
  }
}
