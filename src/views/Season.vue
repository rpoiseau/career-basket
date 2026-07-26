<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCareerStore } from '../stores/career'
import { getTeam } from '../data/teams'
import { getAmateurTeam, LIGUE_LABELS } from '../data/amateurTeams'
import { CIRCUITS_AAU, SHOWCASES, tierForRank } from '../data/highschool'
import type { Ligue } from '../game/types'
import PlayerCard from '../components/PlayerCard.vue'
import StatLine from '../components/StatLine.vue'
import TeamBadge from '../components/TeamBadge.vue'
import CareerHistory from '../components/CareerHistory.vue'
import EventScene from '../components/EventScene.vue'
import EventOutcomeCard from '../components/EventOutcomeCard.vue'
import ChoiceButton from '../components/ChoiceButton.vue'
import AmateurTeamPicker from '../components/AmateurTeamPicker.vue'
import AmateurBadge from '../components/AmateurBadge.vue'
import DraftScene from '../components/DraftScene.vue'
import TrainingScene from '../components/TrainingScene.vue'
import KeyGameScene from '../components/KeyGameScene.vue'
import RecordsBoard from '../components/RecordsBoard.vue'
import RaceBoard from '../components/RaceBoard.vue'
import RoleBanner from '../components/RoleBanner.vue'
import StatusBar from '../components/StatusBar.vue'
import NewsFeed from '../components/NewsFeed.vue'
import MilestoneCelebration from '../components/MilestoneCelebration.vue'
import { PLAYOFF_ROUNDS, PLAYOFF_ROUND_LABELS } from '../game/series'

const router = useRouter()
const career = useCareerStore()

const showHistory = ref(false)
const showProgress = ref(false)
const showRecords = ref(false)

// Mise en scène des moments à fort enjeu (titre NBA, record battu) à l'arrivée sur le récap.
const showCelebration = ref(false)
const isChampion = computed(() => career.lastSeason?.trophies.includes('Champion NBA') ?? false)
const recordBreaks = computed(() => career.milestones.filter((m) => m.startsWith('Record NBA battu')))
const celebrationItems = computed(() =>
  isChampion.value ? ['🏆 Tu soulèves le trophée NBA !', ...recordBreaks.value] : recordBreaks.value,
)
const hasCelebration = computed(() => isChampion.value || recordBreaks.value.length > 0)

const FILIERES: Ligue[] = ['NCAA', 'EuroLeague', 'GLeague']
const FILIERE_DESC: Record<Ligue, string> = {
  NCAA: 'Université américaine : structure, QI de jeu et énorme vitrine pour les recruteurs.',
  EuroLeague: 'Pro en Europe : robustesse face à des adultes aguerris et premières responsabilités.',
  GLeague: 'Antichambre de la NBA : environnement taillé pour la draft et le développement.',
}

onMounted(() => {
  if (!career.player) {
    career.loadFromStorage()
    if (!career.player) router.replace('/')
  }
  if (career.phase === 'ended') router.replace('/end')
})

watch(
  () => career.phase,
  (p) => {
    if (p === 'ended') router.replace('/end')
    if (p === 'event' || p === 'predraft' || p === 'training' || p === 'keyGame') {
      showHistory.value = false
      showProgress.value = false
      showRecords.value = false
    }
    if (p === 'recap') showCelebration.value = hasCelebration.value
  },
)

const draft = computed(() => career.draftInfo)
const seasonsPlayed = computed(() => career.career?.saisons.length ?? 0)
const showDraft = computed(() => career.draftInfo && seasonsPlayed.value === 0)
const amateurTeam = computed(() =>
  career.player?.parcoursAmateur ? getAmateurTeam(career.player.parcoursAmateur.teamId) : null,
)

function recapTeamName(id: string) {
  const t = getTeam(id)
  return `${t.ville} ${t.nom}`
}

const conference = computed(() =>
  career.lastSeason ? getTeam(career.lastSeason.teamId).conference : '',
)

const currentTeam = computed(() =>
  career.player?.teamId ? getTeam(career.player.teamId) : null,
)

const isAmateurPhase = computed(() =>
  ['filiere', 'amateurTeam', 'predraft', 'draft'].includes(career.phase),
)

