export const RAREZAS = {
  comun:      { nombre: 'Común',      emoji: '⚪', color: '⬜', estrellas: 1 },
  rara:       { nombre: 'Rara',       emoji: '🟢', color: '🟩', estrellas: 2 },
  epica:      { nombre: 'Épica',      emoji: '🔵', color: '🟦', estrellas: 3 },
  legendaria: { nombre: 'Legendaria', emoji: '🟣', color: '🟪', estrellas: 4 },
  mitica:     { nombre: 'Mítica',     emoji: '🟠', color: '🟧', estrellas: 5 },
  divina:     { nombre: 'Divina',     emoji: '🔴', color: '🟥', estrellas: 6 },
};

export function estrellasDe(rareza) {
  const n = RAREZAS[rareza]?.estrellas || 1;
  return '⭐'.repeat(n) + '☆'.repeat(6 - n);
}

export const NIVEL_RANGOS_POR_RAREZA = {
  comun: [1, 490000],
  rara: [1, 490000],
  epica: [500000, 1490000],
  legendaria: [1500000, 6490000],
  mitica: [6500000, 9990000],
  divina: [10000000, Infinity],
};

export const COMUN_STATS_RANGO = { fuerza: [5, 20], defensa: [0, 12], velocidad: [5, 25], vida: [0, 15] };

const COMUNES = [
  {
    id: 'espada',
    nombre: '⚔️ Espada',
    precio: 150,
    tipo: 'arma',
    bonus: 5,
    rareza: 'comun',
    descripcion: '+5 de ataque en .pelear y .duelo',
  },
  {
    id: 'escudo',
    nombre: '🛡️ Escudo',
    precio: 150,
    tipo: 'defensa',
    bonus: 5,
    rareza: 'comun',
    descripcion: '+5 de defensa en .pelear y .duelo',
  },
  {
    id: 'pocion',
    nombre: '🧪 Poción',
    precio: 50,
    tipo: 'consumible',
    bonus: 20,
    rareza: 'comun',
    descripcion: 'Restaura 20 de vida en combate',
  },
  {
    id: 'amuleto',
    nombre: '🍀 Amuleto de la suerte',
    precio: 300,
    tipo: 'especial',
    bonus: 10,
    rareza: 'comun',
    descripcion: '+10% de probabilidad de éxito en .robar',
  },
  {
    id: 'condon',
    nombre: '🎈 Condón',
    precio: 500,
    tipo: 'especial',
    bonus: 90,
    rareza: 'comun',
    descripcion: '90% de probabilidad de no dejar descendencia',
  },
  {
    id: 'vibrador',
    nombre: '💜 Vibrador',
    precio: 600,
    tipo: 'especial',
    bonus: 50,
    rareza: 'comun',
    descripcion: '+50% de placer',
  },
  {
    id: 'cuchillo',
    nombre: '🔪 Cuchillo',
    precio: 150,
    tipo: 'arma',
    rareza: 'comun',
    atributos: { fuerza: 10, defensa: 2, velocidad: 9, vida: 2 },
    descripcion: 'Arma básica cuerpo a cuerpo, rápida pero débil.',
  },
  {
    id: 'kunai',
    nombre: '🥷 Kunai',
    precio: 220,
    tipo: 'arma',
    rareza: 'comun',
    atributos: { fuerza: 14, defensa: 3, velocidad: 18, vida: 3 },
    descripcion: 'Arma ninja arrojadiza, precisa y veloz.',
  },
  {
    id: 'shuriken',
    nombre: '⭐ Shuriken',
    precio: 200,
    tipo: 'arma',
    rareza: 'comun',
    atributos: { fuerza: 12, defensa: 1, velocidad: 22, vida: 1 },
    descripcion: 'Estrella arrojadiza ninja, ideal para golpes rápidos a distancia.',
  },
  {
    id: 'pico',
    nombre: '⛏️ Pico de minero',
    precio: 400,
    tipo: 'herramienta',
    bonus: 20,
    rareza: 'comun',
    descripcion: '+20% de monedas obtenidas en .minar',
  },
  {
    id: 'caña',
    nombre: '🎣 Caña de pescar',
    precio: 400,
    tipo: 'herramienta',
    bonus: 20,
    rareza: 'comun',
    descripcion: '+20% de monedas obtenidas en .pescar',
  },
  {
    id: 'arco',
    nombre: '🏹 Arco de caza',
    precio: 400,
    tipo: 'herramienta',
    bonus: 20,
    rareza: 'comun',
    descripcion: '+20% de monedas obtenidas en .cazar',
  },
  {
    id: 'botella_xp',
    nombre: '🧪✨ Botella de XP',
    precio: 1000,
    tipo: 'consumible',
    otorgaXp: 100,
    limiteDiario: 5000,
    rareza: 'comun',
    descripcion: 'Otorga 100 de XP al usarla con .usepot. Máximo 5000 al día por usuario.',
  },
  {
    id: 'armadura_cuero',
    nombre: '🥋 Armadura de Cuero',
    precio: 150,
    tipo: 'armadura',
    rareza: 'comun',
    atributos: { fuerza: 10, defensa: 2, velocidad: 9, vida: 2 },
    descripcion: 'Protección básica de cuero curtido, ligera pero resistente.',
  },
  {
    id: 'chaleco_ninja',
    nombre: '🥷 Chaleco Ninja',
    precio: 220,
    tipo: 'armadura',
    rareza: 'comun',
    atributos: { fuerza: 14, defensa: 3, velocidad: 18, vida: 3 },
    descripcion: 'Chaleco ligero usado por ninjas, no estorba en movimientos rápidos.',
  },
  {
    id: 'capucha_ninja',
    nombre: '🎭 Capucha Ninja',
    precio: 200,
    tipo: 'armadura',
    rareza: 'comun',
    atributos: { fuerza: 12, defensa: 1, velocidad: 22, vida: 1 },
    descripcion: 'Capucha sigilosa que favorece la velocidad por encima de todo.',
  },
];

