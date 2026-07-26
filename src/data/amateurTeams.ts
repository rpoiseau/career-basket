import type { AmateurTeam, Ligue } from '../game/types'

// Équipes amateur/étrangères réelles où un prospect peut se former avant la draft NBA.
// `prestige` (0–100) pèse sur le bonus de formation et sur la cote de draft.
// Les couleurs sont choisies pour rester lisibles en pastille (texte blanc).

/** ~16 grands programmes NCAA. */
export const NCAA_TEAMS: AmateurTeam[] = [
  { id: 'ncaa-duke', nom: 'Duke Blue Devils', lieu: 'Durham, NC', abbr: 'DUKE', ligue: 'NCAA', couleur: '#003087', prestige: 95 },
  { id: 'ncaa-kentucky', nom: 'Kentucky Wildcats', lieu: 'Lexington, KY', abbr: 'UK', ligue: 'NCAA', couleur: '#0033a0', prestige: 93 },
  { id: 'ncaa-kansas', nom: 'Kansas Jayhawks', lieu: 'Lawrence, KS', abbr: 'KU', ligue: 'NCAA', couleur: '#0051ba', prestige: 92 },
  { id: 'ncaa-unc', nom: 'North Carolina Tar Heels', lieu: 'Chapel Hill, NC', abbr: 'UNC', ligue: 'NCAA', couleur: '#4b9cd3', prestige: 91 },
  { id: 'ncaa-uconn', nom: 'UConn Huskies', lieu: 'Storrs, CT', abbr: 'UCONN', ligue: 'NCAA', couleur: '#0c2340', prestige: 89 },
  { id: 'ncaa-ucla', nom: 'UCLA Bruins', lieu: 'Los Angeles, CA', abbr: 'UCLA', ligue: 'NCAA', couleur: '#2d68c4', prestige: 88 },
  { id: 'ncaa-gonzaga', nom: 'Gonzaga Bulldogs', lieu: 'Spokane, WA', abbr: 'ZAGS', ligue: 'NCAA', couleur: '#002967', prestige: 86 },
  { id: 'ncaa-houston', nom: 'Houston Cougars', lieu: 'Houston, TX', abbr: 'UH', ligue: 'NCAA', couleur: '#c8102e', prestige: 85 },
  { id: 'ncaa-msu', nom: 'Michigan State Spartans', lieu: 'East Lansing, MI', abbr: 'MSU', ligue: 'NCAA', couleur: '#18453b', prestige: 84 },
  { id: 'ncaa-arizona', nom: 'Arizona Wildcats', lieu: 'Tucson, AZ', abbr: 'ARIZ', ligue: 'NCAA', couleur: '#003366', prestige: 83 },
  { id: 'ncaa-villanova', nom: 'Villanova Wildcats', lieu: 'Villanova, PA', abbr: 'NOVA', ligue: 'NCAA', couleur: '#00205b', prestige: 82 },
  { id: 'ncaa-baylor', nom: 'Baylor Bears', lieu: 'Waco, TX', abbr: 'BAY', ligue: 'NCAA', couleur: '#154734', prestige: 81 },
  { id: 'ncaa-tennessee', nom: 'Tennessee Volunteers', lieu: 'Knoxville, TN', abbr: 'TENN', ligue: 'NCAA', couleur: '#58595b', prestige: 80 },
  { id: 'ncaa-purdue', nom: 'Purdue Boilermakers', lieu: 'West Lafayette, IN', abbr: 'PUR', ligue: 'NCAA', couleur: '#9c7c34', prestige: 80 },
  { id: 'ncaa-michigan', nom: 'Michigan Wolverines', lieu: 'Ann Arbor, MI', abbr: 'MICH', ligue: 'NCAA', couleur: '#00274c', prestige: 79 },
  { id: 'ncaa-indiana', nom: 'Indiana Hoosiers', lieu: 'Bloomington, IN', abbr: 'IND', ligue: 'NCAA', couleur: '#990000', prestige: 78 },
]

