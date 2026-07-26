import type { RealPlayerSeed } from '../../game/types'

// Noyau des 15 franchises de la conférence Est (instantané saison 2025-26).
// `ovr` est une estimation de niveau destinée à la simulation, pas une note officielle.
export const EAST_ROSTERS: RealPlayerSeed[] = [
  // ─────────────────────────────── Boston Celtics ───────────────────────────────
  { id: 'tatum-jayson', prenom: 'Jayson', nom: 'Tatum', poste: 'SF', age: 27, ovr: 93, profil: 'scoring', teamId: 'BOS', contratAnnees: 5 },
  { id: 'brown-jaylen', prenom: 'Jaylen', nom: 'Brown', poste: 'SG', age: 29, ovr: 87, profil: 'slashing', teamId: 'BOS', contratAnnees: 4 },
  { id: 'white-derrick', prenom: 'Derrick', nom: 'White', poste: 'SG', age: 31, ovr: 83, profil: 'two-way', teamId: 'BOS', contratAnnees: 4 },
  { id: 'simons-anfernee', prenom: 'Anfernee', nom: 'Simons', poste: 'SG', age: 26, ovr: 78, profil: 'scoring', teamId: 'BOS', contratAnnees: 1 },
  { id: 'pritchard-payton', prenom: 'Payton', nom: 'Pritchard', poste: 'PG', age: 27, ovr: 77, profil: 'shooting', teamId: 'BOS', contratAnnees: 3 },
  { id: 'queta-neemias', prenom: 'Neemias', nom: 'Queta', poste: 'C', age: 26, ovr: 71, profil: 'rim-protection', teamId: 'BOS', contratAnnees: 2 },

  // ─────────────────────────────── Brooklyn Nets ────────────────────────────────
  { id: 'porter-michael', prenom: 'Michael', nom: 'Porter Jr.', poste: 'SF', age: 27, ovr: 79, profil: 'shooting', teamId: 'BKN', contratAnnees: 2 },
  { id: 'claxton-nic', prenom: 'Nic', nom: 'Claxton', poste: 'C', age: 26, ovr: 78, profil: 'rim-protection', teamId: 'BKN', contratAnnees: 3 },
  { id: 'thomas-cam', prenom: 'Cam', nom: 'Thomas', poste: 'SG', age: 24, ovr: 77, profil: 'scoring', teamId: 'BKN', contratAnnees: 1 },
  { id: 'clowney-noah', prenom: 'Noah', nom: 'Clowney', poste: 'PF', age: 21, ovr: 70, profil: 'stretch-big', teamId: 'BKN', contratAnnees: 2 },
  { id: 'demin-egor', prenom: 'Egor', nom: 'Demin', poste: 'PG', age: 19, ovr: 68, profil: 'playmaking', teamId: 'BKN', contratAnnees: 4 },
  { id: 'wolf-danny', prenom: 'Danny', nom: 'Wolf', poste: 'C', age: 21, ovr: 66, profil: 'stretch-big', teamId: 'BKN', contratAnnees: 4 },

  // ─────────────────────────────── New York Knicks ──────────────────────────────
  { id: 'brunson-jalen', prenom: 'Jalen', nom: 'Brunson', poste: 'PG', age: 29, ovr: 90, profil: 'creation', teamId: 'NYK', contratAnnees: 3 },
  { id: 'towns-karl', prenom: 'Karl-Anthony', nom: 'Towns', poste: 'C', age: 30, ovr: 86, profil: 'stretch-big', teamId: 'NYK', contratAnnees: 3 },
  { id: 'anunoby-og', prenom: 'OG', nom: 'Anunoby', poste: 'SF', age: 28, ovr: 83, profil: 'two-way', teamId: 'NYK', contratAnnees: 3 },
  { id: 'bridges-mikal', prenom: 'Mikal', nom: 'Bridges', poste: 'SF', age: 29, ovr: 81, profil: 'two-way', teamId: 'NYK', contratAnnees: 4 },
  { id: 'hart-josh', prenom: 'Josh', nom: 'Hart', poste: 'SG', age: 30, ovr: 77, profil: 'glue', teamId: 'NYK', contratAnnees: 2 },
  { id: 'robinson-mitchell', prenom: 'Mitchell', nom: 'Robinson', poste: 'C', age: 27, ovr: 74, profil: 'rim-protection', teamId: 'NYK', contratAnnees: 1 },

  // ─────────────────────────────── Philadelphie 76ers ───────────────────────────
  { id: 'embiid-joel', prenom: 'Joel', nom: 'Embiid', poste: 'C', age: 31, ovr: 89, profil: 'scoring', teamId: 'PHI', contratAnnees: 3 },
  { id: 'maxey-tyrese', prenom: 'Tyrese', nom: 'Maxey', poste: 'PG', age: 25, ovr: 87, profil: 'creation', teamId: 'PHI', contratAnnees: 3 },
  { id: 'george-paul', prenom: 'Paul', nom: 'George', poste: 'SF', age: 35, ovr: 78, profil: 'two-way', teamId: 'PHI', contratAnnees: 2 },
  { id: 'grimes-quentin', prenom: 'Quentin', nom: 'Grimes', poste: 'SG', age: 25, ovr: 76, profil: 'shooting', teamId: 'PHI', contratAnnees: 2 },
  { id: 'edgecombe-vj', prenom: 'VJ', nom: 'Edgecombe', poste: 'SG', age: 20, ovr: 72, profil: 'slashing', teamId: 'PHI', contratAnnees: 4 },
  { id: 'drummond-andre', prenom: 'Andre', nom: 'Drummond', poste: 'C', age: 32, ovr: 70, profil: 'glue', teamId: 'PHI', contratAnnees: 1 },

  // ─────────────────────────────── Toronto Raptors ──────────────────────────────
  { id: 'barnes-scottie', prenom: 'Scottie', nom: 'Barnes', poste: 'SF', age: 24, ovr: 84, profil: 'two-way', teamId: 'TOR', contratAnnees: 4 },
  { id: 'ingram-brandon', prenom: 'Brandon', nom: 'Ingram', poste: 'SF', age: 28, ovr: 81, profil: 'scoring', teamId: 'TOR', contratAnnees: 3 },
  { id: 'barrett-rj', prenom: 'RJ', nom: 'Barrett', poste: 'SG', age: 25, ovr: 78, profil: 'slashing', teamId: 'TOR', contratAnnees: 2 },
  { id: 'quickley-immanuel', prenom: 'Immanuel', nom: 'Quickley', poste: 'PG', age: 26, ovr: 77, profil: 'playmaking', teamId: 'TOR', contratAnnees: 3 },
  { id: 'poeltl-jakob', prenom: 'Jakob', nom: 'Poeltl', poste: 'C', age: 30, ovr: 76, profil: 'rim-protection', teamId: 'TOR', contratAnnees: 3 },
  { id: 'walter-ja-kobe', prenom: 'Ja’Kobe', nom: 'Walter', poste: 'SG', age: 21, ovr: 69, profil: 'shooting', teamId: 'TOR', contratAnnees: 3 },

  // ─────────────────────────────── Chicago Bulls ────────────────────────────────
  { id: 'giddey-josh', prenom: 'Josh', nom: 'Giddey', poste: 'PG', age: 23, ovr: 79, profil: 'playmaking', teamId: 'CHI', contratAnnees: 4 },
  { id: 'white-coby', prenom: 'Coby', nom: 'White', poste: 'SG', age: 25, ovr: 78, profil: 'scoring', teamId: 'CHI', contratAnnees: 1 },
  { id: 'vucevic-nikola', prenom: 'Nikola', nom: 'Vučević', poste: 'C', age: 35, ovr: 75, profil: 'stretch-big', teamId: 'CHI', contratAnnees: 1 },
  { id: 'buzelis-matas', prenom: 'Matas', nom: 'Buzelis', poste: 'PF', age: 21, ovr: 74, profil: 'two-way', teamId: 'CHI', contratAnnees: 3 },
  { id: 'williams-patrick', prenom: 'Patrick', nom: 'Williams', poste: 'PF', age: 24, ovr: 71, profil: 'defense', teamId: 'CHI', contratAnnees: 3 },
  { id: 'okoro-isaac', prenom: 'Isaac', nom: 'Okoro', poste: 'SF', age: 24, ovr: 70, profil: 'defense', teamId: 'CHI', contratAnnees: 1 },

  // ─────────────────────────────── Cleveland Cavaliers ──────────────────────────
  { id: 'mitchell-donovan', prenom: 'Donovan', nom: 'Mitchell', poste: 'SG', age: 29, ovr: 90, profil: 'scoring', teamId: 'CLE', contratAnnees: 4 },
  { id: 'mobley-evan', prenom: 'Evan', nom: 'Mobley', poste: 'PF', age: 24, ovr: 87, profil: 'rim-protection', teamId: 'CLE', contratAnnees: 4 },
  { id: 'garland-darius', prenom: 'Darius', nom: 'Garland', poste: 'PG', age: 26, ovr: 83, profil: 'creation', teamId: 'CLE', contratAnnees: 3 },
  { id: 'allen-jarrett', prenom: 'Jarrett', nom: 'Allen', poste: 'C', age: 27, ovr: 81, profil: 'rim-protection', teamId: 'CLE', contratAnnees: 3 },
  { id: 'hunter-deandre', prenom: 'De’Andre', nom: 'Hunter', poste: 'SF', age: 28, ovr: 76, profil: 'shooting', teamId: 'CLE', contratAnnees: 2 },
  { id: 'strus-max', prenom: 'Max', nom: 'Strus', poste: 'SG', age: 29, ovr: 74, profil: 'shooting', teamId: 'CLE', contratAnnees: 2 },

  // ─────────────────────────────── Détroit Pistons ──────────────────────────────
  { id: 'cunningham-cade', prenom: 'Cade', nom: 'Cunningham', poste: 'PG', age: 24, ovr: 89, profil: 'creation', teamId: 'DET', contratAnnees: 5 },
  { id: 'duren-jalen', prenom: 'Jalen', nom: 'Duren', poste: 'C', age: 22, ovr: 79, profil: 'rim-protection', teamId: 'DET', contratAnnees: 2 },
  { id: 'ivey-jaden', prenom: 'Jaden', nom: 'Ivey', poste: 'SG', age: 23, ovr: 77, profil: 'slashing', teamId: 'DET', contratAnnees: 1 },
  { id: 'thompson-ausar', prenom: 'Ausar', nom: 'Thompson', poste: 'SF', age: 22, ovr: 76, profil: 'defense', teamId: 'DET', contratAnnees: 2 },
  { id: 'harris-tobias', prenom: 'Tobias', nom: 'Harris', poste: 'PF', age: 33, ovr: 73, profil: 'scoring', teamId: 'DET', contratAnnees: 1 },
  { id: 'stewart-isaiah', prenom: 'Isaiah', nom: 'Stewart', poste: 'C', age: 24, ovr: 72, profil: 'rim-protection', teamId: 'DET', contratAnnees: 3 },

  // ─────────────────────────────── Indiana Pacers ───────────────────────────────
  { id: 'haliburton-tyrese', prenom: 'Tyrese', nom: 'Haliburton', poste: 'PG', age: 25, ovr: 88, profil: 'creation', teamId: 'IND', contratAnnees: 4 },
  { id: 'siakam-pascal', prenom: 'Pascal', nom: 'Siakam', poste: 'PF', age: 31, ovr: 84, profil: 'scoring', teamId: 'IND', contratAnnees: 3 },
  { id: 'mathurin-bennedict', prenom: 'Bennedict', nom: 'Mathurin', poste: 'SG', age: 23, ovr: 77, profil: 'scoring', teamId: 'IND', contratAnnees: 2 },
  { id: 'nembhard-andrew', prenom: 'Andrew', nom: 'Nembhard', poste: 'PG', age: 25, ovr: 76, profil: 'two-way', teamId: 'IND', contratAnnees: 3 },
  { id: 'nesmith-aaron', prenom: 'Aaron', nom: 'Nesmith', poste: 'SF', age: 26, ovr: 76, profil: 'shooting', teamId: 'IND', contratAnnees: 3 },
  { id: 'toppin-obi', prenom: 'Obi', nom: 'Toppin', poste: 'PF', age: 27, ovr: 73, profil: 'stretch-big', teamId: 'IND', contratAnnees: 3 },

  // ─────────────────────────────── Milwaukee Bucks ──────────────────────────────
  { id: 'antetokounmpo-giannis', prenom: 'Giannis', nom: 'Antetokounmpo', poste: 'PF', age: 30, ovr: 96, profil: 'slashing', teamId: 'MIL', contratAnnees: 3 },
  { id: 'turner-myles', prenom: 'Myles', nom: 'Turner', poste: 'C', age: 29, ovr: 79, profil: 'stretch-big', teamId: 'MIL', contratAnnees: 4 },
  { id: 'portis-bobby', prenom: 'Bobby', nom: 'Portis', poste: 'PF', age: 30, ovr: 75, profil: 'stretch-big', teamId: 'MIL', contratAnnees: 2 },
  { id: 'kuzma-kyle', prenom: 'Kyle', nom: 'Kuzma', poste: 'PF', age: 30, ovr: 74, profil: 'scoring', teamId: 'MIL', contratAnnees: 2 },
  { id: 'anthony-cole', prenom: 'Cole', nom: 'Anthony', poste: 'PG', age: 25, ovr: 72, profil: 'playmaking', teamId: 'MIL', contratAnnees: 1 },
  { id: 'green-aj', prenom: 'AJ', nom: 'Green', poste: 'SG', age: 26, ovr: 71, profil: 'shooting', teamId: 'MIL', contratAnnees: 3 },

  // ─────────────────────────────── Atlanta Hawks ────────────────────────────────
  { id: 'young-trae', prenom: 'Trae', nom: 'Young', poste: 'PG', age: 27, ovr: 86, profil: 'creation', teamId: 'ATL', contratAnnees: 2 },
  { id: 'johnson-jalen', prenom: 'Jalen', nom: 'Johnson', poste: 'SF', age: 24, ovr: 83, profil: 'two-way', teamId: 'ATL', contratAnnees: 4 },
  { id: 'porzingis-kristaps', prenom: 'Kristaps', nom: 'Porziņģis', poste: 'C', age: 30, ovr: 81, profil: 'stretch-big', teamId: 'ATL', contratAnnees: 1 },
  { id: 'daniels-dyson', prenom: 'Dyson', nom: 'Daniels', poste: 'SG', age: 22, ovr: 80, profil: 'defense', teamId: 'ATL', contratAnnees: 3 },
  { id: 'okongwu-onyeka', prenom: 'Onyeka', nom: 'Okongwu', poste: 'C', age: 25, ovr: 77, profil: 'rim-protection', teamId: 'ATL', contratAnnees: 3 },
  { id: 'risacher-zaccharie', prenom: 'Zaccharie', nom: 'Risacher', poste: 'SF', age: 20, ovr: 74, profil: 'shooting', teamId: 'ATL', contratAnnees: 3 },

  // ─────────────────────────────── Charlotte Hornets ────────────────────────────
  { id: 'ball-lamelo', prenom: 'LaMelo', nom: 'Ball', poste: 'PG', age: 24, ovr: 83, profil: 'creation', teamId: 'CHA', contratAnnees: 4 },
  { id: 'miller-brandon', prenom: 'Brandon', nom: 'Miller', poste: 'SF', age: 23, ovr: 79, profil: 'scoring', teamId: 'CHA', contratAnnees: 2 },
  { id: 'bridges-miles', prenom: 'Miles', nom: 'Bridges', poste: 'SF', age: 27, ovr: 76, profil: 'slashing', teamId: 'CHA', contratAnnees: 3 },
  { id: 'sexton-collin', prenom: 'Collin', nom: 'Sexton', poste: 'PG', age: 27, ovr: 75, profil: 'scoring', teamId: 'CHA', contratAnnees: 1 },
  { id: 'knueppel-kon', prenom: 'Kon', nom: 'Knueppel', poste: 'SG', age: 20, ovr: 72, profil: 'shooting', teamId: 'CHA', contratAnnees: 4 },
  { id: 'kalkbrenner-ryan', prenom: 'Ryan', nom: 'Kalkbrenner', poste: 'C', age: 23, ovr: 69, profil: 'rim-protection', teamId: 'CHA', contratAnnees: 3 },

  // ─────────────────────────────── Miami Heat ───────────────────────────────────
  { id: 'adebayo-bam', prenom: 'Bam', nom: 'Adebayo', poste: 'C', age: 28, ovr: 85, profil: 'two-way', teamId: 'MIA', contratAnnees: 4 },
  { id: 'herro-tyler', prenom: 'Tyler', nom: 'Herro', poste: 'SG', age: 26, ovr: 82, profil: 'scoring', teamId: 'MIA', contratAnnees: 2 },
  { id: 'powell-norman', prenom: 'Norman', nom: 'Powell', poste: 'SG', age: 32, ovr: 78, profil: 'scoring', teamId: 'MIA', contratAnnees: 1 },
  { id: 'wiggins-andrew', prenom: 'Andrew', nom: 'Wiggins', poste: 'SF', age: 30, ovr: 76, profil: 'two-way', teamId: 'MIA', contratAnnees: 2 },
  { id: 'ware-kelel', prenom: 'Kel’el', nom: 'Ware', poste: 'C', age: 21, ovr: 74, profil: 'stretch-big', teamId: 'MIA', contratAnnees: 3 },
  { id: 'jovic-nikola', prenom: 'Nikola', nom: 'Jović', poste: 'PF', age: 22, ovr: 71, profil: 'stretch-big', teamId: 'MIA', contratAnnees: 1 },

  // ─────────────────────────────── Orlando Magic ────────────────────────────────
  { id: 'banchero-paolo', prenom: 'Paolo', nom: 'Banchero', poste: 'PF', age: 23, ovr: 87, profil: 'scoring', teamId: 'ORL', contratAnnees: 5 },
  { id: 'wagner-franz', prenom: 'Franz', nom: 'Wagner', poste: 'SF', age: 24, ovr: 85, profil: 'two-way', teamId: 'ORL', contratAnnees: 5 },
  { id: 'bane-desmond', prenom: 'Desmond', nom: 'Bane', poste: 'SG', age: 27, ovr: 82, profil: 'shooting', teamId: 'ORL', contratAnnees: 3 },
  { id: 'suggs-jalen', prenom: 'Jalen', nom: 'Suggs', poste: 'PG', age: 24, ovr: 78, profil: 'defense', teamId: 'ORL', contratAnnees: 4 },
  { id: 'carter-wendell', prenom: 'Wendell', nom: 'Carter Jr.', poste: 'C', age: 26, ovr: 74, profil: 'stretch-big', teamId: 'ORL', contratAnnees: 2 },
  { id: 'black-anthony', prenom: 'Anthony', nom: 'Black', poste: 'PG', age: 21, ovr: 72, profil: 'two-way', teamId: 'ORL', contratAnnees: 2 },

  // ─────────────────────────────── Washington Wizards ───────────────────────────
  { id: 'sarr-alex', prenom: 'Alex', nom: 'Sarr', poste: 'C', age: 20, ovr: 76, profil: 'rim-protection', teamId: 'WAS', contratAnnees: 3 },
  { id: 'mccollum-cj', prenom: 'CJ', nom: 'McCollum', poste: 'SG', age: 34, ovr: 75, profil: 'scoring', teamId: 'WAS', contratAnnees: 1 },
  { id: 'coulibaly-bilal', prenom: 'Bilal', nom: 'Coulibaly', poste: 'SF', age: 21, ovr: 74, profil: 'defense', teamId: 'WAS', contratAnnees: 2 },
  { id: 'middleton-khris', prenom: 'Khris', nom: 'Middleton', poste: 'SF', age: 34, ovr: 72, profil: 'scoring', teamId: 'WAS', contratAnnees: 1 },
  { id: 'george-kyshawn', prenom: 'Kyshawn', nom: 'George', poste: 'SF', age: 22, ovr: 72, profil: 'shooting', teamId: 'WAS', contratAnnees: 3 },
  { id: 'johnson-tre', prenom: 'Tre', nom: 'Johnson', poste: 'SG', age: 19, ovr: 70, profil: 'scoring', teamId: 'WAS', contratAnnees: 4 },
]
