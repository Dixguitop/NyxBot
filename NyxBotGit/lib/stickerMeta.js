import { obtenerJSON, marcarCambio } from './jsonStore.js';

const RUTA = './data/stickermeta.json';
export const MAX_TEXTO = 80;

export const META_POR_DEFECTO = { pack: 'NyxBot', autor: '{nombre}' };

function datos() {
  const d = obtenerJSON(RUTA, {});
  if (!d.global) d.global = { ...META_POR_DEFECTO };
  if (!d.usuarios) d.usuarios = {};
  return d;
}

export function aplicarVariables(texto, { nombre = '', numero = '' } = {}) {
  const hoy = new Date().toLocaleDateString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  return String(texto ?? '')
    .replaceAll('{nombre}', nombre)
    .replaceAll('{numero}', numero)
    .replaceAll('{fecha}', hoy)
    .replaceAll('{bot}', 'NyxBot')
    .slice(0, MAX_TEXTO * 2);
}

export function metaCruda(_numero) {
  const d = datos();
  return {
    pack: d.global.pack ?? META_POR_DEFECTO.pack,
    autor: d.global.autor ?? META_POR_DEFECTO.autor,
    propios: false,
  };
}

export function metaFinal(numero, nombre) {
  const m = metaCruda(numero);
  return {
    pack: aplicarVariables(m.pack, { nombre, numero }).slice(0, MAX_TEXTO),
    autor: aplicarVariables(m.autor, { nombre, numero }).slice(0, MAX_TEXTO),
  };
}

export function guardarMeta(_numero, _opts) {
}

export function guardarGlobal({ pack, autor }) {
  const d = datos();
  if (pack !== undefined) d.global.pack = String(pack).slice(0, MAX_TEXTO);
  if (autor !== undefined) d.global.autor = String(autor).slice(0, MAX_TEXTO);
  d.usuarios = {};
  marcarCambio(RUTA, 500);
}

export function borrarMeta(_numero) {
  return false;
}

export function parsearMeta(texto) {
  const t = String(texto || '').trim();
  if (!t) return {};
  if (!t.includes('|')) return { pack: t };
  const [a, ...resto] = t.split('|');
  const pack = a.trim();
  const autor = resto.join('|').trim();
  return { pack: pack || undefined, autor: autor || undefined };
}
