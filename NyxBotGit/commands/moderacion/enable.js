import fs from 'fs';
import path from 'path';
import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';

import { marcoMod } from '../../utils/diseno.js';
const disabledFilePath = path.resolve('./data/disabled.json');

function getDisabled() {
  if (!fs.existsSync(disabledFilePath)) {
    fs.mkdirSync(path.dirname(disabledFilePath), { recursive: true });
    fs.writeFileSync(disabledFilePath, JSON.stringify([], null, 2));
  }
  return JSON.parse(fs.readFileSync(disabledFilePath, 'utf-8'));
}

function saveDisabled(list) {
  fs.writeFileSync(disabledFilePath, JSON.stringify(list, null, 2));
}

export default {
  name: 'enable',
  category: 'Moderación',
  description: '✅ Vuelve a habilitar un comando deshabilitado',

  async execute(sock, msg, args, from, commands) {
    const sender = msg.key.participant || msg.key.remoteJid;

    const esOwner = isOwner(msg);
    const esAdmin = esOwner ? true : await isGroupAdmin(sock, from, sender);
    if (!esAdmin) {
      return sock.sendMessage(from, {
        text:
          `╭─❖ 🔒 *ACCESO DENEGADO* ❖─╮\n` +
          `│\n` +
          `│  ⛔ Este comando es solo\n` +
          `│  para 👮 *administradores*.\n` +
          `│\n` +
          `╰──────────────────────╯`,
      });
    }

    const disabledList = getDisabled();
    const inputName = args[0]?.toLowerCase().replace('.', '');

    if (!inputName) {
      return sock.sendMessage(from, {
        text:
          `╭─❖ ⚠️ *USO INCORRECTO* ❖─╮\n` +
          `│\n` +
          `│  ➜ Ejemplo: .enable warn\n` +
          `│\n` +
          `╰──────────────────────╯`,
      });
    }

    const cmdObj = commands.get(inputName);
    const cmdName = cmdObj ? cmdObj.name : inputName;

    if (!disabledList.includes(cmdName)) {
      return sock.sendMessage(from, {
        text: marcoMod('ℹ️', 'INFO', `*.${cmdName}* no está deshabilitado.`),
      });
    }

    saveDisabled(disabledList.filter((c) => c !== cmdName));

    return sock.sendMessage(from, {
      text:
        `╭─❖ ✅ *COMANDO REACTIVADO* ❖─╮\n` +
        `│\n` +
        `│  ✦ Comando : .${cmdName}\n` +
        `│  ✦ Estado  : 🟢 Habilitado\n` +
        `│  ✦ Por     : @${sender.split('@')[0]}\n` +
        `│\n` +
        `╰──────────────────────╯`,
      mentions: [sender],
    });
  }
};