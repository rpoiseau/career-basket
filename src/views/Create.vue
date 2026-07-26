<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCareerStore } from '../stores/career'
import {
  ARCHETYPES,
  MANUAL_ATTR_BUDGET,
  POSTES,
  archetypesForPoste,
  buildPlayer,
  manualPointsSpent,
  randomCreation,
  type CreationChoice,
} from '../game/creation'
import { mulberry32, hashSeed } from '../game/rng'
import { randomPrenom, randomNom, randomPays } from '../data/names'
import { ATTR_KEYS, ATTR_LABELS } from '../game/attributes'
import PlayerCard from '../components/PlayerCard.vue'
import type { AttrKey, Poste } from '../game/types'

const router = useRouter()
const career = useCareerStore()

const seed = ref<number>(Math.floor(Math.random() * 2 ** 31))
const choice = ref<CreationChoice>(randomCreation(mulberry32(seed.value)))

// Aperçu du joueur (attributs) recalculé à chaque changement de choix.
const preview = computed(() =>
  buildPlayer(mulberry32(hashSeed(`${seed.value}:creation`)), choice.value),
)

const archetypes = computed(() => archetypesForPoste(choice.value.poste))

const posteDef = computed(() => POSTES.find((p) => p.id === choice.value.poste)!)

const pointsDepenses = computed(() => manualPointsSpent(choice.value.manualPoints))
const pointsRestants = computed(() => MANUAL_ATTR_BUDGET - pointsDepenses.value)

function setPoste(p: Poste) {
  choice.value.poste = p
  if (!archetypesForPoste(p).some((a) => a.id === choice.value.archetypeId)) {
    choice.value.archetypeId = archetypesForPoste(p)[0].id
  }
}

// Recentre taille/poids sur le nouveau poste s'ils sortent de la plage autorisée.
watch(
  () => choice.value.poste,
  () => {
    const def = posteDef.value
    choice.value.taille = Math.max(def.taille[0], Math.min(def.taille[1], choice.value.taille))
    choice.value.poids = Math.max(def.poids[0], Math.min(def.poids[1], choice.value.poids))
  },
)

function addPoint(key: AttrKey) {
  if (pointsRestants.value <= 0) return
  choice.value.manualPoints[key] = (choice.value.manualPoints[key] ?? 0) + 1
}

function removePoint(key: AttrKey) {
  const current = choice.value.manualPoints[key] ?? 0
  if (current <= 0) return
  choice.value.manualPoints[key] = current - 1
}

function reroll() {
  seed.value = Math.floor(Math.random() * 2 ** 31)
  const rng = mulberry32(seed.value)
  choice.value = randomCreation(rng)
}

function rerollName() {
  const rng = mulberry32(Math.floor(Math.random() * 2 ** 31))
  choice.value.prenom = randomPrenom(rng)
  choice.value.nom = randomNom(rng)
  choice.value.pays = randomPays(rng)
}

function start() {
  career.startCareer(choice.value, seed.value)
  router.push('/season')
}

const archetypeDesc = computed(() => ARCHETYPES.find((a) => a.id === choice.value.archetypeId)?.description ?? '')
</script>

