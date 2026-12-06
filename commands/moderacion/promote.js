import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';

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
  name: 'promote',
  aliases: ['ascender'],
  description: 'Otorga administrador a un usuario del grupo',
  category: 'Moderación',
  execute: async (sock, msg, args, from, commands) => {
    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(
        from,
        {
          text:
            `┌──❀ ⚠️ *SOLO EN GRUPOS* ❀──┐\n` +
            `│\n` +
            `│ Este comando solo funciona\n` +
            `│ dentro de un 👥 grupo.\n` +
            `│\n` +
            `└──────────────────────────┘`,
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
            `┌──❀ ⛔ *ACCESO DENEGADO* ❀──┐\n` +
            `│\n` +
            `│ Solo los 🎖️ *admins* del\n` +
            `│ grupo pueden usar este\n` +
            `│ comando.\n` +
            `│\n` +
            `└──────────────────────────┘`,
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
            `┌──❀ 📎 *FALTA UN OBJETIVO* ❀──┐\n` +
            `│\n` +
            `│ Responde al mensaje de la\n` +
            `│ persona, menciónala con @\n` +
            `│ o escribe:\n` +
            `│ ▸ *.promote <número>*\n` +
            `│\n` +
            `└──────────────────────────────┘`,
        },
        { quoted: msg }
      );
    }

    try {
      await sock.groupParticipantsUpdate(from, [target], 'promote');
    } catch (error) {
      console.error('❌ Error al promover admin:', error);
      return sock.sendMessage(
        from,
        {
          text:
            `┌──❀ 💢 *NO SE PUDO* ❀──┐\n` +
            `│\n` +
            `│ No logré dar admin.\n` +
            `│ Verifica que el bot 🤖\n` +
            `│ sea admin del grupo.\n` +
            `│\n` +
            `└──────────────────────┘`,
        },
        { quoted: msg }
      );
    }

    await sock.sendMessage(
      from,
      {
        text:
          `┌──❀ 👑 *NUEVO ADMIN* ❀──┐\n` +
          `│\n` +
          `│ ⭐ @${target.split('@')[0]}\n` +
          `│ ha sido ascendido a\n` +
          `│ 🎖️ *administrador* ✨\n` +
          `│\n` +
          `└─────────────────────────┘`,
        mentions: [target],
      },
      { quoted: msg }
    );
  },
};