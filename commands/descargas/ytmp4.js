import yts from 'yt-search';
import { descargarMedia, enviarArchivos, extraerUrl, MAX_MB } from '../../lib/descargas.js';

const MAX_MINUTOS = Number(process.env.YT_MAX_MIN || 20);
const caja = (t, ...l) => `╭─❖ ${t} ❖─╮\n│\n${l.map((x) => `│  ${x}`).join('\n')}\n│\n╰──────────────────────╯`;
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default {
  name: 'ytmp4',
  aliases: ['ytvideo', 'ytv', 'videoyt'],
  category: 'Descargas',
  description: '🎬 Descarga un video de YouTube (enlace o nombre). Ej: .ytmp4 https://youtu.be/xxxx | .ytmp4 trailer avengers',
  async execute(sock, msg, args, from) {
    let url = extraerUrl(msg, args);
    const consulta = args.join(' ').trim();
    if (!url && !consulta) {
      return sock.sendMessage(from, {
        text: caja('🎬 *YOUTUBE VIDEO*', '❗ Pega un enlace o escribe', 'qué video buscar.', '', '✎ *.ytmp4* https://youtu.be/xxxx', '✎ *.ytmp4* trailer avengers'),
      });
    }
    await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });
    let resultado;
    try {
      let titulo = '';
      let duracion = 0;
      if (url) {
        const id = url.match(/(?:v=|youtu\.be\/|shorts\/|live\/)([\w-]{11})/)?.[1];
        if (!/youtu\.?be/i.test(url) || !id) throw new Error('Enlace de YouTube no válido');
        const v = await yts({ videoId: id }).catch(() => null);
        titulo = v?.title || '';
        duracion = v?.seconds || 0;
        url = `https://www.youtube.com/watch?v=${id}`;
      } else {
        const { videos } = await yts(consulta);
        if (!videos?.length) {
          await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
          return sock.sendMessage(from, { text: caja('😕 *SIN RESULTADOS*', `No encontré nada para:`, `"${consulta.slice(0, 60)}"`) });
        }
        const v = videos[0];
        url = v.url; titulo = v.title; duracion = v.seconds;
      }
      if (duracion && duracion > MAX_MINUTOS * 60) {
        await sock.sendMessage(from, { react: { text: '⚠️', key: msg.key } });
        return sock.sendMessage(from, { text: caja('⏱️ *VIDEO MUY LARGO*', `Dura ${mmss(duracion)} y el límite`, `es de ${MAX_MINUTOS} minutos.`) });
      }
      resultado = await descargarMedia(url, { youtube: true });
      await enviarArchivos(sock, from, resultado.archivos, caja('🎬 *YOUTUBE*', titulo ? `🎞️ ${titulo.slice(0, 80)}` : '✅ Listo', duracion ? `⏱️ ${mmss(duracion)}` : '', '🚀 NyxBot').replace(/│  \n/g, ''));
      await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
    } catch (e) {
      console.error('[.ytmp4]', e.message);
      await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
      await sock.sendMessage(from, { text: caja('❌ *ERROR*', 'No pude descargar el video.', `(límite ${MAX_MB} MB / ${MAX_MINUTOS} min)`, 'Intenta con otro o más tarde.') });
    } finally {
      resultado?.limpiar();
    }
  },
};
