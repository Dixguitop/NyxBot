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
  { name: 'piedra', min: 100, max: 500, chance: 22, emoji: '🪨', xpBase: [400, 1000] },
  { name: 'carbón', min: 2, max: 6, chance: 16, emoji: '⚫', xpBase: [400, 1000] },
  { name: 'hierro', min: 1, max: 4, chance: 9, emoji: '⛓️', xpBase: [600, 1400] },
  { name: 'oro', min: 100, max: 300, chance: 4.5, emoji: '🥇', xpBase: [800, 1800] },
  { name: 'diamante', min: 1, max: 2, chance: 2.5, emoji: '💎', xpBase: [1000, 2200] },
];

const ITEMS_POCO_COMUNES = [
  ['plata', '🥈'], ['bronce', '🥉'], ['cobalto', '🔷'], ['níquel', '⚙️'],
  ['zinc', '🔩'], ['estaño', '🧲'], ['cuarzo blanco', '⬜'], ['mica', '✨'],
  ['azufre', '🟡'], ['grafito', '⬛'], ['magnetita', '🧲'], ['pirita', '🌟'],
  ['cinabrio', '🔴'], ['malaquita', '🟢'], ['turquesa', '🔵'],
].map(([name, emoji]) => ({
  name, emoji, min: 1, max: 3, chance: 1.8, valorBase: [6000, 10000], xpBase: [3000, 7000],
}));

const ITEMS_RAROS = [
  ['esmeralda', '💚'], ['rubí', '❤️'], ['zafiro', '💙'], ['amatista', '💜'],
  ['topacio', '🧡'], ['aguamarina', '🩵'], ['granate', '🔺'], ['ópalo de fuego', '🌈'],
  ['jade imperial', '🟩'], ['ámbar antiguo', '🟠'], ['perla negra', '⚫'],
  ['coral fósil', '🪸'], ['obsidiana pulida', '⬛'], ['cuarzo rosa', '🩷'], ['peridoto', '🟢'],
].map(([name, emoji]) => ({
  name, emoji, min: 1, max: 2, chance: 0.9, valorBase: [35000, 75000], xpBase: [15000, 35000],
}));

const ITEMS_EPICOS = [
  ['mithril', '✨'], ['adamantita', '⚔️'], ['platino puro', '💠'], ['titanio celestial', '🔘'],
  ['orichalco', '🟨'], ['cristal de maná', '🔮'], ['piedra lunar', '🌙'], ['piedra solar', '☀️'],
  ['fragmento de meteorito', '☄️'], ['núcleo de dragón', '🐉'], ['esencia del vacío', '🕳️'],
  ['corazón de volcán', '🌋'],
].map(([name, emoji]) => ({
  name, emoji, min: 1, max: 1, chance: 0.35, valorBase: [250000, 1000000], xpBase: [80000, 200000],
}));

const ITEMS_DIVINOS = [
  { name: 'fragmento de estrella', emoji: '🌠', chance: 0.030, valorBase: [1500000000, 250000000], xpBase: [3000000000000, 60000000000000] },
  { name: 'lágrima de fénix', emoji: '🔥🪶', chance: 0.025, valorBase: [200000000, 350000000], xpBase: [4000000000000, 80000000000000] },
  { name: 'gema del caos', emoji: '🌀', chance: 0.020, valorBase: [3000000000, 5000000000], xpBase: [5000000000000, 1000000000000] },
  { name: 'cristal primordial', emoji: '💎✨', chance: 0.015, valorBase: [45000000, 70000000], xpBase: [700000000000000, 14000000000000] },
  { name: 'núcleo cuántico', emoji: '⚛️', chance: 0.010, valorBase: [6000000000, 9000000000], xpBase: [100000000000000, 20000000000000] },
  { name: 'corazón de titán', emoji: '🗿', chance: 0.06, valorBase: [9000000000, 15000000000], xpBase: [150000000000000, 300000000000000] },
  { name: 'piedra filosofal', emoji: '🧪👑', chance: 0.003, valorBase: [150000000000, 30000000000], xpBase: [250000000000000, 500000000000000] },
  { name: 'núcleo de agujero negro', emoji: '🕳️♾️', chance: 0.0001, valorBase: [1000000000000000, 300000000], xpBase: [600000000000000, 1200000000000000] },
].map((it) => ({ ...it, min: 1, max: 1 }));

