<script setup lang="ts">
import { computed } from 'vue'
import { BADGES, TIER_LABELS } from '../game/badges'

/** `level` : palier atteint (1 Bronze … 4 HOF) pour un badge à paliers ; ignoré sinon. */
const props = defineProps<{ badgeId: string; unlocked: boolean; level?: number }>()
const badge = computed(() => BADGES.find((b) => b.id === props.badgeId))
const tiered = computed(() => !!badge.value?.tier)
const level = computed(() => Math.max(0, Math.min(4, props.level ?? (props.unlocked ? 1 : 0))))
const tierClass = computed(() => {
  if (!tiered.value || level.value <= 0) return ''
  return ['', 'ring-1 ring-amber-700/60', 'ring-1 ring-slate-300/60', 'ring-1 ring-yellow-400/70', 'ring-2 ring-fuchsia-400/80'][level.value]
})
const title = computed(() => {
  if (!badge.value) return ''
  const tierNote = tiered.value && level.value > 0 ? ` — ${TIER_LABELS[level.value]}` : ''
  return `${badge.value.label}${tierNote} — ${badge.value.description}`
})
</script>

<template>
  <div
    v-if="badge"
    class="flex flex-col items-center gap-1 rounded-lg p-2 text-center"
    :class="[unlocked ? 'bg-court/10' : 'opacity-35 grayscale', tierClass]"
    :title="title"
  >
    <span class="text-2xl">{{ badge.icone }}</span>
    <span class="text-[10px] font-semibold leading-tight text-slate-300">{{ badge.label }}</span>
    <span v-if="tiered && level > 0" class="text-[9px] font-semibold uppercase tracking-wide text-amber-300/90">{{
      TIER_LABELS[level]
    }}</span>
  </div>
</template>
