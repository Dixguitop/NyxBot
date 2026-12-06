import 'dotenv/config';

const env = (k, d = '') => (process.env[k] ?? d).toString().trim();
const lista = (v) => v.split(',').map((s) => s.trim()).filter(Boolean);

const DEFS = {
  groq: {
    nombre: 'Groq',
    url: 'https://api.groq.com/openai/v1',
    key: 'GROQ_API_KEY',
    modelos: env('GROQ_MODEL') || env('IA_MODEL') || 'llama-3.3-70b-versatile,openai/gpt-oss-120b,llama-3.1-8b-instant',
    vision: env('GROQ_VISION_MODEL', 'qwen/qwen3.8-27b'),
  },
  gemini: {
    nombre: 'Gemini',
    url: 'https://generativelanguage.googleapis.com/v1beta/openai',
    key: 'GEMINI_API_KEY',
    modelos: env('GEMINI_MODEL', 'gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-3.6-flash'),
    vision: env('GEMINI_VISION_MODEL', 'gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-3.6-flash'),
  },
  openrouter: {
    nombre: 'OpenRouter',
    url: 'https://openrouter.ai/api/v1',
    key: 'OPENROUTER_API_KEY',
    modelos: env('OPENROUTER_MODEL', 'openrouter/free'),
    vision: env('OPENROUTER_VISION_MODEL', 'openrouter/free'),
    headers: { 'HTTP-Referer': 'https://github.com/nyxbot', 'X-Title': 'NyxBot' },
  },
  cerebras: {
    nombre: 'Cerebras',
    url: 'https://api.cerebras.ai/v1',
    key: 'CEREBRAS_API_KEY',
    modelos: env('CEREBRAS_MODEL', 'llama-3.3-70b,gpt-oss-120b,llama3.1-8b'),
    vision: '',
  },
  mistral: {
    nombre: 'Mistral',
    url: 'https://api.mistral.ai/v1',
    key: 'MISTRAL_API_KEY',
    modelos: env('MISTRAL_MODEL', 'mistral-small-latest'),
    vision: env('MISTRAL_VISION_MODEL', 'mistral-small-latest'),
  },
};

const TIMEOUT_MS = Number(env('IA_TIMEOUT_SEG', '40')) * 1000;
const pausados = new Map();

export function proveedoresActivos() {
  const orden = lista(env('IA_PROVEEDORES', 'groq,gemini,openrouter,cerebras,mistral')).map((s) => s.toLowerCase());
  return orden.filter((id) => DEFS[id] && env(DEFS[id].key));
}

export function resumenProveedores() {
  const activos = proveedoresActivos();
  return Object.entries(DEFS).map(([id, d]) => ({
    id, nombre: d.nombre, activo: activos.includes(id),
    modelo: lista(d.modelos)[0],
  }));
}

function quitarPensamiento(t) {
  return String(t || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
}

async function llamar(def, modelo, messages, { temperature, maxTokens }) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${def.url}/chat/completions`, {
      method: 'POST',
      signal: ctl.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env(def.key)}`,
        ...(def.headers || {}),
      },
      body: JSON.stringify({ model: modelo, messages, temperature, max_tokens: maxTokens }),
    });
    if (!res.ok) {
      const cuerpo = (await res.text().catch(() => '')).slice(0, 300);
      const err = new Error(`HTTP ${res.status} ${cuerpo}`);
      err.status = res.status;
      err.retryAfter = Number(res.headers.get('retry-after')) || 0;
      throw err;
    }
    const json = await res.json();
    const texto = quitarPensamiento(json.choices?.[0]?.message?.content);
    if (!texto) throw new Error('Respuesta vacía');
    return texto;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('Tiempo de espera agotado');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

export async function completar(messages, { vision = false, temperature = 0.7, maxTokens = 2000 } = {}) {
  const activos = proveedoresActivos();
  if (!activos.length) {
    throw new Error('Sin API keys: agrega al menos GROQ_API_KEY (u otra) en el .env');
  }

  const fallos = [];
  for (const id of activos) {
    const def = DEFS[id];
    const hasta = pausados.get(id) || 0;
    if (hasta > Date.now()) { fallos.push(`${def.nombre}: en pausa por límite`); continue; }

    const modelos = lista(vision ? def.vision : def.modelos);
    if (!modelos.length) continue;

    for (const modelo of modelos) {
      try {
        const texto = await llamar(def, modelo, messages, { temperature, maxTokens });
        return { texto, proveedor: def.nombre, modelo };
      } catch (e) {
        fallos.push(`${def.nombre}/${modelo}: ${e.message}`.slice(0, 160));
        if (e.status === 429) {
          pausados.set(id, Date.now() + Math.max(e.retryAfter, 30) * 1000);
          break;
        }
        if (e.status === 401 || e.status === 403) {
          pausados.set(id, Date.now() + 10 * 60_000);
          break;
        }
      }
    }
  }
  console.error('[IA] Todos los proveedores fallaron:\n  ' + fallos.join('\n  '));
  throw new Error('Todos los proveedores de IA fallaron');
}

export async function transcribirAudio(bufferMp3, idioma) {
  const key = env('GROQ_API_KEY');
  if (!key) throw new Error('La transcripción necesita GROQ_API_KEY en el .env');
  const form = new FormData();
  form.append('file', new Blob([bufferMp3], { type: 'audio/mpeg' }), 'audio.mp3');
  form.append('model', env('WHISPER_MODEL', 'whisper-large-v3-turbo'));
  form.append('response_format', 'text');
  if (idioma) form.append('language', idioma);

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 120_000);
  try {
    const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST', signal: ctl.signal, headers: { Authorization: `Bearer ${key}` }, body: form,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} ${(await res.text().catch(() => '')).slice(0, 200)}`);
    return (await res.text()).trim();
  } finally {
    clearTimeout(timer);
  }
}

export async function generarImagen(prompt, { ancho = 1024, alto = 1024 } = {}) {
  const modelos = lista(env('IMAGEN_MODELOS', 'flux,turbo'));
  let ultimo;
  for (const modelo of modelos) {
    const seed = Math.floor(Math.random() * 1e9);
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}` +
      `?width=${ancho}&height=${alto}&nologo=true&private=true&model=${modelo}&seed=${seed}`;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 90_000);
    try {
      const res = await fetch(url, { signal: ctl.signal });
      const tipo = res.headers.get('content-type') || '';
      if (!res.ok || !tipo.startsWith('image/')) throw new Error(`HTTP ${res.status} ${tipo}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 2000) throw new Error('Imagen vacía');
      return buf;
    } catch (e) {
      ultimo = e.name === 'AbortError' ? new Error('Tiempo agotado') : e;
    } finally {
      clearTimeout(timer);
    }
  }
  throw ultimo || new Error('No se pudo generar la imagen');
}
