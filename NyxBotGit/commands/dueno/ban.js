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

function banUser(number) {
  const list = getBanned();
  if (!list.includes(number)) {
    list.push(number);
    fs.writeFileSync(filePath, JSON.stringify(list, null, 2));
  }
}

export default {
  name: 'ban',
  description: 'Bloquea a un usuario para que no pueda usar el bot',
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
            `│  ▸ *.ban <número>*\n` +
            `│\n` +
            `╰──────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    banUser(target);

    await sock.sendMessage(
      from,
      {
        text:
          `╭─❖ ⛔ *USUARIO BLOQUEADO* ❖─╮\n` +
          `│\n` +
          `│  🔒 Número:\n` +
          `│  ✦ \`${target}\` ✦\n` +
          `│\n` +
          `│  🚷 Ya no puede usar\n` +
          `│  el bot.\n` +
          `│\n` +
          `╰────────────────────────╯\n` +
          `        ⚡ _Gestionado por el Dueño_ ⚡`,
      },
      { quoted: msg }
    );
  },
};