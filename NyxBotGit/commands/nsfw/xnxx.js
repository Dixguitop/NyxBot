import { luxGet } from '../../utils/luxinfinity.js';

import { marco, procesando } from '../../utils/diseno.js';
const caja = (t, ...l) => `╭─❖ ${t} ❖─╮\n│\n${l.filter(Boolean).map((x) => `│  ${x}`).join('\n')}\n│\n╰──────────────────────╯`;

export default {
  name: 'xnxx',
  aliases: [],
  category: 'Nsfw',
  description: '🎥 XNXX: busca o descarga. .xnxx <búsqueda> | .xnxx <url>',
  async execute(sock, msg, args, from) {
    const q = args.join(' ').trim();
    if (!q) {
      return sock.sendMessage(from, {
        text: caja('🎥 *XNXX*', '❗ Escribe búsqueda o pega URL.', '', '✎ *.xnxx* milf', '✎ *.xnxx* https://www.xnxx.com/...'),
      }, { quoted: msg });
    }
    const isUrl = /^https?:\/\//i.test(q);
    if (isUrl) {
      await sock.sendMessage(from, { text: procesando('🎥', 'XNXX', 'Obteniendo video...') }, { quoted: msg });
      const r = await luxGet('/api/nsfw/xnxx/download', { url: q });
      if (!r.ok) {
        return sock.sendMessage(from, { text: caja('⚠️ *ERROR*', r.message || 'No se pudo descargar') }, { quoted: msg });
      }
      const d = r.data || {};
      const link = d.url || d.download || d.video || (Array.isArray(d) && d[0]?.url);
      const title = d.title || 'XNXX';
      return sock.sendMessage(from, {
        text: caja('🎥 *XNXX*', `📺 ${title}`, link ? `🔗 ${link}` : JSON.stringify(d).slice(0, 400)),
      }, { quoted: msg });
    }
    const r = await luxGet('/api/nsfw/xnxx/search', { query: q });
    if (!r.ok) {
      return sock.sendMessage(from, { text: caja('⚠️ *ERROR*', r.message || 'Sin resultados') }, { quoted: msg });
    }
    const list = Array.isArray(r.data) ? r.data : (r.data?.results || []);
    if (!list.length) {
      return sock.sendMessage(from, { text: caja('🎥 *XNXX*', `Sin resultados para: ${q}`) }, { quoted: msg });
    }
    const top = list.slice(0, 5).map((v, i) => `${i + 1}. ${v.title || 'Sin título'}\n   ${v.url || ''}`).join('\n\n');
    return sock.sendMessage(from, {
      text: caja('🎥 *XNXX*', `Resultados: *${q}*`, '', top, '', 'Pega la URL con *.xnxx <url>* para descargar'),
    }, { quoted: msg });
  },
};
