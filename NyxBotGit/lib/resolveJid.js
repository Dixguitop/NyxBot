import path from 'path';
import { fileURLToPath } from 'url';
import { obtenerJSON, marcarCambio } from './jsonStore.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CACHE_PATH = path.join(__dirname, '..', 'database', 'lidCache.json');

export async function resolverId(sock, jid) {
  if (!jid) return jid;

  const limpio = jid.replace(/:\d+@/, '@');

  if (!limpio.endsWith('@lid')) return limpio;

  const cache = obtenerJSON(CACHE_PATH, {});
  if (cache[limpio]) return cache[limpio];

  try {
    const pn = await sock?.signalRepository?.lidMapping?.getPNForLID(limpio);
    if (pn) {
      const resultado = (pn.includes('@') ? pn : `${pn}@s.whatsapp.net`).replace(/:\d+@/, '@');
      cache[limpio] = resultado;
      marcarCambio(CACHE_PATH);
      return resultado;
    }
  } catch (err) {
    console.error('[resolverId] No se pudo resolver LID → PN:', err);
  }

  return limpio;
}
