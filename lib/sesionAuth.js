import fs from 'fs';
import path from 'path';
import { anotar } from './diagnostico.js';

const esJSONValido = (ruta) => {
  try {
    JSON.parse(fs.readFileSync(ruta, 'utf-8'));
    return true;
  } catch {
    return false;
  }
};

export function prepararAuth(carpeta) {
  const creds = path.join(carpeta, 'creds.json');
  const respaldo = path.join(carpeta, 'creds.json.bak');
  try {
    if (fs.existsSync(creds) && !esJSONValido(creds)) {
      if (fs.existsSync(respaldo) && esJSONValido(respaldo)) {
        fs.copyFileSync(respaldo, creds);
        anotar('creds.json estaba dañado: restaurado desde creds.json.bak (no hace falta vincular)');
        console.warn('♻️ creds.json estaba dañado: se restauró desde el respaldo.');
        return 'restaurado';
      }
      anotar('creds.json dañado y sin respaldo válido: habrá que vincular de nuevo');
      return 'corrupto';
    }
  } catch (err) {
    anotar(`prepararAuth falló: ${err.message}`);
  }
  return 'ok';
}

function respaldarCreds(carpeta) {
  const creds = path.join(carpeta, 'creds.json');
  const respaldo = path.join(carpeta, 'creds.json.bak');
  try {
    if (!fs.existsSync(creds) || !esJSONValido(creds)) return;
    const tmp = respaldo + '.tmp';
    fs.copyFileSync(creds, tmp);
    fs.renameSync(tmp, respaldo);
  } catch (err) {
    anotar(`No se pudo respaldar creds.json: ${err.message}`);
  }
}

export function crearGuardadoSeguro(saveCreds, carpeta) {
  let timer = null;
  return async () => {
    await saveCreds();
    clearTimeout(timer);
    timer = setTimeout(() => respaldarCreds(carpeta), 1500);
    timer.unref?.();
  };
}

const PATRONES_SESION = [/^session-/, /^sender-key-/];

export function curarSesiones(carpeta) {
  let borrados = 0;
  try {
    for (const archivo of fs.readdirSync(carpeta)) {
      if (PATRONES_SESION.some((p) => p.test(archivo))) {
        fs.rmSync(path.join(carpeta, archivo), { force: true });
        borrados++;
      }
    }
  } catch (err) {
    anotar(`curarSesiones falló: ${err.message}`);
  }
  anotar(`Sesiones de cifrado limpiadas: ${borrados} archivos (creds.json intacto)`);
  return borrados;
}
