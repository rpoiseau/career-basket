<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCareerStore } from '../stores/career'
import { isHallOfFame, legendTitle } from '../game/awards'
import { BADGES, evaluateBadgeTiers } from '../game/badges'
import { MEDAILLE_ICONES } from '../data/nationalTeams'
import { TRAITS } from '../game/traits'
import CareerHistory from '../components/CareerHistory.vue'
import RecordsBoard from '../components/RecordsBoard.vue'
import BadgeIcon from '../components/BadgeIcon.vue'

const router = useRouter()
const career = useCareerStore()

onMounted(() => {
  if (!career.career) {
    career.loadFromStorage()
    if (!career.career) router.replace('/')
  }
})

const c = computed(() => career.career)
const hof = computed(() => (c.value ? isHallOfFame(c.value) : false))
const titre = computed(() => (c.value ? legendTitle(c.value.legendScore, hof.value) : ''))
const newBadgeInfos = computed(() => BADGES.filter((b) => career.newBadges.includes(b.id)))
const badgeTiers = computed(() => (c.value ? evaluateBadgeTiers(c.value) : {}))
const traitInfos = computed(() => TRAITS.filter((t) => c.value?.traits.includes(t.id)))
const moyennes = computed(() => {
  if (!c.value) return null
  const matchs = c.value.saisons.reduce((s, r) => s + r.stats.matchs, 0)
  if (matchs === 0) return null
  return {
    pts: Math.round((c.value.cumul.pts / matchs) * 10) / 10,
    reb: Math.round((c.value.cumul.reb / matchs) * 10) / 10,
    ast: Math.round((c.value.cumul.ast / matchs) * 10) / 10,
  }
})

// Meilleure saison (par overall) pour la mettre en avant.
const bestSeason = computed(() => {
  if (!c.value) return null
  return [...c.value.saisons].sort((a, b) => b.overall - a.overall)[0] ?? null
})

function newCareer() {
  career.reset()
  router.push('/create')
}
</script>

