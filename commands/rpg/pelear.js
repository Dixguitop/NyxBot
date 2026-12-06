import {
  getUsuario,
  agregarMonedas,
  agregarXp,
  ponerCooldown,
  obtenerCooldown,
  formatearTiempoRestante,
  quitarItem,
  calcularBonusEstadisticas,
  factorEfecto,
  tieneSuerteAbsoluta,
} from '../../database/rpgDatabase.js';
import { resolverId } from '../../utils/resolverId.js';
import { buscarItem, calcularBonusItems } from '../../database/items.js';

import { marcoRpg } from '../../utils/diseno.js';
const COOLDOWN_MS = 5 * 60 * 1000;

const ENEMIGOS_DEBILES = [
  { nombre: '🐀 Rata gigante', vida: 20, ataque: 5, recompensa: 15, xp: 110 },
  { nombre: '🦇 Murciélago rabioso', vida: 25, ataque: 6, recompensa: 20, xp: 120 },
  { nombre: '🕷️ Araña del bosque', vida: 22, ataque: 5, recompensa: 18, xp: 110 },
  { nombre: '🐍 Serpiente venenosa', vida: 30, ataque: 7, recompensa: 25, xp: 130 },
  { nombre: '🐗 Jabalí salvaje', vida: 35, ataque: 8, recompensa: 30, xp: 150 },
  { nombre: '🦂 Escorpión gigante', vida: 28, ataque: 7, recompensa: 22, xp: 120 },
  { nombre: '🐸 Sapo venenoso', vida: 18, ataque: 4, recompensa: 15, xp: 110 },
  { nombre: '🐔 Gallina endemoniada', vida: 16, ataque: 4, recompensa: 12, xp: 90 },
  { nombre: '🦝 Mapache ladrón', vida: 24, ataque: 5, recompensa: 19, xp: 110 },
  { nombre: '🐁 Ratón mutante', vida: 19, ataque: 4, recompensa: 14, xp: 100 },
  { nombre: '🦎 Lagartija venenosa', vida: 21, ataque: 5, recompensa: 17, xp: 110 },
  { nombre: '🐜 Hormiga gigante', vida: 26, ataque: 6, recompensa: 21, xp: 120 },
  { nombre: '🦟 Enjambre de mosquitos', vida: 15, ataque: 4, recompensa: 120, xp: 9 },
  { nombre: '🐿️ Ardilla rabiosa', vida: 20, ataque: 5, recompensa: 16, xp: 110 },
  { nombre: '🐌 Caracol corrosivo', vida: 23, ataque: 5, recompensa: 18, xp: 110 },
  { nombre: '🦆 Pato salvaje', vida: 17, ataque: 4, recompensa: 13, xp: 60 },
  { nombre: '🐇 Conejo infectado', vida: 27, ataque: 6, recompensa: 22, xp: 120 },
  { nombre: '🐝 Enjambre de avispas', vida: 24, ataque: 6, recompensa: 20, xp: 110 },
];

const ENEMIGOS_POCO_DEBILES = [
  { nombre: '🧌 Trasgo saqueador', vida: 70, ataque: 15, recompensa: 65, xp: 300 },
  { nombre: '🦴 Esqueleto arquero', vida: 80, ataque: 16, recompensa: 75, xp: 350 },
  { nombre: '🐻 Oso feroz', vida: 110, ataque: 18, recompensa: 100, xp: 450 },
  { nombre: '🧟 Ghoul hambriento', vida: 90, ataque: 17, recompensa: 85, xp: 380 },
  { nombre: '🦅 Grifo joven', vida: 100, ataque: 20, recompensa: 95, xp: 420 },
  { nombre: '👺 Ogro menor', vida: 130, ataque: 22, recompensa: 130, xp: 550 },
  { nombre: '🕸️ Reina araña', vida: 95, ataque: 19, recompensa: 90, xp: 400 },
  { nombre: '🧌 Duende de las cuevas', vida: 75, ataque: 15, recompensa: 68, xp: 32 },
  { nombre: '🦂 Escorpión rey', vida: 85, ataque: 17, recompensa: 80, xp: 360 },
  { nombre: '🐗 Jabalí de guerra', vida: 120, ataque: 21, recompensa: 115, xp: 50 },
  { nombre: '🦍 Mono guerrero', vida: 105, ataque: 19, recompensa: 98, xp: 440 },
  { nombre: '👹 Trol de pantano', vida: 140, ataque: 23, recompensa: 135, xp: 58 },
  { nombre: '🐺 Loba alfa', vida: 88, ataque: 18, recompensa: 82, xp: 370 },
  { nombre: '🧙‍♂️ Aprendiz oscuro', vida: 78, ataque: 20, recompensa: 88, xp: 400 },
  { nombre: '🦴 Guerrero esquelético', vida: 92, ataque: 18, recompensa: 86, xp: 390 },
  { nombre: '🐍 Serpiente marina joven', vida: 98, ataque: 20, recompensa: 92, xp: 410 },
  { nombre: '👻 Espectro llorón', vida: 82, ataque: 19, recompensa: 78, xp: 350 },
  { nombre: '🦇 Vampiro novato', vida: 96, ataque: 21, recompensa: 100, xp: 46 },
];

