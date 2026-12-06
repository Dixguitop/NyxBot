import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestWaWebVersion,
  makeCacheableSignalKeyStore,
} from '@whiskeysockets/baileys';

import qrcodeTerminal from 'qrcode-terminal';
import logger from './logger.js';
import { elegirMetodoVinculacion, mostrarCodigoVinculacion, mostrarConexion, estado } from './consola/index.js';
import { groupCache, engancharGroupCache } from './groupCache.js';
import { anotar } from './diagnostico.js';
import { prepararAuth, crearGuardadoSeguro, curarSesiones } from './sesionAuth.js';
import { vigilar } from './watchdog.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const SALIDA_SESION_CERRADA = 2;
export const SALIDA_INSTANCIA_DUPLICADA = 3;

const ARCHIVO_VERSION = path.resolve(__dirname, '../data/wa-version.json');
const TIEMPO_VERSION_MS = 8_000;
const TIEMPO_ABRIR_MS = 90_000;
const ESPERA_REEMPLAZO_MS = 45_000;
const VENTANA_REEMPLAZO_MS = 10 * 60_000;
const ENFRIAMIENTO_CURA_MS = 30 * 60_000;

const bots = new Map();

function conTiempoLimite(promesa, ms) {
  let timer;
  const limite = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`tiempo agotado (${ms / 1000}s)`)), ms);
  });
  return Promise.race([promesa, limite]).finally(() => clearTimeout(timer));
}

async function obtenerVersion() {
  try {
    const r = await conTiempoLimite(fetchLatestWaWebVersion(), TIEMPO_VERSION_MS);
    if (r?.version && r.isLatest !== false) {
      try {
        fs.mkdirSync(path.dirname(ARCHIVO_VERSION), { recursive: true });
        fs.writeFileSync(ARCHIVO_VERSION, JSON.stringify(r.version));
      } catch {}
      return r.version;
    }
    if (r?.error) anotar(`Versión de WhatsApp Web: respuesta con error (${r.error?.message || r.error})`);
  } catch (err) {
    anotar(`Versión de WhatsApp Web: no se pudo consultar (${err.message})`);
  }
  try {
    const guardada = JSON.parse(fs.readFileSync(ARCHIVO_VERSION, 'utf-8'));
    if (Array.isArray(guardada) && guardada.length === 3) return guardada;
  } catch {}
  return undefined;
}

function programarReconexion(ctl, onSocket, options, etiqueta, esperaFijaMs = null) {
  if (ctl.esperando) return;
  ctl.intento += 1;
  const espera = esperaFijaMs ?? Math.min(3000 * ctl.intento, 30_000);
  anotar(`${etiqueta}: reconectando en ${Math.round(espera / 1000)} s (intento ${ctl.intento})`);
  ctl.esperando = setTimeout(async () => {
    ctl.esperando = null;
    try {
      await startBot(onSocket, options);
    } catch (e) {
      console.error('❌ Fallo al reconectar:', e?.message || e);
      anotar(`${etiqueta}: fallo al reconectar (${e?.message || e})`);
      programarReconexion(ctl, onSocket, options, etiqueta);
    }
  }, espera);
}

