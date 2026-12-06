import fs from 'fs';
import path from 'path';

const FILE = path.resolve('./data/botcontrol.json');

export const OWNER_EXENTO = true;

export const COMANDOS_PROTEGIDOS = ['bot', 'cmd'];

export const CATEGORIAS_PROTEGIDAS = ['dueno'];

export function normalizar(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

let estado = null;

function estadoVacio() {
  return { botOff: {}, disabled: {} };
}

function cargar() {
  if (estado) return estado;
  try {
    if (fs.existsSync(FILE)) {
      const data = JSON.parse(fs.readFileSync(FILE, 'utf-8'));
      estado = {
        botOff: data.botOff && typeof data.botOff === 'object' ? data.botOff : {},
        disabled: data.disabled && typeof data.disabled === 'object' ? data.disabled : {},
      };
    } else {
      estado = estadoVacio();
    }
  } catch (err) {
    console.error('⚠️ botcontrol.json ilegible, se empieza vacío:', err.message);
    estado = estadoVacio();
  }
  return estado;
}

function guardar() {
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    const tmp = FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(estado, null, 2));
    fs.renameSync(tmp, FILE);
  } catch (err) {
    console.error('❌ No se pudo guardar botcontrol.json:', err);
  }
}

export function isBotOff(jid) {
  return cargar().botOff[jid] === true;
}

export function setBotOff(jid, apagar) {
  const s = cargar();
  const actual = s.botOff[jid] === true;
  if (actual === apagar) return false;
  if (apagar) s.botOff[jid] = true;
  else delete s.botOff[jid];
  guardar();
  return true;
}

export function listBotOff() {
  return Object.keys(cargar().botOff);
}

function getScope(scope, crear = false) {
  const s = cargar();
  if (!s.disabled[scope]) {
    if (!crear) return { commands: [], categories: [] };
    s.disabled[scope] = { commands: [], categories: [] };
  }
  return s.disabled[scope];
}

function limpiarSiVacio(scope) {
  const s = cargar();
  const d = s.disabled[scope];
  if (d && d.commands.length === 0 && d.categories.length === 0) delete s.disabled[scope];
}

export function getDisabled(scope) {
  const d = getScope(scope);
  return { commands: [...d.commands], categories: [...d.categories] };
}

export function disableCommand(scope, nombre) {
  const d = getScope(scope, true);
  if (d.commands.includes(nombre)) return false;
  d.commands.push(nombre);
  guardar();
  return true;
}

export function enableCommand(scope, nombre) {
  const d = getScope(scope);
  if (!d.commands.includes(nombre)) return false;
  d.commands = d.commands.filter((c) => c !== nombre);
  cargar().disabled[scope] = d;
  limpiarSiVacio(scope);
  guardar();
  return true;
}

export function disableCategory(scope, categoriaKey) {
  const d = getScope(scope, true);
  if (d.categories.includes(categoriaKey)) return false;
  d.categories.push(categoriaKey);
  guardar();
  return true;
}

export function enableCategory(scope, categoriaKey) {
  const d = getScope(scope);
  if (!d.categories.includes(categoriaKey)) return false;
  d.categories = d.categories.filter((c) => c !== categoriaKey);
  cargar().disabled[scope] = d;
  limpiarSiVacio(scope);
  guardar();
  return true;
}

export function clearScope(scope) {
  const s = cargar();
  const d = s.disabled[scope];
  if (!d) return 0;
  const total = d.commands.length + d.categories.length;
  delete s.disabled[scope];
  guardar();
  return total;
}

export function isCommandBlocked(command, jid) {
  if (!command || COMANDOS_PROTEGIDOS.includes(command.name)) return null;

  const categoria = normalizar(command.category || 'Sin categoría');
  const alcances = jid?.endsWith('@g.us') ? ['global', jid] : ['global'];

  for (const alcance of alcances) {
    const d = cargar().disabled[alcance];
    if (!d) continue;
    const etiqueta = alcance === 'global' ? 'global' : 'grupo';
    if (d.commands.includes(command.name)) return { alcance: etiqueta, tipo: 'comando' };
    if (d.categories.includes(categoria)) return { alcance: etiqueta, tipo: 'categoria' };
  }
  return null;
}