export const RARA_STATS_RANGO = { fuerza: [120, 200], defensa: [0, 25], velocidad: [0, 25], vida: [0, 25] };

const RARAS = [
  {
    id: 'pistola',
    nombre: '🔫 Pistola',
    precio: 1000,
    tipo: 'arma',
    rareza: 'rara',
    atributos: { fuerza: 130, defensa: 10, velocidad: 12, vida: 10 },
    descripcion: 'Arma de fuego básica pero efectiva en combate cercano.',
  },
  {
    id: 'ak47',
    nombre: '🔫 AK-47',
    precio: 1500,
    tipo: 'arma',
    rareza: 'rara',
    atributos: { fuerza: 175, defensa: 15, velocidad: 6, vida: 15 },
    descripcion: 'Rifle de asalto confiable, ideal para combates intensos.',
  },
  {
    id: 'pico_diamante',
    nombre: '💎 Pico de diamante',
    precio: 12000,
    tipo: 'herramienta',
    bonus: 60,
    rareza: 'rara',
    descripcion: '+60% de monedas obtenidas en .minar (reemplaza al pico normal)',
  },
  {
    id: 'caña_dorada',
    nombre: '✨ Caña dorada',
    precio: 12000,
    tipo: 'herramienta',
    bonus: 60,
    rareza: 'rara',
    descripcion: '+60% de monedas obtenidas en .pescar (reemplaza a la caña normal)',
  },
  {
    id: 'arco_elfico',
    nombre: '🧝 Arco élfico',
    precio: 12000,
    tipo: 'herramienta',
    bonus: 60,
    rareza: 'rara',
    descripcion: '+60% de monedas obtenidas en .cazar (reemplaza al arco normal)',
  },
  {
    id: 'chaleco_antibalas',
    nombre: '🦺 Chaleco Antibalas',
    precio: 1000,
    tipo: 'armadura',
    rareza: 'rara',
    atributos: { fuerza: 130, defensa: 10, velocidad: 12, vida: 10 },
    descripcion: 'Chaleco reforzado capaz de detener disparos de armas ligeras.',
  },
  {
    id: 'chaleco_tactico',
    nombre: '🎽 Chaleco Táctico',
    precio: 1500,
    tipo: 'armadura',
    rareza: 'rara',
    atributos: { fuerza: 175, defensa: 15, velocidad: 6, vida: 15 },
    descripcion: 'Equipo militar completo, pensado para combates prolongados.',
  },
];

export const EPICA_STATS_RANGO = { fuerza: [150, 320], defensa: [250, 480], velocidad: [30, 65], vida: [250, 480] };

