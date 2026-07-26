// Écosystème réel du basket lycéen américain : c'est là que se construit la cote d'un
// prospect avant même la filière (NCAA / EuroLeague / G-League).

export interface Circuit {
  id: string
  nom: string
  equipementier: string
  description: string
  /** Exposition médiatique, 0–100 : ce que le circuit rapporte en cote de draft. */
  exposition: number
}

/** Les trois circuits AAU d'été qui structurent le recrutement américain. */
export const CIRCUITS_AAU: Circuit[] = [
  {
    id: 'eybl',
    nom: 'Nike EYBL',
    equipementier: 'Nike',
    description: 'Le circuit le plus relevé : tous les scouts y sont, la moindre contre-performance se sait.',
    exposition: 95,
  },
  {
    id: '3ssb',
    nom: 'Adidas 3SSB',
    equipementier: 'Adidas',
    description: 'Un peu moins couru, mais des rôles plus larges pour se montrer balle en main.',
    exposition: 82,
  },
  {
    id: 'uaa',
    nom: 'Under Armour Association',
    equipementier: 'Under Armour',
    description: 'Le circuit des joueurs sous-cotés : moins de lumière, plus de liberté pour progresser.',
    exposition: 72,
  },
]

export interface Showcase {
  id: string
  nom: string
  description: string
  /** Cote de draft minimale pour être invité (voir `draftStock`). */
  seuil: number
  exposition: number
}

/** Matchs d'exhibition de fin de saison lycée : la vitrine ultime d'une promotion. */
export const SHOWCASES: Showcase[] = [
  {
    id: 'mcdaam',
    nom: 'McDonald’s All-American Game',
    description: 'Les 24 meilleurs lycéens du pays sur un même parquet, en direct national.',
    seuil: 30,
    exposition: 100,
  },
  {
    id: 'hoop-summit',
    nom: 'Nike Hoop Summit',
    description: 'USA contre une sélection mondiale : l’occasion de se mesurer aux prospects étrangers.',
    seuil: 22,
    exposition: 88,
  },
  {
    id: 'iverson-classic',
    nom: 'Iverson Classic',
    description: 'Plus décontracté, taillé pour les highlights et la hype sur les réseaux.',
    seuil: 14,
    exposition: 74,
  },
]

/**
 * Paliers du classement national des recrues. Un prospect y entre selon son overall et
 * sa cote ; le palier décide des programmes qui le courtisent (voir la phase recrutement).
 */
export interface RankTier {
  id: string
  label: string
  /** Bornes de rang national (1 = meilleur lycéen du pays). */
  min: number
  max: number
  /** Prestige maximum des programmes qui recrutent à ce palier. */
  prestigeMax: number
  description: string
}

export const RANK_TIERS: RankTier[] = [
  { id: 'five-star-elite', label: 'Five-star — top 10 national', min: 1, max: 10, prestigeMax: 100, description: 'Phénomène générationnel : tout le pays connaît ton nom.' },
  { id: 'five-star', label: 'Five-star', min: 11, max: 30, prestigeMax: 95, description: 'Recrue d’élite : les plus grands programmes se déplacent chez toi.' },
  { id: 'four-star', label: 'Four-star', min: 31, max: 100, prestigeMax: 88, description: 'Très bon prospect : de solides programmes te veulent comme pièce maîtresse.' },
  { id: 'three-star', label: 'Three-star', min: 101, max: 250, prestigeMax: 80, description: 'Prospect à confirmer : à toi d’aller chercher ta place.' },
  { id: 'unranked', label: 'Non classé', min: 251, max: 1000, prestigeMax: 71, description: 'Sous les radars : personne ne t’attend, tout reste à prouver.' },
]

export function tierForRank(rang: number): RankTier {
  return RANK_TIERS.find((t) => rang >= t.min && rang <= t.max) ?? RANK_TIERS[RANK_TIERS.length - 1]
}
