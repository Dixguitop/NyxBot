import { luxDownloadBuffer } from './luxinfinity.js';

export const caja = (t, ...l) =>
  `╭─❖ ${t} ❖─╮\n│\n${l.filter(Boolean).map((x) => `│  ${x}`).join('\n')}\n│\n╰──────────────────────╯`;

export const recortar = (t, n = 80) => {
  const s = String(t ?? '');
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
};

export function tipoDeUrl(url, pista = '') {
  const u = String(url).toLowerCase().split('#')[0];
  const h = String(pista).toLowerCase();
  if (/\.(mp3|m4a|ogg|opus|wav|flac|aac)(\?|$)/.test(u) || /audio/.test(h)) return 'audio';
  if (/\.(jpe?g|png|webp|gif)(\?|$)/.test(u) || /image|photo/.test(h)) return 'image';
  return 'video';
}

function contenido(tipo, fuente, caption, nombre) {
  if (tipo === 'audio') return { audio: fuente, mimetype: 'audio/mpeg', fileName: nombre };
  if (tipo === 'image') return { image: fuente, caption };
  if (tipo === 'document') return { document: fuente, mimetype: 'application/octet-stream', fileName: nombre, caption };
  return { video: fuente, mimetype: 'video/mp4', caption };
}

export async function enviarMedia(sock, from, msg, url, { tipo = 'video', caption, nombre = 'archivo' } = {}) {
  try {
    return await sock.sendMessage(from, contenido(tipo, { url }, caption, nombre), { quoted: msg });
  } catch (e1) {
    console.warn(`[enviarLux] envío por URL falló (${e1.message}); probando con buffer`);
    const buffer = await luxDownloadBuffer(url, 90000);
    return sock.sendMessage(from, contenido(tipo, buffer, caption, nombre), { quoted: msg });
  }
}

export const reaccion = (sock, msg, from, emoji) =>
  sock.sendMessage(from, { react: { text: emoji, key: msg.key } }).catch(() => {});

const MAX_MB = Number(process.env.DL_MAX_MB || 95);

const pick = (d, ...claves) => {
  for (const k of claves) {
    const v = d?.[k];
    if (v !== undefined && v !== null && v !== '' && typeof v !== 'object') return v;
  }
  return null;
};

export async function tamanoRemotoMB(url) {
  try {
    const { fetchSeguro } = await import('./http.js');
    const res = await fetchSeguro(url, { method: 'HEAD', timeoutMs: 10000 });
    const n = Number(res.headers.get('content-length'));
    return Number.isFinite(n) && n > 0 ? n / 1024 / 1024 : null;
  } catch {
    return null;
  }
}

export function primerObjeto(d) {
  if (Array.isArray(d)) return d[0] && typeof d[0] === 'object' ? d[0] : {};
  if (d && typeof d === 'object') {
    for (const k of ['results', 'result', 'apps', 'items']) {
      if (Array.isArray(d[k]) && d[k][0] && typeof d[k][0] === 'object') return d[k][0];
    }
    return d;
  }
  return {};
}

export function lineasDeInfo(d) {
  const o = primerObjeto(d);
  const lineas = [
    pick(o, 'name', 'title', 'filename', 'fileName') && `📛 ${pick(o, 'name', 'title', 'filename', 'fileName')}`,
    pick(o, 'package', 'packageName', 'id') && `📦 ${pick(o, 'package', 'packageName', 'id')}`,
    pick(o, 'version', 'vername', 'versionName') && `🏷️ Versión: ${pick(o, 'version', 'vername', 'versionName')}`,
    pick(o, 'size', 'filesize', 'fileSize', 'sizeFormatted') && `💾 Tamaño: ${pick(o, 'size', 'filesize', 'fileSize', 'sizeFormatted')}`,
    pick(o, 'developer', 'dev', 'author', 'publisher') && `👤 Desarrollador: ${pick(o, 'developer', 'dev', 'author', 'publisher')}`,
    pick(o, 'rating', 'score', 'stars') != null && `⭐ ${pick(o, 'rating', 'score', 'stars')}`,
    pick(o, 'downloads', 'installs') != null && `⬇️ Descargas: ${pick(o, 'downloads', 'installs')}`,
    pick(o, 'updated', 'lastUpdate', 'date', 'modified') && `🗓️ ${pick(o, 'updated', 'lastUpdate', 'date', 'modified')}`,
    pick(o, 'mimeType', 'mimetype', 'type') && `📄 Tipo: ${pick(o, 'mimeType', 'mimetype', 'type')}`,
    pick(o, 'description', 'desc', 'about', 'mod_info', 'modInfo') && `📝 ${recortar(pick(o, 'description', 'desc', 'about', 'mod_info', 'modInfo'), 250)}`,
  ].filter(Boolean);
  if (lineas.length) return lineas;
  return [recortar(JSON.stringify(d, null, 2), 1200)];
}

export function iconoDeInfo(d) {
  const o = primerObjeto(d);
  const v = pick(o, 'icon', 'image', 'thumbnail', 'thumb', 'cover', 'poster', 'img', 'logo');
  return typeof v === 'string' && /^https?:\/\//i.test(v) ? v : null;
}

export async function enviarInfoYArchivo(sock, from, msg, { titulo, data, url, nombre }) {
  const o = primerObjeto(data);
  const lineas = lineasDeInfo(data);
  const texto = caja(titulo, ...lineas);
  const icono = iconoDeInfo(data);
  let enviado = false;
  if (icono) {
    try {
      await sock.sendMessage(from, { image: { url: icono }, caption: texto }, { quoted: msg });
      enviado = true;
    } catch {}
  }
  if (!enviado) await sock.sendMessage(from, { text: texto }, { quoted: msg });
  if (!url) return false;

  const mb = await tamanoRemotoMB(url);
  if (mb && mb > MAX_MB) {
    await sock.sendMessage(from, {
      text: caja('⚠️ *ARCHIVO GRANDE*', `Pesa ~${mb.toFixed(0)} MB (límite ${MAX_MB} MB).`, '', `🔗 ${url}`),
    }, { quoted: msg });
    return false;
  }
  const base = String(pick(o, 'name', 'title', 'filename', 'fileName') || nombre || 'archivo').replace(/[\\/:*?"<>|]/g, '_');
  const ext = (url.match(/\.(apk|xapk|apks|zip|rar|7z|obb|pdf|mp4|mp3)(?:\?|$)/i)?.[1] || (/apk/i.test(titulo) ? 'apk' : '')).toLowerCase();
  const fileName = ext && !base.toLowerCase().endsWith(`.${ext}`) ? `${base}.${ext}` : base;
  try {
    await enviarMedia(sock, from, msg, url, { tipo: 'document', nombre: fileName, caption: `✅ ${fileName}` });
    return true;
  } catch (e) {
    await sock.sendMessage(from, { text: caja('⚠️ *NO PUDE ENVIAR EL ARCHIVO*', e.message, '', `🔗 ${url}`) }, { quoted: msg });
    return false;
  }
}
