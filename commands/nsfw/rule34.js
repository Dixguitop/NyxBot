import { luxDownloadBuffer } from '../../utils/luxinfinity.js';
import { gifBufferToMp4 } from '../../utils/gifToMp4.js';
import { marco } from '../../utils/diseno.js';
import { buscarRule34, sugerirTags, extImagen } from '../../utils/rule34.js';

const MAX_BYTES = 14 * 1024 * 1024;

const error = (...lineas) => marco('⚠️', 'ERROR', ...lineas);

async function prepararMedia(post) {
  let buffer = await luxDownloadBuffer(post.url, 40000);
  let ext = post.ext;

  if (buffer.length > MAX_BYTES && extImagen(ext) && post.muestra) {
    buffer = await luxDownloadBuffer(post.muestra, 30000);
    ext = (post.muestra.split('?')[0].split('.').pop() || 'jpg').toLowerCase();
  }
  if (buffer.length > MAX_BYTES) throw new Error('Archivo demasiado grande');

  if (extImagen(ext)) return { image: buffer };
  if (ext === 'mp4') return { video: buffer };
  return { video: await gifBufferToMp4(buffer), gifPlayback: true };
}

export default {
  name: 'rule34',
  aliases: ['r34'],
  category: 'Nsfw',
  description: '🔞 Busca en Rule34 por tags (o aleatorio). Ej: .r34 neko, .r34 hatsune miku, solo',
  async execute(sock, msg, args, from) {
    const texto = args.join(' ').trim();

    const r = await buscarRule34(texto);

    if (!r.ok) {
      const lineas = ['No encontré nada.', r.message || ''];
      if (r.tags.length) {
        const sug = await sugerirTags(r.tags[0]);
        if (sug.length) lineas.push('', `💡 ¿Quisiste decir?: ${sug.join(', ')}`);
      }
      return sock.sendMessage(from, { text: error(...lineas) }, { quoted: msg });
    }

    const candidatos = [...r.posts].sort(() => Math.random() - 0.5).slice(0, 3);
    let enviado = false;
    let ultimoError = '';

    for (const post of candidatos) {
      try {
        const media = await prepararMedia(post);
        const extras = [];
        if (r.tags.length) extras.push(`🔎 ${r.tags.join(' ')}`);
        else extras.push('🎲 Aleatorio');
        if (post.id) extras.push(`🆔 ${post.id}${post.score != null ? `  ⭐ ${post.score}` : ''}`);
        if (post.tags.length) extras.push(`🏷️ ${post.tags.slice(0, 8).join(' ')}`);
        if (post.enlace) extras.push(post.enlace);
        if (r.tags.length && r.filtrado === false) {
          extras.push('', '⚠️ _Esta fuente no filtra por tags: puede no coincidir con tu búsqueda._');
        }

        await sock.sendMessage(from, { ...media, caption: marco('🔞', 'RULE34', ...extras) }, { quoted: msg });
        enviado = true;
        break;
      } catch (e) {
        ultimoError = e.message;
      }
    }

    if (!enviado) {
      return sock.sendMessage(from, { text: error('No pude enviar el archivo.', ultimoError) }, { quoted: msg });
    }
  },
};
