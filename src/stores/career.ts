import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { AmateurTeam, Attributes, Career, Ligue, Player, SeasonRecord, Standing, StatLine, Team } from '../game/types'
import type { CreationChoice } from '../game/creation'
import { buildPlayer } from '../game/creation'
import { ATTR_KEYS, ATTR_LABELS, applyDeltas, overall, profilFromAttrs } from '../game/attributes'
import { gaussian, hashSeed, mulberry32, randInt, type Rng } from '../game/rng'
import { getTeam } from '../data/teams'
import { getAmateurTeam, teamsByLigue } from '../data/amateurTeams'
import {
  seasonBestAssists,
  seasonBestGame,
  seasonBestRebounds,
  simulateStats,
  type SeasonMods,
} from '../game/season'
import { applyTraining, getProgram } from '../game/training'
import {
  finalizeMatch,
  generateMatch,
  nextMoment,
  resolveMatchMoment,
  type MatchOutcome,
  type MatchScenario,
} from '../game/match'
import {
  beatsInPlayIn,
  decisiveGameFlavor,
  firstRoundOpponent,
  laterRoundOpponent,
  PLAYOFF_ROUND_LABELS,
  PLAYOFF_ROUNDS,
  playoffResultLabel,
  resolvePlayIn,
  seedsOneToEight,
  simulateSeriesBuildup,
  simulateSeriesRemainder,
  type SeriesGameLog,
} from '../game/series'
import {
  advanceLeagueYear,
  awardLeagueAccolades,
  computeRace,
  createLeague,
  designateCurrentRival,
  designateRival,
  findLeaguePlayer,
  generateLeagueNews,
  leaguePlayerName,
  leagueTeamName,
  pickChampion,
  simulateLeagueSeason,
  teamsByConfRank,
  teammatesOf,
  type RaceEntry,
} from '../game/league'
import { adjustConfiance, computeRole, CONFIANCE_NEUTRE, roleRank, ROLE_LABELS, type RoleContext } from '../game/role'
import { bumpTendances, checkNewTraits, getTrait } from '../game/traits'
import { coachOfTeam } from '../data/coaches'
import { awardLabel, isAllNBA } from '../data/awards'
import { detectRecordBreaks } from '../game/records'
import { ageOneYear } from '../game/aging'
import { injuryHealthPenalty, rollSeasonInjury } from '../game/injuries'
import { checkNationalInvite, resolveNationalCamp, type NationalCampResult, type NationalInvite } from '../game/national'
import { CIRCUITS_AAU, tierForRank } from '../data/highschool'
import {
  accumulate,
  computeLegendScore,
  computeTrophies,
  emptyCareerHighs,
  emptyCumul,
  isHallOfFame,
  legendTitle,
  type PlayoffPerf,
} from '../game/awards'
import {
  draftTeam,
  generateOffers,
  resolveRestrictedFreeAgency,
  rookieScaleSalary,
  ROOKIE_CONTRACT_YEARS,
  type ContractOffer,
} from '../game/contracts'
import { applyChoice, pickEvent, pickPredraftEvent, resolveResultText } from '../game/events/engine'
import type { EventContext, EventEffects, GameEvent } from '../game/events/types'
import { evaluateBadges, evaluateBadgeTiers } from '../game/badges'
import { useMetaStore } from './meta'

export type Phase =
  | 'idle'
  | 'lycee' // classement national au lycée + choix du circuit AAU
  | 'filiere' // choisir NCAA / EuroLeague / G-League
  | 'amateurTeam' // choisir l'équipe amateur réelle
  | 'predraft' // évènements de formation
  | 'draft' // révélation jouable de la draft
  | 'training' // entraînement d'intersaison
  | 'event' // évènement narratif de saison
  | 'keyGame' // match-clé jouable
  | 'playin' // manche(s) de play-in jouable(s) (si classé 7e à 10e de conférence)
  | 'playoffs' // manches de playoffs jouables (si qualifié)
  | 'recap' // bilan de saison
  | 'national' // été de sélection nationale, si invité (JO / Coupe du monde)
  | 'offers' // marché des transferts
  | 'ended'

/** Pastille d'effet lisible affichée dans l'écran de conséquence d'un choix. */
export interface EffectChip {
  label: string
  tone: 'up' | 'down'
  icon?: string
}

/**
 * Résultat d'un choix narratif, montré au joueur avant de poursuivre :
 * le texte de conséquence et le détail chiffré de ses effets.
 */
export interface EventOutcome {
  titre: string
  resultText: string
  effects: EffectChip[]
}

/** Identifiant du joueur du user dans les classements de la ligue. */
const PLAYER_RACE_ID = '__moi__'

/** Classements nommés des courses individuelles de la saison écoulée. */
export interface SeasonRaces {
  mvp: RaceEntry[]
  dpoy: RaceEntry[]
  roy: RaceEntry[] | null
}

/** Comparaison au rival de promotion, affichée au bilan de saison. */
export interface RivalSnapshot {
  nom: string
  teamId: string
  ovr: number
  ligne: string
  /** Écart de points par match (positif = le joueur devance son rival). */
  ecartPts: number
  accolades: { mvp: number; allNBA: number; allStar: number; titres: number }
}

/** Résumé de l'entraînement d'intersaison montré au joueur. */
export interface TrainingSummary {
  programNom: string
  icone: string
  defiTexte: string
  santeDelta: number
  deltas: Partial<Attributes>
}

/** Résultat transitoire d'un moment du money time, affiché avant de passer au suivant. */
export interface MomentOutcome {
  ligne: string
  reussite: boolean
  scoreText: string
  /** Dernier moment de la séquence : place au bilan complet plutôt qu'au moment suivant. */
  final: boolean
}

/**
 * État d'un play-in en cours pour l'équipe du joueur (classée 7e à 10e) : le vrai tableau à
 * 4 équipes, sauf que seules les manches qui la concernent sont jouées — le reste du tableau
 * est tranché en simulation automatique dès que son issue est nécessaire.
 */
interface PlayInProgress {
  seeds: { s7: Team; s8: Team; s9: Team; s10: Team }
  group: 'haut' | 'bas'
  /** Équipe affrontée à la manche en cours. */
  opponent: Team
  /** Adversaire de l'éventuelle manche d'élimination (le dernier ticket), déjà tranché en
   * simulation automatique : vainqueur du 9v10 (groupe haut) ou perdant du 7v8 (groupe bas). */
  eliminationOpponent: Team
  /** Seed 7 déjà connu quand il ne dépend pas du joueur (groupe bas : vainqueur du 7v8). */
  knownSeed7: Team | null
  stage: 'premier' | 'elimination'
}

/** Bilan d'une série de playoffs une fois la manche décisive résolue. */
export interface SeriesResult {
  roundLabel: string
  adversaire: string
  scoreToi: number
  scoreEux: number
  gagneSerie: boolean
  games: SeriesGameLog[]
}

/** Construction d'une série en attente de sa manche décisive (état interne, non affiché tel quel). */
interface SeriesBuildupState {
  games: SeriesGameLog[]
  scoreToi: number
  scoreEux: number
  prochaineManche: number
  roundLabel: string
}

/** Bilan de saison régulière en attente, le temps que les playoffs (si qualifié) se jouent. */
interface SeasonPending {
  stats: StatLine
  victoires: number
  defaites: number
  rangConf: number
  meilleurMatch: number
}

const KEY = 'parquet:career'
const RETIREMENT_HARD = 41
const PREDRAFT_STEPS = 2

/** Paliers de points cumulés qui déclenchent une célébration de jalon. */
const POINT_MILESTONES = [1000, 5000, 10000, 15000, 20000, 25000, 30000]

/** Bonus de formation par filière (en plus du prestige de l'équipe). */
const LIGUE_BONUS: Record<Ligue, Partial<Attributes>> = {
  NCAA: { qi: 3, defense: 2, tir3: 2 },
  EuroLeague: { finition: 3, physique: 2, mental: 2 },
  GLeague: { athletisme: 3, tir: 2, tir3: 2 },
}

/**
 * Version du modèle sauvegardé. À incrémenter dès qu'une sauvegarde existante ne peut
 * plus être relue telle quelle : `loadFromStorage` repart alors d'une page blanche.
 */
const SCHEMA_VERSION = 8

interface Persisted {
  schema: number
  career: Career | null
  phase: Phase
  currentEvent: GameEvent | null
  eventOutcome: EventOutcome | null
  pendingBeforeAttrs: Attributes | null
  offers: ContractOffer[]
  rfaNotice: string | null
  nationalInvite: NationalInvite | null
  nationalResult: NationalCampResult | null
  seenEventIds: string[]
  lastSeason: SeasonRecord | null
  resultText: string | null
  draftInfo: { rang: number; teamName: string } | null
  blessure: string | null
  predraftRemaining: number
  draftStock: number
  attrDeltas: Partial<Attributes>
  milestones: string[]
  // Nouveaux champs
  lyceeRank: number | null
  filiere: Ligue | null
  amateurChoices: AmateurTeam[]
  draftProjection: { min: number; max: number } | null
  trainingSummary: TrainingSummary | null
  secondEventDone: boolean
  keyGameContext: 'saison' | 'playoffs'
  keyGameScenario: MatchScenario | null
  keyGameLog: string[]
  keyGameTally: { pointsPerso: number; assistsPerso: number }
  keyGameMomentResult: MomentOutcome | null
  keyGameOutcome: MatchOutcome | null
  seasonMods: SeasonMods
  seasonNarratif: string | null
  seasonPending: SeasonPending | null
  playoffRound: number
  playoffAdversaire: { teamId: string; force: number } | null
  playInRecit: string[]
  playInProgress: PlayInProgress | null
  seriesBuildup: SeriesBuildupState | null
  seriesResult: SeriesResult | null
  playoffGames: NonNullable<SeasonRecord['playoffGames']>
  seasonRaces: SeasonRaces | null
  rivalSnapshot: RivalSnapshot | null
  seasonRole: RoleContext | null
  roleChange: { avant: string; apres: string; promotion: boolean } | null
}

