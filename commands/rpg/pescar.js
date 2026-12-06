import {
  getUsuario,
  agregarMonedas,
  agregarItem,
  agregarXp,
  ponerCooldown,
  obtenerCooldown,
  formatearTiempoRestante,
  factorEfecto,
  tieneSuerteAbsoluta,
} from '../../database/rpgDatabase.js';
import { resolverId } from '../../utils/resolverId.js';
import { buscarItem } from '../../database/items.js';
import { elegirConSuerte } from '../../database/suerte.js';
import { obtenerMencionado, validarPareja } from '../../utils/actividadPareja.js';

const COOLDOWN_MS = 60 * 1000;
const XP_GANADA = 6;

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const ITEMS_CLASICOS = [
  { name: 'bota vieja', min: 1, max: 1, chance: 8, emoji: '👢', esBasura: true },
  { name: 'sardina', min: 1, max: 3, chance: 16, emoji: '🐟', xp: 600 },
  { name: 'salmón', min: 1, max: 2, chance: 12, emoji: '🐠', xp: 800 },
  { name: 'atún', min: 1, max: 2, chance: 8, emoji: '🐡', xp: 1000 },
  { name: 'pez dorado', min: 1, max: 1, chance: 6, emoji: '✨🐠', xp: 1400 },
];

const NOMBRES_COMUNES = [
  'trucha', 'tilapia', 'bagre', 'róbalo', 'mero', 'pargo', 'corvina', 'dorado de río',
  'bonito', 'caballa', 'arenque', 'anchoa', 'lenguado', 'rodaballo', 'bacalao',
  'merluza', 'rape', 'congrio', 'anguila', 'carpa', 'trucha arcoíris', 'pez payaso',
  'pez ángel', 'pez globo', 'pez espada joven', 'pez vela', 'barracuda joven',
  'pez loro', 'pez mariposa', 'pez cirujano',
];
const EMOJIS_COMUNES = ['🐟', '🐠', '🐡'];
const ITEMS_COMUNES_NUEVOS = NOMBRES_COMUNES.map((name, i) => ({
  name,
  emoji: EMOJIS_COMUNES[i % EMOJIS_COMUNES.length],
  min: 1, max: 3, chance: 1.1,
  valorBase: [700, 2000], xpBase: [3000, 7000],
}));

const NOMBRES_RAROS = [
  'tiburón martillo', 'tiburón toro', 'tiburón punta blanca', 'raya águila', 'raya eléctrica',
  'pulpo gigante', 'calamar gigante', 'medusa luminosa', 'estrella de mar dorada',
  'cangrejo real', 'langosta azul', 'camarón mantis', 'pez luna', 'pez linterna',
  'pez víbora', 'pez dragón', 'pez piedra', 'morena verde', 'morena dorada',
  'foca joven', 'narval joven', 'pez sable', 'pez remo', 'pez arquero',
  'pez volador', 'pez cofre', 'pez erizo', 'pez escorpión', 'pez roca gigante',
  'tortuga marina', 'caballito de mar real', 'nautilus', 'kraken bebé',
  'serpiente marina joven', 'pulpo de anillos azules',
];
const EMOJIS_RAROS = ['🦈', '🦑', '🐙', '🦀', '🦞', '🦐', '🐢', '🐡', '⚡', '🌕'];
const ITEMS_RAROS_NUEVOS = NOMBRES_RAROS.map((name, i) => ({
  name,
  emoji: EMOJIS_RAROS[i % EMOJIS_RAROS.length],
  min: 1, max: 2, chance: 0.35,
  valorBase: [3000, 10000], xpBase: [150000, 350000],
}));

