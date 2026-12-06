import fs from 'fs';
import path from 'path';
import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';
import { getWarnLimit } from './setwarn.js';

const filePath = path.resolve('./data/warns.json');

function ensureFile() {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, JSON.stringify({}));
}

function getData() {
  ensureFile();
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function saveData(data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export function getWarnCount(groupId, number) {
  const data = getData();
  return data[groupId]?.[number] || 0;
}

function addWarn(groupId, number) {
  const data = getData();
  if (!data[groupId]) data[groupId] = {};
  data[groupId][number] = (data[groupId][number] || 0) + 1;
  saveData(data);
  return data[groupId][number];
}

function resetWarns(groupId, number) {
  const data = getData();
  if (data[groupId]) {
    delete data[groupId][number];
    saveData(data);
  }
}

export function removeWarn(groupId, number, cantidad = 1) {
  const data = getData();
  const actual = data[groupId]?.[number] || 0;
  const nuevo = Math.max(0, actual - cantidad);

  if (!data[groupId]) data[groupId] = {};

  if (nuevo === 0) {
    delete data[groupId][number];
  } else {
    data[groupId][number] = nuevo;
  }

  saveData(data);
  return nuevo;
}

function getTargetJid(msg, args) {
  const contextInfo = msg.message?.extendedTextMessage?.contextInfo;
  const quotedJid = contextInfo?.participant;
  const mentionedJid = contextInfo?.mentionedJid?.[0];
  const numberArg = args[0]?.replace(/\D/g, '');

  if (quotedJid) return quotedJid;
  if (mentionedJid) return mentionedJid;
  if (numberArg) return `${numberArg}@s.whatsapp.net`;
  return null;
}

export default {
  name: 'warn',
  aliases: ['advertir'],
  description: 'Añade una advertencia a un miembro del grupo',
  category: 'Moderación',
  execute: async (sock, msg, args, from, commands) => {
    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(
        from,
        {
          text:
`╔═══════════════╗
      🏘️ 𝐆𝐑𝐔𝐏𝐎𝐒
╚═══════════════╝

❖ Este comando únicamente
puede ejecutarse dentro
de un grupo de WhatsApp.

🔹 Acción cancelada.`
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
`◤━━━━━━━━━━━━━━━━━━◥
      🔒 𝐀𝐂𝐂𝐄𝐒𝐎
◣━━━━━━━━━━━━━━━━━━◢

✦ Esta función está reservada
exclusivamente para los
👑 administradores.

🚫 Permiso denegado.`
        },
        { quoted: msg }
      );
    }

    const target = getTargetJid(msg, args);

    if (!target) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─────〔 🎯 𝐎𝐁𝐉𝐄𝐓𝐈𝐕𝐎 〕─────╮

No se encontró ningún usuario.

Puedes hacerlo de estas formas:

➤ Responde a un mensaje.
➤ Menciona con @.
➤ Escribe:
   .warn <número>

╰────────────────────╯`
        },
        { quoted: msg }
      );
    }

    const numero = target.split('@')[0];
    const nuevoConteo = addWarn(from, numero);
    const limite = getWarnLimit(from);

    if (nuevoConteo >= limite) {
      resetWarns(from, numero);

      try {
        await sock.groupParticipantsUpdate(from, [target], 'remove');
      } catch (error) {
        console.error('❌ Error al expulsar por advertencias:', error);
        return sock.sendMessage(
          from,
          {
            text:
`┏━━━━━━━━━━━━━━━━━━━━┓
      ⚙️ 𝐄𝐑𝐑𝐎𝐑
┗━━━━━━━━━━━━━━━━━━━━┛

⚠️ @${numero} alcanzó el
máximo de advertencias.

🤖 No pude expulsarlo.

💠 Verifica que el bot
sea administrador.`,
            mentions: [target],
          },
          { quoted: msg }
        );
      }

      return sock.sendMessage(
        from,
        {
          text:
`╭══════════════════════╮
        🚫 𝐄𝐗𝐏𝐔𝐋𝐒𝐀𝐃𝐎
╰══════════════════════╯

👤 Usuario:
@${numero}

📊 Advertencias:
${limite}/${limite}

🥾 Ha sido eliminado
automáticamente del grupo.`,
          mentions: [target],
        },
        { quoted: msg }
      );
    }

    await sock.sendMessage(
      from,
      {
        text:
`╭━────『 ⚡ 𝐀𝐃𝐕𝐄𝐑𝐓𝐄𝐍𝐂𝐈𝐀 ⚡ 』────━╮

👤 Usuario
➜ @${numero}

📈 Progreso
➜ ${nuevoConteo}/${limite}

📝 Evita acumular más
advertencias para no
ser expulsado.

╰━━━━━━━━━━━━━━━━━━━━━━━╯`,
        mentions: [target],
      },
      { quoted: msg }
    );
  },
};