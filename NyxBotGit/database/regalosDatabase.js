import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'regalos.json');

export const TIEMPO_LIMITE_MS = 10 * 60 * 1000;

function cargarDB() {
  if (!fs.existsSync(DB_PATH)) return {};
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
  } catch {
    return {};
  }
}

function guardarDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

export function crearRegalo(receptorId, regalo) {
  const db = cargarDB();
  db[receptorId] = { ...regalo, creadoEn: Date.now() };
  guardarDB(db);
}

export function obtenerRegalo(receptorId) {
  const db = cargarDB();
  return db[receptorId] || null;
}

export function eliminarRegalo(receptorId) {
  const db = cargarDB();
  delete db[receptorId];
  guardarDB(db);
}

export function estaExpirado(regalo) {
  return Date.now() - regalo.creadoEn > TIEMPO_LIMITE_MS;
}