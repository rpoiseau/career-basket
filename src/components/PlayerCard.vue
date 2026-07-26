<script setup lang="ts">
import { computed } from 'vue'
import type { Attributes, Player } from '../game/types'
import { overall, ATTR_LABELS, ATTR_KEYS } from '../game/attributes'
import { POSTE_LABELS, ARCHETYPES } from '../game/creation'
import { TRAITS } from '../game/traits'
import AttrBar from './AttrBar.vue'
import TeamBadge from './TeamBadge.vue'

const props = defineProps<{ player: Player; compact?: boolean; deltas?: Partial<Attributes>; traits?: string[] }>()

const traitDetails = computed(() => TRAITS.filter((t) => props.traits?.includes(t.id)))

const ovr = computed(() => overall(props.player.attrs, props.player.poste))
const archetype = computed(
  () => ARCHETYPES.find((a) => a.id === props.player.archetypeId)?.nom ?? '',
)
/** Statut public composite, moyenne des trois facettes (voir `Standing`). */
const standingScore = computed(() => {
  const s = props.player.standing
  return Math.round((s.medias + s.direction + s.fans) / 3)
})
</script>

<template>
  <div class="panel overflow-hidden">
    <div class="flex items-center justify-between gap-3 bg-gradient-to-r from-court/30 to-transparent p-4">
      <div>
        <div class="text-lg font-bold leading-tight">{{ player.prenom }} {{ player.nom }}</div>
        <div class="text-sm text-slate-400">
          {{ POSTE_LABELS[player.poste] }} · {{ archetype }} · {{ player.taille }} cm · {{ player.poids }} kg
        </div>
        <div class="mt-1 text-xs text-slate-500">{{ player.paysOrigine }} · {{ player.age }} ans</div>
      </div>
      <div class="text-center">
        <div class="text-3xl font-black tabular-nums text-court-light">{{ ovr }}</div>
        <div class="text-[10px] uppercase tracking-wide text-slate-500">Overall</div>
      </div>
    </div>

    <div v-if="player.teamId" class="flex items-center justify-between border-t border-line px-4 py-2 text-sm">
      <TeamBadge :team-id="player.teamId" size="md" />
      <span class="text-slate-400">{{ player.contratAnnees }} an(s) de contrat</span>
    </div>

    <div v-if="!compact" class="space-y-1.5 p-4">
      <AttrBar
        v-for="k in ATTR_KEYS"
        :key="k"
        :label="ATTR_LABELS[k]"
        :value="player.attrs[k]"
        :delta="deltas?.[k]"
      />
    </div>

    <div v-if="!compact" class="space-y-1.5 border-t border-line p-4">
      <div class="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Statut public</div>
      <AttrBar label="Médias" :value="player.standing.medias" />
      <AttrBar label="Direction" :value="player.standing.direction" />
      <AttrBar label="Fans" :value="player.standing.fans" />
    </div>

    <div v-if="!compact && traitDetails.length" class="flex flex-wrap gap-1.5 border-t border-line p-4">
      <span
        v-for="t in traitDetails"
        :key="t.id"
        class="inline-flex items-center gap-1 rounded-full bg-court/15 px-2.5 py-1 text-xs font-semibold text-court-light"
        :title="t.description"
      >
        {{ t.icone }} {{ t.label }}
      </span>
    </div>

    <div class="grid grid-cols-4 gap-px border-t border-line bg-line text-center text-xs">
      <div class="bg-panel py-2">
        <div class="font-bold tabular-nums">{{ player.sante }}</div>
        <div class="text-slate-500">Forme</div>
      </div>
      <div class="bg-panel py-2">
        <div class="font-bold tabular-nums">{{ standingScore }}</div>
        <div class="text-slate-500">Standing</div>
      </div>
      <div class="bg-panel py-2">
        <div class="font-bold tabular-nums">{{ player.alchimie }}</div>
        <div class="text-slate-500">Alchimie</div>
      </div>
      <div class="bg-panel py-2">
        <div class="font-bold tabular-nums">{{ player.argent }}M$</div>
        <div class="text-slate-500">Gains</div>
      </div>
    </div>
  </div>
</template>