const EPICAS = [
  {
    id: 'full_pocion',
    nombre: '🧪✨ Full Poción',
    precio: 8000,
    tipo: 'consumible',
    curaTotal: true,
    rareza: 'epica',
    descripcion: 'Restaura el 100% de tu vida al instante en .pelear (se consume 1 al usarla)',
  },
  {
    id: 'botella_xp_especial',
    nombre: '🧪🌟 Botella de XP Especial',
    precio: 10000,
    tipo: 'consumible',
    otorgaXp: 1000000,
    limiteUnaVez: true,
    limiteCantidad: 1,
    rareza: 'epica',
    descripcion: 'Otorga 1,000,000 de XP al usarla con .usepot. Edición única: solo se puede comprar 1 vez por usuario, para siempre.',
  },
  {
    id: 'pistola_rayos',
    nombre: '⚡ Pistola de Rayos',
    precio: 15000,
    tipo: 'arma',
    rareza: 'epica',
    atributos: { fuerza: 180, defensa: 260, velocidad: 60, vida: 300 },
    descripcion: 'Dispara descargas eléctricas capaces de aturdir al enemigo.',
  },
  {
    id: 'dragon_slayer',
    nombre: '🗡️ Dragon Slayer',
    precio: 18000,
    tipo: 'arma',
    rareza: 'epica',
    atributos: { fuerza: 300, defensa: 420, velocidad: 35, vida: 450 },
    descripcion: 'Mandoble gigante forjado para acabar con bestias colosales.',
  },
  {
    id: 'pocion_monedas_x2',
    nombre: '💰✨ Poción de Monedas x2',
    precio: 20000,
    tipo: 'consumible',
    rareza: 'epica',
    efecto: 'monedas_x2',
    duracionMs: 10 * 60 * 1000,
    descripcion:
      '⚡ Duplica las 💰 monedas ganadas en .minar, .trabajar, .robar, ' +
      '.crime, .cazar, .pelear e .invertir cobrar durante 10 minutos. ' +
      '🔹 Actívala con .usepot pocion_monedas_x2',
  },
  {
    id: 'pocion_xp_x2',
    nombre: '⭐✨ Poción de XP x2',
    precio: 20000,
    tipo: 'consumible',
    rareza: 'epica',
    efecto: 'xp_x2',
    duracionMs: 10 * 60 * 1000,
    descripcion:
      '⚡ Duplica la ⭐ experiencia ganada en .minar, .trabajar, .robar, ' +
      '.crime, .cazar y .pelear durante 10 minutos. ' +
      '🔹 Actívala con .usepot pocion_xp_x2',
  },
  {
    id: 'armadura_electrica',
    nombre: '⚡ Armadura Eléctrica',
    precio: 15000,
    tipo: 'armadura',
    rareza: 'epica',
    atributos: { fuerza: 180, defensa: 260, velocidad: 60, vida: 300 },
    descripcion: 'Placas cargadas de electricidad estática que aturden a quien las toca.',
  },
  {
    id: 'armadura_escamas_dragon',
    nombre: '🐉 Armadura de Escamas de Dragón',
    precio: 18000,
    tipo: 'armadura',
    rareza: 'epica',
    atributos: { fuerza: 300, defensa: 420, velocidad: 35, vida: 450 },
    descripcion: 'Forjada con escamas de dragón, casi impenetrable ante cualquier ataque.',
  },
];

export const LEGENDARIA_PRECIO_MIN = 15_000_000;
export const LEGENDARIA_PRECIO_MAX = 49_000_000;
export const LEGENDARIA_STATS_RANGO = { fuerza: [1500, 3600], defensa: [1200, 3100], velocidad: [80, 160], vida: [600, 1100] };

