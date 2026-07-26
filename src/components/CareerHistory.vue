<script setup lang="ts">
import type { SeasonRecord } from '../game/types'
import TeamBadge from './TeamBadge.vue'

defineProps<{ saisons: SeasonRecord[] }>()

function playoffsShort(p: string): string {
  if (p === 'Aucun') return '—'
  if (p === 'Champion') return '🏆'
  return p
}
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full min-w-[520px] border-collapse text-xs">
      <thead>
        <tr class="text-slate-500">
          <th class="px-2 py-1.5 text-left font-medium">Saison</th>
          <th class="px-2 py-1.5 text-left font-medium">Équipe</th>
          <th class="px-2 py-1.5 text-right font-medium tabular-nums">PTS</th>
          <th class="px-2 py-1.5 text-right font-medium tabular-nums">REB</th>
          <th class="px-2 py-1.5 text-right font-medium tabular-nums">PD</th>
          <th class="px-2 py-1.5 text-right font-medium tabular-nums">V-D</th>
          <th class="px-2 py-1.5 text-center font-medium">Playoffs</th>
          <th class="px-2 py-1.5 text-right font-medium tabular-nums">OVR</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="s in saisons"
          :key="s.saison"
          class="border-t border-line/60"
        >
          <td class="whitespace-nowrap px-2 py-1.5 text-slate-400">
            S{{ s.saison }} · {{ s.age }}a
          </td>
          <td class="px-2 py-1.5"><TeamBadge :team-id="s.teamId" size="sm" /></td>
          <td class="px-2 py-1.5 text-right font-semibold tabular-nums text-court-light">{{ s.stats.pts }}</td>
          <td class="px-2 py-1.5 text-right tabular-nums">{{ s.stats.reb }}</td>
          <td class="px-2 py-1.5 text-right tabular-nums">{{ s.stats.ast }}</td>
          <td class="whitespace-nowrap px-2 py-1.5 text-right tabular-nums text-slate-400">
            {{ s.victoires }}-{{ s.defaites }}
          </td>
          <td class="px-2 py-1.5 text-center" :class="s.playoffs === 'Champion' ? 'font-bold' : 'text-slate-400'">
            {{ playoffsShort(s.playoffs) }}
          </td>
          <td class="px-2 py-1.5 text-right font-semibold tabular-nums">{{ s.overall }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
