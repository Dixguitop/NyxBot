import fs from 'fs';
import path from 'path';

const filePath = path.resolve('./data/matrimonios.json');

function leerMatrimonios() {
  if (!fs.existsSync(filePath)) return [];
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function guardarMatrimonios(matrimonios) {
  fs.writeFileSync(filePath, JSON.stringify(matrimonios, null, 2));
}

export function obtenerPareja(jid) {
  const matrimonios = leerMatrimonios();
  const matrimonio = matrimonios.find(m => m.pareja.includes(jid));
  if (!matrimonio) return null;
  return matrimonio.pareja.find(id => id !== jid);
}

export function estaCasado(jid) {
  return obtenerPareja(jid) !== null;
}

export function registrarMatrimonio(jid1, jid2) {
  const matrimonios = leerMatrimonios();
  matrimonios.push({ pareja: [jid1, jid2], fecha: new Date().toISOString() });
  guardarMatrimonios(matrimonios);
}

export function romperMatrimonio(jid) {
  const matrimonios = leerMatrimonios();
  const restantes = matrimonios.filter(m => !m.pareja.includes(jid));
  guardarMatrimonios(restantes);
}