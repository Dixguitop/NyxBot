import { aSansNegrita } from '../../utils/fancyText.js';
import { elegirSinRepetir, elegir, elegirVarios } from '../../lib/aleatorio.js';
import { TOP_TEMAS, TOP_REMATES, MEDALLAS } from '../../lib/contenido/medidores.js';

import { marco } from '../../utils/diseno.js';
export default {
  name: 'top5',
  aliases: ['ranking5', 'toptemas', 'top-5'],
  category: 'Diversión',
  description: '🏆 Top 5 aleatorio del grupo. Ej: .top5  |  .top5 más graciosos',
  execute: async (sock, msg, args) => {
    const from = msg.key.remoteJid;
    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(
        from,
        { text: `╭─❖ ⚠️ *SOLO EN GRUPOS* ❖─╮\n│\n│  Este comando funciona\n│  únicamente en 👥 grupos.\n│\n╰──────────────────────╯` },
        { quoted: msg }
      );
    }

    const meta = await sock.groupMetadata(from);
    const yo = (sock.user?.id || '').split(':')[0].split('@')[0];
    const yoLid = (sock.user?.lid || '').split(':')[0].split('@')[0];
    const miembros = meta.participants.filter((p) => {
      const num = (p.phoneNumber || p.id).split('@')[0].split(':')[0];
      const id = p.id.split('@')[0].split(':')[0];
      return num !== yo && id !== yo && id !== yoLid;
    });

    if (miembros.length < 2) {
      return sock.sendMessage(from, { text: marco('👥', 'SOLO EN GRUPOS', 'Necesito al menos 2 miembros en el grupo para armar un ranking.') }, { quoted: msg });
    }

    const propio = args.join(' ').trim().slice(0, 60);
    const [tema, emoji] = propio ? [propio, '🏆'] : elegirSinRepetir('top_tema', TOP_TEMAS);
    const elegidos = elegirVarios(miembros, 5);

    const lista = elegidos
      .map((p, i) => `│ ${MEDALLAS[i]} @${(p.phoneNumber || p.id).split('@')[0].split(':')[0]}`)
      .join('\n');

    const texto =
`╭─❖「 ${emoji} ${aSansNegrita('TOP ' + elegidos.length)} 」❖─╮
│
│ 📋 *Los ${tema}*
│
${lista}
│
│ 🎙️ ${elegir(TOP_REMATES)}
│
╰──────────────⬣`;

    await sock.sendMessage(from, { text: texto, mentions: elegidos.map((p) => p.id) }, { quoted: msg });
  },
};