const NOMBRES_EPICOS = [
  'tiburón blanco legendario', 'tiburón ballena', 'kraken juvenil', 'leviatán menor',
  'serpiente marina ancestral', 'pez dios dorado', 'perla viviente', 'pulpo abisal',
  'calamar colosal', 'dragón marino', 'espíritu de mar antiguo', 'pez fantasma',
  'pez de cristal', 'pez de fuego', 'pez de hielo', 'pez del vacío',
  'pez arcoíris legendario', 'medusa cósmica', 'tortuga milenaria', 'ballena azul mítica',
  'pez de las profundidades eternas', 'guardián del arrecife', 'espíritu del océano',
  'pez de oro puro', 'pez de diamante',
];
const EMOJIS_EPICOS = ['🐉', '🦑', '🐋', '✨', '💠', '🔮', '🕳️', '🔥', '❄️', '🌈'];
const ITEMS_EPICOS_NUEVOS = NOMBRES_EPICOS.map((name, i) => ({
  name,
  emoji: EMOJIS_EPICOS[i % EMOJIS_EPICOS.length],
  min: 1, max: 1, chance: 0.12,
  valorBase: [100000, 1000000], xpBase: [8000000, 20000000],
}));

const ITEMS_DIVINOS_NUEVOS = [
  { name: 'Leviatán Primigenio', emoji: '🐋🌊', chance: 0.02, xpBase: [30000000000, 60000000000] },
  { name: 'Kraken Ancestral', emoji: '🐙⚡', chance: 0.016, xpBase: [40000000000, 80000000000] },
  { name: 'Poseidón Menor', emoji: '🔱', chance: 0.013, xpBase: [50000000000, 10000000000] },
  { name: 'Reina de las Profundidades', emoji: '👑🌊', chance: 0.010, xpBase: [7000000000, 14000000000] },
  { name: 'Dragón Marino Eterno', emoji: '🐉🌊', chance: 0.08, xpBase: [10000000000, 20000000000] },
  { name: 'Corazón del Océano', emoji: '💙🌊', chance: 0.06, xpBase: [15000000000, 30000000000] },
  { name: 'Ballena Cósmica', emoji: '🐳✨', chance: 0.04, xpBase: [25000000000, 50000000000] },
  { name: 'Guardián del Abismo', emoji: '🕳️🐟', chance: 0.002, xpBase: [35000000000, 65000000000] },
  { name: 'Perla del Infinito', emoji: '🩵♾️', chance: 0.008, xpBase: [5500000000, 10000000000] },
  { name: 'Dios del Mar Sumergido', emoji: '🔱👑', chance: 0.0002, xpBase: [90000000000, 160000000000] },
].map((it) => ({
  ...it,
  min: 1,
  max: 1,
  valorBase: [70000000, 100000000],
}));

const ITEMS = [
  ...ITEMS_CLASICOS,
  ...ITEMS_COMUNES_NUEVOS,
  ...ITEMS_RAROS_NUEVOS,
  ...ITEMS_EPICOS_NUEVOS,
  ...ITEMS_DIVINOS_NUEVOS,
];

function elegirItem(suerte, suerteAbsoluta) {
  if (suerteAbsoluta) {
    return ITEMS_DIVINOS_NUEVOS[Math.floor(Math.random() * ITEMS_DIVINOS_NUEVOS.length)];
  }
  return elegirConSuerte(
    ITEMS,
    suerte,
    [ITEMS_COMUNES_NUEVOS, ITEMS_RAROS_NUEVOS, ITEMS_EPICOS_NUEVOS, ITEMS_DIVINOS_NUEVOS]
  );
}

function monedasPorItem(item, cantidad) {
  if (item.valorBase) {
    const [min, max] = item.valorBase;
    let total = 0;
    for (let i = 0; i < cantidad; i++) total += randomInt(min, max);
    return total;
  }
  const rareza = 100 / item.chance;
  return randomInt(5, 15) * Math.round(rareza / 2 || 1) * cantidad;
}

function xpPorItem(item, xpPorDefecto) {
  if (item.xpBase) {
    const [min, max] = item.xpBase;
    return randomInt(min, max);
  }
  return item.xp || xpPorDefecto;
}

function rarezaLabel(item) {
  if (ITEMS_DIVINOS_NUEVOS.includes(item)) return '🟠 ¡¡¡CAPTURA DIVINA!!! 🟠';
  if (ITEMS_EPICOS_NUEVOS.includes(item)) return '🟣 ¡Captura ÉPICA!';
  if (ITEMS_RAROS_NUEVOS.includes(item)) return '🔵 ¡Captura RARA!';
  if (ITEMS_COMUNES_NUEVOS.includes(item)) return '🟢 Buena pesca';
  return null;
}

