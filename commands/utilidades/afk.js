import { numeroDe } from '../../lib/usuario.js';
import { ponerAfk } from '../../lib/afk.js';

import { marco } from '../../utils/diseno.js';
export default {
  name: 'afk',
  aliases: ['ausente', 'brb'],
  category: 'Utilidades',
  description: '💤 Avisa que estás ausente. Ej: .afk estoy en clase',
  execute: async (sock, msg, args, from) => {
    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(from, { text: marco('👥', 'SOLO EN GRUPOS', 'El AFK solo funciona en grupos.') }, { quoted: msg });
    }
    const numero = numeroDe(sock, msg);
    const razon = args.join(' ').trim().slice(0, 120) || 'Sin razón';
    ponerAfk(numero, razon);

    await sock.sendMessage(
      from,
      {
        text:
`╭─❖ 💤 *𝗔𝗙𝗞 𝗔𝗖𝗧𝗜𝗩𝗔𝗗𝗢* ❖─╮
│
│  @${numero} ahora está ausente
│  📝 Motivo: ${razon}
│
│  Cuando escribas de nuevo,
│  se quita solo. 👋
│
╰──────────────────────╯`,
        mentions: [`${numero}@s.whatsapp.net`],
      },
      { quoted: msg }
    );
  },
};
