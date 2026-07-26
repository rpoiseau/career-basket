import { describe, expect, it } from 'vitest'
import { adjustConfiance, computeRole, CONFIANCE_NEUTRE, roleRank, ROLE_ORDER } from '../src/game/role'
import { emptyStatLine, type LeaguePlayer } from '../src/game/league'
import { simulateStats } from '../src/game/season'
import { buildPlayer, randomCreation } from '../src/game/creation'
import { mulberry32, hashSeed } from '../src/game/rng'
import { overall } from '../src/game/attributes'
import { getCoach } from '../src/data/coaches'
import type { Player, Poste } from '../src/game/types'

function mate(ovr: number, poste: Poste = 'SF', age = 27, id = `m${ovr}${poste}${age}`): LeaguePlayer {
  return {
    id,
    prenom: 'Co',
    nom: `Équipier${ovr}`,
    poste,
    age,
    ovr,
    profil: 'two-way',
    teamId: 'BOS',
    contratAnnees: 2,
    stats: emptyStatLine(),
    accolades: { mvp: 0, dpoy: 0, allNBA: 0, allStar: 0, titres: 0 },
    rookieSaison: 2020,
  }
}

/** Joueur de test à un niveau visé, pour isoler l'effet du contexte. */
function playerAt(ovrCible: number, poste: Poste = 'SF', age = 22): Player {
  const p = buildPlayer(mulberry32(hashSeed('role:creation')), randomCreation(mulberry32(4)))
  p.poste = poste
  p.age = age
  p.teamId = 'BOS'
  // Cale tous les attributs sur la cible : l'overall vaut alors exactement `ovrCible`.
  for (const k of Object.keys(p.attrs) as (keyof typeof p.attrs)[]) p.attrs[k] = ovrCible
  return p
}

const COACH_NEUTRE = getCoach('mazzulla-joe')

describe('hiérarchie de l’effectif', () => {
  it('un rookie derrière une superstar est cantonné au banc', () => {
    const rookie = playerAt(66, 'SF', 19)
    const roster = [mate(95, 'SF'), mate(88, 'SG'), mate(84, 'C'), mate(80, 'PF'), mate(78, 'PG'), mate(74, 'SF'), mate(72, 'SG')]
    const r = computeRole(rookie, roster, COACH_NEUTRE, CONFIANCE_NEUTRE, 0)
    expect(['bout-de-banc', 'rotation']).toContain(r.role)
    expect(r.minutes).toBeLessThan(20)
    expect(r.rangEffectif).toBeGreaterThan(5)
  })

  it('le même rookie sur une équipe en reconstruction devient titulaire', () => {
    const rookie = playerAt(66, 'SF', 19)
    const faible = [mate(68, 'PG'), mate(66, 'C'), mate(64, 'SG'), mate(62, 'PF'), mate(60, 'SF')]
    const r = computeRole(rookie, faible, COACH_NEUTRE, CONFIANCE_NEUTRE, 0)
    expect(roleRank(r.role)).toBeGreaterThanOrEqual(roleRank('sixieme-homme'))
    expect(r.minutes).toBeGreaterThan(20)
  })

  it('une superstar est franchise player, quel que soit l’entourage', () => {
    const star = playerAt(90, 'SG', 27)
    const r = computeRole(star, [mate(84, 'SF'), mate(80, 'C'), mate(76, 'PG')], COACH_NEUTRE, CONFIANCE_NEUTRE, 7)
    expect(r.role).toBe('franchise')
    expect(r.minutes).toBeGreaterThan(33)
  })

  it('le concurrent direct nommé est bien celui du créneau', () => {
    const joueur = playerAt(75, 'C', 24)
    const r = computeRole(joueur, [mate(88, 'C', 28, 'pivot-star'), mate(84, 'PG')], COACH_NEUTRE, CONFIANCE_NEUTRE, 3)
    expect(r.concurrent).not.toBeNull()
    expect(r.concurrent!.ovr).toBe(88)
    expect(r.concurrent!.ecart).toBeGreaterThan(0)
    expect(r.explication).toContain(r.concurrent!.nom)
  })

  it('sans concurrence au poste, le joueur est l’homme du poste', () => {
    const joueur = playerAt(78, 'C', 26)
    const r = computeRole(joueur, [mate(74, 'PG'), mate(72, 'SG')], COACH_NEUTRE, CONFIANCE_NEUTRE, 4)
    expect(r.rangPoste).toBe(1)
    expect(r.concurrent).toBeNull()
  })
})

