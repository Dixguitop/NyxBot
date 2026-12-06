import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';

export default {
  name: 'cerrar',
  aliases: ['close'],
  description: 'Cierra el grupo para que solo los admins puedan escribir',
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
      await sock.groupSettingUpdate(from, 'announcement');
    } catch (error) {
      console.error('❌ Error al cerrar el grupo:', error);
      return sock.sendMessage(
        from,
        {
          text:
            `『 💢 』 *NO SE PUDO CERRAR*\n` +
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
          `🔒 ✧ *GRUPO CERRADO* ✧ 🔒\n` +
          `▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n` +
          `🚫 Solo los 👮 *admins*\n` +
          `   pueden enviar mensajes\n` +
          `   por ahora.\n` +
          `▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n` +
          `      ⚡ _Gestionado por un Admin_ ⚡`,
      },
      { quoted: msg }
    );
  },
};