const ITEMS = [
  ...ITEMS_CLASICOS,
  ...ITEMS_POCO_COMUNES,
  ...ITEMS_RAROS,
  ...ITEMS_EPICOS,
  ...ITEMS_DIVINOS,
];

function elegirItem(suerte, suerteAbsoluta) {
  if (suerteAbsoluta) {
    return ITEMS_DIVINOS[Math.floor(Math.random() * ITEMS_DIVINOS.length)];
  }
  return elegirConSuerte(
    ITEMS,
    suerte,
    [ITEMS_POCO_COMUNES, ITEMS_RAROS, ITEMS_EPICOS, ITEMS_DIVINOS]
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
  if (ITEMS_DIVINOS.includes(item)) return '🟠 ¡¡¡MINERAL DIVINO!!! 🟠';
  if (ITEMS_EPICOS.includes(item)) return '🟣 ¡Mineral ÉPICO!';
  if (ITEMS_RAROS.includes(item)) return '🔵 ¡Mineral RARO!';
  if (ITEMS_POCO_COMUNES.includes(item)) return '🟢 Mineral poco común';
  return null;
}

function realizarMinado(userId, aplicarPociones) {
  const minero = getUsuario(userId);
  const bonusPico = minero.inventario?.['pico']
    ? (buscarItem('pico')?.bonus || 0) / 100
    : 0;

  const factorSuerte = aplicarPociones ? factorEfecto(minero, 'suerte_x2') : 1;
  const suerteEfectiva = (minero.estadisticas?.suerte || 0) * factorSuerte;
  const item = elegirItem(suerteEfectiva, tieneSuerteAbsoluta(minero));
  const cantidad = randomInt(item.min, item.max);

  const multMonedas = aplicarPociones ? factorEfecto(minero, 'monedas_x2') : 1;
  const multXp = aplicarPociones ? factorEfecto(minero, 'xp_x2') : 1;

  const monedas = Math.round(monedasPorItem(item, cantidad) * (1 + bonusPico) * multMonedas);
  const xpGanada = Math.round(xpPorItem(item, XP_GANADA) * multXp);

  const usuarioActualizado = agregarMonedas(userId, monedas);
  agregarItem(userId, item.name, cantidad);
  const { subioNivel, usuario: usuarioXp, nivelesGanados } = agregarXp(userId, xpGanada);

  return {
    item, cantidad, monedas, xpGanada, multMonedas, multXp,
    saldo: usuarioActualizado.monedas, subioNivel, nivel: usuarioXp.nivel, nivelesGanados,
  };
}

function formatearResultadoPareja(userId, resultado) {
  const etiquetaRareza = rarezaLabel(resultado.item);
  let texto =
`👤 @${userId.split('@')[0]}
${etiquetaRareza ? `${etiquetaRareza}\n` : ''}✦ Encontró: ${resultado.item.emoji} *${resultado.cantidad}x ${resultado.item.name}*
💰 Ganó: *+${resultado.monedas.toLocaleString('es-ES')} monedas*
✨ Experiencia: +${resultado.xpGanada} xp
💵 Saldo: ${resultado.saldo.toLocaleString('es-ES')}`;
  if (resultado.subioNivel) {
    texto += `\n🎉 ¡Subió ${resultado.nivelesGanados > 1 ? `${resultado.nivelesGanados} niveles` : 'de nivel'}! Ahora nivel ${resultado.nivel} 🏅`;
  }
  return texto;
}

export default {
  name: 'minar',
  aliases: ['mine'],
  description: 'Extrae minerales de la mina y gana monedas',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    let sender = msg.key.participant || msg.key.remoteJid;
    sender = await resolverId(sock, sender);

    const objetivoRaw = obtenerMencionado(msg);

    if (objetivoRaw) {
      const { esPareja, target, error } = await validarPareja(sock, msg, sender, 'minar', '⛏️');
      if (!esPareja) {
        return sock.sendMessage(from, { text: error }, { quoted: msg });
      }

      const restanteSender = obtenerCooldown(sender, 'minar');
      const restanteTarget = obtenerCooldown(target, 'minar');
      if (restanteSender > 0 || restanteTarget > 0) {
        const restante = Math.max(restanteSender, restanteTarget);
        const quien = restanteSender > restanteTarget ? sender : target;
        return sock.sendMessage(
          from,
          {
            text:
`◤━━━━━━━━━━━━━━━━━━◥
      ⏳ 𝐌𝐈𝐍𝐀 𝐀𝐆𝐎𝐓𝐀𝐃𝐀
◣━━━━━━━━━━━━━━━━━━◢

✦ @${quien.split('@')[0]} necesita descansar
antes de que puedan minar juntos.

🔹 Vuelve en: *${formatearTiempoRestante(restante)}*`,
            mentions: [sender, target],
          },
          { quoted: msg }
        );
      }

      ponerCooldown(sender, 'minar', COOLDOWN_MS);
      ponerCooldown(target, 'minar', COOLDOWN_MS);

      const resultadoSender = realizarMinado(sender, false);
      const resultadoTarget = realizarMinado(target, false);

      const texto =
`╭─━━━〔 ⛏️💍 𝐌𝐈𝐍𝐄𝐑𝐈́𝐀 𝐄𝐍 𝐏𝐀𝐑𝐄𝐉𝐀 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
✨ Fueron juntos a minar... ✨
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

    const restante = obtenerCooldown(sender, 'minar');
    if (restante > 0) {
      return sock.sendMessage(
        from,
        {
          text:
`◤━━━━━━━━━━━━━━━━━━◥
      ⏳ 𝐌𝐈𝐍𝐀 𝐀𝐆𝐎𝐓𝐀𝐃𝐀
◣━━━━━━━━━━━━━━━━━━◢

✦ Necesitas descansar antes
de volver a minar.

🔹 Vuelve en: *${formatearTiempoRestante(restante)}*`
        },
        { quoted: msg }
      );
    }

    ponerCooldown(sender, 'minar', COOLDOWN_MS);
    const resultado = realizarMinado(sender, true);
    const etiquetaRareza = rarezaLabel(resultado.item);

    let texto =
`╭─━━━〔 ⛏️ 𝐌𝐈𝐍𝐀𝐑 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

Fuiste a minar...
${etiquetaRareza ? `\n${etiquetaRareza}\n` : ''}
✦ Encontraste: ${resultado.item.emoji} *${resultado.cantidad}x ${resultado.item.name}*
💰 Ganaste: *+${resultado.monedas.toLocaleString('es-ES')} monedas*${resultado.multMonedas > 1 ? ' 💰✨ (x2)' : ''}
✨ Experiencia: +${resultado.xpGanada} xp${resultado.multXp > 1 ? ' ⭐✨ (x2)' : ''}
💵 Tu saldo: ${resultado.saldo.toLocaleString('es-ES')}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

    if (resultado.subioNivel) {
      texto += `\n\n🎉 *¡SUBISTE ${resultado.nivelesGanados > 1 ? `${resultado.nivelesGanados} NIVELES` : 'DE NIVEL'}!* Ahora eres nivel ${resultado.nivel} 🏅`;
    }

    return sock.sendMessage(from, { text: texto }, { quoted: msg });
  },
};