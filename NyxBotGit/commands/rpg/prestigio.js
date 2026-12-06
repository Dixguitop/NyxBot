import {
  getUsuario,
  puedePrestigiar,
  prestigiar,
  multiplicadorPrestigio,
  tituloPrestigio,
  NIVEL_MAXIMO,
} from '../../database/rpgDatabase.js';
import { resolverId } from '../../utils/resolverId.js';

import { marcoRpg } from '../../utils/diseno.js';
export default {
  name: 'prestigio',
  aliases: ['prestige'],
  description: '『 🌟 』Reinicia tu progreso a cambio de un bono permanente',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    let sender = msg.key.participant || msg.key.remoteJid;
    sender = await resolverId(sock, sender);

    const usuario = getUsuario(sender);
    const bonoActual = Math.round((multiplicadorPrestigio(usuario) - 1) * 100);

    if (!puedePrestigiar(usuario)) {
      return sock.sendMessage(
        from,
        {
          text: marcoRpg('🌟', '𝐏𝐑𝐄𝐒𝐓𝐈𝐆𝐈𝐎', `Necesitas llegar al nivel ${NIVEL_MAXIMO} para poder prestigiar.
🔹 Tu nivel actual: ${usuario.nivel}/${NIVEL_MAXIMO}
✨ Prestigios acumulados: ${usuario.prestigio || 0} (+${bonoActual}% monedas/xp)

Al prestigiar reinicias: nivel, xp, monedas, inventario y
estadísticas. A cambio, ganas un +3% permanente extra a TODAS
tus monedas y xp futuras. Es un bono pequeño a propósito, para
que sea un logro de largo plazo.`)
        },
        { quoted: msg }
      );
    }

    if (args[0]?.toLowerCase() !== 'confirmar') {
      return sock.sendMessage(
        from,
        {
          text: marcoRpg('🌟', '𝐏𝐑𝐄𝐒𝐓𝐈𝐆𝐈𝐎 𝐃𝐈𝐒𝐏𝐎𝐍𝐈𝐁𝐋𝐄', `¡Llegaste al nivel ${NIVEL_MAXIMO}! Puedes prestigiar ahora.

⚠️ Esto reiniciará TODO: nivel, xp, monedas, inventario y
estadísticas repartidas. A cambio, tu prestigio subirá a
${(usuario.prestigio || 0) + 1} y tu bono permanente pasará de
+${bonoActual}% a +${Math.round(((usuario.prestigio || 0) + 1) * 3)}% en monedas y xp.

✅ Si estás seguro, escribe: *.prestigio confirmar*`)
        },
        { quoted: msg }
      );
    }

    const resultado = prestigiar(sender);
    if (!resultado.ok) {
      return sock.sendMessage(from, { text: marcoRpg('❌', 'ERROR', 'No se pudo prestigiar. Intenta de nuevo.') }, { quoted: msg });
    }

    const rango = tituloPrestigio(resultado.prestigio);
    const lineaRango = rango ? `👑 Rango: ${rango}\n` : '';

    return sock.sendMessage(
      from,
      {
        text:
`╔═━━━〔 🌟 ¡𝐏𝐑𝐄𝐒𝐓𝐈𝐆𝐈𝐎! 🌟 〕━━━═╗
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

Reiniciaste todo tu progreso.
✨ Prestigio: ${resultado.prestigio}
${lineaRango}💰⭐ Bono permanente: +${Math.round(resultado.prestigio * 3)}% monedas/xp

Vuelves a empezar desde nivel 1, pero cada moneda y cada xp
que ganes de ahora en adelante rinde un poco más. ¡Suerte!

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╚══════════════════════════════════════╝`
      },
      { quoted: msg }
    );
  },
};
