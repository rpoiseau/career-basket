<script setup lang="ts">
import { computed } from 'vue'
import { BADGES } from '../game/badges'

const props = defineProps<{ badgeId: string; unlocked: boolean }>()
const badge = computed(() => BADGES.find((b) => b.id === props.badgeId))
</script>

<template>
  <div
    v-if="badge"
    class="flex flex-col items-center gap-1 rounded-lg p-2 text-center"
    :class="unlocked ? 'bg-court/10' : 'opacity-35 grayscale'"
    :title="`${badge.label} — ${badge.description}`"
  >
    <span class="text-2xl">{{ badge.icone }}</span>
    <span class="text-[10px] font-semibold leading-tight text-slate-300">{{ badge.label }}</span>
  </div>
</template>
