<script setup lang="ts">
// Brèves de la ligue à l'issue de la saison : ce que les 29 autres franchises ont vécu
// pendant que le joueur menait la sienne. Purement dérivé de l'état de la ligue.
defineProps<{ items: string[] }>()
</script>

<template>
  <div v-if="items.length" class="panel space-y-1.5 p-3">
    <div class="text-xs font-semibold uppercase tracking-wide text-slate-500">📰 Autour de la ligue</div>
    <p v-for="(item, i) in items" :key="i" class="text-xs leading-relaxed text-slate-400">{{ item }}</p>
  </div>
</template>
