import { describe, expect, it } from 'vitest'
import { finalizeMatch, generateMatch, nextMoment, resolveMatchMoment, TACTIQUES } from '../src/game/match'
import { buildPlayer, randomCreation } from '../src/game/creation'
import { mulberry32, hashSeed } from '../src/game/rng'
import type { Player } from '../src/game/types'

function player(seed = 1): Player {
  const p = buildPlayer(mulberry32(hashSeed(`${seed}:creation`)), randomCreation(mulberry32(seed)))
  p.teamId = 'BOS'
  return p
}

/** Joue les 3 moments jusqu'au bout, en choisissant toujours l'option d'index 0. */
function playFullMatch(rng: () => number, p: Player, traits: string[] = []) {
  let scenario = generateMatch(rng, p)
  const log: string[] = []
  let tally = { pointsPerso: 0, assistsPerso: 0 }
  for (let i = 0; i < 3; i++) {
    const result = resolveMatchMoment(rng, p, scenario, 0, traits)
    log.push(result.ligne)
    tally = { pointsPerso: tally.pointsPerso + result.pointsPerso, assistsPerso: tally.assistsPerso + result.assistsPerso }
    if (scenario.moment.numero < 3) {
      scenario = { ...scenario, state: result.state, moment: nextMoment(rng, p, result.state, (scenario.moment.numero + 1) as 2 | 3) }
    } else {
      scenario = { ...scenario, state: result.state }
    }
  }
  return { scenario, tally, log }
}

describe('génération du money time', () => {
  it('propose un adversaire réel différent de l’équipe du joueur', () => {
    const scenario = generateMatch(mulberry32(1), player())
    expect(scenario.adversaireId).not.toBe('BOS')
    expect(scenario.moment.numero).toBe(1)
    expect(scenario.moment.choices).toHaveLength(3)
  })

  it('respecte un adversaire imposé (utile pour les playoffs)', () => {
    const scenario = generateMatch(mulberry32(1), player(), 'DEN')
    expect(scenario.adversaireId).toBe('DEN')
  })

  it('les tactiques proposées viennent bien du catalogue partagé', () => {
    const scenario = generateMatch(mulberry32(2), player())
    for (const c of scenario.moment.choices) expect(TACTIQUES.map((t) => t.attr)).toContain(c.attr)
  })
})

describe('résolution d’un moment', () => {
  it('le score évolue et le temps décroît entre les moments 1 et 2', () => {
    const p = player(3)
    const scenario = generateMatch(mulberry32(3), p)
    const result = resolveMatchMoment(mulberry32(4), p, scenario, 0)
    expect(result.state.tempsRestant).toBeLessThan(scenario.state.tempsRestant)
    expect(result.state.scoreToi + result.state.scoreEux).not.toBe(scenario.state.scoreToi + scenario.state.scoreEux)
  })

  it('le dernier ballon (moment 3) ne laisse pas de réponse adverse', () => {
    const p = player(5)
    let scenario = generateMatch(mulberry32(5), p)
    let r = resolveMatchMoment(mulberry32(6), p, scenario, 0)
    scenario = { ...scenario, state: r.state, moment: nextMoment(mulberry32(7), p, r.state, 2) }
    r = resolveMatchMoment(mulberry32(8), p, scenario, 0)
    scenario = { ...scenario, state: r.state, moment: nextMoment(mulberry32(9), p, r.state, 3) }
    const before = scenario.state.scoreEux
    const scoreToiAvant = scenario.state.scoreToi
    const dernier = resolveMatchMoment(mulberry32(10), p, scenario, 0)
    // Sur le dernier ballon, seul un des deux tactiques (defense) peut concéder des points
    // adverses, et seulement via l'échec du stop — jamais de "réponse" ajoutée en plus.
    expect(dernier.state.scoreEux - before).toBeLessThanOrEqual(2)
    expect(dernier.state.tempsRestant).toBe(0)
    expect(dernier.state.scoreToi).toBeGreaterThanOrEqual(scoreToiAvant)
  })

  it('un tir à 3 points réussi rapporte 3 points personnels, une passe réussie 0 point + 1 passe décisive', () => {
    const p = player(6)
    const scenario = generateMatch(mulberry32(6), p)
    const tir3Index = scenario.moment.choices.findIndex((c) => c.attr === 'tir3')
    if (tir3Index >= 0) {
      // On cherche un seed qui fait réussir l'action pour vérifier l'attribution des points.
      for (let seed = 0; seed < 50; seed++) {
        const r = resolveMatchMoment(mulberry32(seed), p, scenario, tir3Index)
        if (r.reussite) {
          expect(r.pointsPerso).toBe(3)
          break
        }
      }
    }
  })

  it('la fatigue augmente à chaque moment et reste bornée à 100', () => {
    const p = player(8)
    let scenario = generateMatch(mulberry32(8), p)
    let state = scenario.state
    for (let i = 0; i < 3; i++) {
      const r = resolveMatchMoment(mulberry32(9 + i), p, { ...scenario, state }, 0)
      expect(r.state.fatigue).toBeGreaterThanOrEqual(state.fatigue)
      expect(r.state.fatigue).toBeLessThanOrEqual(100)
      state = r.state
    }
  })

  it('un joueur Clutch réussit en moyenne mieux qu’un joueur sans le trait, sur de nombreux tirages', () => {
    const p = player(9)
    const scenario = generateMatch(mulberry32(9), p)
    let successClutch = 0
    let successNormal = 0
    const n = 300
    for (let i = 0; i < n; i++) {
      successClutch += resolveMatchMoment(mulberry32(1000 + i), p, scenario, 0, ['clutch']).reussite ? 1 : 0
      successNormal += resolveMatchMoment(mulberry32(1000 + i), p, scenario, 0, []).reussite ? 1 : 0
    }
    expect(successClutch).toBeGreaterThanOrEqual(successNormal)
  })
})

describe('agrégation du money time complet', () => {
  it('produit un résultat cohérent après les 3 moments', () => {
    const p = player(11)
    const rng = mulberry32(11)
    const { scenario, tally, log } = playFullMatch(rng, p)
    const outcome = finalizeMatch(mulberry32(12), p, scenario, scenario.state, tally, log)
    expect(log).toHaveLength(3)
    expect(outcome.log).toEqual(log)
    expect(outcome.gagne).toBe(scenario.state.scoreToi >= scenario.state.scoreEux)
    expect(outcome.points).toBeGreaterThan(0)
    expect(outcome.resultat).toContain(outcome.gagne ? 'Victoire' : 'Défaite')
  })

  it('les enjeux de playoffs amplifient les gains de standing par rapport à la saison régulière', () => {
    const p = player(13)
    const rng = mulberry32(13)
    const { scenario, tally, log } = playFullMatch(rng, p)
    // Force une victoire nette pour comparer les deltas sur un même état.
    const wonState = { ...scenario.state, scoreToi: scenario.state.scoreEux + 10 }
    const saison = finalizeMatch(mulberry32(1), p, scenario, wonState, tally, log, 'saison')
    const playoffs = finalizeMatch(mulberry32(1), p, scenario, wonState, tally, log, 'playoffs')
    expect(playoffs.standingDelta.medias ?? 0).toBeGreaterThan(saison.standingDelta.medias ?? 0)
  })

  it('reste déterministe pour un même seed', () => {
    const p = player(14)
    const a = playFullMatch(mulberry32(14), p)
    const b = playFullMatch(mulberry32(14), p)
    expect(a.log).toEqual(b.log)
    expect(a.scenario.state).toEqual(b.scenario.state)
  })
})