const LEGENDARIAS = [
  {
    id: 'sandevistan',
    nombre: '🦾 Sandevistan',
    precio: 15000000,
    tipo: 'especial',
    rareza: 'legendaria',
    atributos: { fuerza: 1600, defensa: 1300, velocidad: 160, vida: 650 },
    descripcion: 'Modificación ciberpunk que acelera reflejos y percepción a niveles sobrehumanos.',
  },
  {
    id: 'tensa_zangetsu',
    nombre: '🌑 Tensa Zangetsu',
    precio: 49000000,
    tipo: 'arma',
    rareza: 'legendaria',
    atributos: { fuerza: 2600, defensa: 1700, velocidad: 150, vida: 750 },
    descripcion: 'Espada liberada que aumenta drásticamente la velocidad y fuerza de su portador.',
  },
  {
    id: 'dominator',
    nombre: '🔮 Dominator',
    precio: 38000000,
    tipo: 'arma',
    rareza: 'legendaria',
    atributos: { fuerza: 3200, defensa: 2200, velocidad: 100, vida: 850 },
    descripcion: 'Arma futurista que analiza al rival y ejecuta disparos capaces de desintegrar al objetivo.',
  },
  {
    id: 'lightsaber',
    nombre: '🟢 Lightsaber',
    precio: 26000000,
    tipo: 'arma',
    rareza: 'legendaria',
    atributos: { fuerza: 3600, defensa: 3100, velocidad: 120, vida: 1100 },
    descripcion: 'Sable de energía capaz de cortar casi cualquier material conocido.',
  },
  {
    id: 'pocion_suerte_x2',
    nombre: '🍀✨ Poción de Suerte x2',
    precio: 50000,
    tipo: 'consumible',
    rareza: 'legendaria',
    efecto: 'suerte_x2',
    duracionMs: 5 * 60 * 1000,
    descripcion:
      '🍀 Duplica tu estadística de suerte durante 5 minutos, aumentando ' +
      'la probabilidad de conseguir objetos 🔵raros/🟣épicos/🟠divinos en ' +
      '.minar, .trabajar, .robar, .crime, .cazar y .pescar. ' +
      '🔹 Actívala con .usepot pocion_suerte_x2',
  },
  {
    id: 'haori_bankai',
    nombre: '🌑 Haori Bankai',
    precio: 49000000,
    tipo: 'armadura',
    rareza: 'legendaria',
    atributos: { fuerza: 2600, defensa: 1700, velocidad: 150, vida: 750 },
    descripcion: 'Manto liberado que potencia drásticamente los reflejos y la fuerza de su portador.',
  },
  {
    id: 'traje_sibyl',
    nombre: '🔮 Traje Sibyl',
    precio: 38000000,
    tipo: 'armadura',
    rareza: 'legendaria',
    atributos: { fuerza: 3200, defensa: 2200, velocidad: 100, vida: 850 },
    descripcion: 'Traje futurista que analiza el peligro en tiempo real y refuerza al portador.',
  },
  {
    id: 'armadura_jedi',
    nombre: '🟢 Armadura Jedi',
    precio: 26000000,
    tipo: 'armadura',
    rareza: 'legendaria',
    atributos: { fuerza: 3600, defensa: 3100, velocidad: 120, vida: 1100 },
    descripcion: 'Túnica reforzada con energía de la Fuerza, capaz de resistir casi cualquier golpe.',
  },
];

for (const item of LEGENDARIAS) {
  if (item.tipo === 'consumible') continue;
  if (item.precio < LEGENDARIA_PRECIO_MIN || item.precio > LEGENDARIA_PRECIO_MAX) {
    console.warn(
      `⚠️ [items.js] El ítem legendario "${item.id}" tiene precio ${item.precio}, ` +
      `fuera del rango esperado ${LEGENDARIA_PRECIO_MIN}-${LEGENDARIA_PRECIO_MAX}.`
    );
  }
}

export const MITICA_PRECIO_MIN = 50_000_000;
export const MITICA_PRECIO_MAX = 99_000_000;
export const MITICA_STATS_RANGO = { fuerza: [3000, 8200], defensa: [2500, 7200], velocidad: [300, 850], vida: [3000, 8200] };

