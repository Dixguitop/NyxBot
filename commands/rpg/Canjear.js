import { agregarPersonaje, migrarRegistro, obtenerPendiente, limpiarPendiente } from '../../database/gachaDatabase.js';
import { RAREZAS, ELEMENTOS_WUWA, ELEMENTOS_GENSHIN, ELEMENTOS_HSR } from '../../database/personajes.js';
import { resolverId } from '../../lib/resolveJid.js';

import { marcoRpg } from '../../utils/diseno.js';
const TABLA_ELEMENTOS = {
  wuwa: ELEMENTOS_WUWA,
  genshin: ELEMENTOS_GENSHIN,
  hsr: ELEMENTOS_HSR,
};

function origenDe(pendiente) {
  if (pendiente.elemento) {
    const tabla = TABLA_ELEMENTOS[pendiente.juego] || ELEMENTOS_WUWA;
    const info = tabla[pendiente.elemento];
    return info ? `${info.emoji} ${info.nombre}` : pendiente.elemento;
  }
  return pendiente.anime || '???';
}

export default {
  name: 'canjear',
  aliases: ['cr', 'claim'],
  description: 'Reclama el personaje que ganaste con .rw y lo agrega a tu colección',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    let sender = msg.key.participant || msg.key.remoteJid;
    const idResuelto = await resolverId(sock, sender);
    migrarRegistro(sender, idResuelto);
    sender = idResuelto;

    const pendiente = obtenerPendiente(sender);

    if (!pendiente) {
      return sock.sendMessage(
        from,
        {
          text: marcoRpg('⚠️', 'AVISO', `No tienes ningún personaje pendiente por canjear.
🔹 Usa .rw primero para tirar del gacha.`)
        },
        { quoted: msg }
      );
    }

    const info = RAREZAS[pendiente.rareza];

    agregarPersonaje(sender, {
      nombre: pendiente.nombre,
      anime: pendiente.anime,
      elemento: pendiente.elemento,
      juego: pendiente.juego,
      rareza: pendiente.rareza,
    });

    limpiarPendiente(sender);

    const texto =
`✅ *𝐂𝐀𝐍𝐉𝐄 𝐄𝐗𝐈𝐓𝐎𝐒𝐎*

${info.emoji} ${pendiente.nombre} (${origenDe(pendiente)}) se agregó a tu colección.

🎒 Usa .coleccion para verlo.
💱 Usa .vender para venderlo por monedas.`;

    await sock.sendMessage(from, { text: texto }, { quoted: msg });
  },
};