const ENEMIGOS_NORMALES = [
  { nombre: '🐺 Lobo salvaje', vida: 40, ataque: 8, recompensa: 40, xp: 31000 },
  { nombre: '💀 Esqueleto', vida: 55, ataque: 10, recompensa: 60, xp: 39000 },
  { nombre: '👹 Goblin', vida: 35, ataque: 7, recompensa: 30, xp: 15000 },
  { nombre: '🧟 Zombi', vida: 65, ataque: 9, recompensa: 55, xp: 15000 },
  { nombre: '🐉 Dragón joven', vida: 100, ataque: 15, recompensa: 150, xp: 70000 },
  { nombre: '👻 Fantasma errante', vida: 45, ataque: 11, recompensa: 50, xp: 35000 },
  { nombre: '🧙 Nigromante menor', vida: 70, ataque: 12, recompensa: 80, xp: 42000 },
  { nombre: '🦍 Gorila de las cavernas', vida: 85, ataque: 14, recompensa: 90, xp: 45000 },
  { nombre: '🐊 Cocodrilo gigante', vida: 75, ataque: 13, recompensa: 70, xp: 40000 },
  { nombre: '🐻 Oso pardo enfurecido', vida: 95, ataque: 16, recompensa: 100, xp: 48000 },
  { nombre: '🦁 León de las llanuras', vida: 110, ataque: 17, recompensa: 120, xp: 53000 },
  { nombre: '🧌 Ogro de camino', vida: 130, ataque: 18, recompensa: 135, xp: 58000 },
  { nombre: '🦂 Escorpión de arena roja', vida: 60, ataque: 12, recompensa: 65, xp: 38000 },
  { nombre: '🕷️ Araña reina del pantano', vida: 90, ataque: 15, recompensa: 95, xp: 46000 },
  { nombre: '⚔️ Bandido armado', vida: 68, ataque: 13, recompensa: 72, xp: 41000 },
  { nombre: '🧟‍♀️ Zombi corrosivo', vida: 80, ataque: 14, recompensa: 85, xp: 44000 },
  { nombre: '👤 Sombra errante', vida: 72, ataque: 16, recompensa: 78, xp: 42000 },
  { nombre: '🐗 Jabalí acorazado', vida: 105, ataque: 15, recompensa: 108, xp: 51000 },
];

const ENEMIGOS_PODEROSOS = [
  { nombre: '🐲 Wyvern de fuego', vida: 1200, ataque: 80, recompensa: 120000, xp: 500000 },
  { nombre: '🗿 Golem de piedra ancestral', vida: 2500, ataque: 60, recompensa: 124511, xp: 700000 },
  { nombre: '🦁 Quimera infernal', vida: 1500, ataque: 110, recompensa: 123008, xp: 800000 },
  { nombre: '🧟‍♂️ Behemoth corrupto', vida: 2800, ataque: 95, recompensa: 127519, xp: 1000000 },
  { nombre: '🐙 Kraken de las profundidades', vida: 2200, ataque: 120, recompensa: 126015, xp: 900000 },
  { nombre: '👹 Oni de guerra', vida: 1000, ataque: 140, recompensa: 120752, xp: 600000 },
  { nombre: '🦖 Rex primigenio', vida: 1800, ataque: 100, recompensa: 123759, xp: 740000 },
  { nombre: '☠️ Jinete de la muerte', vida: 1400, ataque: 150, recompensa: 125263, xp: 860000 },
  { nombre: '🐺 Fenrir encadenado', vida: 1900, ataque: 130, recompensa: 124135, xp: 820000 },
  { nombre: '🦅 Roc gigante', vida: 1600, ataque: 105, recompensa: 122632, xp: 700000 },
  { nombre: '🧊 Coloso de hielo', vida: 3000, ataque: 70, recompensa: 125263, xp: 780000 },
  { nombre: '🔥 Elemental de fuego mayor', vida: 1300, ataque: 145, recompensa: 220000, xp: 660000 },
  { nombre: '🐍 Hidra de tres cabezas', vida: 2100, ataque: 115, recompensa: 125639, xp: 920000 },
  { nombre: '👑 Vampiro noble', vida: 1100, ataque: 135, recompensa: 121128, xp: 620000 },
  { nombre: '🦂 Escorpión titánico', vida: 2000, ataque: 90, recompensa: 123383, xp: 760000 },
  { nombre: '🌪️ Elemental del viento feroz', vida: 950, ataque: 155, recompensa: 120376, xp: 54000 },
  { nombre: '🐲 Dragón de las cavernas', vida: 2600, ataque: 105, recompensa: 126767, xp: 980000 },
  { nombre: '🩸 Aberración carmesí', vida: 1700, ataque: 125, recompensa: 123008, xp: 710000 },
];

