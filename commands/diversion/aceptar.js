import { registrarMatrimonio, romperMatrimonio } from '../../utils/matrimonios.js';
import { propuestasPendientes } from '../../utils/propuestas.js';
import { resolverId } from '../../utils/resolverId.js';
import { marcarMision } from '../../database/misionesDatabase.js';

export default {
  name: 'aceptar',
  category: 'Diversión',
  description: '『 💍 』Acepta una propuesta de matrimonio o una solicitud de divorcio pendiente',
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
      romperMatrimonio(sender);
      marcarMision(sender, 'amor');

      return sock.sendMessage(from, {
        text:
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╮
　　　  💔  𝑭𝑰𝑵 𝑫𝑬𝑳 𝑨𝑴𝑶𝑹  💔
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╯

　　　${proposerName}
　　　　 │
　　　　 ✂️
　　　　 │
　　　${senderName}

　　🥀　　　🌧️　　　🥀

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
✧ ${senderName} aceptó la
   separación. ${proposerName}
   y ${senderName} han decidido
   separar sus caminos...
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

　　　  😢  ​ ​ ​ ​ ​ ​ 💧
　　　　　  ​ ​ ​ ​ ​💧
　　　　　　  ​ ​ ​💧

𝘵𝘢𝘭 𝘷𝘦𝘻 𝘦𝘭 𝘵𝘪𝘦𝘮𝘱𝘰 𝘴𝘢𝘯𝘦 𝘭𝘰 𝘲𝘶𝘦
𝘦𝘭 𝘢𝘮𝘰𝘳 𝘯𝘰 𝘱𝘶𝘥𝘰 𝘴𝘰𝘴𝘵𝘦𝘯𝘦𝘳...

╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╮
　　 𝘿𝙚𝙨𝙘𝙖𝙣𝙨𝙖 𝙚𝙣 𝙥𝙖𝙯, 𝙖𝙢𝙤𝙧 🕊️
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╯`,
        mentions: [propuesta.proposer, sender]
      });
    }

    registrarMatrimonio(propuesta.proposer, sender);
    marcarMision(sender, 'amor');

    await sock.sendMessage(from, {
      text:
`╭───❰ 💒 ¡NOS CASAMOS! ❱───╮
│
│  ✨ Entre pétalos y aplausos,
│  hoy nace una nueva unión...
│
│  💍 ${proposerName}
│      💞
│  💍 ${senderName}
│
│  🎉 ¡Felicidades a la
│  nueva pareja! 🥂🎊
│
╰──────────────⧫`,
      mentions: [propuesta.proposer, sender]
    });
  }
};
