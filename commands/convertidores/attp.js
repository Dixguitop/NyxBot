import { luxGetBinary } from '../../utils/luxinfinity.js';

const caja = (t, ...l) => `╭─❖ ${t} ❖─╮\n│\n${l.map((x) => `│  ${x}`).join('\n')}\n│\n╰──────────────────────╯`;

export default {
  name: 'attp',
  aliases: ['textoagif'],
  category: 'Convertidores',
  description: '✨ Convierte texto a GIF animado. Ej: .attp Hola mundo',
  async execute(sock, msg, args, from) {
    const text = args.join(' ').trim();
    if (!text) {
      return sock.sendMessage(from, {
        text: caja('✨ *ATTP*', '❗ Escribe un texto.', '', '✎ *.attp* Hola mundo'),
      }, { quoted: msg });
    }
    if (text.length > 80) {
      return sock.sendMessage(from, {
        text: caja('✨ *ATTP*', '❗ Máximo 80 caracteres.'),
      }, { quoted: msg });
    }

    await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } }).catch(() => {});

    try {
      const { buffer } = await luxGetBinary('/api/tools/attp', { text }, 18000);
      return sock.sendMessage(from, {
        sticker: buffer,
      }, { quoted: msg });
    } catch (e) {
      console.error('[.attp]', e.message);
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', 'No pude generar el GIF.', e.message || ''),
      }, { quoted: msg });
    }
  },
};
