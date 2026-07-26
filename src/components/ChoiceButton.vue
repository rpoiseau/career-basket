<script setup lang="ts">
import { computed } from 'vue'
import type { EventEffects } from '../game/events/types'

// Bouton de choix narratif : carte pleine largeur avec chevron animé au survol.
// `effects`, s'il est fourni, affiche une prévisualisation floue (direction seulement,
// jamais les chiffres) : de quoi décider en connaissance de cause sans que tout soit dévoilé.
const props = defineProps<{ label: string; effects?: EventEffects }>()

interface Preview {
  icon: string
  dir: 'up' | 'down'
  strong: boolean
}

const STANDING_ICONS: Record<string, string> = { medias: '🎥', direction: '🏛️', fans: '❤️‍🔥' }

const previews = computed<Preview[]>(() => {
  const e = props.effects
  if (!e) return []
  const out: Preview[] = []
  const push = (icon: string, v: number | undefined) => {
    if (!v) return
    out.push({ icon, dir: v > 0 ? 'up' : 'down', strong: Math.abs(v) >= 8 })
  }
  if (e.standing) for (const [k, v] of Object.entries(e.standing)) push(STANDING_ICONS[k] ?? '⭐', v)
  push('🤝', e.alchimie)
  push('❤️', e.sante)
  push('💰', e.argent)
  push('📈', e.draftStock)
  return out
})
</script>

<template>
  <button
    class="group panel flex items-center justify-between gap-3 p-4 text-left transition
      hover:border-court active:scale-[0.99]"
  >
    <span class="text-[15px] font-medium text-slate-100">{{ label }}</span>
    <span class="flex shrink-0 items-center gap-2">
      <span v-if="previews.length" class="flex items-center gap-1">
        <span
          v-for="(p, i) in previews"
          :key="i"
          class="inline-flex items-center gap-0.5 rounded-full bg-line px-1.5 py-0.5 text-[10px]"
          :class="p.dir === 'up' ? 'text-emerald-400' : 'text-red-400'"
        >
          {{ p.icon }}{{ p.dir === 'up' ? (p.strong ? '↑↑' : '↑') : p.strong ? '↓↓' : '↓' }}
        </span>
      </span>
      <span class="text-slate-600 transition-transform group-hover:translate-x-0.5 group-hover:text-court-light">
        ›
      </span>
    </span>
  </button>
</template>
