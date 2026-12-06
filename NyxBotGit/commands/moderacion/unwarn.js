import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';
import { removeWarn, getWarnCount } from './warn.js';
import { getWarnLimit } from './setwarn.js';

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
  name: 'unwarn',
  aliases: ['desadvertir', 'quitarwarn'],
  description: 'Quita advertencias a un miembro del grupo',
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
   .unwarn <número>

🧩 Extra: agrega "all" al
final para limpiar todas
sus advertencias.
   .unwarn <número> all

╰────────────────────╯`
        },
        { quoted: msg }
      );
    }

    const numero = target.split('@')[0];
    const conteoPrevio = getWarnCount(from, numero);
    const limite = getWarnLimit(from);

    if (conteoPrevio <= 0) {
      return sock.sendMessage(
        from,
        {
          text:
`┌──────────────────┐
   ℹ️ 𝐒𝐈𝐍 𝐑𝐄𝐆𝐈𝐒𝐓𝐑𝐎𝐒
└──────────────────┘

👤 @${numero}

✧ Este usuario no tiene
advertencias activas.

📊 Progreso: 0/${limite}`,
          mentions: [target],
        },
        { quoted: msg }
      );
    }

    const limpiarTodo = args.some((a) => a.toLowerCase() === 'all');
    const cantidad = limpiarTodo ? conteoPrevio : 1;
    const nuevoConteo = removeWarn(from, numero, cantidad);

    await sock.sendMessage(
      from,
      {
        text:
`╭━────『 ✅ 𝐀𝐃𝐕𝐄𝐑𝐓𝐄𝐍𝐂𝐈𝐀 𝐑𝐄𝐌𝐎𝐕𝐈𝐃𝐀 ✅ 』────━╮

👤 Usuario
➜ @${numero}

🗑️ Quitadas
➜ ${cantidad} advertencia${cantidad > 1 ? 's' : ''}

📉 Progreso actual
➜ ${nuevoConteo}/${limite}

${nuevoConteo === 0 ? '✨ Este usuario ya no tiene\nadvertencias registradas.' : '📝 Aún conserva algunas\nadvertencias pendientes.'}

╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`,
        mentions: [target],
      },
      { quoted: msg }
    );
  },
};