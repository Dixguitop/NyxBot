import { fetchSeguro } from '../utils/http.js';

const BASE_URL = 'https://wuwa-api.vercel.app/api/characters';
const TIMEOUT_MS = 6000;

function extraerUrlImagen(data) {
  if (!data) return null;
  const candidatos = [
    data.icon,
    data.image,
    data.portrait,
    data.avatar,
    data.img,
    data.data?.icon,
    data.data?.image,
  ];
  return candidatos.find((v) => typeof v === 'string' && v.startsWith('http')) || null;
}

export async function buscarImagenPersonajeWuwa(nombre) {
  if (!nombre) return null;


  try {
    const slug = encodeURIComponent(nombre);
    const res = await fetchSeguro(`${BASE_URL}/${slug}`, { timeoutMs: TIMEOUT_MS });
    if (!res.ok) return null;

    const data = await res.json();
    return extraerUrlImagen(data);
  } catch {
    return null;
  }
}