describe('influence du coach', () => {
  it('un coach patient donne plus de place à un jeune qu’un coach exigeant', () => {
    const jeune = playerAt(72, 'SG', 21)
    const roster = [mate(80, 'SF'), mate(78, 'C'), mate(76, 'PG'), mate(74, 'SG'), mate(70, 'PF')]
    const patient = computeRole(jeune, roster, getCoach('keefe-brian'), CONFIANCE_NEUTRE, 1)
    const exigeant = computeRole(jeune, roster, getCoach('nurse-nick'), CONFIANCE_NEUTRE, 1)
    expect(patient.minutes).toBeGreaterThanOrEqual(exigeant.minutes)
    expect(roleRank(patient.role)).toBeGreaterThanOrEqual(roleRank(exigeant.role))
  })

  it('un coach offensif libère plus le ballon qu’un coach défensif', () => {
    const joueur = playerAt(80, 'SG', 26)
    const roster = [mate(78, 'SF'), mate(74, 'C')]
    const off = computeRole(joueur, roster, getCoach('kerr-steve'), CONFIANCE_NEUTRE, 5)
    const def = computeRole(joueur, roster, getCoach('udoka-ime'), CONFIANCE_NEUTRE, 5)
    expect(off.usage).toBeGreaterThan(def.usage)
  })

  it('la confiance gagnée fait monter les minutes', () => {
    const joueur = playerAt(74, 'SF', 24)
    const roster = [mate(82, 'PG'), mate(78, 'C'), mate(76, 'SF'), mate(72, 'SG')]
    const froid = computeRole(joueur, roster, COACH_NEUTRE, 20, 3)
    const chaud = computeRole(joueur, roster, COACH_NEUTRE, 90, 3)
    expect(chaud.minutes).toBeGreaterThan(froid.minutes)
    expect(roleRank(chaud.role)).toBeGreaterThanOrEqual(roleRank(froid.role))
  })

  it('la confiance reste bornée entre 0 et 100', () => {
    expect(adjustConfiance(98, 20)).toBe(100)
    expect(adjustConfiance(4, -40)).toBe(0)
    expect(adjustConfiance(50, 6)).toBe(56)
  })
})

describe('des minutes aux statistiques', () => {
  it('le même joueur produit bien plus en titulaire qu’en bout de banc', () => {
    const p = playerAt(78, 'SG', 25)
    const banc = simulateStats(mulberry32(5), p, { minutes: 9, usage: 0.11 })
    const titulaire = simulateStats(mulberry32(5), p, { minutes: 34, usage: 0.26 })
    expect(titulaire.pts).toBeGreaterThan(banc.pts * 3)
    expect(titulaire.reb).toBeGreaterThan(banc.reb)
    expect(titulaire.minutes).toBeGreaterThan(banc.minutes)
  })

  it('un rôle de franchise player produit une ligne de star crédible', () => {
    const p = playerAt(88, 'SG', 27)
    const s = simulateStats(mulberry32(7), p, { minutes: 36, usage: 0.31 })
    expect(s.pts).toBeGreaterThan(20)
    expect(s.pts).toBeLessThan(38)
  })

  it('un bout de banc reste sous les 8 points', () => {
    const p = playerAt(62, 'PF', 21)
    const s = simulateStats(mulberry32(11), p, { minutes: 9, usage: 0.11 })
    expect(s.pts).toBeLessThan(8)
  })

  it('les matchs manqués sur blessure sortent bien du total', () => {
    const p = playerAt(80, 'SF', 27)
    const s = simulateStats(mulberry32(13), p, { minutes: 32, usage: 0.24, matchsManques: 30 })
    expect(s.matchs).toBe(52)
  })

  it('reste déterministe pour un même seed', () => {
    const p = playerAt(76, 'PG', 24)
    const a = simulateStats(mulberry32(21), p, { minutes: 28, usage: 0.2 })
    const b = simulateStats(mulberry32(21), p, { minutes: 28, usage: 0.2 })
    expect(a).toEqual(b)
  })
})

describe('échelle des rôles', () => {
  it('est ordonnée du banc au statut de franchise', () => {
    expect(ROLE_ORDER[0]).toBe('bout-de-banc')
    expect(ROLE_ORDER[ROLE_ORDER.length - 1]).toBe('franchise')
    for (let i = 1; i < ROLE_ORDER.length; i++) {
      expect(roleRank(ROLE_ORDER[i])).toBeGreaterThan(roleRank(ROLE_ORDER[i - 1]))
    }
  })

  it('un meilleur overall ne fait jamais reculer le rôle à contexte égal', () => {
    const roster = [mate(80, 'PG'), mate(78, 'C'), mate(75, 'SF'), mate(72, 'SG'), mate(70, 'PF')]
    let precedent = -1
    for (const ovr of [62, 68, 74, 80, 86, 92]) {
      const r = computeRole(playerAt(ovr, 'SF', 26), roster, COACH_NEUTRE, CONFIANCE_NEUTRE, 4)
      expect(overall(playerAt(ovr, 'SF', 26).attrs, 'SF')).toBe(ovr)
      expect(roleRank(r.role)).toBeGreaterThanOrEqual(precedent)
      precedent = roleRank(r.role)
    }
  })
})
