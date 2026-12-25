# WarLike Groove

Jeu d'arcade original de plateforme et d'infiltration en 2D, pixel art 16 bits, jouable dans le navigateur sur PC, Android et tablette.

Le héros, **Dex**, est un personnage original créé pour ce projet : un danseur au casque audio qui s'infiltre dans le Club Minuit, la Rue des Néons, le métro de nuit, un manoir, un studio de tournage, un laboratoire, les toits et enfin la Grande Scène pour récupérer des bandes volées. Les sprites, les décors, la musique et le code sont originaux ; le jeu ne représente aucune personne réelle et ne reprend aucun jeu existant.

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
| Glisser sous un obstacle | bas en courant (ou Maj, L) | B | BAS en courant |
| Se cacher derrière un rideau, s'accroupir ailleurs | bas | bas | joystick vers le bas |
| Assommer de dos, actionner, sinon lancer un disque (15 de groove) | X | X | ACTION |
| Danser (40 de groove) | C | Y | DANSE |
| Pause | Échap | Start | bouton II |
| Menus | bas pour changer de bouton, Espace ou Entrée pour valider | bas, A | toucher |
| Tactile : bouger, se baisser | | | flèches ◀ ▶ et BAS (ou joystick, au choix dans les paramètres) |

## Contenu de la v0.12.0 (difficulté et touches)

- Difficulté par défaut « Tranquille » : cinq cœurs, vies illimitées, gardes deux fois plus lents à repérer, boss vulnérables plus longtemps. « Normale » (4 cœurs, 5 vies) et « Corsée » (3 cœurs, 3 vies) restent au choix.
- Gardes adoucis à toutes les difficultés : champ de vision plus court et plus étroit, poursuite plus lente et abandonnée plus vite, ouïe moins fine.
- Santé rendue à chaque repère atteint, invulnérabilité plus longue après un coup, groove qui remonte plus vite.
- Un bouton de moins : bas en pleine course fait glisser, bas à l'arrêt accroupit ou cache. Il reste trois boutons d'action au tactile : SAUT, DANSE et un bouton d'action dont le libellé annonce ce qu'il fera (ASSOMMER, ACTIVER, FRAPPER, DISQUE).
- Clavier : touches de rechange pour la main droite (J action, K danse, L glissade, Entrée action) et rappel permanent des touches sous l'image.

## Contenu de la v0.11.0 (ergonomie)

- Menu principal réduit à quatre boutons : Jouer ou Continuer, Choisir un niveau, Tenues, Options. « Retour » revient toujours à l'écran précédent.
- Les huit niveaux sont accessibles dès le départ ; la partie reprend au dernier niveau joué.
- Rappel au-dessus de Dex quand une action est possible : se cacher, monter, assommer, activer, frapper.
- Tactile : flèches gauche, droite et bas à la place du joystick (le pouce peut glisser de l'une à l'autre), joystick toujours disponible dans les paramètres, option « grands boutons ».
- Bouton PLEIN ÉCRAN dans le bandeau sur appareil tactile, qui tente aussi de passer en paysage.
- Pause : « Recommencer le niveau » ajouté.

## Contenu de la v0.10.0

