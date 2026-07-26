import { describe, expect, it } from 'vitest'
import {
  firstRoundOpponent,
  laterRoundOpponent,
  PLAYOFF_ROUNDS,
  playoffResultLabel,
  resolvePlayIn,
  seedsOneToEight,
  simulateSeriesBuildup,
  simulateSeriesRemainder,
} from '../src/game/series'
import { getTeam, TEAMS } from '../src/data/teams'
import { mulberry32 } from '../src/game/rng'

const t = (id: string) => getTeam(id)

describe('play-in', () => {
  it('le vainqueur du 7 contre 8 décroche le 7e seed direct', () => {
    // BOS (force 82) largement au-dessus des trois autres : il doit gagner le 7v8 la plupart du temps.
    let winsAsSeed7 = 0
    const n = 200
    for (let seed = 0; seed < n; seed++) {
      const out = resolvePlayIn(mulberry32(seed), [t('BOS'), t('WAS'), t('CHA'), t('DET')])
      if (out.seed7.id === 'BOS') winsAsSeed7++
    }
    expect(winsAsSeed7).toBeGreaterThan(n * 0.6)
  })

  it('le perdant du 7v8 peut encore décrocher le 8e seed via le match des 9-10', () => {
    // Sur beaucoup de tirages, l'équipe la plus faible du 7v8 doit parfois repasser par le 8e seed.
    const outcomes = Array.from({ length: 100 }, (_, seed) => resolvePlayIn(mulberry32(seed), [t('IND'), t('MIL'), t('ATL'), t('CHA')]))
    const seed8Ids = new Set(outcomes.map((o) => o.seed8.id))
    expect(seed8Ids.size).toBeGreaterThan(1)
  })

  it('produit un récit en 3 lignes nommant les franchises', () => {
    const out = resolvePlayIn(mulberry32(1), [t('BOS'), t('NYK'), t('MIA'), t('ORL')])
    expect(out.recit).toHaveLength(3)
    expect(out.recit.join(' ')).toContain('Play-in')
  })

  it('seed7 et seed8 sont toujours deux franchises distinctes parmi les 4 en lice', () => {
    for (let seed = 0; seed < 30; seed++) {
      const out = resolvePlayIn(mulberry32(seed), [t('CHI'), t('TOR'), t('BKN'), t('WAS')])
      expect(out.seed7.id).not.toBe(out.seed8.id)
      expect(['CHI', 'TOR', 'BKN', 'WAS']).toContain(out.seed7.id)
      expect(['CHI', 'TOR', 'BKN', 'WAS']).toContain(out.seed8.id)
    }
  })
})

describe('seeding du premier tour', () => {
  it('associe 1v8, 2v7, 3v6, 4v5', () => {
    const top6 = [t('BOS'), t('NYK'), t('CLE'), t('MIL'), t('IND'), t('PHI')]
    const playIn = resolvePlayIn(mulberry32(2), [t('ATL'), t('CHI'), t('TOR'), t('MIA')])
    const bySeed = seedsOneToEight(top6, playIn)
    expect(bySeed).toHaveLength(8)
    expect(firstRoundOpponent(1, bySeed).id).toBe(bySeed[7].id)
    expect(firstRoundOpponent(2, bySeed).id).toBe(bySeed[6].id)
    expect(firstRoundOpponent(4, bySeed).id).toBe(bySeed[4].id)
    expect(firstRoundOpponent(8, bySeed).id).toBe(bySeed[0].id)
  })
})

describe('adversaire des tours suivants', () => {
  it('la finale NBA oppose toujours des conférences différentes', () => {
    const team = t('BOS')
    for (let seed = 0; seed < 20; seed++) {
      const adv = laterRoundOpponent(mulberry32(seed), 4, team)
      expect(adv.conference).not.toBe(team.conference)
    }
  })

  it('les tours 1 à 3 opposent la même conférence', () => {
    const team = t('DEN')
    for (let seed = 0; seed < 20; seed++) {
      const adv = laterRoundOpponent(mulberry32(seed), 2, team)
      expect(adv.conference).toBe(team.conference)
      expect(adv.id).not.toBe(team.id)
    }
  })
})

describe('simulation de série (meilleur des 7)', () => {
  it('s’arrête dès qu’un camp atteint 3 victoires (place à la manche décisive)', () => {
    const b = simulateSeriesBuildup(mulberry32(3), 88, 60, 85)
    expect(Math.max(b.scoreToi, b.scoreEux)).toBe(3)
    expect(b.games.length).toBe(b.scoreToi + b.scoreEux)
    expect(b.games.every((g) => !g.decisif)).toBe(true)
  })

  it('une équipe nettement plus forte gagne la construction de série plus souvent', () => {
    let fortWins = 0
    const n = 100
    for (let seed = 0; seed < n; seed++) {
      const b = simulateSeriesBuildup(mulberry32(seed), 92, 55, 90)
      if (b.scoreToi > b.scoreEux) fortWins++
    }
    expect(fortWins).toBeGreaterThan(n * 0.55)
  })

  it('simulateSeriesRemainder termine la série jusqu’à 4 victoires', () => {
    const remainder = simulateSeriesRemainder(mulberry32(4), 80, 75, 82, 3, 2, 6)
    const total = remainder.reduce((acc, g) => (g.gagne ? [acc[0] + 1, acc[1]] : [acc[0], acc[1] + 1]), [3, 2])
    expect(Math.max(total[0], total[1])).toBe(4)
    expect(remainder[0].numero).toBe(6)
  })

  it('reste déterministe pour un même seed', () => {
    const a = simulateSeriesBuildup(mulberry32(7), 80, 70, 80)
    const b = simulateSeriesBuildup(mulberry32(7), 80, 70, 80)
    expect(a).toEqual(b)
  })
})

describe('libellé du parcours playoffs', () => {
  it('n’annonce Champion qu’après une victoire au dernier tour', () => {
    expect(playoffResultLabel(PLAYOFF_ROUNDS, true)).toBe('Champion')
    expect(playoffResultLabel(PLAYOFF_ROUNDS, false)).toBe('Finale NBA')
    expect(playoffResultLabel(1, true)).toBe('1er tour')
  })
})

describe('cohérence des données', () => {
  it('toutes les franchises existent bien dans TEAMS (sanity check des tests)', () => {
    for (const id of ['BOS', 'WAS', 'CHA', 'DET', 'IND', 'MIL', 'ATL', 'CHI', 'TOR', 'BKN', 'MIA', 'NYK', 'CLE', 'PHI', 'ORL', 'DEN']) {
      expect(TEAMS.some((x) => x.id === id)).toBe(true)
    }
  })
})
