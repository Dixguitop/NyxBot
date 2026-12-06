import { comandoDescarga, extraerUrl } from '../../lib/descargas.js';
import { luxTwitter, urlDeMedia } from '../../utils/luxinfinity.js';
import { enviarMedia, tipoDeUrl, caja, reaccion } from '../../utils/enviarLux.js';

const DOMINIO = /(?:\/\/|\.)(?:twitter|x|fxtwitter|vxtwitter)\.com|\/\/t\.co\//i;

const respaldo = comandoDescarga({
  name: 'twitter',
  aliases: ['tw', 'x', 'xdl'],
  emoji: '🐦',
  red: 'X / Twitter',
  dominio: DOMINIO,
  ejemplo: 'https://x.com/usuario/status/123',
  opciones: { respaldo: 'twitter' },
});

export default {
  ...respaldo,
  async execute(sock, msg, args, from) {
    const link = extraerUrl(msg, args);
    if (!link || !DOMINIO.test(link)) return respaldo.execute(sock, msg, args, from);

    await reaccion(sock, msg, from, '⏳');
    try {
      const r = await luxTwitter(link);
      if (!r.ok) throw new Error(r.message || 'Error en la API');
      const d = r.data || {};
      const url = urlDeMedia(d);
      if (!url) throw new Error('Enlace de archivo no encontrado');
      await enviarMedia(sock, from, msg, url, {
        tipo: tipoDeUrl(url, d.type || ''),
        caption: caja('🐦 *X / TWITTER*', '✅ Descarga completada', '🚀 NyxBot'),
      });
      await reaccion(sock, msg, from, '✅');
    } catch (e) {
      console.warn(`[.twitter] Lux falló (${e.message}); probando yt-dlp`);
      return respaldo.execute(sock, msg, args, from);
    }
  },
};
