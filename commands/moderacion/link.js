import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';

export default {
  name: 'link',
  aliases: ['enlace', 'invite'],
  description: 'Obtiene el enlace de invitación del grupo',
  category: 'Moderación',
  execute: async (sock, msg, args, from, commands) => {
    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(
        from,
        {
          text:
`╭━━━〔 ⚠️ 𝐒𝐎𝐋𝐎 𝐄𝐍 𝐆𝐑𝐔𝐏𝐎𝐒 ⚠️ 〕━━━╮
┃
┃ 👥 Este comando únicamente
┃ puede utilizarse dentro de
┃ un grupo de WhatsApp.
┃
╰━━━━━━━━━━━━━━━━━━━━━━━✦`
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
`╭━━━〔 ⛔ 𝐀𝐂𝐂𝐄𝐒𝐎 𝐃𝐄𝐍𝐄𝐆𝐀𝐃𝐎 ⛔ 〕━━━╮
┃
┃ 🔰 Solo los administradores
┃ del grupo pueden obtener
┃ el enlace de invitación.
┃
┃ 🚫 Permiso insuficiente.
┃
╰━━━━━━━━━━━━━━━━━━━━━━━✦`
        },
        { quoted: msg }
      );
    }

    try {
      const code = await sock.groupInviteCode(from);

      await sock.sendMessage(
        from,
        {
          text:
`╭━━━〔 🌟 𝐄𝐍𝐋𝐀𝐂𝐄 𝐃𝐄𝐋 𝐆𝐑𝐔𝐏𝐎 🌟 〕━━━╮
┃
┃ 🔗 𝐈𝐧𝐯𝐢𝐭𝐚𝐜𝐢ó𝐧 𝐨𝐟𝐢𝐜𝐢𝐚𝐥
┃
┃ 💎 https://chat.whatsapp.com/${code}
┃
┃ ✨ Comparte este enlace
┃ únicamente con personas
┃ de confianza.
┃
╰━━━━━━━━━━━━━━━━━━━━━━━✦`
        },
        { quoted: msg }
      );
    } catch (error) {
      console.error('❌ Error al obtener el enlace:', error);

      await sock.sendMessage(
        from,
        {
          text:
`╭━━━〔 💢 𝐄𝐑𝐑𝐎𝐑 💢 〕━━━╮
┃
┃ 🤖 No fue posible obtener
┃ el enlace del grupo.
┃
┃ ✔️ Verifica que el bot
┃ sea administrador.
┃
╰━━━━━━━━━━━━━━━━━━━✦`
        },
        { quoted: msg }
      );
    }
  },
};