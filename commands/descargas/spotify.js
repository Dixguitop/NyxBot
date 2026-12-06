import yts from 'yt-search';
import { descargarMedia, enviarArchivos } from '../../lib/descargas.js';
import { extraerUrl } from '../../lib/descargas.js';

const UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 Chrome/124.0 Mobile Safari/537.36';
const caja = (t, ...l) => `╭─❖ ${t} ❖─╮\n│\n${l.map((x) => `│  ${x}`).join('\n')}\n│\n╰──────────────────────╯`;
const decodificar = (s = '') => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

async function datosSpotify(url) {
  const limpio = url.split('?')[0];
  let titulo = '';
  let detalle = '';
  let miniatura = '';
  try {
    const r = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(limpio)}`, { headers: { 'User-Agent': UA } });
    if (r.ok) {
      const j = await r.json();
      titulo = decodificar(j.title || '');
      miniatura = j.thumbnail_url || '';
    }
  } catch {  }
  try {
    const r = await fetch(limpio, { headers: { 'User-Agent': UA, 'Accept-Language': 'es,en;q=0.8' } });
    if (r.ok) {
      const html = await r.text();
      const og = (p) => decodificar(html.match(new RegExp(`<meta[^>]+property=["']${p}["'][^>]+content=["']([^"']*)["']`, 'i'))?.[1] || '');
      titulo ||= og('og:title');
      detalle = og('og:description').replace(/\s*[·•|]\s*/g, ' ');
      miniatura ||= og('og:image');
    }
  } catch {  }
  if (!titulo) throw new Error('No pude leer los datos de la canción');
  return { titulo, detalle, miniatura };
}

export default {
  name: 'spotify',
  aliases: ['sp', 'spoti'],
  category: 'Descargas',
  description: '🎧 Descarga una canción de Spotify (pega el enlace). Ej: .spotify https://open.spotify.com/track/xxxx',
  async execute(sock, msg, args, from) {
    const url = extraerUrl(msg, args);
    if (!url || !/open\.spotify\.com\/(?:intl-\w+\/)?track\//i.test(url)) {
      return sock.sendMessage(from, {
        text: caja('🎧 *SPOTIFY*', '❗ Pega el enlace de una', '*canción* de Spotify.', '', '✎ *.spotify* https://open.spotify.com/track/xxxx', '', '💡 ¿Sin enlace? Usa *.play nombre*'),
      });
    }
    await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });
    let resultado;
    try {
      const { titulo, detalle, miniatura } = await datosSpotify(url);
      const consulta = `${titulo} ${detalle}`.replace(/\s+/g, ' ').trim().slice(0, 120);
      const { videos } = await yts(consulta);
      if (!videos?.length) throw new Error('Sin resultados en YouTube');
      const v = videos.find((x) => x.seconds > 30 && x.seconds < 900) || videos[0];

      if (miniatura) {
        await sock.sendMessage(from, {
          image: { url: miniatura },
          caption: caja('🎧 *SPOTIFY*', `🎵 ${titulo.slice(0, 70)}`, detalle ? `👤 ${detalle.slice(0, 70)}` : '', '📥 Descargando el audio...').replace(/│  \n/g, ''),
        }).catch(() => {});
      }
      resultado = await descargarMedia(v.url, { audio: true, youtube: true });
      await enviarArchivos(sock, from, resultado.archivos);
      await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
    } catch (e) {
      console.error('[.spotify]', e.message);
      await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
      await sock.sendMessage(from, { text: caja('❌ *ERROR*', 'No pude conseguir esa canción.', 'Prueba con *.play nombre artista*') });
    } finally {
      resultado?.limpiar();
    }
  },
};
