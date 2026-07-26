import { describe, expect, it } from 'vitest'
import { TEAMS, SALARY_CAP, LUXURY_TAX, SECOND_APRON, getTeam } from '../src/data/teams'
import { COACHES, coachOfTeam, getCoach } from '../src/data/coaches'
import { REAL_ROSTERS, ROSTER_SEASON, rosterOf, POSTES_VOISINS } from '../src/data/rosters'
import { NATIONAL_TEAMS, competitionFor, nationalTeamOf } from '../src/data/nationalTeams'
import { AWARDS, awardByLabel, awardLabel, isAllNBA } from '../src/data/awards'
import { NBA_RECORDS } from '../src/data/records'
import { RANK_TIERS, tierForRank, CIRCUITS_AAU, SHOWCASES } from '../src/data/highschool'
import { randomPays } from '../src/data/names'
import { mulberry32 } from '../src/game/rng'
import type { Poste } from '../src/game/types'

describe('franchises', () => {
  it('compte 30 équipes réparties 15/15 entre les conférences', () => {
    expect(TEAMS).toHaveLength(30)
    expect(TEAMS.filter((t) => t.conference === 'Est')).toHaveLength(15)
    expect(TEAMS.filter((t) => t.conference === 'Ouest')).toHaveLength(15)
  })

  it('chaque franchise référence un coach existant, et un seul', () => {
    for (const t of TEAMS) {
      expect(() => getCoach(t.coachId)).not.toThrow()
      expect(getCoach(t.coachId).teamId).toBe(t.id)
    }
    expect(COACHES).toHaveLength(30)
    expect(new Set(COACHES.map((c) => c.teamId)).size).toBe(30)
    for (const t of TEAMS) expect(coachOfTeam(t.id)).toBeDefined()
  })

  it('les seuils salariaux sont ordonnés et les masses restent plausibles', () => {
    expect(SALARY_CAP).toBeLessThan(LUXURY_TAX)
    expect(LUXURY_TAX).toBeLessThan(SECOND_APRON)
    for (const t of TEAMS) {
      expect(t.masseSalariale).toBeGreaterThan(80)
      expect(t.masseSalariale).toBeLessThan(SECOND_APRON + 20)
    }
  })
})

describe('effectifs NBA réels', () => {
  it('couvre les 30 franchises avec un noyau de 5 joueurs minimum', () => {
    expect(ROSTER_SEASON).toBeGreaterThanOrEqual(2026)
    for (const t of TEAMS) {
      const roster = rosterOf(t.id)
      expect(roster.length, `effectif de ${t.id}`).toBeGreaterThanOrEqual(5)
    }
  })

  it('ids uniques, équipes valides et valeurs dans les bornes', () => {
    expect(new Set(REAL_ROSTERS.map((p) => p.id)).size).toBe(REAL_ROSTERS.length)
    for (const p of REAL_ROSTERS) {
      expect(() => getTeam(p.teamId)).not.toThrow()
      expect(p.ovr).toBeGreaterThanOrEqual(60)
      expect(p.ovr).toBeLessThanOrEqual(99)
      expect(p.age).toBeGreaterThanOrEqual(18)
      expect(p.age).toBeLessThanOrEqual(43)
      expect(p.contratAnnees).toBeGreaterThanOrEqual(1)
    }
  })

  it('chaque poste est représenté dans la ligue', () => {
    const postes: Poste[] = ['PG', 'SG', 'SF', 'PF', 'C']
    for (const poste of postes) {
      expect(REAL_ROSTERS.some((p) => p.poste === poste), poste).toBe(true)
    }
  })

  it('les postes voisins sont symétriques dans leur voisinage immédiat', () => {
    for (const [poste, voisins] of Object.entries(POSTES_VOISINS) as [Poste, Poste[]][]) {
      expect(voisins[0]).toBe(poste)
      for (const v of voisins) expect(POSTES_VOISINS[v]).toContain(poste)
    }
  })
})

