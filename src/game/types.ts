// Modèle de données central du jeu « Parquet ».

// Import de type uniquement (effacé à la compilation) : pas de cycle à l'exécution.
import type { LeagueState } from './league'

export type Poste = 'PG' | 'SG' | 'SF' | 'PF' | 'C'

export type AttrKey =
  | 'tir'
  | 'tir3'
  | 'finition'
  | 'passe'
  | 'defense'
  | 'rebond'
  | 'athletisme'
  | 'qi'
  | 'physique'
  | 'mental'

export type Attributes = Record<AttrKey, number>

export interface Archetype {
  id: string
  nom: string
  postes: Poste[]
  description: string
  /** Bonus appliqués aux attributs de base (points). */
  bonus: Partial<Attributes>
}

/** Taille du marché : pèse sur les revenus hors terrain et l'exposition médiatique. */
export type Marche = 'grand' | 'moyen' | 'petit'

/** Fenêtre sportive d'une franchise : ce qu'elle cherche à faire de sa saison. */
export type Fenetre = 'contender' | 'win-now' | 'retool' | 'tanking'

export interface Team {
  id: string
  ville: string
  nom: string
  abbr: string
  conference: 'Est' | 'Ouest'
  couleur: string
  /**
   * Force de départ de la franchise, 0–100. Sert de valeur initiale : dès qu'une ligue
   * vivante existe, la force réelle est recalculée depuis l'effectif (voir `league.ts`).
   */
  force: number
  marche: Marche
  fenetre: Fenetre
  /** Masse salariale engagée en M$ (référence : cap ~154 M$, taxe ~188 M$). */
  masseSalariale: number
  coachId: string
}

/** Style de banc : oriente le rôle accordé aux jeunes et la production offensive. */
export type CoachStyle = 'offensif' | 'defensif' | 'player-coach' | 'exigeant'

/** Entraîneur NBA réel : son style et sa patience pèsent sur le temps de jeu accordé. */
export interface Coach {
  id: string
  prenom: string
  nom: string
  teamId: string
  style: CoachStyle
  /** Patience avec les jeunes joueurs, 0–100 : haut = fait confiance vite. */
  patience: number
}

/** Filière amateur empruntée avant la draft NBA. */
export type Ligue = 'NCAA' | 'EuroLeague' | 'GLeague'

/**
 * Équipe amateur/étrangère réelle (NCAA, EuroLeague, G-League) que le prospect
 * peut rejoindre pendant sa formation. Volontairement plus simple qu'une franchise
 * NBA (pas de conférence Est/Ouest, mais un `prestige` qui pèse sur la cote de draft).
 */
export interface AmateurTeam {
  id: string
  nom: string
  /** Ville et/ou pays, pour l'affichage. */
  lieu: string
  abbr: string
  ligue: Ligue
  couleur: string
  /** Prestige du programme, 0–100 : influe sur le bonus de formation et la cote de draft. */
  prestige: number
}

/**
 * Profil de jeu d'un joueur de la ligue. Plus expressif que les archétypes de création
 * (qui, eux, sont contraints à un poste) : il décrit comment un joueur produit ses stats.
 */
export type Profil =
  | 'creation' // porte l'attaque balle en main
  | 'scoring' // marqueur de volume
  | 'shooting' // spécialiste du tir extérieur
  | 'slashing' // attaque le cercle
  | 'playmaking' // distributeur
  | 'defense' // stoppeur périmètre
  | 'rim-protection' // intérieur défensif
  | 'stretch-big' // grand qui écarte le jeu
  | 'two-way' // complet des deux côtés
  | 'glue' // fait le sale boulot

/**
 * Joueur NBA réel servant de point de départ à la ligue vivante. Instantané daté
 * (voir `ROSTER_SEASON`) : au-delà, la ligue vieillit et se repeuple d'elle-même.
 */
export interface RealPlayerSeed {
  id: string
  prenom: string
  nom: string
  poste: Poste
  /** Âge au début de la saison de référence. */
  age: number
  /** Niveau global 0–99. */
  ovr: number
  profil: Profil
  teamId: string
  /** Années de contrat restantes au départ. */
  contratAnnees: number
}

export type RecordCategorie = 'carriere' | 'saison' | 'match'
/** Où lire la valeur du joueur pour comparer à un record. */
export type RecordStatKey =
  | 'pts'
  | 'reb'
  | 'ast'
  | 'titres'
  | 'mvp'
  | 'allStar'
  | 'ptsSaison'
  | 'ptsMatch'
  | 'tpm'
  | 'stl'
  | 'blk'
  | 'tripleDoubles'
  | 'ptsPlayoffs'
  | 'finalsMvp'
  | 'allNBA'
  | 'rebMatch'
  | 'astMatch'

