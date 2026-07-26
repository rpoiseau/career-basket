<script setup lang="ts">
import type { StatLine } from '../game/types'

defineProps<{ stats: StatLine }>()
</script>

<template>
  <div class="grid grid-cols-5 gap-px overflow-hidden rounded-xl border border-line bg-line text-center">
    <div class="bg-panel py-2">
      <div class="text-lg font-bold tabular-nums text-court-light">{{ stats.pts }}</div>
      <div class="text-[10px] text-slate-500">PTS</div>
    </div>
    <div class="bg-panel py-2">
      <div class="text-lg font-bold tabular-nums">{{ stats.reb }}</div>
      <div class="text-[10px] text-slate-500">REB</div>
    </div>
    <div class="bg-panel py-2">
      <div class="text-lg font-bold tabular-nums">{{ stats.ast }}</div>
      <div class="text-[10px] text-slate-500">PD</div>
    </div>
    <div class="bg-panel py-2">
      <div class="text-lg font-bold tabular-nums">{{ stats.stl }}</div>
      <div class="text-[10px] text-slate-500">INT</div>
    </div>
    <div class="bg-panel py-2">
      <div class="text-lg font-bold tabular-nums">{{ stats.blk }}</div>
      <div class="text-[10px] text-slate-500">CTR</div>
    </div>
  </div>
</template>
