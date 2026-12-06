import { obtenerPareja } from '../../utils/matrimonios.js';
import { propuestasPendientes } from '../../utils/propuestas.js';
import { normalizeJid } from '../../utils/jid.js';

export default {
  name: 'divorciarse',
  category: 'Diversión',
  description: 'Solicita el divorcio a tu pareja actual (debe confirmar con .aceptar o .rechazar)',
  execute: async (sock, msg) => {
    const from = msg.key.remoteJid;
    const sender = normalizeJid(msg.key.participant || from);

    const pareja = normalizeJid(obtenerPareja(sender));
    if (!pareja) {
      return sock.sendMessage(from, {
        text:
`╭─❖ 🥀 ${'𝑺𝑶𝑳𝑬𝘿𝑨𝑫'} ❖─╮
│
│  💭 No estás casado/a
│     con nadie.
│
│  ✧ A veces caminar solo
│     también es un camino.
│
╰────────────────────────╯`
      });
    }

    if (propuestasPendientes.has(pareja)) {
      return sock.sendMessage(from, {
        text:
`╭─❖ 💌 ${'𝑺𝑶𝑳𝑰𝑪𝑰𝑻𝑼𝑫 𝑬𝑵 𝑬𝑺𝑷𝑬𝑹𝑨'} ❖─╮
│
│  💍 Tu pareja ya tiene una
│     propuesta o solicitud
│     pendiente.
│
│  ⏳ Espera a que responda
│     antes de intentarlo.
│
╰────────────────────────────╯`
      });
    }

    const timeout = setTimeout(() => {
      propuestasPendientes.delete(pareja);
      sock.sendMessage(from, {
        text:
`╭─❖ ⌛ ${'𝑺𝑶𝑳𝑰𝑪𝑰𝑻𝑼𝑫 𝑬𝑿𝑷𝑰𝑹𝑨𝑫𝑨'} ❖─╮
│
│  💭 El tiempo se agotó y la
│     solicitud de divorcio
│     quedó sin respuesta...
│
│  💞 Siguen siendo pareja.
│
╰────────────────────────────╯`
      });
    }, 60000);

    propuestasPendientes.set(pareja, {
      proposer: sender,
      chatJid: from,
      timeout,
      tipo: 'divorcio'
    });

    const senderName = '@' + sender.split('@')[0];
    const parejaName = '@' + pareja.split('@')[0];

    await sock.sendMessage(from, {
      text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╮
　　　  💔  𝑺𝑶𝑳𝑰𝑪𝑰𝑻𝑼𝑫 𝑫𝑬 𝑫𝑰𝑽𝑶𝑹𝑪𝑰𝑶  💔
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╯

　　　${senderName}
　　　　 │
　　　　 ✂️❓
　　　　 │
　　　${parejaName}

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
✧ ${senderName} ha pedido
   el divorcio de ${parejaName}...
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

⏳ ${parejaName}, tienes 1 minuto
   para responder con *.aceptar*
   o *.rechazar*

🥀 ¿𝘴𝘦 𝘢𝘱𝘢𝘨𝘢𝘳𝘢́ 𝘦𝘴𝘵𝘦 𝘢𝘮𝘰𝘳,
   𝘰 𝘭𝘰𝘨𝘳𝘢𝘳𝘢́𝘯 𝘴𝘦𝘨𝘶𝘪𝘳 𝘫𝘶𝘯𝘵𝘰𝘴? 🥀`,
      mentions: [sender, pareja]
    });
  }
};
