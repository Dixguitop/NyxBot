import { luxAnimeSearch, luxDownloadBuffer } from '../../utils/luxinfinity.js';
import { marco } from '../../utils/diseno.js';

const caja = (t, ...l) => `╭─❖ ${t} ❖─╮\n│\n${l.map((x) => `│  ${x}`).join('\n')}\n│\n╰──────────────────────╯`;

export default {
  name: 'animesearch',
  aliases: ['animeimg', 'buscanime'],
  category: 'Anime',
  description: '🎌 Busca imagen de anime. Ej: .animesearch naruto',
  async execute(sock, msg, args, from) {
    const query = args.join(' ').trim();
    if (!query) {
      return sock.sendMessage(from, {
        text: caja('🎌 *ANIME SEARCH*', '❗ Escribe un nombre o tag.', '', '✎ *.animesearch* naruto'),
      }, { quoted: msg });
    }
    const r = await luxAnimeSearch(query);
    if (!r.ok || !r.data?.url) {
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', 'No encontré resultados.', r.message || ''),
      }, { quoted: msg });
    }
    try {
      const buffer = await luxDownloadBuffer(r.data.url);
      return sock.sendMessage(from, {
        image: buffer,
        caption: marco('🎌', 'ANIME SEARCH', `🔎 ${query}`),
      }, { quoted: msg });
    } catch (e) {
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', e.message),
      }, { quoted: msg });
    }
  },
};
