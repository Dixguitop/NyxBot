import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';

export default {
  name: 'add',
  aliases: ['añadir', 'agregar'],
  description: '『 ➕ 』Añade a un miembro al grupo usando su número',
  category: 'Moderación',
  execute: async (sock, msg, args, from, commands) => {
    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ ⚠️ *SOLO EN GRUPOS* ❖─╮
│
│  Este comando solo funciona
│  dentro de un 👥 grupo.
│
╰──────────────────────╯`,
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
`╭─❖ ⛔ *ACCESO DENEGADO* ❖─╮
│
│  Solo los 👮 *admins* del
│  grupo pueden añadir
│  miembros.
│
╰──────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    const numberArg = args[0]?.replace(/\D/g, '');

    if (!numberArg) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ 📎 *FALTA EL NÚMERO* ❖─╮
│
│  Escribe el número completo
│  con código de país.
│
│  ✦ Ejemplo:
│  ▸ *.add 573001234567*
│
╰──────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    const target = `${numberArg}@s.whatsapp.net`;

    try {
      const result = await sock.groupParticipantsUpdate(from, [target], 'add');
      const status = result?.[0]?.status;

      if (status === '403') {
        return sock.sendMessage(
          from,
          {
            text:
`╭─❖ 🚫 *NO SE PUDO AÑADIR* ❖─╮
│
│  El número \`${numberArg}\` tiene
│  su privacidad configurada
│  para no ser añadido
│  directamente a grupos.
│
╰──────────────────────╯`,
          },
          { quoted: msg }
        );
      }

      if (status === '408' || status === '404') {
        return sock.sendMessage(
          from,
          {
            text:
`╭─❖ ⚠️ *NÚMERO INVÁLIDO* ❖─╮
│
│  El número \`${numberArg}\` no
│  existe en WhatsApp o no
│  fue encontrado.
│
╰──────────────────────╯`,
          },
          { quoted: msg }
        );
      }
    } catch (error) {
      console.error('❌ Error al añadir miembro:', error);
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ 💢 *NO SE PUDO* ❖─╮
│
│  No logré añadir al número.
│  Verifica que el bot 🤖 sea
│  admin del grupo.
│
╰──────────────────╯`,
        },
        { quoted: msg }
      );
    }

    await sock.sendMessage(
      from,
      {
        text:
`┌─「 ➕ *𝗠𝗜𝗘𝗠𝗕𝗥𝗢 𝗔Ñ𝗔𝗗𝗜𝗗𝗢* 」
│
│ 📱 Número: \`${numberArg}\`
│ ✅ Añadido al grupo con éxito 🎉
│
└─「 🚀 𝐍𝐲𝐱𝐁𝐨𝐭 」`,
      },
      { quoted: msg }
    );
  },
};