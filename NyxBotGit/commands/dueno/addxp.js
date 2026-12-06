import { isOwner } from '../../config/config.js';
import { agregarXp, tituloPorNivel } from '../../database/rpgDatabase.js';
import { resolverId } from '../../utils/resolverId.js';

export default {
  name: 'addxp',
  aliases: ['agregarxp'],
  description: 'Agrega XP a un usuario (solo owner)',
  category: 'Dueño',
  execute: async (sock, msg, args, from, commands) => {
    if (!isOwner(msg)) {
      return sock.sendMessage(
        from,
        {
          text: `╔═══════ ⚔️ 👑 ⚔️ ═══════╗
      *𝘼𝘾𝘾𝙀𝙎𝙊 𝘿𝙀𝙉𝙀𝙂𝘼𝘿𝙊*
╚═══════ ⚔️ 👑 ⚔️ ═══════╝

🚫 Este comando pertenece al
👑 *Administrador Supremo* del reino.

🛡️ Los aventureros no tienen
permiso para otorgar experiencia.

✨ _Solo el Owner puede usar este comando._`,
        },
        { quoted: msg }
      );
    }

    const mencionado = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
    const citado = msg.message?.extendedTextMessage?.contextInfo?.participant;
    let targetId = mencionado || citado;

    targetId = await resolverId(sock, targetId);

    if (!targetId) {
      return sock.sendMessage(
        from,
        {
          text: `╔═══════ 🎯 ⚜️ 🎯 ═══════╗
      *𝙊𝘽𝙅𝙀𝙏𝙄𝙑𝙊 𝙉𝙊 𝙀𝙉𝘾𝙊𝙉𝙏𝙍𝘼𝘿𝙊*
╚═══════ 🎯 ⚜️ 🎯 ═══════╝

👤 Debes mencionar o responder
al mensaje del aventurero que
recibirá la experiencia.

📖 *Ejemplo de uso:*
➜ *.addxp @usuario 100*`,
        },
        { quoted: msg }
      );
    }

    const cantidad = parseInt(args.find((a) => /^\d+$/.test(a)), 10);

    if (!cantidad || cantidad <= 0) {
      return sock.sendMessage(
        from,
        {
          text: `╔═══════ 💠 📜 💠 ═══════╗
      *𝙓𝙋 𝙄𝙉𝙑𝘼́𝙇𝙄𝘿𝘼*
╚═══════ 💠 📜 💠 ═══════╝

⚠️ Debes indicar una cantidad
de experiencia válida.

✨ Solo se aceptan números
mayores que *0*.

📖 *Ejemplo:*
➜ *.addxp @usuario 100*`,
        },
        { quoted: msg }
      );
    }

    const { usuario, subioNivel, nivelesGanados } = agregarXp(targetId, cantidad);
    const numeroTarget = targetId.split('@')[0];

    let texto = `╔══════════ ⚜️ ✨ ⚜️ ══════════╗
        *𝙍𝙀𝘾𝙊𝙈𝙋𝙀𝙉𝙎𝘼 𝘾𝙊𝙉𝘾𝙀𝘿𝙄𝘿𝘼*
╚══════════ ⚜️ ✨ ⚜️ ══════════╝

🎉 *¡La experiencia fue otorgada con éxito!*

╭─────────────── ⚔️
👤 Aventurero:
➜ @${numeroTarget}

💠 Experiencia obtenida:
➜ *+${cantidad.toLocaleString()} XP*

📊 Estado actual:
⚡ XP » *${usuario.xp}/${usuario.xpMax}*
🏅 Nivel » *${usuario.nivel}*
👑 Título » *${tituloPorNivel(usuario.nivel)}*
╰──────────────────`;

    if (subioNivel) {
      texto += `

╔══════════ 🌟 ══════════╗
        *¡𝙉𝙄𝙑𝙀𝙇 𝘼𝙐𝙈𝙀𝙉𝙏𝘼𝘿𝙊!*
╚══════════ 🌟 ══════════╝

🎊 El aventurero ha ascendido
🏆 *${nivelesGanados} nivel${nivelesGanados > 1 ? 'es' : ''}*.

⚔️ Su poder aumenta...
✨ ¡Que continúe la aventura!`;
    }

    return sock.sendMessage(
      from,
      {
        text: texto,
        mentions: [targetId],
      },
      { quoted: msg }
    );
  },
};