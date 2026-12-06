import fs from 'fs';
import path from 'path';
import { isOwner, normalizeNumber } from '../../config/config.js';
import { resolverId } from '../../lib/resolveJid.js';

const ARCHIVO = path.resolve('./data/suscripcion.json');

function leer() {
  try {
    const data = JSON.parse(fs.readFileSync(ARCHIVO, 'utf-8'));
    return {
      enabled: data.enabled === true,
      usuarios: Array.isArray(data.usuarios) ? data.usuarios : [],
      requeridos: Array.isArray(data.requeridos) ? data.requeridos : [],
    };
  } catch {
    return { enabled: false, usuarios: [], requeridos: [] };
  }
}

function guardar(estado) {
  const dir = path.dirname(ARCHIVO);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(ARCHIVO, JSON.stringify(estado, null, 2));
}

export function suscripcionActiva() {
  return leer().enabled;
}

export function tieneSuscripcion(...numeros) {
  const { usuarios } = leer();
  return numeros.some((n) => n && usuarios.includes(n));
}

export function hayRestriccion() {
  const { enabled, requeridos } = leer();
  return enabled || requeridos.length > 0;
}

export function necesitaSuscripcion(...numeros) {
  const { enabled, usuarios, requeridos } = leer();
  if (numeros.some((n) => n && usuarios.includes(n))) return false;
  if (enabled) return true;
  return numeros.some((n) => n && requeridos.includes(n));
}

export const MENSAJE_SUSCRIPCION =
`╭─❖ 💎 *SUSCRIPCIÓN REQUERIDA* ❖─╮
│
│  🔒 Necesitas una *suscripción*
│  para eso.
│
╰──────────────────────╯`;

async function obtenerObjetivo(sock, msg, args) {
  const ctx = msg.message?.extendedTextMessage?.contextInfo;
  const jid = ctx?.mentionedJid?.[0] || ctx?.participant;
  if (jid) return normalizeNumber(await resolverId(sock, jid));
  const num = args[1]?.replace(/\D/g, '');
  return num || null;
}

function menuEstado(estado) {
  return (
`╭─❖ 💎✨ 𝑺𝑼𝑺𝑪𝑹𝑰𝑷𝑪𝑰𝑶́𝑵 ✨💎 ❖─╮
│
│  📡 Estado actual:
│  ${estado.enabled ? '🟢 *ACTIVADA*' : '🔴 *DESACTIVADA*'}
│
│  👥 Suscritos: *${estado.usuarios.length}*
│  🎯 Exigidos: *${estado.requeridos.length}*
│
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
📜 *¿Cómo usarlo?*
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
   ▸ *.suscripcion on*  → 🔒 activar
   ▸ *.suscripcion off* → 🔓 desactivar
   ▸ *.suscripcion add* → ➕ dar acceso
   ▸ *.suscripcion del* → ➖ quitar acceso
   ▸ *.suscripcion pedir* → 🎯 exigirle a 1 persona
   ▸ *.suscripcion lista* → 📋 ver suscritos
╰──────────────────────────╯`
  );
}