- Boss final original, « Le Producteur », au niveau 8 : perché sur une nacelle, il vise puis lance trois disques que les décors arrêtent. Il descend ensuite souffler, seul moment où un coup porte. Quatre coups, et il accélère à chaque fois.
- Écran de fin de campagne (points cumulés, médailles d'or) et écran de crédits.
- Corrigé : après un rechargement de page, les consoles déjà activées et la santé du boss final sont retrouvées.

## Contenu de la v0.9.0

La campagne compte maintenant ses huit niveaux.

- Niveau 7, « Toits de Minuit » : six immeubles séparés par le vide, nacelles mobiles, corniche cachée. Tomber coûte un point de santé et ramène au dernier appui.
- Niveau 8, « Grande Scène » : coulisses, puis la scène du boss final (voir v0.10.0).

## Contenu de la v0.8.0

- Niveau 6, « Labo Zéro » : murs pleins franchis par des portails jumelés, dalles électrifiées par intermittence, bande d'or perchée.
- Second boss, « la Sentinelle » : un œil mobile qu'on ne peut pas frapper. Il faut activer trois consoles en restant à l'abri de son faisceau (caissons, zones d'ombre) ; chaque console l'accélère.

## Contenu de la v0.7.0

- Niveau 5, « Studio 9 » : plateau de tournage à deux étages, échelles, porte commandée depuis une nacelle, conduit secret.
- Tapis roulants : ils poussent Dex dans le sens des chevrons, sans faire de bruit.
- Second thème musical original, plus lent, pour les niveaux 4 et 5.

## Contenu de la v0.6.0

- Conseils affichés pendant le premier niveau, selon l'endroit où se trouve Dex (désactivables).
- Difficulté réglable : Tranquille, Normale, Corsée. Elle change la vitesse à laquelle gardes et caméras repèrent Dex.
- Touches du clavier configurables, avec retour aux touches par défaut.
- Médailles par niveau : bronze (terminé), argent (aucune alerte ou bande d'or), or (les deux). Meilleur score et meilleur temps par niveau dans les records.
- Boutons tactiles réduits en paysage pour ne plus recouvrir l'image.

## Contenu de la v0.5.0

- Niveau 4, « Manoir des Échos » : deux étages reliés par trois échelles, pièces fermées par des murs, passage secret dans un mur.
- Échelles : maintenir saut pour monter, bas pour descendre, partir de côté pour lâcher.
- Zones d'ombre : accroupi dedans, Dex est invisible et peut avancer.
- Spectres : ils traversent les murs et blessent au contact ; on ne peut pas les assommer, la danse les éloigne six secondes.

## Contenu de la v0.4.0

- Niveau 3, « Métro Ligne Nuit » : wagonnet et élévateur mobiles, porte commandée depuis une passerelle haute, bande d'or perchée.
- Nouveaux pièges : faisceaux laser intermittents et drones (caméras qui se déplacent), qui appellent les gardes.
- Tenues de Dex : Scène, Nuit (après le niveau 1) et Or (après une bande d'or).
- Sélection des niveaux débloqués depuis le menu, variante musicale par niveau.

## Contenu de la v0.3.0

- Niveau 2, « Rue des Néons » : rue, monte-charge, deux toits reliés par une nacelle mobile, ruelle avec bande d'or, arène finale.
- Boss « Le Chef » : il prend son élan et charge. Il faut esquiver pour qu'il s'écrase contre un mur, ou le faire danser, puis le frapper ; trois coups.
- Plateformes mobiles, enchaînement des niveaux, niveau 2 accessible depuis le menu une fois débloqué.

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
src/ai        gardes, spectres et les trois boss
src/level     données des niveaux
src/render    atlas de sprites et rendu
src/input     clavier, manette, tactile
src/audio     musique et bruitages
src/save      sauvegarde versionnée
src/ui        écrans
tests         tests automatisés (node --test)
```

## Tests

```
npm test         # tests automatisés
npm run reach    # exploration automatique des niveaux (environ 30 s)
```

| Type | État |
| --- | --- |
| Automatisés (Node, 53 tests, dont les entrées clavier, la difficulté, les tapis roulants, les portails, les dalles et la Sentinelle) : collisions, glissade, accroupissement, sauts, échelles, zones d'ombre, plateformes mobiles, lasers, spectres, vision, ouïe et états des gardes, distraction, boss, intégrité des quatre niveaux, sauvegarde | exécutés, tous réussis |
| Navigateur émulé, PC (Chromium sans écran, 900 × 560) : chargement, lancement d'une partie, déplacement, 60 images par seconde | une exécution en v0.1.0, sans erreur de script |
| Navigateur émulé, téléphone en portrait (412 × 800, tactile simulé) : joystick maintenu et bouton ACTION appuyés en même temps, accroupissement | une exécution en v0.2.0, sans erreur de script |
| Appareils physiques (téléphone Android, tablette, manette réelle) | **non faits** |
| Navigateur émulé, v0.4.2 : mode hors ligne (rechargement réseau coupé, 22 fichiers en cache) | une exécution, le menu et le jeu se chargent |
| Navigateur émulé, v0.4.2 : manette simulée (démarrage au bouton A, manche, saut, glissade, danse, pause) | une exécution, toutes les commandes répondent ; le lancer de disque n'a pas été confirmé dans cet essai |
| Navigateur émulé, v0.4.2 : téléphone en paysage (800 × 360), processeur ralenti 4 fois | 60 images par seconde |
| Navigateur émulé, v0.6.0 : réglage de la difficulté, réaffectation du saut sur une autre touche puis saut avec cette touche, conseil affiché au départ, boutons tactiles en paysage hors de l'image | une exécution, sans erreur de script |
| Navigateur émulé, v0.4.2 : reprise d'une partie en cours après rechargement de la page hébergée | une exécution, niveau, score, vies, bandes et boss retrouvés |
| Manette réelle, installation PWA sur un vrai téléphone | **non vérifiées** |
| Navigateur émulé, PC, niveau 2 : chargement, décor, activation du boss dans l'arène | une exécution en v0.3.0, sans erreur de script ; la montée en monte-charge n'y a pas été confirmée (elle l'est par un test automatisé) |
| Exploration automatique (`npm run reach`) : tous les déplacements possibles de Dex avec la vraie physique, gardes et boss ignorés | chaque bande, bande d'or, interrupteur, repère et sortie et console des huit niveaux est atteignable |
| Navigateur émulé, v0.12.0 : ancienne sauvegarde en « Corsée » ramenée à « Tranquille » (5 cœurs, vies illimitées), glissade par bas en courant, action à la touche J, trois boutons tactiles hors de l'image en paysage | une exécution, sans erreur de script |
| Navigateur émulé, téléphone en portrait, v0.11.0 : nouveau menu, grille des huit niveaux, retour écran par écran, flèche droite maintenue puis pouce glissé sur la flèche gauche sans se lever | une exécution, sans erreur de script |
| Navigateur émulé, PC, v0.10.0 : écran des crédits, boss final actif qui vise et lance un disque | une exécution, sans erreur de script |
| Navigateur émulé, PC, v0.9.0 : chute dans le vide au niveau 7 (un point de santé perdu, retour sur le toit), salle finale avec les deux boss actifs | une exécution, sans erreur de script |
| Navigateur émulé, PC, v0.8.0 : salle de la Sentinelle, activation d'une console au clavier, objectif mis à jour | une exécution, sans erreur de script |
| Navigateur émulé, PC, v0.7.0 : lancement du niveau 5, décor et tapis roulant affichés | une exécution, sans erreur de script |
| Navigateur émulé, PC, v0.5.0 : lancement du niveau 4, Dex accroupi et caché dans une zone d'ombre | une exécution, sans erreur de script |
| Navigateur émulé, PC, v0.4.1 : menu parcouru au clavier seul (bas puis Espace), curseur de volume réglé aux flèches | une exécution, sans erreur de script |
| Navigateur émulé, PC, v0.4.0 : menu avec les trois niveaux, écran des tenues, changement de tenue, lancement du niveau 3 | une exécution, sans erreur de script |
| Niveaux joués de bout en bout par une personne, combat de boss complet, musique écoutée | **non faits** |

## Déploiement Cloudflare Pages (offre gratuite)

Créer un projet Pages relié à ce dépôt : préréglage « None », commande de build vide, dossier de sortie `/`. Le service worker ne s'active qu'en HTTPS.
