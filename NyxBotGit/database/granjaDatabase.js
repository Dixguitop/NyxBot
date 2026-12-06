import fs from 'fs';
import path from 'path';
import { obtenerSemilla } from './semillas.js';

const DB_DIR = path.resolve('./database');
const DB_PATH = path.join(DB_DIR, 'granjas.json');
const PARCELAS_INICIALES = 4;

function asegurarDB() {
  if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify({}, null, 2));
}

function leerDB() {
  asegurarDB();
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function guardarDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function parcelaVacia() {
  return { estado: 'vacia', semilla: null, plantadoEn: null };
}

export function obtenerGranja(userId) {
  const db = leerDB();
  if (!db[userId]) {
    db[userId] = {
      parcelas: Array.from({ length: PARCELAS_INICIALES }, parcelaVacia),
      inventarioSemillas: {},
      inventarioCosechas: {}
    };
    guardarDB(db);
  }
  return db[userId];
}

function guardarGranja(userId, granja) {
  const db = leerDB();
  db[userId] = granja;
  guardarDB(db);
}

export function agregarSemillas(userId, semillaId, cantidad = 1) {
  const granja = obtenerGranja(userId);
  granja.inventarioSemillas[semillaId] = (granja.inventarioSemillas[semillaId] || 0) + cantidad;
  guardarGranja(userId, granja);
  return granja;
}

export function calcularEstadoParcela(parcela) {
  if (parcela.estado === 'vacia') return { ...parcela, progreso: 0, lista: false, restante: 0 };
  const semilla = obtenerSemilla(parcela.semilla);
  const transcurrido = Date.now() - parcela.plantadoEn;
  const progreso = Math.min(100, Math.floor((transcurrido / semilla.tiempoCrecimiento) * 100));
  const lista = transcurrido >= semilla.tiempoCrecimiento;
  const restante = Math.max(0, semilla.tiempoCrecimiento - transcurrido);
  return { ...parcela, progreso, lista, restante };
}

export function sembrar(userId, semillaId) {
  const semilla = obtenerSemilla(semillaId);
  if (!semilla) return { ok: false, motivo: 'semilla_invalida' };

  const granja = obtenerGranja(userId);
  const cantidadSemillas = granja.inventarioSemillas[semilla.id] || 0;
  if (cantidadSemillas <= 0) return { ok: false, motivo: 'sin_semillas' };

  const indiceLibre = granja.parcelas.findIndex((p) => p.estado === 'vacia');
  if (indiceLibre === -1) return { ok: false, motivo: 'sin_parcelas', granja };

  granja.parcelas[indiceLibre] = {
    estado: 'plantada',
    semilla: semilla.id,
    plantadoEn: Date.now()
  };
  granja.inventarioSemillas[semilla.id] -= 1;
  guardarGranja(userId, granja);

  return { ok: true, semilla, parcela: indiceLibre + 1, granja };
}

export function cosechar(userId) {
  const granja = obtenerGranja(userId);
  const resultados = [];

  granja.parcelas = granja.parcelas.map((parcela) => {
    if (parcela.estado !== 'plantada') return parcela;
    const estado = calcularEstadoParcela(parcela);
    if (!estado.lista) return parcela;

    const semilla = obtenerSemilla(parcela.semilla);
    const cantidad =
      Math.floor(Math.random() * (semilla.cosechaMax - semilla.cosechaMin + 1)) + semilla.cosechaMin;
    granja.inventarioCosechas[semilla.id] = (granja.inventarioCosechas[semilla.id] || 0) + cantidad;

    resultados.push({ semilla, cantidad, valorTotal: cantidad * semilla.valorVenta });
    return parcelaVacia();
  });

  guardarGranja(userId, granja);
  return resultados;
}

export function venderCosechas(userId) {
  const granja = obtenerGranja(userId);
  let totalMonedas = 0;
  const detalle = [];

  for (const [semillaId, cantidad] of Object.entries(granja.inventarioCosechas)) {
    if (cantidad <= 0) continue;
    const semilla = obtenerSemilla(semillaId);
    const valor = cantidad * semilla.valorVenta;
    totalMonedas += valor;
    detalle.push({ semilla, cantidad, valor });
  }

  granja.inventarioCosechas = {};
  guardarGranja(userId, granja);

  return { totalMonedas, detalle };
}