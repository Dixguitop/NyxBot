import { obtenerTop, tituloPorNivel } from '../../database/rpgDatabase.js';

const MEDALLAS = ['🥇', '🥈', '🥉'];
const LIMITE_DEFAULT = 10;

export default {
  name: 'rank',
  aliases: ['ranking', 'top', 'toprpg'],
  description: 'Muestra el ranking global de nivel o monedas',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    const modo = (args[0] || '').toLowerCase();
    const porMonedas = ['monedas', 'money', 'coins', 'ricos'].includes(modo);
    const campo = porMonedas ? 'monedas' : 'nivel';

    const top = obtenerTop(campo, LIMITE_DEFAULT);

    if (top.length === 0) {
      return sock.sendMessage(
        from,
        {
          text:
`┌──────────────────┐
   ℹ️ 𝐒𝐈𝐍 𝐃𝐀𝐓𝐎𝐒
└──────────────────┘

✧ Todavía nadie tiene
progreso registrado.

🔹 Usa .trabajar o .pelear
para empezar a subir.`
        },
        { quoted: msg }
      );
    }

    const lineas = top.map((u, i) => {
      const posicion = MEDALLAS[i] || `▸ #${i + 1}`;
      const numero = u.userId.split('@')[0];
      if (porMonedas) {
        return `${posicion} @${numero}\n     ⤷ 💰 ${u.monedas} monedas`;
      }
      return `${posicion} @${numero}\n     ⤷ 🏅 Nivel ${u.nivel} (${u.xp}/${u.xpMax} xp) ${tituloPorNivel(u.nivel)}`;
    });

    const mentions = top.map((u) => u.userId);

    const texto =
`╭─━━━〔 🏆 ${porMonedas ? '𝐑𝐀𝐍𝐊𝐈𝐍𝐆 𝐃𝐄 𝐌𝐎𝐍𝐄𝐃𝐀𝐒' : '𝐑𝐀𝐍𝐊𝐈𝐍𝐆 𝐃𝐄 𝐍𝐈𝐕𝐄𝐋'} 🏆 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

${lineas.join('\n\n')}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
📊 Top ${top.length} global
💡 .rank monedas → ranking por dinero
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

    await sock.sendMessage(from, { text: texto, mentions }, { quoted: msg });
  },
};
