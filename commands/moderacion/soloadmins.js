import { isOwner } from '../../config/config.js';
import { isGroupAdmin, isAdminModeOn, setAdminMode } from '../dueno/modoadmin.js';

export default {
  name: 'soloadmins',
  aliases: ['adminonly', 'onlyadmins'],
  description: 'Activa o desactiva que solo los admins del grupo usen el bot',
  category: 'Moderación',
  execute: async (sock, msg, args, from, commands) => {
    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(
        from,
        {
          text:
            `╭─❖ ⚠️ *SOLO EN GRUPOS* ❖─╮\n` +
            `│\n` +
            `│  Este comando solo puede\n` +
            `│  usarse dentro de un 👥\n` +
            `│  grupo, no en privado.\n` +
            `│\n` +
            `╰──────────────────────╯`,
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
            `╭─❖ 🚫 *ACCESO DENEGADO* ❖─╮\n` +
            `│\n` +
            `│  Este comando es exclusivo\n` +
            `│  para 👮 *admins* del grupo.\n` +
            `│\n` +
            `╰──────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    const opcion = args[0]?.toLowerCase();

    if (!opcion) {
      const activo = isAdminModeOn(from);
      return sock.sendMessage(
        from,
        {
          text:
            `╭━━━━━━━━━━━━━━━━━╮\n` +
            `┃  🛡️ *𝙎𝙊𝙇𝙊 𝘼𝘿𝙈𝙄𝙉𝙎* 🛡️\n` +
            `╰━━━━━━━━━━━━━━━━━╯\n\n` +
            `📌 *Estado actual:* ${activo ? '🟢 Activado' : '🔴 Desactivado'}\n\n` +
            `┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈\n` +
            `✏️ *.soloadmins on* ➜ activar\n` +
            `✏️ *.soloadmins off* ➜ desactivar`,
        },
        { quoted: msg }
      );
    }

    if (opcion === 'on' || opcion === 'activar') {
      setAdminMode(from, true);
      return sock.sendMessage(
        from,
        {
          text:
            `╭─❖ 🛡️ *SOLO ADMINS ACTIVADO* ❖─╮\n` +
            `│\n` +
            `│  ✅ Desde ahora, solo los\n` +
            `│  👮 *admins* del grupo\n` +
            `│  podrán usar el bot.\n` +
            `│\n` +
            `╰───────────────────────────╯\n` +
            `      ⚡ _Gestionado por un Admin_ ⚡`,
        },
        { quoted: msg }
      );
    }

    if (opcion === 'off' || opcion === 'desactivar') {
      setAdminMode(from, false);
      return sock.sendMessage(
        from,
        {
          text:
            `╭─❖ 🔓 *SOLO ADMINS DESACTIVADO* ❖─╮\n` +
            `│\n` +
            `│  ✅ Todos los miembros del\n` +
            `│  grupo 👥 pueden volver a\n` +
            `│  usar el bot con normalidad.\n` +
            `│\n` +
            `╰──────────────────────────────╯\n` +
            `      ⚡ _Gestionado por un Admin_ ⚡`,
        },
        { quoted: msg }
      );
    }

    return sock.sendMessage(
      from,
      {
        text:
          `╭─❖ ⚠️ *OPCIÓN INVÁLIDA* ❖─╮\n` +
          `│\n` +
          `│  Usa:\n` +
          `│  ▸ *.soloadmins on*\n` +
          `│  ▸ *.soloadmins off*\n` +
          `│\n` +
          `╰──────────────────────╯`,
      },
      { quoted: msg }
    );
  },
};
