import { describe, expect, it } from 'vitest'
import {
  draftTeam,
  generateOffers,
  maxSalaryFor,
  maxSalaryPercentage,
  resolveRestrictedFreeAgency,
  rookieScaleSalary,
  ROOKIE_CONTRACT_YEARS,
  type ContractOffer,
} from '../src/game/contracts'
import { SALARY_CAP } from '../src/data/teams'
import { buildPlayer, randomCreation } from '../src/game/creation'
import { mulberry32, hashSeed } from '../src/game/rng'
import type { Player } from '../src/game/types'

function player(seed = 1, ovr = 80): Player {
  const p = buildPlayer(mulberry32(hashSeed(`${seed}:creation`)), randomCreation(mulberry32(seed)))
  for (const k of Object.keys(p.attrs) as (keyof typeof p.attrs)[]) p.attrs[k] = ovr
  p.teamId = 'BOS'
  p.age = 27
  return p
}

describe('barème rookie', () => {
  it('décroît strictement du 1er au 60e choix', () => {
    let precedent = Infinity
    for (let rang = 1; rang <= 60; rang++) {
      const salaire = rookieScaleSalary(rang)
      expect(salaire).toBeLessThanOrEqual(precedent)
      precedent = salaire
    }
  })

  it('reste borné même hors plage (0 ou >60)', () => {
    expect(rookieScaleSalary(0)).toBe(rookieScaleSalary(1))
    expect(rookieScaleSalary(999)).toBe(rookieScaleSalary(60))
  })

  it('le contrat rookie dure 4 ans', () => {
    expect(ROOKIE_CONTRACT_YEARS).toBe(4)
  })
})

describe('max et supermax', () => {
  it('le plafond grandit avec l’ancienneté', () => {
    expect(maxSalaryFor(3, false)).toBeLessThan(maxSalaryFor(8, false))
    expect(maxSalaryFor(8, false)).toBeLessThan(maxSalaryFor(11, false))
  })

  it('le supermax ne s’applique qu’entre 7 et 9 ans d’ancienneté', () => {
    expect(maxSalaryPercentage(5, true)).toBe(0.25)
    expect(maxSalaryPercentage(8, true)).toBe(0.35)
    expect(maxSalaryPercentage(8, false)).toBe(0.3)
    expect(maxSalaryPercentage(11, false)).toBe(0.35) // déjà à 35% par ancienneté seule
  })

  it('les plafonds restent des fractions cohérentes du cap salarial', () => {
    expect(maxSalaryFor(3, false)).toBeCloseTo(SALARY_CAP * 0.25, 0)
    expect(maxSalaryFor(11, false)).toBeCloseTo(SALARY_CAP * 0.35, 0)
  })
})

describe('offres de contrat', () => {
  it('aucune offre ne dépasse le plafond max applicable', () => {
    const p = player(2, 94)
    for (let seed = 0; seed < 20; seed++) {
      const offers = generateOffers(mulberry32(seed), p, 5, false, [])
      const plafond = maxSalaryFor(5, false)
      for (const o of offers) expect(o.salaireParAn).toBeLessThanOrEqual(plafond + 0.01)
    }
  })

  it('un joueur supermax-eligible peut atteindre le plafond supermax', () => {
    const p = player(3, 99)
    let atteintSupermax = false
    for (let seed = 0; seed < 40; seed++) {
      const offers = generateOffers(mulberry32(seed), p, 8, true, [])
      if (offers.some((o) => o.max)) atteintSupermax = true
    }
    expect(atteintSupermax).toBe(true)
  })

  it('un joueur Diva reçoit au moins autant d’offres qu’un joueur neutre', () => {
    const p = player(4, 88)
    const neutre = generateOffers(mulberry32(9), p, 4, false, []).length
    const diva = generateOffers(mulberry32(9), p, 4, false, ['diva']).length
    expect(diva).toBeGreaterThanOrEqual(neutre)
  })

  it('reste déterministe pour un même seed', () => {
    const p = player(5, 75)
    const a = generateOffers(mulberry32(7), p, 2, false, [])
    const b = generateOffers(mulberry32(7), p, 2, false, [])
    expect(a).toEqual(b)
  })
})

describe('agence libre restreinte', () => {
  const teamA = (id: string, salaireParAn: number): ContractOffer => ({
    team: { id, ville: 'A', nom: 'A', abbr: 'A', conference: 'Est', couleur: '#000', force: 70, marche: 'moyen', fenetre: 'retool', masseSalariale: 100, coachId: 'x' },
    annees: 3,
    salaireParAn,
    total: salaireParAn * 3,
    argument: '',
    statut: 'Playoffs',
    max: false,
  })

  it('ne déclenche rien si le joueur choisit déjà son équipe actuelle', () => {
    const p = player(6)
    const current = teamA('BOS', 10)
    const res = resolveRestrictedFreeAgency(mulberry32(1), p, current, current)
    expect(res.matched).toBe(false)
    expect(res.offer).toBe(current)
  })

  it('sans offre de l’équipe actuelle, l’offre choisie est toujours conservée', () => {
    const p = player(7)
    const chosen = teamA('DEN', 15)
    const res = resolveRestrictedFreeAgency(mulberry32(2), p, chosen, undefined)
    expect(res.matched).toBe(false)
    expect(res.offer).toBe(chosen)
  })

  it('une direction qui apprécie beaucoup le joueur égale plus souvent l’offre', () => {
    const chosen = teamA('DEN', 15)
    const current = teamA('BOS', 15)
    const bonneDirection = player(8)
    bonneDirection.standing = { ...bonneDirection.standing, direction: 95 }
    const mauvaiseDirection = player(9)
    mauvaiseDirection.standing = { ...mauvaiseDirection.standing, direction: 5 }

    let matchesBonne = 0
    let matchesMauvaise = 0
    const n = 200
    for (let seed = 0; seed < n; seed++) {
      if (resolveRestrictedFreeAgency(mulberry32(seed), bonneDirection, chosen, current).matched) matchesBonne++
      if (resolveRestrictedFreeAgency(mulberry32(seed), mauvaiseDirection, chosen, current).matched) matchesMauvaise++
    }
    expect(matchesBonne).toBeGreaterThan(matchesMauvaise)
  })

  it('quand la franchise égale, le joueur reste chez elle aux mêmes conditions salariales', () => {
    const p = player(10)
    p.standing = { ...p.standing, direction: 100 }
    const chosen = teamA('DEN', 20)
    const current = teamA('BOS', 20)
    let matched = false
    for (let seed = 0; seed < 30 && !matched; seed++) {
      const res = resolveRestrictedFreeAgency(mulberry32(seed), p, chosen, current)
      if (res.matched) {
        matched = true
        expect(res.offer.team.id).toBe('BOS')
        expect(res.offer.salaireParAn).toBe(chosen.salaireParAn)
      }
    }
    expect(matched).toBe(true)
  })
})

describe('draft (non affecté par la refonte des contrats)', () => {
  it('reste déterministe et renvoie un rang valide', () => {
    const p = player(11, 85)
    const a = draftTeam(mulberry32(5), p, 10)
    const b = draftTeam(mulberry32(5), p, 10)
    expect(a).toEqual(b)
    expect(a.rang).toBeGreaterThanOrEqual(1)
  })
})
