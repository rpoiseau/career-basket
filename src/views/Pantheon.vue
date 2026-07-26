<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useMetaStore } from '../stores/meta'
import { POSTE_LABELS } from '../game/creation'
import { BADGES } from '../game/badges'
import BadgeIcon from '../components/BadgeIcon.vue'

const router = useRouter()
const meta = useMetaStore()

const expanded = ref<string | null>(null)
function toggle(id: string) {
  expanded.value = expanded.value === id ? null : id
}

function confirmClear() {
  if (confirm('Effacer tout le panthéon ?')) meta.clear()
}
</script>

<template>
  <div class="flex flex-1 flex-col gap-4 py-4">
    <header class="flex items-center justify-between">
      <button class="text-slate-400" @click="router.push('/')">← Menu</button>
      <button v-if="meta.pantheon.length" class="text-xs text-slate-500" @click="confirmClear">
        Tout effacer
      </button>
    </header>

    <h2 class="text-2xl font-bold">🏛️ Panthéon</h2>

    <div class="panel overflow-hidden">
      <div class="p-3 text-sm font-semibold">
        Badges ({{ meta.unlockedBadges.length }}/{{ BADGES.length }})
      </div>
      <div class="grid grid-cols-4 gap-1.5 border-t border-line p-2 sm:grid-cols-5">
        <BadgeIcon
          v-for="b in BADGES"
          :key="b.id"
          :badge-id="b.id"
          :unlocked="meta.unlockedBadges.includes(b.id)"
          :level="meta.badgeTiers[b.id]"
        />
      </div>
    </div>

    <p v-if="!meta.pantheon.length" class="text-slate-400">
      Aucune carrière terminée pour l’instant. Mène un joueur jusqu’à la retraite pour l’inscrire ici.
    </p>

    <ol v-else class="flex flex-col gap-2">
      <li v-for="(e, i) in meta.pantheon" :key="e.id" class="panel overflow-hidden">
        <button class="flex w-full items-center gap-3 p-3 text-left" @click="toggle(e.id)">
          <div class="w-6 shrink-0 text-center text-lg font-black text-slate-600">{{ i + 1 }}</div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <span class="truncate font-semibold">{{ e.nomComplet }}</span>
              <span v-if="e.hallOfFame" title="Hall of Fame">🏛️</span>
            </div>
            <div class="truncate text-xs text-slate-400">
              {{ POSTE_LABELS[e.poste] }} · {{ e.saisonsJouees }} saisons · {{ e.resume }}
            </div>
            <div class="mt-0.5 text-xs text-slate-500">
              {{ e.titres }} titres · {{ e.mvp }} MVP · {{ e.allStar }} All-Star
            </div>
          </div>
          <div class="shrink-0 text-right">
            <div class="font-bold tabular-nums text-court-light">{{ e.legendScore }}</div>
            <div class="text-[10px] text-slate-500">légende</div>
          </div>
        </button>

        <div v-if="expanded === e.id" class="space-y-3 border-t border-line p-3 text-xs">
          <div class="grid grid-cols-3 gap-2 text-center">
            <div>
              <div class="font-bold tabular-nums text-slate-200">{{ e.moyennes.pts }}</div>
              <div class="text-slate-500">pts/match</div>
            </div>
            <div>
              <div class="font-bold tabular-nums text-slate-200">{{ e.moyennes.reb }}</div>
              <div class="text-slate-500">reb/match</div>
            </div>
            <div>
              <div class="font-bold tabular-nums text-slate-200">{{ e.moyennes.ast }}</div>
              <div class="text-slate-500">pd/match</div>
            </div>
          </div>
          <div class="flex items-center justify-between text-slate-400">
            <span>Cumuls</span>
            <span class="tabular-nums text-slate-200">
              {{ e.cumul.pts.toLocaleString('fr') }} pts ·
              {{ e.cumul.reb.toLocaleString('fr') }} reb ·
              {{ e.cumul.ast.toLocaleString('fr') }} pd
            </span>
          </div>
          <div class="flex items-center justify-between text-slate-400">
            <span>Records personnels</span>
            <span class="tabular-nums text-slate-200">
              {{ e.careerHighs.ptsSaison }} pts/m (saison) · {{ e.careerHighs.ptsMatch }} pts (match)
            </span>
          </div>
          <div v-if="e.draftRang" class="flex items-center justify-between text-slate-400">
            <span>Draft</span>
            <span class="text-slate-200">{{ e.draftRang }}<sup>e</sup> choix</span>
          </div>
          <div v-if="e.blessuresSubies" class="flex items-center justify-between text-slate-400">
            <span>Blessures surmontées</span>
            <span class="text-slate-200">{{ e.blessuresSubies }}</span>
          </div>
          <div v-if="e.equipes.length" class="text-slate-400">
            <span>Franchises : </span>
            <span class="text-slate-200">{{ e.equipes.join(', ') }}</span>
          </div>
          <div v-if="e.badges.length" class="flex flex-wrap gap-1.5 border-t border-line pt-2">
            <BadgeIcon
              v-for="id in e.badges"
              :key="id"
              :badge-id="id"
              :unlocked="true"
              :level="e.badgeTiers?.[id]"
            />
          </div>
        </div>
      </li>
    </ol>
  </div>
</template>