describe('sélections nationales', () => {
  it('tout pays tirable à la création a une sélection', () => {
    const rng = mulberry32(7)
    for (let i = 0; i < 200; i++) {
      const pays = randomPays(rng)
      expect(nationalTeamOf(pays), pays).toBeDefined()
    }
  })

  it('les forces restent bornées et les États-Unis dominent', () => {
    for (const n of NATIONAL_TEAMS) {
      expect(n.force).toBeGreaterThan(0)
      expect(n.force).toBeLessThanOrEqual(100)
    }
    const max = Math.max(...NATIONAL_TEAMS.map((n) => n.force))
    expect(nationalTeamOf('États-Unis')!.force).toBe(max)
  })

  it('alterne Coupe du monde et Jeux Olympiques sans jamais les superposer', () => {
    expect(competitionFor(2027)?.type).toBe('Mondial')
    expect(competitionFor(2028)?.type).toBe('JO')
    expect(competitionFor(2029)).toBeNull()
    expect(competitionFor(2030)).toBeNull()
    expect(competitionFor(2031)?.type).toBe('Mondial')
    expect(competitionFor(2032)?.type).toBe('JO')
    // Les cycles se prolongent au-delà des éditions annoncées.
    expect(competitionFor(2036)?.type).toBe('JO')
    expect(competitionFor(2035)?.type).toBe('Mondial')
    expect(competitionFor(2028)?.lieu).toBe('Los Angeles')
  })
})

describe('distinctions et records', () => {
  it('ids et libellés de distinctions sont uniques', () => {
    expect(new Set(AWARDS.map((a) => a.id)).size).toBe(AWARDS.length)
    expect(new Set(AWARDS.map((a) => a.label)).size).toBe(AWARDS.length)
  })

  it('awardLabel et awardByLabel font l’aller-retour', () => {
    for (const a of AWARDS) expect(awardByLabel(awardLabel(a.id))).toEqual(a)
  })

  it('isAllNBA ne reconnaît que les trois équipes-types All-NBA', () => {
    expect(isAllNBA(awardLabel('all-nba-1'))).toBe(true)
    expect(isAllNBA(awardLabel('all-nba-3'))).toBe(true)
    expect(isAllNBA(awardLabel('all-defensive-1'))).toBe(false)
    expect(isAllNBA(awardLabel('mvp'))).toBe(false)
  })

  it('les records réels ont un détenteur, une valeur positive et une statKey unique', () => {
    expect(new Set(NBA_RECORDS.map((r) => r.id)).size).toBe(NBA_RECORDS.length)
    expect(new Set(NBA_RECORDS.map((r) => r.statKey)).size).toBe(NBA_RECORDS.length)
    for (const r of NBA_RECORDS) {
      expect(r.detenteur.length).toBeGreaterThan(2)
      expect(r.valeur).toBeGreaterThan(0)
    }
  })
})

describe('écosystème lycée', () => {
  it('les paliers de classement couvrent le rang sans trou ni chevauchement', () => {
    for (let i = 1; i < RANK_TIERS.length; i++) {
      expect(RANK_TIERS[i].min).toBe(RANK_TIERS[i - 1].max + 1)
    }
    expect(tierForRank(1).id).toBe('five-star-elite')
    expect(tierForRank(50).id).toBe('four-star')
    expect(tierForRank(9999).id).toBe('unranked')
  })

  it('un meilleur classement ouvre des programmes plus prestigieux', () => {
    expect(tierForRank(5).prestigeMax).toBeGreaterThan(tierForRank(500).prestigeMax)
  })

  it('circuits AAU et showcases sont distincts et hiérarchisés', () => {
    expect(new Set(CIRCUITS_AAU.map((c) => c.id)).size).toBe(CIRCUITS_AAU.length)
    const [premier] = [...SHOWCASES].sort((a, b) => b.exposition - a.exposition)
    expect(premier.id).toBe('mcdaam')
    // Le showcase le plus exposé est aussi le plus dur à atteindre.
    expect(premier.seuil).toBe(Math.max(...SHOWCASES.map((s) => s.seuil)))
  })
})
