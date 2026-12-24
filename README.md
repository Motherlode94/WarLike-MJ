# WarLike-MJ — WarLike Groove

Jeu d'arcade original de plateforme et d'infiltration en 2D, pixel art 16 bits, jouable dans le navigateur sur PC, Android et tablette.

Le héros, **Dex**, est un personnage original créé pour ce projet : un danseur au casque audio qui s'infiltre dans le Club Minuit pour récupérer huit bandes volées. Les sprites, les décors, la musique et le code sont originaux ; le jeu ne représente aucune personne réelle et ne reprend aucun jeu existant.

## Jouer

Aucune installation ni étape de build : ce sont des fichiers statiques.

```
npm run serve      # ou : python3 -m http.server 8080
```

Puis ouvrir http://localhost:8080. Ajouter `?fps` à l'adresse pour afficher le diagnostic (images par seconde et pas de simulation).

| Action | Clavier | Manette | Tactile |
| --- | --- | --- | --- |
| Bouger | flèches ou A / D | manche ou croix | joystick |
| Sauter, double saut | Espace | A | SAUT |
| Glisser sous un obstacle | Maj | B | GLISSE |
| Se cacher derrière un rideau, s'accroupir ailleurs | bas | bas | joystick vers le bas |
| Assommer de dos, actionner, sinon lancer un disque (15 de groove) | X | X | ACTION |
| Danser (40 de groove) | C | Y | DANSE |
| Pause | Échap | Start | bouton II |

## Contenu de la v0.2.0

- Accroupissement : avancer lentement et sans bruit, passer sous les obstacles bas.
- Ouïe des gardes : courir, glisser ou retomber de haut près d'eux éveille leur soupçon.
- Disque à lancer : son bruit attire les gardes proches à l'endroit où il tombe.

- Menu principal, records, paramètres, commandes, pause, fin de partie et résultats.
- Niveau 1 complet, « Club Minuit » : trois zones, deux passages bas, une porte de service avec interrupteur, un conduit secret, deux repères de reprise, une sortie.
- Dex : marche, course, saut, double saut, chute, glissade, accroupissement, danse, dégâts.
- Gardes à états (ronde, soupçon, enquête, alerte, charmé, assommé), cônes de vision coupés par les murs, caméras qui appellent les gardes.
- Danse qui charme les gardes proches, jauge de groove, neutralisation non létale.
- Score, santé, vies, bonus de temps, bonus fantôme, bande d'or secrète.
- Musique funk-chiptune et bruitages générés par Web Audio, volumes séparés.
- Clavier, manette (Gamepad API), joystick et boutons tactiles multitouch, portrait et paysage.
- Sauvegarde locale versionnée, PWA (manifeste et service worker), pause automatique quand l'onglet est masqué.

## Architecture

Canvas 2D et modules JavaScript, sans dépendance. Simulation à pas fixe (60 pas par seconde), rendu interpolé.

```
src/core      constantes
src/physics   collisions et lancer de rayon
src/player    déplacements et capacités de Dex
src/ai        gardes : vision et états
src/level     données du niveau
src/render    atlas de sprites et rendu
src/input     clavier, manette, tactile
src/audio     musique et bruitages
src/save      sauvegarde versionnée
src/ui        écrans
tests         tests automatisés (node --test)
```

## Tests

```
npm test
```

| Type | État |
| --- | --- |
| Automatisés (Node, 26 tests) : collisions, glissade, accroupissement, sauts, vision, ouïe et états des gardes, distraction, intégrité du niveau, sauvegarde | exécutés, tous réussis |
| Navigateur émulé, PC (Chromium sans écran, 900 × 560) : chargement, lancement d'une partie, déplacement, 60 images par seconde | une exécution en v0.1.0, sans erreur de script |
| Navigateur émulé, téléphone en portrait (412 × 800, tactile simulé) : joystick maintenu et bouton ACTION appuyés en même temps, accroupissement | une exécution en v0.2.0, sans erreur de script |
| Appareils physiques (téléphone Android, tablette, manette réelle) | **non faits** |
| Manette, mode paysage tactile, mode hors ligne, installation PWA | codés, **non vérifiés** |
| Niveau joué de bout en bout par une personne | **non fait** |

## Déploiement Cloudflare Pages (offre gratuite)

Créer un projet Pages relié à ce dépôt : préréglage « None », commande de build vide, dossier de sortie `/`. Le service worker ne s'active qu'en HTTPS.
