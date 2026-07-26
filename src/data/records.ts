import type { NbaRecord } from '../game/types'

// Vrais records NBA (détenteurs et chiffres authentiques), volontairement hauts :
// ce sont les jalons ultimes que la carrière du joueur peut viser et, exceptionnellement, battre.
// `statKey` indique où lire la valeur du joueur pour mesurer la progression.
export const NBA_RECORDS: NbaRecord[] = [
  // ─────────────── Carrière ───────────────
  { id: 'rec-pts-carriere', categorie: 'carriere', label: 'Points en carrière', detenteur: 'LeBron James', valeur: 42184, unite: 'pts', statKey: 'pts' },
  { id: 'rec-reb-carriere', categorie: 'carriere', label: 'Rebonds en carrière', detenteur: 'Wilt Chamberlain', valeur: 23924, unite: 'reb', statKey: 'reb' },
  { id: 'rec-ast-carriere', categorie: 'carriere', label: 'Passes en carrière', detenteur: 'John Stockton', valeur: 15806, unite: 'passes', statKey: 'ast' },
  { id: 'rec-stl-carriere', categorie: 'carriere', label: 'Interceptions en carrière', detenteur: 'John Stockton', valeur: 3265, unite: 'int.', statKey: 'stl' },
  { id: 'rec-blk-carriere', categorie: 'carriere', label: 'Contres en carrière', detenteur: 'Hakeem Olajuwon', valeur: 3830, unite: 'contres', statKey: 'blk' },
  { id: 'rec-tpm-carriere', categorie: 'carriere', label: '3 points réussis en carrière', detenteur: 'Stephen Curry', valeur: 4058, unite: '3pts', statKey: 'tpm' },
  { id: 'rec-triple-doubles', categorie: 'carriere', label: 'Triple-doubles en carrière', detenteur: 'Russell Westbrook', valeur: 203, unite: 'TD', statKey: 'tripleDoubles' },
  { id: 'rec-pts-playoffs', categorie: 'carriere', label: 'Points en playoffs', detenteur: 'LeBron James', valeur: 8162, unite: 'pts', statKey: 'ptsPlayoffs' },
  { id: 'rec-titres', categorie: 'carriere', label: 'Titres NBA', detenteur: 'Bill Russell', valeur: 11, unite: 'titres', statKey: 'titres' },
  { id: 'rec-mvp', categorie: 'carriere', label: 'Trophées de MVP', detenteur: 'Kareem Abdul-Jabbar', valeur: 6, unite: 'MVP', statKey: 'mvp' },
  { id: 'rec-finals-mvp', categorie: 'carriere', label: 'MVP des Finales', detenteur: 'Michael Jordan', valeur: 6, unite: 'trophées', statKey: 'finalsMvp' },
  { id: 'rec-allstar', categorie: 'carriere', label: 'Sélections All-Star', detenteur: 'LeBron James', valeur: 21, unite: 'sélections', statKey: 'allStar' },
  { id: 'rec-all-nba', categorie: 'carriere', label: 'Sélections All-NBA', detenteur: 'LeBron James', valeur: 21, unite: 'sélections', statKey: 'allNBA' },
  // ─────────────── Saison ───────────────
  { id: 'rec-pts-saison', categorie: 'saison', label: 'Points par match (saison)', detenteur: 'Wilt Chamberlain', valeur: 50.4, unite: 'pts/match', statKey: 'ptsSaison' },
  // ─────────────── Match ───────────────
  { id: 'rec-pts-match', categorie: 'match', label: 'Points sur un match', detenteur: 'Wilt Chamberlain', valeur: 100, unite: 'pts', statKey: 'ptsMatch' },
  { id: 'rec-reb-match', categorie: 'match', label: 'Rebonds sur un match', detenteur: 'Wilt Chamberlain', valeur: 55, unite: 'reb', statKey: 'rebMatch' },
  { id: 'rec-ast-match', categorie: 'match', label: 'Passes sur un match', detenteur: 'Scott Skiles', valeur: 30, unite: 'passes', statKey: 'astMatch' },
]

export const RECORD_CATEGORIE_LABELS: Record<NbaRecord['categorie'], string> = {
  carriere: 'Records de carrière',
  saison: 'Records de saison',
  match: 'Records de match',
}
