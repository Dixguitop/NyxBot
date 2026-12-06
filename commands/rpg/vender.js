import { getColeccion, quitarPersonaje, vaciarColeccion, migrarRegistro } from '../../database/gachaDatabase.js';
import { RAREZAS } from '../../database/personajes.js';
import { agregarMonedas } from '../../database/rpgDatabase.js';
import { resolverId } from '../../lib/resolveJid.js';

import { marcoRpg } from '../../utils/diseno.js';
export default {
  name: 'vender',
  aliases: ['venderpersonaje'],
  description: 'Vende personajes de tu colección por monedas. Uso: .vender <nombre> | .vender todos',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    let sender = msg.key.participant || msg.key.remoteJid;
    const idResuelto = await resolverId(sock, sender);
    migrarRegistro(sender, idResuelto);
    sender = idResuelto;

    const texto = args.join(' ').trim();

    if (!texto) {
      return sock.sendMessage(
        from,
        {
          text: marcoRpg('⚠️', 'AVISO', `Indica qué quieres vender.
🔹 .vender <nombre> — vende un solo personaje
🔹 .vender todos — vende toda tu colección

🎒 Usa .coleccion para ver tus personajes.`)
        },
        { quoted: msg }
      );
    }

    if (texto.toLowerCase() === 'todos') {
      const coleccion = getColeccion(sender);

      if (coleccion.length === 0) {
        return sock.sendMessage(
          from,
          { text: marcoRpg('🎴', 'COLECCIÓN', 'Tu colección está vacía, no hay nada que vender.') },
          { quoted: msg }
        );
      }

      let totalMonedas = 0;
      let totalPersonajes = 0;
      const resumenPorRareza = {};

      for (const personaje of coleccion) {
        const info = RAREZAS[personaje.rareza];
        const ganancia = info.precioBase * personaje.cantidad;
        totalMonedas += ganancia;
        totalPersonajes += personaje.cantidad;
        resumenPorRareza[personaje.rareza] = (resumenPorRareza[personaje.rareza] || 0) + personaje.cantidad;
      }

      vaciarColeccion(sender);
      const usuario = agregarMonedas(sender, totalMonedas);

      const lineasResumen = Object.entries(resumenPorRareza)
        .map(([rareza, cantidad]) => `   ${RAREZAS[rareza].emoji} ${RAREZAS[rareza].nombre}: x${cantidad}`)
        .join('\n');

      const textoResp =
`╭─━━━〔 💰 𝐕𝐄𝐍𝐓𝐀 𝐓𝐎𝐓𝐀𝐋 💰 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

Vendiste toda tu colección:
${lineasResumen}

📦 Total: ${totalPersonajes} personajes
💰 Recibiste: +${totalMonedas.toLocaleString('es-ES')} monedas
💵 Saldo actual: ${usuario.monedas.toLocaleString('es-ES')}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

      return sock.sendMessage(from, { text: textoResp }, { quoted: msg });
    }

    const personaje = quitarPersonaje(sender, texto);
    if (!personaje) {
      return sock.sendMessage(
        from,
        { text: marcoRpg('⚠️', 'AVISO', `No tienes ningún personaje llamado *${texto}* en tu colección.`) },
        { quoted: msg }
      );
    }

    const info = RAREZAS[personaje.rareza];
    const usuario = agregarMonedas(sender, info.precioBase);

    const textoResp =
`╭─━━━〔 ✅ 𝐕𝐄𝐍𝐓𝐀 𝐄𝐗𝐈𝐓𝐎𝐒𝐀 ✅ 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

Vendiste: ${info.emoji} ${personaje.nombre}
💰 Recibiste: +${info.precioBase.toLocaleString('es-ES')} monedas
💵 Saldo actual: ${usuario.monedas.toLocaleString('es-ES')}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

    await sock.sendMessage(from, { text: textoResp }, { quoted: msg });
  },
};