/** ~18 clubs EuroLeague. */
export const EUROLEAGUE_TEAMS: AmateurTeam[] = [
  { id: 'el-real', nom: 'Real Madrid', lieu: 'Madrid, Espagne', abbr: 'RMB', ligue: 'EuroLeague', couleur: '#0b428a', prestige: 95 },
  { id: 'el-barca', nom: 'FC Barcelone', lieu: 'Barcelone, Espagne', abbr: 'FCB', ligue: 'EuroLeague', couleur: '#a50044', prestige: 92 },
  { id: 'el-olympiacos', nom: 'Olympiacos', lieu: 'Le Pirée, Grèce', abbr: 'OLY', ligue: 'EuroLeague', couleur: '#e30613', prestige: 91 },
  { id: 'el-pao', nom: 'Panathinaïkos', lieu: 'Athènes, Grèce', abbr: 'PAO', ligue: 'EuroLeague', couleur: '#007a33', prestige: 90 },
  { id: 'el-fener', nom: 'Fenerbahçe', lieu: 'Istanbul, Turquie', abbr: 'FEN', ligue: 'EuroLeague', couleur: '#00285e', prestige: 90 },
  { id: 'el-monaco', nom: 'AS Monaco', lieu: 'Monaco', abbr: 'ASM', ligue: 'EuroLeague', couleur: '#e2001a', prestige: 88 },
  { id: 'el-efes', nom: 'Anadolu Efes', lieu: 'Istanbul, Turquie', abbr: 'EFS', ligue: 'EuroLeague', couleur: '#002d62', prestige: 88 },
  { id: 'el-maccabi', nom: 'Maccabi Tel-Aviv', lieu: 'Tel-Aviv, Israël', abbr: 'MTA', ligue: 'EuroLeague', couleur: '#0038a8', prestige: 87 },
  { id: 'el-zalgiris', nom: 'Žalgiris Kaunas', lieu: 'Kaunas, Lituanie', abbr: 'ZAL', ligue: 'EuroLeague', couleur: '#00694a', prestige: 86 },
  { id: 'el-milan', nom: 'Olimpia Milan', lieu: 'Milan, Italie', abbr: 'MIL', ligue: 'EuroLeague', couleur: '#c8102e', prestige: 85 },
  { id: 'el-partizan', nom: 'Partizan Belgrade', lieu: 'Belgrade, Serbie', abbr: 'PAR', ligue: 'EuroLeague', couleur: '#1a1a1a', prestige: 85 },
  { id: 'el-bayern', nom: 'Bayern Munich', lieu: 'Munich, Allemagne', abbr: 'FCB-M', ligue: 'EuroLeague', couleur: '#dc052d', prestige: 84 },
  { id: 'el-virtus', nom: 'Virtus Bologne', lieu: 'Bologne, Italie', abbr: 'VIR', ligue: 'EuroLeague', couleur: '#1a1a1a', prestige: 84 },
  { id: 'el-zvezda', nom: 'Étoile Rouge Belgrade', lieu: 'Belgrade, Serbie', abbr: 'CZV', ligue: 'EuroLeague', couleur: '#c4122e', prestige: 83 },
  { id: 'el-baskonia', nom: 'Baskonia', lieu: 'Vitoria-Gasteiz, Espagne', abbr: 'BKN', ligue: 'EuroLeague', couleur: '#0033a0', prestige: 83 },
  { id: 'el-asvel', nom: 'LDLC ASVEL', lieu: 'Villeurbanne, France', abbr: 'ASV', ligue: 'EuroLeague', couleur: '#2b2b2b', prestige: 82 },
  { id: 'el-valence', nom: 'Valence Basket', lieu: 'Valence, Espagne', abbr: 'VAL', ligue: 'EuroLeague', couleur: '#e67e00', prestige: 82 },
  { id: 'el-paris', nom: 'Paris Basketball', lieu: 'Paris, France', abbr: 'PBB', ligue: 'EuroLeague', couleur: '#c4122e', prestige: 80 },
]

/** ~9 franchises G-League, dont l'emblématique équipe usine à draft. */
export const GLEAGUE_TEAMS: AmateurTeam[] = [
  { id: 'gl-ignite', nom: 'G-League Ignite', lieu: 'Henderson, NV', abbr: 'IGN', ligue: 'GLeague', couleur: '#00b2a9', prestige: 88 },
  { id: 'gl-southbay', nom: 'South Bay Lakers', lieu: 'El Segundo, CA', abbr: 'SBL', ligue: 'GLeague', couleur: '#552583', prestige: 71 },
  { id: 'gl-delaware', nom: 'Delaware Blue Coats', lieu: 'Wilmington, DE', abbr: 'DEL', ligue: 'GLeague', couleur: '#002b5c', prestige: 70 },
  { id: 'gl-santacruz', nom: 'Santa Cruz Warriors', lieu: 'Santa Cruz, CA', abbr: 'SCW', ligue: 'GLeague', couleur: '#1d428a', prestige: 70 },
  { id: 'gl-riogrande', nom: 'Rio Grande Valley Vipers', lieu: 'Edinburg, TX', abbr: 'RGV', ligue: 'GLeague', couleur: '#ba0c2f', prestige: 68 },
  { id: 'gl-austin', nom: 'Austin Spurs', lieu: 'Austin, TX', abbr: 'AUS', ligue: 'GLeague', couleur: '#2b2b2b', prestige: 68 },
  { id: 'gl-maine', nom: 'Maine Celtics', lieu: 'Portland, ME', abbr: 'MNE', ligue: 'GLeague', couleur: '#007a33', prestige: 67 },
  { id: 'gl-okc', nom: 'Oklahoma City Blue', lieu: 'Oklahoma City, OK', abbr: 'OKB', ligue: 'GLeague', couleur: '#007ac1', prestige: 66 },
  { id: 'gl-cleveland', nom: 'Cleveland Charge', lieu: 'Cleveland, OH', abbr: 'CLC', ligue: 'GLeague', couleur: '#860038', prestige: 65 },
]

export const AMATEUR_TEAMS: AmateurTeam[] = [...NCAA_TEAMS, ...EUROLEAGUE_TEAMS, ...GLEAGUE_TEAMS]

const AMATEUR_MAP = new Map(AMATEUR_TEAMS.map((t) => [t.id, t]))

export function getAmateurTeam(id: string): AmateurTeam {
  const t = AMATEUR_MAP.get(id)
  if (!t) throw new Error(`Équipe amateur inconnue : ${id}`)
  return t
}

export function teamsByLigue(ligue: Ligue): AmateurTeam[] {
  return AMATEUR_TEAMS.filter((t) => t.ligue === ligue)
}

/** Libellés d'affichage des filières. */
export const LIGUE_LABELS: Record<Ligue, string> = {
  NCAA: 'NCAA (université)',
  EuroLeague: 'EuroLeague (Europe)',
  GLeague: 'G-League',
}
