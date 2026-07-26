import type { AttrKey, Attributes, Poste, Profil } from './types'

export const ATTR_KEYS: AttrKey[] = [
  'tir',
  'tir3',
  'finition',
  'passe',
  'defense',
  'rebond',
  'athletisme',
  'qi',
  'physique',
  'mental',
]

export const ATTR_LABELS: Record<AttrKey, string> = {
  tir: 'Tir',
  tir3: 'Tir à 3pts',
  finition: 'Finition',
  passe: 'Passe',
  defense: 'Défense',
  rebond: 'Rebond',
  athletisme: 'Athlétisme',
  qi: 'QI basket',
  physique: 'Physique',
  mental: 'Mental',
}

// Pondérations de l'overall par poste : chaque poste valorise des qualités différentes.
const WEIGHTS: Record<Poste, Partial<Attributes>> = {
  PG: { passe: 3, tir3: 2.5, qi: 2.5, tir: 2, defense: 1.5, athletisme: 1.5, mental: 1.5, finition: 1 },
  SG: { tir3: 3, tir: 2.5, finition: 2, athletisme: 2, defense: 1.5, passe: 1.5, mental: 1.5, qi: 1 },
  SF: { tir3: 2.5, defense: 2.5, athletisme: 2.5, finition: 2, tir: 2, rebond: 1.5, mental: 1.5, qi: 1 },
  PF: { rebond: 3, finition: 2.5, defense: 2.5, physique: 2.5, athletisme: 1.5, tir: 1.5, qi: 1, mental: 1 },
  C: { rebond: 3, defense: 3, finition: 2.5, physique: 3, athletisme: 1.5, qi: 1.5, passe: 1, mental: 1 },
}

export function overall(attrs: Attributes, poste: Poste): number {
  const w = WEIGHTS[poste]
  let sum = 0
  let total = 0
  for (const key of ATTR_KEYS) {
    const weight = w[key] ?? 0.5
    sum += attrs[key] * weight
    total += weight
  }
  return Math.round(sum / total)
}

export function emptyAttrs(fill = 0): Attributes {
  return ATTR_KEYS.reduce((acc, k) => {
    acc[k] = fill
    return acc
  }, {} as Attributes)
}

export function clampAttr(v: number): number {
  return Math.max(20, Math.min(99, Math.round(v)))
}

/**
 * Déduit le profil de jeu d'un joueur de ses attributs réels, et non de l'archétype
 * choisi à la création : un slasher qui passe cinq intersaisons à travailler son tir
 * finit par être perçu — et simulé — comme un shooteur.
 */
export function profilFromAttrs(attrs: Attributes, poste: Poste): Profil {
  const grand = poste === 'C' || poste === 'PF'
  const scores: [Profil, number][] = grand
    ? [
        ['rim-protection', attrs.defense * 1.2 + attrs.rebond * 1.1 + attrs.physique * 0.6],
        ['stretch-big', attrs.tir3 * 1.6 + attrs.tir * 0.8 + attrs.rebond * 0.5],
        ['creation', attrs.passe * 1.7 + attrs.qi * 1.1],
        ['slashing', attrs.finition * 1.3 + attrs.athletisme * 1.2],
        ['glue', attrs.rebond * 0.9 + attrs.defense * 0.8 + attrs.mental * 0.7],
      ]
    : [
        ['creation', attrs.passe * 1.3 + attrs.qi * 1.1 + attrs.tir * 0.7],
        ['scoring', attrs.tir * 1.2 + attrs.tir3 * 1.0 + attrs.finition * 0.9],
        ['shooting', attrs.tir3 * 1.9 + attrs.tir * 0.9],
        ['slashing', attrs.finition * 1.6 + attrs.athletisme * 1.2],
        ['playmaking', attrs.passe * 1.9 + attrs.qi * 0.8],
        ['defense', attrs.defense * 1.9 + attrs.athletisme * 0.7],
        ['two-way', (attrs.defense + attrs.tir3 + attrs.qi) * 0.85],
      ]
  return scores.reduce((best, cur) => (cur[1] > best[1] ? cur : best))[0]
}

/** Applique des deltas d'attributs en bornant chaque valeur. */
export function applyDeltas(attrs: Attributes, deltas: Partial<Attributes>): Attributes {
  const next = { ...attrs }
  for (const k of ATTR_KEYS) {
    if (deltas[k] != null) next[k] = clampAttr(next[k] + (deltas[k] as number))
  }
  return next
}
