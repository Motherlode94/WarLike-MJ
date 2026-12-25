// Constantes partagées par la simulation, le rendu et les tests.
export const T = 16;            // taille d'une tuile en pixels
export const VW = 400;          // largeur de la vue (25 tuiles)
export const VH = 224;          // hauteur de la vue (14 tuiles)
export const DT = 1 / 60;       // pas de temps fixe de la simulation
export const PH = { g: 900, jump: 330, jump2: 290, run: 100, slide: 175, maxFall: 480 };
export const VERSION = '0.10.0';
// Tuiles : 0 vide, 1 mur, 2 passerelle, 3 enceinte, 4 porte, 5 grille de conduit (non solide)
export const TILE = { EMPTY: 0, WALL: 1, PLAT: 2, SPEAKER: 3, DOOR: 4, VENT: 5 };
