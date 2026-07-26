<script setup lang="ts">
import type { AmateurTeam } from '../game/types'
import AmateurBadge from './AmateurBadge.vue'

// Sélection d'une équipe amateur réelle : chaque carte affiche le prestige du programme.
defineProps<{ teams: AmateurTeam[] }>()
const emit = defineEmits<{ (e: 'pick', id: string): void }>()

function prestigeLabel(p: number): string {
  if (p >= 90) return 'Élite'
  if (p >= 82) return 'Grand programme'
  if (p >= 72) return 'Solide'
  return 'Formateur'
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <button
      v-for="team in teams"
      :key="team.id"
      class="panel p-4 text-left transition hover:border-court active:scale-[0.99]"
      @click="emit('pick', team.id)"
    >
      <div class="flex items-center justify-between gap-3">
        <AmateurBadge :team="team" show-name />
        <div class="text-right">
          <div class="text-xs font-semibold text-court-light">{{ prestigeLabel(team.prestige) }}</div>
          <div class="text-[11px] text-slate-500">{{ team.lieu }}</div>
        </div>
      </div>
      <div class="mt-3 flex items-center gap-2 text-[11px]">
        <span class="text-slate-500">Prestige</span>
        <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
          <div class="h-full rounded-full bg-court-light" :style="{ width: `${team.prestige}%` }" />
        </div>
        <span class="tabular-nums text-slate-400">{{ team.prestige }}</span>
      </div>
    </button>
  </div>
</template>
