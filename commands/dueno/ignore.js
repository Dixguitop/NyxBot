import { ignorarUsuario, estaIgnorado } from '../../utils/ignorados.js';
import { aSansNegrita, aSansCursiva } from '../../utils/fancyText.js';
import { isOwner } from '../../config/config.js';

export default {
  name: 'ignore',
  aliases: ['ignorar'],
  description: 'Hace que el bot ignore por completo a un miembro (solo owner).',
  category: 'Dueño',
  execute: async (sock, msg, args, from, commands) => {
    const senderJid = msg.key.participant || msg.key.remoteJid;
    const senderNumero = senderJid.split('@')[0];

    if (!isOwner(msg)) {
      return sock.sendMessage(
        from,
        {
          text:
`╭━━━〔 🚫 👑 𝘼𝘾𝘾𝙀𝙎𝙊 𝘿𝙀𝙉𝙀𝙂𝘼𝘿𝙊 👑 🚫 〕━━━╮
┃
┃  ⚜️ *¡Alto ahí!*
┃  🔐 Este comando es *exclusivo*
┃  👑 del ${aSansCursiva('creador del bot')}.
┃
┃  🛡️ Ni siquiera los admins del
┃  grupo pueden usarlo.
┃
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`,
        },
        { quoted: msg }
      );
    }

    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(
        from,
        {
          text: `╭━━━〔 🚫 🌟 𝙐𝙎𝙊 𝙍𝙀𝙎𝙏𝙍𝙄𝙉𝙂𝙄𝘿𝙊 🌟 🚫 〕━━━╮
┃
┃  ⚜️ *¡Oops!*
┃  🚷 Este comando es *exclusivo* para
┃  👥 los grupos de WhatsApp.
┃
┃  💬 Úsalo dentro de un grupo para
┃  ✨ disfrutar de todas sus funciones.
┃
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`
        },
        { quoted: msg }
      );
    }

    const mencionado = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
    const citado = msg.message?.extendedTextMessage?.contextInfo?.participant;
    const objetivo = mencionado || citado;

    if (!objetivo) {
      return sock.sendMessage(
        from,
        {
          text:
`╭━━━〔 👻 ✨ 𝙄𝙉𝙎𝙏𝙍𝙐𝘾𝘾𝙄𝙊𝙉𝙀𝙎 ✨ 👻 〕━━━╮
┃
┃  🎯 ${aSansNegrita('COMO USAR .IGNORE')}
┃
┃  ✦ Menciona o responde al
┃    mensaje de la persona que
┃    quieres ignorar.
┃
╰━━━━━━━━━━━━━━━━━━━━━━━━━━╯
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
➤ Ejemplo: ${aSansCursiva('.ignore @usuario')}
➤ Ejemplo: responde su mensaje con ${aSansCursiva('.ignore')}
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`,
        },
        { quoted: msg }
      );
    }

    if (objetivo.split('@')[0] === senderNumero) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ 🤔 ${aSansNegrita('ESPERA UN MOMENTO')} ❖─╮
│
│  🪞 No puedes ignorarte
│     a ti mismo.
│
╰────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    const agregado = ignorarUsuario(from, objetivo);

    if (!agregado) {
      return sock.sendMessage(
        from,
        {
          text:
`╭━━━〔 👻 𝙔𝘼 𝙄𝙂𝙉𝙊𝙍𝘼𝘿𝙊 👻 〕━━━╮
┃
┃  🌫️ Ese miembro ya es
┃     invisible para mí.
┃
╰━━━━━━━━━━━━━━━━━━━━━╯
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
🔁 Usa ${aSansCursiva('.revivir')} si quieres
   devolverlo a la normalidad.
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`,
        },
        { quoted: msg }
      );
    }

    return sock.sendMessage(
      from,
      {
        text:
`╔═══════════════════════════╗
║  👻💨 ${aSansNegrita('MIEMBRO IGNORADO')} 💨👻  ║
╚═══════════════════════════╝

　　　🧍
　　　│
　　　▼
　　　👻  ${aSansCursiva('Para mí, es como si no existiera')}

┏━━━━━━━━━━━━━━━━━━━━━━┓
┃  🔇  No lo etiquetaré al
┃      mencionar a todos
┃
┃  🚫  No podrá ser objetivo de
┃      comandos de rol/acción
┃
┃  ❌  No responderé a
┃      sus comandos
┗━━━━━━━━━━━━━━━━━━━━━━┛

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
🔁 Escribe ${aSansCursiva('.revivir')} (respondiendo
   o mencionando) para devolverlo
   a la normalidad cuando quieras ✨
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`,
      },
      { quoted: msg }
    );
  },
};