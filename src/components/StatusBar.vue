<script setup lang="ts">
import { computed } from 'vue'
import type { Player } from '../game/types'
import type { RoleContext } from '../game/role'
import { ROLE_LABELS } from '../game/role'
import { TRAITS } from '../game/traits'

// Barre de statut permanente : ce qui décide de la production et des probabilités du
// jeu (forme, rôle, alchimie, statut public, traits) reste visible en toutes
// circonstances — plus besoin de dérouler une fiche pour savoir où on en est.
const props = defineProps<{ player: Player; role: RoleContext | null; traits: string[] }>()

const santeColor = computed(() => {
  if (props.player.sante >= 80) return 'text-emerald-400'
  if (props.player.sante >= 55) return 'text-amber-400'
  return 'text-red-400'
})

const alchimieColor = computed(() => {
  if (props.player.alchimie >= 65) return 'text-emerald-400'
  if (props.player.alchimie >= 40) return 'text-amber-400'
  return 'text-red-400'
})

const standingMoyen = computed(() => {
  const s = props.player.standing
  return Math.round((s.medias + s.direction + s.fans) / 3)
})
</script>

<template>
  <div class="panel flex items-center gap-3 overflow-x-auto px-3 py-2 text-[11px]">
    <span class="flex shrink-0 items-center gap-1" title="Forme">
      <span>❤️</span>
      <span class="font-semibold tabular-nums" :class="santeColor">{{ player.sante }}</span>
    </span>

    <span v-if="role" class="flex shrink-0 items-center gap-1" :title="ROLE_LABELS[role.role]">
      <span>🏀</span>
      <span class="font-semibold text-slate-200">{{ role.minutes }} min</span>
      <span class="text-slate-500">· {{ ROLE_LABELS[role.role] }}</span>
    </span>

    <span class="flex shrink-0 items-center gap-1" title="Alchimie avec le vestiaire">
      <span>🤝</span>
      <span class="font-semibold tabular-nums" :class="alchimieColor">{{ player.alchimie }}</span>
    </span>

    <span class="flex shrink-0 items-center gap-1" title="Statut public (médias, direction, fans)">
      <span>⭐</span>
      <span class="font-semibold tabular-nums text-slate-200">{{ standingMoyen }}</span>
    </span>

    <span v-if="player.matchsReportes > 0" class="flex shrink-0 items-center gap-1 text-red-300" title="Séquelles à purger la saison prochaine">
      <span>🩹</span>
      <span class="font-semibold tabular-nums">−{{ player.matchsReportes }}</span>
    </span>

    <span class="ml-auto flex shrink-0 items-center gap-1">
      <span v-for="t in TRAITS.filter((t) => traits.includes(t.id))" :key="t.id" :title="t.label">
        {{ t.icone }}
      </span>
    </span>
  </div>
</template>
