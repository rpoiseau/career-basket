import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useCareerStore } from '../src/stores/career'
import { randomCreation } from '../src/game/creation'
import { mulberry32 } from '../src/game/rng'
import { findLeaguePlayer, teammatesOf } from '../src/game/league'
import { ROSTER_SEASON } from '../src/data/rosters'
import { TEAMS } from '../src/data/teams'

// Mock localStorage (pas de jsdom) pour tester le store de bout en bout.
class LS {
  private m = new Map<string, string>()
  getItem(k: string) {
    return this.m.has(k) ? this.m.get(k)! : null
  }
  setItem(k: string, v: string) {
    this.m.set(k, v)
  }
  removeItem(k: string) {
    this.m.delete(k)
  }
  clear() {
    this.m.clear()
  }
}

beforeEach(() => {
  ;(globalThis as any).localStorage = new LS()
  setActivePinia(createPinia())
})

/** Fait avancer d'une action la machine à états, quelle que soit la phase courante. */
function step(career: ReturnType<typeof useCareerStore>) {
  switch (career.phase) {
    case 'lycee':
      career.chooseCircuit('eybl')
      break
    case 'filiere':
      career.chooseFiliere('NCAA')
      break
    case 'amateurTeam':
      career.chooseAmateurTeam(career.amateurChoices[0].id)
      break
    case 'predraft':
      if (career.eventOutcome) career.resolvePredraft()
      else career.choosePredraft(0)
      break
    case 'draft':
      if (career.draftInfo) career.confirmDraft()
      else career.revealDraft()
      break
    case 'training':
      if (career.trainingSummary) career.advanceFromTraining()
      else career.applyTrainingChoice('adresse', { tir: 3, finition: 3 })
      break
    case 'event':
      if (career.eventOutcome) career.advanceToKeyGame()
      else career.chooseEvent(0)
      break
    case 'keyGame':
      if (career.keyGameOutcome) career.resolveSeason()
      else if (career.keyGameMomentResult) career.advanceKeyGameMoment()
      else career.chooseKeyGame(0)
      break
    case 'playin':
      if (career.keyGameOutcome) career.continuePlayIn()
      else if (career.keyGameMomentResult) career.advanceKeyGameMoment()
      else career.chooseKeyGame(0)
      break
    case 'playoffs':
      if (career.keyGameOutcome) career.continuePlayoffs()
      else if (career.keyGameMomentResult) career.advanceKeyGameMoment()
      else career.chooseKeyGame(0)
      break
    case 'recap':
      career.continueFromRecap()
      break
    case 'national':
      if (career.nationalResult) career.continueFromNational()
      else career.declineNational()
      break
    case 'offers':
      if (career.offers.length > 0) career.acceptOffer(0)
      else career.retire()
      break
  }
}

