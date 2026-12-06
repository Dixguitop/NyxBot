import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';

import { marcoMod } from '../../utils/diseno.js';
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
  name: 'kick',
  aliases: ['sacar', 'expulsar'],
  description: 'Expulsa a un miembro del grupo',
  category: 'Moderación',
  execute: async (sock, msg, args, from, commands) => {
    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(
        from,
        {
          text:
            `✥━━━━━━━━━━━━━✥\n` +
            `   ⚠️ *SOLO EN GRUPOS*\n` +
            `✥━━━━━━━━━━━━━✥\n` +
            `Este comando solo funciona\n` +
            `dentro de un 👥 grupo.`,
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
            `✥━━━━━━━━━━━━━✥\n` +
            `   ⛔ *ACCESO DENEGADO*\n` +
            `✥━━━━━━━━━━━━━✥\n` +
            `Solo los 🛡️ *admins* del\n` +
            `grupo pueden expulsar\n` +
            `miembros.`,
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
            `✥━━━━━━━━━━━━━✥\n` +
            `   📎 *FALTA UN OBJETIVO*\n` +
            `✥━━━━━━━━━━━━━✥\n` +
            `Responde al mensaje de la\n` +
            `persona, menciónala con @\n` +
            `o escribe:\n` +
            `▸ *.kick <número>*`,
        },
        { quoted: msg }
      );
    }

    if (target === sock.user.id.split(':')[0] + '@s.whatsapp.net') {
      return sock.sendMessage(
        from,
        { text: marcoMod('🙃', 'UPS', `No puedo expulsarme a mí mismo.`) },
        { quoted: msg }
      );
    }

    try {
      await sock.groupParticipantsUpdate(from, [target], 'remove');
    } catch (error) {
      console.error('❌ Error al expulsar miembro:', error);
      return sock.sendMessage(
        from,
        {
          text:
            `✥━━━━━━━━━━━━━✥\n` +
            `   💢 *NO SE PUDO*\n` +
            `✥━━━━━━━━━━━━━✥\n` +
            `No logré expulsar a la\n` +
            `persona. Verifica que el\n` +
            `bot 🤖 sea admin del grupo.`,
        },
        { quoted: msg }
      );
    }

    await sock.sendMessage(
      from,
      {
        text:
          `✥━━━━━━━━━━━━━✥\n` +
          `   👢 *MIEMBRO EXPULSADO*\n` +
          `✥━━━━━━━━━━━━━✥\n` +
          `@${target.split('@')[0]} ha sido\n` +
          `expulsado del grupo. 🚪`,
        mentions: [target],
      },
      { quoted: msg }
    );
  },
};