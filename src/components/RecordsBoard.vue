<script setup lang="ts">
import { computed } from 'vue'
import type { Career, NbaRecord } from '../game/types'
import { recordsProgress } from '../game/records'
import { RECORD_CATEGORIE_LABELS } from '../data/records'

// Tableau de progression vers les vrais records NBA (détenteur + chiffre réels).
const props = defineProps<{ career: Career }>()

const groupes = computed(() => {
  const progress = recordsProgress(props.career)
  const cats: NbaRecord['categorie'][] = ['carriere', 'saison', 'match']
  return cats.map((cat) => ({
    cat,
    label: RECORD_CATEGORIE_LABELS[cat],
    items: progress.filter((p) => p.record.categorie === cat),
  }))
})

function fmt(v: number): string {
  return v.toLocaleString('fr-FR', { maximumFractionDigits: 1 })
}
</script>

<template>
  <div class="space-y-4">
    <div v-for="g in groupes" :key="g.cat" class="space-y-2">
      <div class="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{{ g.label }}</div>
      <div
        v-for="p in g.items"
        :key="p.record.id"
        class="panel p-3"
        :class="p.battu ? 'border-amber-400/50 bg-amber-400/5' : ''"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="text-sm font-semibold">{{ p.record.label }}</div>
          <span
            v-if="p.battu"
            class="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-300"
            >BATTU 🐐</span
          >
        </div>
        <div class="mt-0.5 text-[11px] text-slate-500">
          Record : {{ fmt(p.record.valeur) }} {{ p.record.unite }} · {{ p.record.detenteur }}
        </div>
        <div class="mt-2 flex items-center gap-2 text-[11px]">
          <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
            <div
              class="h-full rounded-full"
              :class="p.battu ? 'bg-amber-400' : 'bg-court-light'"
              :style="{ width: `${Math.round(p.ratio * 100)}%` }"
            />
          </div>
          <span class="tabular-nums text-slate-400">{{ fmt(p.actuel) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