export default {
  name: 'suscripcion',
  aliases: ['sub', 'suscripciones'],
  description: '👑 [OWNER] 💎 Activa/desactiva la suscripción y gestiona suscritos',
  category: 'Dueño',

  async execute(sock, msg, args, from) {
    if (!isOwner(msg)) {
      return sock.sendMessage(from, {
        text:
`╭─❍ ⛔ *ACCESO DENEGADO* ⛔ ❍─╮
│
│ 🚫 Este comando es exclusivo
│ del *Owner* del bot.
│
╰────────────────────╯`,
      });
    }

    const sub = (args[0] || '').toLowerCase();
    const estado = leer();

    if (sub === 'on') {
      estado.enabled = true;
      guardar(estado);
      return sock.sendMessage(from, {
        text:
`╔═══════════════════════════════╗
║  💎✅ 𝑺𝑼𝑺𝑪𝑹𝑰𝑷𝑪𝑰𝑶́𝑵 𝑶𝑵 ✅💎  ║
╚═══════════════════════════════╝

🔒 A partir de ahora solo los
💎 *suscritos* pueden usar los
comandos (excepto *.menu*).

👑 El *Owner* siempre tiene
acceso total.

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
🔄 Para revertirlo:
   *.suscripcion off*
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`,
      });
    }

    if (sub === 'off') {
      estado.enabled = false;
      guardar(estado);
      return sock.sendMessage(from, {
        text:
`╔═══════════════════════════════╗
║  🔓🌐 𝑺𝑼𝑺𝑪𝑹𝑰𝑷𝑪𝑰𝑶́𝑵 𝑶𝑭𝑭 🌐🔓  ║
╚═══════════════════════════════╝

✅ Todos pueden usar el bot
de nuevo, sin suscripción.

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
🔄 Para volver a activarla:
   *.suscripcion on*
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`,
      });
    }

    if (sub === 'add' || sub === 'del') {
      const objetivo = await obtenerObjetivo(sock, msg, args);
      if (!objetivo) {
        return sock.sendMessage(from, {
          text:
`╭─❖ ⚠️ *FALTA INFORMACIÓN* ❖─╮
│
│  Menciona 📌 o cita a la
│  persona, o escribe:
│  ▸ *.suscripcion ${sub} <número>*
│
╰──────────────────────╯`,
        });
      }

      if (sub === 'add') {
        if (!estado.usuarios.includes(objetivo)) estado.usuarios.push(objetivo);
        guardar(estado);
        return sock.sendMessage(from, {
          text:
`╭─❖ 💎 *SUSCRIPCIÓN ACTIVADA* ❖─╮
│
│  ✅ Número:
│  ✦ \`${objetivo}\` ✦
│
│  🎉 Ya puede usar el bot.
│
╰────────────────────────╯`,
        });
      }

      estado.usuarios = estado.usuarios.filter((n) => n !== objetivo);
      guardar(estado);
      return sock.sendMessage(from, {
        text:
`╭─❖ 🚫 *SUSCRIPCIÓN RETIRADA* ❖─╮
│
│  🔒 Número:
│  ✦ \`${objetivo}\` ✦
│
│  ❌ Ya no tiene acceso.
│
╰────────────────────────╯`,
      });
    }

    if (sub === 'pedir') {
      const objetivo = await obtenerObjetivo(sock, msg, args);
      if (!objetivo) {
        return sock.sendMessage(from, {
          text:
`╭─❖ ⚠️ *FALTA INFORMACIÓN* ❖─╮
│
│  Menciona 📌 o cita a la
│  persona, o escribe:
│  ▸ *.suscripcion pedir <número>*
│
╰──────────────────────╯`,
        });
      }

      if (estado.requeridos.includes(objetivo)) {
        estado.requeridos = estado.requeridos.filter((n) => n !== objetivo);
        guardar(estado);
        return sock.sendMessage(from, {
          text:
`╭─❖ 🔓 *YA NO SE LE EXIGE* ❖─╮
│
│  ✅ Número:
│  ✦ \`${objetivo}\` ✦
│
│  🎉 Vuelve a usar el bot
│  sin suscripción.
│
╰────────────────────────╯`,
        });
      }

      estado.requeridos.push(objetivo);
      guardar(estado);
      return sock.sendMessage(from, {
        text:
`╭─❖ 🎯 *SUSCRIPCIÓN EXIGIDA* ❖─╮
│
│  🔒 Número:
│  ✦ \`${objetivo}\` ✦
│
│  💎 Necesita suscripción para
│  usar comandos (excepto *.menu*).
│
│  🔄 Repite *.suscripcion pedir*
│  para quitárselo.
│
╰────────────────────────╯`,
      });
    }

    if (sub === 'lista' || sub === 'list') {
      const lista = estado.usuarios.length
        ? estado.usuarios.map((n, i) => `│  ${i + 1}. \`${n}\``).join('\n')
        : '│  (nadie por ahora)';
      const exigidos = estado.requeridos.length
        ? estado.requeridos.map((n, i) => `│  ${i + 1}. \`${n}\``).join('\n')
        : '│  (nadie por ahora)';
      return sock.sendMessage(from, {
        text:
`╭─❖ 📋 *SUSCRITOS* ❖─╮
│
${lista}
│
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
🎯 *Con suscripción exigida*
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
│
${exigidos}
│
╰──────────────────────╯`,
      });
    }

    return sock.sendMessage(from, { text: menuEstado(estado) });
  },
};