function realizarPesca(userId, aplicarPociones) {
  const pescadorPrevio = getUsuario(userId);
  const factorSuerte = aplicarPociones ? factorEfecto(pescadorPrevio, 'suerte_x2') : 1;
  const suerteEfectiva = (pescadorPrevio.estadisticas?.suerte || 0) * factorSuerte;
  const item = elegirItem(suerteEfectiva, tieneSuerteAbsoluta(pescadorPrevio));
  const cantidad = randomInt(item.min, item.max);

  if (item.esBasura) {
    agregarItem(userId, item.name, cantidad);
    return { esBasura: true, item, cantidad };
  }

  const pescador = getUsuario(userId);
  const bonusCania = pescador.inventario?.['caña']
    ? (buscarItem('caña')?.bonus || 0) / 100
    : 0;

  const multMonedas = aplicarPociones ? factorEfecto(pescador, 'monedas_x2') : 1;
  const multXp = aplicarPociones ? factorEfecto(pescador, 'xp_x2') : 1;

  const monedas = Math.round(monedasPorItem(item, cantidad) * (1 + bonusCania) * multMonedas);
  const xpGanada = Math.round(xpPorItem(item, XP_GANADA) * multXp);

  const usuarioActualizado = agregarMonedas(userId, monedas);
  agregarItem(userId, item.name, cantidad);
  const { subioNivel, usuario: usuarioXp, nivelesGanados } = agregarXp(userId, xpGanada);

  return {
    esBasura: false, item, cantidad, monedas, xpGanada, multMonedas, multXp,
    saldo: usuarioActualizado.monedas, subioNivel, nivel: usuarioXp.nivel, nivelesGanados,
  };
}

function formatearResultadoPareja(userId, resultado) {
  if (resultado.esBasura) {
    return `👤 @${userId.split('@')[0]}\n😅 Solo sacó ${resultado.item.emoji} una *${resultado.item.name}*.`;
  }
  const etiquetaRareza = rarezaLabel(resultado.item);
  let texto =
`👤 @${userId.split('@')[0]}
${etiquetaRareza ? `${etiquetaRareza}\n` : ''}✦ Atrapó: ${resultado.item.emoji} *${resultado.cantidad}x ${resultado.item.name}*
💰 Ganó: *+${resultado.monedas.toLocaleString('es-ES')} monedas*
✨ Experiencia: +${resultado.xpGanada} xp
💵 Saldo: ${resultado.saldo.toLocaleString('es-ES')}`;
  if (resultado.subioNivel) {
    texto += `\n🎉 ¡Subió ${resultado.nivelesGanados > 1 ? `${resultado.nivelesGanados} niveles` : 'de nivel'}! Ahora nivel ${resultado.nivel} 🏅`;
  }
  return texto;
}