const MITICAS = [
  {
    id: 'guadana_demoniaca',
    nombre: '💀 Guadaña Demoníaca',
    precio: 66300000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 7200, defensa: 4200, velocidad: 450, vida: 7200 },
    descripcion: 'Guadaña maldita que drena el alma de todo enemigo que corta.',
  },
  {
    id: 'murasame',
    nombre: '🌸 Murasame',
    precio: 53300000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 3400, defensa: 2600, velocidad: 700, vida: 3800 },
    descripcion: 'Katana maldita: cualquier herida que provoca, sin importar qué tan leve sea, es mortal.',
  },
  {
    id: 'venuzdonoa',
    nombre: '🌀 Venuzdonoa',
    precio: 82700000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 8200, defensa: 7200, velocidad: 800, vida: 8200 },
    descripcion: 'Espada capaz de negar cualquier concepto, incluidas las leyes de la realidad y los poderes de los dioses.',
  },
  {
    id: 'enuma_elish',
    nombre: '🌌 Enuma Elish',
    precio: 76100000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 7900, defensa: 7000, velocidad: 780, vida: 8000 },
    descripcion: 'Espada capaz de abrir grietas en la realidad y destruir dimensiones enteras.',
  },
  {
    id: 'excalibur',
    nombre: '✨ Excalibur',
    precio: 63100000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 7400, defensa: 6200, velocidad: 650, vida: 7300 },
    descripcion: 'Espada sagrada capaz de liberar ráfagas de energía divina con un solo corte.',
  },
  {
    id: 'elucidator',
    nombre: '🖤 Elucidator',
    precio: 50000000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 3600, defensa: 3000, velocidad: 500, vida: 4200 },
    descripcion: 'Espada legendaria empuñada por el más grande de los espadachines virtuales.',
  },
  {
    id: 'giga_drill_breaker_v1',
    nombre: '🌀 Giga Drill Breaker',
    precio: 99000000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 8100, defensa: 7100, velocidad: 850, vida: 7900 },
    descripcion: 'Contiene todas las posibilidades posibles; perfora cualquier destino de un solo golpe.',
  },
  {
    id: 'mjolnir',
    nombre: '🔨 Mjolnir',
    precio: 89200000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 7600, defensa: 6500, velocidad: 550, vida: 7600 },
    descripcion: 'El martillo del dios del trueno, invoca rayos devastadores contra sus enemigos.',
  },
  {
    id: 'infinity_gauntlet',
    nombre: '🧤 Infinity Gauntlet',
    precio: 92500000,
    tipo: 'especial',
    rareza: 'mitica',
    atributos: { fuerza: 8200, defensa: 7200, velocidad: 800, vida: 8200 },
    descripcion: 'Guante con las Gemas del Infinito engastadas; poder sobre la realidad misma.',
  },
  {
    id: 'piedra_filosofal',
    nombre: '🔴 Piedra Filosofal',
    precio: 56500000,
    tipo: 'especial',
    rareza: 'mitica',
    atributos: { fuerza: 5200, defensa: 5200, velocidad: 450, vida: 7500 },
    descripcion: 'Piedra alquímica de poder casi ilimitado, otorga vida y fuerza descomunales.',
  },
  {
    id: 'lanza_longinus_v1',
    nombre: '🔱 Lanza de Longinus v1',
    precio: 95700000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 7800, defensa: 7200, velocidad: 820, vida: 7000 },
    descripcion: 'Lanza sagrada capaz de herir incluso a los dioses.',
  },
  {
    id: 'blades_of_chaos',
    nombre: '⛓️ Blades of Chaos',
    precio: 59800000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 7000, defensa: 5200, velocidad: 650, vida: 6400 },
    descripcion: 'Espadas dobles encadenadas, forjadas en el fuego del inframundo.',
  },
  {
    id: 'rebellion',
    nombre: '🩸⚔️ Rebellion',
    precio: 72900000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 7500, defensa: 5300, velocidad: 620, vida: 7000 },
    descripcion: 'Al apuñalarte con ella te convierte en demonio y ella misma se transforma en espada demoníaca; en ese estado invoca un halo de espadas de sangre demoníaca que protegen en todas direcciones y atacan por sí solas.',
  },
  {
    id: 'yamato',
    nombre: '🌌⚔️ Yamato',
    precio: 69600000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 6900, defensa: 5700, velocidad: 680, vida: 6600 },
    descripcion: 'Capaz de separar dimensiones y de separar la esencia demoníaca de un humano; corta cualquier cosa y abre portales entre mundos.',
  },
  {
    id: 'sparda',
    nombre: '👑⚔️ Sparda',
    precio: 85900000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 8100, defensa: 7100, velocidad: 780, vida: 7900 },
    descripcion: 'Espada capaz de sellar el mundo demoníaco; todo lo que ella toca está destinado a perecer.',
  },
  {
    id: 'empty_void',
    nombre: '🕳️⚔️ Empty Void',
    precio: 79400000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 7700, defensa: 6300, velocidad: 800, vida: 7600 },
    descripcion: 'Espada capaz de generar un corte dimensional omnidireccional que desgarra el espacio a su alrededor.',
  },
  {
    id: 'zangetsu',
    nombre: '🌑⚔️ Zangetsu',
    precio: 88700000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 7950, defensa: 6600, velocidad: 830, vida: 7700 },
    descripcion: 'Espada nacida del alma de su portador; cada corte libera una onda de energía capaz de partir montañas.',
  },
  {
    id: 'gungnir',
    nombre: '⚡🔱 Gungnir',
    precio: 94100000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 8050, defensa: 6900, velocidad: 800, vida: 7500 },
    descripcion: 'Lanza divina que jamás falla su objetivo una vez lanzada; conecta a su portador con el destino mismo.',
  },
  {
    id: 'muramasa',
    nombre: '🩸⚔️ Muramasa',
    precio: 68900000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 7350, defensa: 5100, velocidad: 780, vida: 6300 },
    descripcion: 'Katana maldita forjada con sed de sangre propia; cuanto más corta, más hambrienta se vuelve.',
  },
  {
    id: 'ea_espada_rotura',
    nombre: '🌪️⚔️ Ea, Espada de la Ruptura',
    precio: 97300000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 8150, defensa: 7100, velocidad: 840, vida: 8100 },
    descripcion: 'Espada anterior a la creación; su filo desata un torbellino capaz de reducir el mundo a su origen.',
  },
  {
    id: 'lanza_del_destino',
    nombre: '✝️🔱 Lanza del Destino',
    precio: 74500000,
    tipo: 'arma',
    rareza: 'mitica',
    atributos: { fuerza: 7500, defensa: 5900, velocidad: 620, vida: 6800 },
    descripcion: 'Reliquia sagrada que selló el poder de un dios; quien la porta decide el destino de la batalla.',
  },
  {
    id: 'armadura_demoniaca',
    nombre: '💀 Armadura Demoníaca',
    precio: 66300000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 7200, defensa: 4200, velocidad: 450, vida: 7200 },
    descripcion: 'Coraza maldita que drena el alma de todo enemigo que se atreve a golpearla.',
  },
  {
    id: 'armadura_samurai_maldita',
    nombre: '🌸 Armadura Samurái Maldita',
    precio: 53300000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 3400, defensa: 2600, velocidad: 700, vida: 3800 },
    descripcion: 'Yoroi maldito: cualquier herida que su portador recibe, la devuelve multiplicada.',
  },
  {
    id: 'armadura_negacion',
    nombre: '🌀 Armadura de la Negación',
    precio: 82700000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 8200, defensa: 7200, velocidad: 800, vida: 8200 },
    descripcion: 'Capaz de negar cualquier concepto, incluidas las leyes de la realidad y los poderes de los dioses.',
  },
  {
    id: 'egida_brecha_dimensional',
    nombre: '🌌 Égida de la Brecha Dimensional',
    precio: 76100000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 7900, defensa: 7000, velocidad: 780, vida: 8000 },
    descripcion: 'Escudo capaz de abrir grietas en la realidad y destruir dimensiones enteras.',
  },
  {
    id: 'armadura_camelot',
    nombre: '✨ Armadura Sagrada de Camelot',
    precio: 63100000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 7400, defensa: 6200, velocidad: 650, vida: 7300 },
    descripcion: 'Armadura sagrada capaz de liberar ráfagas de energía divina al ser golpeada.',
  },
  {
    id: 'abrigo_espadachin',
    nombre: '🖤 Abrigo del Espadachín Virtual',
    precio: 50000000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 3600, defensa: 3000, velocidad: 500, vida: 4200 },
    descripcion: 'Abrigo legendario usado por el más grande de los espadachines virtuales.',
  },
  {
    id: 'armadura_gurren',
    nombre: '🌀 Armadura de Combate Gurren',
    precio: 99000000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 8100, defensa: 7100, velocidad: 850, vida: 7900 },
    descripcion: 'Contiene todas las posibilidades posibles; ninguna defensa enemiga la detiene.',
  },
  {
    id: 'peto_asgard',
    nombre: '🔨 Peto de Asgard',
    precio: 89200000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 7600, defensa: 6500, velocidad: 550, vida: 7600 },
    descripcion: 'Peto forjado por herreros de Asgard, invoca rayos devastadores al ser golpeado.',
  },
  {
    id: 'armadura_angelical',
    nombre: '🔱 Armadura Angelical',
    precio: 95700000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 7800, defensa: 7200, velocidad: 820, vida: 7000 },
    descripcion: 'Armadura sagrada capaz de herir incluso a los dioses que intenten atravesarla.',
  },
  {
    id: 'armadura_espartana_caos',
    nombre: '⛓️ Armadura Espartana del Caos',
    precio: 59800000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 7000, defensa: 5200, velocidad: 650, vida: 6400 },
    descripcion: 'Placas encadenadas, forjadas en el fuego del inframundo.',
  },
  {
    id: 'gabardina_demoniaca',
    nombre: '🩸🛡️ Gabardina Demoníaca',
    precio: 72900000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 7500, defensa: 5300, velocidad: 620, vida: 7000 },
    descripcion: 'Al vestirla convierte a su portador en demonio; invoca un halo de espadas de sangre demoníaca que lo protegen en todas direcciones.',
  },
  {
    id: 'armadura_dimensional',
    nombre: '🌌🛡️ Armadura Dimensional',
    precio: 69600000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 6900, defensa: 5700, velocidad: 680, vida: 6600 },
    descripcion: 'Capaz de separar dimensiones y proteger contra ataques de cualquier origen, incluso demoníaco.',
  },
  {
    id: 'armadura_legado_sparda',
    nombre: '👑🛡️ Armadura del Legado Sparda',
    precio: 85900000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 8100, defensa: 7100, velocidad: 780, vida: 7900 },
    descripcion: 'Armadura capaz de sellar el mundo demoníaco; todo lo que la toca está destinado a perecer.',
  },
  {
    id: 'armadura_del_vacio',
    nombre: '🕳️🛡️ Armadura del Vacío',
    precio: 79400000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 7700, defensa: 6300, velocidad: 800, vida: 7600 },
    descripcion: 'Genera un campo dimensional omnidireccional que desgarra el espacio alrededor de su portador.',
  },
  {
    id: 'armadura_zangetsu',
    nombre: '🌑🛡️ Armadura Zangetsu',
    precio: 88700000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 7950, defensa: 6600, velocidad: 830, vida: 7700 },
    descripcion: 'Armadura nacida del alma de su portador; cada golpe recibido libera una onda de energía capaz de partir montañas.',
  },
  {
    id: 'egida_gungnir',
    nombre: '⚡🔱 Égida de Gungnir',
    precio: 94100000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 8050, defensa: 6900, velocidad: 800, vida: 7500 },
    descripcion: 'Escudo divino forjado del mismo destino de la lanza; jamás deja pasar un golpe fatal.',
  },
  {
    id: 'armadura_muramasa',
    nombre: '🩸🛡️ Armadura Muramasa',
    precio: 68900000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 7350, defensa: 5100, velocidad: 780, vida: 6300 },
    descripcion: 'Armadura maldita forjada con sed de sangre propia; cuanto más golpea, más hambrienta se vuelve.',
  },
  {
    id: 'ea_armadura_rotura',
    nombre: '🌪️🛡️ Ea, Armadura de la Ruptura',
    precio: 97300000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 8150, defensa: 7100, velocidad: 840, vida: 8100 },
    descripcion: 'Armadura anterior a la creación; su superficie desata un torbellino capaz de reducir el mundo a su origen.',
  },
  {
    id: 'armadura_del_destino',
    nombre: '✝️🛡️ Armadura del Destino',
    precio: 74500000,
    tipo: 'armadura',
    rareza: 'mitica',
    atributos: { fuerza: 7500, defensa: 5900, velocidad: 620, vida: 6800 },
    descripcion: 'Reliquia sagrada que selló el poder de un dios; quien la porta decide el destino de la batalla.',
  },
];

