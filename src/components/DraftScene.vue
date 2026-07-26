<script setup lang="ts">
// Draft NBA jouable : projection (mock draft) puis révélation du rang et de la franchise.
defineProps<{
  projection: { min: number; max: number } | null
  draftInfo: { rang: number; teamName: string } | null
}>()
const emit = defineEmits<{ (e: 'reveal'): void; (e: 'confirm'): void }>()
</script>

<template>
  <div class="flex flex-1 flex-col gap-4">
    <!-- Avant révélation : projection -->
    <template v-if="!draftInfo">
      <div class="panel space-y-3 p-5 text-center">
        <div class="text-4xl">🏟️</div>
        <h2 class="text-lg font-bold">Soir de draft</h2>
        <p class="text-sm text-slate-300">
          Après ton parcours amateur, les recruteurs ont tranché. Tu es dans la
          <span class="font-semibold text-court-light">green room</span>.
        </p>
        <div v-if="projection" class="mt-2 rounded-xl border border-line bg-panel/60 p-3">
          <div class="text-xs uppercase tracking-wide text-slate-500">Projection mock draft</div>
          <div class="text-2xl font-black tabular-nums text-court-light">
            {{ projection.min }}<sup>e</sup>–{{ projection.max }}<sup>e</sup>
          </div>
        </div>
      </div>
      <button class="btn-primary mt-auto" @click="emit('reveal')">Entrer dans la draft →</button>
    </template>

    <!-- Après révélation -->
    <template v-else>
      <div class="draft-reveal panel space-y-3 border-court/40 bg-court/10 p-6 text-center">
        <div class="text-4xl">🎉</div>
        <div class="text-xs uppercase tracking-wide text-slate-400">Sélectionné en</div>
        <div class="draft-reveal-rank text-5xl font-black tabular-nums text-court-light">
          {{ draftInfo.rang }}<sup class="text-2xl">e</sup>
        </div>
        <div class="text-lg font-bold">{{ draftInfo.teamName }}</div>
        <p class="text-sm text-slate-300">Le rêve devient réalité. À toi d'écrire la suite.</p>
      </div>
      <button class="btn-primary mt-auto" @click="emit('confirm')">Commencer ma carrière →</button>
    </template>
  </div>
</template>

<style scoped>
.draft-reveal {
  animation: draft-reveal-in 0.4s cubic-bezier(0.2, 1.4, 0.4, 1) both;
}
.draft-reveal-rank {
  animation: draft-reveal-rank-in 0.5s 0.15s cubic-bezier(0.2, 1.4, 0.4, 1) both;
}
@keyframes draft-reveal-in {
  from {
    opacity: 0;
    transform: scale(0.92);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
@keyframes draft-reveal-rank-in {
  from {
    opacity: 0;
    transform: scale(0.7);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
