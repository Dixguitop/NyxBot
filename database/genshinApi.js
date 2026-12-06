import { fetchSeguro } from '../utils/http.js';

const BASE_URL = 'https://genshin.jmp.blue';
const TIMEOUT_MS = 6000;

const SLUGS_MANUALES = {
  'Kamisato Ayaka': 'kamisato-ayaka',
  'Kamisato Ayato': 'kamisato-ayato',
  'Kaedehara Kazuha': 'kaedehara-kazuha',
  'Sangonomiya Kokomi': 'sangonomiya-kokomi',
  'Arataki Itto': 'arataki-itto',
  'Kujou Sara': 'kujou-sara',
  'Shikanoin Heizou': 'shikanoin-heizou',
  'Kuki Shinobu': 'kuki-shinobu',
  'Raiden Shogun': 'raiden-shogun',
  'Yae Miko': 'yae-miko',
  'Hu Tao': 'hu-tao',
  'Yun Jin': 'yun-jin',
};

function slugificar(nombre) {
  if (SLUGS_MANUALES[nombre]) return SLUGS_MANUALES[nombre];
  return nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['".]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export async function buscarImagenPersonajeGenshin(nombre) {
  if (!nombre) return null;

  const slug = slugificar(nombre);

  try {
    const url = `${BASE_URL}/characters/${slug}/card`;
    const res = await fetchSeguro(url, { timeoutMs: TIMEOUT_MS });
    if (!res.ok) return null;
    return url;
  } catch {
    return null;
  }
}
