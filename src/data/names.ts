import type { Rng } from '../game/rng'
import { pick } from '../game/rng'

// Prénoms/noms pour générer le joueur par défaut (le joueur peut tout modifier).
const PRENOMS = [
  'Marcus',
  'Jalen',
  'Tyrese',
  'DeAndre',
  'Malik',
  'Jordan',
  'Andre',
  'Cameron',
  'Elijah',
  'Isaiah',
  'Xavier',
  'Amari',
  'Dominic',
  'Terrence',
  'Kayden',
]

const NOMS = [
  'Carter',
  'Johnson',
  'Williams',
  'Brooks',
  'Mitchell',
  'Robinson',
  'Bennett',
  'Coleman',
  'Freeman',
  'Hayes',
  'Sullivan',
  'Reyes',
  'Foster',
  'Grant',
  'Powell',
]

// Chaque pays doit avoir une sélection dans `src/data/nationalTeams.ts` (les étés de
// compétition s'appuient dessus). Les États-Unis sont répétés pour rester majoritaires.
const PAYS = [
  'États-Unis',
  'États-Unis',
  'États-Unis',
  'États-Unis',
  'France',
  'Serbie',
  'Canada',
  'Espagne',
  'Australie',
  'Grèce',
  'Allemagne',
  'Slovénie',
  'Lituanie',
  'Nigeria',
  'Cameroun',
]

export function randomPrenom(rng: Rng): string {
  return pick(rng, PRENOMS)
}

export function randomNom(rng: Rng): string {
  return pick(rng, NOMS)
}

export function randomPays(rng: Rng): string {
  return pick(rng, PAYS)
}
