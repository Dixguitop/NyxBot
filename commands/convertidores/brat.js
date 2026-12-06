import { luxGetBinary } from '../../utils/luxinfinity.js';
import { marco } from '../../utils/diseno.js';

const caja = (t, ...l) => `╭─❖ ${t} ❖─╮\n│\n${l.map((x) => `│  ${x}`).join('\n')}\n│\n╰──────────────────────╯`;

export default {
  name: 'brat',
  aliases: ['bratgen'],
  category: 'Convertidores',
  description: '💚 Genera imagen estilo Brat. Ej: .brat charli xcx',
  async execute(sock, msg, args, from) {
    const text = args.join(' ').trim();
    if (!text) {
      return sock.sendMessage(from, {
        text: caja('💚 *BRAT*', '❗ Escribe un texto.', '', '✎ *.brat* charli xcx'),
      }, { quoted: msg });
    }
    if (text.length > 100) {
      return sock.sendMessage(from, {
        text: caja('💚 *BRAT*', '❗ Máximo 100 caracteres.'),
      }, { quoted: msg });
    }

    await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } }).catch(() => {});

    try {
      const { buffer } = await luxGetBinary('/api/tools/brat', { text }, 18000);
      return sock.sendMessage(from, {
        image: buffer,
        caption: marco('💚', 'BRAT', `✍️ ${text}`),
      }, { quoted: msg });
    } catch (e) {
      console.error('[.brat]', e.message);
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', 'No pude generar la imagen.', e.message || ''),
      }, { quoted: msg });
    }
  },
};
