import { isOwner } from '../../config/config.js';
import { isGronlyOn, setGronly } from './gronly.js';

export default {
  name: 'privado',
  aliases: ['chatprivado', 'dm'],
  description: '👑 [OWNER] 💬 Activa/desactiva que el bot se use en chats privados',
  category: 'Dueño',
  execute: async (sock, msg, args, from, commands) => {
    if (!isOwner(msg)) {
      return sock.sendMessage(
        from,
        {
          text:
            `╭─❖ 🚫 *ACCESO DENEGADO* ❖─╮\n` +
            `│\n` +
            `│  Este comando es exclusivo\n` +
            `│  para el 👑 *Dueño* del bot.\n` +
            `│\n` +
            `╰──────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    const opcion = args[0]?.toLowerCase();

    if (!opcion) {
      const activo = !isGronlyOn();
      return sock.sendMessage(
        from,
        {
          text:
            `╭━━━━━━━━━━━━━━━━━╮\n` +
            `┃  💬 *𝙋𝙍𝙄𝙑𝘼𝘿𝙊* 💬\n` +
            `╰━━━━━━━━━━━━━━━━━╯\n\n` +
            `📌 *Estado actual:* ${activo ? '🟢 Activado' : '🔴 Desactivado'}\n\n` +
            `┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈\n` +
            `✏️ *.privado on* ➜ usar el bot en privado\n` +
            `✏️ *.privado off* ➜ solo en grupos`,
        },
        { quoted: msg }
      );
    }

    if (opcion === 'on' || opcion === 'activar') {
      setGronly(false);
      return sock.sendMessage(
        from,
        {
          text:
            `╭─❖ 💬 *PRIVADO ACTIVADO* ❖─╮\n` +
            `│\n` +
            `│  ✅ El bot vuelve a responder\n` +
            `│  en 💬 *chats privados* y\n` +
            `│  también en 👥 *grupos*.\n` +
            `│\n` +
            `╰───────────────────────╯\n` +
            `        ⚡ _Gestionado por el Dueño_ ⚡`,
        },
        { quoted: msg }
      );
    }

    if (opcion === 'off' || opcion === 'desactivar') {
      setGronly(true);
      return sock.sendMessage(
        from,
        {
          text:
            `╭─❖ 🔒 *PRIVADO DESACTIVADO* ❖─╮\n` +
            `│\n` +
            `│  ✅ Desde ahora el bot solo\n` +
            `│  responde dentro de 👥\n` +
            `│  *grupos*.\n` +
            `│\n` +
            `│  👑 El dueño conserva acceso\n` +
            `│  total desde donde sea.\n` +
            `│\n` +
            `╰──────────────────────────╯\n` +
            `        ⚡ _Gestionado por el Dueño_ ⚡`,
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
          `│  ▸ *.privado on*\n` +
          `│  ▸ *.privado off*\n` +
          `│\n` +
          `╰──────────────────────╯`,
      },
      { quoted: msg }
    );
  },
};
