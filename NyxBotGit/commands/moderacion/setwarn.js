import fs from 'fs';
import path from 'path';
import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';

const filePath = path.resolve('./data/warnlimit.json');
const DEFAULT_LIMIT = 3;

function ensureFile() {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, JSON.stringify({}));
}

function getData() {
  ensureFile();
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

export function getWarnLimit(groupId) {
  const data = getData();
  return data[groupId] ?? DEFAULT_LIMIT;
}

function setWarnLimit(groupId, limit) {
  const data = getData();
  data[groupId] = limit;
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export default {
  name: 'setwarn',
  aliases: ['warnlimit'],
  description: 'Configura cuántas advertencias soporta un miembro antes de ser expulsado',
  category: 'Moderación',
  execute: async (sock, msg, args, from, commands) => {
    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(
        from,
        {
          text:
`🪐═══════『 𝐆𝐑𝐔𝐏𝐎𝐒 』═══════🪐

📡 Este comando solo puede
ser utilizado dentro de un
grupo de WhatsApp.

🌍 Inténtalo nuevamente
desde un grupo.

🪐══════════════════════🪐`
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
`⚜️════════════════════⚜️
        🛡️ 𝐏𝐄𝐑𝐌𝐈𝐒𝐎
⚜️════════════════════⚜️

🥇 Solo los administradores
pueden modificar el límite
de advertencias.

🚷 Operación rechazada.

⚜️════════════════════⚜️`
        },
        { quoted: msg }
      );
    }

    const numberArg = parseInt(args[0], 10);

    if (!numberArg || numberArg < 1) {
      const actual = getWarnLimit(from);

      return sock.sendMessage(
        from,
        {
          text:
`🌈────────〔 ⚙️ CONFIGURACIÓN ⚙️ 〕────────🌈

🎯 Límite actual
➥ ${actual} advertencias

📚 Para modificarlo escribe:

💬 .setwarn <número>

🧩 Ejemplo:
.setwarn 5

🌈────────────────────────────────────🌈`
        },
        { quoted: msg }
      );
    }

    setWarnLimit(from, numberArg);

    await sock.sendMessage(
      from,
      {
        text:
`🎊━━━━━━━━━━━━━━━━━━━━━━🎊

🏆 CONFIGURACIÓN GUARDADA

🔢 Nuevo límite:
⭐ ${numberArg} advertencias

🤖 Cuando un miembro alcance
ese número será expulsado
automáticamente.

🎊━━━━━━━━━━━━━━━━━━━━━━🎊`
      },
      { quoted: msg }
    );
  },
};