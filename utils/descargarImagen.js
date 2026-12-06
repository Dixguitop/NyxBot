import { fetchSeguro, describirError } from './http.js';

const UA_NAVEGADOR =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

export async function descargarImagen(url, timeoutMs = 10000) {
  if (!url) return null;
  try {
    const res = await fetchSeguro(url, {
      timeoutMs,
      headers: {
        'User-Agent': UA_NAVEGADOR,
        Accept: 'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8,*/*;q=0.5',
        Referer: new URL(url).origin + '/',
      },
    });
    if (!res.ok) {
      console.warn(`[descargarImagen] status ${res.status} en ${url}`);
      return null;
    }
    const buffer = Buffer.from(await res.arrayBuffer());
    return buffer.length > 0 ? buffer : null;
  } catch (err) {
    console.warn(`[descargarImagen] falló ${url}: ${describirError(err)}`);
    return null;
  }
}

export async function imagenParaEnviar(url) {
  return descargarImagen(url);
}
