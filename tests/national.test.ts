import { describe, expect, it } from 'vitest'
import { checkNationalInvite, resolveNationalCamp } from '../src/game/national'
import { mulberry32 } from '../src/game/rng'
import { NATIONAL_TEAMS } from '../src/data/nationalTeams'

describe('éligibilité à la sélection nationale', () => {
  it('aucune invitation en dehors des années de compétition', () => {
    expect(checkNationalInvite('États-Unis', 2029, 95)).toBeNull()
    expect(checkNationalInvite('États-Unis', 2030, 95)).toBeNull()
  })

  it('aucune invitation pour un pays sans sélection connue', () => {
    expect(checkNationalInvite('Atlantide', 2028, 99)).toBeNull()
  })

  it('un joueur trop faible n’est pas retenu, même une année de compétition', () => {
    expect(checkNationalInvite('États-Unis', 2028, 40)).toBeNull()
  })

  it('un très bon joueur est retenu lors d’une année de compétition', () => {
    const invite = checkNationalInvite('France', 2028, 90)
    expect(invite).not.toBeNull()
    expect(invite!.team.pays).toBe('France')
    expect(invite!.competition.annee).toBe(2028)
  })

  it('un pays à faible exigence retient plus facilement un joueur moyen', () => {
    const exigeant = NATIONAL_TEAMS.find((t) => t.pays === 'États-Unis')!
    const accessible = [...NATIONAL_TEAMS].sort((a, b) => a.exigence - b.exigence)[0]
    expect(checkNationalInvite('États-Unis', 2028, exigeant.exigence - 5)).not.toBeNull()
    expect(checkNationalInvite(accessible.pays, 2028, accessible.exigence - 5)).not.toBeNull()
  })
})

describe('parcours en sélection', () => {
  it('une grande nation décroche l’or plus souvent qu’une petite', () => {
    const grande = checkNationalInvite('États-Unis', 2028, 90)!
    const petite = checkNationalInvite('Cameroun', 2028, 70)!
    let orGrande = 0
    let orPetite = 0
    const n = 200
    for (let seed = 0; seed < n; seed++) {
      if (resolveNationalCamp(mulberry32(seed), 90, grande).medaille === 'Or') orGrande++
      if (resolveNationalCamp(mulberry32(seed), 70, petite).medaille === 'Or') orPetite++
    }
    expect(orGrande).toBeGreaterThan(orPetite)
  })

  it('une médaille rapporte plus de standing qu’un parcours sans podium', () => {
    const invite = checkNationalInvite('France', 2028, 92)!
    let avecMedaille: { medias: number } | null = null
    let sansMedaille: { medias: number } | null = null
    for (let seed = 0; seed < 100 && (!avecMedaille || !sansMedaille); seed++) {
      const r = resolveNationalCamp(mulberry32(seed), 92, invite)
      if (r.medaille && !avecMedaille) avecMedaille = r.standingDelta as { medias: number }
      if (!r.medaille && !sansMedaille) sansMedaille = r.standingDelta as { medias: number }
    }
    expect(avecMedaille).not.toBeNull()
    expect(sansMedaille).not.toBeNull()
    expect(avecMedaille!.medias).toBeGreaterThan(sansMedaille!.medias)
  })

  it('les Jeux Olympiques rapportent davantage que la Coupe du monde à médaille égale', () => {
    const jo = checkNationalInvite('France', 2028, 92)!
    const mondial = checkNationalInvite('France', 2027, 92)!
    let orJo: number | null = null
    let orMondial: number | null = null
    for (let seed = 0; seed < 200; seed++) {
      const rJo = resolveNationalCamp(mulberry32(seed), 92, jo)
      if (rJo.medaille === 'Or' && orJo == null) orJo = rJo.standingDelta.medias ?? 0
      const rMondial = resolveNationalCamp(mulberry32(seed), 92, mondial)
      if (rMondial.medaille === 'Or' && orMondial == null) orMondial = rMondial.standingDelta.medias ?? 0
      if (orJo != null && orMondial != null) break
    }
    expect(orJo).toBeGreaterThan(orMondial!)
  })

  it('coûte toujours de la forme, quel que soit le résultat', () => {
    const invite = checkNationalInvite('Serbie', 2028, 88)!
    for (let seed = 0; seed < 10; seed++) {
      expect(resolveNationalCamp(mulberry32(seed), 88, invite).santeDelta).toBeLessThan(0)
    }
  })

  it('reste déterministe pour un même seed', () => {
    const invite = checkNationalInvite('Espagne', 2028, 85)!
    const a = resolveNationalCamp(mulberry32(11), 85, invite)
    const b = resolveNationalCamp(mulberry32(11), 85, invite)
    expect(a).toEqual(b)
  })
})
