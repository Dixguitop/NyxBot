import { fetchSeguro } from './http.js';
import { luxReaction } from './luxinfinity.js';

const phrases = {
  kiss: (a, b) => `${a} le da un beso a ${b} 😘`,
  hug: (a, b) => `${a} abraza fuertemente a ${b} 🤗`,
  pat: (a, b) => `${a} le da palmaditas en la cabeza a ${b} 🥰`,
  bite: (a, b) => `${a} muerde a ${b} 😈`,
  wave: (a, b) => `${a} saluda a ${b} 👋`,
  slap: (a, b) => `${a} le da una cachetada a ${b} 😱`,
  cry: (a) => `${a} se pone a llorar 😢`,
  dance: (a) => `${a} se pone a bailar 💃`,
  punch: (a, b) => `${a} le da un golpe a ${b} 👊`,
  laugh: (a) => `${a} se ríe a carcajadas 😂`,
  nom: (a) => `${a} se pone a comer 🍽️`,
  kill: (a, b) => `${a} asesina sin piedad a ${b} 🔪💀`,
  lick: (a, b) => `${a} lame a ${b} 👅`,
  tickle: (a, b) => `${a} le hace cosquillas a ${b} 🤣`,
  feed: (a, b) => `${a} le da de comer a ${b} 🍰`,
  sleep: (a) => `${a} se va a dormir 😴 ¡buenas noches!`,
  shoot: (a, b) => `${a} le dispara a ${b} 🔫💥`,
};

const source = {
  kiss: 'nekos', hug: 'nekos', pat: 'nekos', bite: 'nekos', wave: 'nekos',
  slap: 'nekos', cry: 'nekos', dance: 'nekos', punch: 'nekos', laugh: 'nekos', nom: 'nekos',
  kill: 'waifu', lick: 'waifu',
  tickle: 'nekos', feed: 'nekos',
  sleep: 'gifukai',
  shoot: 'nekos',
};

const USER_AGENT = 'MiBotWhatsApp/1.0 (https://github.com/tuusuario)';

const MAX_INTENTOS = 2;
const ESPERA_BASE_MS = 800;

function esperar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fetchConTimeout(url, options = {}, timeoutMs = 8000) {
  return fetchSeguro(url, { ...options, timeoutMs });
}

async function conReintento(fn) {
  let ultimoError;

  for (let intento = 1; intento <= MAX_INTENTOS; intento++) {
    try {
      return await fn();
    } catch (err) {
      ultimoError = err;
      console.warn(`[animeAction] Intento ${intento}/${MAX_INTENTOS} falló: ${err.message}`);
      if (intento < MAX_INTENTOS) {
        await esperar(ESPERA_BASE_MS * intento);
      }
    }
  }

  throw ultimoError;
}

async function safeFetchJson(url) {
  return conReintento(async () => {
    const res = await fetchConTimeout(url, {
      headers: {
        'User-Agent': USER_AGENT,
        'Accept': 'application/json',
      },
    });

    const raw = await res.text();

    if (!res.ok) {
      console.error(`Fetch falló (${res.status}) en ${url}:`, raw.slice(0, 200));
      throw new Error(`API respondió con status ${res.status}`);
    }

    try {
      return JSON.parse(raw);
    } catch (e) {
      console.error(`Respuesta no era JSON válido en ${url}:`, raw.slice(0, 200));
      throw new Error('La API no devolvió JSON válido');
    }
  });
}

export async function downloadMedia(url) {
  return conReintento(async () => {
    const res = await fetchConTimeout(url, {
      headers: { 'User-Agent': USER_AGENT },
    });

    if (!res.ok) {
      throw new Error(`No se pudo descargar el archivo (status ${res.status})`);
    }

    const arrayBuffer = await res.arrayBuffer();
    return Buffer.from(arrayBuffer);
  });
}

export async function getAnimeActionGif(action) {
  try {
    const lux = await luxReaction(action);
    if (lux?.url) {
      return { url: lux.url, anime: null, fuente: 'luxinfinity' };
    }
  } catch (e) {
    console.warn(`[animeAction] LuxInfinity falló para ${action}:`, e.message);
  }

  const src = source[action];

  if (src === 'nekos') {
    const data = await safeFetchJson(`https://nekos.best/api/v2/${action}`);
    const result = data.results[0];
    return { url: result.url, anime: result.anime_name || null };
  }

  if (src === 'waifu') {
    const data = await safeFetchJson(`https://api.waifu.pics/sfw/${action}`);
    return { url: data.url, anime: null };
  }

  if (src === 'gifukai') {
    const data = await safeFetchJson(`https://api.gifukai.com/${action}`);
    return { url: data.url, anime: data.anime || null };
  }

  throw new Error(`Acción "${action}" no tiene fuente configurada`);
}

export function buildActionCaption(action, senderName, targetName) {
  const build = phrases[action];
  const selfActions = ['cry', 'dance', 'laugh', 'nom', 'sleep'];
  if (selfActions.includes(action)) return build(senderName);
  return build(senderName, targetName);
}