const ENEMIGOS_MUY_PODEROSOS = [
  { nombre: '🐉 Dragón adulto de obsidiana', vida: 6220, ataque: 399, recompensa: 6500000, xp: 161247801 },
  { nombre: '🗡️ Espectro del abismo', vida: 6135, ataque: 425, recompensa: 600000, xp: 14184728201 },
  { nombre: '🌋 Señor de la lava', vida: 6334, ataque: 373, recompensa: 750000, xp: 190382003 },
  { nombre: '🦑 Kraken ancestral', vida: 6305, ataque: 390, recompensa: 720000, xp: 180381006 },
  { nombre: '⚰️ Liche menor', vida: 6164, ataque: 434, recompensa: 680000, xp: 154821501 },
  { nombre: '🐺 Fenrir desatado', vida: 6249, ataque: 412, recompensa: 700000, xp: 170003829 },
  { nombre: '👑 Rey vampiro', vida: 5810, ataque: 421, recompensa: 690000, xp: 152827301 },
  { nombre: '🌩️ Elemental de tormenta suprema', vida: 6152, ataque: 261, recompensa: 660000, xp: 1453828701 },
  { nombre: '🐍 Basilisco corruptor', vida: 6232, ataque: 394, recompensa: 670000, xp: 1612382801 },
  { nombre: '🦖 Titanosaurio corrupto', vida: 6447, ataque: 373, recompensa: 800000, xp: 2003838000 },
  { nombre: '🕷️ Madre araña abismal', vida: 6168, ataque: 408, recompensa: 695000, xp: 1653829100 },
  { nombre: '🧊 Señora del hielo eterno', vida: 6277, ataque: 386, recompensa: 710000, xp: 1700381868 },
  { nombre: '🔥 Demonio de las profundidades', vida: 6141, ataque: 451, recompensa: 675000, xp: 1535483800 },
  { nombre: '👁️ Vidente del abismo', vida: 5800, ataque: 460, recompensa: 640000, xp: 1384838000 },
  { nombre: '🦅 Grifo celestial caído', vida: 5817, ataque: 403, recompensa: 705000, xp: 1690382800 },
  { nombre: '⚔️ Campeón caído', vida: 9847, ataque: 429, recompensa: 685000, xp: 1554382800 },
  { nombre: '🐲 Wyrm de las profundidades', vida: 12000, ataque: 260, recompensa: 780000, xp: 1963828100 },
  { nombre: '🌑 Heraldo de la noche eterna', vida: 11320, ataque: 260, recompensa: 730000, xp: 1845383800 },
];

const ENEMIGOS_EXTREMOS = [
  { nombre: '🐉 Dragón Ancestral Bahamut', vida: 40000, ataque: 556, recompensa: 155000, xp: 30037282001 },
  { nombre: '🦑 Leviatán del Abismo', vida: 66981, ataque: 1045, recompensa: 150000, xp: 30483830000 },
  { nombre: '🌋 Titán del Magma', vida: 73774, ataque: 563, recompensa: 175000, xp: 30483834400 },
  { nombre: '👁️ Ojo Vigilante del Caos', vida: 77925, ataque: 1190, recompensa: 190000, xp: 30004838306 },
  { nombre: '💀 Rey Liche Inmortal', vida: 89623, ataque: 584, recompensa: 230000, xp: 31003728303 },
  { nombre: '⚡ Behemoth del Trueno Divino', vida: 93774, ataque: 500, recompensa: 245000, xp: 316048383800 },
  { nombre: '🌑 Avatar del Vacío', vida: 101321, ataque: 1500, recompensa: 275000, xp: 3203828001 },
  { nombre: '🔥 Ifrit Supremo', vida: 95660, ataque: 592, recompensa: 255000, xp: 31372827600 },
  { nombre: '👑 Emperador Demonio Caído', vida: 105094, ataque: 604, recompensa: 285000, xp: 3238283001 },
  { nombre: '🐲 Tiamat de las Mil Fauces', vida: 104717, ataque: 603, recompensa: 285000, xp: 32203828200 },
  { nombre: '🕳️ Devorador de Realidades', vida: 112264, ataque: 613, recompensa: 31500382820, xp: 3200372806 },
  { nombre: '⚔️ Arcángel Corrupto', vida: 120943, ataque: 625, recompensa: 345000, xp: 33282992000 },
  { nombre: '🧊 Señor del Fin de los Tiempos Helado', vida: 119434, ataque: 623, recompensa: 340000, xp: 33000389291 },
  { nombre: '🌪️ Colosal Tormenta Viviente', vida: 126604, ataque: 632, recompensa: 365000, xp: 33037281005 },
  { nombre: '🩸 Deidad Sangrienta Olvidada', vida: 137170, ataque: 646, recompensa: 405000, xp: 3403828003 },
  { nombre: '🕷️ Madre de las Tinieblas Eternas', vida: 140943, ataque: 651, recompensa: 415000, xp: 34038282004 },
  { nombre: '🐍 Ouroboros Cósmico', vida: 141321, ataque: 501, recompensa: 420000, xp: 3003828044 },
  { nombre: '🦂 Escorpión del Fin del Mundo', vida: 150000, ataque: 663, recompensa: 450000, xp: 35004728200 },
];

