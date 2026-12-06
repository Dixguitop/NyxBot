import { getWarnCount } from './warn.js';
import { getWarnLimit } from './setwarn.js';

import { marcoMod } from '../../utils/diseno.js';
function getTargetJid(msg, args) {
  const contextInfo = msg.message?.extendedTextMessage?.contextInfo;
  const quotedJid = contextInfo?.participant;
  const mentionedJid = contextInfo?.mentionedJid?.[0];
  const numberArg = args[0]?.replace(/\D/g, '');

  if (quotedJid) return quotedJid;
  if (mentionedJid) return mentionedJid;
  if (numberArg) return `${numberArg}@s.whatsapp.net`;
  return null;
}

export default {
  name: 'warns',
  aliases: ['advertencias'],
  description: 'Muestra cuántas advertencias tiene un miembro',
  category: 'Moderación',
  execute: async (sock, msg, args, from, commands) => {
    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(
        from,
        { text: marcoMod('⚠️', 'SOLO EN GRUPOS', `Este comando solo funciona dentro de un 👥 grupo.`) },
        { quoted: msg }
      );
    }

    const sender = msg.key.participant || msg.key.remoteJid;
    const target = getTargetJid(msg, args) || sender;
    const numero = target.split('@')[0];

    const conteo = getWarnCount(from, numero);
    const limite = getWarnLimit(from);

    await sock.sendMessage(
      from,
      {
        text:
          `📋 ✦ *ADVERTENCIAS* ✦ 📋\n▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n` +
          `👤 @${numero}\n` +
          `⚠️ Tiene: *${conteo}/${limite}*`,
        mentions: [target],
      },
      { quoted: msg }
    );
  },
};