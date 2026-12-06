import { ajustarNivel } from '../../database/rpgDatabase.js';
import { isOwner } from '../../config/config.js';
import { resolverId } from '../../utils/resolverId.js';

export default {
  name: 'nivel',
  aliases: ['level', 'setnivel'],
  description: '👑 [OWNER] Suma o resta niveles a ti mismo o a otro miembro. Uso: .nivel add/del @usuario <nivel>',
  category: 'Dueño',

  async execute(sock, msg, args, from) {
    if (!isOwner(msg)) {
      return sock.sendMessage(from, {
        text: `╭─❍ ⛔ *ACCESO DENEGADO* ⛔ ❍─╮\n│\n│ 🚫 Este comando es exclusivo\n│ del *Owner* del bot.\n│\n╰────────────────────╯`,
      });
    }

    const uso = `╭─❍ ⚠️ *USO INCORRECTO* ⚠️ ❍─╮\n│\n│ 📜 *.nivel add* @user <nivel>\n│ 📜 *.nivel del* @user <nivel>\n│\n│ 💡 Ejemplo:\n│ ➜ .nivel add @pedro 50\n│ ➜ .nivel del @pedro 100\n│\n╰────────────────────╯`;

    const subcomando = args[0]?.toLowerCase();
    if (subcomando !== 'add' && subcomando !== 'del') {
      return sock.sendMessage(from, { text: uso });
    }

    const sender = msg.key.participant || msg.key.remoteJid;

    const contextInfo = msg.message?.extendedTextMessage?.contextInfo;
    const mentioned = contextInfo?.mentionedJid?.[0];
    const quotedParticipant = contextInfo?.participant;
    const targetCrudo = mentioned || quotedParticipant || sender;

    const target = await resolverId(sock, targetCrudo);

    const cantidad = parseInt(args.find((a) => !isNaN(a) && a.trim() !== ''));

    if (!cantidad || cantidad <= 0) {
      return sock.sendMessage(from, { text: uso });
    }

    const delta = subcomando === 'add' ? cantidad : -cantidad;
    const { usuario, nivelAnterior, diferencia } = ajustarNivel(target, delta);
    const targetName = '@' + target.split('@')[0];

    const accion = subcomando === 'add' ? '⬆️ Niveles añadidos' : '⬇️ Niveles restados';
    const cambioReal = Math.abs(diferencia);

    const texto = `
╭─❍ 🌟 *NIVELES DEL REINO* 🌟 ❍─╮
│
│ 👑 Autorizado por: *Owner*
│ 🎯 Beneficiario: ${targetName}
│ ${accion}: *${cambioReal.toLocaleString()}*
│ 📊 Nivel anterior: *${nivelAnterior.toLocaleString()}*
│ 📈 Nivel actual: *${usuario.nivel.toLocaleString()}*
│
╰────『 *RPG SYSTEM* 』────╯
`.trim();

    return sock.sendMessage(from, {
      text: texto,
      mentions: [target],
    });
  },
};