// « Acte » narratif : donne un fil rouge à la carrière selon l'étape de vie.
const acte = computed(() => {
  if (isAmateurPhase.value) return 'Avant-draft'
  const age = career.player?.age ?? 0
  if (age <= 22) return 'Les débuts'
  if (age <= 31) return 'L’apogée'
  return 'Le vétéran'
})

// Libellé de l'en-tête d'étape.
const etapeLabel = computed(() => {
  const p = career.phase
  if (p === 'training') return 'Intersaison'
  if (p === 'keyGame') return 'Match-clé'
  if (p === 'playoffs') return 'Playoffs'
  return ''
})

const lyceeTier = computed(() => tierForRank(career.lyceeRank ?? 1000))
/** Meilleur showcase auquel le classement national du joueur lui donne accès, s'il y en a un. */
const lyceeShowcase = computed(() => {
  const rang = career.lyceeRank
  if (rang == null) return null
  if (rang <= 30) return SHOWCASES.find((s) => s.id === 'mcdaam') ?? null
  if (rang <= 100) return SHOWCASES.find((s) => s.id === 'hoop-summit') ?? null
  if (rang <= 250) return SHOWCASES.find((s) => s.id === 'iverson-classic') ?? null
  return null
})

/** Palmarès du rival, résumé en pastilles (n'affiche que ce qu'il a réellement gagné). */
const rivalPalmares = computed(() => {
  const a = career.rivalSnapshot?.accolades
  if (!a) return []
  const out: string[] = []
  if (a.titres) out.push(`${a.titres} titre${a.titres > 1 ? 's' : ''} 🏆`)
  if (a.mvp) out.push(`${a.mvp} MVP 👑`)
  if (a.allNBA) out.push(`${a.allNBA} All-NBA`)
  if (a.allStar) out.push(`${a.allStar} All-Star ⭐`)
  return out
})

/** Regroupe les matchs de playoffs par tour, dans l'ordre, pour afficher le score de série. */
const groupedPlayoffGames = computed(() => {
  const games = career.lastSeason?.playoffGames ?? []
  const groups: { roundLabel: string; adversaire: string; victoires: number; defaites: number; games: typeof games }[] = []
  for (const g of games) {
    let group = groups.find((x) => x.roundLabel === g.roundLabel)
    if (!group) {
      group = { roundLabel: g.roundLabel, adversaire: g.adversaire, victoires: 0, defaites: 0, games: [] }
      groups.push(group)
    }
    group.games.push(g)
    if (g.gagne) group.victoires += 1
    else group.defaites += 1
  }
  return groups
})

/** Nombre de séries de playoffs déjà remportées cette saison (une décisive gagnée = une série). */
const playoffRoundsWon = computed(() => new Set(career.playoffGames.filter((g) => g.decisif && g.gagne).map((g) => g.roundLabel)).size)

/** Matchs déjà joués (simulés + décisif) du tour de playoffs en cours, pour un aperçu compact. */
const currentRoundGames = computed(() => {
  const label = PLAYOFF_ROUND_LABELS[career.playoffRound - 1]
  return career.playoffGames.filter((g) => g.roundLabel === label)
})

const playoffResolveLabel = computed(() => {
  const res = career.seriesResult
  if (!res) return 'Continuer →'
  if (res.gagneSerie && career.playoffRound < PLAYOFF_ROUNDS) return 'Tour suivant →'
  return 'Voir le bilan →'
})

/** Matchs de play-in déjà joués, pour un aperçu compact. */
const playInGames = computed(() => career.playoffGames.filter((g) => g.roundLabel.startsWith('Play-in')))

const playInResolveLabel = computed(() => {
  const progress = career.playInProgress
  const outcome = career.keyGameOutcome
  if (!progress || !outcome) return 'Continuer →'
  if (progress.stage === 'premier') {
    if (progress.group === 'haut' && outcome.gagne) return 'Tour suivant →'
    if (progress.group === 'bas' && !outcome.gagne) return 'Voir le bilan →'
    return 'Dernier ticket →'
  }
  return outcome.gagne ? 'Tour suivant →' : 'Voir le bilan →'
})
</script>