export const useCareerStore = defineStore('career', () => {
  const career = ref<Career | null>(null)
  const phase = ref<Phase>('idle')
  const currentEvent = ref<GameEvent | null>(null)
  const eventOutcome = ref<EventOutcome | null>(null)
  const pendingBeforeAttrs = ref<Attributes | null>(null)
  const offers = ref<ContractOffer[]>([])
  /** Annonce d'agence libre restreinte : la franchise d'origine a égalé une offre extérieure. */
  const rfaNotice = ref<string | null>(null)
  const nationalInvite = ref<NationalInvite | null>(null)
  const nationalResult = ref<NationalCampResult | null>(null)
  const seenEventIds = ref<string[]>([])
  const lastSeason = ref<SeasonRecord | null>(null)
  const resultText = ref<string | null>(null)
  const draftInfo = ref<{ rang: number; teamName: string } | null>(null)
  const blessure = ref<string | null>(null)
  const predraftRemaining = ref(0)
  const draftStock = ref(0)
  const attrDeltas = ref<Partial<Attributes>>({})
  const milestones = ref<string[]>([])
  /** Badges nouvellement débloqués par la dernière carrière terminée (bannière de fin). */
  const newBadges = ref<string[]>([])
  // Nouveaux états
  /** Classement national au lycée (1 = meilleur prospect du pays), voir `highschool.ts`. */
  const lyceeRank = ref<number | null>(null)
  const filiere = ref<Ligue | null>(null)
  const amateurChoices = ref<AmateurTeam[]>([])
  const draftProjection = ref<{ min: number; max: number } | null>(null)
  const trainingSummary = ref<TrainingSummary | null>(null)
  /** Un second évènement narratif a-t-il déjà été tenté cette saison (voir `maybeSecondEvent`) ? */
  const secondEventDone = ref(false)
  /** Contexte du money time en cours : décide de ce qui se passe une fois le bilan affiché. */
  const keyGameContext = ref<'saison' | 'playoffs'>('saison')
  const keyGameScenario = ref<MatchScenario | null>(null)
  /** Play-by-play accumulé sur les 3 moments du money time en cours. */
  const keyGameLog = ref<string[]>([])
  const keyGameTally = ref<{ pointsPerso: number; assistsPerso: number }>({ pointsPerso: 0, assistsPerso: 0 })
  /** Résultat du dernier moment résolu, affiché avant de passer au suivant. */
  const keyGameMomentResult = ref<MomentOutcome | null>(null)
  const keyGameOutcome = ref<MatchOutcome | null>(null)
  const seasonMods = ref<SeasonMods>({})
  const seasonNarratif = ref<string | null>(null)
  const seasonPending = ref<SeasonPending | null>(null)
  const playoffRound = ref(0)
  const playoffAdversaire = ref<{ teamId: string; force: number } | null>(null)
  const playInRecit = ref<string[]>([])
  /** Play-in en cours, si l'équipe du joueur est classée 7e à 10e de conférence. */
  const playInProgress = ref<PlayInProgress | null>(null)
  /** Manches déjà simulées de la série en cours, en attendant la manche décisive. */
  const seriesBuildup = ref<SeriesBuildupState | null>(null)
  const seriesResult = ref<SeriesResult | null>(null)
  const playoffGames = ref<NonNullable<SeasonRecord['playoffGames']>>([])
  const seasonRaces = ref<SeasonRaces | null>(null)
  const rivalSnapshot = ref<RivalSnapshot | null>(null)
  /** Rôle sous lequel la saison écoulée a été jouée (figé au moment de la simulation). */
  const seasonRole = ref<RoleContext | null>(null)
  /** Traits cristallisés depuis le dernier récap, en attente d'affichage (voir `finalizeSeason`). */
  const pendingTraitUnlocks = ref<string[]>([])
  /** Changement de statut dans la rotation annoncé au bilan, s'il y en a un. */
  const roleChange = ref<{ avant: string; apres: string; promotion: boolean } | null>(null)

  const player = computed(() => career.value?.player ?? null)

  /** Coéquipiers réels du joueur, du meilleur au moins bon. */
  const teammates = computed(() => {
    const c = career.value
    if (!c || !c.player.teamId) return []
    return teammatesOf(c.league, c.player.teamId)
  })

  /** Fil d'actu de la ligue à l'issue de la saison écoulée (dérivé, sans état propre). */
  const leagueNews = computed(() => (career.value ? generateLeagueNews(career.value.league) : []))

  /**
   * Rôle courant dans la rotation, recalculé en continu : il dépend de l'effectif réel,
   * du coach de la franchise et de la confiance accumulée. Visible par le joueur avant
   * même que la saison se joue, pour qu'il sache ce qui l'attend.
   */
  const currentRole = computed<RoleContext | null>(() => {
    const c = career.value
    if (!c || !c.player.teamId) return null
    return computeRole(
      c.player,
      teammates.value,
      coachOfTeam(c.player.teamId) ?? null,
      c.confianceCoach,
      c.saisons.length,
      c.traits,
    )
  })
  const currentOverall = computed(() =>
    player.value ? overall(player.value.attrs, player.value.poste) : 0,
  )
  const canRetire = computed(() => (player.value ? player.value.age >= 33 : false))

  /** Moyennes de carrière par match (cumuls / total de matchs joués). */
  const careerAverages = computed(() => {
    const c = career.value
    if (!c || c.saisons.length === 0) return null
    const matchs = c.saisons.reduce((s, r) => s + r.stats.matchs, 0)
    if (matchs === 0) return null
    return {
      matchs,
      pts: round1(c.cumul.pts / matchs),
      reb: round1(c.cumul.reb / matchs),
      ast: round1(c.cumul.ast / matchs),
    }
  })

  /** Sous-générateur déterministe : dépend du seed, de l'âge courant et d'un libellé d'étape. */
  function subRng(kind: string): Rng {
    const seed = career.value?.seed ?? 0
    const age = career.value?.player.age ?? 0
    return mulberry32(hashSeed(`${seed}:${age}:${kind}`))
  }

  /** Construit le contexte fourni à l'engine d'évènements. */
  function buildContext(): EventContext {
    const c = career.value!
    const p = c.player
    const team = p.teamId ? getTeam(p.teamId) : null
    const force = team ? (c.league.force[team.id] ?? team.force) : 0
    const rival = findLeaguePlayer(c.league, c.league.rivalId)
    return {
      player: p,
      team,
      ovr: currentOverall.value,
      cumul: c.cumul,
      lastSeason: lastSeason.value,
      blessure: blessure.value,
      isContender: force > 78,
      titres: c.cumul.titres,
      standing: p.standing,
      traits: c.traits,
      rivalName: rival ? leaguePlayerName(rival) : null,
      rivalOvr: rival?.ovr ?? null,
      aChoisi: (id: string) => c.decisions.includes(id),
      trait: (id: string) => c.traits.includes(id),
    }
  }

  /**
   * Mémorise un choix pris (pour `ctx.aChoisi`), fait progresser les tendances latentes
   * du choix, et cristallise les traits nouvellement débloqués (voir `traits.ts`).
   */
  function recordChoice(c: Career, eventId: string, choiceIndex: number, tendance: EventEffects['tendance']) {
    c.decisions = [...c.decisions, `${eventId}:${choiceIndex}`]
    c.tendances = bumpTendances(c.tendances, tendance)
    const unlocked = checkNewTraits(c)
    if (unlocked.length) {
      c.traits = [...c.traits, ...unlocked]
      pendingTraitUnlocks.value = [...pendingTraitUnlocks.value, ...unlocked]
    }
  }

  function startCareer(choice: CreationChoice, seed: number) {
    const creationRng = mulberry32(hashSeed(`${seed}:creation`))
    const p = buildPlayer(creationRng, choice) // 16 ans, sans franchise

    career.value = {
      seed,
      player: p,
      league: createLeague(mulberry32(hashSeed(`${seed}:league`))),
      saisons: [],
      cumul: emptyCumul(),
      careerHighs: emptyCareerHighs(),
      recordsBattus: [],
      termine: false,
      legendScore: 0,
      blessuresSubies: 0,
      confianceCoach: CONFIANCE_NEUTRE,
      decisions: [],
      tendances: {},
      traits: [],
      medailles: [],
    }
    resetTransient()
    draftStock.value = 0
    predraftRemaining.value = PREDRAFT_STEPS
    filiere.value = null
    amateurChoices.value = []
    draftProjection.value = null
    // Classement national au lycée : une base pour l'overall de départ, avec du bruit —
    // deux prospects du même niveau ne sont jamais classés identiquement.
    const ovr = overall(p.attrs, p.poste)
    const base = clamp(1000 * (1 - (ovr - 40) / 55), 1, 1000)
    lyceeRank.value = clamp(Math.round(gaussian(mulberry32(hashSeed(`${seed}:lycee`)), base, 50, 1, 1000)), 1, 1000)
    phase.value = 'lycee'
    save()
  }

  /** Remet à zéro l'état de tour (hors carrière). */
  function resetTransient() {
    currentEvent.value = null
    eventOutcome.value = null
    pendingBeforeAttrs.value = null
    draftInfo.value = null
    seenEventIds.value = []
    blessure.value = null
    attrDeltas.value = {}
    milestones.value = []
    trainingSummary.value = null
    secondEventDone.value = false
    keyGameContext.value = 'saison'
    keyGameScenario.value = null
    keyGameLog.value = []
    keyGameTally.value = { pointsPerso: 0, assistsPerso: 0 }
    keyGameMomentResult.value = null
    keyGameOutcome.value = null
    seasonMods.value = {}
    seasonNarratif.value = null
    seasonPending.value = null
    playoffRound.value = 0
    playoffAdversaire.value = null
    playInRecit.value = []
    playInProgress.value = null
    seriesBuildup.value = null
    seriesResult.value = null
    playoffGames.value = []
    nationalInvite.value = null
    nationalResult.value = null
  }

  // ─────────────────────────────── LYCÉE ───────────────────────────────

  /**
   * Rejoint un circuit AAU d'été : plus il est exposé, plus la cote de draft grimpe,
   * au prix d'une concurrence plus rude (progression plus mesurée). Un circuit plus
   * confidentiel laisse plus de place pour se développer, avec moins de projecteurs.
   */
  function chooseCircuit(circuitId: string) {
    const c = career.value
    if (!c) return
    const circuit = CIRCUITS_AAU.find((ci) => ci.id === circuitId) ?? CIRCUITS_AAU[0]
    draftStock.value += Math.round(circuit.exposition / 12)
    // Un circuit plus confidentiel laisse plus de place pour progresser techniquement.
    const bonus: Partial<Attributes> =
      circuit.id === 'eybl'
        ? { mental: 3, qi: 2 }
        : circuit.id === '3ssb'
          ? { passe: 3, tir: 2 }
          : { finition: 3, athletisme: 3 }
    c.player.attrs = applyDeltas(c.player.attrs, bonus)
    phase.value = 'filiere'
    save()
  }

  // ─────────────────────────── PARCOURS AMATEUR ───────────────────────────

  /** Étape 1 : choisir la filière (NCAA / EuroLeague / G-League). */
  function chooseFiliere(ligue: Ligue) {
    if (!career.value) return
    filiere.value = ligue
    // Le panel proposé reflète la cote réelle du recrutement : un top-5 national reçoit
    // les meilleurs programmes, un profil non classé se voit courtiser plus modestement.
    const tier = lyceeRank.value != null ? tierForRank(lyceeRank.value) : null
    const candidats = tier ? amateurPoolForTier(ligue, tier.prestigeMax) : teamsByLigue(ligue)
    const pool = shuffle(subRng(`amateur:${ligue}`), candidats)
    amateurChoices.value = pool.slice(0, 5)
    phase.value = 'amateurTeam'
    save()
  }

  /** Étape 2 : rejoindre une équipe amateur réelle, qui booste la formation et la cote. */
  function chooseAmateurTeam(teamId: string) {
    const c = career.value
    if (!c || !filiere.value) return
    const team = getAmateurTeam(teamId)
    const p = c.player
    p.parcoursAmateur = { ligue: filiere.value, teamId }

    // Bonus de formation : filière + prestige de l'équipe.
    const prestigeFactor = Math.round(team.prestige / 25) // ~2 à 4
    const bonus: Partial<Attributes> = { ...LIGUE_BONUS[filiere.value] }
    for (const k of Object.keys(bonus) as (keyof Attributes)[]) {
      bonus[k] = (bonus[k] as number) + prestigeFactor
    }
    p.attrs = applyDeltas(p.attrs, bonus)
    const prestigeStanding = Math.round(team.prestige / 12)
    p.standing = applyStandingDelta(p.standing, { medias: prestigeStanding, direction: prestigeStanding })
    // Le prestige du programme améliore la cote de draft.
    draftStock.value += Math.round(team.prestige / 8)

    amateurChoices.value = []
    nextPredraftEvent()
    save()
  }

  function nextPredraftEvent() {
    const e = pickPredraftEvent(subRng('predraft'), buildContext(), seenEventIds.value)
    currentEvent.value = e
    seenEventIds.value = [...seenEventIds.value, e.id]
    attrDeltas.value = {}
    eventOutcome.value = null
    phase.value = 'predraft'
  }

  /** Premier temps d'un choix pré-draft : effets + cote de draft, puis écran de conséquence. */
  function choosePredraft(choiceIndex: number) {
    const c = career.value
    const ev = currentEvent.value
    if (!c || !ev || eventOutcome.value) return
    const choice = ev.choices[choiceIndex]

    const ctx = buildContext()
    pendingBeforeAttrs.value = { ...c.player.attrs }
    c.player = applyChoice(c.player, choice)
    draftStock.value += choice.effects.draftStock ?? 0
    recordChoice(c, ev.id, choiceIndex, choice.effects.tendance)
    const resolved = resolveResultText(choice, ctx)
    resultText.value = resolved
    eventOutcome.value = {
      titre: ev.titre,
      resultText: resolved,
      effects: summarizeEffects(choice.effects),
    }
    save()
  }

  /** Second temps : vieillissement (16→18), puis étape suivante ou entrée en draft. */
  function resolvePredraft() {
    const c = career.value
    if (!c || !eventOutcome.value) return

    const before = pendingBeforeAttrs.value ?? { ...c.player.attrs }
    const aged = ageOneYear(subRng('predraft-age'), c.player)
    c.player = aged.player
    // La NBA ne s'arrête pas pendant la formation : la ligue vieillit avec le prospect.
    c.league = advanceLeagueYear(subRng('league-predraft'), c.league)
    attrDeltas.value = diffAttrs(before, c.player.attrs)
    pendingBeforeAttrs.value = null
    eventOutcome.value = null
    predraftRemaining.value -= 1

    if (predraftRemaining.value > 0) {
      nextPredraftEvent()
    } else {
      enterDraft()
    }
    save()
  }

  // ─────────────────────────────── DRAFT ───────────────────────────────

  /** Prépare la draft jouable : calcule la projection (mock draft) avant révélation. */
  function enterDraft() {
    const ovr = currentOverall.value
    const mid = clamp(Math.round(30 - (ovr - 70) * 0.8 - draftStock.value * 0.3), 1, 58)
    draftProjection.value = { min: Math.max(1, mid - 4), max: Math.min(60, mid + 6) }
    phase.value = 'draft'
  }

  /** Révélation de la draft : assigne la franchise (biais cote). Reste sur l'écran draft. */
  function revealDraft() {
    const c = career.value
    if (!c || draftInfo.value) return
    const draftRng = mulberry32(hashSeed(`${c.seed}:draft`))
    // Dernière année de formation : la ligue avance jusqu'à la saison de la draft.
    c.league = advanceLeagueYear(subRng('league-draft'), c.league)
    const { team, rang } = draftTeam(draftRng, c.player, draftStock.value)
    c.player.teamId = team.id
    c.player.age = 19
    // Barème rookie réel : le salaire de départ dépend directement du rang de draft.
    c.player.contratAnnees = ROOKIE_CONTRACT_YEARS
    c.player.contratRookie = true
    c.player.salaireActuel = rookieScaleSalary(rang)
    const draftBoost = Math.max(0, 30 - rang)
    c.player.standing = applyStandingDelta(c.player.standing, { medias: draftBoost, direction: draftBoost })

    // Le rival de promotion : celui à qui on sera comparé toute la carrière.
    c.league = { ...c.league, rivalId: designateRival(c.league, team.id) }

    draftInfo.value = { rang, teamName: `${team.ville} ${team.nom}` }
    c.draftRang = rang
    save()
  }

  /** Confirme la draft et enchaîne sur la première saison (entraînement). */
  function confirmDraft() {
    if (!draftInfo.value) return
    startSeason()
    save()
  }

  // ─────────────────────────── BOUCLE DE SAISON ───────────────────────────

  /** Ouvre une nouvelle saison sur l'entraînement d'intersaison. */
  function startSeason() {
    seasonMods.value = {}
    keyGameContext.value = 'saison'
    keyGameScenario.value = null
    keyGameLog.value = []
    keyGameTally.value = { pointsPerso: 0, assistsPerso: 0 }
    keyGameMomentResult.value = null
    keyGameOutcome.value = null
    trainingSummary.value = null
    secondEventDone.value = false
    seasonNarratif.value = null
    seasonPending.value = null
    playoffRound.value = 0
    playoffAdversaire.value = null
    playInRecit.value = []
    playInProgress.value = null
    seriesBuildup.value = null
    seriesResult.value = null
    playoffGames.value = []
    attrDeltas.value = {}
    phase.value = 'training'
  }

  /**
   * Entraînement d'intersaison : applique le programme + la répartition de points + le mini-défi.
   * Affiche ensuite un résumé (le joueur enchaîne vers l'évènement via `advanceFromTraining`).
   */
  function applyTrainingChoice(programId: string, allocations: Partial<Record<keyof Attributes, number>>) {
    const c = career.value
    if (!c || phase.value !== 'training' || trainingSummary.value) return
    const before = { ...c.player.attrs }
    const res = applyTraining(subRng('training'), c.player, programId, allocations, c.traits)
    c.player.attrs = res.attrs
    c.player.sante = clamp(c.player.sante + res.santeDelta, 30, 100)
    trainingSummary.value = {
      programNom: programNameOf(programId),
      icone: programIconOf(programId),
      defiTexte: res.defiTexte,
      santeDelta: res.santeDelta,
      deltas: diffAttrs(before, c.player.attrs),
    }
    save()
  }

  /** Passe de l'écran d'entraînement à l'évènement de saison. */
  function advanceFromTraining() {
    if (!trainingSummary.value) return
    trainingSummary.value = null
    nextEvent()
    save()
  }

  function nextEvent(kind = 'event') {
    if (!career.value) return
    const e = pickEvent(subRng(kind), buildContext(), seenEventIds.value)
    currentEvent.value = e
    seenEventIds.value = [...seenEventIds.value, e.id]
    attrDeltas.value = {}
    eventOutcome.value = null
    phase.value = 'event'
  }

  /**
   * Tente un second évènement dans la même saison (au plus un) : plus probable si la
   * saison a déjà été marquée par une blessure ou une course au titre. Renvoie `true`
   * si un second évènement a effectivement été déclenché (le flux reste en phase 'event').
   */
  function maybeSecondEvent(): boolean {
    if (secondEventDone.value) return false
    secondEventDone.value = true
    const ctx = buildContext()
    const chance = ctx.blessure ? 0.6 : ctx.isContender ? 0.5 : 0.3
    if (subRng('second-event-roll')() > chance) return false
    nextEvent('event-2')
    return true
  }

  /** Premier temps d'un évènement de saison : applique les effets et montre la conséquence. */
  function chooseEvent(choiceIndex: number) {
    const c = career.value
    const ev = currentEvent.value
    if (!c || !ev || eventOutcome.value) return
    const choice = ev.choices[choiceIndex]

    const ctx = buildContext()
    pendingBeforeAttrs.value = { ...c.player.attrs }
    c.player = applyChoice(c.player, choice)
    recordChoice(c, ev.id, choiceIndex, choice.effects.tendance)
    const resolved = resolveResultText(choice, ctx)
    resultText.value = resolved
    eventOutcome.value = {
      titre: ev.titre,
      resultText: resolved,
      effects: summarizeEffects(choice.effects),
    }
    save()
  }

  /** Passe de la conséquence de l'évènement au match-clé jouable (ou à un second évènement). */
  function advanceToKeyGame() {
    const c = career.value
    if (!c || !eventOutcome.value) return
    seasonNarratif.value = seasonNarratif.value
      ? `${seasonNarratif.value} ${eventOutcome.value.resultText}`
      : eventOutcome.value.resultText
    eventOutcome.value = null
    if (maybeSecondEvent()) {
      save()
      return
    }
    keyGameContext.value = 'saison'
    keyGameScenario.value = generateMatch(subRng('keygame'), c.player)
    keyGameLog.value = []
    keyGameTally.value = { pointsPerso: 0, assistsPerso: 0 }
    keyGameMomentResult.value = null
    keyGameOutcome.value = null
    phase.value = 'keyGame'
    save()
  }

  /** Résout le moment courant du money time (tactique choisie), sans encore l'agréger. */
  function chooseKeyGame(choiceIndex: number) {
    const c = career.value
    const sc = keyGameScenario.value
    if (!c || !sc || keyGameMomentResult.value || keyGameOutcome.value) return
    const result = resolveMatchMoment(subRng(`keygame-m${sc.moment.numero}`), c.player, sc, choiceIndex, c.traits)
    keyGameLog.value = [...keyGameLog.value, result.ligne]
    keyGameTally.value = {
      pointsPerso: keyGameTally.value.pointsPerso + result.pointsPerso,
      assistsPerso: keyGameTally.value.assistsPerso + result.assistsPerso,
    }
    keyGameScenario.value = { ...sc, state: result.state }
    keyGameMomentResult.value = {
      ligne: result.ligne,
      reussite: result.reussite,
      scoreText: `${result.state.scoreToi}–${result.state.scoreEux}`,
      final: sc.moment.numero === 3,
    }
    save()
  }

  /**
   * Passe au moment suivant du money time, ou l'agrège en résultat final au bout du 3e.
   * En saison régulière, le bilan complet du money time reste affiché (bouton « Jouer la
   * saison → »). En playoffs, il déclenche aussitôt la suite de la série.
   */
  function advanceKeyGameMoment() {
    const c = career.value
    const sc = keyGameScenario.value
    const mr = keyGameMomentResult.value
    if (!c || !sc || !mr) return

    if (!mr.final) {
      const numero = (sc.moment.numero + 1) as 2 | 3
      keyGameScenario.value = { ...sc, moment: nextMoment(subRng(`keygame-next${sc.moment.numero}`), c.player, sc.state, numero) }
      keyGameMomentResult.value = null
      save()
      return
    }

    const stakes = keyGameContext.value
    const outcome = finalizeMatch(subRng('keygame-final'), c.player, sc, sc.state, keyGameTally.value, keyGameLog.value, stakes)
    c.player.standing = applyStandingDelta(c.player.standing, outcome.standingDelta)
    c.player.alchimie = clamp(c.player.alchimie + outcome.alchimieDelta, 0, 100)
    c.confianceCoach = adjustConfiance(c.confianceCoach, outcome.gagne ? (stakes === 'playoffs' ? 7 : 6) : stakes === 'playoffs' ? -3 : -3)
    keyGameMomentResult.value = null

    if (stakes === 'saison') {
      seasonMods.value = { statMult: outcome.statMult }
      keyGameOutcome.value = outcome
      save()
      return
    }

    keyGameOutcome.value = outcome
    if (phase.value === 'playin') {
      resolvePlayInDecisive(outcome)
    } else {
      resolvePlayoffDecisive(outcome)
    }
    save()
  }

  /**
   * Simule la saison régulière (modulée par entraînement + match-clé). Si l'équipe se
   * qualifie (directement ou via le play-in), enchaîne sur les playoffs ; sinon boucle
   * directement le bilan.
   */
  function resolveSeason() {
    const c = career.value
    if (!c || !keyGameOutcome.value) return

    const team = getTeam(c.player.teamId)
    // Le rôle décidé par le coach pilote minutes et ballons — donc toute la production.
    const role = currentRole.value!

    // Risque de blessure de la saison : réduit directement les matchs joués, pas
    // seulement la forme d'après-saison. Une rupture grave amène aussi des séquelles
    // et ampute une partie de la saison suivante.
    const rolled = rollSeasonInjury(subRng('injury'), c.player, c.traits)
    const report = c.player.matchsReportes
    const matchsManques = Math.min(82, report + rolled.matchsManques)
    if (rolled.injury) {
      c.player.sante = clamp(c.player.sante - injuryHealthPenalty(rolled.injury, rolled.matchsManques), 30, 100)
      if (rolled.injury.sequelle) {
        c.player.attrs = applyDeltas(c.player.attrs, { [rolled.injury.sequelle.attr]: rolled.injury.sequelle.valeur })
      }
      c.blessuresSubies += 1
      blessure.value = rolled.recit
      c.player.matchsReportes = rolled.injury.saisonSuivanteAmputee ? Math.round(82 * rolled.injury.saisonSuivanteAmputee) : 0
    } else {
      blessure.value = report > 0 ? `Tu payes encore les séquelles de ta blessure précédente (−${report} matchs).` : null
      c.player.matchsReportes = 0
    }

    const stats = simulateStats(
      subRng('stats'),
      c.player,
      { minutes: role.minutes, usage: role.usage, matchsManques },
      seasonMods.value,
    )
    seasonRole.value = role

    // Le reste de la ligue joue sa saison, avec le joueur pesant sur la force de son équipe :
    // le bilan de la franchise sort du même classement que celui des 29 autres.
    c.league = simulateLeagueSeason(subRng('league-season'), c.league, {
      teamId: c.player.teamId,
      ovr: currentOverall.value,
    })
    const bilan = c.league.standings[team.id]

    const kg = keyGameOutcome.value
    const meilleurMatch = Math.max(seasonBestGame(subRng('bestgame'), stats.pts), kg.points)

    seasonPending.value = {
      stats,
      victoires: bilan.victoires,
      defaites: bilan.defaites,
      rangConf: bilan.rangConf,
      meilleurMatch,
    }
    playoffGames.value = []
    keyGameScenario.value = null

    if (bilan.rangConf > 10) {
      finalizeSeason('Aucun')
      save()
      return
    }

    // Seeding réel : le tableau 1-8 se construit à partir du classement de conférence. Si le
    // joueur est classé 1-6, il est direct ; classé 7-10, sa propre qualification se joue
    // au play-in (voir `beginPlayIn`) — seul le reste du tableau (qui ne le concerne pas)
    // est tranché en simulation automatique.
    const ranked = teamsByConfRank(c.league, team.conference)
    playInRecit.value = []

    if (bilan.rangConf <= 6) {
      const seeds7to10 = ranked.slice(6, 10) as [Team, Team, Team, Team]
      const playIn = resolvePlayIn(subRng('playin'), seeds7to10)
      const bySeed = seedsOneToEight(ranked.slice(0, 6), playIn)
      const opponent = firstRoundOpponent(bilan.rangConf, bySeed)
      beginPlayoffRound(1, opponent)
      save()
      return
    }

    const seeds7to10 = ranked.slice(6, 10) as [Team, Team, Team, Team]
    beginPlayIn(bilan.rangConf, seeds7to10)
    save()
  }

  /**
   * Lance le play-in pour l'équipe du joueur (classée 7e à 10e de conférence) : format réel
   * à 4 équipes (7v8, 9v10 puis le dernier ticket), mais seules les manches où l'équipe du
   * joueur joue sa qualification sont disputées par lui — le reste du tableau, qui ne le
   * concerne pas, est tranché en simulation automatique dès que son issue est nécessaire.
   */
  function beginPlayIn(seedToi: number, seeds: [Team, Team, Team, Team]) {
    const c = career.value
    if (!c) return
    const [s7, s8, s9, s10] = seeds
    const group: 'haut' | 'bas' = seedToi <= 8 ? 'haut' : 'bas'
    const opponent = group === 'haut' ? (seedToi === 7 ? s8 : s7) : seedToi === 9 ? s10 : s9

    let eliminationOpponent: Team
    let knownSeed7: Team | null
    if (group === 'haut') {
      // Le 9v10 ne concerne pas le joueur : son vainqueur sera l'adversaire du dernier
      // ticket si le joueur perd son 7v8.
      eliminationOpponent = beatsInPlayIn(subRng('playin-autre'), s9, s10) ? s9 : s10
      knownSeed7 = null
    } else {
      // Le 7v8 ne concerne pas le joueur : son vainqueur prend directement le 7e seed, son
      // perdant sera l'adversaire du dernier ticket si le joueur gagne son 9v10.
      const winnerA = beatsInPlayIn(subRng('playin-autre'), s7, s8) ? s7 : s8
      eliminationOpponent = winnerA.id === s7.id ? s8 : s7
      knownSeed7 = winnerA
    }

    playInProgress.value = { seeds: { s7, s8, s9, s10 }, group, opponent, eliminationOpponent, knownSeed7, stage: 'premier' }
    startPlayInGame(opponent, group === 'haut' ? 'Play-in — Match du 7e seed' : 'Play-in — 9e vs 10e seed')
  }

  /** Prépare le money time d'une manche de play-in jouable. */
  function startPlayInGame(opponent: Team, titre: string) {
    const c = career.value
    const progress = playInProgress.value
    if (!c || !progress) return
    keyGameContext.value = 'playoffs'
    const scenario = generateMatch(subRng(`playin-${progress.stage}-decisif`), c.player, opponent.id)
    keyGameScenario.value = { ...scenario, moment: { ...scenario.moment, titre } }
    keyGameLog.value = []
    keyGameTally.value = { pointsPerso: 0, assistsPerso: 0 }
    keyGameMomentResult.value = null
    keyGameOutcome.value = null
    phase.value = 'playin'
  }

  /**
   * Consigne le résultat d'une manche jouable de play-in tout juste disputée. La suite
   * (dernier ticket, qualification ou élimination) n'est tranchée qu'au clic du joueur sur
   * « Continuer », via `continuePlayIn` — même logique différée que `continuePlayoffs`.
   */
  function resolvePlayInDecisive(outcome: MatchOutcome) {
    const progress = playInProgress.value
    if (!progress) return
    // Chaque manche de play-in est une élimination directe à part entière (pas une série) :
    // un libellé dédié par manche évite de la confondre avec les manches auto-simulées d'une
    // série de playoffs classique, où une seule est décisive.
    const roundLabel =
      progress.stage === 'elimination' ? 'Play-in · Dernier ticket' : progress.group === 'haut' ? 'Play-in · 7e/8e seed' : 'Play-in · 9e/10e seed'
    playoffGames.value = [
      ...playoffGames.value,
      {
        roundLabel,
        numero: 1,
        adversaire: `${progress.opponent.ville} ${progress.opponent.nom}`,
        resultat: outcome.resultat,
        ligne: outcome.ligne,
        gagne: outcome.gagne,
        points: outcome.points,
        decisif: true,
      },
    ]
  }

  /**
   * Poursuit après la manche de play-in qui vient d'être affichée : enchaîne sur le dernier
   * ticket si la première manche ne suffit pas à trancher, ou acte la qualification (7e/8e
   * seed) ou l'élimination.
   */
  function continuePlayIn() {
    const c = career.value
    const progress = playInProgress.value
    const outcome = keyGameOutcome.value
    if (!c || !progress || !outcome) return

    if (progress.stage === 'premier') {
      if (progress.group === 'haut' && outcome.gagne) {
        // 7e seed acquis. Le dernier ticket se joue entre les deux équipes restantes, sans
        // le joueur : on le tranche tout de suite.
        const otherHaut = progress.seeds.s7.id === c.player.teamId ? progress.seeds.s8 : progress.seeds.s7
        const seed8 = beatsInPlayIn(subRng('playin-dernier-ticket'), otherHaut, progress.eliminationOpponent)
          ? otherHaut
          : progress.eliminationOpponent
        finishPlayIn(getTeam(c.player.teamId), seed8, 7)
        return
      }
      if (progress.group === 'bas' && !outcome.gagne) {
        // Défaite au 9v10 : élimination immédiate, comme dans le vrai format.
        playInProgress.value = null
        finalizeSeason('Play-in')
        save()
        return
      }
      // Encore une chance : le dernier ticket, face à l'adversaire déjà connu.
      playInProgress.value = { ...progress, opponent: progress.eliminationOpponent, stage: 'elimination' }
      startPlayInGame(progress.eliminationOpponent, 'Play-in — Match du dernier ticket')
      save()
      return
    }

    // Manche du dernier ticket.
    if (!outcome.gagne) {
      playInProgress.value = null
      finalizeSeason('Play-in')
      save()
      return
    }
    const seed7 = progress.knownSeed7 ?? getTeam(c.player.teamId)
    finishPlayIn(seed7, getTeam(c.player.teamId), 8)
  }

  /** Qualification actée (7e ou 8e seed) : construit le tableau 1-8 final et lance le 1er tour. */
  function finishPlayIn(seed7: Team, seed8: Team, seedToi: 7 | 8) {
    const c = career.value
    if (!c) return
    const team = getTeam(c.player.teamId)
    const ranked = teamsByConfRank(c.league, team.conference)
    const bySeed = seedsOneToEight(ranked.slice(0, 6), { seed7, seed8, recit: [] })
    const opponent = firstRoundOpponent(seedToi, bySeed)
    playInProgress.value = null
    beginPlayoffRound(1, opponent)
    save()
  }

  /** Ouvre un tour de playoffs : simule la série jusqu'à sa manche décisive, jouable. */
  function beginPlayoffRound(round: number, opponent: { id: string; ville: string; nom: string; force: number }) {
    const c = career.value
    if (!c) return
    const team = getTeam(c.player.teamId)
    playoffRound.value = round
    playoffAdversaire.value = { teamId: opponent.id, force: opponent.force }
    seriesResult.value = null

    const teamForce = c.league.force[team.id] ?? team.force
    const advForce = c.league.force[opponent.id] ?? opponent.force
    const buildup = simulateSeriesBuildup(subRng(`series-${round}-buildup`), teamForce, advForce, currentOverall.value)
    seriesBuildup.value = { ...buildup, roundLabel: PLAYOFF_ROUND_LABELS[round - 1] }

    keyGameContext.value = 'playoffs'
    const scenario = generateMatch(subRng(`series-${round}-decisif`), c.player, opponent.id)
    const flavor = decisiveGameFlavor(subRng(`series-${round}-flavor`), buildup.prochaineManche)
    const roundLabel = PLAYOFF_ROUND_LABELS[round - 1]
    keyGameScenario.value = {
      ...scenario,
      moment: {
        ...scenario.moment,
        titre: `${roundLabel} — Match ${buildup.prochaineManche}`,
        text: `${flavor}. Série ${buildup.scoreToi}-${buildup.scoreEux}. ${scenario.moment.text}`,
      },
    }
    keyGameLog.value = []
    keyGameTally.value = { pointsPerso: 0, assistsPerso: 0 }
    keyGameMomentResult.value = null
    keyGameOutcome.value = null
    phase.value = 'playoffs'
  }

  /**
   * Résout la manche décisive d'une série : complète la série si nécessaire (simulation
   * automatique jusqu'à la 4e victoire d'un camp), consigne tous les matchs joués, puis
   * prépare le tour suivant ou clôt la saison.
   */
  function resolvePlayoffDecisive(outcome: MatchOutcome) {
    const c = career.value
    const build = seriesBuildup.value
    const opponent = playoffAdversaire.value
    if (!c || !build || !opponent) return
    const advTeam = getTeam(opponent.teamId)

    if (seasonPending.value) {
      seasonPending.value = { ...seasonPending.value, meilleurMatch: Math.max(seasonPending.value.meilleurMatch, outcome.points) }
    }

    let scoreToi = build.scoreToi + (outcome.gagne ? 1 : 0)
    let scoreEux = build.scoreEux + (outcome.gagne ? 0 : 1)
    let games: SeriesGameLog[] = [
      ...build.games,
      { numero: build.prochaineManche, gagne: outcome.gagne, resultat: outcome.resultat, ligne: outcome.ligne, points: outcome.points, decisif: true },
    ]

    // La série n'est pas encore pliée (le camp mené a forcé une manche de plus) : le
    // reste se simule automatiquement jusqu'à la 4e victoire.
    if (scoreToi < 4 && scoreEux < 4) {
      const team = getTeam(c.player.teamId)
      const teamForce = c.league.force[team.id] ?? team.force
      const advForce = c.league.force[opponent.teamId] ?? opponent.force
      const remainder = simulateSeriesRemainder(
        subRng(`series-${playoffRound.value}-suite`),
        teamForce,
        advForce,
        currentOverall.value,
        scoreToi,
        scoreEux,
        build.prochaineManche + 1,
      )
      games = [...games, ...remainder]
      for (const g of remainder) {
        if (g.gagne) scoreToi += 1
        else scoreEux += 1
      }
    }

    const gagneSerie = scoreToi > scoreEux
    playoffGames.value = [
      ...playoffGames.value,
      ...games.map((g) => ({
        roundLabel: build.roundLabel,
        numero: g.numero,
        adversaire: `${advTeam.ville} ${advTeam.nom}`,
        resultat: g.resultat,
        ligne: g.ligne,
        gagne: g.gagne,
        points: g.points,
        decisif: g.decisif,
      })),
    ]
    seriesResult.value = {
      roundLabel: build.roundLabel,
      adversaire: `${advTeam.ville} ${advTeam.nom}`,
      scoreToi,
      scoreEux,
      gagneSerie,
      games,
    }
    seriesBuildup.value = null
  }

  /** Passe au tour suivant si la série est remportée (jusqu'à la Finale NBA), sinon clôt la saison. */
  function continuePlayoffs() {
    const c = career.value
    const res = seriesResult.value
    if (!c || !res) return
    if (res.gagneSerie && playoffRound.value < PLAYOFF_ROUNDS) {
      const team = getTeam(c.player.teamId)
      const nextOpponent = laterRoundOpponent(subRng(`playoff-next-${playoffRound.value}`), playoffRound.value + 1, team)
      beginPlayoffRound(playoffRound.value + 1, nextOpponent)
      save()
      return
    }
    finalizeSeason(playoffResultLabel(playoffRound.value, res.gagneSerie))
  }

  /** Construit et pousse le bilan de saison (régulière + playoffs), fait vieillir le joueur. */
  function finalizeSeason(playoffsLabel: string) {
    const c = career.value
    const pending = seasonPending.value
    const kg = keyGameOutcome.value
    if (!c || !pending || !kg) return
    const before = pendingBeforeAttrs.value ?? { ...c.player.attrs }

    // Rangs des courses individuelles, calculés AVANT l'attribution des trophées : le
    // rang 1 gagne le trophée correspondant (voir `computeTrophies`), pour que la
    // "course" affichée au joueur soit bien celle qui décide du résultat. Ce sont de
    // vraies comparaisons avec les joueurs de la ligue, plus des jets abstraits.
    const isRookieSeason = c.saisons.length === 0
    const challenger = {
      id: PLAYER_RACE_ID,
      nom: `${c.player.prenom} ${c.player.nom}`,
      teamId: c.player.teamId,
      stats: pending.stats,
      ovr: currentOverall.value,
      profil: profilFromAttrs(c.player.attrs, c.player.poste),
      rookie: isRookieSeason,
    }
    const mvpRace = computeRace(c.league, 'mvp', challenger)
    const dpoyRace = computeRace(c.league, 'dpoy', challenger)
    const royRace = isRookieSeason ? computeRace(c.league, 'roy', challenger) : null
    const mvpR = mvpRace.rang
    const dpoyR = dpoyRace.rang
    const royR = royRace?.rang
    seasonRaces.value = {
      mvp: mvpRace.classement,
      dpoy: dpoyRace.classement,
      roy: royRace?.classement ?? null,
    }
    rivalSnapshot.value = buildRivalSnapshot(c, pending.stats)

    // Performance dans les tours décisifs de playoffs (finale de conférence / Finale NBA),
    // pour les trophées qui en dépendent (Trophée Larry Bird/Magic Johnson, MVP des Finales).
    // On retient la manche décisive de la série : c'est elle qui a réellement scellé le tour.
    const confFinalsGame = playoffGames.value.find((g) => g.roundLabel === 'Finale de conférence' && g.decisif)
    const finalsGame = playoffGames.value.find((g) => g.roundLabel === 'Finale NBA' && g.decisif)
    const playoffPerf: PlayoffPerf = {
      wonConfFinals: confFinalsGame?.gagne ?? false,
      wonFinals: finalsGame?.gagne ?? false,
      confFinalsPoints: confFinalsGame?.points,
      finalsPoints: finalsGame?.points,
      conference: getTeam(c.player.teamId).conference,
    }

    const trophies = computeTrophies(
      subRng('trophies'),
      c.player,
      pending.stats,
      playoffsLabel,
      { mvp: mvpR, dpoy: dpoyR, roy: royR },
      playoffPerf,
    )

    const record: SeasonRecord = {
      saison: c.saisons.length + 1,
      age: c.player.age,
      teamId: c.player.teamId,
      stats: pending.stats,
      victoires: pending.victoires,
      defaites: pending.defaites,
      playoffs: playoffsLabel,
      rangConf: pending.rangConf,
      mvpRank: mvpR,
      dpoyRank: dpoyR,
      royRank: royR,
      overall: currentOverall.value,
      trophies,
      narratif: seasonNarratif.value ?? undefined,
      role: seasonRole.value ? ROLE_LABELS[seasonRole.value.role] : undefined,
      meilleurMatch: pending.meilleurMatch,
      keyGame: { adversaire: kg.adversaire, resultat: kg.resultat, ligne: kg.ligne },
      playInRecit: playInRecit.value.length ? playInRecit.value : undefined,
      playoffGames: playoffGames.value.length ? playoffGames.value : undefined,
    }

    // Snapshot avant mise à jour, pour détecter les records battus.
    const beforeCareer: Career = {
      ...c,
      cumul: { ...c.cumul },
      careerHighs: { ...c.careerHighs },
      recordsBattus: [...c.recordsBattus],
    }
    const prevCumul = c.cumul

    c.saisons.push(record)
    c.cumul = accumulate(c.cumul, record)
    c.careerHighs = {
      ptsSaison: Math.max(c.careerHighs.ptsSaison, record.stats.pts),
      ptsMatch: Math.max(c.careerHighs.ptsMatch, record.meilleurMatch ?? 0),
      rebMatch: Math.max(c.careerHighs.rebMatch, seasonBestRebounds(subRng('best-reb'), record.stats.reb)),
      astMatch: Math.max(c.careerHighs.astMatch, seasonBestAssists(subRng('best-ast'), record.stats.ast)),
    }
    lastSeason.value = record

    const jalons = detectMilestones(prevCumul, c.cumul, record)
    const breaks = detectRecordBreaks(beforeCareer, c)
    c.recordsBattus = [...c.recordsBattus, ...breaks.ids]
    // Les traits cristallisés depuis le dernier récap (pré-draft inclus) sont annoncés ici.
    const traitLabels = pendingTraitUnlocks.value.map((id) => {
      const t = getTrait(id)
      return `Nouveau trait : ${t.label} ${t.icone}`
    })
    pendingTraitUnlocks.value = []

    // La ligue distribue ses propres distinctions, puis passe à la saison suivante.
    const championTeamId =
      playoffsLabel === 'Champion'
        ? c.player.teamId
        : pickChampion(subRng('champion'), c.league, c.player.teamId)
    c.league = awardLeagueAccolades(
      c.league,
      { mvp: mvpRace.classement, dpoy: dpoyRace.classement },
      championTeamId,
    )
    const outgoingRival = findLeaguePlayer(c.league, c.league.rivalId)
    c.league = advanceLeagueYear(subRng('league-year'), c.league, rivalIds(c), {
      teamId: c.player.teamId,
      ovr: currentOverall.value,
    })

    // Rivalité : protégée un temps (voir `rivalIds`), elle peut ensuite s'éteindre
    // naturellement — on lui rend hommage puis on en désigne une nouvelle au niveau du joueur.
    const rivalTurnover: string[] = []
    if (outgoingRival && !findLeaguePlayer(c.league, outgoingRival.id)) {
      const newRivalId = designateCurrentRival(c.league, c.player.teamId, currentOverall.value)
      c.league = { ...c.league, rivalId: newRivalId }
      rivalTurnover.push(`${leaguePlayerName(outgoingRival)} prend sa retraite : la ligue tourne la page sur cette rivalité.`)
      const newRival = findLeaguePlayer(c.league, newRivalId)
      if (newRival) {
        rivalTurnover.push(`Nouveau rival à suivre : ${leaguePlayerName(newRival)} (${leagueTeamName(newRival)}).`)
      }
    }
    milestones.value = [...jalons, ...breaks.labels, ...traitLabels, ...rivalTurnover]

    // Vieillissement (la blessure de la saison a déjà été tirée dans `resolveSeason`),
    // puis paiement du salaire et décompte du contrat.
    const aged = ageOneYear(subRng('aging'), c.player)
    c.player = aged.player
    attrDeltas.value = diffAttrs(before, c.player.attrs)
    c.player.argent = round1(c.player.argent + c.player.salaireActuel)
    c.player.contratAnnees = Math.max(0, c.player.contratAnnees - 1)
    // Progression de salaire type NBA (~8 %/an) tant que le contrat court encore.
    if (c.player.contratAnnees > 0) c.player.salaireActuel = round1(c.player.salaireActuel * 1.08)

    // Le rôle de la saison à venir se lit maintenant : effectif, âge et confiance ont bougé.
    const avant = seasonRole.value?.role
    const apres = currentRole.value?.role
    roleChange.value =
      avant && apres && avant !== apres
        ? {
            avant: ROLE_LABELS[avant],
            apres: ROLE_LABELS[apres],
            promotion: roleRank(apres) > roleRank(avant),
          }
        : null

    pendingBeforeAttrs.value = null
    seasonPending.value = null
    playoffRound.value = 0
    playoffAdversaire.value = null
    playInProgress.value = null
    seriesBuildup.value = null
    seriesResult.value = null
    phase.value = 'recap'
    save()
  }

  /** Passe de l'écran récap à la suite : retraite forcée, offres, ou saison suivante. */
  function continueFromRecap() {
    const c = career.value
    if (!c) return
    if (c.player.age >= RETIREMENT_HARD) {
      retire()
      return
    }
    // L'été qui vient tombe peut-être sur une compétition internationale : JO ou
    // Coupe du monde FIBA, selon le calendrier réel et l'année où en est la ligue.
    const invite = checkNationalInvite(c.player.paysOrigine, c.league.saison, currentOverall.value)
    if (invite) {
      nationalInvite.value = invite
      nationalResult.value = null
      phase.value = 'national'
      save()
      return
    }
    proceedAfterRecap()
  }

  /** Accepte l'invitation en sélection : joue l'été, gains et coûts immédiats. */
  function acceptNational() {
    const c = career.value
    const invite = nationalInvite.value
    if (!c || !invite || nationalResult.value) return
    const result = resolveNationalCamp(subRng('national'), currentOverall.value, invite)
    c.player.standing = applyStandingDelta(c.player.standing, result.standingDelta)
    c.player.sante = clamp(c.player.sante + result.santeDelta, 30, 100)
    if (result.medaille) {
      c.medailles = [...c.medailles, { competition: invite.competition.nom, annee: invite.competition.annee, medaille: result.medaille }]
    }
    nationalResult.value = result
    save()
  }

  /** Décline l'invitation : intersaison normale, sans gain ni coût. */
  function declineNational() {
    nationalInvite.value = null
    nationalResult.value = null
    proceedAfterRecap()
  }

  /** Quitte l'écran de résultat de sélection et reprend le fil de l'intersaison. */
  function continueFromNational() {
    if (!nationalResult.value) return
    nationalInvite.value = null
    nationalResult.value = null
    proceedAfterRecap()
  }

  /** Marché des transferts si le contrat est échu, sinon saison suivante directement. */
  function proceedAfterRecap() {
    const c = career.value
    if (!c) return
    if (c.player.contratAnnees <= 0) {
      const lastTrophies = c.saisons[c.saisons.length - 1]?.trophies ?? []
      const supermaxEligible = lastTrophies.some((t) => t === awardLabel('mvp') || isAllNBA(t))
      offers.value = generateOffers(subRng('offers'), c.player, c.saisons.length, supermaxEligible, c.traits)
      phase.value = 'offers'
      save()
      return
    }
    startSeason()
    save()
  }

  function acceptOffer(index: number) {
    const c = career.value
    if (!c) return
    const chosen = offers.value[index]
    const currentTeamOffer = offers.value.find((o) => o.team.id === c.player.teamId)
    const { offer, matched } = c.player.contratRookie
      ? resolveRestrictedFreeAgency(subRng('rfa'), c.player, chosen, currentTeamOffer)
      : { offer: chosen, matched: false }

    c.player.teamId = offer.team.id
    c.player.contratAnnees = offer.annees
    c.player.salaireActuel = offer.salaireParAn
    c.player.contratRookie = false
    rfaNotice.value = matched
      ? `Ta franchise a égalé l’offre : tu restes finalement chez les ${offer.team.ville} ${offer.team.nom}.`
      : null
    offers.value = []
    startSeason()
    save()
  }

  function retire() {
    const c = career.value
    if (!c) return
    c.termine = true
    c.legendScore = computeLegendScore(c)
    phase.value = 'ended'

    const hof = isHallOfFame(c)
    const matchs = c.saisons.reduce((s, r) => s + r.stats.matchs, 0)
    const equipes = [...new Set(c.saisons.map((s) => `${getTeam(s.teamId).ville} ${getTeam(s.teamId).nom}`))]
    const badges = evaluateBadges(c)
    const badgeTiers = evaluateBadgeTiers(c)
    const meta = useMetaStore()
    newBadges.value = meta.addEntry({
      id: `${c.seed}-${Date.now()}`,
      date: Date.now(),
      nomComplet: `${c.player.prenom} ${c.player.nom}`,
      poste: c.player.poste,
      saisonsJouees: c.saisons.length,
      legendScore: c.legendScore,
      titres: c.cumul.titres,
      mvp: c.cumul.mvp,
      allStar: c.cumul.allStar,
      hallOfFame: hof,
      resume: legendTitle(c.legendScore, hof),
      moyennes: matchs
        ? {
            pts: round1(c.cumul.pts / matchs),
            reb: round1(c.cumul.reb / matchs),
            ast: round1(c.cumul.ast / matchs),
          }
        : { pts: 0, reb: 0, ast: 0 },
      cumul: { pts: c.cumul.pts, reb: c.cumul.reb, ast: c.cumul.ast },
      careerHighs: { ...c.careerHighs },
      equipes,
      draftRang: c.draftRang,
      blessuresSubies: c.blessuresSubies,
      badges,
      badgeTiers,
    })
    save()
  }

  function reset() {
    career.value = null
    phase.value = 'idle'
    offers.value = []
    resultText.value = null
    predraftRemaining.value = 0
    draftStock.value = 0
    lyceeRank.value = null
    filiere.value = null
    amateurChoices.value = []
    draftProjection.value = null
    resetTransient()
    localStorage.removeItem(KEY)
  }

  function save() {
    const data: Persisted = {
      schema: SCHEMA_VERSION,
      career: career.value,
      phase: phase.value,
      currentEvent: currentEvent.value,
      eventOutcome: eventOutcome.value,
      pendingBeforeAttrs: pendingBeforeAttrs.value,
      offers: offers.value,
      rfaNotice: rfaNotice.value,
      nationalInvite: nationalInvite.value,
      nationalResult: nationalResult.value,
      seenEventIds: seenEventIds.value,
      lastSeason: lastSeason.value,
      resultText: resultText.value,
      draftInfo: draftInfo.value,
      blessure: blessure.value,
      predraftRemaining: predraftRemaining.value,
      draftStock: draftStock.value,
      attrDeltas: attrDeltas.value,
      milestones: milestones.value,
      lyceeRank: lyceeRank.value,
      filiere: filiere.value,
      amateurChoices: amateurChoices.value,
      draftProjection: draftProjection.value,
      trainingSummary: trainingSummary.value,
      secondEventDone: secondEventDone.value,
      keyGameContext: keyGameContext.value,
      keyGameScenario: keyGameScenario.value,
      keyGameLog: keyGameLog.value,
      keyGameTally: keyGameTally.value,
      keyGameMomentResult: keyGameMomentResult.value,
      keyGameOutcome: keyGameOutcome.value,
      seasonMods: seasonMods.value,
      seasonNarratif: seasonNarratif.value,
      seasonPending: seasonPending.value,
      playoffRound: playoffRound.value,
      playoffAdversaire: playoffAdversaire.value,
      playInRecit: playInRecit.value,
      playInProgress: playInProgress.value,
      seriesBuildup: seriesBuildup.value,
      seriesResult: seriesResult.value,
      playoffGames: playoffGames.value,
      seasonRaces: seasonRaces.value,
      rivalSnapshot: rivalSnapshot.value,
      seasonRole: seasonRole.value,
      roleChange: roleChange.value,
    }
    localStorage.setItem(KEY, JSON.stringify(data))
  }

  function loadFromStorage(): boolean {
    try {
      const raw = localStorage.getItem(KEY)
      if (!raw) return false
      const data = JSON.parse(raw) as Persisted
      if (!data.career) return false
      // Le modèle de carrière a changé en profondeur : une sauvegarde d'un schéma
      // antérieur n'est pas récupérable, on repart proprement plutôt que de la rafistoler.
      if (data.schema !== SCHEMA_VERSION) {
        localStorage.removeItem(KEY)
        return false
      }
      career.value = data.career
      phase.value = data.phase
      currentEvent.value = data.currentEvent
      eventOutcome.value = data.eventOutcome ?? null
      pendingBeforeAttrs.value = data.pendingBeforeAttrs ?? null
      offers.value = data.offers ?? []
      rfaNotice.value = data.rfaNotice ?? null
      nationalInvite.value = data.nationalInvite ?? null
      nationalResult.value = data.nationalResult ?? null
      seenEventIds.value = data.seenEventIds ?? []
      lastSeason.value = data.lastSeason
      resultText.value = data.resultText
      draftInfo.value = data.draftInfo
      blessure.value = data.blessure
      predraftRemaining.value = data.predraftRemaining ?? 0
      draftStock.value = data.draftStock ?? 0
      attrDeltas.value = data.attrDeltas ?? {}
      milestones.value = data.milestones ?? []
      lyceeRank.value = data.lyceeRank ?? null
      filiere.value = data.filiere ?? null
      amateurChoices.value = data.amateurChoices ?? []
      draftProjection.value = data.draftProjection ?? null
      trainingSummary.value = data.trainingSummary ?? null
      secondEventDone.value = data.secondEventDone ?? false
      keyGameContext.value = data.keyGameContext ?? 'saison'
      keyGameScenario.value = data.keyGameScenario ?? null
      keyGameLog.value = data.keyGameLog ?? []
      keyGameTally.value = data.keyGameTally ?? { pointsPerso: 0, assistsPerso: 0 }
      keyGameMomentResult.value = data.keyGameMomentResult ?? null
      keyGameOutcome.value = data.keyGameOutcome ?? null
      seasonMods.value = data.seasonMods ?? {}
      seasonNarratif.value = data.seasonNarratif ?? null
      seasonPending.value = data.seasonPending ?? null
      playoffRound.value = data.playoffRound ?? 0
      playoffAdversaire.value = data.playoffAdversaire ?? null
      playInRecit.value = data.playInRecit ?? []
      playInProgress.value = data.playInProgress ?? null
      seriesBuildup.value = data.seriesBuildup ?? null
      seriesResult.value = data.seriesResult ?? null
      playoffGames.value = data.playoffGames ?? []
      seasonRaces.value = data.seasonRaces ?? null
      rivalSnapshot.value = data.rivalSnapshot ?? null
      seasonRole.value = data.seasonRole ?? null
      roleChange.value = data.roleChange ?? null
      return true
    } catch {
      return false
    }
  }

  const hasSavedCareer = computed(() => phase.value !== 'idle' && career.value != null)

  return {
    career,
    phase,
    currentEvent,
    eventOutcome,
    offers,
    rfaNotice,
    nationalInvite,
    nationalResult,
    lastSeason,
    resultText,
    draftInfo,
    blessure,
    predraftRemaining,
    attrDeltas,
    milestones,
    newBadges,
    lyceeRank,
    filiere,
    amateurChoices,
    draftProjection,
    trainingSummary,
    keyGameContext,
    keyGameScenario,
    keyGameLog,
    keyGameMomentResult,
    keyGameOutcome,
    playoffRound,
    playoffAdversaire,
    playInRecit,
    playInProgress,
    seriesResult,
    playoffGames,
    seasonRaces,
    rivalSnapshot,
    seasonRole,
    roleChange,
    teammates,
    leagueNews,
    currentRole,
    player,
    currentOverall,
    canRetire,
    careerAverages,
    hasSavedCareer,
    startCareer,
    chooseCircuit,
    chooseFiliere,
    chooseAmateurTeam,
    choosePredraft,
    resolvePredraft,
    revealDraft,
    confirmDraft,
    applyTrainingChoice,
    advanceFromTraining,
    chooseEvent,
    advanceToKeyGame,
    chooseKeyGame,
    advanceKeyGameMoment,
    resolveSeason,
    continuePlayoffs,
    continuePlayIn,
    continueFromRecap,
    acceptNational,
    declineNational,
    continueFromNational,
    acceptOffer,
    retire,
    reset,
    loadFromStorage,
  }
})

