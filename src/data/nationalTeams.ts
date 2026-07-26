// Sélections nationales réelles et calendrier international. Le pays d'origine du joueur
// (`Player.paysOrigine`) décide de la sélection qu'il peut rejoindre l'été venu.

export interface NationalTeam {
  /** Doit correspondre exactement à un `paysOrigine` (voir `src/data/names.ts`). */
  pays: string
  code: string
  drapeau: string
  /** Force de la sélection, 0–100 : pèse sur les chances de médaille. */
  force: number
  /** Sélectionner un joueur d'un tel pays est plus ou moins exigeant. */
  exigence: number
}

export const NATIONAL_TEAMS: NationalTeam[] = [
  { pays: 'États-Unis', code: 'USA', drapeau: '🇺🇸', force: 97, exigence: 92 },
  { pays: 'Serbie', code: 'SRB', drapeau: '🇷🇸', force: 89, exigence: 78 },
  { pays: 'Canada', code: 'CAN', drapeau: '🇨🇦', force: 87, exigence: 76 },
  { pays: 'France', code: 'FRA', drapeau: '🇫🇷', force: 86, exigence: 74 },
  { pays: 'Allemagne', code: 'GER', drapeau: '🇩🇪', force: 85, exigence: 73 },
  { pays: 'Espagne', code: 'ESP', drapeau: '🇪🇸', force: 80, exigence: 70 },
  { pays: 'Grèce', code: 'GRE', drapeau: '🇬🇷', force: 79, exigence: 68 },
  { pays: 'Australie', code: 'AUS', drapeau: '🇦🇺', force: 78, exigence: 68 },
  { pays: 'Slovénie', code: 'SLO', drapeau: '🇸🇮', force: 74, exigence: 60 },
  { pays: 'Lituanie', code: 'LTU', drapeau: '🇱🇹', force: 74, exigence: 62 },
  { pays: 'Italie', code: 'ITA', drapeau: '🇮🇹', force: 72, exigence: 62 },
  { pays: 'Turquie', code: 'TUR', drapeau: '🇹🇷', force: 72, exigence: 62 },
  { pays: 'Brésil', code: 'BRA', drapeau: '🇧🇷', force: 68, exigence: 58 },
  { pays: 'Nigeria', code: 'NGR', drapeau: '🇳🇬', force: 66, exigence: 55 },
  { pays: 'Cameroun', code: 'CMR', drapeau: '🇨🇲', force: 58, exigence: 48 },
  { pays: 'Sénégal', code: 'SEN', drapeau: '🇸🇳', force: 58, exigence: 48 },
]

const BY_PAYS = new Map(NATIONAL_TEAMS.map((n) => [n.pays, n]))

export function nationalTeamOf(pays: string): NationalTeam | undefined {
  return BY_PAYS.get(pays)
}

export type CompetitionType = 'JO' | 'Mondial' | 'Continental'

export interface Competition {
  type: CompetitionType
  annee: number
  nom: string
  lieu: string
  /** Prestige de la médaille, pèse sur le palmarès et la réputation. */
  prestige: number
}

/** Éditions annoncées ; au-delà, `competitionFor` prolonge les cycles. */
const EDITIONS_CONNUES: Competition[] = [
  { type: 'Mondial', annee: 2027, nom: 'Coupe du monde FIBA', lieu: 'Qatar', prestige: 80 },
  { type: 'JO', annee: 2028, nom: 'Jeux Olympiques', lieu: 'Los Angeles', prestige: 100 },
  { type: 'Mondial', annee: 2031, nom: 'Coupe du monde FIBA', lieu: 'à désigner', prestige: 80 },
  { type: 'JO', annee: 2032, nom: 'Jeux Olympiques', lieu: 'Brisbane', prestige: 100 },
]

const CONNUES = new Map(EDITIONS_CONNUES.map((c) => [c.annee, c]))

/**
 * Compétition internationale de l'été `annee`, s'il y en a une. Les Jeux tombent sur
 * les années bissextiles du cycle 2028, la Coupe du monde sur le cycle 2027.
 */
export function competitionFor(annee: number): Competition | null {
  const connue = CONNUES.get(annee)
  if (connue) return connue
  if ((annee - 2028) % 4 === 0 && annee > 2028) {
    return { type: 'JO', annee, nom: 'Jeux Olympiques', lieu: 'à désigner', prestige: 100 }
  }
  if ((annee - 2027) % 4 === 0 && annee > 2027) {
    return { type: 'Mondial', annee, nom: 'Coupe du monde FIBA', lieu: 'à désigner', prestige: 80 }
  }
  return null
}

export type Medaille = 'Or' | 'Argent' | 'Bronze' | null

export const MEDAILLE_ICONES: Record<'Or' | 'Argent' | 'Bronze', string> = {
  Or: '🥇',
  Argent: '🥈',
  Bronze: '🥉',
}