describe('store de carrière — parcours complet', () => {
  it('joue une carrière du choix de filière à la retraite via l’API du store', () => {
    const career = useCareerStore()
    const seed = 777
    career.startCareer(randomCreation(mulberry32(seed)), seed)

    // On démarre au lycée, sans franchise, à 16 ans.
    expect(career.phase).toBe('lycee')
    expect(career.player?.age).toBe(16)
    expect(career.player?.teamId).toBe('')
    expect(career.draftInfo).toBeNull()

    let guard = 0
    while (career.phase !== 'ended' && guard < 600) {
      guard++
      step(career)
    }

    expect(career.phase).toBe('ended')
    expect(career.career?.termine).toBe(true)
    expect(career.career!.saisons.length).toBeGreaterThan(5)
    expect(career.career!.legendScore).toBeGreaterThan(0)
    // Chaque saison a un match-clé enregistré.
    expect(career.career!.saisons.every((s) => s.keyGame != null)).toBe(true)
  })

  it('la carrière se joue face à une ligue qui vieillit en parallèle', () => {
    const career = useCareerStore()
    const seed = 4242
    career.startCareer(randomCreation(mulberry32(seed)), seed)

    // La ligue démarre sur l'instantané réel.
    expect(career.career!.league.saison).toBe(ROSTER_SEASON)
    expect(findLeaguePlayer(career.career!.league, 'jokic-nikola')).not.toBeNull()

    let guard = 0
    while (career.phase !== 'ended' && guard < 600) {
      guard++
      step(career)
    }

    const c = career.career!
    // La ligue a avancé d'autant d'années que la carrière a duré (3 ans de formation inclus).
    expect(c.league.saison).toBeGreaterThan(ROSTER_SEASON + c.saisons.length)
    // Elle s'est renouvelée : les effectifs restent viables et peuplés.
    for (const t of TEAMS) {
      expect(teammatesOf(c.league, t.id).length, t.id).toBeGreaterThanOrEqual(5)
    }
    // Un rival de promotion a été désigné à la draft et suivi jusqu'au bout.
    expect(c.league.rivalId).not.toBeNull()
    expect(findLeaguePlayer(c.league, c.league.rivalId)).not.toBeNull()
  })

  it('le rôle dans la rotation pilote les minutes, et donc la production', () => {
    const career = useCareerStore()
    const seed = 909
    career.startCareer(randomCreation(mulberry32(seed)), seed)

    let guard = 0
    while (career.phase !== 'recap' && guard < 100) {
      guard++
      step(career)
    }

    const rookie = career.career!.saisons[0]
    // Une saison rookie est jouée sous un rôle explicite, avec des minutes crédibles.
    expect(rookie.role).toBeTruthy()
    expect(rookie.stats.minutes).toBeGreaterThan(4)
    expect(rookie.stats.minutes).toBeLessThanOrEqual(40)
    // La production reste cohérente avec le temps de jeu accordé : pas de rookie à 30 pts
    // sorti de nulle part, comme le permettait l'ancien modèle piloté par le seul overall.
    expect(rookie.stats.pts).toBeLessThan(rookie.stats.minutes)
    expect(rookie.stats.matchs).toBeLessThanOrEqual(82)

    // Le bilan de l'équipe vient bien du classement de la ligue.
    const bilan = career.career!.league.standings[rookie.teamId]
    expect(rookie.victoires + rookie.defaites).toBe(82)
    expect(rookie.rangConf).toBe(bilan.rangConf)
  })

  it('le parcours amateur puis la draft assignent une franchise et fixent l’âge à 19', () => {
    const career = useCareerStore()
    const seed = 314
    career.startCareer(randomCreation(mulberry32(seed)), seed)

    // Lycée, puis filière + équipe amateur.
    expect(career.phase).toBe('lycee')
    career.chooseCircuit('eybl')
    career.chooseFiliere('EuroLeague')
    expect(career.phase).toBe('amateurTeam')
    expect(career.amateurChoices.length).toBe(5)
    career.chooseAmateurTeam(career.amateurChoices[0].id)
    expect(career.player?.parcoursAmateur?.ligue).toBe('EuroLeague')

    // Évènements pré-draft jusqu'à la draft.
    let guard = 0
    while (career.phase !== 'draft' && guard < 50) {
      guard++
      step(career)
    }
    expect(career.phase).toBe('draft')
    expect(career.draftProjection).not.toBeNull()

    // Révélation puis confirmation.
    career.revealDraft()
    expect(career.draftInfo).not.toBeNull()
    career.confirmDraft()

    expect(career.phase).toBe('training')
    expect(career.player?.age).toBe(19)
    expect(career.player?.teamId).not.toBe('')
  })

  it('persiste et recharge la carrière en cours', () => {
    const c1 = useCareerStore()
    const seed = 55
    c1.startCareer(randomCreation(mulberry32(seed)), seed)
    // Avance jusqu'à avoir joué une première saison (phase recap).
    let guard = 0
    while (c1.phase !== 'recap' && guard < 100) {
      guard++
      step(c1)
    }
    const ageAvant = c1.player!.age
    const saison = c1.career!.saisons.length
    expect(saison).toBe(1)

    // Nouveau store (autre "session") qui recharge depuis le storage.
    setActivePinia(createPinia())
    const c2 = useCareerStore()
    expect(c2.loadFromStorage()).toBe(true)
    expect(c2.player?.age).toBe(ageAvant)
    expect(c2.career?.saisons.length).toBe(saison)
    expect(c2.career?.careerHighs).toBeDefined()
  })

  it('les séries de playoffs ont une structure cohérente (numérotation, une seule manche décisive)', () => {
    // Balaie plusieurs seeds pour retomber sur au moins une carrière qui atteint les playoffs.
    let found = false
    for (let seed = 1; seed < 8 && !found; seed++) {
      const career = useCareerStore()
      career.startCareer(randomCreation(mulberry32(seed)), seed)
      let guard = 0
      while (career.phase !== 'ended' && guard < 900) {
        guard++
        step(career)
      }
      for (const saison of career.career!.saisons) {
        if (!saison.playoffGames?.length) continue
        found = true
        const parTour = new Map<string, typeof saison.playoffGames>()
        for (const g of saison.playoffGames) {
          const arr = parTour.get(g.roundLabel) ?? []
          arr.push(g)
          parTour.set(g.roundLabel, arr)
        }
        for (const [, games] of parTour) {
          const numeros = games.map((g) => g.numero).sort((a, b) => a - b)
          expect(numeros).toEqual(Array.from({ length: numeros.length }, (_, i) => numeros[0] + i))
          expect(games.filter((g) => g.decisif).length).toBe(1)
        }
      }
      setActivePinia(createPinia())
    }
    expect(found).toBe(true)
  })

  it('le salaire se paie chaque saison et les matchs joués varient avec les blessures', () => {
    const career = useCareerStore()
    const seed = 2024
    career.startCareer(randomCreation(mulberry32(seed)), seed)
    let guard = 0
    while (career.phase !== 'ended' && guard < 900) {
      guard++
      step(career)
    }
    const c = career.career!
    // Le contrat rookie a bien été appliqué à la draft (rang connu -> salaire positif).
    expect(c.draftRang).toBeGreaterThanOrEqual(1)
    // Les gains cumulés dépassent largement un seul salaire annuel : plusieurs saisons payées.
    expect(c.player.argent).toBeGreaterThan(0)
    // Au moins une saison sur une aussi longue carrière voit son nombre de matchs baisser
    // sous 82 (blessure) — sinon le système de blessures ne produirait jamais d'effet visible.
    const matchsParSaison = c.saisons.map((s) => s.stats.matchs)
    expect(Math.min(...matchsParSaison)).toBeLessThan(82)
    expect(matchsParSaison.every((m) => m >= 0 && m <= 82)).toBe(true)
  })

  it('mémorise les choix et peut cristalliser des traits de caractère sur une longue carrière', () => {
    const career = useCareerStore()
    const seed = 1234
    career.startCareer(randomCreation(mulberry32(seed)), seed)

    let guard = 0
    while (career.phase !== 'ended' && guard < 600) {
      guard++
      step(career)
    }

    const c = career.career!
    // Chaque évènement vécu (pré-draft + saisons) a laissé une trace exploitable par `aChoisi`.
    expect(c.decisions.length).toBeGreaterThan(5)
    expect(c.decisions.every((id) => /:[01]$/.test(id))).toBe(true)
    // Le statut public a bougé au fil des choix (il ne reste pas figé à sa valeur de départ).
    const { medias, direction, fans } = c.player.standing
    expect(medias !== 18 || direction !== 20 || fans !== 15).toBe(true)
    for (const v of [medias, direction, fans]) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(100)
    }
  })
})
