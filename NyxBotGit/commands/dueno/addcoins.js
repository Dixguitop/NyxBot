import { agregarMonedas } from '../../database/rpgDatabase.js';
import { isOwner } from '../../config/config.js';
import { resolverId } from '../../utils/resolverId.js';

export default {
  name: 'addcoins',
  aliases: ['addmonedas', 'addmoney'],
  description: '👑 [OWNER] Añade monedas a ti mismo o a otro miembro',
  category: 'Dueño',

  async execute(sock, msg, args, from) {
    if (!isOwner(msg)) {
      return sock.sendMessage(from, {
        text: `╭─❍ ⛔ *ACCESO DENEGADO* ⛔ ❍─╮\n│\n│ 🚫 Este comando es exclusivo\n│ del *Owner* del bot.\n│\n╰────────────────────╯`,
      });
    }

    const sender = msg.key.participant || msg.key.remoteJid;

    const contextInfo = msg.message?.extendedTextMessage?.contextInfo;
    const mentioned = contextInfo?.mentionedJid?.[0];
    const quotedParticipant = contextInfo?.participant;
    const targetCrudo = mentioned || quotedParticipant || sender;

    const target = await resolverId(sock, targetCrudo);

    const cantidad = parseInt(args.find((a) => !isNaN(a) && a.trim() !== ''));

    if (!cantidad || cantidad <= 0) {
      return sock.sendMessage(from, {
        text: `╭─❍ ⚠️ *USO INCORRECTO* ⚠️ ❍─╮\n│\n│ 📜 *.addcoins* <cantidad>\n│ 📜 *.addcoins* @user <cantidad>\n│\n│ 💡 Ejemplo:\n│ ➜ .addcoins 500\n│ ➜ .addcoins @pedro 1000\n│\n╰────────────────────╯`,
      });
    }

    const usuarioActualizado = agregarMonedas(target, cantidad);
    const targetName = '@' + target.split('@')[0];

    const texto = `
╭─❍ 💰 *BANCO DEL REINO* 💰 ❍─╮
│
│ 👑 Autorizado por: *Owner*
│ 🎯 Beneficiario: ${targetName}
│ ✨ Monedas añadidas: *+${cantidad.toLocaleString()}* 🪙
│ 📊 Saldo actual: *${usuarioActualizado.monedas.toLocaleString()} 🪙
│
╰────『 *RPG SYSTEM* 』────╯
`.trim();

    return sock.sendMessage(from, {
      text: texto,
      mentions: [target],
    });
  },
};