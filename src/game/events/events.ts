import type { EventContext, GameEvent } from './types'

// Pool d'évènements narratifs, data-driven et facilement extensible.
// `stage` cible l'étape de carrière ; l'engine filtre (stage + condition) puis tire au seed.
// `predraft` = phase amateur avant la draft (le joueur n'a pas encore de franchise).
// Chaque choix peut agir sur trois plans : `standing` (statut public, voir `types.ts`),
// `tendance` (compteurs latents de personnalité, voir `traits.ts`) et les jauges
// habituelles (attrs, santé, alchimie, argent, cote de draft).
export const EVENTS: GameEvent[] = [
  // ─────────────────────────────── PRÉ-DRAFT ───────────────────────────────
  // Note : le choix de la filière (NCAA / EuroLeague / G-League) et de l'équipe amateur
  // se fait désormais via un menu dédié dans le store (chooseFiliere / chooseAmateurTeam),
  // pas par un évènement. Les évènements ci-dessous ponctuent la formation.
  {
    id: 'saison-amateur',
    stage: 'predraft',
    tags: ['formation', 'travail'],
    titre: 'Une saison à porter',
    text: 'Ton équipe compte sur toi cette saison. Comment abordes-tu la campagne pour marquer les esprits des recruteurs ?',
    choices: [
      {
        label: 'Prendre le jeu à ton compte',
        effects: {
          attrs: { tir: 3, finition: 3, mental: 2 },
          standing: { medias: 4, direction: 2 },
          tendance: { ego: 2, travail: 2 },
          draftStock: 6,
          sante: -3,
        },
        resultText: 'Tu portes ton équipe soir après soir. Les scouts encensent ton volume et ton sang-froid.',
      },
      {
        label: 'Briller dans le collectif',
        effects: { attrs: { passe: 3, defense: 3, qi: 3 }, alchimie: 6, tendance: { collectif: 3 }, draftStock: 4 },
        resultText: 'Tu fais gagner ton équipe en faisant jouer les autres. Un profil qui rassure les dirigeants.',
      },
    ],
  },
  {
    id: 'aau-tournoi',
    stage: 'predraft',
    tags: ['jeune', 'travail'],
    titre: 'Tournoi de quartier',
    text: 'Un tournoi AAU réputé se joue ce week-end, mais tu couves une petite douleur au genou. Les recruteurs seront là.',
    choices: [
      {
        label: 'Jouer et tout donner',
        effects: {
          standing: { medias: 6, fans: 2 },
          tendance: { durete: 3, showman: 2 },
          sante: -10,
          attrs: { mental: 2 },
          draftStock: 5,
        },
        resultText: 'Tu domines le tournoi. Les recruteurs ont noté ton nom — mais le genou tire.',
      },
      {
        label: 'Se ménager et observer',
        effects: { sante: 6, attrs: { qi: 2 }, tendance: { travail: 1 } },
        resultText: 'Tu préserves ton corps et étudies tes adversaires. La prudence paie sur le long terme.',
      },
    ],
  },
  {
    id: 'combine-draft',
    stage: 'predraft',
    tags: ['draft', 'physique'],
    titre: 'Le combine',
    text: 'Au combine de la NBA, tu peux briller aux tests athlétiques ou soigner tes entretiens avec les franchises.',
    choices: [
      {
        label: 'Exploser les tests physiques',
        effects: {
          attrs: { athletisme: 4, physique: 2 },
          standing: { medias: 3 },
          tendance: { showman: 2 },
          draftStock: 6,
          sante: -3,
        },
        resultText: 'Détente record et sprint canon : ton nom grimpe sur les mock drafts.',
      },
      {
        label: 'Convaincre en entretien',
        effects: { attrs: { qi: 3, mental: 2 }, standing: { direction: 5 }, tendance: { travail: 2 }, draftStock: 5 },
        resultText: 'Ton sérieux et ta compréhension du jeu rassurent les dirigeants.',
      },
    ],
  },
  {
    id: 'workout-prive',
    stage: 'predraft',
    tags: ['draft', 'travail'],
    titre: 'Workout privé',
    text: 'Une franchise du top 5 t’invite à un workout privé. Une autre, moins bien classée, te garantit d’être choisi.',
    choices: [
      {
        label: 'Viser haut, prendre le risque',
        effects: { attrs: { mental: 3, tir: 2 }, tendance: { ego: 2 }, draftStock: 9 },
        resultText: 'Tu tapes dans l’œil d’un cador. Le pari sur toi-même peut te propulser dans le top 10.',
      },
      {
        label: 'Sécuriser la promesse',
        effects: { standing: { direction: 4 }, tendance: { loyaute: 1 }, draftStock: 3, argent: 0.2 },
        resultText: 'Tu verrouilles une destination. Moins de suspense, mais un point de chute assuré.',
      },
    ],
  },
  {
    id: 'agent-predraft',
    stage: 'predraft',
    tags: ['business', 'draft'],
    titre: 'Choisir son agent',
    text: 'Deux agents te courtisent avant la draft : un requin du business, ou un ancien joueur devenu mentor.',
    choices: [
      {
        label: 'Le requin du business',
        effects: { argent: 0.6, standing: { medias: 6 }, tendance: { ego: 3, showman: 2 } },
        resultText: 'Il négocie déjà tes premiers partenariats. Ton compte respire, la hype monte.',
      },
      {
        label: 'L’ancien joueur mentor',
        effects: { attrs: { qi: 3, mental: 3 }, standing: { direction: 2 }, tendance: { travail: 2, collectif: 1 }, draftStock: 3 },
        resultText: 'Il t’apprend les codes du métier. Tu arrives plus mûr chez les pros.',
      },
    ],
  },

  // ──────────────────────────────── JEUNE ────────────────────────────────
  {
    id: 'reseaux-hype',
    stage: 'jeune',
    tags: ['media', 'image'],
    titre: 'La hype des réseaux',
    text: 'Une vidéo de tes dunks devient virale. Un agent te propose de surfer sur la hype.',
    choices: [
      {
        label: 'Monétiser l’image',
        effects: { argent: 0.6, standing: { medias: 10, fans: 2 }, tendance: { showman: 4, ego: 3 }, alchimie: -4 },
        resultText: 'Les contrats affluent, mais certains coéquipiers trouvent que tu en fais trop.',
      },
      {
        label: 'Rester discret, bosser',
        effects: { attrs: { tir: 3, defense: 2 }, alchimie: 4, tendance: { travail: 3, collectif: 1 } },
        resultText: 'Tu laisses parler le terrain. Le vestiaire apprécie ton sérieux.',
      },
    ],
  },
  {
    id: 'rookie-mur',
    stage: 'jeune',
    tags: ['sante', 'travail'],
    titre: 'Le mur du rookie',
    text: 'La saison NBA est un marathon. À la mi-saison, tes jambes crient grâce.',
    choices: [
      {
        label: 'Serrer les dents',
        effects: { attrs: { mental: 3, physique: 2 }, sante: -8, standing: { direction: 3, fans: 2 }, tendance: { durete: 3 } },
        resultText: 'Tu apprends à jouer fatigué. Le coach note ta combativité.',
      },
      {
        label: 'Écouter les préparateurs',
        effects: { sante: 10, attrs: { qi: 2 }, tendance: { travail: 1 } },
        resultText: 'Récupération, sommeil, nutrition : tu finis la saison plus frais que tu ne l’as commencée.',
      },
    ],
  },
  {
    id: 'summer-league',
    stage: 'jeune',
    tags: ['travail', 'competition'],
    titre: 'Summer League',
    text: 'L’intersaison arrive. Tu peux enchaîner la Summer League ou t’enfermer en salle de muscu.',
    choices: [
      {
        label: 'Jouer la Summer League',
        effects: { attrs: { finition: 3, qi: 2 }, standing: { direction: 4 }, tendance: { travail: 2 }, sante: -4 },
        resultText: 'Du temps de jeu et des repères en match : ta cote grimpe chez les coachs.',
      },
      {
        label: 'Bâtir ton corps',
        effects: { attrs: { physique: 4, athletisme: 2 }, sante: 4, tendance: { travail: 2 } },
        resultText: 'Tu prends du muscle et de l’explosivité pour encaisser la saison.',
      },
    ],
  },
  {
    id: 'coach-confiance',
    stage: 'jeune',
    tags: ['vestiaire', 'leadership'],
    titre: 'La confiance du coach',
    text: 'Le coach hésite à te lancer dans le cinq majeur. Il attend un signal.',
    choices: [
      {
        label: 'Bosser ta défense',
        effects: { attrs: { defense: 4, qi: 2 }, alchimie: 5, standing: { direction: 2 }, tendance: { travail: 2, collectif: 1 } },
        resultText: 'Tu défends ton poste avec sérieux : le coach te récompense de minutes.',
      },
      {
        label: 'Réclamer plus de ballons',
        effects: { attrs: { tir: 3, mental: 2 }, alchimie: -4, standing: { medias: 3 }, tendance: { ego: 4 } },
        resultText: 'Tu prends des initiatives. Ça passe ou ça casse, mais tu marques les esprits.',
      },
    ],
  },
  {
    id: 'sophomore-choix',
    stage: 'jeune',
    tags: ['travail', 'image'],
    titre: 'La deuxième année',
    text: 'On t’attend au tournant après une saison rookie remarquée. Comment franchir un cap ?',
    choices: [
      {
        label: 'Étendre ton tir extérieur',
        effects: { attrs: { tir3: 5, tir: 2 }, sante: -2, tendance: { travail: 2 } },
        resultText: 'Des heures à shooter : ta menace derrière l’arc devient réelle.',
      },
      {
        label: 'Devenir un créateur',
        effects: { attrs: { passe: 4, qi: 3 }, alchimie: 4, tendance: { collectif: 2 } },
        resultText: 'Tu apprends à faire jouer les autres. Tes coéquipiers en profitent.',
      },
    ],
  },

  // ──────────────────────────────── PRIME ────────────────────────────────
  {
    id: 'sneaker-deal',
    stage: 'prime',
    tags: ['business', 'image'],
    titre: 'Contrat d’équipementier',
    text: 'Deux marques se disputent ta signature : un gros chèque immédiat, ou un partenariat créatif à long terme.',
    choices: [
      {
        label: 'Le gros chèque',
        effects: { argent: 12, standing: { medias: 4, fans: 2 }, tendance: { ego: 2 } },
        resultText: 'Un pactole sécurisé. Ton compte en banque respire.',
      },
      {
        label: 'Le partenariat créatif',
        effects: { argent: 4, standing: { medias: 10, fans: 4 }, tendance: { showman: 4 }, attrs: { mental: 2 } },
        resultText: 'Ta propre ligne de chaussures : moins d’argent tout de suite, une aura qui grandit.',
      },
    ],
  },
  {
    id: 'load-management',
    stage: 'prime',
    tags: ['sante', 'competition'],
    titre: 'Load management',
    text: 'Le staff médical te conseille de souffler sur des back-to-backs. Mais la course au MVP se joue maintenant.',
    choices: [
      {
        label: 'Jouer chaque match',
        effects: { standing: { fans: 6, direction: 2 }, tendance: { durete: 4 }, sante: -12, attrs: { mental: 2 } },
        resultText: 'Tu réponds présent partout. Ta cote MVP grimpe, ton corps encaisse.',
      },
      {
        label: 'Suivre le staff',
        effects: { sante: 12, standing: { fans: -3, direction: 3 }, tendance: { travail: 1 } },
        resultText: 'Tu préserves tes jambes pour les playoffs, au prix de quelques critiques.',
      },
    ],
  },
  {
    id: 'vestiaire-tension',
    stage: 'prime',
    tags: ['vestiaire', 'leadership'],
    titre: 'Tension dans le vestiaire',
    text: 'Un jeune coéquipier conteste la hiérarchie et grignote ton temps de jeu. Le coach attend ta réaction.',
    choices: [
      {
        label: 'Le prendre sous ton aile',
        effects: { alchimie: 10, attrs: { qi: 2 }, standing: { direction: 2, fans: 2 }, tendance: { collectif: 4 } },
        resultText: 'Tu deviens un vrai leader. Le groupe se soude autour de toi.',
      },
      {
        label: 'Imposer ton statut',
        effects: { alchimie: -8, attrs: { mental: 3 }, tendance: { ego: 3 } },
        resultText: 'Tu remets les choses au clair. Le vestiaire est calmé, mais refroidi.',
      },
      {
        label: 'Laisser le coach trancher',
        effects: { alchimie: 2, standing: { direction: 2 }, tendance: { collectif: 1 } },
        resultText: 'Tu t’en remets à la hiérarchie sportive. Une position en retrait, mais sans dégâts.',
      },
    ],
  },
  {
    id: 'all-star-weekend',
    stage: 'prime',
    tags: ['media', 'competition'],
    titre: 'All-Star Weekend',
    text: 'Sélectionné au All-Star Game, on te propose aussi le concours de dunks. Tentant, mais risqué.',
    choices: [
      {
        label: 'Faire le show au concours',
        effects: { standing: { medias: 10, fans: 4 }, tendance: { showman: 5 }, sante: -5, attrs: { athletisme: 2 } },
        resultText: 'Un dunk d’anthologie fait le tour du monde. Ta popularité explose.',
      },
      {
        label: 'Rester concentré sur la saison',
        effects: { attrs: { tir: 2, qi: 2 }, sante: 6, tendance: { travail: 2 } },
        resultText: 'Tu profites de la pause pour te régénérer. Le sprint final s’annonce mieux.',
      },
    ],
  },
  {
    id: 'holdout-contrat',
    stage: 'prime',
    tags: ['business', 'transfert'],
    titre: 'Bras de fer contractuel',
    text: 'Ta franchise traîne à t’offrir la prolongation max que tu estimes mériter.',
    choices: [
      {
        label: 'Tenir bon pour le max',
        effects: { argent: 8, alchimie: -6, standing: { medias: 2, direction: -6 }, tendance: { ego: 4 } },
        resultText: 'Tu obtiens ton contrat, mais les dirigeants n’ont pas apprécié la fermeté.',
      },
      {
        label: 'Signer par loyauté',
        effects: { alchimie: 10, standing: { direction: 6, fans: 6 }, tendance: { loyaute: 5 }, argent: 2 },
        resultText: 'Tu fais un geste pour la franchise. Les fans et le vestiaire t’adorent.',
      },
      {
        label: 'Négocier un compromis',
        effects: { argent: 4, alchimie: 2, standing: { direction: 1 }, tendance: { collectif: 2 } },
        resultText: 'Vous trouvez un terrain d’entente. Personne n’est totalement satisfait, mais la relation tient.',
      },
    ],
  },
  {
    id: 'rivalite-scoreur',
    stage: 'prime',
    tags: ['competition', 'media'],
    titre: 'Le duel au sommet',
    text: 'La presse monte un duel personnel entre toi et la star montante de la conférence.',
    choices: [
      {
        label: 'Relever le défi',
        effects: { attrs: { tir: 3, mental: 3 }, standing: { medias: 8 }, tendance: { ego: 2, showman: 2 }, sante: -3 },
        resultText: 'Tu domines le face-à-face médiatisé. Ton statut de star se confirme.',
      },
      {
        label: 'Privilégier le collectif',
        effects: { attrs: { passe: 3, defense: 2 }, alchimie: 8, standing: { fans: 2 }, tendance: { collectif: 4 } },
        resultText: 'Tu refuses le piège de l’ego. L’équipe gagne, et c’est ce qui compte.',
      },
    ],
  },
  {
    id: 'documentaire',
    stage: 'prime',
    tags: ['media', 'image'],
    titre: 'Caméras en coulisses',
    text: 'Un studio veut te suivre toute la saison pour un documentaire.',
    choices: [
      {
        label: 'Ouvrir grand les portes',
        effects: { argent: 3, standing: { medias: 10, fans: 2 }, tendance: { showman: 4 }, alchimie: -3 },
        resultText: 'Le doc cartonne. Ta notoriété dépasse le terrain, non sans distractions.',
      },
      {
        label: 'Garder ton intimité',
        effects: { attrs: { mental: 2, qi: 2 }, alchimie: 4, tendance: { travail: 1 } },
        resultText: 'Tu protèges ta bulle et ton groupe. Concentration maximale.',
      },
    ],
  },

  // ─────────────────────────────── VÉTÉRAN ───────────────────────────────
  {
    id: 'blessure-retour',
    stage: 'veteran',
    tags: ['sante', 'mental'],
    titre: 'Le corps qui parle',
    text: 'Après une saison écourtée par les pépins, tu hésites sur ta préparation estivale.',
    choices: [
      {
        label: 'Programme de récupération intensif',
        effects: { sante: 16, attrs: { physique: 2 }, argent: -0.8, tendance: { travail: 2 } },
        resultText: 'Cryo, kiné, nutrition : tu investis dans ton corps et repars régénéré.',
      },
      {
        label: 'Travailler ton shoot',
        effects: { attrs: { tir: 4, tir3: 3 }, sante: -2, tendance: { durete: 1 } },
        resultText: 'Tu compenses la baisse d’explosivité par une adresse redoutable.',
      },
    ],
  },
  {
    id: 'transfert-rumeur',
    stage: 'veteran',
    tags: ['transfert', 'media'],
    titre: 'Rumeur de trade',
    text: 'La presse annonce que ta franchise pourrait t’échanger pour rajeunir l’effectif.',
    choices: [
      {
        label: 'Demander à rester loyal',
        effects: { alchimie: 8, standing: { fans: 6, direction: 2 }, tendance: { loyaute: 4 } },
        resultText: 'Tu affiches ta fidélité. Les fans t’érigent en icône de la franchise.',
      },
      {
        label: 'Pousser vers un contender',
        effects: { standing: { fans: -4, direction: -2 }, tendance: { ego: 3 }, attrs: { mental: 2 } },
        resultText: 'Tu fais savoir que tu veux gagner. Le froid s’installe, mais un titre se mérite.',
      },
      {
        label: 'Rester professionnel, ne rien dire',
        effects: { attrs: { mental: 2 }, standing: { medias: 2 }, tendance: { travail: 1 } },
        resultText: 'Tu laisses parler les rumeurs et te concentres sur le terrain. Ni vague, ni faiblesse affichée.',
      },
    ],
  },
  {
    id: 'mentor-jeune',
    stage: 'veteran',
    tags: ['leadership', 'vestiaire'],
    titre: 'Passer le flambeau',
    text: 'La franchise te voit désormais en mentor. Un rôle nouveau, moins de projecteurs.',
    choices: [
      {
        label: 'Embrasser le rôle de guide',
        effects: { alchimie: 12, standing: { direction: 6, fans: 4 }, tendance: { collectif: 5 }, attrs: { qi: 3 } },
        resultText: 'Tu deviens la voix du vestiaire. Ton influence dépasse la feuille de stats.',
      },
      {
        label: 'Prouver que tu es encore titulaire',
        effects: { attrs: { tir: 3, defense: 2 }, sante: -6, tendance: { ego: 2, durete: 1 } },
        resultText: 'Tu refuses la relégation. Le feu brûle encore, au prix de quelques courbatures.',
      },
    ],
  },
  {
    id: 'sixieme-homme',
    stage: 'veteran',
    tags: ['vestiaire', 'competition'],
    titre: 'Un rôle de banc',
    text: 'Le coach te propose un rôle de sixième homme de luxe pour économiser tes jambes.',
    choices: [
      {
        label: 'Accepter le rôle',
        effects: { alchimie: 8, sante: 8, attrs: { qi: 2 }, standing: { direction: 3 }, tendance: { collectif: 3 } },
        resultText: 'Tu deviens une arme en sortie de banc. Ton impact reste énorme, ton corps te remercie.',
      },
      {
        label: 'Exiger de rester titulaire',
        effects: { standing: { medias: 2 }, alchimie: -5, sante: -4, tendance: { ego: 3 } },
        resultText: 'Tu gardes ton statut de titulaire, mais l’usure guette.',
      },
    ],
  },
  {
    id: 'business-apres',
    stage: 'veteran',
    tags: ['business', 'image'],
    titre: 'Préparer l’après',
    text: 'À l’approche de la fin, on te propose d’investir dans une franchise e-sport ou une académie de jeunes.',
    choices: [
      {
        label: 'Investir dans l’e-sport',
        effects: { argent: -1.5, standing: { medias: 6 }, tendance: { ego: 1, showman: 2 } },
        resultText: 'Un pari sur l’avenir qui étend ta marque bien au-delà du parquet.',
      },
      {
        label: 'Ouvrir une académie',
        effects: { attrs: { qi: 3, mental: 2 }, standing: { direction: 4, fans: 4 }, tendance: { collectif: 3 }, alchimie: 4 },
        resultText: 'Transmettre te passionne. Ta légende locale grandit.',
      },
    ],
  },
  {
    id: 'derniere-danse',
    stage: 'veteran',
    tags: ['mental', 'competition'],
    titre: 'La dernière danse',
    text: 'Le corps fatigue et tu sens la retraite approcher. Reste la question de l’objectif final.',
    choices: [
      {
        label: 'Tout miser sur un dernier titre',
        effects: { attrs: { mental: 4 }, sante: -6, standing: { fans: 5, medias: 3 }, tendance: { durete: 2, ego: 1 } },
        resultText: 'Tu donnes tout ce qu’il te reste pour une dernière chevauchée.',
      },
      {
        label: 'Savourer et transmettre',
        effects: { alchimie: 10, attrs: { qi: 3 }, sante: 4, standing: { fans: 3 }, tendance: { collectif: 3 } },
        resultText: 'Tu profites de chaque instant en préparant la relève. Sérénité.',
      },
      {
        label: 'Doser l’effort avec le staff',
        effects: { sante: 2, attrs: { qi: 2 }, alchimie: 4, tendance: { collectif: 1 } },
        resultText: 'Tu construis un plan de charge avec le staff médical. Ni sacrifice total, ni retrait : une fin maîtrisée.',
      },
    ],
  },

  // ──────────────────────────────── ANY ────────────────────────────────
  {
    id: 'derby-clutch',
    stage: 'any',
    tags: ['competition', 'clutch'],
    titre: 'Dernière possession',
    text: 'Match serré contre le rival. Le coach dessine le dernier système : la balle peut être pour toi.',
    choices: [
      {
        label: 'Réclamer le tir',
        effects: { attrs: { mental: 4, tir: 2 }, standing: { medias: 5, fans: 2 }, tendance: { clutch: 2, ego: 1 }, sante: -3 },
        resultText: 'Tu prends tes responsabilités. Ce genre de moment forge une réputation de clutch.',
      },
      {
        label: 'Servir le coéquipier démarqué',
        effects: { attrs: { passe: 3, qi: 3 }, alchimie: 6, standing: { fans: 2 }, tendance: { collectif: 3, clutch: 1 } },
        resultText: 'Le bon basket : la passe supplémentaire. Tes coéquipiers t’adorent.',
      },
      {
        label: 'Feinter et décider au dernier instant',
        effects: { attrs: { mental: 2, qi: 2 }, sante: -2, tendance: { clutch: 1, ego: 1 } },
        resultText: 'Tu gardes toutes les options ouvertes jusqu’à la dernière seconde. Un vrai clutch sait lire le bon moment.',
      },
    ],
  },
  {
    id: 'communaute',
    stage: 'any',
    tags: ['image', 'communaute'],
    titre: 'Rendre à la communauté',
    text: 'Ta ville d’enfance sollicite ton aide pour rénover les playgrounds du quartier.',
    choices: [
      {
        label: 'Financer le projet',
        effects: { argent: -1, standing: { fans: 10 }, alchimie: 3, tendance: { collectif: 2 } },
        resultText: 'Les terrains renaissent à ton nom. La ville te porte dans son cœur.',
      },
      {
        label: 'Donner de ton temps',
        effects: { attrs: { mental: 2, qi: 2 }, standing: { fans: 6 }, alchimie: 5, tendance: { collectif: 3 } },
        resultText: 'Tu animes des camps avec les jeunes. Un lien fort, une belle image.',
      },
    ],
  },
  {
    id: 'pression-famille',
    stage: 'any',
    tags: ['mental', 'vie'],
    titre: 'L’équilibre personnel',
    text: 'Entre les voyages et la pression, ta vie de famille réclame ton attention.',
    choices: [
      {
        label: 'Prioriser les tiens',
        effects: { sante: 8, attrs: { mental: 3 }, standing: { fans: -1 }, tendance: { loyaute: 2 } },
        resultText: 'Tu recharges les batteries auprès des tiens. L’esprit clair, le jeu suit.',
      },
      {
        label: 'Se dévouer au jeu',
        effects: { attrs: { tir: 2, defense: 2 }, sante: -3, tendance: { travail: 2, durete: 1 } },
        resultText: 'Tu t’enfermes dans le travail. Les résultats parlent, l’équilibre attendra.',
      },
    ],
  },
  {
    id: 'media-polemique',
    stage: 'any',
    tags: ['media', 'mental'],
    titre: 'Sortie médiatique',
    text: 'Après une défaite, un journaliste te tend un micro sur une phrase polémique du coach.',
    choices: [
      {
        label: 'Défendre ton coach',
        effects: { alchimie: 8, standing: { direction: 4 }, tendance: { loyaute: 2 } },
        resultText: 'Tu fais front. Le vestiaire salue ta loyauté.',
      },
      {
        label: 'Dire ta vérité',
        effects: { standing: { medias: 6, fans: 2, direction: -4 }, alchimie: -6, tendance: { ego: 2, showman: 1 } },
        resultText: 'Ton franc-parler fait le buzz. Certains applaudissent, d’autres grincent.',
      },
      {
        label: 'Rester évasif, ne pas trancher',
        effects: { standing: { medias: 1 }, tendance: { collectif: 1 } },
        resultText: 'Tu botte en touche avec un sourire. Ni polémique, ni prise de risque.',
      },
    ],
  },

  // ───────────────────────── CONDITIONNELS ─────────────────────────
  {
    id: 'course-titre',
    stage: 'any',
    tags: ['competition', 'clutch'],
    titre: 'Course au titre',
    text: 'Ton équipe fait partie des favoris. Chaque détail compte pour aller au bout.',
    condition: (ctx) => ctx.isContender,
    choices: [
      {
        label: 'Prendre le leadership offensif',
        effects: { attrs: { tir: 3, mental: 3 }, standing: { medias: 6, fans: 2 }, tendance: { ego: 1, clutch: 1 }, sante: -4 },
        resultText: (ctx: EventContext) =>
          ctx.titres > 0
            ? `Tu portes l’attaque dans les moments chauds. Avec déjà ${ctx.titres} titre${ctx.titres > 1 ? 's' : ''} en poche, un ${ctx.titres + 1}ᵉ est à portée.`
            : 'Tu portes l’attaque dans les moments chauds. Le premier titre de ta carrière est à portée.',
      },
      {
        label: 'Verrouiller en défense',
        effects: { attrs: { defense: 4, qi: 2 }, alchimie: 6, standing: { fans: 2 }, tendance: { collectif: 2 } },
        resultText: (ctx: EventContext) =>
          ctx.titres > 0
            ? `Tu prends le meilleur adverse à ta charge, comme lors de tes ${ctx.titres} campagnes victorieuses. Les arrêts gagnent les séries.`
            : 'Tu prends le meilleur adverse à ta charge. Les arrêts gagnent les séries.',
      },
    ],
  },
  {
    id: 'icone-franchise',
    stage: 'veteran',
    tags: ['leadership', 'image'],
    titre: 'Icône de franchise',
    text: 'Reconnu comme un pilier vétéran, on te propose de prolonger pour finir en légende du club.',
    condition: (ctx) => ctx.ovr > 78 && ctx.player.age >= 33,
    choices: [
      {
        label: 'Signer à vie ici',
        effects: { alchimie: 12, standing: { fans: 12, direction: 6 }, tendance: { loyaute: 6 }, argent: 3 },
        resultText: (ctx: EventContext) =>
          `Ton maillot finira au plafond des ${ctx.team ? `${ctx.team.ville} ${ctx.team.nom}` : 'la franchise'}. Tu deviens indissociable du club.`,
      },
      {
        label: 'Garder ta liberté',
        effects: { attrs: { mental: 3 }, standing: { medias: 2 }, tendance: { ego: 1 } },
        resultText: (ctx: EventContext) => `À ${ctx.player.age} ans, tu gardes toutes tes options ouvertes pour la fin de ta carrière.`,
      },
    ],
  },
  {
    id: 'poids-superstar',
    stage: 'prime',
    tags: ['mental', 'media'],
    titre: 'Le poids de la superstar',
    text: 'Le visage de la ligue, c’est toi. Sponsors, médias, attentes : la pression est maximale.',
    condition: (ctx) => ctx.ovr > 85,
    choices: [
      {
        label: 'Assumer le statut',
        effects: { standing: { medias: 8, fans: 4 }, tendance: { showman: 2, durete: 1 }, attrs: { mental: 4 }, sante: -5 },
        resultText: 'Tu embrasses la lumière et les responsabilités. Une vraie superstar.',
      },
      {
        label: 'Déléguer et respirer',
        effects: { alchimie: 8, sante: 8, standing: { fans: -2 }, tendance: { collectif: 2 } },
        resultText: 'Tu partages le fardeau avec ton groupe et ton staff. Plus serein, plus durable.',
      },
    ],
  },
  {
    id: 'retour-blessure',
    stage: 'any',
    tags: ['sante', 'mental'],
    titre: 'La reprise',
    text: 'Tout juste remis de ta blessure, tu dois gérer ton retour à la compétition.',
    condition: (ctx) => ctx.blessure != null,
    choices: [
      {
        label: 'Revenir prudemment',
        effects: { sante: 12, attrs: { qi: 2 }, tendance: { travail: 1 } },
        resultText: (ctx: EventContext) => `Tu reviens par paliers après ${ctx.blessure ?? 'ta blessure'}, sans forcer. Le corps répond bien.`,
      },
      {
        label: 'Forcer le retour',
        effects: { standing: { fans: 4, direction: 2 }, sante: -8, attrs: { mental: 3 }, tendance: { durete: 3 } },
        resultText: (ctx: EventContext) =>
          `Tu grilles les étapes de ta reprise après ${ctx.blessure ?? 'ta blessure'} pour aider l’équipe. Courageux, mais risqué.`,
      },
    ],
  },
  {
    id: 'vestiaire-fracture',
    stage: 'any',
    tags: ['vestiaire', 'leadership'],
    titre: 'Vestiaire fracturé',
    text: 'L’ambiance du groupe s’est dégradée et les clans se forment. On attend un meneur d’hommes.',
    condition: (ctx) => ctx.player.alchimie < 45,
    choices: [
      {
        label: 'Réunir le groupe',
        effects: { alchimie: 15, attrs: { qi: 2 }, standing: { direction: 3 }, tendance: { collectif: 5 } },
        resultText: (ctx: EventContext) =>
          `Réunion, franc-parler, dîner d’équipe : tu recolles les morceaux d’un vestiaire tombé à ${ctx.player.alchimie}/100 d’alchimie.`,
      },
      {
        label: 'Faire le ménage par le jeu',
        effects: { attrs: { tir: 3, mental: 3 }, alchimie: 4, sante: -3, tendance: { ego: 2, durete: 1 } },
        resultText: (ctx: EventContext) =>
          `Tu réponds sur le terrain et entraînes les autres dans ton sillage, malgré une alchimie tombée à ${ctx.player.alchimie}/100.`,
      },
    ],
  },
  {
    id: 'prepa-playoffs',
    stage: 'any',
    tags: ['competition', 'playoffs'],
    titre: 'Cap sur les playoffs',
    text: 'Ton équipe file vers une place en playoffs. Le staff veut caler la préparation avant le money time.',
    condition: (ctx) => ctx.lastSeason != null && ctx.isContender,
    choices: [
      {
        label: 'Étudier les adversaires potentiels',
        effects: { attrs: { qi: 3, defense: 2 }, standing: { direction: 3 }, tendance: { travail: 2 } },
        resultText: 'Tu potasses les systèmes adverses. Ta lecture de jeu s’affine pour la série à venir.',
      },
      {
        label: 'Recharger les batteries',
        effects: { sante: 12, attrs: { physique: 2 }, tendance: { travail: 1 } },
        resultText: 'Tu arrives frais pour le money time. Le corps suivra quand il le faudra.',
      },
    ],
  },
  {
    id: 'aprer-elimination',
    stage: 'any',
    tags: ['mental', 'competition'],
    titre: 'Digérer l’élimination',
    text: 'La saison passée s’est achevée sur une sortie de playoffs frustrante. Comment tournes-tu la page ?',
    condition: (ctx) => ctx.lastSeason != null && ctx.lastSeason.playoffs !== 'Aucun' && ctx.lastSeason.playoffs !== 'Champion',
    choices: [
      {
        label: 'Retravailler tes lacunes',
        effects: { attrs: { defense: 3, mental: 3 }, sante: -2, tendance: { travail: 3 } },
        resultText: (ctx: EventContext) =>
          `Éliminés en ${ctx.lastSeason?.playoffs ?? 'playoffs'}, tu identifies ce qui a manqué et t’attaques au problème sans détour.`,
      },
      {
        label: 'Tourner la page vite',
        effects: { sante: 8, alchimie: 4, tendance: { collectif: 1 } },
        resultText: (ctx: EventContext) =>
          `Malgré une sortie en ${ctx.lastSeason?.playoffs ?? 'playoffs'}, tu ne ressasses pas. L’énergie du groupe repart sur de bonnes bases.`,
      },
    ],
  },
  {
    id: 'nouveau-coach',
    stage: 'any',
    tags: ['vestiaire', 'travail'],
    titre: 'Changement de coach',
    text: 'La franchise vient de nommer un nouvel entraîneur avec un système très différent.',
    choices: [
      {
        label: 'Adopter le nouveau système à fond',
        effects: { attrs: { qi: 3, passe: 2 }, alchimie: 5, standing: { direction: 3 }, tendance: { collectif: 2, travail: 1 } },
        resultText: 'Tu t’investis dans les nouveaux principes. Le coach apprécie ton adhésion.',
      },
      {
        label: 'Garder tes automatismes',
        effects: { attrs: { tir: 2, mental: 2 }, alchimie: -3, tendance: { ego: 2 } },
        resultText: 'Tu restes fidèle à ton jeu. Efficace sur le terrain, un peu de friction en coulisses.',
      },
    ],
  },
  {
    id: 'draft-mentorat',
    stage: 'prime',
    tags: ['vestiaire', 'leadership'],
    titre: 'Le premier choix de la draft débarque',
    text: 'Ta franchise vient de drafter un phénomène à ton poste. La concurrence interne s’annonce rude.',
    choices: [
      {
        label: 'Le prendre sous ton aile',
        effects: { alchimie: 10, standing: { direction: 5, fans: 3 }, tendance: { collectif: 4 }, attrs: { qi: 2 } },
        resultText: 'Tu formes la relève. Le vestiaire et les dirigeants saluent ta classe.',
      },
      {
        label: 'Hausser ton niveau de jeu',
        effects: { attrs: { tir: 3, athletisme: 2 }, sante: -3, standing: { medias: 3 }, tendance: { ego: 2 } },
        resultText: 'Tu réponds sur le terrain pour défendre ta place. Le message est clair.',
      },
    ],
  },
  {
    id: 'blessure-coequipier',
    stage: 'any',
    tags: ['leadership', 'competition'],
    titre: 'Un cadre out sur blessure',
    text: 'Un coéquipier majeur est indisponible pour plusieurs semaines. Il faut combler le vide.',
    choices: [
      {
        label: 'Prendre plus de responsabilités',
        effects: { attrs: { tir: 3, mental: 3 }, sante: -4, standing: { medias: 4, fans: 2 }, tendance: { durete: 2, ego: 1 } },
        resultText: 'Tu absorbes la charge de travail supplémentaire. L’équipe tient le choc grâce à toi.',
      },
      {
        label: 'Répartir l’effort collectivement',
        effects: { attrs: { passe: 3, qi: 2 }, alchimie: 6, tendance: { collectif: 3 } },
        resultText: 'Tu fais tourner le collectif pour ne pas t’épuiser seul. Solution durable.',
      },
    ],
  },
  {
    id: 'chasse-record',
    stage: 'veteran',
    tags: ['media', 'competition'],
    titre: 'Chasse au record',
    text: 'Tu approches un record historique de la ligue. Les projecteurs sont braqués sur chaque match.',
    condition: (ctx) => ctx.cumul.pts > 15000,
    choices: [
      {
        label: 'Aller chercher le record',
        effects: { attrs: { tir: 3, finition: 2 }, standing: { medias: 12, fans: 4 }, tendance: { ego: 2, showman: 2 }, sante: -4 },
        resultText: (ctx: EventContext) =>
          `Tu forces le destin, avec ${ctx.cumul.pts.toLocaleString('fr-FR')} points déjà inscrits en carrière. Ton nom s’ancre dans les livres d’histoire.`,
      },
      {
        label: 'Laisser venir naturellement',
        effects: { attrs: { qi: 3, mental: 2 }, alchimie: 6, standing: { fans: 2 }, tendance: { collectif: 2 } },
        resultText: (ctx: EventContext) =>
          `Tu joues collectif à ${ctx.cumul.pts.toLocaleString('fr-FR')} points en carrière ; le record viendra sans dénaturer ton jeu.`,
      },
    ],
  },

  // ───────────────────── PERSONNALITÉ, RIVAL & MÉMOIRE ─────────────────────
  // Ces évènements exploitent le nouveau contexte : traits cristallisés, décisions
  // passées et trajectoire du rival de classe de draft — le jeu se souvient de toi.
  {
    id: 'ombre-du-rival',
    stage: 'any',
    tags: ['media', 'competition'],
    titre: 'Toujours derrière lui',
    text: 'La presse ne parle que de ton rival de promotion, au-dessus de toi cette saison. Comment digères-tu la comparaison ?',
    condition: (ctx) => ctx.rivalOvr != null && ctx.rivalOvr >= ctx.ovr + 5,
    choices: [
      {
        label: 'Répondre sur le terrain',
        effects: { attrs: { mental: 3, tir: 2 }, sante: -3, standing: { medias: 4 }, tendance: { ego: 1, clutch: 1 } },
        resultText: (ctx: EventContext) =>
          `Tu transformes la frustration en carburant : ${ctx.ovr} d’overall contre ${ctx.rivalOvr} pour ${ctx.rivalName ?? 'ton rival'}. Le prochain match sera ta réponse.`,
      },
      {
        label: 'Ignorer le bruit, rester toi-même',
        effects: { alchimie: 5, tendance: { collectif: 2 } },
        resultText: (ctx: EventContext) =>
          `Tu refuses de te définir par rapport à ${ctx.rivalName ?? 'un autre'}. Ton groupe apprécie la sérénité.`,
      },
    ],
  },
  {
    id: 'devant-le-rival',
    stage: 'any',
    tags: ['media', 'competition'],
    titre: 'La comparaison tourne en ta faveur',
    text: 'On te présente désormais comme le meilleur de ta classe de draft, loin devant ton rival de promotion.',
    condition: (ctx) => ctx.rivalOvr != null && ctx.ovr >= ctx.rivalOvr + 5,
    choices: [
      {
        label: 'Savourer et en rajouter',
        effects: { standing: { medias: 6, fans: 2 }, tendance: { ego: 3, showman: 2 } },
        resultText: (ctx: EventContext) =>
          `Tu assumes ton statut sans complexe : ${ctx.ovr} contre ${ctx.rivalOvr} pour ${ctx.rivalName ?? 'ton rival'}. La hype monte encore.`,
      },
      {
        label: 'Rester humble publiquement',
        effects: { standing: { fans: 4 }, tendance: { collectif: 2 } },
        resultText: (ctx: EventContext) =>
          `Tu renvoies le mérite au groupe, même avec ${ctx.rivalOvr} d’overall de moins pour ${ctx.rivalName ?? 'ton rival'}. Le public t’aime encore plus pour ça.`,
      },
    ],
  },
  {
    id: 'diva-interview',
    stage: 'any',
    tags: ['media', 'image'],
    titre: 'Une interview qui ne parle que de toi',
    text: 'Un journaliste te tend un micro. Il attend que tu parles de l’équipe — mais tu sais que parler de toi fait plus de vues.',
    condition: (ctx) => ctx.trait('diva'),
    choices: [
      {
        label: 'Tout ramener à toi',
        effects: { standing: { medias: 8 }, alchimie: -6, tendance: { ego: 3 } },
        resultText: 'Le clip fait le tour des réseaux. Tes coéquipiers, eux, ont remarqué.',
      },
      {
        label: 'Faire un effort pour le collectif',
        effects: { alchimie: 6, standing: { medias: -2 }, tendance: { collectif: 2 } },
        resultText: 'Tu résistes à l’instinct. Un petit pas contre ta nature, mais le vestiaire le note.',
      },
    ],
  },
  {
    id: 'agent-requin-pousse',
    stage: 'jeune',
    tags: ['business', 'image'],
    titre: 'Ton agent voit plus loin',
    text: 'Le requin du business que tu as choisi à tes débuts te pousse vers un contrat de sponsoring polémique, très lucratif.',
    condition: (ctx) => ctx.aChoisi('agent-predraft:0'),
    choices: [
      {
        label: 'Signer, l’argent avant tout',
        effects: { argent: 2, standing: { medias: 4, direction: -4 }, tendance: { ego: 3 } },
        resultText: 'Le chèque tombe. La direction de ta franchise, elle, fronce les sourcils.',
      },
      {
        label: 'Refuser, protéger ton image',
        effects: { standing: { direction: 3 }, tendance: { loyaute: 1 } },
        resultText: 'Tu déclines. Ton agent grince des dents, mais ton sérieux ne prend pas une ride.',
      },
    ],
  },
  {
    id: 'direction-se-souvient',
    stage: 'veteran',
    tags: ['business', 'leadership'],
    titre: 'La direction n’a pas oublié',
    text: 'Le bras de fer contractuel d’il y a des années ressurgit : la nouvelle direction hésite à te faire confiance pour la suite.',
    condition: (ctx) => ctx.aChoisi('holdout-contrat:0'),
    choices: [
      {
        label: 'Faire profil bas et rassurer',
        effects: { standing: { direction: 6 }, tendance: { loyaute: 2 } },
        resultText: 'Tu joues l’apaisement. La confiance se reconstruit, lentement.',
      },
      {
        label: 'Rappeler ce que tu vaux',
        effects: { standing: { medias: 4, direction: -2 }, tendance: { ego: 2 } },
        resultText: 'Tu ne t’excuses de rien. Certains respectent le cran, d’autres s’en méfient encore plus.',
      },
    ],
  },
  {
    id: 'clutch-reputation',
    stage: 'any',
    tags: ['competition', 'clutch'],
    titre: 'On te réclame dans le money time',
    text: 'Ta réputation de finisseur te précède : le coach dessine systématiquement pour toi en fin de match, pour le meilleur et pour le pire.',
    condition: (ctx) => ctx.trait('clutch'),
    choices: [
      {
        label: 'Assumer la pression',
        effects: { attrs: { mental: 3 }, standing: { medias: 4, fans: 3 }, tendance: { clutch: 2 } },
        resultText: 'Tu confirmes ta réputation. Le club entier compte sur toi quand ça compte.',
      },
      {
        label: 'Partager la responsabilité',
        effects: { alchimie: 5, tendance: { collectif: 2 } },
        resultText: 'Tu impliques tes coéquipiers dans le money time. Une équipe moins prévisible pour l’adversaire.',
      },
    ],
  },
  {
    id: 'ironman-corps',
    stage: 'veteran',
    tags: ['sante', 'mental'],
    titre: 'Le corps qui a tout encaissé',
    text: 'Après tant de saisons à jouer à travers la douleur, ton corps te demande enfin une pause complète.',
    condition: (ctx) => ctx.trait('ironman'),
    choices: [
      {
        label: 'S’accorder un vrai repos',
        effects: { sante: 14, tendance: { travail: 1 } },
        resultText: 'Tu écoutes enfin ton corps. Il te le rendra sur la durée.',
      },
      {
        label: 'Continuer comme toujours',
        effects: { sante: -6, attrs: { mental: 2 }, tendance: { durete: 2 } },
        resultText: 'Tu ne changes rien à l’habitude. Le mental reste ta meilleure arme.',
      },
    ],
  },
  {
    id: 'leader-veteran',
    stage: 'veteran',
    tags: ['leadership', 'vestiaire'],
    titre: 'La voix du vestiaire',
    text: 'Le staff s’appuie sur toi pour transmettre les consignes : tu es devenu un second coach dans le vestiaire.',
    condition: (ctx) => ctx.trait('leader-vocal') && ctx.player.age >= 30,
    choices: [
      {
        label: 'Endosser pleinement ce rôle',
        effects: { alchimie: 10, standing: { direction: 4 }, tendance: { collectif: 2 } },
        resultText: 'Tu deviens indispensable, bien au-delà de la feuille de stats.',
      },
      {
        label: 'Rester un joueur parmi les autres',
        effects: { alchimie: 4, tendance: { loyaute: 1 } },
        resultText: 'Tu préfères montrer l’exemple plutôt que de donner des consignes.',
      },
    ],
  },
  {
    id: 'loyal-icone',
    stage: 'veteran',
    tags: ['leadership', 'image'],
    titre: 'Le visage de la franchise',
    text: 'Ta fidélité de longue date fait de toi une icône locale : la ville veut te célébrer.',
    condition: (ctx) => ctx.trait('loyal') && ctx.player.age >= 30,
    choices: [
      {
        label: 'Accepter les honneurs',
        effects: { standing: { fans: 10, medias: 4 }, tendance: { loyaute: 2 } },
        resultText: 'La ville entière porte tes couleurs. Ton nom restera lié à la franchise.',
      },
      {
        label: 'Rester discret',
        effects: { alchimie: 4, tendance: { collectif: 1 } },
        resultText: 'Tu préfères laisser parler les années plutôt que les cérémonies.',
      },
    ],
  },
  {
    id: 'bosseur-recompense',
    stage: 'any',
    tags: ['travail', 'image'],
    titre: 'Le travail paie',
    text: 'Ton sérieux à l’entraînement est devenu une légende dans le vestiaire — jeunes et vétérans s’en inspirent.',
    condition: (ctx) => ctx.trait('bosseur'),
    choices: [
      {
        label: 'En faire un exemple public',
        effects: { standing: { medias: 4, direction: 4 }, tendance: { travail: 2 } },
        resultText: 'Ton éthique de travail devient une histoire qu’on raconte à la relève.',
      },
      {
        label: 'Continuer sans faire de bruit',
        effects: { alchimie: 4, tendance: { collectif: 1 } },
        resultText: 'Tu n’as jamais eu besoin qu’on en parle pour t’y mettre.',
      },
    ],
  },
]