<template>
  <div class="flex flex-1 flex-col gap-4 py-4">
    <header class="flex items-center justify-between">
      <button class="text-slate-400" @click="router.push('/')">← Retour</button>
      <button class="btn-ghost px-3 py-1.5 text-sm" @click="reroll">🎲 Aléatoire</button>
    </header>

    <h2 class="text-2xl font-bold">Crée ton prospect</h2>

    <!-- Identité -->
    <section class="panel space-y-3 p-4">
      <div class="flex gap-2">
        <input
          v-model="choice.prenom"
          class="w-1/2 rounded-lg border border-line bg-ink px-3 py-2 text-sm"
          placeholder="Prénom"
        />
        <input
          v-model="choice.nom"
          class="w-1/2 rounded-lg border border-line bg-ink px-3 py-2 text-sm"
          placeholder="Nom"
        />
      </div>
      <div class="flex items-center gap-2">
        <input
          v-model="choice.pays"
          class="flex-1 rounded-lg border border-line bg-ink px-3 py-2 text-sm"
          placeholder="Pays d'origine"
        />
        <button class="btn-ghost px-3 py-2 text-sm" @click="rerollName">🎲</button>
      </div>
    </section>

    <!-- Poste -->
    <section class="space-y-2">
      <div class="text-sm font-semibold text-slate-400">Poste</div>
      <div class="grid grid-cols-5 gap-2">
        <button
          v-for="p in POSTES"
          :key="p.id"
          class="rounded-lg border py-2 text-xs font-semibold transition"
          :class="choice.poste === p.id ? 'border-court bg-court/20 text-court-light' : 'border-line bg-panel text-slate-300'"
          @click="setPoste(p.id)"
        >
          {{ p.nom }}
        </button>
      </div>
    </section>

    <!-- Archétype -->
    <section class="space-y-2">
      <div class="text-sm font-semibold text-slate-400">Style de jeu</div>
      <div class="grid grid-cols-2 gap-2">
        <button
          v-for="a in archetypes"
          :key="a.id"
          class="rounded-lg border px-3 py-2 text-left text-sm font-semibold transition"
          :class="choice.archetypeId === a.id ? 'border-court bg-court/20 text-court-light' : 'border-line bg-panel text-slate-300'"
          @click="choice.archetypeId = a.id"
        >
          {{ a.nom }}
        </button>
      </div>
      <p class="text-xs text-slate-500">{{ archetypeDesc }}</p>
    </section>

    <!-- Morphologie -->
    <section class="panel space-y-3 p-4">
      <div class="text-sm font-semibold text-slate-400">Morphologie</div>
      <div class="space-y-1">
        <div class="flex items-center justify-between text-xs text-slate-400">
          <span>Taille</span>
          <span class="font-semibold tabular-nums text-slate-200">{{ choice.taille }} cm</span>
        </div>
        <input
          v-model.number="choice.taille"
          type="range"
          :min="posteDef.taille[0]"
          :max="posteDef.taille[1]"
          class="w-full accent-court"
        />
      </div>
      <div class="space-y-1">
        <div class="flex items-center justify-between text-xs text-slate-400">
          <span>Poids</span>
          <span class="font-semibold tabular-nums text-slate-200">{{ choice.poids }} kg</span>
        </div>
        <input
          v-model.number="choice.poids"
          type="range"
          :min="posteDef.poids[0]"
          :max="posteDef.poids[1]"
          class="w-full accent-court"
        />
      </div>
      <p class="text-xs text-slate-500">
        Un gabarit plus grand ou plus lourd renforce rebond, physique et défense, mais coûte de
        l'athlétisme et de la précision à 3 points.
      </p>
    </section>

    <!-- Répartition manuelle des points -->
    <section class="panel space-y-2 p-4">
      <div class="flex items-center justify-between">
        <div class="text-sm font-semibold text-slate-400">Points à répartir</div>
        <div class="text-sm font-bold tabular-nums" :class="pointsRestants === 0 ? 'text-slate-500' : 'text-court-light'">
          {{ pointsRestants }} / {{ MANUAL_ATTR_BUDGET }}
        </div>
      </div>
      <div v-for="k in ATTR_KEYS" :key="k" class="flex items-center gap-2 text-sm">
        <span class="w-24 shrink-0 text-slate-400">{{ ATTR_LABELS[k] }}</span>
        <button
          class="btn-ghost h-6 w-6 shrink-0 rounded-full text-xs leading-none disabled:opacity-30"
          :disabled="(choice.manualPoints[k] ?? 0) <= 0"
          @click="removePoint(k)"
        >
          −
        </button>
        <span class="w-6 shrink-0 text-center text-xs font-semibold tabular-nums text-court-light">
          {{ choice.manualPoints[k] ? `+${choice.manualPoints[k]}` : '' }}
        </span>
        <button
          class="btn-ghost h-6 w-6 shrink-0 rounded-full text-xs leading-none disabled:opacity-30"
          :disabled="pointsRestants <= 0"
          @click="addPoint(k)"
        >
          +
        </button>
      </div>
    </section>

    <!-- Aperçu -->
    <PlayerCard :player="preview" />

    <button class="btn-primary mt-auto" @click="start">Entrer dans la draft →</button>
  </div>
</template>
