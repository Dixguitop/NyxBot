import fs from 'fs';
import path from 'path';
import { isOwner } from '../../config/config.js';

const GRONLY_FILE = path.resolve('./data/gronly.json');

function leerEstado() {
  if (!fs.existsSync(GRONLY_FILE)) return { enabled: false };
  try {
    return JSON.parse(fs.readFileSync(GRONLY_FILE, 'utf-8'));
  } catch {
    return { enabled: false };
  }
}

function guardarEstado(estado) {
  const dir = path.dirname(GRONLY_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(GRONLY_FILE, JSON.stringify(estado, null, 2));
}

export function isGronlyOn() {
  return leerEstado().enabled === true;
}

export function setGronly(valor) {
  guardarEstado({ enabled: valor === true });
}

function menuEstado(activo) {
  return (
`╭─❖ 👥✨ 𝑴𝑶𝑫𝑶 𝑺𝑶𝑳𝑶 𝑮𝑹𝑼𝑷𝑶𝑺 ✨👥 ❖─╮
│
│  📡 Estado actual:
│  ${activo ? '🟢 *ACTIVADO*' : '🔴 *DESACTIVADO*'}
│
│  ${activo
      ? '🚫 El bot *NO* responde en\n│  chats privados ahora mismo.'
      : '✅ El bot responde en 👥 grupos\n│  y también en 💬 privado.'}
│
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
📜 *¿Cómo usarlo?*
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
   ▸ *.gronly on*  → 🔒 solo grupos
   ▸ *.gronly off* → 🔓 grupos + privado
╰──────────────────────────╯`
  );
}

export default {
  name: 'gronly',
  aliases: ['grouponly', 'soloGrupos'],
  description: '👑 [OWNER] 👥🔒 Activa/desactiva que el bot solo funcione en grupos',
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

    if (sub === 'on') {
      guardarEstado({ enabled: true });
      return sock.sendMessage(from, {
        text:
`╔═══════════════════════════════╗
║  🔒✅ ${'𝑴𝑶𝑫𝑶 𝑺𝑶𝑳𝑶 𝑮𝑹𝑼𝑷𝑶𝑺 𝑶𝑵'} ✅🔒  ║
╚═══════════════════════════════╝

👥 A partir de ahora el bot
🚫 *NO* responderá comandos
en chats privados.

👑 El *Owner* sigue teniendo
acceso total desde donde sea.

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
🔄 Para revertirlo:
   *.gronly off*
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`,
      });
    }

    if (sub === 'off') {
      guardarEstado({ enabled: false });
      return sock.sendMessage(from, {
        text:
`╔═══════════════════════════════╗
║  🔓🌐 ${'𝑴𝑶𝑫𝑶 𝑺𝑶𝑳𝑶 𝑮𝑹𝑼𝑷𝑶𝑺 𝑶𝑭𝑭'} 🌐🔓  ║
╚═══════════════════════════════╝

✅ El bot vuelve a funcionar
tanto en 👥 *grupos* como en
💬 *chats privados*.

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
🔄 Para volver a activarlo:
   *.gronly on*
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`,
      });
    }

    return sock.sendMessage(from, { text: menuEstado(isGronlyOn()) });
  },
};