import { convertirGifAMp4 } from './convertirGif.js';
import { descargarImagen } from './descargarImagen.js';
import { fetchSeguro } from './http.js';

const TIMEOUT_API_MS = 7000;
const TIMEOUT_IMG_MS = 10000;
const TIMEOUT_GIF_MS = 12000;
const MAX_INTENTOS = 4;

export async function fetchConTimeout(url, headers = {}, timeoutMs = TIMEOUT_API_MS) {
  return fetchSeguro(url, {
    timeoutMs,
    headers: { Accept: 'application/json', ...headers },
  });
}

function resolverUrl(fuente) {
  return typeof fuente.url === 'function' ? fuente.url() : fuente.url;
}

function resolverHeaders(fuente) {
  return typeof fuente.headers === 'function' ? fuente.headers() : (fuente.headers || {});
}

function elegirAlAzar(lista, excluir = []) {
  const disponibles = lista.filter((f) => !excluir.includes(f.nombre));
  if (disponibles.length === 0) return null;
  return disponibles[Math.floor(Math.random() * disponibles.length)];
}

async function pedirUrlDeFuente(fuente) {
  const url = resolverUrl(fuente);
  const headers = resolverHeaders(fuente);
  const res = await fetchConTimeout(url, headers, TIMEOUT_API_MS);

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`status ${res.status} — ${body.slice(0, 120)}`);
  }

  const data = await res.json();
  const valor = fuente.extraer(data);
  if (!valor) throw new Error('extraer() vacío');

  let tipo = fuente.tipo || 'imagen';
  const low = String(valor).toLowerCase().split('?')[0];
  if (/\.(mp4|webm|mov|m4v)(\b|$)/.test(low)) {
    tipo = 'video';
  } else if (/\.(gif)(\b|$)/.test(low)) {
    tipo = 'gif';
  }

  return { valor, tipo, fuente: fuente.nombre };
}

export async function consultarYDescargar(fuentes) {
  if (!fuentes?.length) return { ok: false, motivo: 'sin_fuentes' };

  const fallidas = [];
  const max = Math.min(MAX_INTENTOS, fuentes.length);

  for (let i = 0; i < max; i++) {
    const fuente = fuentes.find((f) => !fallidas.includes(f.nombre)) || elegirAlAzar(fuentes, fallidas);
    if (!fuente) break;

    try {
      const meta = await pedirUrlDeFuente(fuente);

      if (meta.tipo === 'video') {
        const res = await fetchSeguro(meta.valor, {
          timeoutMs: TIMEOUT_GIF_MS,
          headers: {
            Accept: 'video/mp4,video/*,*/*',
            'User-Agent': 'NyxBot/2.0',
          },
        });
        if (!res.ok) throw new Error(`video status ${res.status}`);
        const videoBuffer = Buffer.from(await res.arrayBuffer());
        if (!videoBuffer.length) throw new Error('video vacío');
        return {
          ok: true,
          tipo: 'video',
          buffer: videoBuffer,
          fuente: meta.fuente,
        };
      }

      if (meta.tipo === 'gif') {
        const res = await fetchSeguro(meta.valor, {
          timeoutMs: TIMEOUT_GIF_MS,
          headers: {
            Accept: 'image/gif,image/*,*/*',
            'User-Agent': 'NyxBot/2.0',
          },
        });
        if (!res.ok) throw new Error(`gif status ${res.status}`);
        const gifBuffer = Buffer.from(await res.arrayBuffer());
        if (!gifBuffer.length) throw new Error('gif vacío');
        return {
          ok: true,
          tipo: 'gif',
          buffer: gifBuffer,
          fuente: meta.fuente,
        };
      }

      const buffer = await descargarImagen(meta.valor, TIMEOUT_IMG_MS);
      if (!buffer) throw new Error(`no se pudo descargar ${meta.valor.slice(0, 80)}`);

      return {
        ok: true,
        tipo: 'imagen',
        buffer,
        fuente: meta.fuente,
      };
    } catch (error) {
      console.error(`⚠️ Falló "${fuente.nombre}":`, error.message);
      fallidas.push(fuente.nombre);
    }
  }

  return { ok: false, motivo: 'todas_las_fuentes_fallaron' };
}

export async function consultarFuentes(fuentes) {
  if (!fuentes || fuentes.length === 0) {
    return { ok: false, motivo: 'sin_fuentes' };
  }
  const fallidas = [];
  for (let intento = 0; intento < fuentes.length; intento++) {
    const fuente = elegirAlAzar(fuentes, fallidas);
    if (!fuente) break;
    try {
      const meta = await pedirUrlDeFuente(fuente);
      return { ok: true, valor: meta.valor, fuente: meta.fuente, tipo: meta.tipo };
    } catch (error) {
      console.error(`⚠️ Falló la fuente "${fuente.nombre}":`, error.message);
      fallidas.push(fuente.nombre);
    }
  }
  return { ok: false, motivo: 'todas_las_fuentes_fallaron' };
}

export async function enviarImagenDeCategoria(sock, msg, from, fuentes, nombreCategoria) {
  const resultado = await consultarYDescargar(fuentes);

  if (!resultado.ok) {
    return sock.sendMessage(
      from,
      {
        text:
          `┏━━━⟪ ⚠️ 『 *ＥＲＲＯＲ* 』 ⟫━━━┓\n` +
          `┃\n` +
          `┃ 😵 Ninguna fuente de "${nombreCategoria}"\n` +
          `┃    respondió a tiempo.\n` +
          `┃ 🔁 Intenta de nuevo.\n` +
          `┃\n` +
          `┗━━━━━━━━━━━━━━━━━━┛`,
      },
      { quoted: msg }
    );
  }

  const caption = `🎴 ${nombreCategoria}  ·  ${resultado.fuente}`;

  try {
    if (resultado.tipo === 'video') {
      return await sock.sendMessage(
        from,
        { video: resultado.buffer, gifPlayback: true, caption },
        { quoted: msg }
      );
    }

    if (resultado.tipo === 'video') {
  return await sock.sendMessage(
    from,
    { video: resultado.buffer, caption, mimetype: 'video/mp4' },
    { quoted: msg }
  );
}

    if (resultado.tipo === 'gif') {
      const mp4Buffer = await convertirGifAMp4(resultado.buffer);
      return await sock.sendMessage(
        from,
        { video: mp4Buffer, gifPlayback: true, caption },
        { quoted: msg }
      );
    }

    return await sock.sendMessage(
      from,
      { image: resultado.buffer, caption },
      { quoted: msg }
    );
  } catch (err) {
    console.error(`❌ Error enviando "${nombreCategoria}":`, err.message);
    return sock.sendMessage(
      from,
      {
        text:
          `┏━━━⟪ ⚠️ 『 *ＥＲＲＯＲ* 』 ⟫━━━┓\n` +
          `┃\n` +
          `┃ No pude enviar la imagen.\n` +
          `┃ 🔁 Prueba otra vez.\n` +
          `┃\n` +
          `┗━━━━━━━━━━━━━━━━━━┛`,
      },
      { quoted: msg }
    );
  }
}
