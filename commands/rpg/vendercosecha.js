import { venderCosechas } from '../../database/granjaDatabase.js';
import { agregarMonedas, agregarXp } from '../../database/rpgDatabase.js';
import { resolverId } from '../../utils/resolverId.js';
import { negrita } from '../../lib/fancyText.js';

import { marcoRpg } from '../../utils/diseno.js';
const XP_POR_VENTA = 8;

export default {
  name: 'vendercosecha',
  aliases: ['vendercosechas', 'venderproduccion'],
  description: '『 💰 』Vende toda tu cosecha guardada por monedas',
  category: 'RPG',

  async execute(sock, msg, args, from, commands) {
    let sender = msg.key.participant || msg.key.remoteJid;
    sender = await resolverId(sock, sender);

    const { totalMonedas, detalle } = venderCosechas(sender);

    if (detalle.length === 0) {
      return sock.sendMessage(
        from,
        { text: marcoRpg('🎒', 'INVENTARIO', `No tienes productos en tu cosecha para vender.\n🧺 Usa *.cosechar* primero.`) },
        { quoted: msg }
      );
    }

    const usuarioActualizado = agregarMonedas(sender, totalMonedas);
    const xpGanada = XP_POR_VENTA * detalle.length;
    const { subioNivel, usuario, nivelesGanados } = agregarXp(sender, xpGanada);

    const lineas = detalle
      .map((d) => `${d.semilla.emoji} ${negrita(d.semilla.nombre)} x${d.cantidad} ➜ 💰 ${d.valor.toLocaleString('es-ES')}`)
      .join('\n');

    let texto =
`💰━━━━━━━━━━━━━━━💰
   ${negrita('¡VENTA REALIZADA!')}
💰━━━━━━━━━━━━━━━💰

${lineas}

✨ Total ganado: *${totalMonedas.toLocaleString('es-ES')} monedas*
🌟 Experiencia: +${xpGanada} xp
💵 Saldo actual: *${usuarioActualizado.monedas.toLocaleString('es-ES')}*`;

    if (subioNivel) {
      texto += `\n\n🎉 *¡SUBISTE ${nivelesGanados > 1 ? `${nivelesGanados} NIVELES` : 'DE NIVEL'}!* Ahora eres nivel ${usuario.nivel} 🏅`;
    }

    return sock.sendMessage(from, { text: texto }, { quoted: msg });
  }
};
