import type { RealPlayerSeed } from '../../game/types'

// Noyau des 15 franchises de la conférence Ouest (instantané saison 2025-26).
// `ovr` est une estimation de niveau destinée à la simulation, pas une note officielle.
export const WEST_ROSTERS: RealPlayerSeed[] = [
  // ─────────────────────────────── Denver Nuggets ───────────────────────────────
  { id: 'jokic-nikola', prenom: 'Nikola', nom: 'Jokić', poste: 'C', age: 30, ovr: 98, profil: 'creation', teamId: 'DEN', contratAnnees: 3 },
  { id: 'murray-jamal', prenom: 'Jamal', nom: 'Murray', poste: 'PG', age: 28, ovr: 84, profil: 'scoring', teamId: 'DEN', contratAnnees: 4 },
  { id: 'gordon-aaron', prenom: 'Aaron', nom: 'Gordon', poste: 'PF', age: 30, ovr: 80, profil: 'slashing', teamId: 'DEN', contratAnnees: 4 },
  { id: 'braun-christian', prenom: 'Christian', nom: 'Braun', poste: 'SG', age: 24, ovr: 78, profil: 'two-way', teamId: 'DEN', contratAnnees: 1 },
  { id: 'johnson-cameron', prenom: 'Cameron', nom: 'Johnson', poste: 'SF', age: 29, ovr: 76, profil: 'shooting', teamId: 'DEN', contratAnnees: 2 },
  { id: 'watson-peyton', prenom: 'Peyton', nom: 'Watson', poste: 'SF', age: 23, ovr: 72, profil: 'defense', teamId: 'DEN', contratAnnees: 3 },

  // ─────────────────────────────── Minnesota Timberwolves ───────────────────────
  { id: 'edwards-anthony', prenom: 'Anthony', nom: 'Edwards', poste: 'SG', age: 24, ovr: 92, profil: 'scoring', teamId: 'MIN', contratAnnees: 4 },
  { id: 'randle-julius', prenom: 'Julius', nom: 'Randle', poste: 'PF', age: 31, ovr: 81, profil: 'scoring', teamId: 'MIN', contratAnnees: 3 },
  { id: 'gobert-rudy', prenom: 'Rudy', nom: 'Gobert', poste: 'C', age: 33, ovr: 80, profil: 'rim-protection', teamId: 'MIN', contratAnnees: 3 },
  { id: 'mcdaniels-jaden', prenom: 'Jaden', nom: 'McDaniels', poste: 'SF', age: 25, ovr: 79, profil: 'defense', teamId: 'MIN', contratAnnees: 3 },
  { id: 'reid-naz', prenom: 'Naz', nom: 'Reid', poste: 'C', age: 26, ovr: 77, profil: 'stretch-big', teamId: 'MIN', contratAnnees: 4 },
  { id: 'divincenzo-donte', prenom: 'Donte', nom: 'DiVincenzo', poste: 'SG', age: 28, ovr: 75, profil: 'shooting', teamId: 'MIN', contratAnnees: 2 },

  // ─────────────────────────────── Oklahoma City Thunder ────────────────────────
  { id: 'gilgeous-alexander-shai', prenom: 'Shai', nom: 'Gilgeous-Alexander', poste: 'PG', age: 27, ovr: 97, profil: 'creation', teamId: 'OKC', contratAnnees: 5 },
  { id: 'holmgren-chet', prenom: 'Chet', nom: 'Holmgren', poste: 'C', age: 23, ovr: 86, profil: 'rim-protection', teamId: 'OKC', contratAnnees: 5 },
  { id: 'williams-jalen', prenom: 'Jalen', nom: 'Williams', poste: 'SF', age: 24, ovr: 85, profil: 'two-way', teamId: 'OKC', contratAnnees: 5 },
  { id: 'hartenstein-isaiah', prenom: 'Isaiah', nom: 'Hartenstein', poste: 'C', age: 27, ovr: 78, profil: 'glue', teamId: 'OKC', contratAnnees: 2 },
  { id: 'dort-luguentz', prenom: 'Luguentz', nom: 'Dort', poste: 'SG', age: 26, ovr: 77, profil: 'defense', teamId: 'OKC', contratAnnees: 3 },
  { id: 'wallace-cason', prenom: 'Cason', nom: 'Wallace', poste: 'PG', age: 22, ovr: 75, profil: 'defense', teamId: 'OKC', contratAnnees: 2 },
  { id: 'caruso-alex', prenom: 'Alex', nom: 'Caruso', poste: 'SG', age: 31, ovr: 75, profil: 'defense', teamId: 'OKC', contratAnnees: 3 },

  // ─────────────────────────────── Portland Trail Blazers ───────────────────────
  { id: 'avdija-deni', prenom: 'Deni', nom: 'Avdija', poste: 'SF', age: 24, ovr: 81, profil: 'two-way', teamId: 'POR', contratAnnees: 3 },
  { id: 'sharpe-shaedon', prenom: 'Shaedon', nom: 'Sharpe', poste: 'SG', age: 22, ovr: 77, profil: 'slashing', teamId: 'POR', contratAnnees: 3 },
  { id: 'holiday-jrue', prenom: 'Jrue', nom: 'Holiday', poste: 'PG', age: 35, ovr: 76, profil: 'defense', teamId: 'POR', contratAnnees: 2 },
  { id: 'clingan-donovan', prenom: 'Donovan', nom: 'Clingan', poste: 'C', age: 21, ovr: 75, profil: 'rim-protection', teamId: 'POR', contratAnnees: 3 },
  { id: 'camara-toumani', prenom: 'Toumani', nom: 'Camara', poste: 'SF', age: 25, ovr: 75, profil: 'defense', teamId: 'POR', contratAnnees: 4 },
  { id: 'henderson-scoot', prenom: 'Scoot', nom: 'Henderson', poste: 'PG', age: 21, ovr: 72, profil: 'playmaking', teamId: 'POR', contratAnnees: 2 },

  // ─────────────────────────────── Utah Jazz ────────────────────────────────────
  { id: 'markkanen-lauri', prenom: 'Lauri', nom: 'Markkanen', poste: 'PF', age: 28, ovr: 83, profil: 'stretch-big', teamId: 'UTA', contratAnnees: 4 },
  { id: 'kessler-walker', prenom: 'Walker', nom: 'Kessler', poste: 'C', age: 24, ovr: 78, profil: 'rim-protection', teamId: 'UTA', contratAnnees: 1 },
  { id: 'george-keyonte', prenom: 'Keyonte', nom: 'George', poste: 'PG', age: 22, ovr: 75, profil: 'playmaking', teamId: 'UTA', contratAnnees: 2 },
  { id: 'bailey-ace', prenom: 'Ace', nom: 'Bailey', poste: 'SF', age: 19, ovr: 73, profil: 'scoring', teamId: 'UTA', contratAnnees: 4 },
  { id: 'collier-isaiah', prenom: 'Isaiah', nom: 'Collier', poste: 'PG', age: 21, ovr: 71, profil: 'playmaking', teamId: 'UTA', contratAnnees: 2 },
  { id: 'hendricks-taylor', prenom: 'Taylor', nom: 'Hendricks', poste: 'PF', age: 22, ovr: 70, profil: 'two-way', teamId: 'UTA', contratAnnees: 2 },

  // ─────────────────────────────── Golden State Warriors ────────────────────────
  { id: 'curry-stephen', prenom: 'Stephen', nom: 'Curry', poste: 'PG', age: 37, ovr: 90, profil: 'shooting', teamId: 'GSW', contratAnnees: 2 },
  { id: 'butler-jimmy', prenom: 'Jimmy', nom: 'Butler', poste: 'SF', age: 36, ovr: 83, profil: 'two-way', teamId: 'GSW', contratAnnees: 2 },
  { id: 'green-draymond', prenom: 'Draymond', nom: 'Green', poste: 'PF', age: 35, ovr: 77, profil: 'defense', teamId: 'GSW', contratAnnees: 2 },
  { id: 'kuminga-jonathan', prenom: 'Jonathan', nom: 'Kuminga', poste: 'PF', age: 23, ovr: 76, profil: 'slashing', teamId: 'GSW', contratAnnees: 2 },
  { id: 'podziemski-brandin', prenom: 'Brandin', nom: 'Podziemski', poste: 'SG', age: 22, ovr: 74, profil: 'glue', teamId: 'GSW', contratAnnees: 2 },
  { id: 'moody-moses', prenom: 'Moses', nom: 'Moody', poste: 'SG', age: 23, ovr: 73, profil: 'shooting', teamId: 'GSW', contratAnnees: 3 },

  // ─────────────────────────────── Los Angeles Clippers ─────────────────────────
  { id: 'leonard-kawhi', prenom: 'Kawhi', nom: 'Leonard', poste: 'SF', age: 34, ovr: 86, profil: 'two-way', teamId: 'LAC', contratAnnees: 2 },
  { id: 'harden-james', prenom: 'James', nom: 'Harden', poste: 'PG', age: 36, ovr: 83, profil: 'creation', teamId: 'LAC', contratAnnees: 2 },
  { id: 'zubac-ivica', prenom: 'Ivica', nom: 'Zubac', poste: 'C', age: 28, ovr: 81, profil: 'rim-protection', teamId: 'LAC', contratAnnees: 2 },
  { id: 'collins-john', prenom: 'John', nom: 'Collins', poste: 'PF', age: 28, ovr: 76, profil: 'stretch-big', teamId: 'LAC', contratAnnees: 1 },
  { id: 'beal-bradley', prenom: 'Bradley', nom: 'Beal', poste: 'SG', age: 32, ovr: 75, profil: 'scoring', teamId: 'LAC', contratAnnees: 2 },
  { id: 'dunn-kris', prenom: 'Kris', nom: 'Dunn', poste: 'PG', age: 31, ovr: 72, profil: 'defense', teamId: 'LAC', contratAnnees: 2 },

  // ─────────────────────────────── Los Angeles Lakers ───────────────────────────
  { id: 'doncic-luka', prenom: 'Luka', nom: 'Dončić', poste: 'PG', age: 26, ovr: 95, profil: 'creation', teamId: 'LAL', contratAnnees: 3 },
  { id: 'james-lebron', prenom: 'LeBron', nom: 'James', poste: 'SF', age: 40, ovr: 86, profil: 'creation', teamId: 'LAL', contratAnnees: 1 },
  { id: 'reaves-austin', prenom: 'Austin', nom: 'Reaves', poste: 'SG', age: 27, ovr: 82, profil: 'playmaking', teamId: 'LAL', contratAnnees: 1 },
  { id: 'ayton-deandre', prenom: 'Deandre', nom: 'Ayton', poste: 'C', age: 27, ovr: 77, profil: 'rim-protection', teamId: 'LAL', contratAnnees: 2 },
  { id: 'hachimura-rui', prenom: 'Rui', nom: 'Hachimura', poste: 'PF', age: 27, ovr: 75, profil: 'shooting', teamId: 'LAL', contratAnnees: 1 },
  { id: 'smart-marcus', prenom: 'Marcus', nom: 'Smart', poste: 'PG', age: 31, ovr: 72, profil: 'defense', teamId: 'LAL', contratAnnees: 2 },

  // ─────────────────────────────── Phoenix Suns ─────────────────────────────────
  { id: 'booker-devin', prenom: 'Devin', nom: 'Booker', poste: 'SG', age: 29, ovr: 89, profil: 'scoring', teamId: 'PHX', contratAnnees: 4 },
  { id: 'green-jalen', prenom: 'Jalen', nom: 'Green', poste: 'SG', age: 23, ovr: 78, profil: 'scoring', teamId: 'PHX', contratAnnees: 3 },
  { id: 'williams-mark', prenom: 'Mark', nom: 'Williams', poste: 'C', age: 23, ovr: 76, profil: 'rim-protection', teamId: 'PHX', contratAnnees: 1 },
  { id: 'brooks-dillon', prenom: 'Dillon', nom: 'Brooks', poste: 'SF', age: 29, ovr: 75, profil: 'defense', teamId: 'PHX', contratAnnees: 3 },
  { id: 'allen-grayson', prenom: 'Grayson', nom: 'Allen', poste: 'SG', age: 30, ovr: 74, profil: 'shooting', teamId: 'PHX', contratAnnees: 3 },
  { id: 'dunn-ryan', prenom: 'Ryan', nom: 'Dunn', poste: 'SF', age: 22, ovr: 71, profil: 'defense', teamId: 'PHX', contratAnnees: 2 },

  // ─────────────────────────────── Sacramento Kings ─────────────────────────────
  { id: 'sabonis-domantas', prenom: 'Domantas', nom: 'Sabonis', poste: 'C', age: 29, ovr: 85, profil: 'creation', teamId: 'SAC', contratAnnees: 3 },
  { id: 'lavine-zach', prenom: 'Zach', nom: 'LaVine', poste: 'SG', age: 30, ovr: 80, profil: 'scoring', teamId: 'SAC', contratAnnees: 1 },
  { id: 'derozan-demar', prenom: 'DeMar', nom: 'DeRozan', poste: 'SF', age: 36, ovr: 78, profil: 'scoring', teamId: 'SAC', contratAnnees: 2 },
  { id: 'murray-keegan', prenom: 'Keegan', nom: 'Murray', poste: 'PF', age: 25, ovr: 76, profil: 'shooting', teamId: 'SAC', contratAnnees: 2 },
  { id: 'schroder-dennis', prenom: 'Dennis', nom: 'Schröder', poste: 'PG', age: 32, ovr: 74, profil: 'playmaking', teamId: 'SAC', contratAnnees: 3 },
  { id: 'ellis-keon', prenom: 'Keon', nom: 'Ellis', poste: 'SG', age: 26, ovr: 72, profil: 'defense', teamId: 'SAC', contratAnnees: 1 },

  // ─────────────────────────────── Dallas Mavericks ─────────────────────────────
  { id: 'davis-anthony', prenom: 'Anthony', nom: 'Davis', poste: 'PF', age: 32, ovr: 88, profil: 'rim-protection', teamId: 'DAL', contratAnnees: 3 },
  { id: 'irving-kyrie', prenom: 'Kyrie', nom: 'Irving', poste: 'PG', age: 33, ovr: 84, profil: 'creation', teamId: 'DAL', contratAnnees: 3 },
  { id: 'flagg-cooper', prenom: 'Cooper', nom: 'Flagg', poste: 'SF', age: 18, ovr: 80, profil: 'two-way', teamId: 'DAL', contratAnnees: 4 },
  { id: 'washington-pj', prenom: 'P.J.', nom: 'Washington', poste: 'PF', age: 27, ovr: 76, profil: 'two-way', teamId: 'DAL', contratAnnees: 3 },
  { id: 'lively-dereck', prenom: 'Dereck', nom: 'Lively II', poste: 'C', age: 21, ovr: 75, profil: 'rim-protection', teamId: 'DAL', contratAnnees: 2 },
  { id: 'thompson-klay', prenom: 'Klay', nom: 'Thompson', poste: 'SG', age: 35, ovr: 74, profil: 'shooting', teamId: 'DAL', contratAnnees: 2 },
  { id: 'russell-dangelo', prenom: 'D’Angelo', nom: 'Russell', poste: 'PG', age: 29, ovr: 73, profil: 'playmaking', teamId: 'DAL', contratAnnees: 2 },

  // ─────────────────────────────── Houston Rockets ──────────────────────────────
  { id: 'durant-kevin', prenom: 'Kevin', nom: 'Durant', poste: 'SF', age: 37, ovr: 89, profil: 'scoring', teamId: 'HOU', contratAnnees: 2 },
  { id: 'sengun-alperen', prenom: 'Alperen', nom: 'Şengün', poste: 'C', age: 23, ovr: 87, profil: 'creation', teamId: 'HOU', contratAnnees: 5 },
  { id: 'thompson-amen', prenom: 'Amen', nom: 'Thompson', poste: 'SG', age: 22, ovr: 83, profil: 'defense', teamId: 'HOU', contratAnnees: 2 },
  { id: 'smith-jabari', prenom: 'Jabari', nom: 'Smith Jr.', poste: 'PF', age: 22, ovr: 77, profil: 'stretch-big', teamId: 'HOU', contratAnnees: 5 },
  { id: 'vanvleet-fred', prenom: 'Fred', nom: 'VanVleet', poste: 'PG', age: 31, ovr: 76, profil: 'playmaking', teamId: 'HOU', contratAnnees: 2 },
  { id: 'eason-tari', prenom: 'Tari', nom: 'Eason', poste: 'SF', age: 24, ovr: 75, profil: 'defense', teamId: 'HOU', contratAnnees: 1 },
  { id: 'adams-steven', prenom: 'Steven', nom: 'Adams', poste: 'C', age: 32, ovr: 72, profil: 'glue', teamId: 'HOU', contratAnnees: 2 },

  // ─────────────────────────────── Memphis Grizzlies ────────────────────────────
  { id: 'morant-ja', prenom: 'Ja', nom: 'Morant', poste: 'PG', age: 26, ovr: 85, profil: 'slashing', teamId: 'MEM', contratAnnees: 3 },
  { id: 'jackson-jaren', prenom: 'Jaren', nom: 'Jackson Jr.', poste: 'PF', age: 26, ovr: 85, profil: 'rim-protection', teamId: 'MEM', contratAnnees: 5 },
  { id: 'aldama-santi', prenom: 'Santi', nom: 'Aldama', poste: 'PF', age: 24, ovr: 75, profil: 'stretch-big', teamId: 'MEM', contratAnnees: 2 },
  { id: 'edey-zach', prenom: 'Zach', nom: 'Edey', poste: 'C', age: 23, ovr: 74, profil: 'rim-protection', teamId: 'MEM', contratAnnees: 2 },
  { id: 'pippen-scotty', prenom: 'Scotty', nom: 'Pippen Jr.', poste: 'PG', age: 24, ovr: 72, profil: 'playmaking', teamId: 'MEM', contratAnnees: 2 },
  { id: 'coward-cedric', prenom: 'Cedric', nom: 'Coward', poste: 'SG', age: 22, ovr: 71, profil: 'two-way', teamId: 'MEM', contratAnnees: 4 },

  // ─────────────────────────────── La Nouvelle-Orléans Pelicans ─────────────────
  { id: 'williamson-zion', prenom: 'Zion', nom: 'Williamson', poste: 'PF', age: 25, ovr: 84, profil: 'slashing', teamId: 'NOP', contratAnnees: 2 },
  { id: 'murphy-trey', prenom: 'Trey', nom: 'Murphy III', poste: 'SF', age: 25, ovr: 80, profil: 'shooting', teamId: 'NOP', contratAnnees: 3 },
  { id: 'murray-dejounte', prenom: 'Dejounte', nom: 'Murray', poste: 'PG', age: 29, ovr: 78, profil: 'two-way', teamId: 'NOP', contratAnnees: 3 },
  { id: 'poole-jordan', prenom: 'Jordan', nom: 'Poole', poste: 'SG', age: 26, ovr: 76, profil: 'scoring', teamId: 'NOP', contratAnnees: 2 },
  { id: 'jones-herbert', prenom: 'Herbert', nom: 'Jones', poste: 'SF', age: 27, ovr: 76, profil: 'defense', teamId: 'NOP', contratAnnees: 2 },
  { id: 'queen-derik', prenom: 'Derik', nom: 'Queen', poste: 'C', age: 21, ovr: 71, profil: 'creation', teamId: 'NOP', contratAnnees: 4 },

  // ─────────────────────────────── San Antonio Spurs ────────────────────────────
  { id: 'wembanyama-victor', prenom: 'Victor', nom: 'Wembanyama', poste: 'C', age: 21, ovr: 93, profil: 'rim-protection', teamId: 'SAS', contratAnnees: 2 },
  { id: 'fox-deaaron', prenom: 'De’Aaron', nom: 'Fox', poste: 'PG', age: 28, ovr: 85, profil: 'slashing', teamId: 'SAS', contratAnnees: 4 },
  { id: 'castle-stephon', prenom: 'Stephon', nom: 'Castle', poste: 'PG', age: 21, ovr: 78, profil: 'two-way', teamId: 'SAS', contratAnnees: 3 },
  { id: 'vassell-devin', prenom: 'Devin', nom: 'Vassell', poste: 'SG', age: 25, ovr: 77, profil: 'shooting', teamId: 'SAS', contratAnnees: 3 },
  { id: 'harper-dylan', prenom: 'Dylan', nom: 'Harper', poste: 'PG', age: 19, ovr: 74, profil: 'creation', teamId: 'SAS', contratAnnees: 4 },
  { id: 'barnes-harrison', prenom: 'Harrison', nom: 'Barnes', poste: 'SF', age: 33, ovr: 72, profil: 'shooting', teamId: 'SAS', contratAnnees: 1 },
  { id: 'champagnie-julian', prenom: 'Julian', nom: 'Champagnie', poste: 'SF', age: 24, ovr: 71, profil: 'shooting', teamId: 'SAS', contratAnnees: 2 },
]