/** Record NBA réel (détenteur + chiffre authentiques) que le joueur peut viser. */
export interface NbaRecord {
  id: string
  categorie: RecordCategorie
  label: string
  detenteur: string
  valeur: number
  unite: string
  statKey: RecordStatKey
}

/** Programme d'entraînement d'intersaison : un focus qui cible un groupe d'attributs. */
export interface TrainingProgram {
  id: string
  nom: string
  description: string
  cibles: AttrKey[]
  icone: string
}

/**
 * Statut public du joueur, éclaté en trois facettes qui bougent indépendamment — un même
 * choix peut monter l'une et descendre l'autre. La relation avec le vestiaire, elle,
 * reste portée par `Player.alchimie` (déjà un champ à part entière, câblé dans le rôle
 * et les matchs-clés) : `standing` n'introduit que ce qui manquait vraiment.
 */
export type StandingKey = 'medias' | 'direction' | 'fans'
export type Standing = Record<StandingKey, number>

export interface StatLine {
  matchs: number
  /** Minutes par match. */
  minutes: number
  pts: number
  reb: number
  ast: number
  stl: number
  blk: number
  /** Ballons perdus par match. */
  to: number
  /** Tirs à 3 points réussis par match. */
  tpm: number
  fgPct: number
  tpPct: number
  ftPct: number
  /** Double-doubles sur la saison. */
  doubleDoubles: number
  /** Triple-doubles sur la saison. */
  tripleDoubles: number
}

export interface SeasonRecord {
  saison: number // index de saison (1 = rookie)
  age: number
  teamId: string
  stats: StatLine
  victoires: number
  defaites: number
  /** Résultat playoffs : 'Aucun' | '1er tour' | 'Demi conf.' | 'Finale conf.' | 'Finale NBA' | 'Champion'. */
  playoffs: string
  overall: number
  trophies: string[]
  /** Rang dans la conférence (1 = meilleur bilan), 1–15. */
  rangConf?: number
  /** Position dans la course au MVP (1 = favori), plus bas = mieux. */
  mvpRank?: number
  /** Position dans la course au Défenseur de l'année (1 = favori), plus bas = mieux. */
  dpoyRank?: number
  /** Position dans la course au Rookie de l'année (1 = favori) ; défini uniquement en saison rookie. */
  royRank?: number
  /** Résumé narratif de l'évènement joué cette saison. */
  narratif?: string
  /** Meilleur match de la saison (points), pour les records de match. */
  meilleurMatch?: number
  /** Rôle tenu dans la rotation cette saison (libellé lisible, voir `role.ts`). */
  role?: string
  /** Match-clé joué cette saison (moment décisif interactif). */
  keyGame?: { adversaire: string; resultat: string; ligne: string }
  /** Récit du play-in, si le joueur y est passé (classé 7e à 10e de sa conférence). */
  playInRecit?: string[]
  /**
   * Matchs de playoffs joués cette saison (si qualifié), dans l'ordre chronologique.
   * Une série peut compter plusieurs matchs (`numero`) sous le même `roundLabel` : le
   * dernier de chaque tour est le match décisif jouable, les précédents sont simulés.
   */
  playoffGames?: {
    roundLabel: string
    numero: number
    adversaire: string
    resultat: string
    ligne: string
    gagne: boolean
    points: number
    /** Match décisif de la série, résolu par un money time jouable (voir `match.ts`). */
    decisif: boolean
  }[]
}

