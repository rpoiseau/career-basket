// Générateur pseudo-aléatoire déterministe (mulberry32) + hachage de seed.
// Un même seed produit toujours la même suite — base du futur mode « défi quotidien ».

export type Rng = () => number

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Hache une chaîne en entier 32 bits (FNV-1a). */
export function hashSeed(input: string): number {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Seed du jour au format YYYY-MM-DD (pour le mode quotidien à venir). */
export function dailySeed(date = new Date()): number {
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
  return hashSeed(`parquet-${key}`)
}

// Helpers construits sur un Rng.

export function randInt(rng: Rng, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min
}

export function pick<T>(rng: Rng, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)]
}

/** Tirage gaussien approché (somme de 3 uniformes), borné [min, max]. */
export function gaussian(rng: Rng, mean: number, spread: number, min = 0, max = 99): number {
  const g = (rng() + rng() + rng()) / 3 // ~centré sur 0.5
  const val = mean + (g - 0.5) * 2 * spread
  return Math.max(min, Math.min(max, Math.round(val)))
}
