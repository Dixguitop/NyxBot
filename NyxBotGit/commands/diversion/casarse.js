import { estaCasado } from '../../utils/matrimonios.js';
import { propuestasPendientes } from '../../utils/propuestas.js';
import { resolverId } from '../../utils/resolverId.js';

export default {
  name: 'casarse',
  category: 'Diversión',
  description: 'Propón matrimonio a un miembro del grupo (debe aceptar con .aceptar)',
  execute: async (sock, msg) => {
    const from = msg.key.remoteJid;
    const sender = await resolverId(sock, msg.key.participant || from);

    const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid;
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.participant;
    const target = await resolverId(sock, mentioned?.[0] || quoted);

    if (!target) {
      return sock.sendMessage(from, {
        text:
`╭─❖ 💌 ${'𝑭𝑨𝑳𝑻𝑨 𝑻𝑼 𝑨𝑴𝑶𝑹'} ❖─╮
│
│  💍 Menciona o responde a
│     la persona que robó
│     tu corazón.
│
╰──────────────────────╯
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
➤ Ejemplo: .casarse @usuario
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`
      });
    }
    if (target === sender) {
      return sock.sendMessage(from, {
        text:
`╭─❖ 🪞 ${'𝑨𝑴𝑶𝑹 𝑷𝑹𝑶𝑷𝑰𝑶'} ❖─╮
│
│  💔 No puedes casarte
│     contigo mismo/a.
│
│  ✨ Primero busca a alguien
│     especial ahí afuera.
│
╰────────────────────────╯`
      });
    }
    if (estaCasado(sender)) {
      return sock.sendMessage(from, {
        text:
`╭─❖ 💔 ${'𝒀𝑨 𝑻𝑰𝑬𝑵𝑬𝑺 𝑷𝑨𝑹𝑬𝑱𝑨'} ❖─╮
│
│  💍 Ya estás casado/a.
│
│  ➤ Usa .divorciarse primero
│     si quieres volver a
│     intentarlo con alguien más.
│
╰────────────────────────────╯`
      });
    }
    if (estaCasado(target)) {
      return sock.sendMessage(from, {
        text:
`╭─❖ 💔 ${'𝑪𝑶𝑹𝑨𝒁𝑶́𝑵 𝑶𝑪𝑼𝑷𝑨𝑫𝑶'} ❖─╮
│
│  💍 Esa persona ya está
│     comprometida con alguien.
│
╰────────────────────────╯`
      });
    }
    if (propuestasPendientes.has(target)) {
      return sock.sendMessage(from, {
        text:
`╭─❖ 💌 ${'𝑷𝑹𝑶𝑷𝑼𝑬𝑺𝑻𝑨 𝑬𝑵 𝑬𝑺𝑷𝑬𝑹𝑨'} ❖─╮
│
│  💍 Esa persona ya tiene
│     una propuesta pendiente.
│
│  ⏳ Espera a que responda
│     antes de intentarlo.
│
╰────────────────────────────╯`
      });
    }

    const timeout = setTimeout(() => {
      propuestasPendientes.delete(target);
      sock.sendMessage(from, {
        text:
`╭─❖ ⌛ ${'𝑷𝑹𝑶𝑷𝑼𝑬𝑺𝑻𝑨 𝑬𝑿𝑷𝑰𝑹𝑨𝑫𝑨'} ❖─╮
│
│  💔 El tiempo se agotó y la
│     propuesta de matrimonio
│     quedó en el olvido...
│
│  🥀 Quizás en otra ocasión.
│
╰────────────────────────────╯`
      });
    }, 60000);

    propuestasPendientes.set(target, {
      proposer: sender,
      chatJid: from,
      timeout,
      tipo: 'matrimonio'
    });

    const senderName = '@' + sender.split('@')[0];
    const targetName = '@' + target.split('@')[0];

    await sock.sendMessage(from, {
      text:
`╔═══════════════════════════╗
║   💍✨ ${'𝑷𝑹𝑶𝑷𝑼𝑬𝑺𝑻𝑨 𝑫𝑬 𝑨𝑴𝑶𝑹'} ✨💍   ║
╚═══════════════════════════╝

　　　${senderName}
　　　　 💕
　　　　 ▼
　　　💍 🌹 💍
　　　　 ▲
　　　　 💕
　　　${targetName}

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
✧ ${senderName}, de rodillas y con
   el corazón en la mano, le
   propone matrimonio a ${targetName} 💐
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

⏳ ${targetName}, tienes 1 minuto
   para responder con *.aceptar*
   o *.rechazar*

✦･｡ﾟ✧･｡ﾟ 💘 ${'¿𝑺𝑬𝑹𝑨́𝑵 𝑭𝑬𝑳𝑰𝑪𝑬𝑺 𝑷𝑨𝑹𝑨 𝑺𝑰𝑬𝑴𝑷𝑹𝑬?'} 💘 ✧･｡ﾟ✧･｡ﾟ✦`,
      mentions: [sender, target]
    });
  }
};