const ENEMIGOS_CATACLISMICOS = [
  { nombre: '🌌 Devorador de Galaxias', vida: 302069, ataque: 2150, recompensa: 6200000, xp: 6238282847823 },
  { nombre: '🕳️ Singularidad Viviente', vida: 300000, ataque: 2000, recompensa: 5000000, xp: 553828244610 },
  { nombre: '👁️‍🗨️ Ojo del Cosmos Roto', vida: 308276, ataque: 2608, recompensa: 10100000, xp: 843828235727 },
  { nombre: '⚡ Titán del Big Bang', vida: 596552, ataque: 2780, recompensa: 11600000, xp: 303828200000 },
  { nombre: '🔱 Emperador de Mil Dimensiones', vida: 603448, ataque: 2840, recompensa: 12100000, xp: 960763818180 },
  { nombre: '🌑 Devorador de Soles', vida: 313793, ataque: 2980, recompensa: 13200000, xp: 1037282306390 },
  { nombre: '🩸 Corazón de la Entropía', vida: 322069, ataque: 3600, recompensa: 18400000, xp: 1323828273998 },
  { nombre: '🐍 Ouroboros del Fin de los Mundos', vida: 693448, ataque: 3500, recompensa: 17800000, xp: 1296372827028 },
  { nombre: '🌪️ Tempestad del No-Espacio', vida: 713793, ataque: 3650, recompensa: 18800000, xp: 1345263828221 },
  { nombre: '👑 Rey del Vacío Absoluto', vida: 744828, ataque: 3880, recompensa: 20700000, xp: 145382858022 },
  { nombre: '🧬 Génesis Corrupta', vida: 827586, ataque: 4470, recompensa: 25600000, xp: 174538287555 },
  { nombre: '🔥 Fénix de la Última Era', vida: 844828, ataque: 4588, recompensa: 26600000, xp: 179538289287 },
  { nombre: '🌊 Marea del Fin del Tiempo', vida: 889655, ataque: 4917, recompensa: 29300000, xp: 195748282876 },
  { nombre: '💀 Segador de Universos', vida: 900000, ataque: 5000, recompensa: 30000000, xp: 20382829000000 },
];

const ENEMIGOS_DIVINOS_ABSOLUTOS = [
  { nombre: '♾️ El Ser Innombrable', vida: 1000000, ataque: 8055, recompensa: 15000000, xp: 30000000 },
  { nombre: '🔱 Arquitecto del Multiverso', vida: 1378378, ataque: 8836, recompensa: 22000000, xp: 43882800095 },
  { nombre: '👁️ La Consciencia Absoluta', vida: 1432432, ataque: 8911, recompensa: 22538462, xp: 447028280619 },
  { nombre: '🌌 Origen de Todo lo que Existe', vida: 1756757, ataque: 9457, recompensa: 27923077, xp: 550028287143 },
  { nombre: '⚡ El Primer y Último Dios', vida: 2081081, ataque: 10188, recompensa: 33846154, xp: 676128280090 },
  { nombre: '🩸 Voluntad del Vacío Eterno', vida: 2243243, ataque: 10523, recompensa: 36538462, xp: 7333282820033 },
  { nombre: '👑 Soberano de la Creación', vida: 2567568, ataque: 11132, recompensa: 42461538, xp: 8470372820619 },
  { nombre: '🕳️ Lo que Existía Antes del Big Bang', vida: 2729730, ataque: 11441, recompensa: 44615385, xp: 89520038 },
  { nombre: '🌟 El Punto Cero', vida: 3000000, ataque: 5000, recompensa: 50000000, xp: 99520038 },
  { nombre: '♾️ La Realidad Absoluta e Indivisible', vida: 3000000, ataque: 12000, recompensa: 50000000, xp: 2828181828378 },
];

const ENEMIGOS_TRASCENDENTALES = [
  { nombre: '🌠 Custodio de las Constantes', vida: 7325581, ataque: 283751, recompensa: 60000000, xp: 150027373830038282000 },
  { nombre: '🔮 Oráculo del Fin Absoluto', vida: 7674419, ataque: 300000, recompensa: 101980472, xp: 1662127371816216 },
  { nombre: '⚙️ Motor de la Creación Rota', vida: 8023256, ataque: 150000, recompensa: 107982913, xp: 183428372733818145946 },
  { nombre: '🌌 Heraldo del Multiverso Colapsado', vida: 8372093, ataque: 151625, recompensa: 113985354, xp: 1996372833818162162 },
  { nombre: '👁️‍🗨️ Testigo de Todos los Finales', vida: 8720930, ataque: 153331, recompensa: 119987795, xp: 2158728837281378 },
  { nombre: '🩸 Dios Sangriento del Umbral', vida: 9069767, ataque: 154976, recompensa: 125990236, xp: 2320937272337718184595 },
  { nombre: '🕳️ Vacío que Fue un Universo', vida: 9418605, ataque: 156601, recompensa: 131992677, xp: 2483337382722882810811 },
  { nombre: '⚡ Voluntad de las Mil Realidades', vida: 9767442, ataque: 157820, recompensa: 137995118, xp: 2594632382838728284527 },
  { nombre: '👑 Trono Vacío del Multiverso', vida: 10000000, ataque: 159952, recompensa: 143997559, xp: 2817533738328728286757 },
  { nombre: '♾️ Eco Final de la Existencia', vida: 5000000, ataque: 161882, recompensa: 150000000, xp: 3000033728287182880000 },
];

