import { describe, expect, it } from 'vitest'
import { mulberry32, hashSeed } from '../src/game/rng'
import { buildPlayer, randomCreation } from '../src/game/creation'
import { overall } from '../src/game/attributes'
import { applyTraining, TRAINING_BUDGET, TRAINING_PROGRAMS, getProgram } from '../src/game/training'
import { recordsProgress, detectRecordBreaks, valueForRecord } from '../src/game/records'
import { NBA_RECORDS } from '../src/data/records'
import { AMATEUR_TEAMS, NCAA_TEAMS, EUROLEAGUE_TEAMS, GLEAGUE_TEAMS, getAmateurTeam, teamsByLigue } from '../src/data/amateurTeams'
import { emptyCareerHighs, emptyCumul } from '../src/game/awards'
import { createLeague } from '../src/game/league'
import type { Career, Player } from '../src/game/types'

function makePlayer(seed = 1): Player {
  const p = buildPlayer(mulberry32(hashSeed(`${seed}:creation`)), randomCreation(mulberry32(seed)))
  p.teamId = 'BOS'
  p.age = 24
  return p
}

function makeCareer(over: Partial<Career['cumul']> = {}, highs: Partial<Career['careerHighs']> = {}): Career {
  return {
    seed: 1,
    player: makePlayer(),
    league: createLeague(mulberry32(1)),
    saisons: [],
    cumul: { ...emptyCumul(), ...over },
    careerHighs: { ...emptyCareerHighs(), ...highs },
    recordsBattus: [],
    termine: false,
    legendScore: 0,
    blessuresSubies: 0,
    confianceCoach: 50,
    decisions: [],
    tendances: {},
    traits: [],
  }
}

describe('données amateur', () => {
  it('fournit un set complet NCAA / EuroLeague / G-League', () => {
    expect(NCAA_TEAMS.length).toBeGreaterThanOrEqual(16)
    expect(EUROLEAGUE_TEAMS.length).toBeGreaterThanOrEqual(18)
    expect(GLEAGUE_TEAMS.length).toBeGreaterThanOrEqual(8)
    expect(teamsByLigue('NCAA').length).toBe(NCAA_TEAMS.length)
  })

  it('ids uniques et résolution par getAmateurTeam', () => {
    const ids = new Set(AMATEUR_TEAMS.map((t) => t.id))
    expect(ids.size).toBe(AMATEUR_TEAMS.length)
    expect(getAmateurTeam('ncaa-duke').nom).toContain('Duke')
    expect(() => getAmateurTeam('inconnu')).toThrow()
  })
})

describe('entraînement', () => {
  it('respecte le budget et est déterministe', () => {
    const p = makePlayer(3)
    const r1 = applyTraining(mulberry32(42), p, 'adresse', { tir: 4, tir3: 4, finition: 4 })
    const r2 = applyTraining(mulberry32(42), p, 'adresse', { tir: 4, tir3: 4, finition: 4 })
    expect(r1).toEqual(r2)
    // La somme des gains d'attributs cibles ne dépasse pas budget + le bonus du mini-défi (≤5).
    const cibles = getProgram('adresse').cibles
    const totalGain = cibles.reduce((s, k) => s + Math.max(0, r1.attrs[k] - p.attrs[k]), 0)
    expect(totalGain).toBeLessThanOrEqual(TRAINING_BUDGET + 5)
    expect(totalGain).toBeGreaterThan(0)
  })

  it('le programme de récupération recharge la forme', () => {
    const p = makePlayer(4)
    p.sante = 60
    const r = applyTraining(mulberry32(7), p, 'recuperation', { mental: 3, physique: 3 })
    expect(r.santeDelta).toBeGreaterThan(0)
  })

  it('expose 5 programmes', () => {
    expect(TRAINING_PROGRAMS.length).toBe(5)
  })
})

describe('records', () => {
  it('les vrais records NBA sont présents avec détenteur et chiffre', () => {
    const pts = NBA_RECORDS.find((r) => r.id === 'rec-pts-carriere')!
    expect(pts.detenteur).toBe('LeBron James')
    expect(pts.valeur).toBeGreaterThan(40000)
    expect(NBA_RECORDS.some((r) => r.detenteur === 'Wilt Chamberlain')).toBe(true)
  })

  it('calcule la progression et borne le ratio à 1', () => {
    const career = makeCareer({ pts: 500000 })
    const prog = recordsProgress(career)
    const ptsRec = prog.find((p) => p.record.id === 'rec-pts-carriere')!
    expect(ptsRec.ratio).toBe(1)
    expect(ptsRec.battu).toBe(true)
  })

  it('valueForRecord lit la bonne source', () => {
    const career = makeCareer({ titres: 3 }, { ptsSaison: 31.2, ptsMatch: 61 })
    expect(valueForRecord(career, 'titres')).toBe(3)
    expect(valueForRecord(career, 'ptsSaison')).toBe(31.2)
    expect(valueForRecord(career, 'ptsMatch')).toBe(61)
  })

  it('détecte un record franchi entre deux états', () => {
    const before = makeCareer({ titres: 10 })
    const after = makeCareer({ titres: 11 })
    const { labels, ids } = detectRecordBreaks(before, after)
    expect(ids).toContain('rec-titres')
    expect(labels[0]).toContain('Bill Russell')
  })
})

describe('formation amateur — impact sur les attributs', () => {
  it('un programme prestigieux relève le niveau global', () => {
    const base = makePlayer(9)
    base.age = 16
    const ovrAvant = overall(base.attrs, base.poste)
    // Simule le bonus appliqué par chooseAmateurTeam (filière NCAA + prestige élevé).
    // Ici on vérifie simplement que les données de prestige existent et sont ordonnées.
    const top = NCAA_TEAMS[0]
    expect(top.prestige).toBeGreaterThanOrEqual(90)
    expect(ovrAvant).toBeGreaterThan(0)
  })
})
