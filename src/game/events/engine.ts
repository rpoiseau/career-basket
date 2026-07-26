import type { Player } from '../types'
import { applyDeltas } from '../attributes'
import type { Rng } from '../rng'
import { EVENTS } from './events'
import type { EventChoice, EventContext, GameEvent, Stage } from './types'

export function stageForAge(age: number): Stage {
  if (age <= 22) return 'jeune'
  if (age <= 31) return 'prime'
  return 'veteran'
}

/**
 * Sélectionne un évènement adapté à l'étape de carrière et au contexte, en évitant
 * les répétitions : on privilégie les évènements jamais vus, et à défaut on exclut
 * simplement le dernier montré.
 */
export function pickEvent(rng: Rng, ctx: EventContext, seenIds: string[]): GameEvent {
  const stage = stageForAge(ctx.player.age)
  const pool = EVENTS.filter(
    (e) => (e.stage === stage || e.stage === 'any') && (!e.condition || e.condition(ctx)),
  )
  return pickFrom(rng, pool, seenIds, ctx)
}

/** Sélectionne un évènement pré-draft (avant la draft, sans franchise). */
export function pickPredraftEvent(rng: Rng, ctx: EventContext, seenIds: string[]): GameEvent {
  const pool = EVENTS.filter(
    (e) => e.stage === 'predraft' && (!e.condition || e.condition(ctx)),
  )
  return pickFrom(rng, pool, seenIds, ctx)
}

/**
 * Tags à privilégier selon la situation courante — donne du sens au tirage plutôt
 * qu'un pur hasard uniforme (ex. vestiaire en tension → évènements « vestiaire »).
 */
function contextualTags(ctx: EventContext): string[] {
  const tags: string[] = []
  if (ctx.blessure) tags.push('sante')
  if (ctx.player.alchimie < 45) tags.push('vestiaire')
  if (ctx.isContender) tags.push('competition', 'playoffs')
  // Le caractère du joueur oriente aussi le ton des évènements qui lui arrivent.
  if (ctx.trait('diva') || ctx.trait('chouchou-medias')) tags.push('media', 'image')
  if (ctx.trait('leader-vocal')) tags.push('leadership', 'vestiaire')
  return tags
}

/** Fenêtre d'évènements récents à éviter de rejouer une fois le pool frais épuisé. */
const RECENT_WINDOW = 3

function pickFrom(rng: Rng, pool: GameEvent[], seenIds: string[], ctx?: EventContext): GameEvent {
  if (pool.length === 0) throw new Error('Aucun évènement disponible pour ce contexte.')
  const lastId = seenIds[seenIds.length - 1]
  const lastEvent = pool.find((e) => e.id === lastId)
  const fresh = pool.filter((e) => !seenIds.includes(e.id))
  if (fresh.length > 0) return weightedPick(rng, fresh, ctx, lastEvent)
  // Tous vus : on retombe sur le pool complet en évitant de rejouer les derniers vécus.
  const recent = new Set(seenIds.slice(-RECENT_WINDOW))
  const avoidRecent = pool.filter((e) => !recent.has(e.id))
  return weightedPick(rng, avoidRecent.length > 0 ? avoidRecent : pool, ctx, lastEvent)
}

/**
 * Tirage pondéré : favorise les tags pertinents pour le contexte courant et évite
 * d'enchaîner deux évènements du même thème (variété de ton d'une étape à l'autre).
 */
function weightedPick(
  rng: Rng,
  candidates: GameEvent[],
  ctx?: EventContext,
  lastEvent?: GameEvent,
): GameEvent {
  if (candidates.length === 1) return candidates[0]
  const favoredTags = ctx ? contextualTags(ctx) : []
  const weights = candidates.map((e) => {
    let w = 1
    if (favoredTags.some((t) => e.tags.includes(t))) w *= 1.8
    if (lastEvent && e.tags.some((t) => lastEvent.tags.includes(t))) w *= 0.55
    return w
  })
  const total = weights.reduce((s, w) => s + w, 0)
  let r = rng() * total
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i]
    if (r <= 0) return candidates[i]
  }
  return candidates[candidates.length - 1]
}

/** Applique un choix d'évènement au joueur et renvoie une copie mise à jour. */
export function applyChoice(player: Player, choice: EventChoice): Player {
  const e = choice.effects
  const standing = { ...player.standing }
  for (const [k, v] of Object.entries(e.standing ?? {})) {
    standing[k as keyof typeof standing] = clamp(standing[k as keyof typeof standing] + (v ?? 0), 0, 100)
  }
  return {
    ...player,
    attrs: e.attrs ? applyDeltas(player.attrs, e.attrs) : player.attrs,
    argent: round1(player.argent + (e.argent ?? 0)),
    sante: clamp(player.sante + (e.sante ?? 0), 30, 100),
    standing,
    alchimie: clamp(player.alchimie + (e.alchimie ?? 0), 0, 100),
  }
}

/** Résout le texte de conséquence d'un choix, statique ou dépendant du contexte. */
export function resolveResultText(choice: EventChoice, ctx: EventContext): string {
  return typeof choice.resultText === 'function' ? choice.resultText(ctx) : choice.resultText
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(v)))
}
function round1(v: number): number {
  return Math.round(v * 10) / 10
}