<template>
  <div v-if="career.player" class="flex flex-1 flex-col gap-4 py-4">
    <MilestoneCelebration
      v-if="showCelebration"
      :champion="isChampion"
      :items="celebrationItems"
      @dismiss="showCelebration = false"
    />
    <header class="flex items-center justify-between">
      <button class="text-slate-400" @click="router.push('/')">← Menu</button>
      <div class="text-sm text-slate-400">
        <template v-if="isAmateurPhase">Avant-draft · {{ career.player.age }} ans</template>
        <template v-else>
          Saison {{ seasonsPlayed + (career.phase === 'recap' ? 0 : 1) }} ·
          {{ career.player.age }} ans<span v-if="etapeLabel"> · {{ etapeLabel }}</span>
        </template>
      </div>
    </header>

    <StatusBar
      v-if="!isAmateurPhase && career.phase !== 'ended'"
      :player="career.player"
      :role="career.currentRole"
      :traits="career.career?.traits ?? []"
    />

    <!-- PHASE LYCÉE : classement national + choix du circuit AAU -->
    <template v-if="career.phase === 'lycee' && career.lyceeRank != null">
      <div class="panel border-court/40 bg-court/10 p-3 text-center text-sm">
        🏫 Dernière année de lycée — {{ lyceeTier.label }}
      </div>
      <PlayerCard :player="career.player" compact />
      <div class="panel space-y-2 p-4 text-[15px] leading-relaxed text-slate-200">
        <p>
          Classé <b>{{ career.lyceeRank }}<sup>e</sup></b> prospect du pays. {{ lyceeTier.description }}
        </p>
        <p v-if="lyceeShowcase" class="text-sm text-court-light">
          Une invitation au {{ lyceeShowcase.nom }} t’attend en fin de saison.
        </p>
      </div>
      <div class="mt-auto flex flex-col gap-2">
        <button
          v-for="circuit in CIRCUITS_AAU"
          :key="circuit.id"
          class="panel p-4 text-left transition hover:border-court active:scale-[0.99]"
          @click="career.chooseCircuit(circuit.id)"
        >
          <div class="font-semibold text-slate-100">{{ circuit.nom }} <span class="text-xs text-slate-500">· {{ circuit.equipementier }}</span></div>
          <div class="mt-0.5 text-xs leading-snug text-slate-400">{{ circuit.description }}</div>
        </button>
      </div>
    </template>

    <!-- PHASE FILIÈRE : choisir NCAA / EuroLeague / G-League -->
    <template v-else-if="career.phase === 'filiere'">
      <div class="panel border-court/40 bg-court/10 p-3 text-center text-sm">
        🏀 Après le lycée — choisis ta voie vers la draft NBA.
      </div>
      <PlayerCard :player="career.player" compact />
      <div class="mt-auto flex flex-col gap-2">
        <button
          v-for="l in FILIERES"
          :key="l"
          class="panel p-4 text-left transition hover:border-court active:scale-[0.99]"
          @click="career.chooseFiliere(l)"
        >
          <div class="font-semibold text-slate-100">{{ LIGUE_LABELS[l] }}</div>
          <div class="mt-0.5 text-xs leading-snug text-slate-400">{{ FILIERE_DESC[l] }}</div>
        </button>
      </div>
    </template>

    <!-- PHASE ÉQUIPE AMATEUR : choisir une équipe réelle -->
    <template v-else-if="career.phase === 'amateurTeam'">
      <div class="panel border-court/40 bg-court/10 p-3 text-center text-sm">
        Choisis ton équipe en <b>{{ career.filiere ? LIGUE_LABELS[career.filiere] : '' }}</b>.
        Un programme prestigieux booste ta formation et ta cote de draft.
      </div>
      <AmateurTeamPicker :teams="career.amateurChoices" @pick="career.chooseAmateurTeam($event)" />
    </template>

    <!-- PHASE PRÉ-DRAFT (évènements de formation) -->
    <template v-else-if="career.phase === 'predraft' && career.currentEvent">
      <div class="panel border-court/40 bg-court/10 p-3 text-center text-sm">
        🏀 Parcours amateur — encore <b>{{ career.predraftRemaining }}</b> étape(s) avant la draft NBA.
      </div>
      <div v-if="amateurTeam" class="flex items-center justify-center gap-2 text-sm text-slate-400">
        <AmateurBadge :team="amateurTeam" show-name />
      </div>
      <PlayerCard :player="career.player" compact />
      <Transition name="scene" mode="out-in">
        <div v-if="career.eventOutcome" key="outcome" class="flex flex-1 flex-col gap-4">
          <EventOutcomeCard :outcome="career.eventOutcome" />
          <button class="btn-primary mt-auto" @click="career.resolvePredraft()">Continuer →</button>
        </div>
        <div v-else key="choices" class="flex flex-1 flex-col gap-3">
          <EventScene :event="career.currentEvent" :acte="acte" />
          <div class="mt-auto flex flex-col gap-2">
            <ChoiceButton
              v-for="(c, i) in career.currentEvent.choices"
              :key="i"
              :label="c.label"
              :effects="c.effects"
              @click="career.choosePredraft(i)"
            />
          </div>
        </div>
      </Transition>
    </template>

    <!-- PHASE DRAFT (jouable) -->
    <template v-else-if="career.phase === 'draft'">
      <PlayerCard :player="career.player" compact />
      <DraftScene
        :projection="career.draftProjection"
        :draft-info="career.draftInfo"
        @reveal="career.revealDraft()"
        @confirm="career.confirmDraft()"
      />
    </template>

    <!-- PHASE ENTRAÎNEMENT -->
    <template v-else-if="career.phase === 'training'">
      <div
        v-if="showDraft && draft"
        class="panel border-court/40 bg-court/10 p-3 text-center text-sm"
      >
        🎉 Drafté en <b>{{ draft.rang }}<sup>e</sup> position</b> par les <b>{{ draft.teamName }}</b>.
      </div>
      <PlayerCard :player="career.player" compact />
      <RoleBanner
        v-if="career.currentRole"
        :role="career.currentRole"
        :team-id="career.player.teamId"
      />
      <TrainingScene
        :player="career.player"
        :summary="career.trainingSummary"
        @apply="career.applyTrainingChoice($event.programId, $event.allocations)"
        @continue="career.advanceFromTraining()"
      />
    </template>

    <!-- PHASE ÉVÈNEMENT -->
    <template v-else-if="career.phase === 'event' && career.currentEvent">
      <PlayerCard :player="career.player" compact />
      <Transition name="scene" mode="out-in">
        <div v-if="career.eventOutcome" key="outcome" class="flex flex-1 flex-col gap-4">
          <EventOutcomeCard :outcome="career.eventOutcome" />
          <button class="btn-primary mt-auto" @click="career.advanceToKeyGame()">Vers le match-clé →</button>
        </div>
        <div v-else key="choices" class="flex flex-1 flex-col gap-3">
          <EventScene :event="career.currentEvent" :acte="acte" />
          <div class="mt-auto flex flex-col gap-2">
            <ChoiceButton
              v-for="(c, i) in career.currentEvent.choices"
              :key="i"
              :label="c.label"
              :effects="c.effects"
              @click="career.chooseEvent(i)"
            />
          </div>
        </div>
      </Transition>
    </template>

    <!-- PHASE MATCH-CLÉ -->
    <template v-else-if="career.phase === 'keyGame' && career.keyGameScenario">
      <PlayerCard :player="career.player" compact />
      <KeyGameScene
        :scenario="career.keyGameScenario"
        :moment-outcome="career.keyGameMomentResult"
        :outcome="career.keyGameOutcome"
        @choose="career.chooseKeyGame($event)"
        @advance-moment="career.advanceKeyGameMoment()"
        @resolve="career.resolveSeason()"
      />
    </template>

    <!-- PHASE PLAY-IN -->
    <template v-else-if="career.phase === 'playin' && career.keyGameScenario">
      <div class="panel border-court/40 bg-court/10 space-y-2 p-3 text-sm">
        <div class="text-center">
          🎟️ Play-in ·
          {{ career.playInProgress?.stage === 'elimination' ? 'Dernier ticket' : 'Qualification directe' }}
        </div>
        <div v-if="playInGames.length" class="flex items-center justify-center gap-1.5 border-t border-line pt-2 text-xs">
          <span
            v-for="(g, i) in playInGames"
            :key="g.roundLabel"
            class="rounded-full px-2 py-0.5 font-semibold"
            :class="g.gagne ? 'bg-emerald-400/15 text-emerald-300' : 'bg-red-500/15 text-red-300'"
            >M{{ i + 1 }}</span
          >
        </div>
      </div>
      <PlayerCard :player="career.player" compact />
      <KeyGameScene
        :scenario="career.keyGameScenario"
        :moment-outcome="career.keyGameMomentResult"
        :outcome="career.keyGameOutcome"
        label="Play-in"
        icon="🎟️"
        :resolve-label="playInResolveLabel"
        @choose="career.chooseKeyGame($event)"
        @advance-moment="career.advanceKeyGameMoment()"
        @resolve="career.continuePlayIn()"
      />
    </template>

    <!-- PHASE PLAYOFFS -->
    <template v-else-if="career.phase === 'playoffs' && career.keyGameScenario">
      <div class="panel border-court/40 bg-court/10 space-y-2 p-3 text-sm">
        <div class="text-center">
          🏆 Playoffs · {{ PLAYOFF_ROUND_LABELS[career.playoffRound - 1] }}
          <span v-if="career.playoffGames.length" class="text-slate-400">
            · {{ playoffRoundsWon }} série(s) remportée(s)
          </span>
        </div>
        <div v-if="career.playInRecit.length" class="space-y-0.5 border-t border-line pt-2 text-xs text-slate-400">
          <div v-for="(l, i) in career.playInRecit" :key="i">{{ l }}</div>
        </div>
        <div v-if="currentRoundGames.length" class="flex items-center justify-center gap-1.5 border-t border-line pt-2 text-xs">
          <span
            v-for="g in currentRoundGames"
            :key="g.numero"
            class="rounded-full px-2 py-0.5 font-semibold"
            :class="g.gagne ? 'bg-emerald-400/15 text-emerald-300' : 'bg-red-500/15 text-red-300'"
            >M{{ g.numero }}</span
          >
        </div>
      </div>
      <PlayerCard :player="career.player" compact />
      <KeyGameScene
        :scenario="career.keyGameScenario"
        :moment-outcome="career.keyGameMomentResult"
        :outcome="career.keyGameOutcome"
        :series-result="career.seriesResult"
        label="Playoffs"
        icon="🏆"
        :resolve-label="playoffResolveLabel"
        @choose="career.chooseKeyGame($event)"
        @advance-moment="career.advanceKeyGameMoment()"
        @resolve="career.continuePlayoffs()"
      />
    </template>

    <!-- PHASE RÉCAP -->
    <template v-else-if="career.phase === 'recap' && career.lastSeason">
      <div v-if="career.resultText" class="panel p-4 text-[15px] leading-relaxed text-slate-200">
        {{ career.resultText }}
      </div>

      <NewsFeed :items="career.leagueNews" />

      <div
        v-for="m in career.milestones"
        :key="m"
        class="panel border-amber-400/40 bg-amber-400/10 p-3 text-center text-sm font-semibold text-amber-300"
      >
        {{ m }}
      </div>

      <div class="panel space-y-3 p-4">
        <div class="flex items-center justify-between">
          <div class="text-sm font-semibold">
            Bilan {{ recapTeamName(career.lastSeason.teamId) }}
          </div>
          <div class="text-sm tabular-nums text-slate-400">
            {{ career.lastSeason.victoires }}–{{ career.lastSeason.defaites }}
          </div>
        </div>
        <div class="h-1.5 overflow-hidden rounded-full bg-line">
          <div
            class="h-full rounded-full bg-court-light"
            :style="{ width: `${Math.round((career.lastSeason.victoires / 82) * 100)}%` }"
          />
        </div>
        <StatLine :stats="career.lastSeason.stats" />
        <div class="flex items-center justify-between text-xs text-slate-400">
          <span>{{ career.lastSeason.stats.fgPct }}% aux tirs · {{ career.lastSeason.stats.tpPct }}% à 3pts</span>
          <span
            class="rounded-full px-2 py-0.5 font-semibold"
            :class="
              career.lastSeason.playoffs === 'Champion'
                ? 'bg-amber-400/15 text-amber-300'
                : career.lastSeason.playoffs === 'Aucun'
                  ? 'text-slate-400'
                  : 'bg-court/15 text-court-light'
            "
          >{{ career.lastSeason.playoffs === 'Aucun' ? 'Pas de playoffs' : career.lastSeason.playoffs === 'Champion' ? '🏆 Champion NBA' : career.lastSeason.playoffs }}</span>
        </div>

        <!-- Parcours des playoffs, série par série -->
        <div
          v-if="groupedPlayoffGames.length"
          class="space-y-2.5 border-t border-line pt-3"
        >
          <div class="text-xs font-semibold text-slate-400">Parcours en playoffs</div>
          <div v-for="group in groupedPlayoffGames" :key="group.roundLabel" class="space-y-1">
            <div class="flex items-center justify-between text-xs font-semibold">
              <span>{{ group.roundLabel }} vs {{ group.adversaire }}</span>
              <span :class="group.victoires > group.defaites ? 'text-emerald-400' : 'text-red-400'">
                {{ group.victoires }}-{{ group.defaites }}
              </span>
            </div>
            <div
              v-for="(g, i) in group.games"
              :key="i"
              class="flex items-center justify-between pl-2 text-[11px]"
              :class="g.decisif ? 'text-slate-200' : 'text-slate-500'"
            >
              <span class="flex items-center gap-1.5">
                <span>{{ g.gagne ? '✅' : '❌' }}</span>
                <span>Match {{ g.numero }}<template v-if="g.decisif"> · décisif</template></span>
              </span>
              <span>{{ g.resultat }} · {{ g.ligne }}</span>
            </div>
          </div>
        </div>

        <!-- Play-in, si le joueur y est passé -->
        <div
          v-if="career.lastSeason.playInRecit?.length"
          class="space-y-0.5 border-t border-line pt-3 text-[11px] text-slate-500"
        >
          <div v-for="(l, i) in career.lastSeason.playInRecit" :key="i">{{ l }}</div>
        </div>

        <!-- Match-clé de la saison -->
        <div
          v-if="career.lastSeason.keyGame"
          class="flex items-center justify-between border-t border-line pt-3 text-xs"
        >
          <span class="text-slate-500">Match-clé vs {{ career.lastSeason.keyGame.adversaire }}</span>
          <span class="font-semibold">{{ career.lastSeason.keyGame.resultat }} · {{ career.lastSeason.keyGame.ligne }}</span>
        </div>

        <div class="flex items-center justify-between border-t border-line pt-3 text-xs">
          <span class="text-slate-500">Conférence {{ conference }}</span>
          <span class="font-semibold tabular-nums">{{ career.lastSeason.rangConf }}<sup>e</sup></span>
        </div>
        <div v-if="career.lastSeason.role" class="flex items-center justify-between text-xs">
          <span class="text-slate-500">Rôle tenu</span>
          <span class="font-semibold">
            {{ career.lastSeason.role }} · {{ career.lastSeason.stats.minutes }} min
          </span>
        </div>

        <div
          v-if="career.careerAverages"
          class="flex items-center justify-between border-t border-line pt-3 text-xs text-slate-400"
        >
          <span>Carrière ({{ career.careerAverages.matchs }} matchs)</span>
          <span class="tabular-nums">
            {{ career.careerAverages.pts }} pts · {{ career.careerAverages.reb }} reb ·
            {{ career.careerAverages.ast }} pd
          </span>
        </div>

        <div v-if="career.lastSeason.trophies.length" class="flex flex-wrap gap-1.5">
          <span
            v-for="t in career.lastSeason.trophies"
            :key="t"
            class="rounded-full bg-court/20 px-2.5 py-0.5 text-xs font-semibold text-court-light"
            >🏆 {{ t }}</span
          >
        </div>
      </div>

      <div v-if="career.blessure" class="panel border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
        🩹 {{ career.blessure }}
      </div>

      <!-- Changement de statut dans la rotation pour la saison à venir -->
      <div
        v-if="career.roleChange"
        class="panel p-3 text-sm"
        :class="
          career.roleChange.promotion
            ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200'
            : 'border-amber-400/30 bg-amber-400/10 text-amber-200'
        "
      >
        {{ career.roleChange.promotion ? '📈' : '📉' }}
        <b>{{ career.roleChange.avant }}</b> → <b>{{ career.roleChange.apres }}</b>
        <span class="text-xs opacity-80">
          — {{ career.roleChange.promotion ? 'le coach te donne les clés.' : 'ton temps de jeu se réduit.' }}
        </span>
      </div>

      <!-- Courses individuelles : qui est devant, nommément -->
      <div v-if="career.seasonRaces" class="panel space-y-3 p-4">
        <div class="text-sm font-semibold">Les courses de la saison</div>
        <RaceBoard
          titre="Course au MVP"
          icone="👑"
          :classement="career.seasonRaces.mvp"
          :rang="career.lastSeason.mvpRank ?? 0"
        />
        <div class="border-t border-line pt-3">
          <RaceBoard
            titre="Défenseur de l’année"
            icone="🛡️"
            :classement="career.seasonRaces.dpoy"
            :rang="career.lastSeason.dpoyRank ?? 0"
          />
        </div>
        <div v-if="career.seasonRaces.roy" class="border-t border-line pt-3">
          <RaceBoard
            titre="Rookie de l’année"
            icone="🌱"
            :classement="career.seasonRaces.roy"
            :rang="career.lastSeason.royRank ?? 0"
          />
        </div>
      </div>

      <!-- Comparaison au rival de promotion -->
      <div v-if="career.rivalSnapshot" class="panel space-y-2 p-4">
        <div class="flex items-center justify-between">
          <span class="text-sm font-semibold">⚔️ Ton rival de draft</span>
          <span
            class="rounded-full px-2 py-0.5 text-[11px] font-semibold"
            :class="
              career.rivalSnapshot.ecartPts >= 0
                ? 'bg-emerald-400/15 text-emerald-300'
                : 'bg-red-500/15 text-red-300'
            "
          >
            {{ career.rivalSnapshot.ecartPts >= 0 ? '+' : '' }}{{ career.rivalSnapshot.ecartPts }} pts
          </span>
        </div>
        <div class="flex items-center gap-2 text-sm">
          <TeamBadge :team-id="career.rivalSnapshot.teamId" size="sm" />
          <span class="font-semibold">{{ career.rivalSnapshot.nom }}</span>
          <span class="text-xs text-slate-500">({{ career.rivalSnapshot.ovr }})</span>
        </div>
        <div class="text-xs text-slate-400">{{ career.rivalSnapshot.ligne }}</div>
        <div
          v-if="rivalPalmares.length"
          class="flex flex-wrap gap-1.5 border-t border-line pt-2 text-[11px] text-slate-400"
        >
          <span v-for="p in rivalPalmares" :key="p" class="rounded-full bg-line px-2 py-0.5">{{ p }}</span>
        </div>
      </div>

      <!-- Progression des attributs -->
      <div class="panel overflow-hidden">
        <button
          class="flex w-full items-center justify-between p-3 text-sm font-semibold"
          @click="showProgress = !showProgress"
        >
          <span>Attributs & progression</span>
          <span class="text-slate-500">{{ showProgress ? '▲' : '▼' }}</span>
        </button>
        <div v-if="showProgress" class="border-t border-line">
          <PlayerCard :player="career.player" :deltas="career.attrDeltas" :traits="career.career?.traits" />
        </div>
      </div>

      <!-- Records NBA -->
      <div v-if="career.career" class="panel overflow-hidden">
        <button
          class="flex w-full items-center justify-between p-3 text-sm font-semibold"
          @click="showRecords = !showRecords"
        >
          <span>Records NBA à battre 🐐</span>
          <span class="text-slate-500">{{ showRecords ? '▲' : '▼' }}</span>
        </button>
        <div v-if="showRecords" class="border-t border-line p-3">
          <RecordsBoard :career="career.career" />
        </div>
      </div>

      <!-- Historique de carrière -->
      <div v-if="seasonsPlayed > 0" class="panel overflow-hidden">
        <button
          class="flex w-full items-center justify-between p-3 text-sm font-semibold"
          @click="showHistory = !showHistory"
        >
          <span>Historique de carrière ({{ seasonsPlayed }})</span>
          <span class="text-slate-500">{{ showHistory ? '▲' : '▼' }}</span>
        </button>
        <div v-if="showHistory" class="border-t border-line p-2">
          <CareerHistory :saisons="career.career!.saisons" />
        </div>
      </div>

      <button class="btn-primary mt-auto" @click="career.continueFromRecap()">Continuer →</button>
    </template>

    <!-- PHASE SÉLECTION NATIONALE -->
    <template v-else-if="career.phase === 'national' && career.nationalInvite">
      <PlayerCard :player="career.player" compact />
      <Transition name="scene" mode="out-in">
        <div v-if="career.nationalResult" key="result" class="flex flex-1 flex-col gap-4">
          <div
            class="panel space-y-2 p-5 text-center"
            :class="career.nationalResult.medaille ? 'border-amber-400/40 bg-amber-400/10' : ''"
          >
            <div class="text-3xl">
              {{ career.nationalResult.medaille === 'Or' ? '🥇' : career.nationalResult.medaille === 'Argent' ? '🥈' : career.nationalResult.medaille === 'Bronze' ? '🥉' : '🏀' }}
            </div>
            <p class="text-sm leading-relaxed text-slate-200">{{ career.nationalResult.recit }}</p>
          </div>
          <button class="btn-primary mt-auto" @click="career.continueFromNational()">Continuer →</button>
        </div>
        <div v-else key="choice" class="flex flex-1 flex-col gap-3">
          <div class="panel space-y-2 p-4">
            <div class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-court-light">
              <span>{{ career.nationalInvite.team.drapeau }}</span> Sélection nationale
            </div>
            <h2 class="text-lg font-bold leading-snug">
              {{ career.nationalInvite.competition.nom }} {{ career.nationalInvite.competition.annee }}
            </h2>
            <p class="text-[15px] leading-relaxed text-slate-200">
              Ta cote te vaut une place chez {{ career.nationalInvite.team.pays }}. Représenter ton pays
              coûtera un peu de fraîcheur avant la reprise, mais une médaille rejaillirait bien au-delà du terrain.
            </p>
          </div>
          <div class="mt-auto flex flex-col gap-2">
            <ChoiceButton label="Représenter mon pays 🌍" @click="career.acceptNational()" />
            <ChoiceButton label="Rester en préparation" @click="career.declineNational()" />
          </div>
        </div>
      </Transition>
    </template>

    <!-- PHASE OFFRES -->
    <template v-else-if="career.phase === 'offers'">
      <div class="panel p-4">
        <div class="text-sm font-semibold">Fin de contrat — marché des transferts</div>
        <p class="mt-1 text-xs text-slate-400">Choisis ta prochaine destination.</p>
        <div v-if="currentTeam" class="mt-2 flex items-center justify-between border-t border-line pt-2 text-xs">
          <span class="text-slate-500">Équipe actuelle</span>
          <TeamBadge :team-id="currentTeam.id" size="sm" />
        </div>
      </div>
      <div class="flex flex-col gap-2">
        <button
          v-for="(o, i) in career.offers"
          :key="i"
          class="panel p-4 text-left transition hover:border-court"
          :class="currentTeam && o.team.id === currentTeam.id ? 'border-court/50' : ''"
          @click="career.acceptOffer(i)"
        >
          <div class="flex items-center justify-between">
            <div>
              <div class="flex items-center gap-2 font-semibold">
                {{ o.team.ville }} {{ o.team.nom }}
                <span
                  v-if="currentTeam && o.team.id === currentTeam.id"
                  class="rounded-full bg-court/20 px-2 py-0.5 text-[10px] font-semibold text-court-light"
                  >Actuelle</span
                >
              </div>
              <div class="text-xs text-slate-400">{{ o.argument }}</div>
            </div>
            <div class="text-right">
              <div class="font-bold tabular-nums text-court-light">{{ o.salaireParAn }}M$/an</div>
              <div class="text-xs text-slate-500">{{ o.annees }} ans · {{ o.total }}M$</div>
            </div>
          </div>
          <div class="mt-3 flex items-center gap-2 text-[11px]">
            <span
              class="rounded-full px-2 py-0.5 font-semibold"
              :class="{
                'bg-emerald-400/15 text-emerald-300': o.statut === 'Contender',
                'bg-amber-400/15 text-amber-300': o.statut === 'Playoffs',
                'bg-slate-500/15 text-slate-300': o.statut === 'Reconstruction',
              }"
              >{{ o.statut }}</span
            >
            <span class="text-slate-500">Force</span>
            <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
              <div class="h-full rounded-full bg-court-light" :style="{ width: `${o.team.force}%` }" />
            </div>
            <span class="tabular-nums text-slate-400">{{ o.team.force }}</span>
          </div>
        </button>
      </div>
      <button
        v-if="career.canRetire"
        class="btn-ghost mt-auto text-slate-400"
        @click="career.retire()"
      >
        Prendre ma retraite 🎓
      </button>
    </template>
  </div>
</template>

<style scoped>
/* Transition douce entre l'écran de choix et l'écran de conséquence. */
.scene-enter-active,
.scene-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}
.scene-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.scene-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