<template>
  <div v-if="c" class="flex flex-1 flex-col gap-4 py-6">
    <div class="text-center">
      <div class="text-5xl">{{ hof ? '🏛️' : '🎓' }}</div>
      <h2 class="mt-2 text-2xl font-black">{{ c.player.prenom }} {{ c.player.nom }}</h2>
      <p class="text-court-light font-semibold">{{ titre }}</p>
      <p class="text-sm text-slate-400">
        {{ c.saisons.length }} saisons · retraite à {{ c.player.age }} ans
      </p>
    </div>

    <div class="panel p-5 text-center">
      <div class="text-xs uppercase tracking-wide text-slate-500">Score de légende</div>
      <div class="text-5xl font-black tabular-nums text-court-light">{{ c.legendScore }}</div>
      <div v-if="hof" class="mt-1 text-sm font-semibold text-emerald-400">Intronisé au Hall of Fame</div>
    </div>

    <div v-if="newBadgeInfos.length" class="panel border-amber-400/40 bg-amber-400/10 p-3">
      <div class="mb-2 text-center text-sm font-semibold text-amber-300">
        🎖️ Nouveau{{ newBadgeInfos.length > 1 ? 'x' : '' }} badge{{ newBadgeInfos.length > 1 ? 's' : '' }} débloqué{{ newBadgeInfos.length > 1 ? 's' : '' }}
      </div>
      <div class="flex flex-wrap justify-center gap-2">
        <BadgeIcon
          v-for="b in newBadgeInfos"
          :key="b.id"
          :badge-id="b.id"
          :unlocked="true"
          :level="badgeTiers[b.id]"
        />
      </div>
    </div>

    <div v-if="c.medailles.length" class="panel p-3 text-center">
      <div class="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">Palmarès international</div>
      <div class="flex flex-wrap justify-center gap-2 text-xs">
        <span v-for="(m, i) in c.medailles" :key="i" class="rounded-full bg-line px-2.5 py-1 font-semibold">
          {{ MEDAILLE_ICONES[m.medaille] }} {{ m.competition }} {{ m.annee }}
        </span>
      </div>
    </div>

    <div v-if="traitInfos.length" class="panel p-3 text-center">
      <div class="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">Personnalité</div>
      <div class="flex flex-wrap justify-center gap-2 text-xs">
        <span
          v-for="t in traitInfos"
          :key="t.id"
          class="rounded-full bg-court/15 px-2.5 py-1 font-semibold text-court-light"
          :title="t.description"
        >
          {{ t.icone }} {{ t.label }}
        </span>
      </div>
    </div>

    <div v-if="moyennes" class="grid grid-cols-3 gap-2 text-center">
      <div class="panel py-3">
        <div class="text-lg font-bold tabular-nums">{{ moyennes.pts }}</div>
        <div class="text-xs text-slate-500">pts/match</div>
      </div>
      <div class="panel py-3">
        <div class="text-lg font-bold tabular-nums">{{ moyennes.reb }}</div>
        <div class="text-xs text-slate-500">reb/match</div>
      </div>
      <div class="panel py-3">
        <div class="text-lg font-bold tabular-nums">{{ moyennes.ast }}</div>
        <div class="text-xs text-slate-500">pd/match</div>
      </div>
    </div>

    <div class="grid grid-cols-3 gap-2 text-center">
      <div class="panel py-3">
        <div class="text-xl font-bold tabular-nums">{{ c.cumul.titres }}</div>
        <div class="text-xs text-slate-500">Titres</div>
      </div>
      <div class="panel py-3">
        <div class="text-xl font-bold tabular-nums">{{ c.cumul.mvp }}</div>
        <div class="text-xs text-slate-500">MVP</div>
      </div>
      <div class="panel py-3">
        <div class="text-xl font-bold tabular-nums">{{ c.cumul.allStar }}</div>
        <div class="text-xs text-slate-500">All-Star</div>
      </div>
    </div>

    <div class="grid grid-cols-3 gap-2 text-center">
      <div class="panel py-3">
        <div class="text-lg font-bold tabular-nums">{{ c.cumul.pts.toLocaleString('fr') }}</div>
        <div class="text-xs text-slate-500">Points</div>
      </div>
      <div class="panel py-3">
        <div class="text-lg font-bold tabular-nums">{{ c.cumul.reb.toLocaleString('fr') }}</div>
        <div class="text-xs text-slate-500">Rebonds</div>
      </div>
      <div class="panel py-3">
        <div class="text-lg font-bold tabular-nums">{{ c.cumul.ast.toLocaleString('fr') }}</div>
        <div class="text-xs text-slate-500">Passes</div>
      </div>
    </div>

    <div v-if="bestSeason" class="panel p-4 text-sm">
      <div class="mb-1 font-semibold">Saison référence ({{ bestSeason.age }} ans)</div>
      <div class="text-slate-400">
        {{ bestSeason.stats.pts }} pts · {{ bestSeason.stats.reb }} reb · {{ bestSeason.stats.ast }} pd —
        overall {{ bestSeason.overall }}
      </div>
    </div>

    <div class="panel p-3 text-xs">
      <div class="flex items-center justify-between">
        <span class="text-slate-500">Meilleure saison (pts/match)</span>
        <span class="font-semibold tabular-nums">{{ c.careerHighs.ptsSaison }}</span>
      </div>
      <div class="mt-1.5 flex items-center justify-between">
        <span class="text-slate-500">Meilleur match (pts)</span>
        <span class="font-semibold tabular-nums">{{ c.careerHighs.ptsMatch }}</span>
      </div>
      <div v-if="c.draftRang" class="mt-1.5 flex items-center justify-between">
        <span class="text-slate-500">Draft</span>
        <span class="font-semibold">{{ c.draftRang }}<sup>e</sup> choix</span>
      </div>
      <div v-if="c.blessuresSubies" class="mt-1.5 flex items-center justify-between">
        <span class="text-slate-500">Blessures surmontées</span>
        <span class="font-semibold tabular-nums">{{ c.blessuresSubies }}</span>
      </div>
    </div>

    <div class="panel p-3">
      <div class="mb-2 px-1 text-sm font-semibold">Records NBA 🐐</div>
      <RecordsBoard :career="c" />
    </div>

    <div v-if="c.saisons.length" class="panel p-3">
      <div class="mb-2 px-1 text-sm font-semibold">Carrière saison par saison</div>
      <CareerHistory :saisons="c.saisons" />
    </div>

    <div class="mt-auto flex flex-col gap-2">
      <button class="btn-primary" @click="newCareer">Nouvelle carrière</button>
      <button class="btn-ghost" @click="router.push('/pantheon')">Voir le panthéon</button>
    </div>
  </div>
</template>
