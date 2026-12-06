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
  name: 'disable',
  category: 'Moderación',
  description: '🚫 Deshabilita un comando o muestra la lista de deshabilitados',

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

    if (args[0]?.toLowerCase() === 'list') {
      if (disabledList.length === 0) {
        return sock.sendMessage(from, {
          text:
            `╭─❖ 🚫 *DESHABILITADOS* ❖─╮\n` +
            `│\n` +
            `│  ✅ No hay comandos\n` +
            `│  deshabilitados por ahora.\n` +
            `│\n` +
            `╰──────────────────────╯`,
        });
      }

      const lista = disabledList
        .map((cmd, i) => `│  ➥ ✧ *${i + 1}.* .${cmd}`)
        .join('\n');

      return sock.sendMessage(from, {
        text:
          `╭─❖ 🚫 *DESHABILITADOS* ❖─╮\n` +
          `│\n` +
          `${lista}\n` +
          `│\n` +
          `│  📌 Usa *.enable <comando>*\n` +
          `│  para reactivar alguno.\n` +
          `│\n` +
          `╰──────────────────────╯`,
      });
    }

    const inputName = args[0]?.toLowerCase().replace('.', '');

    if (!inputName) {
      return sock.sendMessage(from, {
        text:
          `╭─❖ ⚠️ *USO INCORRECTO* ❖─╮\n` +
          `│\n` +
          `│  ➜ Ejemplo: .disable warn\n` +
          `│  ➜ Ver lista: .disable list\n` +
          `│\n` +
          `╰──────────────────────╯`,
      });
    }

    const cmdObj = commands.get(inputName);
    if (!cmdObj) {
      return sock.sendMessage(from, {
        text: marcoMod('❓', 'AVISO', `El comando *.${inputName}* no existe.`),
      });
    }
    const cmdName = cmdObj.name;

    if (cmdName === 'disable' || cmdName === 'enable') {
      return sock.sendMessage(from, {
        text: marcoMod('⚠️', 'AVISO', `No puedes deshabilitar *.${cmdName}*, o nadie podría reactivarlo.`),
      });
    }

    if (disabledList.includes(cmdName)) {
      return sock.sendMessage(from, {
        text: marcoMod('⚠️', 'AVISO', `*.${cmdName}* ya está deshabilitado.`),
      });
    }

    disabledList.push(cmdName);
    saveDisabled(disabledList);

    return sock.sendMessage(from, {
      text:
        `╭─❖ 🚫 *COMANDO DESACTIVADO* ❖─╮\n` +
        `│\n` +
        `│  ✦ Comando : .${cmdName}\n` +
        `│  ✦ Estado  : ⛔ Deshabilitado\n` +
        `│  ✦ Por     : @${sender.split('@')[0]}\n` +
        `│\n` +
        `│  📌 .enable ${cmdName} para\n` +
        `│  volver a activarlo.\n` +
        `│\n` +
        `╰──────────────────────╯`,
      mentions: [sender],
    });
  }
};