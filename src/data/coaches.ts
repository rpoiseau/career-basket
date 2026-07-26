import type { Coach, CoachStyle } from '../game/types'

// Entraîneurs NBA réels (saison 2025-26). Le style oriente la production offensive et
// le rôle accordé, la patience décide de la vitesse à laquelle un jeune gagne ses minutes.

export const COACHES: Coach[] = [
  // ─────────────── Est ───────────────
  { id: 'mazzulla-joe', prenom: 'Joe', nom: 'Mazzulla', teamId: 'BOS', style: 'offensif', patience: 62 },
  { id: 'fernandez-jordi', prenom: 'Jordi', nom: 'Fernández', teamId: 'BKN', style: 'exigeant', patience: 78 },
  { id: 'brown-mike', prenom: 'Mike', nom: 'Brown', teamId: 'NYK', style: 'offensif', patience: 55 },
  { id: 'nurse-nick', prenom: 'Nick', nom: 'Nurse', teamId: 'PHI', style: 'exigeant', patience: 45 },
  { id: 'rajakovic-darko', prenom: 'Darko', nom: 'Rajaković', teamId: 'TOR', style: 'player-coach', patience: 80 },
  { id: 'donovan-billy', prenom: 'Billy', nom: 'Donovan', teamId: 'CHI', style: 'offensif', patience: 68 },
  { id: 'atkinson-kenny', prenom: 'Kenny', nom: 'Atkinson', teamId: 'CLE', style: 'offensif', patience: 66 },
  { id: 'bickerstaff-jb', prenom: 'J.B.', nom: 'Bickerstaff', teamId: 'DET', style: 'defensif', patience: 72 },
  { id: 'carlisle-rick', prenom: 'Rick', nom: 'Carlisle', teamId: 'IND', style: 'exigeant', patience: 58 },
  { id: 'rivers-doc', prenom: 'Doc', nom: 'Rivers', teamId: 'MIL', style: 'player-coach', patience: 48 },
  { id: 'snyder-quin', prenom: 'Quin', nom: 'Snyder', teamId: 'ATL', style: 'offensif', patience: 70 },
  { id: 'lee-charles', prenom: 'Charles', nom: 'Lee', teamId: 'CHA', style: 'defensif', patience: 82 },
  { id: 'spoelstra-erik', prenom: 'Erik', nom: 'Spoelstra', teamId: 'MIA', style: 'exigeant', patience: 52 },
  { id: 'mosley-jamahl', prenom: 'Jamahl', nom: 'Mosley', teamId: 'ORL', style: 'player-coach', patience: 76 },
  { id: 'keefe-brian', prenom: 'Brian', nom: 'Keefe', teamId: 'WAS', style: 'player-coach', patience: 88 },
  // ─────────────── Ouest ───────────────
  { id: 'adelman-david', prenom: 'David', nom: 'Adelman', teamId: 'DEN', style: 'offensif', patience: 64 },
  { id: 'finch-chris', prenom: 'Chris', nom: 'Finch', teamId: 'MIN', style: 'offensif', patience: 60 },
  { id: 'daigneault-mark', prenom: 'Mark', nom: 'Daigneault', teamId: 'OKC', style: 'defensif', patience: 74 },
  { id: 'billups-chauncey', prenom: 'Chauncey', nom: 'Billups', teamId: 'POR', style: 'defensif', patience: 78 },
  { id: 'hardy-will', prenom: 'Will', nom: 'Hardy', teamId: 'UTA', style: 'player-coach', patience: 86 },
  { id: 'kerr-steve', prenom: 'Steve', nom: 'Kerr', teamId: 'GSW', style: 'offensif', patience: 42 },
  { id: 'lue-tyronn', prenom: 'Tyronn', nom: 'Lue', teamId: 'LAC', style: 'exigeant', patience: 46 },
  { id: 'redick-jj', prenom: 'JJ', nom: 'Redick', teamId: 'LAL', style: 'offensif', patience: 50 },
  { id: 'ott-jordan', prenom: 'Jordan', nom: 'Ott', teamId: 'PHX', style: 'offensif', patience: 72 },
  { id: 'christie-doug', prenom: 'Doug', nom: 'Christie', teamId: 'SAC', style: 'player-coach', patience: 75 },
  { id: 'kidd-jason', prenom: 'Jason', nom: 'Kidd', teamId: 'DAL', style: 'exigeant', patience: 54 },
  { id: 'udoka-ime', prenom: 'Ime', nom: 'Udoka', teamId: 'HOU', style: 'defensif', patience: 56 },
  { id: 'iisalo-tuomas', prenom: 'Tuomas', nom: 'Iisalo', teamId: 'MEM', style: 'offensif', patience: 73 },
  { id: 'green-willie', prenom: 'Willie', nom: 'Green', teamId: 'NOP', style: 'player-coach', patience: 74 },
  { id: 'johnson-mitch', prenom: 'Mitch', nom: 'Johnson', teamId: 'SAS', style: 'defensif', patience: 84 },
]

const BY_ID = new Map(COACHES.map((c) => [c.id, c]))
const BY_TEAM = new Map(COACHES.map((c) => [c.teamId, c]))

export function getCoach(id: string): Coach {
  const c = BY_ID.get(id)
  if (!c) throw new Error(`Coach inconnu : ${id}`)
  return c
}

export function coachOfTeam(teamId: string): Coach | undefined {
  return BY_TEAM.get(teamId)
}

export const COACH_STYLE_LABELS: Record<CoachStyle, string> = {
  offensif: 'Système offensif',
  defensif: 'Culture défensive',
  'player-coach': 'Proche de ses joueurs',
  exigeant: 'Exigeant',
}

/** Ce que le style du coach change concrètement pour le joueur. */
export const COACH_STYLE_DESC: Record<CoachStyle, string> = {
  offensif: 'Libère les créateurs : plus de ballons, plus de tirs, moins de consignes défensives.',
  defensif: 'Les minutes se gagnent en défense. La production offensive est plus contrainte.',
  'player-coach': 'Fait confiance aux jeunes et protège son vestiaire.',
  exigeant: 'Ne donne rien : le temps de jeu se mérite, les erreurs se paient.',
}
