import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';

export default {
  name: 'abrir',
  aliases: ['open'],
  description: 'Abre el grupo para que todos los miembros puedan escribir',
  category: 'Moderación',
  execute: async (sock, msg, args, from, commands) => {
    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(
        from,
        {
          text:
            `『 ⚠️ 』 *SOLO EN GRUPOS*\n` +
            `▬▬▬▬▬▬▬▬▬▬▬▬▬\n` +
            `🔸 Este comando solo se\n` +
            `   puede usar dentro de\n` +
            `   un 👥 grupo.\n` +
            `▬▬▬▬▬▬▬▬▬▬▬▬▬`,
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
            `『 ⛔ 』 *ACCESO DENEGADO*\n` +
            `▬▬▬▬▬▬▬▬▬▬▬▬▬\n` +
            `🔸 Solo los 🎖️ *admins*\n` +
            `   del grupo pueden abrir\n` +
            `   o cerrar el grupo.\n` +
            `▬▬▬▬▬▬▬▬▬▬▬▬▬`,
        },
        { quoted: msg }
      );
    }

    try {
      await sock.groupSettingUpdate(from, 'not_announcement');
    } catch (error) {
      console.error('❌ Error al abrir el grupo:', error);
      return sock.sendMessage(
        from,
        {
          text:
            `『 💢 』 *NO SE PUDO ABRIR*\n` +
            `▬▬▬▬▬▬▬▬▬▬▬▬▬\n` +
            `🔸 Verifica que el bot 🤖\n` +
            `   sea admin del grupo.\n` +
            `▬▬▬▬▬▬▬▬▬▬▬▬▬`,
        },
        { quoted: msg }
      );
    }

    await sock.sendMessage(
      from,
      {
        text:
          `🔓 ✧ *GRUPO ABIERTO* ✧ 🔓\n` +
          `▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n` +
          `🎉 Todos los miembros 👥\n` +
          `   ya pueden enviar\n` +
          `   mensajes libremente.\n` +
          `▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n` +
          `      ⚡ _Gestionado por un Admin_ ⚡`,
      },
      { quoted: msg }
    );
  },
};