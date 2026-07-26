// Catalogue des distinctions NBA réelles. Les libellés servent partout : bilan de saison,
// historique de carrière, palmarès final et conditions de supermax (voir `contracts.ts`).

export type AwardId =
  | 'mvp'
  | 'dpoy'
  | 'roy'
  | 'mip'
  | 'sixth-man'
  | 'clutch'
  | 'all-star'
  | 'all-star-mvp'
  | 'all-nba-1'
  | 'all-nba-2'
  | 'all-nba-3'
  | 'all-defensive-1'
  | 'all-defensive-2'
  | 'all-rookie-1'
  | 'all-rookie-2'
  | 'champion'
  | 'finals-mvp'
  | 'conf-finals-mvp-est'
  | 'conf-finals-mvp-ouest'
  | 'scoring-title'
  | 'rebound-title'
  | 'assist-title'

export interface Award {
  id: AwardId
  label: string
  /** Libellé court pour les pastilles serrées. */
  court: string
  icone: string
  /** Regroupement d'affichage dans le palmarès. */
  famille: 'individuel' | 'equipe-type' | 'titre' | 'leader'
}

export const AWARDS: Award[] = [
  { id: 'mvp', label: 'MVP', court: 'MVP', icone: '👑', famille: 'individuel' },
  { id: 'dpoy', label: 'Défenseur de l’année', court: 'DPOY', icone: '🛡️', famille: 'individuel' },
  { id: 'roy', label: 'Rookie de l’année', court: 'ROY', icone: '🌱', famille: 'individuel' },
  { id: 'mip', label: 'Joueur ayant le plus progressé', court: 'MIP', icone: '📈', famille: 'individuel' },
  { id: 'sixth-man', label: 'Sixième homme de l’année', court: '6MOTY', icone: '🔋', famille: 'individuel' },
  { id: 'clutch', label: 'Clutch Player of the Year', court: 'Clutch', icone: '⏱️', famille: 'individuel' },
  { id: 'all-star', label: 'All-Star', court: 'All-Star', icone: '⭐', famille: 'individuel' },
  { id: 'all-star-mvp', label: 'MVP du All-Star Game', court: 'MVP ASG', icone: '🌟', famille: 'individuel' },

  { id: 'all-nba-1', label: 'All-NBA First Team', court: 'All-NBA 1', icone: '🥇', famille: 'equipe-type' },
  { id: 'all-nba-2', label: 'All-NBA Second Team', court: 'All-NBA 2', icone: '🥈', famille: 'equipe-type' },
  { id: 'all-nba-3', label: 'All-NBA Third Team', court: 'All-NBA 3', icone: '🥉', famille: 'equipe-type' },
  { id: 'all-defensive-1', label: 'All-Defensive First Team', court: 'All-Def 1', icone: '🔒', famille: 'equipe-type' },
  { id: 'all-defensive-2', label: 'All-Defensive Second Team', court: 'All-Def 2', icone: '🔐', famille: 'equipe-type' },
  { id: 'all-rookie-1', label: 'All-Rookie First Team', court: 'All-Rookie 1', icone: '🐣', famille: 'equipe-type' },
  { id: 'all-rookie-2', label: 'All-Rookie Second Team', court: 'All-Rookie 2', icone: '🐤', famille: 'equipe-type' },

  { id: 'champion', label: 'Champion NBA', court: 'Champion', icone: '🏆', famille: 'titre' },
  { id: 'finals-mvp', label: 'MVP des Finales', court: 'MVP Finales', icone: '🏅', famille: 'titre' },
  { id: 'conf-finals-mvp-est', label: 'Trophée Larry Bird', court: 'Larry Bird', icone: '🍀', famille: 'titre' },
  { id: 'conf-finals-mvp-ouest', label: 'Trophée Magic Johnson', court: 'Magic Johnson', icone: '✨', famille: 'titre' },

  { id: 'scoring-title', label: 'Meilleur marqueur de la ligue', court: 'Top scoreur', icone: '🎯', famille: 'leader' },
  { id: 'rebound-title', label: 'Meilleur rebondeur de la ligue', court: 'Top rebondeur', icone: '🪣', famille: 'leader' },
  { id: 'assist-title', label: 'Meilleur passeur de la ligue', court: 'Top passeur', icone: '🎁', famille: 'leader' },
]

const BY_ID = new Map(AWARDS.map((a) => [a.id, a]))
const BY_LABEL = new Map(AWARDS.map((a) => [a.label, a]))

export function getAward(id: AwardId): Award {
  const a = BY_ID.get(id)
  if (!a) throw new Error(`Distinction inconnue : ${id}`)
  return a
}

/** Retrouve une distinction depuis son libellé (les saisons stockent des libellés). */
export function awardByLabel(label: string): Award | undefined {
  return BY_LABEL.get(label)
}

/** Libellé d'une distinction, tel que stocké dans `SeasonRecord.trophies`. */
export function awardLabel(id: AwardId): string {
  return getAward(id).label
}

/** Les trois équipes-types All-NBA, du plus au moins prestigieux. */
export const ALL_NBA_TIERS: AwardId[] = ['all-nba-1', 'all-nba-2', 'all-nba-3']
export const ALL_DEFENSIVE_TIERS: AwardId[] = ['all-defensive-1', 'all-defensive-2']
export const ALL_ROOKIE_TIERS: AwardId[] = ['all-rookie-1', 'all-rookie-2']

/** Une sélection All-NBA (tous niveaux) : condition du supermax. */
export function isAllNBA(label: string): boolean {
  return ALL_NBA_TIERS.some((id) => awardLabel(id) === label)
}
