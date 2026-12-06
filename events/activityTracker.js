import path from 'path';
import { obtenerJSON, marcarCambio } from '../lib/jsonStore.js';

const filePath = path.resolve('./data/activity.json');

function normalizarJid(jid) {
  if (!jid) return jid;
  return jid.split('@')[0].split(':')[0];
}

export function registrarActividad(groupId, jid) {
  const data = obtenerJSON(filePath, {});
  const clave = normalizarJid(jid);
  if (!data[groupId]) data[groupId] = {};
  data[groupId][clave] = Date.now();
  marcarCambio(filePath, 5000);
}

export function getUltimaActividad(groupId, jid) {
  const data = obtenerJSON(filePath, {});
  const clave = normalizarJid(jid);
  return data[groupId]?.[clave] || null;
}

export function getActividadGrupo(groupId) {
  const data = obtenerJSON(filePath, {});
  return data[groupId] || {};
}
