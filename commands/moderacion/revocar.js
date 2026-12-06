import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';

import { marcoMod } from '../../utils/diseno.js';
export default {
  name: 'revoke',
  aliases: ['resetlink'],
  description: 'Genera un nuevo enlace de invitación, invalidando el anterior',
  category: 'Moderación',
  execute: async (sock, msg, args, from, commands) => {
    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(
        from,
        { text: marcoMod('⚠️', 'SOLO EN GRUPOS', `Este comando solo funciona dentro de un 👥 grupo.`) },
        { quoted: msg }
      );
    }

    const sender = msg.key.participant || msg.key.remoteJid;
    const esOwner = isOwner(msg);
    const esAdmin = esOwner ? true : await isGroupAdmin(sock, from, sender);

    if (!esAdmin) {
      return sock.sendMessage(
        from,
        { text: marcoMod('⛔', 'ACCESO DENEGADO', `Solo los 🎟️ *admins* del grupo pueden generar un nuevo enlace.`) },
        { quoted: msg }
      );
    }

    try {
      const code = await sock.groupRevokeInvite(from);
      await sock.sendMessage(
        from,
        {
          text:
            `🔄 ✦ *ENLACE RENOVADO* ✦ 🔄\n▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n` +
            `El enlace anterior ya no\nfunciona. Nuevo enlace:\n\n` +
            `https://chat.whatsapp.com/${code}`,
        },
        { quoted: msg }
      );
    } catch (error) {
      console.error('❌ Error al renovar el enlace:', error);
      await sock.sendMessage(
        from,
        { text: marcoMod('💢', 'NO SE PUDO RENOVAR', `Verifica que el bot 🤖 sea admin del grupo.`) },
        { quoted: msg }
      );
    }
  },
};