import { designorarUsuario } from '../../utils/ignorados.js';
import { aSansNegrita, aSansCursiva } from '../../utils/fancyText.js';
import { isOwner } from '../../config/config.js';

export default {
  name: 'revivir',
  aliases: ['unignore', 'designorar'],
  description: 'Deshace el .ignore: el bot vuelve a tratar con normalidad al miembro (solo owner).',
  category: 'Dueño',
  execute: async (sock, msg, args, from, commands) => {
    if (!isOwner(msg)) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ 🚫 ${aSansNegrita('ACCESO DENEGADO')} 🚫 ❖─╮
│
│  👑 Este comando es exclusivo
│     del ${aSansCursiva('creador del bot')}
│
│  ⛔ Ni siquiera los admins
│     del grupo pueden usarlo
│
╰────────────────────────╯
✦･｡ﾟ✧･｡ﾟ✧･｡ﾟ✧･｡ﾟ✧`,
        },
        { quoted: msg }
      );
    }

    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(
        from,
        {
          text:
`┌─❖ ⚠️ ${aSansNegrita('SOLO EN GRUPOS')} ❖─┐
│
│  👥 Este comando solo funciona
│     dentro de un grupo.
│
└──────────────────────┘`,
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
`╭━━━━━━━━━━━━━━━━━━━╮
┃   ✨ ${aSansNegrita('COMO USAR .REVIVIR')} ✨
╰━━━━━━━━━━━━━━━━━━━╯

✦ Menciona o responde al mensaje
   de la persona que quieres revivir 🔮

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
➤ Ejemplo: ${aSansCursiva('.revivir @usuario')}
➤ Ejemplo: responde su mensaje con ${aSansCursiva('.revivir')}
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
👻➜🧍 De vuelta a la vida ✨`,
        },
        { quoted: msg }
      );
    }

    const quitado = designorarUsuario(from, objetivo);

    if (!quitado) {
      return sock.sendMessage(
        from,
        {
          text:
`┌─❖ 🙂 ${aSansNegrita('NO ESTABA IGNORADO')} ❖─┐
│
│  ✧ Ese miembro ya es visible
│    para mí 👁️
│
│  ✧ Nunca estuvo en la lista
│    de ignorados 📋
│
└──────────────────────────┘`,
        },
        { quoted: msg }
      );
    }

    return sock.sendMessage(
      from,
      {
        text:
`╔═══════════════════════════╗
║   ✨🌟 ${aSansNegrita('MIEMBRO REVIVIDO')} 🌟✨   ║
╚═══════════════════════════╝

　　　　👻
　　　　│
　　　　▼
　　　　🧍  ${aSansCursiva('¡De vuelta a la normalidad!')}

┏━━━━━━━━━━━━━━━━━━━━━━┓
┃  🔊  Volveré a etiquetarlo al
┃      mencionar a todos
┃
┃  ✅  Podrá ser objetivo de
┃      comandos de rol/acción
┃
┃  ✔️  Volveré a responder
┃      a sus comandos
┗━━━━━━━━━━━━━━━━━━━━━━┛

✦･｡ﾟ✧･｡ﾟ${aSansNegrita('BIENVENIDO DE VUELTA')}･｡ﾟ✧･｡ﾟ✦`,
      },
      { quoted: msg }
    );
  },
};