import {
  agregarPrestigio,
  getUsuario,
  multiplicadorPrestigio,
  tituloPrestigio,
} from '../../database/rpgDatabase.js';
import { isOwner } from '../../config/config.js';
import { resolverId } from '../../utils/resolverId.js';

export default {
  name: 'addprest',
  aliases: ['addprestigio', 'addprestige'],
  description: '👑 [OWNER] Añade (o quita) prestigios a otro miembro',
  category: 'Dueño',

  async execute(sock, msg, args, from) {
    if (!isOwner(msg)) {
      return sock.sendMessage(from, {
        text: `╭─❍ ⛔ *ACCESO DENEGADO* ⛔ ❍─╮\n│\n│ 🚫 Este comando es exclusivo\n│ del *Owner* del bot.\n│\n╰────────────────────╯`,
      });
    }

    const contextInfo = msg.message?.extendedTextMessage?.contextInfo;
    const mentioned = contextInfo?.mentionedJid?.[0];
    const quotedParticipant = contextInfo?.participant;
    const targetCrudo = mentioned || quotedParticipant;

    if (!targetCrudo) {
      return sock.sendMessage(from, {
        text: `╭─❍ ⚠️ *USO INCORRECTO* ⚠️ ❍─╮\n│\n│ 📜 *.addprest* @user <cantidad>\n│ 📜 *.addprest* <cantidad> (respondiendo su mensaje)\n│\n│ 💡 Ejemplo:\n│ ➜ .addprest @pedro 3\n│ ➜ .addprest -1 (respondiendo, para quitar)\n│\n╰────────────────────╯`,
      });
    }

    const target = await resolverId(sock, targetCrudo);

    const cantidad = parseInt(args.find((a) => !isNaN(a) && a.trim() !== ''));

    if (!cantidad || cantidad === 0) {
      return sock.sendMessage(from, {
        text: `╭─❍ ⚠️ *USO INCORRECTO* ⚠️ ❍─╮\n│\n│ 📜 *.addprest* @user <cantidad>\n│ 📜 *.addprest* <cantidad> (respondiendo su mensaje)\n│\n│ 💡 Ejemplo:\n│ ➜ .addprest @pedro 3\n│ ➜ .addprest -1 (respondiendo, para quitar)\n│\n╰────────────────────╯`,
      });
    }

    const usuarioActualizado = agregarPrestigio(target, cantidad);
    const targetName = '@' + target.split('@')[0];

    const bono = Math.round((multiplicadorPrestigio(usuarioActualizado) - 1) * 100);
    const rango = tituloPrestigio(usuarioActualizado.prestigio);
    const lineaRango = rango ? `│ 🏅 Rango: ${rango}\n` : '';
    const signo = cantidad > 0 ? '+' : '';

    const texto = `
╭─❍ 🌟 *SALÓN DEL PRESTIGIO* 🌟 ❍─╮
│
│ 👑 Autorizado por: *Owner*
│ 🎯 Beneficiario: ${targetName}
│ ✨ Prestigios aplicados: *${signo}${cantidad}*
│ 📊 Prestigio actual: *${usuarioActualizado.prestigio}* (+${bono}% monedas/xp)
${lineaRango}│
╰────『 *RPG SYSTEM* 』────╯
`.trim();

    return sock.sendMessage(from, {
      text: texto,
      mentions: [target],
    });
  },
};