// Petits helpers d'affichage des programmes.
function programNameOf(id: string): string {
  try {
    return getProgram(id).nom
  } catch {
    return id
  }
}
function programIconOf(id: string): string {
  try {
    return getProgram(id).icone
  } catch {
    return '🏋️'
  }
}

/** Mélange déterministe (Fisher-Yates). */
function shuffle<T>(rng: Rng, arr: readonly T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Programmes d'une filière accessibles à un palier de classement donné : on part du
 * prestige maximum du palier et on l'élève par paliers de 5 tant que le pool reste trop
 * court (aucune filière ne doit se retrouver sans aucun programme à proposer).
 */
function amateurPoolForTier(ligue: Ligue, prestigeMax: number): AmateurTeam[] {
  const all = teamsByLigue(ligue)
  let plafond = prestigeMax
  let pool = all.filter((t) => t.prestige <= plafond + 3)
  while (pool.length < 5 && plafond < 100) {
    plafond += 5
    pool = all.filter((t) => t.prestige <= plafond + 3)
  }
  return pool.length ? pool : all
}

/** Nombre signé lisible : +4, -8… */
function signed(v: number): string {
  return v > 0 ? `+${v}` : `${v}`
}

/** Montant signé en M$ avec virgule décimale française : +0,4 M$, -1,5 M$… */
function signedMoney(v: number): string {
  const abs = Math.abs(v).toLocaleString('fr-FR', { maximumFractionDigits: 1 })
  return `${v > 0 ? '+' : '−'}${abs} M$`
}

/** Traduit les effets d'un choix en pastilles lisibles (attributs + jauges de carrière). */
function summarizeEffects(effects: EventEffects): EffectChip[] {
  const chips: EffectChip[] = []
  if (effects.attrs) {
    for (const k of ATTR_KEYS) {
      const v = effects.attrs[k]
      if (v != null && v !== 0) chips.push({ label: `${ATTR_LABELS[k]} ${signed(v)}`, tone: v > 0 ? 'up' : 'down' })
    }
  }
  if (effects.draftStock) {
    chips.push({ icon: '📈', label: `Cote de draft ${signed(effects.draftStock)}`, tone: effects.draftStock > 0 ? 'up' : 'down' })
  }
  if (effects.argent) {
    chips.push({ icon: '💰', label: `Argent ${signedMoney(effects.argent)}`, tone: effects.argent > 0 ? 'up' : 'down' })
  }
  if (effects.sante) {
    chips.push({ icon: effects.sante > 0 ? '❤️' : '🩹', label: `Santé ${signed(effects.sante)}`, tone: effects.sante > 0 ? 'up' : 'down' })
  }
  if (effects.standing) {
    const STANDING_ICONS: Record<string, string> = { medias: '🎥', direction: '🏛️', fans: '❤️‍🔥' }
    const STANDING_LABELS: Record<string, string> = { medias: 'Médias', direction: 'Direction', fans: 'Fans' }
    for (const k of Object.keys(effects.standing) as (keyof typeof effects.standing)[]) {
      const v = effects.standing[k]
      if (v != null && v !== 0) {
        chips.push({ icon: STANDING_ICONS[k], label: `${STANDING_LABELS[k]} ${signed(v)}`, tone: v > 0 ? 'up' : 'down' })
      }
    }
  }
  if (effects.alchimie) {
    chips.push({ icon: '🤝', label: `Alchimie ${signed(effects.alchimie)}`, tone: effects.alchimie > 0 ? 'up' : 'down' })
  }
  return chips
}

/** Nombre de saisons pendant lesquelles le rival de draft est protégé d'une sortie de ligue. */
const RIVAL_PROTECTION_SEASONS = 12

/**
 * Joueurs de la ligue que le cycle annuel ne doit ni couper ni retirer. Le rival reste
 * protégé le temps que la rivalité s'installe, puis peut naturellement partir en retraite
 * comme n'importe quel joueur de ligue (voir la redésignation dans `finalizeSeason`).
 */
function rivalIds(c: Career): string[] {
  if (!c.league.rivalId) return []
  return c.saisons.length < RIVAL_PROTECTION_SEASONS ? [c.league.rivalId] : []
}

/** Photographie du rival de promotion en fin de saison, pour la comparaison au récap. */
function buildRivalSnapshot(c: Career, stats: StatLine): RivalSnapshot | null {
  const rival = findLeaguePlayer(c.league, c.league.rivalId)
  if (!rival || rival.stats.matchs === 0) return null
  const n = (v: number) => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return {
    nom: leaguePlayerName(rival),
    teamId: rival.teamId,
    ovr: rival.ovr,
    ligne: `${n(rival.stats.pts)} pts · ${n(rival.stats.reb)} reb · ${n(rival.stats.ast)} pd`,
    ecartPts: round1(stats.pts - rival.stats.pts),
    accolades: {
      mvp: rival.accolades.mvp,
      allNBA: rival.accolades.allNBA,
      allStar: rival.accolades.allStar,
      titres: rival.accolades.titres,
    },
  }
}

/** Différence d'attributs (uniquement les valeurs qui ont bougé). */
function diffAttrs(before: Attributes, after: Attributes): Partial<Attributes> {
  const out: Partial<Attributes> = {}
  for (const k of ATTR_KEYS) {
    const d = after[k] - before[k]
    if (d !== 0) out[k] = d
  }
  return out
}

/** Détecte les jalons franchis cette saison (points, premier titre, MVP...). */
function detectMilestones(
  prev: Career['cumul'],
  next: Career['cumul'],
  season: SeasonRecord,
): string[] {
  const out: string[] = []
  for (const m of POINT_MILESTONES) {
    if (prev.pts < m && next.pts >= m) out.push(`${m.toLocaleString('fr')} points en carrière 🏀`)
  }
  if (prev.titres < next.titres && next.titres === 1) out.push('Premier titre NBA 🏆')
  if (prev.mvp < next.mvp) out.push('Trophée de MVP 👑')
  if (season.trophies.includes('Rookie de l’année')) out.push('Rookie de l’année ⭐')
  return out
}

function round1(v: number): number {
  return Math.round(v * 10) / 10
}
function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(v)))
}

/** Applique un delta de statut public en bornant chaque facette à 0–100. */
function applyStandingDelta(standing: Standing, delta: Partial<Standing>): Standing {
  const next = { ...standing }
  for (const [k, v] of Object.entries(delta)) {
    next[k as keyof Standing] = clamp(next[k as keyof Standing] + (v ?? 0), 0, 100)
  }
  return next
}
