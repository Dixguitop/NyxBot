import { luxDeezer, urlDeMedia } from '../../utils/luxinfinity.js';
import { caja, recortar, enviarMedia, reaccion } from '../../utils/enviarLux.js';

export default {
  name: 'deezer',
  aliases: ['dz'],
  category: 'Descargas',
  description: '🎵 Descarga audio de Deezer. Ej: .deezer nombre de la canción | .deezer https://www.deezer.com/track/...',
  async execute(sock, msg, args, from) {
    const consulta = args.join(' ').trim();
    if (!consulta) {
      return sock.sendMessage(from, {
        text: caja('🎵 *DEEZER*', '❗ Falta el parámetro.', '', '✎ *.deezer* nombre de la canción', '✎ *.deezer* https://www.deezer.com/track/xxxx'),
      }, { quoted: msg });
    }
    await reaccion(sock, msg, from, '⏳');
    try {
      const r = await luxDeezer(consulta);
      if (!r.ok) throw new Error(r.message || 'Error en la API');
      const raiz = r.data || {};
      const d = Array.isArray(raiz) ? raiz[0] || {} : raiz;
      const url = urlDeMedia(raiz, 'audio');
      if (!url) throw new Error('Enlace de archivo no encontrado');
      const titulo = d.title || d.name || d.metadata?.title || 'Deezer';
      const artista = typeof d.artist === 'object' ? d.artist?.name : d.artist || d.artists || '';
      await enviarMedia(sock, from, msg, url, { tipo: 'audio', nombre: `${recortar(titulo, 60)}.mp3` });
      await sock.sendMessage(from, {
        text: caja('🎵 *DEEZER*', `🎧 ${recortar(titulo)}`, artista && `👤 ${recortar(artista)}`, '✅ Descarga completada'),
      }, { quoted: msg });
      await reaccion(sock, msg, from, '✅');
    } catch (e) {
      console.error('[.deezer]', e.message);
      await reaccion(sock, msg, from, '❌');
      await sock.sendMessage(from, { text: caja('❌ *ERROR*', e.message) }, { quoted: msg });
    }
  },
};
