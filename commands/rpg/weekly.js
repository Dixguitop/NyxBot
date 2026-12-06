import {
  getUsuario,
  agregarMonedas,
  ponerCooldown,
  obtenerCooldown,
  formatearTiempoRestante,
} from '../../database/rpgDatabase.js';
import { resolverId } from '../../utils/resolverId.js';

const COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
const RECOMPENSA_BASE = 500;
const BONUS_MAX_RACHA = 1000;

export default {
  name: 'weekly',
  aliases: ['semanal'],
  description: '『 🗓️ 』Reclama tu recompensa semanal de monedas',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    let sender = msg.key.participant || msg.key.remoteJid;
    sender = await resolverId(sock, sender);
    const senderName = '@' + sender.split('@')[0];

    const restante = obtenerCooldown(sender, 'weekly');
    if (restante > 0) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ ⏳ *YA RECLAMADO* ❖─╮
│
│  ${senderName}, ya reclamaste
│  tu recompensa semanal.
│
│  🔹 Vuelve en:
│  ▸ *${formatearTiempoRestante(restante)}*
│
╰──────────────────────╯`,
          mentions: [sender]
        },
        { quoted: msg }
      );
    }

    const usuario = getUsuario(sender);
    const racha = (usuario.rachas?.weekly || 0) + 1;

    const bonusRacha = Math.min(racha * 50, BONUS_MAX_RACHA);
    const total = RECOMPENSA_BASE + bonusRacha;
    const rachaTope = bonusRacha >= BONUS_MAX_RACHA ? ' (🔒 tope alcanzado)' : '';

    ponerCooldown(sender, 'weekly', COOLDOWN_MS);
    const usuarioActualizado = agregarMonedas(sender, total);

    if (usuarioActualizado.rachas) usuarioActualizado.rachas.weekly = racha;

    return sock.sendMessage(
      from,
      {
        text:
`┌─「 🗓️ *𝗥𝗘𝗖𝗢𝗠𝗣𝗘𝗡𝗦𝗔 𝗦𝗘𝗠𝗔𝗡𝗔𝗟* 」
│
│ 👤 ${senderName}
│
│ 🪙 Base       : +${RECOMPENSA_BASE}
│ 🔥 Racha (S${racha}) : +${bonusRacha}${rachaTope}
│ ✦ Total      : *+${total} monedas*
│
│ 💵 Saldo actual: *${usuarioActualizado.monedas}*
│
└─「 🚀 𝐍𝐲𝐱𝐁𝐨𝐭 」`,
        mentions: [sender]
      },
      { quoted: msg }
    );
  },
};