for (const item of MITICAS) {
  if (item.precio < MITICA_PRECIO_MIN || item.precio > MITICA_PRECIO_MAX) {
    console.warn(
      `⚠️ [items.js] El ítem mítico "${item.id}" tiene precio ${item.precio}, ` +
      `fuera del rango esperado ${MITICA_PRECIO_MIN}-${MITICA_PRECIO_MAX}.`
    );
  }
}

const DIVINAS = [
  {
    id: 'featherine_pen',
    nombre: '🖋️ Featherine Pen',
    precio: 10000000000000000000000000000,
    tipo: 'especial',
    rareza: 'divina',
    prestigioRequerido: 10000,
    atributos: { fuerza: 10000000, defensa: 9000000, velocidad: 5000000, vida: 99999999999999999 },
    invencible: true,
    descripcion: 'Pluma capaz de controlar la realidad y la trama misma. Quien la porta no puede ser derrotado.',
  },
  {
    id: 'ovni_del_apocalipsis',
    nombre: '🛸 OVNI del Apocalipsis',
    precio: 5000000000000000000,
    tipo: 'especial',
    rareza: 'divina',
    prestigioRequerido: 6000,
    atributos: { fuerza: 480000, defensa: 570000, velocidad: 295000, vida: 499999999999950 },
    invencible: false,
    descripcion: 'Nave de tecnología imposible que borra la línea entre victoria y derrota: quien la posee jamás cae.',
  },
  {
    id: 'corona_del_creador',
    nombre: '👑 Corona del Creador',
    precio: 5000000000000000000,
    tipo: 'especial',
    rareza: 'divina',
    prestigioRequerido: 7500,
    atributos: { fuerza: 495000, defensa: 585000, velocidad: 298000, vida: 499999999999950 },
    invencible: false,
    descripcion: 'Corona forjada antes del origen del universo. Otorga a su portador la última palabra sobre cualquier destino.',
  },
  {
    id: 'nucleo_del_infinito',
    nombre: '♾️ Núcleo del Infinito',
    precio: 5000000000000000000,
    tipo: 'especial',
    rareza: 'divina',
    prestigioRequerido: 8000,
    atributos: { fuerza: 500000, defensa: 600000, velocidad: 300000, vida: 499999999999950 },
    invencible: false,
    descripcion: 'La fuente misma de toda la energía existente, condensada en un solo núcleo. No existe poder capaz de vencerlo.',
  },
  {
    id: 'giga_drill_breaker_v2',
    nombre: '🌀 Giga Drill Breaker v2',
    precio: 5000000000000000000,
    tipo: 'arma',
    rareza: 'divina',
    prestigioRequerido: 7000,
    atributos: { fuerza: 700000, defensa: 300000, velocidad: 500000, vida: 499999999999950 },
    invencible: false,
    descripcion: 'Contiene todas las posibilidades posibles; perfora cualquier destino de un solo golpe.',
  },
  {
    id: 'lanza_longinus_v2',
    nombre: '🔱 Lanza de Longinus v2',
    precio: 5000000000000000000,
    tipo: 'arma',
    rareza: 'divina',
    prestigioRequerido: 6500,
    atributos: { fuerza: 500000, defensa: 450000, velocidad: 350000, vida: 499999999999950 },
    invencible: false,
    descripcion: 'Lanza sagrada capaz de herir incluso a los dioses.',
  },
  {
    id: 'red_queen',
    nombre: '🔥⚔️ Red Queen',
    precio: 5000000000000000000,
    tipo: 'arma',
    rareza: 'divina',
    prestigioRequerido: 7200,
    atributos: { fuerza: 650000, defensa: 380000, velocidad: 340000, vida: 499999999999950 },
    invencible: false,
    descripcion: 'Espada motorizada de Dante; su sistema Exceed acumula calor con cada acelerón para desatar cortes ardientes que incineran a cualquier rival.',
  },
  {
    id: 'ebony_ivory',
    nombre: '🔫🔫 Ebony & Ivory',
    precio: 5000000000000000000,
    tipo: 'arma',
    rareza: 'divina',
    prestigioRequerido: 6800,
    atributos: { fuerza: 500000, defensa: 320000, velocidad: 495000, vida: 499999999999950 },
    invencible: false,
    descripcion: 'Par de pistolas gemelas de Dante; disparan sin descanso y con una puntería sobrehumana que jamás falla un tiro.',
  },
  {
    id: 'cerberus',
    nombre: '❄️🔱 Cerberus',
    precio: 5000000000000000000,
    tipo: 'arma',
    rareza: 'divina',
    prestigioRequerido: 6200,
    atributos: { fuerza: 560000, defensa: 590000, velocidad: 400000, vida: 499999999999950 },
    invencible: false,
    descripcion: 'Alabarda de hielo forjada de las tres cabezas del guardián infernal; congela todo lo que golpea y ataca con la furia de tres bestias a la vez.',
  },
  {
    id: 'armadura_gurren_definitiva',
    nombre: '🌀 Armadura Definitiva Gurren',
    precio: 5000000000000000000,
    tipo: 'armadura',
    rareza: 'divina',
    prestigioRequerido: 7000,
    atributos: { fuerza: 700000, defensa: 300000, velocidad: 500000, vida: 499999999999950 },
    invencible: false,
    descripcion: 'Contiene todas las posibilidades posibles; ninguna fuerza del universo puede perforarla.',
  },
  {
    id: 'armadura_angelical_suprema',
    nombre: '🔱 Armadura Angelical Suprema',
    precio: 5000000000000000000,
    tipo: 'armadura',
    rareza: 'divina',
    prestigioRequerido: 6500,
    atributos: { fuerza: 500000, defensa: 450000, velocidad: 350000, vida: 499999999999950 },
    invencible: false,
    descripcion: 'Armadura sagrada capaz de proteger incluso contra el poder de los dioses.',
  },
];

export const ITEMS = [...COMUNES, ...RARAS, ...EPICAS, ...LEGENDARIAS, ...MITICAS, ...DIVINAS];

export const ITEMS_POR_RAREZA = {
  comun: COMUNES,
  rara: RARAS,
  epica: EPICAS,
  legendaria: LEGENDARIAS,
  mitica: MITICAS,
  divina: DIVINAS,
};

export function buscarItem(id) {
  if (!id) return null;
  return ITEMS.find((i) => i.id === id.toLowerCase()) || null;
}

export function calcularBonusItems(usuario) {
  const totales = { fuerza: 0, defensa: 0, velocidad: 0, vida: 0, invencible: false, itemInvencible: null };
  const inventario = usuario?.inventario || {};

  for (const id of Object.keys(inventario)) {
    if (!inventario[id]) continue;
    const item = buscarItem(id);
    if (!item || !item.atributos) continue;

    totales.fuerza += item.atributos.fuerza || 0;
    totales.defensa += item.atributos.defensa || 0;
    totales.velocidad += item.atributos.velocidad || 0;
    totales.vida += item.atributos.vida || 0;

    if (item.invencible) {
      totales.invencible = true;
      totales.itemInvencible = item.nombre;
    }
  }

  return totales;
}
