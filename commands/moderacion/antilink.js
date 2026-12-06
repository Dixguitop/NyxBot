import fs from 'fs';
import path from 'path';
import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';

const filePath = path.resolve('./data/antilink.json');

function ensureFile() {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, JSON.stringify({}));
}

function getData() {
  ensureFile();
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function setAntilink(groupId, value) {
  const data = getData();
  data[groupId] = value;
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export function isAntilinkOn(groupId) {
  const data = getData();
  return !!data[groupId];
}

const linkRegex = /(https?:\/\/|www\.)\S+|chat\.whatsapp\.com\/\S+/i;
export function containsLink(text) {
  return linkRegex.test(text || '');
}

export default {
  name: 'antilink',
  aliases: ['anti-link'],
  description: 'Activa o desactiva el borrado automático de links en el grupo',
  category: 'Moderación',
  execute: async (sock, msg, args, from, commands) => {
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

    const sender = msg.key.participant || msg.key.remoteJid;
    const esOwner = isOwner(msg);
    const esAdmin = esOwner ? true : await isGroupAdmin(sock, from, sender);

    if (!esAdmin) {
      return sock.sendMessage(
        from,
        {
          text:
            `╭─❖ 🚫 *ACCESO DENEGADO* ❖─╮\n` +
            `│\n` +
            `│  Este comando es exclusivo\n` +
            `│  para 👮 *admins* del grupo.\n` +
            `│\n` +
            `╰──────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    const opcion = args[0]?.toLowerCase();

    if (!opcion) {
      const activo = isAntilinkOn(from);
      return sock.sendMessage(
        from,
        {
          text:
            `╭━━━━━━━━━━━━━━━━━╮\n` +
            `┃  🔗 *𝘼𝙉𝙏𝙄𝙇𝙄𝙉𝙆* 🔗\n` +
            `╰━━━━━━━━━━━━━━━━━╯\n\n` +
            `📌 *Estado actual:* ${activo ? '🟢 Activado' : '🔴 Desactivado'}\n\n` +
            `┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈\n` +
            `✏️ *.antilink on* ➜ activar\n` +
            `✏️ *.antilink off* ➜ desactivar`,
        },
        { quoted: msg }
      );
    }

    if (opcion === 'on' || opcion === 'activar') {
      setAntilink(from, true);
      return sock.sendMessage(
        from,
        {
          text:
            `╭─❖ 🔗 *ANTILINK ACTIVADO* ❖─╮\n` +
            `│\n` +
            `│  ✅ Los mensajes con links\n` +
            `│  serán borrados 🗑️ y el\n` +
            `│  autor recibirá un aviso.\n` +
            `│\n` +
            `│  👮 Admins y 👑 dueño no\n` +
            `│  están afectados.\n` +
            `│\n` +
            `╰──────────────────────────╯\n` +
            `      ⚡ _Gestionado por un Admin_ ⚡`,
        },
        { quoted: msg }
      );
    }

    if (opcion === 'off' || opcion === 'desactivar') {
      setAntilink(from, false);
      return sock.sendMessage(
        from,
        {
          text:
            `╭─❖ 🔓 *ANTILINK DESACTIVADO* ❖─╮\n` +
            `│\n` +
            `│  ✅ Ya se pueden enviar\n` +
            `│  links con normalidad en\n` +
            `│  este grupo.\n` +
            `│\n` +
            `╰────────────────────────────╯\n` +
            `      ⚡ _Gestionado por un Admin_ ⚡`,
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
          `│  ▸ *.antilink on*\n` +
          `│  ▸ *.antilink off*\n` +
          `│\n` +
          `╰──────────────────────╯`,
      },
      { quoted: msg }
    );
  },
};