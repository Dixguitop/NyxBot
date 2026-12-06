import { fetchSeguro } from './http.js';

const BASE = 'https://luxinfinity.vercel.app';
const UA = {
  'User-Agent': 'NyxBot/2.0 (WhatsApp Bot; LuxInfinity)',
  Accept: 'application/json',
};

export async function luxGet(path, params = {}, timeoutMs = 15000, reintentos = 1) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  }
  const url = `${BASE}${path}${qs.toString() ? '?' + qs.toString() : ''}`;

  for (let intento = 0; intento <= reintentos; intento++) {
    try {
      const res = await fetchSeguro(url, {
        headers: UA,
        timeoutMs,
      });
      const text = await res.text();
      let json;
      try {
        json = JSON.parse(text);
      } catch {
        if (res.ok && text && text.length > 100 && !text.trimStart().startsWith('{')) {
          return { ok: true, data: { raw: true, bufferHint: true, contentType: res.headers.get('content-type') }, _rawText: text, statusCode: res.status };
        }
        return { ok: false, message: `Respuesta no JSON (${res.status})`, statusCode: res.status };
      }

      if (res.status === 429 || (json.status === false && /flood|límite|limite|rate/i.test(json.message || ''))) {
        if (intento < reintentos) {
          const espera = 3500 + intento * 2000;
          await new Promise((r) => setTimeout(r, espera));
          continue;
        }
        return { ok: false, message: json.message || 'Rate limit (espera unos segundos)', statusCode: 429 };
      }

      if (!res.ok || json.status === false) {
        return { ok: false, message: json.message || `HTTP ${res.status}`, statusCode: res.status };
      }
      return { ok: true, data: json.data ?? json, statusCode: res.status };
    } catch (err) {
      if (intento < reintentos) {
        await new Promise((r) => setTimeout(r, 2000));
        continue;
      }
      return { ok: false, message: err.message || String(err) };
    }
  }
  return { ok: false, message: 'Sin respuesta de LuxInfinity' };
}

export async function luxSimple(path, params = {}, timeoutMs = 60000, reintentos = 1) {
  const qs = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join('&');
  const url = `${BASE}${path}${qs ? '?' + qs : ''}`;

  for (let intento = 0; intento <= reintentos; intento++) {
    try {
      const res = await fetchSeguro(url, { timeoutMs });
      const json = await res.json().catch(() => null);
      if (!json) {
        if (intento < reintentos) { await new Promise((r) => setTimeout(r, 2500)); continue; }
        return { ok: false, message: `Respuesta no JSON (${res.status})`, statusCode: res.status };
      }
      const limite = res.status === 429 || /flood|l[ií]mite|rate/i.test(json.message || '');
      if (limite && intento < reintentos) {
        await new Promise((r) => setTimeout(r, 3500));
        continue;
      }
      if (!res.ok || !json.status) {
        return { ok: false, message: json.message || `HTTP ${res.status}`, statusCode: res.status };
      }
      return { ok: true, data: json.data ?? json, statusCode: res.status };
    } catch (err) {
      if (intento < reintentos) { await new Promise((r) => setTimeout(r, 2000)); continue; }
      return { ok: false, message: err.message || String(err) };
    }
  }
  return { ok: false, message: 'Sin respuesta de LuxInfinity' };
}

export function urlDeMedia(d, tipo) {
  const claves = tipo === 'audio'
    ? ['url', 'audio', 'download', 'downloadUrl', 'download_url', 'media', 'link', 'src', 'preview']
    : ['url', 'video', 'download', 'downloadUrl', 'download_url', 'media', 'link', 'src', 'image'];
  const vistos = new Set();
  const buscar = (x, nivel = 0) => {
    if (x == null || nivel > 4 || vistos.has(x)) return null;
    if (typeof x === 'string') return /^https?:\/\//i.test(x) ? x : null;
    if (typeof x !== 'object') return null;
    vistos.add(x);
    if (Array.isArray(x)) {
      for (const it of x) { const r = buscar(it, nivel + 1); if (r) return r; }
      return null;
    }
    for (const k of claves) { const r = buscar(x[k], nivel + 1); if (r) return r; }
    for (const k of ['selected', 'data', 'result', 'results', 'medias', 'media', 'downloads', 'files', 'formats']) {
      const r = buscar(x[k], nivel + 1); if (r) return r;
    }
    return null;
  };
  return buscar(d);
}