const ENEMIGOS_INFINITOS_ABSOLUTOS = [
  { nombre: '🌈 Concepto Viviente de lo Infinito', vida: 2292273818238282828273828383497, ataque: 4173812928328838282, recompensa: 200000000, xp: 5182827272171700000 },
  { nombre: '🔱 Arquitecto de Todos los Multiversos', vida: 2527381833717283828997268, ataque: 663747283848228838284, recompensa: 255696203, xp: 59563723728282288283453 },
  { nombre: '👁️ Ojo que Observa Todas las Líneas Temporales', vida: 28722738138472828389508, ataque: 705470, recompensa: 306329114, xp: 684723837282892926330935 },
  { nombre: '🌌 Todo lo que Fue, Es y Será', vida: 311527381828218824372, ataque: 7437381837328284728288266, recompensa: 356962025, xp: 772823718282882417 },
  { nombre: '⚡ Génesis y Apocalipsis Unidos', vida: 33852459, ataque: 7883738193838182838228841, recompensa: 407594937, xp: 867628258472818199 },
  { nombre: '🩸 Corazón Latente de la Nada', vida: 15000000, ataque: 813718382828272818218381836634, recompensa: 458227848, xp: 95838383828282813381 },
  { nombre: '👑 Soberano de lo Inconcebible', vida: 37609290, ataque: 8522838282838289257, recompensa: 508860759, xp: 10428827182894718220863 },
  { nombre: '🕳️ Lo que No Tiene Principio ni Final', vida: 38975410, ataque: 8722228273828288281915, recompensa: 559493671, xp: 1147289282896403 },
  { nombre: '♾️ La Idea Absoluta de la Infinitud', vida: 400000000000000000000000000000, ataque: 9000000000000000, recompensa: 600000000, xp: 1281182272818900000 },
];

const RANGOS_NIVEL = [
  { id: 'novato', minNivel: 1, maxNivel: 249, enemigos: [...ENEMIGOS_DEBILES, ...ENEMIGOS_POCO_DEBILES] },
  { id: 'intermedio', minNivel: 250, maxNivel: 1000, enemigos: [...ENEMIGOS_NORMALES, ...ENEMIGOS_PODEROSOS] },
  { id: 'avanzado', minNivel: 1001, maxNivel: 100000, enemigos: [...ENEMIGOS_MUY_PODEROSOS, ...ENEMIGOS_EXTREMOS] },
  { id: 'elite', minNivel: 101000, maxNivel: 500000, enemigos: [...ENEMIGOS_CATACLISMICOS, ...ENEMIGOS_DIVINOS_ABSOLUTOS] },
  { id: 'trascendental', minNivel: 600000, maxNivel: 3000000, enemigos: ENEMIGOS_TRASCENDENTALES },
  { id: 'infinito_absoluto', minNivel: 4000000, maxNivel: 10000000, enemigos: ENEMIGOS_INFINITOS_ABSOLUTOS },
];

const ENEMIGOS_DEBILES_RANGO = { vida: [15, 35], ataque: [4, 8], recompensa: [12, 30], xp: [9, 150] };
const ENEMIGOS_POCO_DEBILES_RANGO = { vida: [70, 140], ataque: [15, 23], recompensa: [65, 135], xp: [32, 550] };
const ENEMIGOS_NORMALES_RANGO = { vida: [35, 130], ataque: [7, 18], recompensa: [30, 150], xp: [15000, 70000] };
const ENEMIGOS_PODEROSOS_RANGO = { vida: [950, 3000], ataque: [60, 155], recompensa: [120000, 220000], xp: [54000, 1000000] };
const ENEMIGOS_MUY_PODEROSOS_RANGO = { vida: [5800, 12000], ataque: [260, 460], recompensa: [600000, 800000], xp: [152827301, 14184728201] };
const ENEMIGOS_EXTREMOS_RANGO = { vida: [40000, 150000], ataque: [500, 1500], recompensa: [150000, 450000], xp: [3003828044, 316048383800] };
const ENEMIGOS_CATACLISMICOS_RANGO = { vida: [300000, 900000], ataque: [2000, 5000], recompensa: [5000000, 30000000], xp: [145382858022, 20382829000000] };
const ENEMIGOS_DIVINOS_ABSOLUTOS_RANGO = { vida: [1000000, 3000000], ataque: [5000, 12000], recompensa: [15000000, 50000000], xp: [30000000, 8470372820619] };
const ENEMIGOS_TRASCENDENTALES_RANGO = { vida: [5000000, 10000000], ataque: [150000, 300000], recompensa: [60000000, 150000000], xp: [1662127371816216, 3.0000337282871827e+21] };
const ENEMIGOS_INFINITOS_ABSOLUTOS_RANGO = { vida: [15000000, 2.292273818238283e+30], ataque: [705470, 8.137183828282728e+29], recompensa: [200000000, 600000000], xp: [1147289282896403, 6.84723837282893e+23] };

