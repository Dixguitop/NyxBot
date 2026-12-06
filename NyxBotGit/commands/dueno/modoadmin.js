import fs from 'fs';
import path from 'path';
import { isOwner, normalizeNumber } from '../../config/config.js';
import { resolverId } from '../../utils/resolverId.js';

const filePath = path.resolve('./data/adminmode.json');

function ensureFile() {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, JSON.stringify({}));
}

function getData() {
  ensureFile();
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

export function setAdminMode(groupId, value) {
  const data = getData();
  data[groupId] = value;
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export function isAdminModeOn(groupId) {
  const data = getData();
  return !!data[groupId];
}

export async function isGroupAdmin(sock, groupId, participantJid) {
  try {
    const metadata = await sock.groupMetadata(groupId);

    const targetResuelto = await resolverId(sock, participantJid);
    const targetNumero = normalizeNumber(targetResuelto);

    for (const p of metadata.participants) {
      const idResuelto = await resolverId(sock, p.id);
      const idNumero = normalizeNumber(idResuelto);

      const lidNumero = p.lid ? normalizeNumber(await resolverId(sock, p.lid)) : null;

      if (targetNumero === idNumero || (lidNumero && targetNumero === lidNumero)) {
        return p.admin === 'admin' || p.admin === 'superadmin';
      }
    }

    return false;
  } catch {
    return false;
  }
}

export default {
  name: 'modoadmin',
  aliases: ['adminmode'],
  description: 'Activa o desactiva que solo los admins del grupo usen el bot',
  category: 'Dueño',
  execute: async (sock, msg, args, from, commands) => {
    if (!isOwner(msg)) {
      return sock.sendMessage(
        from,
        {
          text:
            `╭─❖ 🚫 *ACCESO DENEGADO* ❖─╮\n` +
            `│\n` +
            `│  Este comando es exclusivo\n` +
            `│  para el 👑 *Dueño* del bot.\n` +
            `│\n` +
            `╰──────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(
        from,
        {
          text:
            `╭─❖ ⚠️ *SOLO EN GRUPOS* ❖─╮\n` +
            `│\n` +
            `│  Este comando solo puede\n` +
            `│  usarse dentro de un 👥\n` +
            `│  grupo, no en privado.\n` +
            `│\n` +
            `╰──────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    const opcion = args[0]?.toLowerCase();

    if (!opcion) {
      const activo = isAdminModeOn(from);
      return sock.sendMessage(
        from,
        {
          text:
            `╭━━━━━━━━━━━━━━━━━╮\n` +
            `┃  🛡️ *𝙈𝙊𝘿𝙊 𝘼𝘿𝙈𝙄𝙉* 🛡️\n` +
            `╰━━━━━━━━━━━━━━━━━╯\n\n` +
            `📌 *Estado actual:* ${activo ? '🟢 Activado' : '🔴 Desactivado'}\n\n` +
            `┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈\n` +
            `✏️ *.modoadmin on* ➜ activar\n` +
            `✏️ *.modoadmin off* ➜ desactivar`,
        },
        { quoted: msg }
      );
    }

    if (opcion === 'on' || opcion === 'activar') {
      setAdminMode(from, true);
      return sock.sendMessage(
        from,
        {
          text:
            `╭─❖ 🛡️ *MODO ADMIN ACTIVADO* ❖─╮\n` +
            `│\n` +
            `│  ✅ Desde ahora, solo los\n` +
            `│  👮 *admins* del grupo\n` +
            `│  podrán usar el bot.\n` +
            `│\n` +
            `╰──────────────────────────╯\n` +
            `        ⚡ _Gestionado por el Dueño_ ⚡`,
        },
        { quoted: msg }
      );
    }

    if (opcion === 'off' || opcion === 'desactivar') {
      setAdminMode(from, false);
      return sock.sendMessage(
        from,
        {
          text:
            `╭─❖ 🔓 *MODO ADMIN DESACTIVADO* ❖─╮\n` +
            `│\n` +
            `│  ✅ Todos los miembros del\n` +
            `│  grupo 👥 pueden volver a\n` +
            `│  usar el bot con normalidad.\n` +
            `│\n` +
            `╰────────────────────────────╯\n` +
            `        ⚡ _Gestionado por el Dueño_ ⚡`,
        },
        { quoted: msg }
      );
    }

    return sock.sendMessage(
      from,
      {
        text:
          `╭─❖ ⚠️ *OPCIÓN INVÁLIDA* ❖─╮\n` +
          `│\n` +
          `│  Usa:\n` +
          `│  ▸ *.modoadmin on*\n` +
          `│  ▸ *.modoadmin off*\n` +
          `│\n` +
          `╰──────────────────────╯`,
      },
      { quoted: msg }
    );
  },
};