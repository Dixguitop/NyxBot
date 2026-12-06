import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';

import { marcoMod } from '../../utils/diseno.js';
export default {
  name: 'delete',
  aliases: ['del'],
  description: 'Borra un mensaje respondiendo a él',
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
        { text: marcoMod('⛔', 'ACCESO DENEGADO', `Solo los 🎫 *admins* del grupo pueden borrar mensajes.`) },
        { quoted: msg }
      );
    }

    const contextInfo = msg.message?.extendedTextMessage?.contextInfo;
    const stanzaId = contextInfo?.stanzaId;
    const participant = contextInfo?.participant;

    if (!stanzaId || !participant) {
      return sock.sendMessage(
        from,
        { text: marcoMod('📎', 'FALTA EL MENSAJE', `Responde al mensaje que quieres borrar con *.delete*.`) },
        { quoted: msg }
      );
    }

    const botNumber = sock.user.id.split(':')[0] + '@s.whatsapp.net';
    const esMensajeDelBot = participant === botNumber;

    try {
      await sock.sendMessage(from, {
        delete: {
          remoteJid: from,
          id: stanzaId,
          participant,
          fromMe: esMensajeDelBot,
        },
      });
    } catch (error) {
      console.error('❌ Error al borrar mensaje:', error);
      await sock.sendMessage(
        from,
        { text: marcoMod('💢', 'NO SE PUDO BORRAR', `Verifica que el bot 🤖 sea admin del grupo.`) },
        { quoted: msg }
      );
    }
  },
};