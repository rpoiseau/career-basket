<script setup lang="ts">
import { computed } from 'vue'
import type { MatchOutcome, MatchScenario } from '../game/match'
import type { MomentOutcome, SeriesResult } from '../stores/career'
import { ATTR_LABELS } from '../game/attributes'

// Match jouable (match-clé de saison régulière ou manche décisive de playoffs) : un money
// time en 3 décisions enchaînées. Chaque décision résout un moment (choix tactique adossé
// à un attribut) et affiche son issue avant de passer au suivant ; la 3e agrège un bilan
// complet. `label`/`icon`/`resolveLabel` permettent de réutiliser le même écran en saison
// régulière et en playoffs.
const props = withDefaults(
  defineProps<{
    scenario: MatchScenario
    momentOutcome: MomentOutcome | null
    outcome: MatchOutcome | null
    label?: string
    icon?: string
    resolveLabel?: string
    /** Bilan de la série une fois la manche décisive résolue. Le reste de la série a pu être
     * simulé automatiquement après cette manche : gagner le money time ne dit donc pas
     * forcément qui remporte la série. */
    seriesResult?: SeriesResult | null
  }>(),
  { label: 'Money time', icon: '🔥', resolveLabel: 'Jouer la saison →', seriesResult: null },
)
const emit = defineEmits<{ (e: 'choose', i: number): void; (e: 'advanceMoment'): void; (e: 'resolve'): void }>()

/** En playoffs, c'est le sort de la série (pas seulement de la manche décisive) qui compte
 * pour le visuel de victoire/défaite. */
const wonOverall = computed(() => props.seriesResult?.gagneSerie ?? props.outcome?.gagne ?? false)

/** La manche décisive n'a pas suffi à clore la série : des manches auto-simulées ont suivi
 * et ont pu inverser son issue par rapport au money time que le joueur vient de disputer. */
const seriesTwist = computed(() => {
  const res = props.seriesResult
  if (!res || !props.outcome) return false
  return res.gagneSerie !== props.outcome.gagne
})
</script>

<template>
  <div class="flex flex-1 flex-col gap-3">
    <!-- Bilan final : les 3 moments sont joués -->
    <template v-if="outcome">
      <div
        class="panel space-y-2 p-5 text-center"
        :class="wonOverall ? 'border-emerald-400/40 bg-emerald-400/10' : 'border-red-500/30 bg-red-500/10'"
      >
        <div class="text-3xl">{{ wonOverall ? '🏆' : '💪' }}</div>
        <div class="text-lg font-black tabular-nums">{{ outcome.resultat }}</div>
        <div class="text-sm text-slate-300">vs {{ outcome.adversaire }}</div>
        <div class="text-sm font-semibold text-court-light">{{ outcome.ligne }}</div>
        <p class="pt-1 text-sm leading-relaxed text-slate-200">{{ outcome.resultText }}</p>
        <p v-if="seriesTwist && seriesResult" class="pt-1 text-sm font-semibold leading-relaxed" :class="wonOverall ? 'text-emerald-300' : 'text-red-300'">
          {{
            wonOverall
              ? `Mais le reste de la série a tourné en ta faveur : série remportée ${seriesResult.scoreToi}-${seriesResult.scoreEux}.`
              : `Mais la série s'est jouée après ce match : élimination ${seriesResult.scoreToi}-${seriesResult.scoreEux}.`
          }}
        </p>
      </div>
      <button class="btn-primary mt-auto" @click="emit('resolve')">{{ resolveLabel }}</button>
    </template>

    <!-- Issue du moment qui vient d'être joué -->
    <template v-else-if="momentOutcome">
      <div
        class="panel space-y-2 p-5 text-center"
        :class="momentOutcome.reussite ? 'border-emerald-400/40 bg-emerald-400/10' : 'border-red-500/30 bg-red-500/10'"
      >
        <div class="text-2xl">{{ momentOutcome.reussite ? '✅' : '❌' }}</div>
        <p class="text-sm leading-relaxed text-slate-200">{{ momentOutcome.ligne }}</p>
        <div class="text-xl font-black tabular-nums text-slate-100">{{ momentOutcome.scoreText }}</div>
      </div>
      <button class="btn-primary mt-auto" @click="emit('advanceMoment')">
        {{ momentOutcome.final ? 'Voir le bilan →' : 'Moment suivant →' }}
      </button>
    </template>

    <!-- Choix tactique du moment courant -->
    <template v-else>
      <div class="panel space-y-2 p-4">
        <div class="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-court-light">
          <span><span>{{ icon }}</span> {{ label }}</span>
          <span class="text-slate-500">Moment {{ scenario.moment.numero }}/3</span>
        </div>
        <h2 class="text-lg font-bold leading-snug">{{ scenario.moment.titre }}</h2>
        <div class="flex items-center justify-between rounded-lg border border-line bg-line/30 px-3 py-2">
          <span class="text-xs font-medium text-slate-400">{{ scenario.moment.momentText }}</span>
          <span class="text-xl font-black tabular-nums text-slate-100">{{ scenario.moment.scoreAvant }}</span>
        </div>
        <p class="text-[15px] leading-relaxed text-slate-200">{{ scenario.moment.text }}</p>
      </div>
      <div class="mt-auto flex flex-col gap-2">
        <button
          v-for="(c, i) in scenario.moment.choices"
          :key="i"
          class="group panel flex items-center justify-between gap-3 p-4 text-left transition hover:border-court active:scale-[0.99]"
          @click="emit('choose', i)"
        >
          <span class="text-[15px] font-medium text-slate-100">{{ c.label }}</span>
          <span class="rounded-full bg-line px-2 py-0.5 text-[10px] font-medium text-slate-400">
            {{ ATTR_LABELS[c.attr] }}
          </span>
        </button>
      </div>
    </template>
  </div>
</template>
