import {
  getUsuario,
  quitarItem,
  activarEfecto,
  tiempoRestanteEfecto,
  formatearTiempoRestante,
  agregarXp,
} from '../../database/rpgDatabase.js';
import { buscarItem } from '../../database/items.js';

import { marcoRpg } from '../../utils/diseno.js';
const POCIONES_VALIDAS = ['pocion_monedas_x2', 'pocion_xp_x2', 'pocion_suerte_x2', 'botella_xp', 'botella_xp_especial'];

const ETIQUETAS_EFECTO = {
  monedas_x2: { titulo: '💰✨ 𝐌𝐎𝐍𝐄𝐃𝐀𝐒 𝐗𝟐', desc: 'Todas las 💰 monedas que ganes en .minar, .trabajar, .robar, .crime, .cazar, .pelear e .invertir cobrar se *duplicarán*.' },
  xp_x2: { titulo: '⭐✨ 𝐗𝐏 𝐗𝟐', desc: 'Toda la ⭐ experiencia que ganes en .minar, .trabajar, .robar, .crime, .cazar y .pelear se *duplicará*.' },
  suerte_x2: { titulo: '🍀✨ 𝐒𝐔𝐄𝐑𝐓𝐄 𝐗𝟐', desc: 'Tu 🍀 suerte se *duplicará* en .minar, .trabajar, .robar, .crime, .cazar y .pescar, aumentando la probabilidad de objetos raros/épicos/divinos.' },
};

export default {
  name: 'usepot',
  aliases: ['usarpocion', 'activarpocion'],
  description: '『 🧪 』Activa el efecto de una poción especial (x2 monedas, x2 xp o x2 suerte)',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    const sender = msg.key.participant || msg.key.remoteJid;
    const idPedido = (args[0] || '').toLowerCase().trim();

    if (!idPedido || !POCIONES_VALIDAS.includes(idPedido)) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ 🧪 ${'𝐔𝐒𝐄𝐏𝐎𝐓'} ❖─╮
│
│  ⚡ Activa el efecto de una
│     poción especial de tu
│     inventario.
│
│  🔹 .usepot pocion_monedas_x2
│  🔹 .usepot pocion_xp_x2
│  🔹 .usepot pocion_suerte_x2
│  🔹 .usepot botella_xp [cantidad]
│  🔹 .usepot botella_xp_especial
│
│  🛒 Cómpralas en .tienda
│     armas epica / legendaria
│
╰────────────────────────╯`
        },
        { quoted: msg }
      );
    }

    const item = buscarItem(idPedido);
    if (!item || (!item.efecto && !item.otorgaXp)) {
      return sock.sendMessage(from, { text: marcoRpg('⚠️', 'AVISO', 'Esa poción no existe.') }, { quoted: msg });
    }

    const usuario = getUsuario(sender);
    const cantidad = usuario.inventario[idPedido] || 0;

    if (cantidad <= 0) {
      return sock.sendMessage(
        from,
        { text: marcoRpg('⚠️', 'AVISO', `No tienes ninguna *${item.nombre}* en tu inventario.\n🛒 Cómprala con: .tienda comprar ${idPedido}`) },
        { quoted: msg }
      );
    }

    if (item.otorgaXp) {
      const cantidadPedida = Math.max(1, parseInt(args[1], 10) || 1);
      const cantidadUsar = Math.min(cantidadPedida, cantidad);

      quitarItem(sender, idPedido, cantidadUsar);
      const { subioNivel, nivelesGanados } = agregarXp(sender, item.otorgaXp * cantidadUsar);

      const textoNivel = subioNivel
        ? `\n\n🎉 *¡Subiste ${nivelesGanados} nivel${nivelesGanados > 1 ? 'es' : ''}!*`
        : '';
      const avisoRecorte = cantidadPedida > cantidadUsar
        ? `\n⚠️ Pediste ${cantidadPedida}, pero solo tenías ${cantidadUsar}.`
        : '';

      const texto =
`╔═══════════════════════════╗
║   🧪✨ ${'𝐁𝐎𝐓𝐄𝐋𝐋𝐀 𝐔𝐒𝐀𝐃𝐀'} ✨🧪   ║
╚═══════════════════════════╝

　　　⚡
　　　│
　　　▼
　　⭐✨ 𝐗𝐏 𝐎𝐁𝐓𝐄𝐍𝐈𝐃𝐀

┏━━━━━━━━━━━━━━━━━━━━━┓
┃  🧪  Usaste: ${item.nombre} x${cantidadUsar}
┃  ⭐  Ganaste: *+${(item.otorgaXp * cantidadUsar).toLocaleString('es-ES')} xp*
┗━━━━━━━━━━━━━━━━━━━━━┛${textoNivel}${avisoRecorte}

✦･｡ﾟ✧ ¡Sigue subiendo de nivel! ✧･｡ﾟ✦`;

      return sock.sendMessage(from, { text: texto }, { quoted: msg });
    }

    const restanteActual = tiempoRestanteEfecto(usuario, item.efecto);
    if (restanteActual > 0) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ ⏳ ${'𝐄𝐅𝐄𝐂𝐓𝐎 𝐘𝐀 𝐀𝐂𝐓𝐈𝐕𝐎'} ❖─╮
│
│  ${item.nombre} ya está activa.
│
│  🔹 Le quedan: *${formatearTiempoRestante(restanteActual)}*
│
│  ⚠️ No se puede acumular ni
│     renovar hasta que expire.
│
╰────────────────────────╯`
        },
        { quoted: msg }
      );
    }

    quitarItem(sender, idPedido, 1);
    activarEfecto(sender, item.efecto, item.duracionMs);

    const minutos = Math.round(item.duracionMs / 60000);
    const info = ETIQUETAS_EFECTO[item.efecto];

    const texto =
`╔═══════════════════════════╗
║   🧪✨ ${'𝐏𝐎𝐂𝐈𝐎𝐍 𝐀𝐂𝐓𝐈𝐕𝐀𝐃𝐀'} ✨🧪   ║
╚═══════════════════════════╝

　　　⚡
　　　│
　　　▼
　　${info.titulo}

┏━━━━━━━━━━━━━━━━━━━━━┓
┃  🧪  Usaste: ${item.nombre}
┃  ⏳  Duración: *${minutos} minutos*
┗━━━━━━━━━━━━━━━━━━━━━┛

${info.desc}

✦･｡ﾟ✧ ¡Aprovecha el tiempo! ✧･｡ﾟ✦`;

    await sock.sendMessage(from, { text: texto }, { quoted: msg });
  },
};