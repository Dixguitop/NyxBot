import { luxGet } from '../../utils/luxinfinity.js';

import { marco, procesando } from '../../utils/diseno.js';
const caja = (t, ...l) => `╭─❖ ${t} ❖─╮\n│\n${l.filter(Boolean).map((x) => `│  ${x}`).join('\n')}\n│\n╰──────────────────────╯`;

export default {
  name: 'pornhub',
  aliases: ['ph'],
  category: 'Nsfw',
  description: '🎥 Pornhub: busca o descarga. .pornhub <búsqueda> | .pornhub <url>',
  async execute(sock, msg, args, from) {
    const q = args.join(' ').trim();
    if (!q) {
      return sock.sendMessage(from, {
        text: caja('🎥 *PORNHUB*', '❗ Escribe búsqueda o pega URL.', '', '✎ *.pornhub* blonde', '✎ *.pornhub* https://www.pornhub.com/...'),
      }, { quoted: msg });
    }
    const isUrl = /^https?:\/\//i.test(q);
    if (isUrl) {
      await sock.sendMessage(from, { text: procesando('🎥', 'PORNHUB', 'Obteniendo video...') }, { quoted: msg });
      const r = await luxGet('/api/nsfw/pornhub/download', { url: q });
      if (!r.ok) {
        return sock.sendMessage(from, { text: caja('⚠️ *ERROR*', r.message || 'No se pudo descargar') }, { quoted: msg });
      }
      const d = r.data || {};
      const link = d.url || d.download || d.video || (Array.isArray(d) && d[0]?.url);
      const title = d.title || 'Pornhub';
      return sock.sendMessage(from, {
        text: caja('🎥 *PORNHUB*', `📺 ${title}`, link ? `🔗 ${link}` : JSON.stringify(d).slice(0, 400)),
      }, { quoted: msg });
    }
    const r = await luxGet('/api/nsfw/pornhub/search', { query: q });
    if (!r.ok) {
      return sock.sendMessage(from, { text: caja('⚠️ *ERROR*', r.message || 'Sin resultados') }, { quoted: msg });
    }
    const list = Array.isArray(r.data) ? r.data : (r.data?.results || []);
    if (!list.length) {
      return sock.sendMessage(from, { text: caja('🎥 *PORNHUB*', `Sin resultados para: ${q}`) }, { quoted: msg });
    }
    const top = list.slice(0, 5).map((v, i) => `${i + 1}. ${v.title || 'Sin título'}\n   ${v.url || ''}`).join('\n\n');
    return sock.sendMessage(from, {
      text: caja('🎥 *PORNHUB*', `Resultados: *${q}*`, '', top, '', 'Pega la URL con *.pornhub <url>* para descargar'),
    }, { quoted: msg });
  },
};
