import { getUsuario, quitarItem, agregarItem } from '../../database/rpgDatabase.js';
import { ITEMS, buscarItem } from '../../database/items.js';
import {
  crearRegalo,
  obtenerRegalo,
  eliminarRegalo,
  estaExpirado,
  TIEMPO_LIMITE_MS,
} from '../../database/regalosDatabase.js';
import { negrita } from '../../lib/fancyText.js';
import { resolverId } from '../../utils/resolverId.js';

function numero(jid) {
  return jid.split('@')[0];
}

function minutos(ms) {
  return Math.round(ms / 60000);
}

export default {
  name: 'regalar',
  aliases: ['gift', 'obsequiar'],
  description: '『 🎁 』Regálale un item de tu inventario a otro miembro',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    const remitenteId = await resolverId(sock, msg.key.participant || msg.key.remoteJid);
    const mencionado = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
    const citado = msg.message?.extendedTextMessage?.contextInfo?.participant;
    const receptorId = mencionado || citado
      ? await resolverId(sock, mencionado || citado)
      : null;

    const itemId = args[args.length - 1]?.toLowerCase();

    if (!receptorId || !itemId || args.length < 2) {
      const catalogo = ITEMS
        .map((i) => ` ${i.nombre}\n     🆔 \`${i.id}\`  ·  ✨ ${negrita(i.descripcion)}`)
        .join('\n\n');

      return sock.sendMessage(
        from,
        {
          text:
`╔══════════ 🎁 ✨ 🎁 ══════════╗
        ${negrita('𝙎𝙄𝙎𝙏𝙀𝙈𝘼 𝘿𝙀 𝙍𝙀𝙂𝘼𝙇𝙊𝙎')}
╚══════════ 🎁 ✨ 🎁 ══════════╝

🎗️ Comparte tus items con
otros miembros del grupo.

➜ ✎ 𝘂𝘀𝗼: .regalar @usuario <item>

━━━━━━━━━━━━━━━━━━━━━━

🗃️ ${negrita('TUS ITEMS DISPONIBLES')}

${catalogo}

━━━━━━━━━━━━━━━━━━━━━━

💡 Etiqueta a quien quieras
regalarle y escribe el 🆔
del item al final.`
        },
        { quoted: msg }
      );
    }

    if (receptorId === remitenteId) {
      return sock.sendMessage(
        from,
        {
          text:
`╔══════════ 🪞 ══════════╗
    𝙉𝙊 𝙏𝙄𝙀𝙉𝙀 𝙎𝙀𝙉𝙏𝙄𝘿𝙊
╚══════════ 🪞 ══════════╝
No puedes regalarte algo
a ti mismo/a. 😅`
        },
        { quoted: msg }
      );
    }

    const item = buscarItem(itemId);
    if (!item) {
      return sock.sendMessage(
        from,
        {
          text:
`╔══════════ ❌ 🎁 ❌ ══════════╗
       ${negrita('𝙄𝙏𝙀𝙈 𝙉𝙊 𝙀𝙉𝘾𝙊𝙉𝙏𝙍𝘼𝘿𝙊')}
╚══════════ ❌ 🎁 ❌ ══════════╝

🚫 El item *${itemId}* no existe.

📖 Usa *.regalar* sin nada más
para ver tu inventario y los
🆔 disponibles.`
        },
        { quoted: msg }
      );
    }

    const remitente = getUsuario(remitenteId);
    if (!remitente.inventario[item.id] || remitente.inventario[item.id] <= 0) {
      return sock.sendMessage(
        from,
        {
          text:
`╔══════════ 🎒 ❌ 🎒 ══════════╗
        ${negrita('𝙄𝙉𝙑𝙀𝙉𝙏𝘼𝙍𝙄𝙊 𝙑𝘼𝘾𝙄́𝙊')}
╚══════════ 🎒 ❌ 🎒 ══════════╝

${item.nombre} No tienes este
item para poder regalarlo.

🛒 Consíguelo en la tienda
por *${item.precio} monedas*.`
        },
        { quoted: msg }
      );
    }

    let regaloExistente = obtenerRegalo(receptorId);
    if (regaloExistente && estaExpirado(regaloExistente)) {
      agregarItem(regaloExistente.deJid, regaloExistente.itemId, 1);
      eliminarRegalo(receptorId);
      regaloExistente = null;
    }

    if (regaloExistente) {
      return sock.sendMessage(
        from,
        {
          text:
`╔══════════ ⏳ 🎁 ⏳ ══════════╗
      ${negrita('𝙔𝘼 𝙏𝙄𝙀𝙉𝙀 𝙐𝙉 𝙍𝙀𝙂𝘼𝙇𝙊')}
╚══════════ ⏳ 🎁 ⏳ ══════════╝

📬 @${numero(receptorId)} ya tiene
un regalo esperando respuesta.

🕐 Espera a que lo acepte,
lo rechace, o a que expire.`,
          mentions: [receptorId]
        },
        { quoted: msg }
      );
    }

    quitarItem(remitenteId, item.id, 1);
    crearRegalo(receptorId, { deJid: remitenteId, itemId: item.id, groupJid: from });

    return sock.sendMessage(
      from,
      {
        text:
`╔═════════════════════════════════╗
║  🎁〔 ${negrita('NUEVO REGALO')} 〕🎁  ║
╚═════════════════════════════════╝
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

　　👤 @${numero(remitenteId)}
　　　　　　  ➜ 🎁 ➜
　　👤 @${numero(receptorId)}

${item.nombre}
✨ ${negrita(item.descripcion)}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
┌── 📩 ${negrita('¿QUÉ HACES?')} ──┐
│
│   ✅  .aceptare
│   ❌  .rechazare
│
│   ⏱️ Tienes ${minutos(TIEMPO_LIMITE_MS)} minutos
│   antes de que expire.
│
└──────────────────────────┘
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`,
        mentions: [remitenteId, receptorId]
      },
      { quoted: msg }
    );
  }
};