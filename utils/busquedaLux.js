import { luxSimple } from './luxinfinity.js';
import { recortar, reaccion } from './enviarLux.js';
import { marco } from './diseno.js';

const MAX_TEXTO = 3500;
const MAX_MEDIA = 3;

export function listaDeResultados(d) {
  if (Array.isArray(d)) return d;
  if (d && typeof d === 'object') {
    for (const k of ['results', 'result', 'items', 'data', 'videos', 'tracks', 'apps', 'stickers', 'images', 'list']) {
      if (Array.isArray(d[k])) return d[k];
    }
    return [d];
  }
  return d ? [d] : [];
}

const texto = (o, ...claves) => {
  for (const k of claves) {
    const v = o?.[k];
    if (v === undefined || v === null || v === '') continue;
    if (typeof v === 'object') {
      if (typeof v.name === 'string') return v.name;
      if (typeof v.title === 'string') return v.title;
      continue;
    }
    return String(v);
  }
  return null;
};

const esUrl = (v) => typeof v === 'string' && /^https?:\/\//i.test(v);

function lineasDeItem(raw, i) {
  const o = typeof raw === 'string' ? { url: raw } : raw || {};
  const titulo = texto(o, 'title', 'name', 'text', 'caption', 'description', 'snippet');
  const link = texto(o, 'url', 'link', 'href', 'webpage_url');
  const autor = texto(o, 'author', 'artist', 'artists', 'channel', 'uploader', 'developer', 'dev', 'user', 'username');
  const datos = [
    texto(o, 'duration', 'timestamp', 'length', 'time') && `⏱️ ${texto(o, 'duration', 'timestamp', 'length', 'time')}`,
    texto(o, 'views', 'plays', 'play_count') && `👁️ ${texto(o, 'views', 'plays', 'play_count')}`,
    texto(o, 'version', 'vername') && `🏷️ ${texto(o, 'version', 'vername')}`,
    texto(o, 'size', 'filesize') && `💾 ${texto(o, 'size', 'filesize')}`,
    texto(o, 'rating', 'score') && `⭐ ${texto(o, 'rating', 'score')}`,
  ].filter(Boolean);

  if (!titulo && !link) return [`✦ *${i + 1}.* ${recortar(JSON.stringify(o), 160)}`];
  const out = [`✦ *${i + 1}.* ${recortar(titulo || link, 70)}`];
  if (autor) out.push(`   ▸ 👤 ${recortar(autor, 50)}`);
  if (datos.length) out.push(`   ▸ ${datos.join(' · ')}`);
  if (link && link !== titulo) out.push(`   ▸ 🔗 ${link}`);
  return out;
}

function imagenDe(raw) {
  const o = typeof raw === 'string' ? { url: raw } : raw || {};
  for (const k of ['image', 'img', 'image_url', 'src', 'media', 'thumbnail', 'thumb']) if (esUrl(o[k])) return o[k];
  if (esUrl(o.url) && /\.(jpe?g|png|webp|gif)(\?|$)/i.test(o.url)) return o.url;
  return null;
}

function stickerDe(raw) {
  const o = typeof raw === 'string' ? { url: raw } : raw || {};
  for (const k of ['url', 'sticker', 'webp', 'image', 'src', 'media']) if (esUrl(o[k])) return o[k];
  return null;
}

export async function buscarYResponder(sock, msg, from, args, cfg) {
  const { cmd, emoji = '🔎', titulo, path, param = 'query', limit = 10, modo = 'lista', ejemplo, pie, timeoutMs = 30000 } = cfg;
  const consulta = args.join(' ').trim();
  if (!consulta) {
    return sock.sendMessage(from, {
      text: marco(emoji, titulo, '❗ Falta lo que quieres buscar.', '', `✎ *.${cmd}* ${ejemplo}`),
    }, { quoted: msg });
  }

  await reaccion(sock, msg, from, '⏳');
  try {
    const params = { [param]: consulta };
    if (limit) params.limit = limit;
    const r = await luxSimple(path, params, timeoutMs);
    if (!r.ok) throw new Error(r.message || 'Error en la API');

    const items = listaDeResultados(r.data).slice(0, limit || 10);
    if (!items.length) throw new Error('No encontré resultados.');

    if (modo === 'imagenes' || modo === 'stickers') {
      const buscar = modo === 'imagenes' ? imagenDe : stickerDe;
      const urls = items.map(buscar).filter(Boolean).slice(0, MAX_MEDIA);
      for (const url of urls) {
        try {
          await sock.sendMessage(from, modo === 'imagenes' ? { image: { url } } : { sticker: { url } }, { quoted: msg });
        } catch (e) {
          console.warn(`[.${cmd}] no pude enviar ${url}: ${e.message}`);
        }
      }
    }

    const lineas = [`🔎 *${recortar(consulta, 50)}*`, `📊 ${items.length} resultado${items.length === 1 ? '' : 's'}`, '━━━━━━━━━━━━━━'];
    for (let i = 0; i < items.length; i++) {
      if (i > 0) lineas.push('┈┈┈┈┈┈┈┈┈┈┈┈┈┈');
      lineas.push(...lineasDeItem(items[i], i));
    }
    if (pie) lineas.push('━━━━━━━━━━━━━━', `💡 ${pie.replace(/^✎\s*/, '')}`);
    await sock.sendMessage(from, { text: recortar(marco(emoji, titulo, ...lineas), MAX_TEXTO) }, { quoted: msg });
    await reaccion(sock, msg, from, '✅');
  } catch (e) {
    console.error(`[.${cmd}]`, e.message);
    await reaccion(sock, msg, from, '❌');
    await sock.sendMessage(from, { text: marco('❌', 'ERROR', e.message) }, { quoted: msg });
  }
}

export function comandoBusqueda({ name, aliases = [], description, ...cfg }) {
  return {
    name,
    aliases,
    category: 'Búsquedas',
    description,
    async execute(sock, msg, args, from) {
      return buscarYResponder(sock, msg, from, args, { cmd: name, ...cfg });
    },
  };
}
