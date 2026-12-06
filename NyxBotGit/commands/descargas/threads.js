import { luxThreads, urlDeMedia } from '../../utils/luxinfinity.js';
import { extraerUrl } from '../../lib/descargas.js';
import { caja, enviarMedia, tipoDeUrl, reaccion } from '../../utils/enviarLux.js';

export default {
  name: 'threads',
  aliases: ['thread'],
  category: 'Descargas',
  description: '🧵 Descarga media de Threads. Ej: .threads https://www.threads.net/...',
  async execute(sock, msg, args, from) {
    const link = extraerUrl(msg, args);
    if (!link || !/threads\.(net|com)/i.test(link)) {
      return sock.sendMessage(from, {
        text: caja('🧵 *THREADS*', '❗ Pega un link de Threads.', '', '✎ *.threads* https://www.threads.net/@user/post/xxxx'),
      }, { quoted: msg });
    }
    await reaccion(sock, msg, from, '⏳');
    try {
      const r = await luxThreads(link);
      if (!r.ok) throw new Error(r.message || 'Error en la API');
      const d = r.data || {};
      const url = urlDeMedia(d);
      if (!url) throw new Error('Enlace de archivo no encontrado');
      const texto = d.caption || d.text || d.title || '';
      await enviarMedia(sock, from, msg, url, {
        tipo: tipoDeUrl(url, d.type || d.media_type || ''),
        caption: caja('🧵 *THREADS*', texto && String(texto).slice(0, 200), '✅ Descarga completada'),
      });
      await reaccion(sock, msg, from, '✅');
    } catch (e) {
      console.error('[.threads]', e.message);
      await reaccion(sock, msg, from, '❌');
      await sock.sendMessage(from, { text: caja('❌ *ERROR*', e.message) }, { quoted: msg });
    }
  },
};