export async function startBot(onSocket, options = {}) {
  const {
    authFolder = path.resolve(__dirname, '../auth'),
    isSubBot = false,
    onQR = null,
    onPairingCode = null,
    onOpen = null,
    onClose = null,
  } = options;

  let { usePairingCode, phoneNumber = null } = options;
  const etiqueta = isSubBot ? `subbot ${path.basename(authFolder)}` : 'bot principal';

  let ctl = bots.get(authFolder);
  if (!ctl) {
    ctl = { sock: null, gen: 0, intento: 0, esperando: null, ultimaCura: 0, curarAlCerrar: false, reemplazos: [] };
    bots.set(authFolder, ctl);
  }
  const miGen = ++ctl.gen;
  if (ctl.esperando) {
    clearTimeout(ctl.esperando);
    ctl.esperando = null;
  }
  if (ctl.sock) {
    try { ctl.sock.end(undefined); } catch {}
    ctl.sock = null;
  }

  prepararAuth(authFolder);
  const { state, saveCreds } = await useMultiFileAuthState(authFolder);
  const guardarCreds = crearGuardadoSeguro(saveCreds, authFolder);
  const version = await obtenerVersion();
  if (miGen !== ctl.gen) return null;

  if (!isSubBot && !onQR && !onPairingCode && usePairingCode === undefined && !state.creds.registered) {
    const eleccion = await elegirMetodoVinculacion();
    usePairingCode = eleccion.usePairingCode;
    phoneNumber = eleccion.phoneNumber;
    if (miGen !== ctl.gen) return null;
  }

  const sock = makeWASocket({
    ...(version ? { version } : {}),
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    logger,
    printQRInTerminal: false,
    syncFullHistory: false,
    markOnlineOnConnect: false,
    cachedGroupMetadata: async (jid) => groupCache.get(jid),
    shouldSyncHistoryMessage: () => false,
    generateHighQualityLinkPreview: false,
  });
  ctl.sock = sock;

  engancharGroupCache(sock);
  sock.isSubBot = isSubBot;

  let hasConnected = false;
  let qrSent = false;

  if (usePairingCode && phoneNumber && !state.creds.registered) {
    setTimeout(async () => {
      if (miGen !== ctl.gen) return;
      try {
        const code = await sock.requestPairingCode(phoneNumber.replace(/\D/g, ''));
        if (onPairingCode) onPairingCode(code);
        else mostrarCodigoVinculacion(code);
      } catch (err) {
        estado.error(`No se pudo generar el codigo de emparejamiento: ${err?.message || err}`);
      }
    }, 3000);
  }

  sock.ev.on('creds.update', guardarCreds);

  let temporizadorAbrir = null;
  if (state.creds.registered) {
    temporizadorAbrir = setTimeout(() => {
      if (miGen !== ctl.gen || hasConnected) return;
      anotar(`${etiqueta}: no llegó a abrir conexión en ${TIEMPO_ABRIR_MS / 1000} s, se reinicia el socket`);
      estado.aviso('La conexión no abrió a tiempo, reintentando...');
      sock.end(new Error('timeout abriendo la conexión'));
    }, TIEMPO_ABRIR_MS);
  }

  const guardian = vigilar(sock, {
    nombre: etiqueta,
    alZombie: () => {
      if (miGen !== ctl.gen) return;
      estado.aviso('Sin datos de WhatsApp desde hace rato: reiniciando la conexión...');
      sock.end(new Error('watchdog: conexión sin tráfico'));
    },
    alFalloCifrado: () => {
      if (miGen !== ctl.gen) return;
      const ahora = Date.now();
      if (ahora - ctl.ultimaCura < ENFRIAMIENTO_CURA_MS) {
        anotar(`${etiqueta}: mensajes sin descifrar, pero la limpieza de sesiones ya se hizo hace poco (en espera)`);
        return;
      }
      ctl.ultimaCura = ahora;
      ctl.curarAlCerrar = true;
      estado.aviso('Llegan mensajes que no se pueden descifrar: limpio las sesiones de cifrado (sin desvincular) y reconecto...');
      anotar(`${etiqueta}: autocuración de sesiones de cifrado`);
      sock.end(new Error('autocuración: sesiones de cifrado'));
    },
  });

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (miGen !== ctl.gen) {
      if (connection === 'close') {
        clearTimeout(temporizadorAbrir);
        guardian.detener();
      }
      return;
    }

    if (qr && !usePairingCode) {
      if (!qrSent) {
        qrSent = true;
        if (onQR) {
          onQR(qr);
        } else {
          estado.info('Escanea este codigo QR con tu WhatsApp:');
          qrcodeTerminal.generate(qr, { small: true });
        }
      }
    }

    if (connection === 'close') {
      clearTimeout(temporizadorAbrir);
      guardian.detener();

      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const motivo = lastDisconnect?.error?.message;

      estado.aviso(`Conexion cerrada${isSubBot ? ' (subbot)' : ''}. Codigo: ${statusCode} - ${motivo}`);
      anotar(`${etiqueta}: conexión cerrada. Código ${statusCode} - ${motivo}`);

      if (isSubBot && !hasConnected) {
        if (onClose) onClose(statusCode, false);
        return;
      }

      if (statusCode === DisconnectReason.loggedOut) {
        if (onClose) onClose(statusCode, false);
        if (!isSubBot) {
          console.error('');
          estado.error('WhatsApp cerró esta sesión (desvinculada o inválida).');
          estado.error('Borra la carpeta auth/ y vuelve a iniciar para vincular otra vez.');
          anotar('Sesión cerrada por WhatsApp (401): el proceso termina con código 2');
          setTimeout(() => process.exit(SALIDA_SESION_CERRADA), 500);
        }
        return;
      }

      if (statusCode === DisconnectReason.connectionReplaced) {
        if (isSubBot) {
          if (onClose) onClose(statusCode, false);
          return;
        }
        const ahora = Date.now();
        ctl.reemplazos = ctl.reemplazos.filter((t) => ahora - t < VENTANA_REEMPLAZO_MS);
        ctl.reemplazos.push(ahora);
        console.error('');
        estado.error('Otra instancia está usando ESTA MISMA sesión de WhatsApp (código 440).');
        estado.error('Suele ser un segundo "node index.js" olvidado (otra sesión de tmux o Termux).');
        anotar(`Código 440 (sesión en uso por otra instancia), aviso #${ctl.reemplazos.length}`);
        if (ctl.reemplazos.length >= 2) {
          estado.error('Ocurrió dos veces seguidas: cierro este proceso para no pelear con el otro.');
          anotar('440 repetido: el proceso termina con código 3');
          setTimeout(() => process.exit(SALIDA_INSTANCIA_DUPLICADA), 500);
          return;
        }
        if (onClose) onClose(statusCode, true);
        estado.aviso(`Reintento una vez en ${ESPERA_REEMPLAZO_MS / 1000} s...`);
        programarReconexion(ctl, onSocket, options, etiqueta, ESPERA_REEMPLAZO_MS);
        return;
      }

      if (ctl.curarAlCerrar) {
        ctl.curarAlCerrar = false;
        const n = curarSesiones(authFolder);
        estado.info(`Sesiones de cifrado limpiadas (${n} archivos). La vinculación sigue intacta.`);
      }
      if (onClose) onClose(statusCode, true);
      programarReconexion(ctl, onSocket, options, etiqueta);
    } else if (connection === 'open') {
      hasConnected = true;
      ctl.intento = 0;
      clearTimeout(temporizadorAbrir);
      anotar(`${etiqueta}: conectado`);
      if (isSubBot) {
        estado.ok('Sub bot conectado correctamente a WhatsApp.');
      } else {
        mostrarConexion({
          nombre: sock.user?.name,
          numero: sock.user?.id?.split('@')[0]?.split(':')[0],
        });
      }
      if (onOpen) onOpen(sock);
    }
  });

  if (onSocket) onSocket(sock);

  return sock;
}
