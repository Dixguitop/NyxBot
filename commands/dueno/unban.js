import fs from 'fs';
import path from 'path';
import { isOwner, getQuotedNumber } from '../../config/config.js';

const filePath = path.resolve('./data/banned.json');

function ensureFile() {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, JSON.stringify([]));
}

function getBanned() {
  ensureFile();
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function unbanUser(number) {
  const list = getBanned();
  const index = list.indexOf(number);
  if (index === -1) return false;
  list.splice(index, 1);
  fs.writeFileSync(filePath, JSON.stringify(list, null, 2));
  return true;
}

export default {
  name: 'unban',
  description: 'Desbloquea a un usuario para que pueda volver a usar el bot',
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

    const quotedNumber = getQuotedNumber(msg);
    const numberArg = args[0]?.replace(/\D/g, '');

    let target;
    if (quotedNumber) {
      target = quotedNumber;
    } else if (numberArg) {
      target = numberArg;
    } else {
      return sock.sendMessage(
        from,
        {
          text:
            `╭─❖ ⚠️ *FALTA INFORMACIÓN* ❖─╮\n` +
            `│\n` +
            `│  Cita el mensaje de la\n` +
            `│  persona 📌 o escribe:\n` +
            `│  ▸ *.unban <número>*\n` +
            `│\n` +
            `╰──────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    const wasUnbanned = unbanUser(target);

    if (!wasUnbanned) {
      return sock.sendMessage(
        from,
        {
          text:
            `╭─❖ ℹ️ *SIN CAMBIOS* ❖─╮\n` +
            `│\n` +
            `│  El número:\n` +
            `│  ✦ \`${target}\` ✦\n` +
            `│\n` +
            `│  no se encontraba en la\n` +
            `│  lista de baneados 📋\n` +
            `│\n` +
            `╰────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    await sock.sendMessage(
      from,
      {
        text:
          `╭─❖ ✅ *USUARIO DESBLOQUEADO* ❖─╮\n` +
          `│\n` +
          `│  🔓 Número:\n` +
          `│  ✦ \`${target}\` ✦\n` +
          `│\n` +
          `│  🎉 Ya puede volver a usar\n` +
          `│  el bot con normalidad.\n` +
          `│\n` +
          `╰──────────────────────────╯\n` +
          `        ⚡ _Gestionado por el Dueño_ ⚡`,
      },
      { quoted: msg }
    );
  },
};