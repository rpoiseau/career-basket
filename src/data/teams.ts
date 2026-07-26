import type { Team } from '../game/types'

// 30 franchises NBA réelles.
// `force` n'est qu'une valeur de départ : dès qu'une ligue vivante existe, la force réelle
// est recalculée depuis l'effectif (`computeTeamForce` dans `src/game/league.ts`).
// `marche` pèse sur les revenus hors terrain, `fenetre` sur le type d'offres reçues,
// `masseSalariale` (M$) sur la capacité à signer (cap ~154 M$, taxe ~188 M$).
export const TEAMS: Team[] = [
  { id: 'BOS', ville: 'Boston', nom: 'Celtics', abbr: 'BOS', conference: 'Est', couleur: '#007a33', force: 82, marche: 'grand', fenetre: 'win-now', masseSalariale: 196, coachId: 'mazzulla-joe' },
  { id: 'BKN', ville: 'Brooklyn', nom: 'Nets', abbr: 'BKN', conference: 'Est', couleur: '#000000', force: 55, marche: 'grand', fenetre: 'tanking', masseSalariale: 118, coachId: 'fernandez-jordi' },
  { id: 'NYK', ville: 'New York', nom: 'Knicks', abbr: 'NYK', conference: 'Est', couleur: '#f58426', force: 84, marche: 'grand', fenetre: 'contender', masseSalariale: 199, coachId: 'brown-mike' },
  { id: 'PHI', ville: 'Philadelphie', nom: '76ers', abbr: 'PHI', conference: 'Est', couleur: '#006bb6', force: 74, marche: 'grand', fenetre: 'win-now', masseSalariale: 189, coachId: 'nurse-nick' },
  { id: 'TOR', ville: 'Toronto', nom: 'Raptors', abbr: 'TOR', conference: 'Est', couleur: '#ce1141', force: 68, marche: 'moyen', fenetre: 'retool', masseSalariale: 178, coachId: 'rajakovic-darko' },
  { id: 'CHI', ville: 'Chicago', nom: 'Bulls', abbr: 'CHI', conference: 'Est', couleur: '#ce1141', force: 60, marche: 'grand', fenetre: 'retool', masseSalariale: 152, coachId: 'donovan-billy' },
  { id: 'CLE', ville: 'Cleveland', nom: 'Cavaliers', abbr: 'CLE', conference: 'Est', couleur: '#860038', force: 86, marche: 'petit', fenetre: 'contender', masseSalariale: 203, coachId: 'atkinson-kenny' },
  { id: 'DET', ville: 'Détroit', nom: 'Pistons', abbr: 'DET', conference: 'Est', couleur: '#c8102e', force: 76, marche: 'moyen', fenetre: 'win-now', masseSalariale: 161, coachId: 'bickerstaff-jb' },
  { id: 'IND', ville: 'Indiana', nom: 'Pacers', abbr: 'IND', conference: 'Est', couleur: '#fdbb30', force: 72, marche: 'petit', fenetre: 'retool', masseSalariale: 170, coachId: 'carlisle-rick' },
  { id: 'MIL', ville: 'Milwaukee', nom: 'Bucks', abbr: 'MIL', conference: 'Est', couleur: '#00471b', force: 73, marche: 'petit', fenetre: 'win-now', masseSalariale: 181, coachId: 'rivers-doc' },
  { id: 'ATL', ville: 'Atlanta', nom: 'Hawks', abbr: 'ATL', conference: 'Est', couleur: '#e03a3e', force: 78, marche: 'moyen', fenetre: 'win-now', masseSalariale: 174, coachId: 'snyder-quin' },
  { id: 'CHA', ville: 'Charlotte', nom: 'Hornets', abbr: 'CHA', conference: 'Est', couleur: '#1d1160', force: 56, marche: 'petit', fenetre: 'tanking', masseSalariale: 141, coachId: 'lee-charles' },
  { id: 'MIA', ville: 'Miami', nom: 'Heat', abbr: 'MIA', conference: 'Est', couleur: '#98002e', force: 74, marche: 'grand', fenetre: 'win-now', masseSalariale: 183, coachId: 'spoelstra-erik' },
  { id: 'ORL', ville: 'Orlando', nom: 'Magic', abbr: 'ORL', conference: 'Est', couleur: '#0077c0', force: 81, marche: 'moyen', fenetre: 'contender', masseSalariale: 186, coachId: 'mosley-jamahl' },
  { id: 'WAS', ville: 'Washington', nom: 'Wizards', abbr: 'WAS', conference: 'Est', couleur: '#002b5c', force: 48, marche: 'moyen', fenetre: 'tanking', masseSalariale: 132, coachId: 'keefe-brian' },
  { id: 'DEN', ville: 'Denver', nom: 'Nuggets', abbr: 'DEN', conference: 'Ouest', couleur: '#0e2240', force: 87, marche: 'moyen', fenetre: 'contender', masseSalariale: 192, coachId: 'adelman-david' },
  { id: 'MIN', ville: 'Minnesota', nom: 'Timberwolves', abbr: 'MIN', conference: 'Ouest', couleur: '#0c2340', force: 82, marche: 'moyen', fenetre: 'contender', masseSalariale: 198, coachId: 'finch-chris' },
  { id: 'OKC', ville: 'Oklahoma City', nom: 'Thunder', abbr: 'OKC', conference: 'Ouest', couleur: '#007ac1', force: 93, marche: 'petit', fenetre: 'contender', masseSalariale: 176, coachId: 'daigneault-mark' },
  { id: 'POR', ville: 'Portland', nom: 'Trail Blazers', abbr: 'POR', conference: 'Ouest', couleur: '#e03a3e', force: 58, marche: 'petit', fenetre: 'retool', masseSalariale: 155, coachId: 'billups-chauncey' },
  { id: 'UTA', ville: 'Utah', nom: 'Jazz', abbr: 'UTA', conference: 'Ouest', couleur: '#002b5c', force: 50, marche: 'petit', fenetre: 'tanking', masseSalariale: 137, coachId: 'hardy-will' },
  { id: 'GSW', ville: 'Golden State', nom: 'Warriors', abbr: 'GSW', conference: 'Ouest', couleur: '#1d428a', force: 76, marche: 'grand', fenetre: 'win-now', masseSalariale: 204, coachId: 'kerr-steve' },
  { id: 'LAC', ville: 'Los Angeles', nom: 'Clippers', abbr: 'LAC', conference: 'Ouest', couleur: '#c8102e', force: 75, marche: 'grand', fenetre: 'win-now', masseSalariale: 195, coachId: 'lue-tyronn' },
  { id: 'LAL', ville: 'Los Angeles', nom: 'Lakers', abbr: 'LAL', conference: 'Ouest', couleur: '#552583', force: 83, marche: 'grand', fenetre: 'contender', masseSalariale: 190, coachId: 'redick-jj' },
  { id: 'PHX', ville: 'Phoenix', nom: 'Suns', abbr: 'PHX', conference: 'Ouest', couleur: '#e56020', force: 64, marche: 'moyen', fenetre: 'retool', masseSalariale: 168, coachId: 'ott-jordan' },
  { id: 'SAC', ville: 'Sacramento', nom: 'Kings', abbr: 'SAC', conference: 'Ouest', couleur: '#5a2d81', force: 62, marche: 'moyen', fenetre: 'retool', masseSalariale: 172, coachId: 'christie-doug' },
  { id: 'DAL', ville: 'Dallas', nom: 'Mavericks', abbr: 'DAL', conference: 'Ouest', couleur: '#00538c', force: 72, marche: 'grand', fenetre: 'win-now', masseSalariale: 187, coachId: 'kidd-jason' },
  { id: 'HOU', ville: 'Houston', nom: 'Rockets', abbr: 'HOU', conference: 'Ouest', couleur: '#ce1141', force: 88, marche: 'grand', fenetre: 'contender', masseSalariale: 194, coachId: 'udoka-ime' },
  { id: 'MEM', ville: 'Memphis', nom: 'Grizzlies', abbr: 'MEM', conference: 'Ouest', couleur: '#5d76a9', force: 69, marche: 'petit', fenetre: 'retool', masseSalariale: 175, coachId: 'iisalo-tuomas' },
  { id: 'NOP', ville: 'La Nouvelle-Orléans', nom: 'Pelicans', abbr: 'NOP', conference: 'Ouest', couleur: '#0c2340', force: 59, marche: 'petit', fenetre: 'retool', masseSalariale: 166, coachId: 'green-willie' },
  { id: 'SAS', ville: 'San Antonio', nom: 'Spurs', abbr: 'SAS', conference: 'Ouest', couleur: '#c4ced4', force: 80, marche: 'moyen', fenetre: 'win-now', masseSalariale: 158, coachId: 'johnson-mitch' },
]

/** Plafond salarial et seuil de taxe de luxe, en M$ (ordre de grandeur NBA actuel). */
export const SALARY_CAP = 154.6
export const LUXURY_TAX = 187.9
/** Second tablier : au-delà, une franchise ne peut quasiment plus se renforcer. */
export const SECOND_APRON = 207.8

const TEAM_MAP = new Map(TEAMS.map((t) => [t.id, t]))

export function getTeam(id: string): Team {
  const t = TEAM_MAP.get(id)
  if (!t) throw new Error(`Équipe inconnue : ${id}`)
  return t
}

export function teamsOfConference(conference: 'Est' | 'Ouest'): Team[] {
  return TEAMS.filter((t) => t.conference === conference)
}

export const FENETRE_LABELS: Record<Team['fenetre'], string> = {
  contender: 'Contender',
  'win-now': 'Fenêtre ouverte',
  retool: 'Reconstruction',
  tanking: 'Tanking',
}

export const MARCHE_LABELS: Record<Team['marche'], string> = {
  grand: 'Grand marché',
  moyen: 'Marché moyen',
  petit: 'Petit marché',
}
