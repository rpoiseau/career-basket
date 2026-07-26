# Parquet 🏀

Prototype (v0.1) d'un jeu de **carrière de basketteur** en VueJS. Crée un prospect à 16 ans,
passe par la draft, et mène-le au Hall of Fame saison après saison via des choix narratifs, une
simulation de tes performances, la gestion des blessures et le marché des transferts.

Inspiré de l'esprit de _Destiny Eleven_ (carrière narrative) et _82-0.com_ (viralité, format court),
sans en copier les mécaniques — ici tout se joue sur **ta** trajectoire.

## Lancer

```bash
nvm use            # node ≥ 18 (le node par défaut est trop ancien)
npm install
npm run dev        # http://localhost:5173
```

Autres scripts : `npm run build`, `npm run preview`, `npm test`.

## Fonctionnement (v0.2)

- **Création** : poste, style de jeu (archétype), identité, physique. Les choix dérivent les attributs.
- **Parcours amateur jouable** : à 16 ans, choix d'une **filière** (NCAA / EuroLeague / G-League) puis
  d'une **équipe réelle** parmi un panel (Duke, Real Madrid, G-League Ignite…). Le **prestige** du
  programme booste la formation et la **cote de draft**. Suivent des évènements de formation, puis une
  **draft NBA jouable** (projection mock draft → révélation du rang et de la franchise) à 19 ans.
- **Saison en segments** : **entraînement d'intersaison** (choix d'un programme, répartition d'un budget
  de points, mini-défi) → évènement narratif à choix (pool étoffé, dont des évènements **conditionnels**)
  → **match-clé jouable** (choix tactique + issue) → simulation (stat line + bilan + classement conf. +
  course MVP + trophées, modulée par l'entraînement et le match-clé) → vieillissement/blessures →
  marché des transferts détaillé en fin de contrat.
- **Vrais records NBA** : progression suivie vers les records réels (LeBron, Wilt Chamberlain,
  Stockton, Russell, Kareem…) de carrière, de saison et de match ; célébration quand un record tombe.
- **Suivi** : moyennes de carrière, jalons, tableau des records et **historique saison par saison**
  (avec le match-clé) consultables en jeu et en fin de carrière.
- **Fin de carrière** : score de légende, Hall of Fame, et **panthéon** local des meilleures carrières.
- Tout est **déterministe par seed** (base du futur « défi quotidien ») et **sauvegardé** en
  localStorage. Aucun compte, aucun backend.

## Structure

- `src/game/` — moteur pur (rng, attributs, création, simulation, vieillissement, awards, contrats,
  évènements). Testé dans `tests/`.
- `src/stores/` — état Pinia (carrière en cours, panthéon persisté).
- `src/views/` + `src/components/` — écrans et UI (mobile portrait d'abord).
- `src/data/` — franchises NBA, équipes amateur (NCAA/EuroLeague/G-League), records NBA réels,
  générateur de noms.

## Pistes v0.3

Défi quotidien à seed partagé + comparaison de scores, playoffs jouables (finales/derbys),
badges/quêtes/boutique, pool d'évènements élargi, records de franchise, partage du résultat.