export default {
  name: 'pescar',
  aliases: ['fish'],
  description: 'Ve a pescar y consigue peces o monedas',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    let sender = msg.key.participant || msg.key.remoteJid;
    sender = await resolverId(sock, sender);

    const objetivoRaw = obtenerMencionado(msg);

    if (objetivoRaw) {
      const { esPareja, target, error } = await validarPareja(sock, msg, sender, 'pescar', '🎣');
      if (!esPareja) {
        return sock.sendMessage(from, { text: error }, { quoted: msg });
      }

      const restanteSender = obtenerCooldown(sender, 'pescar');
      const restanteTarget = obtenerCooldown(target, 'pescar');
      if (restanteSender > 0 || restanteTarget > 0) {
        const restante = Math.max(restanteSender, restanteTarget);
        const quien = restanteSender > restanteTarget ? sender : target;
        return sock.sendMessage(
          from,
          {
            text:
`〜〜〜〜〜〜〜〜〜〜〜〜〜〜
　  ⏳ ${'𝑪𝑨𝑵̃𝑨 𝑮𝑼𝑨𝑹𝑫𝑨𝑫𝑨'}
〜〜〜〜〜〜〜〜〜〜〜〜〜〜

🌊 @${quien.split('@')[0]} necesita esperar
   antes de que puedan pescar
   juntos.

💧 Vuelve en: *${formatearTiempoRestante(restante)}*
〜〜〜〜〜〜〜〜〜〜〜〜〜〜`,
            mentions: [sender, target],
          },
          { quoted: msg }
        );
      }

      ponerCooldown(sender, 'pescar', COOLDOWN_MS);
      ponerCooldown(target, 'pescar', COOLDOWN_MS);

      const resultadoSender = realizarPesca(sender, false);
      const resultadoTarget = realizarPesca(target, false);

      const texto =
`╭─━━━〔 🎣💍 𝑷𝑬𝑺𝑪𝑨 𝑬𝑵 𝑷𝑨𝑹𝑬𝑱𝑨 〕━━━─╮
≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈
✨ Fueron juntos a pescar... ✨
⚠️ _Las pociones activas de suerte,
monedas o xp no aplican en esta
actividad en pareja_ ⚠️
≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈

${formatearResultadoPareja(sender, resultadoSender)}

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

${formatearResultadoPareja(target, resultadoTarget)}

≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈
　　💧　　🐚　　💧　　🐚
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

      return sock.sendMessage(from, { text: texto, mentions: [sender, target] }, { quoted: msg });
    }

    const restante = obtenerCooldown(sender, 'pescar');
    if (restante > 0) {
      return sock.sendMessage(
        from,
        {
          text:
`〜〜〜〜〜〜〜〜〜〜〜〜〜〜
　  ⏳ ${'𝑪𝑨𝑵̃𝑨 𝑮𝑼𝑨𝑹𝑫𝑨𝑫𝑨'}
〜〜〜〜〜〜〜〜〜〜〜〜〜〜

🌊 El mar todavía está agitado,
   tu caña sigue guardada.

💧 Vuelve en: *${formatearTiempoRestante(restante)}*
〜〜〜〜〜〜〜〜〜〜〜〜〜〜`
        },
        { quoted: msg }
      );
    }

    ponerCooldown(sender, 'pescar', COOLDOWN_MS);
    const resultado = realizarPesca(sender, true);

    if (resultado.esBasura) {
      return sock.sendMessage(
        from,
        {
          text:
`〜〜〜〜〜〜〜〜〜〜〜〜〜〜
　   😅 ${'𝑺𝑰𝑵 𝑷𝑬𝑺𝑪𝑨'}
〜〜〜〜〜〜〜〜〜〜〜〜〜〜

🎣 La caña salió del agua...

💧 Solo sacaste ${resultado.item.emoji} una
   *${resultado.item.name}*.

🌊 ¡Mejor suerte la próxima vez!
〜〜〜〜〜〜〜〜〜〜〜〜〜〜`
        },
        { quoted: msg }
      );
    }

    const etiquetaRareza = rarezaLabel(resultado.item);

    let texto =
`╭─━━━〔 🎣 𝑷𝑬𝑺𝑪𝑨 𝑬𝑿𝑰𝑻𝑶𝑺𝑨 🎣 〕━━━─╮
≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈

🚣 Lanzaste tu caña al agua...

　　🌊～～～🪝～～～🌊
${etiquetaRareza ? `\n${etiquetaRareza}\n` : ''}
✦ Atrapaste: ${resultado.item.emoji} *${resultado.cantidad}x ${resultado.item.name}*
💰 Ganaste: *+${resultado.monedas.toLocaleString('es-ES')} monedas*
✨ Experiencia: +${resultado.xpGanada} xp
💵 Tu saldo: ${resultado.saldo.toLocaleString('es-ES')}

≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈
　　💧　　🐚　　💧　　🐚
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

    if (resultado.subioNivel) {
      texto += `\n\n🎉 *¡SUBISTE ${resultado.nivelesGanados > 1 ? `${resultado.nivelesGanados} NIVELES` : 'DE NIVEL'}!* Ahora eres nivel ${resultado.nivel} 🏅`;
    }

    return sock.sendMessage(from, { text: texto }, { quoted: msg });
  },
};