export interface Player {
  prenom: string
  nom: string
  poste: Poste
  archetypeId: string
  paysOrigine: string
  taille: number // cm
  poids: number // kg
  age: number
  attrs: Attributes
  /** Franchise actuelle. */
  teamId: string
  /** Santé 0–100 : entame les perfs et le risque de blessure. */
  sante: number
  /** Statut public, trois facettes 0–100 chacune (voir `Standing`). */
  standing: Standing
  /** Alchimie avec le vestiaire/coach 0–100. */
  alchimie: number
  /** Gains cumulés en M$. */
  argent: number
  /** Salaire de la saison en cours, en M$ (voir `contracts.ts`). */
  salaireActuel: number
  /** Années de contrat restantes. */
  contratAnnees: number
  /** Le contrat en cours est le contrat rookie initial (conditionne l'agence libre restreinte). */
  contratRookie: boolean
  /** Matchs encore à manquer la saison prochaine (rupture de LCA, tendon d'Achille...). */
  matchsReportes: number
  /** Parcours amateur emprunté avant la draft (filière + équipe réelle). */
  parcoursAmateur?: { ligue: Ligue; teamId: string }
  /**
   * Potentiel de développement caché, tiré à la création, jamais affiché tel quel.
   * 1.0 = courbe standard ; au-delà, progresse plus vite jeune et décline plus lentement
   * en fin de carrière (voir `aging.ts::ageOneYear`). Jamais inférieur à 1 : ne pénalise pas.
   */
  potentiel: number
}

export interface Career {
  seed: number
  player: Player
  /**
   * État de la ligue : les 30 effectifs NBA réels, qui jouent, vieillissent et se
   * renouvellent en parallèle de la carrière (voir `src/game/league.ts`).
   */
  league: LeagueState
  saisons: SeasonRecord[]
  cumul: {
    pts: number
    reb: number
    ast: number
    stl: number
    blk: number
    /** 3 points réussis en carrière. */
    tpm: number
    tripleDoubles: number
    /** Points marqués en playoffs (comptés à part des cumuls de saison régulière). */
    ptsPlayoffs: number
    titres: number
    mvp: number
    finalsMvp: number
    allStar: number
    /** Sélections All-NBA, tous niveaux confondus. */
    allNBA: number
  }
  /** Meilleures performances ponctuelles, pour les records de saison/match. */
  careerHighs: {
    /** Meilleure moyenne de points sur une saison. */
    ptsSaison: number
    /** Meilleur total de points sur un match. */
    ptsMatch: number
    /** Meilleur total de rebonds sur un match. */
    rebMatch: number
    /** Meilleur total de passes sur un match. */
    astMatch: number
  }
  /** Identifiants des records NBA déjà battus (pour ne célébrer qu'une fois). */
  recordsBattus: string[]
  termine: boolean
  legendScore: number
  /** Rang de la draft NBA (1 = premier choix). Absent si non drafté (carrière interrompue avant). */
  draftRang?: number
  /** Nombre de blessures subies au fil de la carrière (pour les badges de résilience). */
  blessuresSubies: number
  /**
   * Confiance du coach envers le joueur, 0–100 (50 = neutre). Se gagne dans les matchs
   * décisifs et le vestiaire, et décide du temps de jeu accordé (voir `role.ts`).
   */
  confianceCoach: number
  /**
   * Identifiants des choix d'évènements pris au fil de la carrière (un par évènement
   * vécu, pas par choix — voir `EventContext.aChoisi`). Permet à un évènement ultérieur
   * de se souvenir d'une décision ancienne.
   */
  decisions: string[]
  /**
   * Compteurs latents qui construisent la personnalité du joueur au fil des choix
   * (voir `traits.ts`). Une fois un seuil franchi, un trait se cristallise durablement.
   */
  tendances: Record<string, number>
  /** Traits de caractère cristallisés, jamais retirés (voir `traits.ts`). */
  traits: string[]
  /** Médailles ramenées des étés internationaux (JO, Coupe du monde FIBA). */
  medailles: { competition: string; annee: number; medaille: 'Or' | 'Argent' | 'Bronze' }[]
}

/** Entrée du panthéon (carrière terminée, persistée). */
export interface PantheonEntry {
  id: string
  date: number
  nomComplet: string
  poste: Poste
  saisonsJouees: number
  legendScore: number
  titres: number
  mvp: number
  allStar: number
  hallOfFame: boolean
  resume: string
  /** Moyennes de carrière (par match). */
  moyennes: { pts: number; reb: number; ast: number }
  /** Cumuls de carrière. */
  cumul: { pts: number; reb: number; ast: number }
  /** Meilleures performances ponctuelles (records personnels). */
  careerHighs: { ptsSaison: number; ptsMatch: number }
  /** Franchises portées au cours de la carrière (villes+nom), dans l'ordre. */
  equipes: string[]
  /** Rang de la draft NBA, si drafté. */
  draftRang?: number
  blessuresSubies: number
  /** Badges débloqués par cette carrière précise. */
  badges: string[]
  /** Palier atteint par badge à paliers (1 = Bronze … 4 = Hall of Fame), indexé par id. */
  badgeTiers?: Record<string, number>
}
