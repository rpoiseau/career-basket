<script setup lang="ts">
import { computed } from 'vue'
import type { RaceEntry } from '../game/league'
import TeamBadge from './TeamBadge.vue'

// Classement d'une course individuelle. Remplace le « #4 » abstrait d'avant : on voit
// nommément qui est devant soi, et de combien.
const props = withDefaults(
  defineProps<{
    titre: string
    icone: string
    /** Classement complet renvoyé par `computeRace`. */
    classement: RaceEntry[]
    /** Rang du joueur dans la course (0 = non classé). */
    rang: number
    /** Identifiant du joueur dans le classement, pour le mettre en évidence. */
    meId?: string
    limite?: number
  }>(),
  { meId: '__moi__', limite: 5 },
)

/**
 * Extrait affiché : le haut du classement, et le joueur lui-même s'il en est trop loin
 * (inutile de dérouler 200 lignes pour lui montrer qu'il est 87e).
 */
const lignes = computed(() => {
  const tete = props.classement.slice(0, props.limite)
  const moiDansLaTete = tete.some((e) => e.id === props.meId)
  const moi = props.classement.find((e) => e.id === props.meId)
  if (moiDansLaTete || !moi) return tete
  return [...tete, moi]
})

const horsTop = computed(() => props.rang > props.limite && props.rang > 0)
</script>

<template>
  <div class="space-y-1.5">
    <div class="flex items-center justify-between">
      <span class="text-xs font-semibold text-slate-300">{{ icone }} {{ titre }}</span>
      <span v-if="rang > 0" class="text-xs font-bold tabular-nums text-court-light">
        {{ rang }}<sup>e</sup>
      </span>
      <span v-else class="text-xs text-slate-500">non classé</span>
    </div>

    <div
      v-for="(e, i) in lignes"
      :key="e.id"
      class="flex items-center gap-2 rounded-lg px-2 py-1 text-[11px]"
      :class="e.id === meId ? 'bg-court/20 font-semibold text-court-light' : 'text-slate-400'"
    >
      <span class="w-4 shrink-0 tabular-nums text-slate-500">
        {{ e.id === meId && horsTop ? rang : i + 1 }}
      </span>
      <TeamBadge :team-id="e.teamId" size="sm" />
      <span class="flex-1 truncate">{{ e.nom }}</span>
      <span class="shrink-0 tabular-nums">{{ e.ligne }}</span>
    </div>
  </div>
</template>
