import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'gacha.json');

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

function getRegistro(db, userId) {
  if (!db[userId]) db[userId] = { coleccion: [], proximoRoll: 0, pendiente: null };
  if (db[userId].pendiente === undefined) db[userId].pendiente = null;
  return db[userId];
}

function mismoPersonaje(a, b) {
  return a.nombre === b.nombre && a.juego === b.juego;
}

export function migrarRegistro(idViejo, idNuevo) {
  if (!idViejo || !idNuevo || idViejo === idNuevo) return;

  const db = cargarDB();
  if (!db[idViejo]) return;

  const antiguo = db[idViejo];
  const nuevo = getRegistro(db, idNuevo);

  for (const personaje of antiguo.coleccion) {
    const existente = nuevo.coleccion.find((p) => mismoPersonaje(p, personaje));
    if (existente) {
      existente.cantidad += personaje.cantidad;
    } else {
      nuevo.coleccion.push({ ...personaje });
    }
  }

  nuevo.proximoRoll = Math.max(nuevo.proximoRoll || 0, antiguo.proximoRoll || 0);

  if (antiguo.pendiente && !nuevo.pendiente) {
    nuevo.pendiente = antiguo.pendiente;
  }

  delete db[idViejo];
  guardarDB(db);
}

export function getColeccion(userId) {
  const db = cargarDB();
  return getRegistro(db, userId).coleccion;
}

export function agregarPersonaje(userId, personaje) {
  const db = cargarDB();
  const registro = getRegistro(db, userId);

  const existente = registro.coleccion.find((p) => mismoPersonaje(p, personaje));
  if (existente) {
    existente.cantidad += 1;
  } else {
    registro.coleccion.push({ ...personaje, cantidad: 1 });
  }

  guardarDB(db);
  return registro.coleccion;
}

export function quitarPersonaje(userId, nombreBuscado) {
  const db = cargarDB();
  const registro = getRegistro(db, userId);
  const busqueda = nombreBuscado.toLowerCase().trim();

  let idx = registro.coleccion.findIndex((p) => p.nombre.toLowerCase() === busqueda);
  if (idx === -1) {
    idx = registro.coleccion.findIndex((p) => p.nombre.toLowerCase().includes(busqueda));
  }
  if (idx === -1) return null;

  const personaje = { ...registro.coleccion[idx] };
  registro.coleccion[idx].cantidad -= 1;
  if (registro.coleccion[idx].cantidad <= 0) registro.coleccion.splice(idx, 1);

  guardarDB(db);
  return personaje;
}

export function vaciarColeccion(userId) {
  const db = cargarDB();
  const registro = getRegistro(db, userId);
  const coleccionAnterior = registro.coleccion;
  registro.coleccion = [];
  guardarDB(db);
  return coleccionAnterior;
}

export function ponerCooldownRoll(userId, ms) {
  const db = cargarDB();
  const registro = getRegistro(db, userId);
  registro.proximoRoll = Date.now() + ms;
  guardarDB(db);
}

export function obtenerCooldownRoll(userId) {
  const db = cargarDB();
  const registro = getRegistro(db, userId);
  const restante = registro.proximoRoll - Date.now();
  return restante > 0 ? restante : 0;
}

export function ponerPendiente(userId, personaje) {
  const db = cargarDB();
  const registro = getRegistro(db, userId);
  registro.pendiente = personaje;
  guardarDB(db);
}

export function obtenerPendiente(userId) {
  const db = cargarDB();
  return getRegistro(db, userId).pendiente || null;
}

export function limpiarPendiente(userId) {
  const db = cargarDB();
  const registro = getRegistro(db, userId);
  registro.pendiente = null;
  guardarDB(db);
}
