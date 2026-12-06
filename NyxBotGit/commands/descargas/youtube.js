import { luxYoutube, urlDeMedia } from '../../utils/luxinfinity.js';
import { caja, recortar, enviarMedia, reaccion } from '../../utils/enviarLux.js';

export default {
  name: 'youtube',
  aliases: ['ytlux', 'ytdl'],
  category: 'Descargas',
  description: '🎬 Descarga de YouTube por enlace o nombre. Ej: .youtube trailer avengers | .youtube audio nombre',
  async execute(sock, msg, args, from) {
    let tipo = 'video';
    if (/^(audio|mp3|video|mp4)$/i.test(args[0] || '')) {
      tipo = /^(audio|mp3)$/i.test(args.shift()) ? 'audio' : 'video';
    }
    const consulta = args.join(' ').trim();
    if (!consulta) {
      return sock.sendMessage(from, {
        text: caja('🎬 *YOUTUBE*', '❗ Falta el parámetro.', '', '✎ *.youtube* https://youtu.be/xxxx', '✎ *.youtube* trailer avengers', '✎ *.youtube audio* nombre de canción'),
      }, { quoted: msg });
    }
    await reaccion(sock, msg, from, '⏳');
    try {
      const r = await luxYoutube(consulta, tipo);
      if (!r.ok) throw new Error(r.message || 'Error en la API');
      const d = r.data || {};
      const url = urlDeMedia(d, tipo);
      if (!url) throw new Error('Enlace de archivo no encontrado');
      const titulo = d.title || d.name || d.metadata?.title || '';
      await enviarMedia(sock, from, msg, url, {
        tipo,
        nombre: `${recortar(titulo || 'youtube', 60)}.${tipo === 'audio' ? 'mp3' : 'mp4'}`,
        caption: caja('🎬 *YOUTUBE*', titulo && `🎞️ ${recortar(titulo)}`, '✅ Descarga completada', '🚀 NyxBot'),
      });
      await reaccion(sock, msg, from, '✅');
    } catch (e) {
      console.error('[.youtube]', e.message);
      await reaccion(sock, msg, from, '❌');
      await sock.sendMessage(from, { text: caja('❌ *ERROR*', e.message) }, { quoted: msg });
    }
  },
};
