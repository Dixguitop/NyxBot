import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CARPETA_DATA = path.join(__dirname, '..', 'data');
const RUTA_ARCHIVO = path.join(CARPETA_DATA, 'ignorados.json');

function asegurarArchivo() {
  if (!fs.existsSync(CARPETA_DATA)) {
    fs.mkdirSync(CARPETA_DATA, { recursive: true });
  }
  if (!fs.existsSync(RUTA_ARCHIVO)) {
    fs.writeFileSync(RUTA_ARCHIVO, JSON.stringify({}, null, 2));
  }
}

function leerDatos() {
  asegurarArchivo();
  try {
    const raw = fs.readFileSync(RUTA_ARCHIVO, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('[ignorados.js] Error leyendo el archivo, se reinicia vacío:', err.message);
    return {};
  }
}

function guardarDatos(datos) {
  asegurarArchivo();
  fs.writeFileSync(RUTA_ARCHIVO, JSON.stringify(datos, null, 2));
}

export function obtenerIgnorados(grupoId) {
  const datos = leerDatos();
  return datos[grupoId] || [];
}

export function estaIgnorado(grupoId, usuarioJid) {
  return obtenerIgnorados(grupoId).includes(usuarioJid);
}

export function ignorarUsuario(grupoId, usuarioJid) {
  const datos = leerDatos();
  if (!datos[grupoId]) datos[grupoId] = [];

  if (datos[grupoId].includes(usuarioJid)) return false;

  datos[grupoId].push(usuarioJid);
  guardarDatos(datos);
  return true;
}

export function designorarUsuario(grupoId, usuarioJid) {
  const datos = leerDatos();
  if (!datos[grupoId] || !datos[grupoId].includes(usuarioJid)) return false;

  datos[grupoId] = datos[grupoId].filter((jid) => jid !== usuarioJid);
  if (datos[grupoId].length === 0) delete datos[grupoId];

  guardarDatos(datos);
  return true;
}

export function filtrarIgnorados(grupoId, listaJids) {
  const ignorados = obtenerIgnorados(grupoId);
  return listaJids.filter((jid) => !ignorados.includes(jid));
}