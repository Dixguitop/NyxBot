const ownerName = "Diego";
const botName = "NyxBot";
const enlace = "https://tu-enlace-aqui.com";

export default {
  name: 'owner',
  description: 'Muestra información del dueño y del bot',
  category: 'Dueño',
  execute: async (sock, msg, args, from, commands) => {
    const texto = `╭━━━━━━━━━━━━━━━━━╮
┃   👑 *OWNER INFO* 👑
╰━━━━━━━━━━━━━━━━━╯

👤 *Dueño:* ${ownerName}
🤖 *Bot:* ${botName}
🔗 *Enlace:* ${enlace}

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
✏️ _Escribe *.menu 1* para ver los comandos exclusivos del dueño_`;

    await sock.sendMessage(from, { text: texto }, { quoted: msg });
  },
};