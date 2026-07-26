<script setup lang="ts">
import type { AmateurTeam } from '../game/types'

// Pastille d'une équipe amateur (NCAA / EuroLeague / G-League) : code + nom.
defineProps<{ team: AmateurTeam; showName?: boolean }>()
</script>

<template>
  <span class="inline-flex items-center gap-2">
    <span
      class="inline-flex h-8 w-10 items-center justify-center rounded-md text-[10px] font-bold text-white"
      :style="{ backgroundColor: team.couleur }"
      >{{ team.abbr }}</span
    >
    <span v-if="showName" class="font-semibold leading-tight">{{ team.nom }}</span>
  </span>
</template>
