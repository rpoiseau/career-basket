import { describe, expect, it } from 'vitest'
import { mulberry32, hashSeed } from '../src/game/rng'
import { buildPlayer, randomCreation } from '../src/game/creation'
import { overall } from '../src/game/attributes'
import { simulateStats } from '../src/game/season'
import { ageOneYear } from '../src/game/aging'
import { computeTrophies, emptyCumul, type PlayoffPerf } from '../src/game/awards'
import { draftTeam } from '../src/game/contracts'
import { pickEvent, pickPredraftEvent, stageForAge } from '../src/game/events/engine'
import type { EventContext } from '../src/game/events/types'
import { getTeam } from '../src/data/teams'
import type { Player } from '../src/game/types'
import { advanceLeagueYear, computeRace, createLeague, simulateLeagueSeason } from '../src/game/league'
import { profilFromAttrs } from '../src/game/attributes'
import { ROSTER_SEASON } from '../src/data/rosters'

/** Contexte de rotation type d'un titulaire, pour les tests qui ne visent pas le rôle. */
const TITULAIRE = { minutes: 30, usage: 0.21 }

function ctxFor(player: Player, over = { }): EventContext {
  return {
    player,
    team: player.teamId ? getTeam(player.teamId) : null,
    ovr: overall(player.attrs, player.poste),
    cumul: emptyCumul(),
    lastSeason: null,
    blessure: null,
    isContender: false,
    titres: 0,
    standing: player.standing,
    traits: [],
    rivalName: null,
    rivalOvr: null,
    aChoisi: () => false,
    trait: () => false,
    ...over,
  }
}

describe('rng', () => {
  it('est déterministe pour un même seed', () => {
    const a = mulberry32(hashSeed('x'))
    const b = mulberry32(hashSeed('x'))
    const seqA = [a(), a(), a()]
    const seqB = [b(), b(), b()]
    expect(seqA).toEqual(seqB)
  })

  it('diverge pour des seeds différents', () => {
    const a = mulberry32(hashSeed('x'))
    const b = mulberry32(hashSeed('y'))
    expect(a()).not.toEqual(b())
  })
})

describe('création', () => {
  it('produit le même joueur pour un même seed', () => {
    const choice = randomCreation(mulberry32(42))
    const p1 = buildPlayer(mulberry32(hashSeed('7:creation')), choice)
    const p2 = buildPlayer(mulberry32(hashSeed('7:creation')), choice)
    expect(p1).toEqual(p2)
    expect(overall(p1.attrs, p1.poste)).toBeGreaterThan(30)
  })
})

describe('simulation de saison', () => {
  it('génère des stats plausibles et déterministes', () => {
    const choice = randomCreation(mulberry32(1))
    const player = buildPlayer(mulberry32(hashSeed('1:creation')), choice)
    const s1 = simulateStats(mulberry32(123), player, TITULAIRE)
    const s2 = simulateStats(mulberry32(123), player, TITULAIRE)
    expect(s1).toEqual(s2)
    expect(s1.matchs).toBeGreaterThanOrEqual(30)
    expect(s1.matchs).toBeLessThanOrEqual(82)
    expect(s1.pts).toBeGreaterThan(0)
  })
})

describe('évènements — pré-draft & anti-répétition', () => {
  it('les évènements pré-draft ne référencent aucune franchise (joueur sans équipe)', () => {
    const player = buildPlayer(mulberry32(hashSeed('12:creation')), randomCreation(mulberry32(12)))
    expect(player.teamId).toBe('')
    expect(player.age).toBe(16)
    const e = pickPredraftEvent(mulberry32(1), ctxFor(player), [])
    expect(e.stage).toBe('predraft')
  })

  it('évite les répétitions tant que des évènements frais existent', () => {
    const player = buildPlayer(mulberry32(hashSeed('3:creation')), randomCreation(mulberry32(3)))
    player.teamId = 'BOS'
    player.age = 26 // prime
    const seen: string[] = []
    const ids = new Set<string>()
    // Tire autant d'évènements qu'il en existe dans le pool prime+any (non conditionnels).
    for (let i = 0; i < 6; i++) {
      const e = pickEvent(mulberry32(hashSeed(`pick:${i}`)), ctxFor(player), seen)
      expect(seen).not.toContain(e.id) // jamais un déjà-vu tant que du frais reste
      ids.add(e.id)
      seen.push(e.id)
    }
    expect(ids.size).toBe(6)
  })

  it('n’expose les évènements conditionnels que si le contexte le permet', () => {
    const player = buildPlayer(mulberry32(hashSeed('4:creation')), randomCreation(mulberry32(4)))
    player.teamId = 'BOS'
    player.age = 27
    // Contexte non-contender : « course-titre » ne doit jamais sortir sur 40 tirages.
    const seen: string[] = []
    for (let i = 0; i < 40; i++) {
      const e = pickEvent(mulberry32(hashSeed(`c:${i}`)), ctxFor(player, { isContender: false }), seen)
      expect(e.id).not.toBe('course-titre')
    }
  })
})

