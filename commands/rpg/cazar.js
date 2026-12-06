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
import { elegirConSuerte, bonusExitoPorSuerte } from '../../database/suerte.js';
import { obtenerMencionado, validarPareja } from '../../utils/actividadPareja.js';

const COOLDOWN_MS = 90 * 1000;
const PROBABILIDAD_FALLO = 0.15;

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const PRESAS_CLASICAS = [
  { name: 'conejo', min: 1, max: 2, chance: 20, emoji: '🐇', xp: 600 },
  { name: 'zorro', min: 1, max: 1, chance: 14, emoji: '🦊', xp: 900 },
  { name: 'jabalí', min: 1, max: 1, chance: 11, emoji: '🐗', xp: 1300 },
  { name: 'ciervo', min: 1, max: 1, chance: 7, emoji: '🦌', xp: 1700 },
  { name: 'oso', min: 1, max: 1, chance: 4, emoji: '🐻', xp: 2200 },
];

const NOMBRES_POCO_COMUNES = [
  'lobo gris', 'lince', 'puma joven', 'búfalo', 'alce', 'águila real',
  'coyote', 'tejón', 'chacal', 'antílope', 'cabra montés', 'venado de cola blanca',
  'gato montés', 'avestruz', 'buitre',
];
const EMOJIS_POCO_COMUNES = ['🐺', '🐆', '🦬', '🦅', '🐐'];
const PRESAS_POCO_COMUNES = NOMBRES_POCO_COMUNES.map((name, i) => ({
  name,
  emoji: EMOJIS_POCO_COMUNES[i % EMOJIS_POCO_COMUNES.length],
  min: 1, max: 2, chance: 1.6,
  valorBase: [900, 2200], xp: 600,
}));

const NOMBRES_RARAS = [
  'tigre de bengala', 'león africano', 'oso pardo gigante', 'rinoceronte',
  'cocodrilo del Nilo', 'hipopótamo', 'pantera negra', 'lobo ártico',
  'jaguar', 'búfalo de agua salvaje', 'elefante joven', 'gorila de montaña',
  'orangután salvaje', 'tiburón de río', 'anaconda gigante',
];
const EMOJIS_RARAS = ['🐅', '🦁', '🐻', '🦏', '🐊', '🦛', '🐆', '🐘', '🦍', '🐍'];
const PRESAS_RARAS = NOMBRES_RARAS.map((name, i) => ({
  name,
  emoji: EMOJIS_RARAS[i % EMOJIS_RARAS.length],
  min: 1, max: 1, chance: 0.5,
  valorBase: [5000, 15000], xp: 30000,
}));

const NOMBRES_EPICAS = [
  'lobo alfa colosal', 'tigre dientes de sable', 'oso de las cavernas',
  'grifo salvaje', 'wyvern joven', 'mamut lanudo', 'serpiente marina costera',
  'quimera menor', 'basilisco joven', 'roc juvenil', 'manticora',
  'behemoth menor', 'unicornio corrupto', 'hidra bebé', 'dragón de las nieves joven',
];
const EMOJIS_EPICAS = ['🐺', '🐅', '🐻', '🦅', '🐲', '🐘', '🐍', '🦁', '🐐', '🦄'];
const PRESAS_EPICAS = NOMBRES_EPICAS.map((name, i) => ({
  name,
  emoji: EMOJIS_EPICAS[i % EMOJIS_EPICAS.length],
  min: 1, max: 1, chance: 0.16,
  valorBase: [1000000, 10000000], xpBase: [150000, 400000],
}));

const PRESAS_DIVINAS = [
  { name: 'Ciervo Espectral del Bosque Eterno', emoji: '🦌✨', chance: 0.020, xpBase: [500000000000, 900000000000] },
  { name: 'Lobo del Apocalipsis', emoji: '🐺🔥', chance: 0.016, xpBase: [600000000000, 1000000000000] },
  { name: 'Tigre Blanco Celestial', emoji: '🐅❄️', chance: 0.013, xpBase: [700000000000, 1200000000000] },
  { name: 'Fénix Salvaje', emoji: '🔥🪶', chance: 0.010, xpBase: [90000000000, 1500000000000] },
  { name: 'Behemoth Ancestral', emoji: '🗿🐘', chance: 0.08, xpBase: [11000000000, 1800000000000] },
  { name: 'Grifo Real de las Cumbres', emoji: '🦅👑', chance: 0.06, xpBase: [140000000000, 220000000000] },
  { name: 'Dragón de Caza Legendario', emoji: '🐉🏹', chance: 0.04, xpBase: [180000000000, 280000000000] },
  { name: 'Bestia del Fin del Bosque', emoji: '🌲💀', chance: 0.02, xpBase: [250000000000, 300000000000] },
  { name: 'Unicornio Primigenio', emoji: '🦄♾️', chance: 0.008, xpBase: [4000000000000, 700000000000] },
  { name: 'Cazador Convertido en Presa (El Mito)', emoji: '👑🏹', chance: 0.0002, xpBase: [800000000000, 150000000000] },
].map((it) => ({
  ...it,
  min: 1,
  max: 1,
  valorBase: [110000000, 300000000],
}));

