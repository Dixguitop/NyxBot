import { obtenerJSON, marcarCambio } from '../jsonStore.js';
import { completar } from './proveedores.js';

const RUTA = './data/iamemoria.json';
const MAX_MENSAJES = Number(process.env.IA_MEMORIA_MAX || 30);
const CONSERVAR = 12;
const MAX_RESUMEN = 2000;
const MAX_TEXTO = 1500;

function db() {
  const d = obtenerJSON(RUTA, { chats: {}, conv: {} });
  d.chats ||= {};
  d.conv ||= {};
  return d;
}

function chat(key) {
  const d = db();
  d.chats[key] ||= { resumen: '', mensajes: [] };
  return d.chats[key];
}

export function agregarMemoria(key, rol, texto) {
  const c = chat(key);
  c.mensajes.push({ r: rol, t: String(texto).slice(0, MAX_TEXTO) });
  marcarCambio(RUTA);
  if (c.mensajes.length > MAX_MENSAJES) compactar(key).catch((e) => console.error('[IA] compactar:', e.message));
}

export function mensajesDeMemoria(key) {
  const c = chat(key);
  const salida = [];
  if (c.resumen) {
    salida.push({
      role: 'system',
      content: `Memoria de conversaciones anteriores en este chat (úsala solo si es relevante):\n${c.resumen}`,
    });
  }
  for (const m of c.mensajes) salida.push({ role: m.r === 'a' ? 'assistant' : 'user', content: m.t });
  return salida;
}

export function borrarMemoria(key) {
  const d = db();
  const existia = !!d.chats[key] && (d.chats[key].mensajes.length || d.chats[key].resumen);
  delete d.chats[key];
  marcarCambio(RUTA);
  return !!existia;
}

export function infoMemoria(key) {
  const c = chat(key);
  return { mensajes: c.mensajes.length, resumen: c.resumen.length };
}

const compactando = new Set();
async function compactar(key) {
  if (compactando.has(key)) return;
  compactando.add(key);
  try {
    const c = chat(key);
    const n = c.mensajes.length - CONSERVAR;
    if (n < 4) return;
    const viejos = c.mensajes.slice(0, n);
    const transcripcion = viejos.map((m) => `${m.r === 'a' ? 'Asistente' : 'Usuario'}: ${m.t}`).join('\n');
    const { texto } = await completar(
      [
        {
          role: 'system',
          content:
            'Eres un compresor de memoria. Fusiona la memoria previa con la nueva conversación en un solo resumen ' +
            'en español, en viñetas cortas. Conserva nombres, datos personales, gustos, decisiones, tareas pendientes ' +
            'y hechos importantes. Máximo 250 palabras. Responde SOLO con el resumen.',
        },
        { role: 'user', content: `Memoria previa:\n${c.resumen || '(vacía)'}\n\nConversación nueva:\n${transcripcion}` },
      ],
      { temperature: 0.2, maxTokens: 1000 }
    );
    c.mensajes.splice(0, n);
    c.resumen = texto.slice(0, MAX_RESUMEN);
    marcarCambio(RUTA);
  } finally {
    compactando.delete(key);
  }
}

export function getConversacional(jid) {
  return db().conv[jid];
}
export function setConversacional(jid, valor) {
  db().conv[jid] = !!valor;
  marcarCambio(RUTA);
}

const historial = new Map();
const MAX_HISTORIAL = 400;

export function registrarHistorial(jid, nombre, texto) {
  if (!texto) return;
  let lista = historial.get(jid);
  if (!lista) historial.set(jid, (lista = []));
  lista.push({ n: nombre, t: String(texto).slice(0, 500), h: Date.now() });
  if (lista.length > MAX_HISTORIAL) lista.splice(0, lista.length - MAX_HISTORIAL);
}

export function ultimosMensajes(jid, cantidad) {
  const lista = historial.get(jid) || [];
  return lista.slice(-cantidad);
}
