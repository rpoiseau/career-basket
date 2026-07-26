import { describe, expect, it } from 'vitest'
import { bumpTendances, checkNewTraits, getTrait, hasTrait, TRAITS } from '../src/game/traits'
import { emptyCumul, emptyCareerHighs } from '../src/game/awards'
import { createLeague } from '../src/game/league'
import { mulberry32 } from '../src/game/rng'
import type { Career, Player } from '../src/game/types'

function baseCareer(over: Partial<Career> = {}): Career {
  return {
    seed: 1,
    player: {} as Player,
    league: createLeague(mulberry32(1)),
    saisons: [],
    cumul: emptyCumul(),
    careerHighs: emptyCareerHighs(),
    recordsBattus: [],
    termine: false,
    legendScore: 0,
    blessuresSubies: 0,
    confianceCoach: 50,
    decisions: [],
    tendances: {},
    traits: [],
    ...over,
  }
}

describe('tendances latentes', () => {
  it('bumpTendances additionne sans plafond', () => {
    let t = bumpTendances({}, { travail: 5 })
    t = bumpTendances(t, { travail: 5, ego: 3 })
    expect(t.travail).toBe(10)
    expect(t.ego).toBe(3)
  })

  it('ignore les deltas nuls ou absents', () => {
    expect(bumpTendances({ ego: 4 }, undefined)).toEqual({ ego: 4 })
    expect(bumpTendances({ ego: 4 }, { ego: 0 })).toEqual({ ego: 4 })
  })
})

describe('cristallisation des traits', () => {
  it('ne débloque rien avant le seuil', () => {
    const c = baseCareer({ tendances: { travail: 10 } })
    expect(checkNewTraits(c)).toEqual([])
  })

  it('débloque un trait dès que le seuil est atteint', () => {
    const c = baseCareer({ tendances: { travail: 18 } })
    expect(checkNewTraits(c)).toContain('bosseur')
  })

  it('ne redonne jamais un trait déjà acquis', () => {
    const c = baseCareer({ tendances: { travail: 40 }, traits: ['bosseur'] })
    expect(checkNewTraits(c)).not.toContain('bosseur')
  })

  it('chaque tendance a un trait dédié, sans collision', () => {
    const c = baseCareer({
      tendances: { travail: 20, ego: 20, showman: 20, durete: 20, collectif: 20, loyaute: 20, clutch: 20 },
    })
    const unlocked = checkNewTraits(c)
    expect(unlocked.sort()).toEqual(
      ['bosseur', 'diva', 'chouchou-medias', 'ironman', 'leader-vocal', 'loyal', 'clutch'].sort(),
    )
  })

  it('« Verre en cristal » se déclenche mécaniquement, sur le vécu, pas une tendance', () => {
    const indemne = baseCareer({ blessuresSubies: 2 })
    expect(checkNewTraits(indemne)).not.toContain('verre-cristal')
    const fragile = baseCareer({ blessuresSubies: 3 })
    expect(checkNewTraits(fragile)).toContain('verre-cristal')
  })

  it('hasTrait/getTrait sont cohérents avec le catalogue', () => {
    for (const t of TRAITS) {
      expect(getTrait(t.id)).toBe(t)
      expect(hasTrait([t.id], t.id)).toBe(true)
      expect(hasTrait([], t.id)).toBe(false)
    }
    expect(() => getTrait('inconnu')).toThrow()
  })
})
