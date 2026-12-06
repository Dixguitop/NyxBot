import { propuestasPendientes } from '../../utils/propuestas.js';
import { resolverId } from '../../utils/resolverId.js';

export default {
  name: 'rechazar',
  category: 'Diversión',
  description: '『 💔 』Rechaza una propuesta de matrimonio o una solicitud de divorcio pendiente',
  execute: async (sock, msg) => {
    const from = msg.key.remoteJid;
    const sender = await resolverId(sock, msg.key.participant || from);

    const propuesta = propuestasPendientes.get(sender);
    if (!propuesta) {
      return sock.sendMessage(from, {
        text:
`╭─❰ 💔 SIN PROPUESTAS ❱──╮
│
│  No tienes ninguna
│  propuesta de matrimonio
│  ni solicitud de divorcio
│  pendiente en este momento.
│
╰──────────────⧫`
      });
    }

    clearTimeout(propuesta.timeout);
    propuestasPendientes.delete(sender);

    const proposerName = '@' + propuesta.proposer.split('@')[0];
    const senderName = '@' + sender.split('@')[0];

    if (propuesta.tipo === 'divorcio') {
      return sock.sendMessage(from, {
        text:
`╭─❖ 💞 ${'𝑺𝑬𝑮𝑼𝑰𝑹𝑬𝑴𝑶𝑺 𝑱𝑼𝑵𝑻𝑶𝑺'} ❖─╮
│
│  ${senderName} decidió no
│  aceptar la separación.
│
│  💍 ${proposerName} y ${senderName}
│     siguen siendo pareja.
│
│  🌹 A veces vale la pena
│     luchar por el amor.
│
╰────────────────────────────╯`,
        mentions: [propuesta.proposer, sender]
      });
    }

    return sock.sendMessage(from, {
      text:
`╭─❖ 💔 ${'𝑷𝑹𝑶𝑷𝑼𝑬𝑺𝑻𝑨 𝑹𝑬𝑪𝑯𝑨𝒁𝑨𝑫𝑨'} ❖─╮
│
│  🥀 ${senderName} ha decidido
│     no aceptar la propuesta
│     de ${proposerName}.
│
│  💭 "No es el momento, ni
│      la persona indicada
│      para mí..."
│
│  🕊️ ${proposerName}, respira,
│     el corazón sana con
│     el tiempo.
│
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
✧ ${senderName} agradece el
   gesto, pero su corazón
   ha elegido otro camino. 🌧️
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

　　🥀　　 💧　　🥀

╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╮
　　 𝙉𝙤 𝙩𝙤𝙙𝙤 𝙚𝙨𝙩𝙖𝙗𝙖 𝙙𝙚𝙨𝙩𝙞𝙣𝙖𝙙𝙤
　　　　 𝙖 𝙨𝙚𝙧... 🕊️
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╯`,
      mentions: [propuesta.proposer, sender]
    });
  }
};
