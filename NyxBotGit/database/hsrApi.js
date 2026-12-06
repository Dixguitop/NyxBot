import { fetchSeguro } from '../utils/http.js';

const BASE_URL = 'https://hsr-api.vercel.app/api/v1/characters';
const TIMEOUT_MS = 6000;

function extraerUrlImagen(data) {
  if (!data) return null;
  const item = Array.isArray(data) ? data[0] : data;
  if (!item) return null;

  const candidatos = [
    item.image,
    item.icon,
    item.portrait,
    item.avatar,
    item.img,
    item.imageUrl,
    item.data?.image,
    item.data?.icon,
  ];
  return candidatos.find((v) => typeof v === 'string' && v.startsWith('http')) || null;
}

export async function buscarImagenPersonajeHsr(nombre) {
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