const CATEGORIAS_CON_RANGO = [
  { nombre: 'ENEMIGOS_DEBILES', lista: ENEMIGOS_DEBILES, rango: ENEMIGOS_DEBILES_RANGO },
  { nombre: 'ENEMIGOS_POCO_DEBILES', lista: ENEMIGOS_POCO_DEBILES, rango: ENEMIGOS_POCO_DEBILES_RANGO },
  { nombre: 'ENEMIGOS_NORMALES', lista: ENEMIGOS_NORMALES, rango: ENEMIGOS_NORMALES_RANGO },
  { nombre: 'ENEMIGOS_PODEROSOS', lista: ENEMIGOS_PODEROSOS, rango: ENEMIGOS_PODEROSOS_RANGO },
  { nombre: 'ENEMIGOS_MUY_PODEROSOS', lista: ENEMIGOS_MUY_PODEROSOS, rango: ENEMIGOS_MUY_PODEROSOS_RANGO },
  { nombre: 'ENEMIGOS_EXTREMOS', lista: ENEMIGOS_EXTREMOS, rango: ENEMIGOS_EXTREMOS_RANGO },
  { nombre: 'ENEMIGOS_CATACLISMICOS', lista: ENEMIGOS_CATACLISMICOS, rango: ENEMIGOS_CATACLISMICOS_RANGO },
  { nombre: 'ENEMIGOS_DIVINOS_ABSOLUTOS', lista: ENEMIGOS_DIVINOS_ABSOLUTOS, rango: ENEMIGOS_DIVINOS_ABSOLUTOS_RANGO },
  { nombre: 'ENEMIGOS_TRASCENDENTALES', lista: ENEMIGOS_TRASCENDENTALES, rango: ENEMIGOS_TRASCENDENTALES_RANGO },
  { nombre: 'ENEMIGOS_INFINITOS_ABSOLUTOS', lista: ENEMIGOS_INFINITOS_ABSOLUTOS, rango: ENEMIGOS_INFINITOS_ABSOLUTOS_RANGO },
];

export function validarBalanceEnemigos() {
  const problemas = [];
  for (const { nombre, lista, rango } of CATEGORIAS_CON_RANGO) {
    for (const enemigo of lista) {
      for (const stat of ['vida', 'ataque', 'recompensa', 'xp']) {
        const [min, max] = rango[stat];
        if (enemigo[stat] < min || enemigo[stat] > max) {
          problemas.push(`"${enemigo.nombre}" (${nombre}): ${stat}=${enemigo[stat]}, fuera de ${min}-${max}`);
        }
      }
    }
  }
  return problemas;
}

if (process.env.BALANCE_CHECK === '1') {
  const problemas = validarBalanceEnemigos();
  if (problemas.length === 0) {
    console.log('[ ✿ ] Balance de enemigos: todo dentro de rango.');
  } else {
    console.warn(`[ ✿ ] Balance de enemigos: ${problemas.length} valor(es) fuera de rango`);
    for (const p of problemas.slice(0, 15)) console.warn(`  · ${p}`);
    if (problemas.length > 15) console.warn(`  … y ${problemas.length - 15} más`);
  }
}

function elegirEnemigo(nivelJugador) {
  let idx = RANGOS_NIVEL.findIndex(
    (n) => nivelJugador >= n.minNivel && nivelJugador <= n.maxNivel
  );
  if (idx === -1) idx = RANGOS_NIVEL.length - 1;

  const grupo = RANGOS_NIVEL[idx].enemigos;
  return grupo[Math.floor(Math.random() * grupo.length)];
}

