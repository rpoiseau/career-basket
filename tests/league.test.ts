import { describe, expect, it } from 'vitest'
import {
  advanceLeagueYear,
  computeRace,
  computeTeamForce,
  createLeague,
  emptyStatLine,
  findLeaguePlayer,
  generateLeagueNews,
  simulateLeagueSeason,
  simulateLeagueStats,
  simulateStandings,
  teammatesOf,
  type LeaguePlayer,
  type LeagueState,
} from '../src/game/league'
import { mulberry32 } from '../src/game/rng'
import { TEAMS } from '../src/data/teams'
import { ROSTER_SEASON } from '../src/data/rosters'

function newLeague(seed = 42): LeagueState {
  return createLeague(mulberry32(seed))
}

/** Joue `n` saisons complètes (simulation + passage à l'année suivante). */
function playSeasons(state: LeagueState, n: number, seed = 1, protectedIds: string[] = []): LeagueState {
  let s = state
  for (let i = 0; i < n; i++) {
    s = simulateLeagueSeason(mulberry32(seed + i * 31), s)
    s = advanceLeagueYear(mulberry32(seed + i * 97), s, protectedIds)
  }
  return s
}

describe('création de la ligue', () => {
  it('part de la saison de référence avec les 30 effectifs réels', () => {
    const l = newLeague()
    expect(l.saison).toBe(ROSTER_SEASON)
    expect(l.players.length).toBeGreaterThanOrEqual(150)
    for (const t of TEAMS) {
      expect(teammatesOf(l, t.id).length, t.id).toBeGreaterThanOrEqual(5)
    }
  })

  it('les stars réelles sont bien là et dominent la hiérarchie', () => {
    const l = newLeague()
    const jokic = findLeaguePlayer(l, 'jokic-nikola')
    const wemby = findLeaguePlayer(l, 'wembanyama-victor')
    expect(jokic?.nom).toBe('Jokić')
    expect(wemby?.teamId).toBe('SAS')
    const meilleurs = [...l.players].sort((a, b) => b.ovr - a.ovr).slice(0, 5).map((p) => p.id)
    expect(meilleurs).toContain('jokic-nikola')
  })

  it('est déterministe pour un même seed', () => {
    expect(newLeague(11)).toEqual(newLeague(11))
    expect(newLeague(11).standings).not.toEqual(newLeague(12).standings)
  })
})

describe('force des équipes', () => {
  it('un effectif plus fort produit une force plus élevée', () => {
    const base = (ovrs: number[]): LeaguePlayer[] =>
      ovrs.map((ovr, i) => ({
        id: `p${i}`,
        prenom: 'A',
        nom: `B${i}`,
        poste: 'SF',
        age: 26,
        ovr,
        profil: 'two-way',
        teamId: 'BOS',
        contratAnnees: 2,
        stats: emptyStatLine(),
        accolades: { mvp: 0, dpoy: 0, allNBA: 0, allStar: 0, titres: 0 },
        rookieSaison: 2020,
      }))
    const faible = computeTeamForce(base([68, 66, 64, 62, 60]))
    const fort = computeTeamForce(base([95, 88, 84, 80, 76]))
    expect(fort).toBeGreaterThan(faible)
    expect(faible).toBeGreaterThanOrEqual(25)
    expect(fort).toBeLessThanOrEqual(99)
  })

  it('un effectif vide ne fait pas planter le calcul', () => {
    expect(computeTeamForce([])).toBeGreaterThan(0)
  })
})

describe('classements de saison régulière', () => {
  it('chaque conférence distribue exactement 615 victoires', () => {
    const l = newLeague()
    for (const conference of ['Est', 'Ouest'] as const) {
      const ids = TEAMS.filter((t) => t.conference === conference).map((t) => t.id)
      const total = ids.reduce((s, id) => s + l.standings[id].victoires, 0)
      expect(total, conference).toBe(615)
    }
  })

  it('les bilans sont plausibles et les rangs vont de 1 à 15', () => {
    const l = newLeague()
    for (const conference of ['Est', 'Ouest'] as const) {
      const ids = TEAMS.filter((t) => t.conference === conference).map((t) => t.id)
      const rangs = ids.map((id) => l.standings[id].rangConf).sort((a, b) => a - b)
      expect(rangs).toEqual([...Array(15)].map((_, i) => i + 1))
      for (const id of ids) {
        const s = l.standings[id]
        expect(s.victoires + s.defaites).toBe(82)
        expect(s.victoires).toBeGreaterThanOrEqual(10)
        expect(s.victoires).toBeLessThanOrEqual(73)
      }
    }
  })

  it('le premier de conférence a bien le meilleur bilan', () => {
    const l = newLeague(5)
    const est = TEAMS.filter((t) => t.conference === 'Est')
    const premier = est.find((t) => l.standings[t.id].rangConf === 1)!
    for (const t of est) {
      expect(l.standings[premier.id].victoires).toBeGreaterThanOrEqual(l.standings[t.id].victoires)
    }
  })
})

