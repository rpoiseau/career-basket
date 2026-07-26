<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ label: string; value: number; delta?: number }>()

const color = computed(() => {
  if (props.value >= 85) return 'bg-emerald-400'
  if (props.value >= 72) return 'bg-court-light'
  if (props.value >= 58) return 'bg-amber-400'
  return 'bg-slate-500'
})
</script>

<template>
  <div class="flex items-center gap-2 text-sm">
    <span class="w-24 shrink-0 text-slate-400">{{ label }}</span>
    <div class="h-2 flex-1 overflow-hidden rounded-full bg-line">
      <div class="h-full rounded-full transition-all" :class="color" :style="{ width: `${value}%` }" />
    </div>
    <span
      v-if="delta"
      class="w-8 shrink-0 text-right text-xs font-semibold tabular-nums"
      :class="delta > 0 ? 'text-emerald-400' : 'text-red-400'"
      >{{ delta > 0 ? '▲' : '▼' }}{{ Math.abs(delta) }}</span
    >
    <span v-else class="w-8 shrink-0" />
    <span class="w-7 shrink-0 text-right font-semibold tabular-nums">{{ value }}</span>
  </div>
</template>