const ITEMS = [
  ...PRESAS_CLASICAS,
  ...PRESAS_POCO_COMUNES,
  ...PRESAS_RARAS,
  ...PRESAS_EPICAS,
  ...PRESAS_DIVINAS,
];

function elegirItem(suerte, suerteAbsoluta) {
  if (suerteAbsoluta) {
    return PRESAS_DIVINAS[Math.floor(Math.random() * PRESAS_DIVINAS.length)];
  }
  return elegirConSuerte(
    ITEMS,
    suerte,
    [PRESAS_POCO_COMUNES, PRESAS_RARAS, PRESAS_EPICAS, PRESAS_DIVINAS]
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
  if (PRESAS_DIVINAS.includes(item)) return '🟠 ¡¡¡PRESA MÍTICA!!! 🟠';
  if (PRESAS_EPICAS.includes(item)) return '🟣 ¡Presa ÉPICA!';
  if (PRESAS_RARAS.includes(item)) return '🔵 ¡Presa RARA!';
  if (PRESAS_POCO_COMUNES.includes(item)) return '🟢 Buena cacería';
  return null;
}

function realizarCaceria(userId, aplicarPociones) {
  const cazador = getUsuario(userId);
  const suerteAbsoluta = tieneSuerteAbsoluta(cazador);
  const factorSuerte = aplicarPociones ? factorEfecto(cazador, 'suerte_x2') : 1;
  const suerteCazador = (cazador.estadisticas?.suerte || 0) * factorSuerte;
  const probabilidadFalloAjustada = Math.max(0.02, PROBABILIDAD_FALLO - bonusExitoPorSuerte(suerteCazador));

  if (!suerteAbsoluta && Math.random() < probabilidadFalloAjustada) {
    return { fallo: true };
  }

  const bonusArco = cazador.inventario?.['arco_elfico']
    ? (buscarItem('arco_elfico')?.bonus || 0) / 100
    : cazador.inventario?.['arco']
    ? (buscarItem('arco')?.bonus || 0) / 100
    : 0;

  const item = elegirItem(suerteCazador, suerteAbsoluta);
  const cantidad = randomInt(item.min, item.max);

  const multMonedas = aplicarPociones ? factorEfecto(cazador, 'monedas_x2') : 1;
  const multXp = aplicarPociones ? factorEfecto(cazador, 'xp_x2') : 1;

  const monedas = Math.round(monedasPorItem(item, cantidad) * (1 + bonusArco) * multMonedas);
  const xpGanada = Math.round(xpPorItem(item, 6) * multXp);

  const usuarioActualizado = agregarMonedas(userId, monedas);
  agregarItem(userId, item.name, cantidad);
  const { subioNivel, usuario: usuarioXp, nivelesGanados } = agregarXp(userId, xpGanada);

  return {
    fallo: false, item, cantidad, monedas, xpGanada, multMonedas, multXp,
    saldo: usuarioActualizado.monedas, subioNivel, nivel: usuarioXp.nivel, nivelesGanados,
  };
}

function formatearResultadoPareja(userId, resultado) {
  if (resultado.fallo) {
    return `👤 @${userId.split('@')[0]}\n💨 La presa escapó, no consiguió nada esta vez.`;
  }
  const etiquetaRareza = rarezaLabel(resultado.item);
  let texto =
`👤 @${userId.split('@')[0]}
${etiquetaRareza ? `${etiquetaRareza}\n` : ''}✦ Cazó: ${resultado.item.emoji} *${resultado.cantidad}x ${resultado.item.name}*
💰 Ganó: *+${resultado.monedas.toLocaleString('es-ES')} monedas*
✨ Experiencia: +${resultado.xpGanada} xp
💵 Saldo: ${resultado.saldo.toLocaleString('es-ES')}`;
  if (resultado.subioNivel) {
    texto += `\n🎉 ¡Subió ${resultado.nivelesGanados > 1 ? `${resultado.nivelesGanados} niveles` : 'de nivel'}! Ahora nivel ${resultado.nivel} 🏅`;
  }
  return texto;
}

export default {
  name: 'cazar',
  aliases: ['hunt'],
  description: 'Sal de cacería y consigue animales o monedas',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    let sender = msg.key.participant || msg.key.remoteJid;
    sender = await resolverId(sock, sender);

    const objetivoRaw = obtenerMencionado(msg);

    if (objetivoRaw) {
      const { esPareja, target, error } = await validarPareja(sock, msg, sender, 'cazar', '🏹');
      if (!esPareja) {
        return sock.sendMessage(from, { text: error }, { quoted: msg });
      }

      const restanteSender = obtenerCooldown(sender, 'cazar');
      const restanteTarget = obtenerCooldown(target, 'cazar');
      if (restanteSender > 0 || restanteTarget > 0) {
        const restante = Math.max(restanteSender, restanteTarget);
        const quien = restanteSender > restanteTarget ? sender : target;
        return sock.sendMessage(
          from,
          {
            text:
`◤━━━━━━━━━━━━━━━━━━◥
    ⏳ 𝐒𝐈𝐍 𝐄𝐍𝐄𝐑𝐆Í𝐀
◣━━━━━━━━━━━━━━━━━━◢

✦ @${quien.split('@')[0]} necesita recuperar
energía antes de que puedan
cazar juntos.

🔹 Vuelve en: *${formatearTiempoRestante(restante)}*`,
            mentions: [sender, target],
          },
          { quoted: msg }
        );
      }

      ponerCooldown(sender, 'cazar', COOLDOWN_MS);
      ponerCooldown(target, 'cazar', COOLDOWN_MS);

      const resultadoSender = realizarCaceria(sender, false);
      const resultadoTarget = realizarCaceria(target, false);

      const texto =
`╭─━━━〔 🏹💍 𝐂𝐀𝐂𝐄𝐑𝐈́𝐀 𝐄𝐍 𝐏𝐀𝐑𝐄𝐉𝐀 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
✨ Fueron juntos de cacería... ✨
⚠️ _Las pociones activas de suerte,
monedas o xp no aplican en esta
actividad en pareja_ ⚠️
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

${formatearResultadoPareja(sender, resultadoSender)}

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

${formatearResultadoPareja(target, resultadoTarget)}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

      return sock.sendMessage(from, { text: texto, mentions: [sender, target] }, { quoted: msg });
    }

    const restante = obtenerCooldown(sender, 'cazar');
    if (restante > 0) {
      return sock.sendMessage(
        from,
        {
          text:
`◤━━━━━━━━━━━━━━━━━━◥
    ⏳ 𝐒𝐈𝐍 𝐄𝐍𝐄𝐑𝐆Í𝐀
◣━━━━━━━━━━━━━━━━━━◢

✦ Necesitas recuperar
energía antes de volver
a cazar.

🔹 Vuelve en: *${formatearTiempoRestante(restante)}*`
        },
        { quoted: msg }
      );
    }

    ponerCooldown(sender, 'cazar', COOLDOWN_MS);
    const resultado = realizarCaceria(sender, true);

    if (resultado.fallo) {
      return sock.sendMessage(
        from,
        {
          text:
`◤━━━━━━━━━━━━━━━━━━◥
   💨 𝐂𝐀𝐂𝐄𝐑𝐈𝐀 𝐅𝐀𝐋𝐋𝐈𝐃𝐀
◣━━━━━━━━━━━━━━━━━━◢

✦ La presa escapó...
No conseguiste nada
esta vez.`
        },
        { quoted: msg }
      );
    }

    const etiquetaRareza = rarezaLabel(resultado.item);

    let texto =
`╭─━━━〔 🏹 𝐂𝐀𝐂𝐄𝐑𝐈𝐀 𝐄𝐗𝐈𝐓𝐎𝐒𝐀 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

Fuiste a cazar...
${etiquetaRareza ? `\n${etiquetaRareza}\n` : ''}
✦ Cazaste: ${resultado.item.emoji} *${resultado.cantidad}x ${resultado.item.name}*
💰 Ganaste: *+${resultado.monedas.toLocaleString('es-ES')} monedas*${resultado.multMonedas > 1 ? ' 💰✨(x2)' : ''}
✨ Experiencia: +${resultado.xpGanada} xp${resultado.multXp > 1 ? ' ⭐✨(x2)' : ''}
💵 Tu saldo: ${resultado.saldo.toLocaleString('es-ES')}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

    if (resultado.subioNivel) {
      texto += `\n\n🎉 *¡SUBISTE ${resultado.nivelesGanados > 1 ? `${resultado.nivelesGanados} NIVELES` : 'DE NIVEL'}!* Ahora eres nivel ${resultado.nivel} 🏅`;
    }

    return sock.sendMessage(from, { text: texto }, { quoted: msg });
  },
};