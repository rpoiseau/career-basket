<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { AttrKey, Player } from '../game/types'
import { ATTR_LABELS } from '../game/attributes'
import { programsForPlayer, TRAINING_BUDGET } from '../game/training'
import type { TrainingSummary } from '../stores/career'

// Entraînement d'intersaison : choix d'un programme (focus) + répartition d'un budget de
// points sur ses attributs, avant un mini-défi résolu par le moteur. Si `summary` est fourni,
// on affiche le résultat au lieu du formulaire.
const props = defineProps<{ player: Player; summary: TrainingSummary | null }>()
const emit = defineEmits<{
  (e: 'apply', payload: { programId: string; allocations: Partial<Record<AttrKey, number>> }): void
  (e: 'continue'): void
}>()

const programs = computed(() => programsForPlayer(props.player))
const selectedId = ref(programs.value[0].id)
const program = computed(() => programs.value.find((p) => p.id === selectedId.value)!)
const alloc = reactive<Record<string, number>>({})

const used = computed(() => program.value.cibles.reduce((s, k) => s + (alloc[k] ?? 0), 0))
const remaining = computed(() => TRAINING_BUDGET - used.value)

function selectProgram(id: string) {
  selectedId.value = id
  for (const k of Object.keys(alloc)) delete alloc[k]
}
function inc(k: AttrKey) {
  if (remaining.value <= 0) return
  alloc[k] = (alloc[k] ?? 0) + 1
}
function dec(k: AttrKey) {
  if ((alloc[k] ?? 0) <= 0) return
  alloc[k] = (alloc[k] ?? 0) - 1
}
function validate() {
  const allocations: Partial<Record<AttrKey, number>> = {}
  for (const k of program.value.cibles) if (alloc[k]) allocations[k] = alloc[k]
  emit('apply', { programId: selectedId.value, allocations })
}

const summaryDeltas = computed(() =>
  props.summary
    ? (Object.entries(props.summary.deltas) as [AttrKey, number][]).filter(([, v]) => v !== 0)
    : [],
)
</script>

<template>
  <!-- RÉSULTAT de l'entraînement -->
  <div v-if="summary" class="flex flex-1 flex-col gap-4">
    <div class="panel space-y-3 border-court/30 bg-court/5 p-4">
      <div class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-court-light">
        <span>{{ summary.icone }}</span> {{ summary.programNom }} · bilan
      </div>
      <p class="text-[15px] text-slate-100">{{ summary.defiTexte }}</p>
      <div class="flex flex-wrap gap-1.5 border-t border-line pt-3">
        <span
          v-for="[k, v] in summaryDeltas"
          :key="k"
          class="rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums"
          :class="v >= 0 ? 'bg-emerald-400/15 text-emerald-300' : 'bg-red-500/15 text-red-300'"
          >{{ ATTR_LABELS[k] }} {{ v > 0 ? '+' : '' }}{{ v }}</span
        >
        <span
          class="rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums"
          :class="summary.santeDelta >= 0 ? 'bg-emerald-400/15 text-emerald-300' : 'bg-red-500/15 text-red-300'"
          >{{ summary.santeDelta >= 0 ? '❤️' : '🩹' }} Forme {{ summary.santeDelta > 0 ? '+' : '' }}{{ summary.santeDelta }}</span
        >
      </div>
    </div>
    <button class="btn-primary mt-auto" @click="emit('continue')">Continuer →</button>
  </div>

  <!-- FORMULAIRE d'entraînement -->
  <div v-else class="flex flex-1 flex-col gap-3">
    <div class="panel p-4">
      <div class="text-sm font-semibold">Intersaison — entraînement</div>
      <p class="mt-1 text-xs text-slate-400">
        Choisis un programme, puis répartis {{ TRAINING_BUDGET }} points de travail. Un mini-défi
        offrira un bonus supplémentaire.
      </p>
    </div>

    <!-- Programmes -->
    <div class="grid grid-cols-2 gap-2">
      <button
        v-for="p in programs"
        :key="p.id"
        class="panel p-3 text-left transition"
        :class="p.id === selectedId ? 'border-court' : 'hover:border-court/50'"
        @click="selectProgram(p.id)"
      >
        <div class="text-lg">{{ p.icone }}</div>
        <div class="text-sm font-semibold leading-tight">{{ p.nom }}</div>
        <div class="mt-0.5 text-[11px] leading-snug text-slate-500">{{ p.description }}</div>
      </button>
    </div>

    <!-- Répartition de points -->
    <div class="panel p-4">
      <div class="mb-2 flex items-center justify-between text-sm">
        <span class="font-semibold">Répartition</span>
        <span class="tabular-nums text-slate-400">{{ remaining }} pt(s) restant(s)</span>
      </div>
      <div class="space-y-2">
        <div v-for="k in program.cibles" :key="k" class="flex items-center gap-3">
          <div class="flex-1">
            <div class="flex items-center justify-between text-xs">
              <span>{{ ATTR_LABELS[k] }}</span>
              <span class="tabular-nums text-slate-500">
                {{ player.attrs[k] }} <span v-if="alloc[k]" class="text-emerald-400">+{{ alloc[k] }}</span>
              </span>
            </div>
            <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-line">
              <div class="h-full rounded-full bg-court-light" :style="{ width: `${player.attrs[k]}%` }" />
            </div>
          </div>
          <div class="flex items-center gap-1.5">
            <button class="h-7 w-7 rounded-md bg-line text-slate-300 disabled:opacity-30" :disabled="(alloc[k] ?? 0) <= 0" @click="dec(k)">−</button>
            <span class="w-4 text-center tabular-nums text-sm">{{ alloc[k] ?? 0 }}</span>
            <button class="h-7 w-7 rounded-md bg-court/30 text-court-light disabled:opacity-30" :disabled="remaining <= 0" @click="inc(k)">+</button>
          </div>
        </div>
      </div>
    </div>

    <button class="btn-primary mt-auto" @click="validate">Lancer l'entraînement →</button>
  </div>
</template>
