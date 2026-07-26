<script setup lang="ts">
import { computed } from 'vue'
import type { RoleContext } from '../game/role'
import { ROLE_DESC, ROLE_LABELS } from '../game/role'
import { COACH_STYLE_LABELS, coachOfTeam } from '../data/coaches'

// Statut du joueur dans la rotation : ce qui décide de son temps de jeu, donc de ses
// statistiques. Affiché en permanence pour qu'il sache toujours où il en est.
const props = defineProps<{ role: RoleContext; teamId: string; compact?: boolean }>()

const coach = computed(() => coachOfTeam(props.teamId) ?? null)

/** Jauge de statut : position du rôle sur l'échelle du banc au franchise player. */
const jauge = computed(() => {
  const ordre = ['bout-de-banc', 'rotation', 'sixieme-homme', 'titulaire', 'option-2', 'franchise']
  return ((ordre.indexOf(props.role.role) + 1) / ordre.length) * 100
})
</script>

<template>
  <div class="panel space-y-2 p-3">
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <span class="text-xs font-semibold uppercase tracking-wide text-slate-500">Rotation</span>
        <span class="text-sm font-bold text-slate-100">{{ ROLE_LABELS[role.role] }}</span>
      </div>
      <div class="text-right">
        <div class="text-sm font-bold tabular-nums text-court-light">{{ role.minutes }} min</div>
        <div class="text-[10px] text-slate-500">par match</div>
      </div>
    </div>

    <div class="h-1.5 overflow-hidden rounded-full bg-line">
      <div class="h-full rounded-full bg-court-light transition-all" :style="{ width: `${jauge}%` }" />
    </div>

    <template v-if="!compact">
      <p class="text-xs leading-snug text-slate-400">{{ ROLE_DESC[role.role] }}</p>

      <div class="flex items-center justify-between border-t border-line pt-2 text-[11px]">
        <span class="text-slate-500">
          {{ role.rangEffectif }}<sup>e</sup> de l’effectif · {{ role.rangPoste }}<sup>e</sup> au poste
        </span>
        <span v-if="coach" class="text-slate-500">{{ COACH_STYLE_LABELS[coach.style] }}</span>
      </div>

      <div
        v-if="role.concurrent && role.concurrent.ecart > 0"
        class="flex items-center gap-2 rounded-lg border border-amber-400/25 bg-amber-400/10 px-2.5 py-1.5 text-[11px] text-amber-200"
      >
        <span>🔒</span>
        <span>
          <b>{{ role.concurrent.nom }}</b> ({{ role.concurrent.ovr }}) te bloque le créneau —
          {{ role.concurrent.ecart }} points d’écart à combler.
        </span>
      </div>
      <p v-else class="text-[11px] text-slate-500">{{ role.explication }}</p>
    </template>
  </div>
</template>