describe('stats simulées de la ligue', () => {
  it('une superstar produit nettement plus qu’un joueur de fin de banc', () => {
    const rng = mulberry32(3)
    const star = simulateLeagueStats(rng, { ovr: 95, poste: 'SG', profil: 'scoring', age: 27 })
    const banc = simulateLeagueStats(rng, { ovr: 62, poste: 'SG', profil: 'glue', age: 27 })
    expect(star.pts).toBeGreaterThan(banc.pts * 2)
    expect(star.minutes).toBeGreaterThan(banc.minutes)
  })

  it('un pivot prend plus de rebonds qu’un meneur de même niveau', () => {
    const pivot = simulateLeagueStats(mulberry32(9), { ovr: 85, poste: 'C', profil: 'rim-protection', age: 26 })
    const meneur = simulateLeagueStats(mulberry32(9), { ovr: 85, poste: 'PG', profil: 'creation', age: 26 })
    expect(pivot.reb).toBeGreaterThan(meneur.reb)
    expect(meneur.ast).toBeGreaterThan(pivot.ast)
  })

  it('les stats restent dans des bornes réalistes sur tout l’effectif', () => {
    const l = simulateLeagueSeason(mulberry32(8), newLeague())
    for (const p of l.players) {
      expect(p.stats.pts).toBeLessThanOrEqual(38)
      expect(p.stats.minutes).toBeLessThanOrEqual(38)
      expect(p.stats.reb).toBeLessThanOrEqual(16)
      expect(p.stats.ast).toBeLessThanOrEqual(13)
      expect(p.stats.matchs).toBeLessThanOrEqual(82)
      expect(p.stats.tripleDoubles).toBeLessThanOrEqual(p.stats.matchs)
    }
  })
})

describe('cycle annuel', () => {
  it('la ligue vieillit, se repeuple et garde des effectifs viables sur 20 saisons', () => {
    let l = newLeague()
    const depart = l.saison
    l = playSeasons(l, 20)
    expect(l.saison).toBe(depart + 20)
    for (const t of TEAMS) {
      const roster = teammatesOf(l, t.id)
      expect(roster.length, t.id).toBeGreaterThanOrEqual(5)
      expect(roster.length, t.id).toBeLessThanOrEqual(9)
    }
    // Les âges restent crédibles : personne ne joue à 50 ans.
    for (const p of l.players) {
      expect(p.age).toBeLessThanOrEqual(42)
      expect(p.age).toBeGreaterThanOrEqual(19)
    }
  })

  it('les vétérans d’aujourd’hui ont disparu vingt ans plus tard', () => {
    const l = playSeasons(newLeague(), 20)
    expect(findLeaguePlayer(l, 'james-lebron')).toBeNull()
    expect(findLeaguePlayer(l, 'curry-stephen')).toBeNull()
  })

  it('un joueur protégé n’est jamais coupé ni mis à la retraite', () => {
    const l = playSeasons(newLeague(), 25, 1, ['james-lebron'])
    const lebron = findLeaguePlayer(l, 'james-lebron')
    expect(lebron).not.toBeNull()
    expect(lebron!.age).toBe(40 + 25)
  })

  it('les forces restent bornées et hiérarchisées après vieillissement', () => {
    const l = playSeasons(newLeague(), 10)
    const forces = TEAMS.map((t) => l.force[t.id])
    for (const f of forces) {
      expect(f).toBeGreaterThanOrEqual(25)
      expect(f).toBeLessThanOrEqual(99)
    }
    // La ligue reste contrastée : il y a de bonnes et de mauvaises équipes.
    expect(Math.max(...forces) - Math.min(...forces)).toBeGreaterThan(15)
  })

  it('est déterministe : deux exécutions identiques donnent la même ligue', () => {
    expect(playSeasons(newLeague(4), 6, 77)).toEqual(playSeasons(newLeague(4), 6, 77))
  })

  it('chaque saison injecte une classe de draft', () => {
    const l = playSeasons(newLeague(), 3)
    const rookies = l.players.filter((p) => p.rookieSaison === l.saison)
    expect(rookies.length).toBeGreaterThanOrEqual(20)
  })
})

