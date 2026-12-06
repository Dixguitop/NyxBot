import { anotar } from './diagnostico.js';

const REVISION_MS = 30_000;
const SIN_TRAFICO_MS = 150_000;
const FALLOS_PARA_CURAR = 6;
const VENTANA_FALLOS_MS = 3 * 60_000;
const CIPHERTEXT = 2;

const esFalloDeCifrado = (m) =>
  !m?.message && (m?.messageStubType === CIPHERTEXT || m?.messageStubType === 'CIPHERTEXT');

export function vigilar(sock, { nombre = 'bot', alZombie, alFalloCifrado }) {
  let abierto = false;
  let ultimoTrafico = Date.now();
  let ultimaRevision = Date.now();
  let fallos = [];

  const tocar = () => {
    ultimoTrafico = Date.now();
  };

  sock.ws?.on?.('message', tocar);

  sock.ev.on('connection.update', ({ connection }) => {
    tocar();
    if (connection === 'open') abierto = true;
    if (connection === 'close') abierto = false;
  });

  sock.ev.on('messages.upsert', ({ messages }) => {
    tocar();
    for (const m of messages || []) {
      if (m?.message) {
        fallos = [];
      } else if (esFalloDeCifrado(m)) {
        const ahora = Date.now();
        fallos = fallos.filter((t) => ahora - t < VENTANA_FALLOS_MS);
        fallos.push(ahora);
        if (fallos.length === 1 || fallos.length === FALLOS_PARA_CURAR) {
          anotar(`${nombre}: mensaje sin descifrar (${fallos.length} seguidos). Motivo: ${m.messageStubParameters?.[0] ?? '?'}`);
        }
        if (fallos.length >= FALLOS_PARA_CURAR) {
          fallos = [];
          alFalloCifrado?.();
        }
      }
    }
  });

  const intervalo = setInterval(() => {
    const ahora = Date.now();
    const pasado = ahora - ultimaRevision;
    ultimaRevision = ahora;

    if (pasado > REVISION_MS * 3) {
      anotar(`${nombre}: el proceso estuvo congelado ~${Math.round(pasado / 1000)} s (Android en reposo/ahorro de batería)`);
      ultimoTrafico = ahora;
      return;
    }

    if (abierto && ahora - ultimoTrafico > SIN_TRAFICO_MS) {
      anotar(`${nombre}: conexión abierta pero sin tráfico hace ${Math.round((ahora - ultimoTrafico) / 1000)} s (zombi)`);
      ultimoTrafico = ahora;
      alZombie?.();
    }
  }, REVISION_MS);
  intervalo.unref?.();

  return { detener: () => clearInterval(intervalo) };
}
