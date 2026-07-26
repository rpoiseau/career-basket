<script setup lang="ts">
import type { GameEvent } from '../game/events/types'

// Carte de mise en scène d'un évènement narratif : acte, titre, récit et thèmes.
defineProps<{ event: GameEvent; acte: string }>()
</script>

<template>
  <div class="panel space-y-3 p-4">
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-court-light">
        <span class="inline-block h-1.5 w-1.5 rounded-full bg-court" />
        {{ acte }}
      </div>
      <div class="flex flex-wrap justify-end gap-1">
        <span
          v-for="t in event.tags"
          :key="t"
          class="rounded-full bg-line px-2 py-0.5 text-[10px] font-medium text-slate-400"
          >{{ t }}</span
        >
      </div>
    </div>
    <h2 class="text-lg font-bold leading-snug text-slate-50">{{ event.titre }}</h2>
    <p class="text-[15px] leading-relaxed text-slate-200">{{ event.text }}</p>
  </div>
</template>
