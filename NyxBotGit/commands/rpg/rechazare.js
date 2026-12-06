import { agregarItem } from '../../database/rpgDatabase.js';
import { buscarItem } from '../../database/items.js';
import {
  obtenerRegalo,
  eliminarRegalo,
  estaExpirado,
} from '../../database/regalosDatabase.js';
import { negrita } from '../../lib/fancyText.js';
import { resolverId } from '../../utils/resolverId.js';

function numero(jid) {
  return jid.split('@')[0];
}

export default {
  name: 'rechazare',
  aliases: ['rejectr', 'declinar'],
  description: '『 ❌ 』Rechaza el regalo pendiente que te enviaron',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    const receptorId = await resolverId(sock, msg.key.participant || msg.key.remoteJid);
    const regalo = obtenerRegalo(receptorId);

    if (regalo && estaExpirado(regalo)) {
      agregarItem(regalo.deJid, regalo.itemId, 1);
      eliminarRegalo(receptorId);
      return sock.sendMessage(
        from,
        {
          text:
`╔══════════ ⌛ 💨 ⌛ ══════════╗
        ${negrita('𝙍𝙀𝙂𝘼𝙇𝙊 𝙀𝙓𝙋𝙄𝙍𝘼𝘿𝙊')}
╚══════════ ⌛ 💨 ⌛ ══════════╝

😔 Tardaste demasiado en
responder y el regalo ya
volvió con su dueño/a.`
        },
        { quoted: msg }
      );
    }

    if (!regalo) {
      return sock.sendMessage(
        from,
        {
          text:
`╔══════════ 📭 ══════════╗
    𝙎𝙄𝙉 𝙍𝙀𝙂𝘼𝙇𝙊𝙎
╚══════════ 📭 ══════════╝
No tienes ningún regalo
esperando respuesta ahora
mismo. 🎁`
        },
        { quoted: msg }
      );
    }

    const item = buscarItem(regalo.itemId);
    agregarItem(regalo.deJid, regalo.itemId, 1);
    eliminarRegalo(receptorId);

    return sock.sendMessage(
      from,
      {
        text:
`╔═════════════════════════════════╗
║  ❌💔〔 ${negrita('REGALO RECHAZADO')} 〕💔❌  ║
╚═════════════════════════════════╝
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

　👤 @${numero(receptorId)} rechazó el
　regalo de 👤 @${numero(regalo.deJid)}

${item?.nombre || '🎁 Item'} volvió a las
manos de su dueño/a original.

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
🍃 A veces un no es un no.
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`,
        mentions: [receptorId, regalo.deJid]
      },
      { quoted: msg }
    );
  }
};