import { PREFIXES, normalizeNumber } from '../config/config.js';
import { obtenerJSON, marcarCambio } from './jsonStore.js';
import { resolverId } from './resolveJid.js';
import { duracionLegible } from './usuario.js';

const RUTA = './data/afk.json';
const MAX_AVISOS_POR_MENSAJE = 3;
const ENFRIAMIENTO_AVISO_MS = 30_000;
const ultimoAviso = new Map();

const datos = () => obtenerJSON(RUTA, {});

export const estaAfk = (numero) => datos()[numero] || null;

export function ponerAfk(numero, razon) {
  datos()[numero] = { razon: razon || 'Sin razón', desde: Date.now() };
  marcarCambio(RUTA, 500);
}

export function quitarAfk(numero) {
  const d = datos();
  const previo = d[numero];
  if (previo) {
    delete d[numero];
    marcarCambio(RUTA, 500);
  }
  return previo || null;
}

function esComandoAfk(body, commands) {
  const pref = PREFIXES.find((p) => body.startsWith(p));
  if (!pref) return false;
  let nombre = body.slice(pref.length).trim().split(/\s+/)[0]?.toLowerCase();
  if (!nombre) return false;
  if (!commands.get(nombre) && commands.aliases?.has(nombre)) nombre = commands.aliases.get(nombre);
  return nombre === 'afk';
}

export async function manejarAfk(sock, msg, from, sender, body, commands) {
  try {
    if (!from.endsWith('@g.us')) return;
    const d = datos();
    if (!Object.keys(d).length) return;

    const numeroSender = normalizeNumber(await resolverId(sock, sender));

    if (d[numeroSender] && !esComandoAfk(body, commands)) {
      const previo = quitarAfk(numeroSender);
      await sock.sendMessage(
        from,
        {
          text:
`╭─❖ 👋 *𝗕𝗜𝗘𝗡𝗩𝗘𝗡𝗜𝗗𝗢 𝗗𝗘 𝗩𝗨𝗘𝗟𝗧𝗔* ❖─╮
│
│  @${numeroSender} ya no está AFK
│  ⏱️ Estuvo ausente ${duracionLegible(Date.now() - previo.desde)}
│  📝 Motivo: ${previo.razon}
│
╰──────────────────────╯`,
          mentions: [sender],
        },
        { quoted: msg }
      );
    }

    const ctx =
      msg.message?.extendedTextMessage?.contextInfo ||
      msg.message?.imageMessage?.contextInfo ||
      msg.message?.videoMessage?.contextInfo;
    const objetivos = new Set([...(ctx?.mentionedJid || []), ...(ctx?.participant ? [ctx.participant] : [])]);
    let avisos = 0;

    for (const jid of objetivos) {
      if (avisos >= MAX_AVISOS_POR_MENSAJE) break;
      const numero = normalizeNumber(await resolverId(sock, jid));
      const info = d[numero];
      if (!info || numero === numeroSender) continue;

      const clave = `${from}|${numero}`;
      if (Date.now() - (ultimoAviso.get(clave) || 0) < ENFRIAMIENTO_AVISO_MS) continue;
      ultimoAviso.set(clave, Date.now());
      if (ultimoAviso.size > 500) ultimoAviso.clear();

      await sock.sendMessage(
        from,
        {
          text:
`╭─❖ 💤 *𝗔𝗙𝗞* ❖─╮
│
│  @${numero} está ausente
│  📝 Motivo: ${info.razon}
│  ⏱️ Hace ${duracionLegible(Date.now() - info.desde)}
│
╰──────────────╯`,
          mentions: [jid],
        },
        { quoted: msg }
      );
      avisos++;
    }
  } catch (err) {
    console.error('[AFK]', err.message);
  }
}