function barajar(array) {
  const copia = [...array];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function elegirOleada(nivelJugador, cantidad) {
  let idx = RANGOS_NIVEL.findIndex(
    (n) => nivelJugador >= n.minNivel && nivelJugador <= n.maxNivel
  );
  if (idx === -1) idx = RANGOS_NIVEL.length - 1;

  const grupo = RANGOS_NIVEL[idx].enemigos;
  const vistos = new Set();
  const oleada = [];
  let pool = barajar(grupo);

  for (let i = 0; i < cantidad; i++) {
    if (pool.length === 0) pool = barajar(grupo);
    const base = pool.pop();
    const repetido = vistos.has(base.nombre);
    vistos.add(base.nombre);
    oleada.push({ ...base, repetido });
  }

  return oleada;
}

function simularCombate(ataqueJugador, velocidadJugador, enemigo, vidaJugadorInicial) {
  let vidaJugador = vidaJugadorInicial;
  let vidaEnemigo = enemigo.vida;
  const registro = [];

  const probEsquivar = Math.min(0.9, velocidadJugador / 500);

  while (vidaJugador > 0 && vidaEnemigo > 0) {
    const dañoJugador = Math.max(1, ataqueJugador + Math.floor(Math.random() * 10) - 3);
    vidaEnemigo -= dañoJugador;
    registro.push(`🗡️ Golpeas por ${dañoJugador}`);

    if (vidaEnemigo <= 0) break;

    if (Math.random() < probEsquivar) {
      registro.push(`💨 Esquivas el ataque de ${enemigo.nombre}`);
      continue;
    }

    const dañoEnemigo = Math.max(1, enemigo.ataque + Math.floor(Math.random() * 8) - 3);
    vidaJugador -= dañoEnemigo;
    registro.push(`💢 ${enemigo.nombre} golpea por ${dañoEnemigo}`);
  }

  return { gano: vidaJugador > 0, registro, vidaJugadorRestante: Math.max(0, vidaJugador) };
}

export default {
  name: 'pelear',
  aliases: ['fight', 'cazar'],
  description: 'Combate contra un enemigo aleatorio',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    let sender = msg.key.participant || msg.key.remoteJid;
    sender = await resolverId(sock, sender);

    const restante = obtenerCooldown(sender, 'pelear');
    if (restante > 0) {
      return sock.sendMessage(
        from,
        {
          text: marcoRpg('⏳', '𝐄𝐒𝐓𝐀𝐒 𝐂𝐀𝐍𝐒𝐀𝐃𝐎', `Necesitas recuperarte del último combate.
🔹 Podrás pelear de nuevo en: *${formatearTiempoRestante(restante)}*`)
        },
        { quoted: msg }
      );
    }

    const usuario = getUsuario(sender);

    const bonusEspada = usuario.inventario['espada'] ? (buscarItem('espada')?.bonus || 0) : 0;
    const bonusEscudo = usuario.inventario['escudo'] ? (buscarItem('escudo')?.bonus || 0) : 0;

    const bonusItems = calcularBonusItems(usuario);

    ponerCooldown(sender, 'pelear', COOLDOWN_MS);

    const multMonedas = factorEfecto(usuario, 'monedas_x2');
    const multXp = factorEfecto(usuario, 'xp_x2');

    if (tieneSuerteAbsoluta(usuario)) {
      const enemigoDivino =
        ENEMIGOS_DIVINOS_ABSOLUTOS[Math.floor(Math.random() * ENEMIGOS_DIVINOS_ABSOLUTOS.length)];
      const XP_SUERTE_ABSOLUTA = 183919394828284828284288284482948482838382848383848292949228372828;
      const monedasGanadas = Math.round(enemigoDivino.recompensa * multMonedas);
      const xpGanada = Math.round(XP_SUERTE_ABSOLUTA * multXp);
      agregarMonedas(sender, monedasGanadas);
      const { subioNivel, usuario: actualizado, nivelesGanados } = agregarXp(sender, xpGanada);

      let texto =
`╔═━━━〔 👑🍀 𝐒𝐔𝐄𝐑𝐓𝐄 𝐀𝐁𝐒𝐎𝐋𝐔𝐓𝐀 🍀👑 〕━━━═╗
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

Te enfrentaste a: ♾️ ${enemigoDivino.nombre}

✨ Tu suerte es tan absoluta que ni el
rival más temible del juego puede
contra ti.

🏆 Victoria total y aplastante.
💰 Recompensa: +${monedasGanadas.toLocaleString('es-ES')} monedas${multMonedas > 1 ? ' 💰✨(x2)' : ''}
✨ Experiencia: +${xpGanada} xp${multXp > 2000000000000000 ? ' ⭐✨(x2)' : ''}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╚══════════════════════════════════════╝`;

      if (subioNivel) {
        texto += `\n\n🎉 *¡SUBISTE ${nivelesGanados > 1 ? `${nivelesGanados} NIVELES` : 'DE NIVEL'}!* Ahora eres nivel ${actualizado.nivel} 🏅`;
      }

      return sock.sendMessage(from, { text: texto }, { quoted: msg });
    }

    if (bonusItems.invencible) {
      const monedasDivinas = 300 * multMonedas;
      const xpDivina = 100 * multXp;
      agregarMonedas(sender, monedasDivinas);
      const { subioNivel, usuario: actualizado, nivelesGanados } = agregarXp(sender, xpDivina);

      let texto =
`╔═━━━〔 👑 𝐏𝐎𝐃𝐄𝐑 𝐃𝐈𝐕𝐈𝐍𝐎 👑 〕━━━═╗
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

✨ ${bonusItems.itemInvencible} brilla con una
luz que ni la realidad puede contener.

Ningún enemigo puede siquiera tocarte.

🏆 Victoria absoluta e instantánea.
💰 Recompensa: +${monedasDivinas.toLocaleString('es-ES')} monedas${multMonedas > 1 ? ' 💰✨(x2)' : ''}
✨ Experiencia: +${xpDivina} xp${multXp > 1 ? ' ⭐✨(x2)' : ''}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╚══════════════════════════════════════╝`;

      if (subioNivel) {
        texto += `\n\n🎉 *¡SUBISTE ${nivelesGanados > 1 ? `${nivelesGanados} NIVELES` : 'DE NIVEL'}!* Ahora eres nivel ${actualizado.nivel} 🏅`;
      }

      return sock.sendMessage(from, { text: texto }, { quoted: msg });
    }

    const bonusStats = calcularBonusEstadisticas(usuario);

    const ataqueBase = 10 + usuario.nivel * 2 + bonusEspada;
    const defensaBase = usuario.nivel + bonusEscudo;
    const velocidadBase = 10;

    const ataque = Math.round(ataqueBase * (1 + (bonusItems.fuerza + bonusStats.fuerza) / 100));
    const defensa = Math.round(defensaBase * (1 + (bonusItems.defensa + bonusStats.defensa) / 100));
    const velocidad = Math.round(velocidadBase * (1 + (bonusItems.velocidad + bonusStats.velocidad) / 100));

    let vidaBonus = 0;
    let usoPocion = false;
    let tipoPocion = null;
    if (usuario.inventario['full_pocion']) {
      vidaBonus += 999999;
      quitarItem(sender, 'full_pocion', 1);
      usoPocion = true;
      tipoPocion = 'full';
    } else if (usuario.inventario['pocion']) {
      const pocion = buscarItem('pocion');
      vidaBonus += pocion?.bonus || 0;
      quitarItem(sender, 'pocion', 1);
      usoPocion = true;
      tipoPocion = 'normal';
    }
    if (bonusItems.vida > 0) {
      vidaBonus += Math.round((100 + defensa * 2) * (bonusItems.vida / 100));
    }
    if (bonusStats.vida > 0) {
      vidaBonus += Math.round((100 + defensa * 2) * (bonusStats.vida / 100));
    }

    let vidaJugador = 100 + defensa * 2 + vidaBonus;

    const TOTAL_OLEADAS = 20;
    const ENEMIGOS_POR_OLEADA = 10;
    const enemigosOleada = elegirOleada(usuario.nivel, TOTAL_OLEADAS * ENEMIGOS_POR_OLEADA);

    let monedasAcumuladas = 0;
    let xpAcumulada = 0;
    const lineasResumen = [];
    let derrota = null;

    for (let oleadaIdx = 0; oleadaIdx < TOTAL_OLEADAS && !derrota; oleadaIdx++) {
      lineasResumen.push(`\n🌊 *Oleada ${oleadaIdx + 1}/${TOTAL_OLEADAS}*`);

      for (let puesto = 0; puesto < ENEMIGOS_POR_OLEADA; puesto++) {
        const enemigo = enemigosOleada[oleadaIdx * ENEMIGOS_POR_OLEADA + puesto];
        const resultado = simularCombate(ataque, velocidad, enemigo, vidaJugador);
        vidaJugador = resultado.vidaJugadorRestante;

        const etiquetaRespawn = enemigo.repetido ? ' 🔁 _(volvió a spawnear)_' : '';

        if (!resultado.gano) {
          lineasResumen.push(`  💀 ${enemigo.nombre}${etiquetaRespawn} — te derrotó`);
          derrota = { oleada: oleadaIdx + 1, enemigo };
          break;
        }

        monedasAcumuladas += enemigo.recompensa;
        xpAcumulada += enemigo.xp;
        lineasResumen.push(`  ⚔️ ${enemigo.nombre}${etiquetaRespawn} — vencido (❤️ ${vidaJugador} restante)`);
      }
    }

    const monedasGanadas = Math.round(monedasAcumuladas * multMonedas);
    const xpGanada = Math.round(xpAcumulada * multXp);

    if (monedasGanadas > 0) agregarMonedas(sender, monedasGanadas);
    const { subioNivel, usuario: actualizado, nivelesGanados } =
      xpGanada > 0
        ? agregarXp(sender, xpGanada)
        : { subioNivel: false, usuario, nivelesGanados: 0 };

    const resumenTexto = lineasResumen.join('\n');

    if (!derrota) {
      let texto =
`╭─━━━〔 ⚔️ 𝐕𝐈𝐂𝐓𝐎𝐑𝐈𝐀 𝐓𝐎𝐓𝐀𝐋 ⚔️ 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
${resumenTexto}

🏆 ¡Superaste las ${TOTAL_OLEADAS} oleadas!
❤️ Vida restante: ${vidaJugador}
💰 Recompensa total: +${monedasGanadas.toLocaleString('es-ES')} monedas${multMonedas > 1 ? ' 💰✨(x2)' : ''}
✨ Experiencia total: +${xpGanada} xp${multXp > 1 ? ' ⭐✨(x2)' : ''}
${usoPocion ? (tipoPocion === 'full' ? '🧪✨ Usaste una Full Poción: ¡vida al 100%!' : `🧪 Usaste una poción: +${vidaBonus} de vida`) : ''}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

      if (subioNivel) {
        texto += `\n\n🎉 *¡SUBISTE ${nivelesGanados > 1 ? `${nivelesGanados} NIVELES` : 'DE NIVEL'}!* Ahora eres nivel ${actualizado.nivel} 🏅`;
      }

      return sock.sendMessage(from, { text: texto }, { quoted: msg });
    }

    let textoDerrota =
`╭─━━━〔 💀 𝐃𝐄𝐑𝐑𝐎𝐓𝐀 💀 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
${resumenTexto}

☠️ Caíste en la oleada ${derrota.oleada}/${TOTAL_OLEADAS}, ante ${derrota.enemigo.nombre}.
🔹 Consigue mejores armas
en la .tienda para mejorar.${monedasGanadas > 0 ? `\n💰 Te llevas lo ganado en las oleadas superadas: +${monedasGanadas.toLocaleString('es-ES')} monedas` : ''}${xpGanada > 0 ? `\n✨ Experiencia ganada: +${xpGanada} xp` : ''}
${usoPocion ? (tipoPocion === 'full' ? '🧪✨ Usaste una Full Poción, pero ni así alcanzó...' : `🧪 Usaste una poción: +${vidaBonus} de vida (aun así no alcanzó)`) : ''}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

    if (subioNivel) {
      textoDerrota += `\n\n🎉 *¡SUBISTE ${nivelesGanados > 1 ? `${nivelesGanados} NIVELES` : 'DE NIVEL'}!* Ahora eres nivel ${actualizado.nivel} 🏅`;
    }

    await sock.sendMessage(from, { text: textoDerrota }, { quoted: msg });
  },
};