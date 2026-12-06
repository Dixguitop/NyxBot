import {
  getUsuario,
  agregarMonedas,
  ponerCooldown,
  obtenerCooldown,
  formatearTiempoRestante,
} from '../../database/rpgDatabase.js';
import { resolverId } from '../../utils/resolverId.js';

const COOLDOWN_MS = 24 * 60 * 60 * 1000;
const RECOMPENSA_BASE = 100;
const BONUS_MAX_RACHA = 200;

export default {
  name: 'daily',
  aliases: ['diario'],
  description: 'Reclama tu recompensa diaria de monedas',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    let sender = msg.key.participant || msg.key.remoteJid;
    sender = await resolverId(sock, sender);

    const restante = obtenerCooldown(sender, 'daily');
    if (restante > 0) {
      return sock.sendMessage(
        from,
        {
          text:
`◤━━━━━━━━━━━━━━━━━━◥
   ⏳ 𝐘𝐀 𝐑𝐄𝐂𝐋𝐀𝐌𝐀𝐃𝐎
◣━━━━━━━━━━━━━━━━━━◢

✦ Ya reclamaste tu
recompensa diaria.

🔹 Vuelve en: *${formatearTiempoRestante(restante)}*`
        },
        { quoted: msg }
      );
    }

    const usuario = getUsuario(sender);
    const racha = (usuario.rachas?.daily || 0) + 1;

    const bonusRacha = Math.min(racha * 10, BONUS_MAX_RACHA);
    const total = RECOMPENSA_BASE + bonusRacha;

    ponerCooldown(sender, 'daily', COOLDOWN_MS);
    const usuarioActualizado = agregarMonedas(sender, total);

    if (usuarioActualizado.rachas) usuarioActualizado.rachas.daily = racha;

    return sock.sendMessage(
      from,
      {
        text:
`╭─━━━〔 📅 𝐑𝐄𝐂𝐎𝐌𝐏𝐄𝐍𝐒𝐀 𝐃𝐈𝐀𝐑𝐈𝐀 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

🪙 Base: +${RECOMPENSA_BASE}
🔥 Racha (día ${racha}): +${bonusRacha}
✦ Total: *+${total} monedas*
💵 Tu saldo: ${usuarioActualizado.monedas}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`
      },
      { quoted: msg }
    );
  },
};
