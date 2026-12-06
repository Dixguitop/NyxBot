import http from 'node:http';
import https from 'node:https';

const TIMEOUT_POR_DEFECTO_MS = 8000;

const CODIGOS_DE_RED = new Set([
  'UND_ERR_CONNECT_TIMEOUT',
  'UND_ERR_HEADERS_TIMEOUT',
  'UND_ERR_BODY_TIMEOUT',
  'UND_ERR_SOCKET',
  'ECONNRESET',
  'ECONNREFUSED',
  'ETIMEDOUT',
  'ENOTFOUND',
  'EAI_AGAIN',
  'ENETUNREACH',
  'EHOSTUNREACH',
  'EPIPE',
]);

const STATUS_SIN_CUERPO = new Set([101, 204, 205, 304]);
const STATUS_REDIRECCION = new Set([301, 302, 303, 307, 308]);

export function codigoDeError(err) {
  let actual = err;
  for (let i = 0; i < 5 && actual; i++) {
    if (actual.code) return actual.code;
    actual = actual.cause;
  }
  return null;
}

function esErrorDeRed(err) {
  if (err?.name === 'AbortError' || err?.name === 'TimeoutError') return true;
  const codigo = codigoDeError(err);
  if (codigo && CODIGOS_DE_RED.has(codigo)) return true;
  return err instanceof TypeError && err.message === 'fetch failed';
}

export function describirError(err) {
  const codigo = codigoDeError(err);
  return codigo ? `${err.message} (${codigo})` : String(err?.message || err);
}

function combinarSignals(signalUsuario, timeoutMs) {
  const timeout = AbortSignal.timeout(timeoutMs);
  return signalUsuario ? AbortSignal.any([signalUsuario, timeout]) : timeout;
}

function fetchNativo(url, init, timeoutMs) {
  return fetch(url, { ...init, signal: combinarSignals(init.signal, timeoutMs) });
}

function peticionIPv4(url, init, timeoutMs, redirecciones = 5) {
  return new Promise((resolve, reject) => {
    const destino = new URL(url);
    const modulo = destino.protocol === 'http:' ? http : https;
    const metodo = (init.method || 'GET').toUpperCase();
    const cuerpo = init.body == null ? null : Buffer.from(init.body);

    const headers = { 'User-Agent': 'node', ...(init.headers || {}) };
    if (cuerpo) headers['Content-Length'] = cuerpo.length;

    const req = modulo.request(
      destino,
      { method: metodo, headers, family: 4, timeout: timeoutMs },
      (res) => {
        const status = res.statusCode;

        if (STATUS_REDIRECCION.has(status) && res.headers.location && redirecciones > 0) {
          res.resume();
          const siguiente = new URL(res.headers.location, destino).toString();
          const aGet = status === 303 || ((status === 301 || status === 302) && metodo === 'POST');
          const nuevoInit = aGet ? { ...init, method: 'GET', body: undefined } : init;
          return resolve(peticionIPv4(siguiente, nuevoInit, timeoutMs, redirecciones - 1));
        }

        const trozos = [];
        res.on('data', (t) => trozos.push(t));
        res.on('error', reject);
        res.on('end', () => {
          const respHeaders = new Headers();
          for (const [k, v] of Object.entries(res.headers)) {
            if (Array.isArray(v)) v.forEach((x) => respHeaders.append(k, x));
            else if (v != null) respHeaders.set(k, v);
          }
          const buffer = Buffer.concat(trozos);
          resolve(
            new Response(STATUS_SIN_CUERPO.has(status) ? null : buffer, {
              status,
              statusText: res.statusMessage,
              headers: respHeaders,
            })
          );
        });
      }
    );

    req.on('timeout', () => {
      req.destroy(Object.assign(new Error('timeout de conexión'), { code: 'ETIMEDOUT' }));
    });
    req.on('error', reject);
    if (cuerpo) req.write(cuerpo);
    req.end();
  });
}

export async function fetchSeguro(url, options = {}) {
  const { timeoutMs = TIMEOUT_POR_DEFECTO_MS, ...init } = options;

  try {
    return await fetchNativo(url, init, timeoutMs);
  } catch (err) {
    if (!esErrorDeRed(err)) throw err;
    console.warn(`[http] fetch nativo falló (${describirError(err)}) → reintentando por IPv4: ${url}`);
  }

  return peticionIPv4(url, init, timeoutMs);
}