export async function luxYoutube(query, type = 'video') {
  return luxSimple('/api/youtube', { query, type }, 90000);
}

export async function luxTiktok(url) {
  return luxGet('/api/tiktok', { url }, 20000);
}

export async function luxInstagram(url) {
  return luxGet('/api/ig', { url }, 20000);
}

export async function luxSpotify(url) {
  return luxGet('/api/spotify', { url }, 20000);
}

export async function luxDeezer(query) {
  return luxSimple('/api/deezer', { query }, 60000);
}

export async function luxFacebook(url) {
  return luxGet('/api/facebook', { url }, 20000);
}

export async function luxTwitter(url) {
  return luxSimple('/api/twitter', { url }, 45000);
}

export async function luxThreads(url) {
  return luxSimple('/api/threads', { url }, 45000);
}

export async function luxPinterest(url) {
  return luxGet('/api/pinterest', { url }, 15000);
}

export async function luxGdrive(url) {
  return luxSimple('/api/gdrive', { url }, 45000);
}

export async function luxAptoide(query) {
  return luxSimple('/api/aptoide/info', { query }, 45000);
}

export async function luxAn1(query) {
  return luxSimple('/api/an1/download', { query }, 60000);
}

export async function luxMediafire(url) {
  return luxGet('/api/mediafire', { url }, 25000);
}

export async function luxSoundcloud(url) {
  return luxGet('/api/soundcloud', { url }, 20000);
}

export async function luxSearchYoutube(query) {
  return luxGet('/api/search/youtube', { query });
}

export async function luxAnimeSearch(query) {
  return luxGet('/api/search/anime', { query });
}

export async function luxGoogle(query) {
  return luxGet('/api/search/google', { q: query });
}

export async function luxSearchTiktok(query) {
  return luxGet('/api/search/tiktok', { query });
}

export async function luxSearchDeezer(query) {
  return luxGet('/api/search/deezer', { query });
}

export async function luxGiphy(query) {
  for (const ruta of ['/api/search/giphy', '/api/giphy']) {
    const r = await luxGet(ruta, { query, q: query });
    if (r.ok) return r;
  }
  return { ok: false, message: 'GIPHY no disponible' };
}

export async function luxSticker(query) {
  for (const ruta of ['/api/search/sticker', '/api/sticker']) {
    const r = await luxGet(ruta, { query });
    if (r.ok) return r;
  }
  return { ok: false, message: 'Sticker search no disponible' };
}

export async function luxAttp(text) {
  return luxGet('/api/tools/attp', { text }, 15000);
}

export async function luxBrat(text) {
  return luxGet('/api/tools/brat', { text }, 15000);
}

export async function luxScreenshot(url) {
  for (const ruta of ['/api/tools/ss', '/api/ss', '/api/tools/ssweb', '/api/ssweb']) {
    const r = await luxGet(ruta, { url }, 20000);
    if (r.ok) return r;
  }
  return { ok: false, message: 'Screenshot no disponible en LuxInfinity' };
}

export async function luxTraducir(text, to = 'es') {
  return luxGet('/api/tools/translate', { text, to });
}

export async function luxClima(city) {
  return luxGet('/api/tools/weather', { location: city });
}

export async function luxAcortar(url) {
  return luxGet('/api/tools/shorturl', { url });
}

