import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'misiones.json');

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

function hoyString() {
  return new Date().toISOString().slice(0, 10);
}

function registroBase() {
  return {
    fecha: hoyString(),
    progreso: {
      empresa: false,
      amor: false,
      inversion: false,
      subastaVender: false,
      subastaPujar: false,
    },
    pagado: {
      empresa: false,
      amor: false,
      inversion: false,
      subastaVender: false,
      subastaPujar: false,
    },
    bonoPagado: false,
  };
}

function getRegistroFresco(db, userId) {
  const actual = db[userId];
  if (!actual || actual.fecha !== hoyString()) {
    const nuevo = registroBase();
    db[userId] = nuevo;
    return nuevo;
  }
  const base = registroBase();
  actual.progreso = { ...base.progreso, ...(actual.progreso || {}) };
  actual.pagado = { ...base.pagado, ...(actual.pagado || {}) };
  return actual;
}

export function obtenerRegistro(userId) {
  const db = cargarDB();
  const registro = getRegistroFresco(db, userId);
  guardarDB(db);
  return registro;
}

export function marcarMision(userId, tipo) {
  const db = cargarDB();
  const registro = getRegistroFresco(db, userId);
  registro.progreso[tipo] = true;
  guardarDB(db);
}

export function marcarPagado(userId, tipo) {
  const db = cargarDB();
  const registro = getRegistroFresco(db, userId);
  registro.pagado[tipo] = true;
  guardarDB(db);
}

export function marcarBonoPagado(userId) {
  const db = cargarDB();
  const registro = getRegistroFresco(db, userId);
  registro.bonoPagado = true;
  guardarDB(db);
}
