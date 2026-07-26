<script setup lang="ts">
import type { EventOutcome } from '../stores/career'

// Écran de conséquence : récit du dénouement + pastilles chiffrées des effets.
defineProps<{ outcome: EventOutcome }>()
</script>

<template>
  <div class="panel space-y-4 border-court/30 bg-court/5 p-4">
    <div class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-court-light">
      <span>✦</span>
      {{ outcome.titre }} · conséquence
    </div>
    <p class="text-[15px] leading-relaxed text-slate-100">{{ outcome.resultText }}</p>

    <div v-if="outcome.effects.length" class="flex flex-wrap gap-1.5 border-t border-line pt-3">
      <span
        v-for="(chip, i) in outcome.effects"
        :key="i"
        class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums"
        :class="chip.tone === 'up' ? 'bg-emerald-400/15 text-emerald-300' : 'bg-red-500/15 text-red-300'"
      >
        <span v-if="chip.icon">{{ chip.icon }}</span>
        {{ chip.label }}
      </span>
    </div>
    <div v-else class="border-t border-line pt-3 text-xs text-slate-500">
      Aucun effet immédiat — mais le récit avance.
    </div>
  </div>
</template>
