import type { Attributes, Career, Player, SeasonRecord, Standing, Team } from '../types'
import type { TendanceKey } from '../traits'

export type Stage = 'predraft' | 'jeune' | 'prime' | 'veteran' | 'any'

export interface EventEffects {
  attrs?: Partial<Attributes>
  argent?: number // M$
  sante?: number
  /** Effets sur le statut public (voir `Standing`) : une facette monte, une autre peut baisser. */
  standing?: Partial<Standing>
  alchimie?: number
  /** Modificateur de cote de draft (pré-draft uniquement) : + = meilleur rang. */
  draftStock?: number
  /**
   * Bascule des compteurs latents de personnalité (voir `traits.ts`). N'affecte rien
   * dans l'immédiat : c'est leur accumulation qui, au-delà d'un seuil, cristallise un trait.
   */
  tendance?: Partial<Record<TendanceKey, number>>
}

export interface EventChoice {
  label: string
  /** Effets appliqués au joueur si ce choix est retenu. */
  effects: EventEffects
  /**
   * Texte de conséquence affiché après le choix. Une fonction du contexte permet de
   * refléter l'overall, le rival ou les cumuls réels du joueur plutôt qu'un texte figé.
   */
  resultText: string | ((ctx: EventContext) => string)
}

/**
 * Contexte fourni à l'engine pour filtrer les évènements conditionnels et choisir
 * un évènement adapté à la situation courante de la carrière. `aChoisi`/`trait` sont
 * des raccourcis pratiques pour écrire des conditions expressives (choix passés, traits
 * cristallisés) sans que chaque évènement n'ait à connaître la structure de `Career`.
 */
export interface EventContext {
  player: Player
  team: Team | null
  ovr: number
  cumul: Career['cumul']
  lastSeason: SeasonRecord | null
  blessure: string | null
  /** L'équipe actuelle vise le titre (force élevée). */
  isContender: boolean
  /** Nombre de titres déjà gagnés. */
  titres: number
  /** Statut public courant (voir `Standing`). */
  standing: Standing
  /** Traits de caractère déjà cristallisés. */
  traits: string[]
  /** Nom du rival de classe de draft, s'il a déjà été désigné (après la draft). */
  rivalName: string | null
  /** Overall courant du rival, pour comparer les trajectoires. */
  rivalOvr: number | null
  /** A-t-on déjà pris ce choix précis (`${eventId}:${choiceIndex}`) plus tôt dans la carrière ? */
  aChoisi: (choiceId: string) => boolean
  /** Ce trait est-il cristallisé ? */
  trait: (traitId: string) => boolean
}

export interface GameEvent {
  id: string
  stage: Stage
  tags: string[]
  /** Titre court affiché en tête de carte. */
  titre: string
  text: string
  choices: EventChoice[]
  /** Filtre optionnel : l'évènement n'est proposé que si la condition est vraie. */
  condition?: (ctx: EventContext) => boolean
}