export async function luxGithub(user) {
  for (const [ruta, param] of [
    ['/api/tools/github', 'username'],
    ['/api/github', 'user'],
    ['/api/github', 'username'],
  ]) {
    const r = await luxGet(ruta, { [param]: user });
    if (r.ok) return r;
  }
  return { ok: false, message: 'GitHub info no disponible' };
}

async function luxStalk(sitio, param, valor) {
  const url = `${BASE}/api/tools/stalk/${sitio}?${param}=${encodeURIComponent(valor)}`;
  try {
    const res = await fetchSeguro(url, { timeoutMs: 20000 });
    const json = await res.json().catch(() => null);
    if (!json) return { ok: false, message: `Respuesta no JSON (${res.status})`, statusCode: res.status };
    if (!res.ok || !json.status) {
      return { ok: false, message: json.message || `HTTP ${res.status}`, statusCode: res.status };
    }
    return { ok: true, data: json.data ?? json, statusCode: res.status };
  } catch (err) {
    return { ok: false, message: err.message || String(err) };
  }
}

export const luxIgStalk = (user) => luxStalk('ig', 'username', user);

export const luxTiktokStalk = (user) => luxStalk('tiktok', 'username', user);

export const luxTwitterInfo = (user) => luxStalk('twitter', 'username', user);

export const luxThreadsStalk = (user) => luxStalk('threads', 'username', user);

export const luxYoutubeStalk = (canal) => luxStalk('youtube', 'channel', canal);

export async function luxGemini(query, id) {
  const params = { query };
  if (id) params.id = id;
  return luxGet('/api/ai/gemini', params, 30000);
}

export async function luxCopilot(query) {
  return luxGet('/api/ai/copilot', { query }, 25000);
}

export async function luxNsfw(categoria) {
  const r = await luxGet(`/api/nsfw/${categoria}`);
  if (r.ok && r.data?.url) return { url: r.data.url, tipo: r.data.type || 'imagen' };
  return null;
}

export async function luxRule34(query = '') {
  const params = query ? { query, tags: query } : {};
  let r = await luxGet('/api/nsfw/rule34/random', params);
  if (r.ok) return r;
  r = await luxGet('/api/rule34', params);
  return r;
}

export async function luxNhentai(query) {
  return luxGet('/api/nsfw/nhentai/search', { query });
}

export async function luxNhentaiGallery(id) {
  return luxGet('/api/nsfw/nhentai/gallery', { id });
}

export async function luxAdultDownload(site, url) {
  return luxGet(`/api/nsfw/${site}/download`, { url }, 25000);
}

export async function luxAdultSearch(site, query) {
  return luxGet(`/api/nsfw/${site}/search`, { query });
}

export async function luxReaction(type) {
  const r = await luxGet('/api/anime/reaction', { type });
  if (r.ok && r.data?.url) return { url: r.data.url, category: r.data.category || type };
  return null;
}

export async function luxDownloadBuffer(url, timeoutMs = 25000) {
  const res = await fetchSeguro(url, {
    headers: { 'User-Agent': UA['User-Agent'] },
    timeoutMs,
  });
  if (!res.ok) throw new Error(`Download HTTP ${res.status}`);
  const ab = await res.arrayBuffer();
  return Buffer.from(ab);
}

export async function luxGetBinary(path, params = {}, timeoutMs = 15000) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  }
  const url = `${BASE}${path}${qs.toString() ? '?' + qs.toString() : ''}`;
  const res = await fetchSeguro(url, { headers: UA, timeoutMs });
  if (!res.ok) {
    const t = await res.text().catch(() => '');
    let msg = `HTTP ${res.status}`;
    try {
      const j = JSON.parse(t);
      msg = j.message || msg;
    } catch {}
    throw new Error(msg);
  }
  const ct = res.headers.get('content-type') || '';
  const ab = await res.arrayBuffer();
  return { buffer: Buffer.from(ab), contentType: ct };
}

export const LUX_BASE = BASE;

