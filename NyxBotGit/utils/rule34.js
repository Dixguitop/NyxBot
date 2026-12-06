import { fetchSeguro } from './http.js';
import { luxGet, urlDeMedia } from './luxinfinity.js';

const API = 'https://api.rule34.xxx/index.php';
const UA = { 'User-Agent': 'NyxBot/2.0 (WhatsApp Bot)', Accept: 'application/json' };
const MAX_TAGS = 5;

const EXT_IMAGEN = new Set(['jpg', 'jpeg', 'png', 'webp']);
const EXT_VIDEO = new Set(['mp4', 'webm']);

const aleatorio = (n) => Math.floor(Math.random() * n);

export function parsearTags(texto = '') {
  const limpio = String(texto).trim().toLowerCase();
  if (!limpio) return [];
  const partes = limpio.includes(',')
    ? limpio.split(',').flatMap((b) => b.trim().split(/\s+(?=-)/))
    : limpio.split(/\s+/);
  return partes
    .map((p) => p.trim().replace(/\s+/g, '_').replace(/[^\p{L}\p{N}_:().'!\-*~]/gu, ''))
    .filter(Boolean)
    .slice(0, MAX_TAGS);
}

function excluidos(tagsUsuario) {
  const base = (process.env.R34_EXCLUIR ?? 'loli shota cub').split(/[\s,]+/).filter(Boolean);
  const pedidos = new Set(tagsUsuario.map((t) => t.replace(/^-/, '')));
  return base.filter((t) => !pedidos.has(t)).map((t) => `-${t}`);
}

function extension(url = '') {
  return (url.split('?')[0].split('.').pop() || '').toLowerCase();
}

function normalizar(p) {
  const url = p.file_url || p.sample_url;
  if (!url) return null;
  return {
    id: p.id,
    url,
    muestra: p.sample_url && p.sample_url !== url ? p.sample_url : null,
    ext: extension(url),
    score: p.score,
    tags: String(p.tags || '').trim().split(/\s+/).filter(Boolean),
    enlace: p.id ? `https://rule34.xxx/index.php?page=post&s=view&id=${p.id}` : null,
  };
}

async function pedirOficial(tags, pid, limit = 100) {
  const qs = new URLSearchParams({
    page: 'dapi', s: 'post', q: 'index', json: '1',
    limit: String(limit), pid: String(pid),
    tags: tags.join(' '),
    api_key: process.env.R34_API_KEY,
    user_id: process.env.R34_USER_ID,
  });
  const res = await fetchSeguro(`${API}?${qs}`, { headers: UA, timeoutMs: 15000 });
  const texto = (await res.text()).trim();
  if (/missing authentication|api[_ ]?key|invalid/i.test(texto) && !texto.startsWith('[')) {
    const e = new Error('Rule34 rechazó la api key / user id (revisa R34_API_KEY y R34_USER_ID).');
    e.auth = true;
    throw e;
  }
  if (!res.ok) throw new Error(`Rule34 HTTP ${res.status}`);
  if (!texto || texto === '[]') return [];
  let json;
  try { json = JSON.parse(texto); } catch { throw new Error('Rule34 devolvió una respuesta rara (no JSON).'); }
  return Array.isArray(json) ? json : [];
}

export async function sugerirTags(tag) {
  try {
    const res = await fetchSeguro(
      `https://api.rule34.xxx/autocomplete.php?q=${encodeURIComponent(tag.replace(/^-/, ''))}`,
      { headers: { ...UA, Referer: 'https://rule34.xxx/' }, timeoutMs: 8000 },
    );
    if (!res.ok) return [];
    const arr = await res.json();
    return (Array.isArray(arr) ? arr : [])
      .map((x) => x.value || String(x.label || '').replace(/\s*\(\d+\)\s*$/, ''))
      .filter(Boolean)
      .slice(0, 5);
  } catch {
    return [];
  }
}

async function buscarOficial(tagsUsuario) {
  const tags = [...tagsUsuario, ...excluidos(tagsUsuario)];
  const maxPid = tagsUsuario.length ? 4 : 1000;
  let pid = aleatorio(maxPid);
  let posts = await pedirOficial(tags, pid);
  if (!posts.length && pid > 0) posts = await pedirOficial(tags, 0);

  const validos = posts
    .map(normalizar)
    .filter((p) => p && (EXT_IMAGEN.has(p.ext) || EXT_VIDEO.has(p.ext) || p.ext === 'gif'));
  return { ok: validos.length > 0, posts: validos, fuente: 'rule34.xxx', filtrado: true };
}

async function buscarLux(tagsUsuario) {
  const q = tagsUsuario.join(' ');
  const intentos = q
    ? [
        ['/api/nsfw/rule34/search', { query: q, tags: q }],
        ['/api/nsfw/rule34/random', { query: q, tags: q }],
      ]
    : [['/api/nsfw/rule34/random', {}]];

  let ultimoError = '';
  for (const [ruta, params] of intentos) {
    const r = await luxGet(ruta, params);
    if (!r.ok) { ultimoError = r.message || ''; continue; }
    const lista = Array.isArray(r.data) ? r.data : Array.isArray(r.data?.results) ? r.data.results : [r.data];
    const posts = lista
      .map((d) => {
        const url = urlDeMedia(d, 'video');
        return url ? { id: d?.id, url, muestra: null, ext: extension(url), tags: [], enlace: null } : null;
      })
      .filter(Boolean);
    if (posts.length) {
      return { ok: true, posts, fuente: 'LuxInfinity', filtrado: !q || ruta.endsWith('/search') };
    }
  }
  return { ok: false, posts: [], fuente: 'LuxInfinity', message: ultimoError };
}

export async function buscarRule34(texto) {
  const tags = parsearTags(texto);
  const tieneKey = !!(process.env.R34_API_KEY && process.env.R34_USER_ID);

  let motivo = '';
  if (tieneKey) {
    try {
      const r = await buscarOficial(tags);
      if (r.ok) return { ...r, tags };
      return { ...r, tags, message: 'Sin resultados para esos tags.' };
    } catch (e) {
      motivo = e.message;
    }
  }
  const r = await buscarLux(tags);
  return { ...r, tags, message: r.ok ? undefined : r.message || motivo || 'Sin respuesta de las APIs.' };
}

export const extImagen = (e) => EXT_IMAGEN.has(e);
export const extVideo = (e) => EXT_VIDEO.has(e);
