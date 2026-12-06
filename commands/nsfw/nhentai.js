import { luxNhentai, luxNhentaiGallery, luxDownloadBuffer } from '../../utils/luxinfinity.js';
import { marco } from '../../utils/diseno.js';

const caja = (t, ...l) => `╭─❖ ${t} ❖─╮\n│\n${l.filter(Boolean).map((x) => `│  ${x}`).join('\n')}\n│\n╰──────────────────────╯`;

export default {
  name: 'nhentai',
  aliases: ['nh'],
  category: 'Nsfw',
  description: '📚 Busca en nHentai. Ej: .nhentai yuri  |  .nhentai 177013',
  async execute(sock, msg, args, from) {
    const q = args.join(' ').trim();
    if (!q) {
      return sock.sendMessage(from, {
        text: caja('📚 *NHENTAI*', '❗ Escribe un tag o ID de galería.', '', '✎ *.nhentai* yuri', '✎ *.nhentai* 177013'),
      }, { quoted: msg });
    }
    if (/^\d+$/.test(q)) {
      const r = await luxNhentaiGallery(q);
      if (!r.ok) {
        return sock.sendMessage(from, {
          text: caja('⚠️ *ERROR*', r.message || 'Galería no encontrada'),
        }, { quoted: msg });
      }
      const d = r.data || {};
      const cover = d.cover || d.thumbnail || d.url;
      const caption = caja('📚 *NHENTAI*', `🆔 ${q}`, d.title ? `📖 ${d.title}` : null, d.pages ? `📄 ${d.pages} páginas` : null);
      if (cover) {
        try {
          const buf = await luxDownloadBuffer(cover);
          return sock.sendMessage(from, { image: buf, caption }, { quoted: msg });
        } catch {}
      }
      return sock.sendMessage(from, { text: caption }, { quoted: msg });
    }
    const r = await luxNhentai(q);
    if (!r.ok) {
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', r.message || 'Sin resultados'),
      }, { quoted: msg });
    }
    const d = r.data || {};
    const url = d.url || d.cover || (Array.isArray(d.results) && d.results[0]?.cover);
    if (url) {
      try {
        const buf = await luxDownloadBuffer(url);
        return sock.sendMessage(from, {
          image: buf,
          caption: marco('📚', 'NHENTAI', `🆔 ${q}`),
        }, { quoted: msg });
      } catch {}
    }
    return sock.sendMessage(from, {
      text: caja('📚 *NHENTAI*', `Resultados para: ${q}`, JSON.stringify(d).slice(0, 500)),
    }, { quoted: msg });
  },
};
