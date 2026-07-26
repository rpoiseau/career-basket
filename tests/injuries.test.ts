import { describe, expect, it } from 'vitest'
import { getInjury, injuryHealthPenalty, INJURIES, rollSeasonInjury } from '../src/game/injuries'
import { buildPlayer, randomCreation } from '../src/game/creation'
import { mulberry32, hashSeed } from '../src/game/rng'
import type { Player } from '../src/game/types'

function player(seed = 1, sante = 100, age = 26): Player {
  const p = buildPlayer(mulberry32(hashSeed(`${seed}:creation`)), randomCreation(mulberry32(seed)))
  p.sante = sante
  p.age = age
  return p
}

describe('catalogue de blessures', () => {
  it('chaque blessure a une plage de matchs cohérente', () => {
    for (const i of INJURIES) {
      expect(i.matchsMin).toBeGreaterThan(0)
      expect(i.matchsMax).toBeGreaterThanOrEqual(i.matchsMin)
      expect(i.matchsMax).toBeLessThanOrEqual(82)
    }
  })

  it('getInjury résout par id et rejette les ids inconnus', () => {
    for (const i of INJURIES) expect(getInjury(i.id)).toBe(i)
    expect(() => getInjury('inconnue')).toThrow()
  })

  it('les blessures sévères sont bien plus longues que les légères', () => {
    const legeres = INJURIES.filter((i) => i.gravite === 'legere')
    const severes = INJURIES.filter((i) => i.gravite === 'severe')
    const maxLegere = Math.max(...legeres.map((i) => i.matchsMax))
    const minSevere = Math.min(...severes.map((i) => i.matchsMin))
    expect(minSevere).toBeGreaterThan(maxLegere)
  })

  it('seules les blessures sévères laissent une séquelle et amputent la saison suivante', () => {
    for (const i of INJURIES) {
      if (i.gravite === 'severe') {
        expect(i.sequelle).toBeDefined()
        expect(i.saisonSuivanteAmputee).toBeGreaterThan(0)
      } else {
        expect(i.saisonSuivanteAmputee).toBeUndefined()
      }
    }
  })
})

describe('tirage de blessure saisonnier', () => {
  it('un joueur en pleine forme et jeune reste rarement blessé', () => {
    const p = player(1, 100, 24)
    let blessures = 0
    const n = 300
    for (let seed = 0; seed < n; seed++) {
      if (rollSeasonInjury(mulberry32(seed), p, []).injury) blessures++
    }
    expect(blessures / n).toBeLessThan(0.25)
  })

  it('un joueur fatigué et âgé se blesse nettement plus souvent', () => {
    const jeune = player(2, 100, 24)
    const fatigueAge = player(3, 55, 35)
    let bJeune = 0
    let bAge = 0
    const n = 300
    for (let seed = 0; seed < n; seed++) {
      if (rollSeasonInjury(mulberry32(seed), jeune, []).injury) bJeune++
      if (rollSeasonInjury(mulberry32(seed), fatigueAge, []).injury) bAge++
    }
    expect(bAge).toBeGreaterThan(bJeune)
  })

  it('le trait Ironman réduit le risque, Verre en cristal l’augmente', () => {
    const p = player(4, 70, 32)
    let base = 0
    let ironman = 0
    let cristal = 0
    const n = 400
    for (let seed = 0; seed < n; seed++) {
      if (rollSeasonInjury(mulberry32(seed), p, []).injury) base++
      if (rollSeasonInjury(mulberry32(seed), p, ['ironman']).injury) ironman++
      if (rollSeasonInjury(mulberry32(seed), p, ['verre-cristal']).injury) cristal++
    }
    expect(ironman).toBeLessThan(base)
    expect(cristal).toBeGreaterThan(base)
  })

  it('sans blessure, matchsManques est nul et le récit absent', () => {
    const p = player(5, 100, 22)
    // Seed choisi pour ne pas déclencher de blessure (risque faible à cet âge/forme).
    for (let seed = 0; seed < 50; seed++) {
      const r = rollSeasonInjury(mulberry32(seed), p, [])
      if (!r.injury) {
        expect(r.matchsManques).toBe(0)
        expect(r.recit).toBeNull()
        return
      }
    }
    throw new Error('aucun tirage sans blessure sur 50 essais : risque de base trop élevé')
  })

  it('injuryHealthPenalty croît avec la durée d’indisponibilité', () => {
    const legere = getInjury('cheville')
    expect(injuryHealthPenalty(legere, 20)).toBeGreaterThan(injuryHealthPenalty(legere, 3))
  })

  it('reste déterministe pour un même seed', () => {
    const p = player(6, 60, 33)
    const a = rollSeasonInjury(mulberry32(42), p, [])
    const b = rollSeasonInjury(mulberry32(42), p, [])
    expect(a).toEqual(b)
  })
})
