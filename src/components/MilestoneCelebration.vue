<script setup lang="ts">
import { computed } from 'vue'

// Met en scène les moments à fort enjeu émotionnel (titre NBA, record battu) avant
// d'enchaîner sur le récap habituel — au lieu de les noyer dans une liste de texte plate.
const props = defineProps<{ champion: boolean; items: string[] }>()
const emit = defineEmits<{ (e: 'dismiss'): void }>()

const confetti = computed(() =>
  Array.from({ length: 18 }, (_, i) => ({
    left: `${Math.round((i / 18) * 100 + (Math.random() * 6 - 3))}%`,
    delay: `${(Math.random() * 0.6).toFixed(2)}s`,
    emoji: props.champion ? ['🏆', '🎉', '✨'][i % 3] : ['🐐', '✨', '🔥'][i % 3],
  })),
)
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4 backdrop-blur-sm"
    @click="emit('dismiss')"
  >
    <span
      v-for="(c, i) in confetti"
      :key="i"
      class="confetti-piece pointer-events-none absolute top-0 text-xl"
      :style="{ left: c.left, animationDelay: c.delay }"
      >{{ c.emoji }}</span
    >

    <div class="celebration-card panel relative max-w-sm border-amber-400/40 bg-amber-400/10 p-6 text-center">
      <div class="text-6xl">{{ champion ? '🏆' : '🐐' }}</div>
      <div class="mt-2 text-lg font-black text-amber-300">
        {{ champion ? 'Champion NBA !' : 'Moment historique !' }}
      </div>
      <ul class="mt-3 space-y-2 text-sm text-slate-100">
        <li v-for="(m, i) in items" :key="i">{{ m }}</li>
      </ul>
      <button class="btn-primary mt-5 w-full" @click="emit('dismiss')">Continuer →</button>
    </div>
  </div>
</template>

<style scoped>
.celebration-card {
  animation: celebration-pop 0.35s cubic-bezier(0.2, 1.4, 0.4, 1) both;
}
@keyframes celebration-pop {
  from {
    opacity: 0;
    transform: scale(0.85) translateY(10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.confetti-piece {
  animation: confetti-fall 1.8s ease-in both;
}
@keyframes confetti-fall {
  from {
    transform: translateY(-10vh) rotate(0deg);
    opacity: 0;
  }
  15% {
    opacity: 1;
  }
  to {
    transform: translateY(70vh) rotate(280deg);
    opacity: 0;
  }
}
</style>
