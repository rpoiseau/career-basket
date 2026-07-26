<script setup lang="ts">
import { computed } from 'vue'
import { getTeam } from '../data/teams'

const props = defineProps<{ teamId: string; size?: 'sm' | 'md' }>()
const team = computed(() => (props.teamId ? getTeam(props.teamId) : null))
</script>

<template>
  <span v-if="team" class="inline-flex items-center gap-2">
    <span
      class="inline-flex items-center justify-center rounded-md font-bold text-white"
      :class="size === 'md' ? 'h-8 w-8 text-xs' : 'h-6 w-6 text-[10px]'"
      :style="{ backgroundColor: team.couleur }"
      >{{ team.abbr }}</span
    >
    <span v-if="size === 'md'" class="font-semibold">{{ team.ville }} {{ team.nom }}</span>
  </span>
</template>
