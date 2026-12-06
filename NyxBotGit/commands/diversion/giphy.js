import { luxGiphy, luxDownloadBuffer } from '../../utils/luxinfinity.js';
import { gifBufferToMp4 } from '../../utils/gifToMp4.js';
import { marco } from '../../utils/diseno.js';

const caja = (t, ...l) => `╭─❖ ${t} ❖─╮\n│\n${l.map((x) => `│  ${x}`).join('\n')}\n│\n╰──────────────────────╯`;

export default {
  name: 'giphy',
  aliases: ['gif'],
  category: 'Diversión',
  description: '🎞️ Busca un GIF en Giphy. Ej: .giphy gato',
  async execute(sock, msg, args, from) {
    const query = args.join(' ').trim() || 'random';
    const r = await luxGiphy(query);
    if (!r.ok || !r.data?.url) {
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', 'No encontré GIFs.', r.message || ''),
      }, { quoted: msg });
    }
    try {
      const buffer = await luxDownloadBuffer(r.data.url);
      let mp4;
      try { mp4 = await gifBufferToMp4(buffer); } catch { mp4 = null; }
      if (mp4) {
        return sock.sendMessage(from, {
          video: mp4,
          gifPlayback: true,
          caption: marco('🎞️', 'GIPHY', `🔎 ${query}`),
        }, { quoted: msg });
      }
      return sock.sendMessage(from, {
        image: buffer,
        caption: marco('🎞️', 'GIPHY', `🔎 ${query}`),
      }, { quoted: msg });
    } catch (e) {
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', e.message),
      }, { quoted: msg });
    }
  },
};