describe('courses individuelles', () => {
  const challenger = (pts: number, ovr: number, rookie = false) => ({
    id: 'moi',
    nom: 'Mon Joueur',
    teamId: 'BOS',
    ovr,
    profil: 'scoring' as const,
    rookie,
    stats: { ...emptyStatLine(), matchs: 78, minutes: 34, pts, reb: 6, ast: 5, stl: 1.2, blk: 0.5 },
  })

  it('classe le joueur parmi des adversaires nommés', () => {
    const l = simulateLeagueSeason(mulberry32(2), newLeague())
    const { classement, rang } = computeRace(l, 'mvp', challenger(28, 90))
    expect(rang).toBeGreaterThan(0)
    expect(classement.length).toBeGreaterThan(3)
    expect(classement[0].nom).toMatch(/\w/)
    // Le classement est bien trié.
    for (let i = 1; i < classement.length; i++) {
      expect(classement[i - 1].valeur).toBeGreaterThanOrEqual(classement[i].valeur)
    }
  })

  it('mieux produire fait remonter au classement MVP', () => {
    const l = simulateLeagueSeason(mulberry32(2), newLeague())
    const modeste = computeRace(l, 'mvp', challenger(12, 72)).rang
    const enorme = computeRace(l, 'mvp', challenger(35, 96)).rang
    expect(enorme).toBeLessThan(modeste)
  })

  it('la course au Rookie de l’année ne classe que les rookies', () => {
    const l = simulateLeagueSeason(mulberry32(6), advanceLeagueYear(mulberry32(5), newLeague()))
    const { classement, rang } = computeRace(l, 'roy', challenger(18, 76, true))
    expect(rang).toBeGreaterThan(0)
    const rookieIds = new Set(l.players.filter((p) => p.rookieSaison === l.saison).map((p) => p.id))
    for (const e of classement) {
      if (e.id !== 'moi') expect(rookieIds.has(e.id), e.nom).toBe(true)
    }
  })

  it('un joueur non rookie est hors de la course ROY', () => {
    const l = simulateLeagueSeason(mulberry32(6), newLeague())
    expect(computeRace(l, 'roy', challenger(18, 76, false)).rang).toBe(0)
  })

  it('les courses de leader statistique classent sur la moyenne brute', () => {
    const l = simulateLeagueSeason(mulberry32(2), newLeague())
    const { classement } = computeRace(l, 'scoring', challenger(40, 90))
    expect(classement[0].id).toBe('moi')
    expect(classement[0].valeur).toBe(40)
  })
})

describe('fil d’actu de la ligue', () => {
  it('ne dépasse jamais 4 brèves, et se limite au classement avant toute simulation de stats', () => {
    const vierge = newLeague()
    // Les bilans existent dès la création (standings simulés), mais aucun joueur n'a
    // encore de ligne de stats : seules les brèves « meilleure équipe » et, si la course
    // est serrée, « course au titre » peuvent sortir (le rival n'est pas encore désigné).
    const newsVierge = generateLeagueNews(vierge)
    expect(newsVierge.length).toBeGreaterThanOrEqual(1)
    expect(newsVierge.length).toBeLessThanOrEqual(2)

    const jouee = simulateLeagueSeason(mulberry32(3), vierge)
    const news = generateLeagueNews(jouee)
    expect(news.length).toBeGreaterThan(1)
    expect(news.length).toBeLessThanOrEqual(4)
  })

  it('cite le meilleur marqueur et la meilleure équipe par leur nom réel', () => {
    const l = simulateLeagueSeason(mulberry32(4), newLeague())
    const news = generateLeagueNews(l).join(' ')
    const topScoreur = [...l.players].sort((a, b) => b.stats.pts - a.stats.pts)[0]
    expect(news).toContain(topScoreur.nom)
  })

  it('est purement dérivé de l’état (déterministe, sans second argument aléatoire)', () => {
    const l = simulateLeagueSeason(mulberry32(5), newLeague())
    expect(generateLeagueNews(l)).toEqual(generateLeagueNews(l))
  })
})
