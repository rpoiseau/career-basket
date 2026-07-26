<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCareerStore } from '../stores/career'
import { useMetaStore } from '../stores/meta'

const router = useRouter()
const career = useCareerStore()
const meta = useMetaStore()

onMounted(() => {
  career.loadFromStorage()
})

function continueCareer() {
  router.push(career.phase === 'ended' ? '/end' : '/season')
}
</script>

<template>
  <div class="flex flex-1 flex-col justify-center gap-8 py-10 text-center">
    <div>
      <div class="mb-2 text-6xl">🏀</div>
      <h1 class="text-4xl font-black tracking-tight">PARQUET</h1>
      <p class="mt-2 text-slate-400">
        Crée un basketteur à 16 ans et mène-le au Hall of Fame,<br />saison après saison.
      </p>
    </div>

    <div class="flex flex-col gap-3">
      <button v-if="career.hasSavedCareer" class="btn-primary" @click="continueCareer">
        Reprendre ma carrière
      </button>
      <button
        :class="career.hasSavedCareer ? 'btn-ghost' : 'btn-primary'"
        @click="router.push('/create')"
      >
        {{ career.hasSavedCareer ? 'Nouvelle carrière' : 'Commencer' }}
      </button>
      <button class="btn-ghost" @click="router.push('/pantheon')">
        Panthéon <span v-if="meta.pantheon.length" class="text-slate-500">({{ meta.pantheon.length }})</span>
      </button>
    </div>

    <p class="text-xs text-slate-600">Prototype v0.1 · joue hors-ligne, ta progression est sauvegardée sur cet appareil.</p>
  </div>
</template>