describe('draft — cote pré-draft', () => {
  it('une meilleure cote pré-draft améliore en moyenne le rang', () => {
    const player = buildPlayer(mulberry32(hashSeed('9:creation')), randomCreation(mulberry32(9)))
    let sansStock = 0
    let avecStock = 0
    for (let i = 0; i < 200; i++) {
      sansStock += draftTeam(mulberry32(hashSeed(`d:${i}`)), player, 0).rang
      avecStock += draftTeam(mulberry32(hashSeed(`d:${i}`)), player, 30).rang
    }
    expect(avecStock).toBeLessThan(sansStock)
  })
})

describe('courses individuelles (MVP, DPOY, ROY) et trophées', () => {
  it('le trophée MVP/DPOY/ROY n’est attribué que si le rang correspondant est #1', () => {
    const player = buildPlayer(mulberry32(hashSeed('11:creation')), randomCreation(mulberry32(11)))
    const stats = simulateStats(mulberry32(80), player, TITULAIRE)

    const withRank1 = computeTrophies(mulberry32(81), player, stats, 'Aucun', { mvp: 1, dpoy: 1, roy: 1 })
    expect(withRank1).toContain('MVP')
    expect(withRank1).toContain('Défenseur de l’année')
    expect(withRank1).toContain('Rookie de l’année')

    const withoutRank1 = computeTrophies(mulberry32(81), player, stats, 'Aucun', { mvp: 5, dpoy: 5, roy: 5 })
    expect(withoutRank1).not.toContain('MVP')
    expect(withoutRank1).not.toContain('Défenseur de l’année')
    expect(withoutRank1).not.toContain('Rookie de l’année')
  })

  it('le trophée Larry Bird/Magic Johnson n’est attribué qu’en cas de victoire en finale de conférence', () => {
    const player = buildPlayer(mulberry32(hashSeed('13:creation')), randomCreation(mulberry32(13)))
    player.attrs = { ...player.attrs, tir: 95, tir3: 95, finition: 95, mental: 95 }
    const stats = simulateStats(mulberry32(90), player, TITULAIRE)
    const ranks = { mvp: 5, dpoy: 5 }

    const perfWon: PlayoffPerf = { wonConfFinals: true, wonFinals: false, confFinalsPoints: 45, conference: 'Est' }
    let trophyFound = false
    for (let i = 0; i < 20; i++) {
      const t = computeTrophies(mulberry32(hashSeed(`bird:${i}`)), player, stats, 'Finale NBA', ranks, perfWon)
      if (t.includes('Trophée Larry Bird')) trophyFound = true
    }
    expect(trophyFound).toBe(true)

    const perfLost: PlayoffPerf = { wonConfFinals: false, wonFinals: false, conference: 'Est' }
    for (let i = 0; i < 20; i++) {
      const t = computeTrophies(mulberry32(hashSeed(`nobird:${i}`)), player, stats, 'Finale de conférence', ranks, perfLost)
      expect(t).not.toContain('Trophée Larry Bird')
      expect(t).not.toContain('Trophée Magic Johnson')
    }
  })
})

describe('stageForAge', () => {
  it('mappe l’âge vers la bonne étape', () => {
    expect(stageForAge(20)).toBe('jeune')
    expect(stageForAge(27)).toBe('prime')
    expect(stageForAge(35)).toBe('veteran')
  })
})

describe('carrière complète', () => {
  it('se déroule de 19 ans à la retraite en face d’une ligue vivante', () => {
    const seed = 2026
    let player: Player = buildPlayer(mulberry32(hashSeed(`${seed}:creation`)), randomCreation(mulberry32(seed)))
    player.teamId = 'LAL'
    player.age = 19
    let league = createLeague(mulberry32(hashSeed(`${seed}:league`)))
    let saisons = 0
    let trophees = 0

    while (player.age < 41 && saisons < 30) {
      const ovr = overall(player.attrs, player.poste)
      const stats = simulateStats(mulberry32(hashSeed(`${seed}:${player.age}:stats`)), player, TITULAIRE)
      league = simulateLeagueSeason(mulberry32(hashSeed(`${seed}:${player.age}:lg`)), league, {
        teamId: player.teamId,
        ovr,
      })

      const challenger = {
        id: 'moi',
        nom: 'Moi',
        teamId: player.teamId,
        stats,
        ovr,
        profil: profilFromAttrs(player.attrs, player.poste),
        rookie: saisons === 0,
      }
      const ranks = {
        mvp: computeRace(league, 'mvp', challenger).rang,
        dpoy: computeRace(league, 'dpoy', challenger).rang,
      }
      // Le classement place toujours le joueur quelque part parmi les joueurs de la ligue.
      expect(ranks.mvp).toBeGreaterThan(0)
      expect(ranks.dpoy).toBeGreaterThan(0)

      const playoffs = league.standings[player.teamId].rangConf <= 8 ? '1er tour' : 'Aucun'
      trophees += computeTrophies(mulberry32(hashSeed(`${seed}:${player.age}:tr`)), player, stats, playoffs, ranks).length

      league = advanceLeagueYear(mulberry32(hashSeed(`${seed}:${player.age}:next`)), league)
      player = ageOneYear(mulberry32(hashSeed(`${seed}:${player.age}:age`)), player).player
      saisons++
    }

    expect(saisons).toBeGreaterThan(10)
    expect(player.age).toBeGreaterThanOrEqual(41)
    expect(trophees).toBeGreaterThanOrEqual(0)
    // La ligue a suivi la carrière année après année.
    expect(league.saison).toBe(ROSTER_SEASON + saisons)
  })
})
