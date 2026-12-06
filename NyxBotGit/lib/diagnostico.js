import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pino from 'pino';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CARPETA = path.resolve(__dirname, '../logs');
const ARCHIVO_ESTADO = path.join(CARPETA, 'estado.log');
const ARCHIVO_BAILEYS = path.join(CARPETA, 'baileys.log');
const MAX_BYTES = 1_000_000;

try {
  fs.mkdirSync(CARPETA, { recursive: true });
} catch {}

function rotarSiHaceFalta(ruta) {
  try {
    if (fs.existsSync(ruta) && fs.statSync(ruta).size > MAX_BYTES) {
      fs.renameSync(ruta, ruta + '.old');
    }
  } catch {}
}

rotarSiHaceFalta(ARCHIVO_ESTADO);
rotarSiHaceFalta(ARCHIVO_BAILEYS);

let escrituras = 0;

export function anotar(texto) {
  try {
    if (++escrituras % 200 === 0) rotarSiHaceFalta(ARCHIVO_ESTADO);
    fs.appendFileSync(ARCHIVO_ESTADO, `[${new Date().toISOString()}] ${texto}\n`);
  } catch {}
}

export function crearLogger() {
  const nivel = process.env.LOG_LEVEL || 'warn';
  try {
    const archivo = pino.destination({ dest: ARCHIVO_BAILEYS, sync: false, mkdir: true });
    return pino(
      { level: nivel },
      pino.multistream([
        { level: nivel, stream: archivo },
        { level: 'fatal', stream: process.stdout },
      ])
    );
  } catch (err) {
    console.error('⚠️ No se pudo abrir logs/baileys.log:', err.message);
    return pino({ level: 'error' });
  }
}
