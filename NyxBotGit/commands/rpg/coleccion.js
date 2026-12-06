import { getColeccion, migrarRegistro } from '../../database/gachaDatabase.js';
import { RAREZAS, ELEMENTOS_WUWA, ELEMENTOS_GENSHIN, ELEMENTOS_HSR } from '../../database/personajes.js';
import { resolverId } from '../../lib/resolveJid.js';

const ORDEN_RAREZA = ['mitico', 'legendario', 'epico', 'raro', 'comun'];

const TABLA_ELEMENTOS = {
  wuwa: ELEMENTOS_WUWA,
  genshin: ELEMENTOS_GENSHIN,
  hsr: ELEMENTOS_HSR,
};

export default {
  name: 'coleccion',
  aliases: ['mispersonajes', 'gachainv'],
  description: 'Muestra tu colección de personajes ganados en el gacha',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    let sender = msg.key.participant || msg.key.remoteJid;
    const idResuelto = await resolverId(sock, sender);
    migrarRegistro(sender, idResuelto);
    sender = idResuelto;
    const coleccion = getColeccion(sender);

    if (coleccion.length === 0) {
      return sock.sendMessage(
        from,
        {
          text:
`┌──────────────────┐
   🎴 𝐂𝐎𝐋𝐄𝐂𝐂𝐈Ó𝐍
└──────────────────┘

✧ Todavía no tienes personajes.
🔹 Usa .rw para tirar del gacha.`
        },
        { quoted: msg }
      );
    }

    let valorTotal = 0;
    let totalPersonajes = 0;

    const origenDe = (p) => {
      if (p.elemento) {
        const tabla = TABLA_ELEMENTOS[p.juego] || ELEMENTOS_WUWA;
        const info = tabla[p.elemento];
        return info ? `${info.emoji} ${info.nombre}` : p.elemento;
      }
      return p.anime || '???';
    };

    const bloques = ORDEN_RAREZA
      .map((rareza) => {
        const items = coleccion.filter((p) => p.rareza === rareza);
        if (items.length === 0) return null;

        const info = RAREZAS[rareza];
        const lineas = items.map((p) => {
          valorTotal += info.precioBase * p.cantidad;
          totalPersonajes += p.cantidad;
          return `   ${p.nombre} (${origenDe(p)}) x${p.cantidad}`;
        });

        return `${info.emoji} *${info.nombre}*\n${lineas.join('\n')}`;
      })
      .filter(Boolean);

    const texto =
`╭─━━━〔 🎴 𝐓𝐔 𝐂𝐎𝐋𝐄𝐂𝐂𝐈Ó𝐍 🎴 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

${bloques.join('\n\n')}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
📦 Total: ${totalPersonajes} personajes
💰 Valor si canjeas todo: ${valorTotal} monedas
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

    await sock.sendMessage(from, { text: texto }, { quoted: msg });
  },
};
