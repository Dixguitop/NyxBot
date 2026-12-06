import { agregarMonedas, getUsuario, formatearTiempoRestante, tieneSuerteAbsoluta } from '../../database/rpgDatabase.js';
import { personajeAleatorio, RAREZAS, ELEMENTOS_WUWA, ELEMENTOS_GENSHIN, ELEMENTOS_HSR } from '../../database/personajes.js';
import { ponerCooldownRoll, obtenerCooldownRoll, migrarRegistro, ponerPendiente } from '../../database/gachaDatabase.js';
import { buscarImagenPersonaje } from '../../database/anilist.js';
import { descargarImagen } from '../../utils/descargarImagen.js';
import { buscarImagenPersonajeWuwa } from '../../database/wuwaApi.js';
import { buscarImagenPersonajeGenshin } from '../../database/genshinApi.js';
import { buscarImagenPersonajeHsr } from '../../database/hsrApi.js';
import { resolverId } from '../../lib/resolveJid.js';

import { marcoRpg } from '../../utils/diseno.js';
const COSTO_ROLL = 50;
const COOLDOWN_MS = 8 * 1000;

const JUEGOS = {
  wuwa: {
    elementos: ELEMENTOS_WUWA,
    buscarImagen: buscarImagenPersonajeWuwa,
    fuente: 'la API de Wuthering Waves',
    emojiDefault: '🌊',
  },
  genshin: {
    elementos: ELEMENTOS_GENSHIN,
    buscarImagen: buscarImagenPersonajeGenshin,
    fuente: 'la API de Genshin Impact',
    emojiDefault: '✨',
  },
  hsr: {
    elementos: ELEMENTOS_HSR,
    buscarImagen: buscarImagenPersonajeHsr,
    fuente: 'la API de Honkai Star Rail',
    emojiDefault: '🚂',
  },
};

export default {
  name: 'rw',
  aliases: ['gacha', 'tirar', 'roll'],
  description: `Tira el gacha de personajes anime (cuesta ${COSTO_ROLL} monedas)`,
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    let sender = msg.key.participant || msg.key.remoteJid;
    const idResuelto = await resolverId(sock, sender);
    migrarRegistro(sender, idResuelto);
    sender = idResuelto;

    const restante = obtenerCooldownRoll(sender);
    if (restante > 0) {
      return sock.sendMessage(
        from,
        { text: marcoRpg('⏳', 'ESPERA', `Espera *${formatearTiempoRestante(restante)}* antes de tirar de nuevo.`) },
        { quoted: msg }
      );
    }

    const usuario = getUsuario(sender);
    if (usuario.monedas < COSTO_ROLL) {
      return sock.sendMessage(
        from,
        {
          text: marcoRpg('💸', '𝐌𝐎𝐍𝐄𝐃𝐀𝐒 𝐈𝐍𝐒𝐔𝐅𝐈𝐂𝐈𝐄𝐍𝐓𝐄𝐒', `Cada tirada cuesta ${COSTO_ROLL} monedas.
Te faltan ${COSTO_ROLL - usuario.monedas}.

🔹 Usa .trabajar o .pelear para conseguir más.`)
        },
        { quoted: msg }
      );
    }

    agregarMonedas(sender, -COSTO_ROLL);
    ponerCooldownRoll(sender, COOLDOWN_MS);

    const personaje = personajeAleatorio(usuario.estadisticas?.suerte || 0, tieneSuerteAbsoluta(usuario));
    const rarezaInfo = RAREZAS[personaje.rareza];

    const juegoInfo = personaje.juego ? JUEGOS[personaje.juego] : null;
    const esJuego = !!juegoInfo;

    ponerPendiente(sender, {
      nombre: personaje.nombre,
      anime: personaje.anime,
      elemento: personaje.elemento,
      juego: personaje.juego,
      rareza: personaje.rareza,
    });

    const imagenUrl = esJuego
      ? await juegoInfo.buscarImagen(personaje.nombre)
      : await buscarImagenPersonaje(personaje.nombre);

    const elementoInfo = esJuego ? juegoInfo.elementos[personaje.elemento] : null;
    const lineaOrigen = esJuego
      ? `${elementoInfo?.emoji || juegoInfo.emojiDefault} Elemento: ${elementoInfo?.nombre || personaje.elemento}`
      : `📺 ${personaje.anime}`;

    const caption =
`╭─━━━〔 🎴 𝐆𝐀𝐂𝐇𝐀 🎴 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
${tieneSuerteAbsoluta(usuario) ? '\n👑🍀 ¡𝐒𝐔𝐄𝐑𝐓𝐄 𝐀𝐁𝐒𝐎𝐋𝐔𝐓𝐀!\n' : ''}
${rarezaInfo.emoji} *${rarezaInfo.nombre}*

👤 ${personaje.nombre}
${lineaOrigen}
💰 Valor de canje: ${rarezaInfo.precioBase} monedas

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
⚠️ Todavía no es tuyo — usa *.canjear*
para agregarlo a tu colección.
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

    const imagenBuffer = imagenUrl ? await descargarImagen(imagenUrl) : null;

    if (imagenBuffer) {
      await sock.sendMessage(from, { image: imagenBuffer, caption }, { quoted: msg });
    } else {
      const fuente = esJuego ? juegoInfo.fuente : 'AniList';
      await sock.sendMessage(
        from,
        { text: `${caption}\n\n⚠️ No se encontró imagen para este personaje en ${fuente}.` },
        { quoted: msg }
      );
    }
  },
};
