import { agregarMonedas } from '../../database/rpgDatabase.js';
import { obtenerRegistro, marcarPagado, marcarBonoPagado } from '../../database/misionesDatabase.js';

const RECOMPENSA_POR_MISION = 12000;
const BONO_TODAS_COMPLETAS = 40000;

const CATALOGO = [
  { tipo: 'empresa', emoji: '🏢', nombre: 'Cobra las ganancias de tu empresa', comando: '.empresa cobrar' },
  { tipo: 'amor', emoji: '💘', nombre: 'Cásate, acepta una propuesta o resuelve un divorcio', comando: '.casarse / .aceptar' },
  { tipo: 'inversion', emoji: '💼', nombre: 'Realiza una inversión', comando: '.invertir <monto>' },
  { tipo: 'subastaVender', emoji: '🔨', nombre: 'Pon algo en subasta', comando: '.subasta item / .subasta personaje' },
  { tipo: 'subastaPujar', emoji: '💸', nombre: 'Puja en una subasta', comando: '.subasta pujar' },
];

export default {
  name: 'misiones',
  category: 'RPG',
  description: 'Misiones diarias del grupo con buenas recompensas en monedas',
  execute: async (sock, msg, args, from) => {
    const chatFrom = from || msg.key.remoteJid;
    const sender = msg.key.participant || chatFrom;
    const sub = (args[0] || '').toLowerCase();

    const registro = obtenerRegistro(sender);
    const completadas = CATALOGO.filter((m) => registro.progreso[m.tipo]).length;

    if (sub === 'reclamar') {
      let totalGanado = 0;
      const reclamadasAhora = [];

      for (const mision of CATALOGO) {
        if (registro.progreso[mision.tipo] && !registro.pagado[mision.tipo]) {
          marcarPagado(sender, mision.tipo);
          totalGanado += RECOMPENSA_POR_MISION;
          reclamadasAhora.push(mision);
        }
      }

      const todasCompletas = CATALOGO.every((m) => registro.progreso[m.tipo]);
      let bono = 0;
      if (todasCompletas && !registro.bonoPagado) {
        bono = BONO_TODAS_COMPLETAS;
        marcarBonoPagado(sender);
      }

      if (totalGanado === 0 && bono === 0) {
        return sock.sendMessage(chatFrom, {
          text:
`╭─❖ 📭 ${'𝑵𝑨𝑫𝑨 𝑸𝑼𝑬 𝑹𝑬𝑪𝑳𝑨𝑴𝑨𝑹'} ❖─╮
│
│  No tienes recompensas
│  pendientes por cobrar.
│
│  ➤ Usa .misiones para ver
│     tu progreso de hoy.
│
╰────────────────────────────╯`
        });
      }

      const total = totalGanado + bono;
      agregarMonedas(sender, total);

      let texto = `╔═══════════════════════════╗\n║   🎁✨ ${'𝑹𝑬𝑪𝑶𝑴𝑷𝑬𝑵𝑺𝑨𝑺 𝑹𝑬𝑪𝑳𝑨𝑴𝑨𝑫𝑨𝑺'} ✨🎁   ║\n╚═══════════════════════════╝\n\n`;
      for (const m of reclamadasAhora) {
        texto += `  ${m.emoji} ${m.nombre}\n     +${RECOMPENSA_POR_MISION.toLocaleString()} monedas\n\n`;
      }
      if (bono > 0) {
        texto += `  🏆 ¡Completaste las 5 misiones!\n     Bono: +${bono.toLocaleString()} monedas\n\n`;
      }
      texto += `┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈\n💰 Total recibido: ${total.toLocaleString()} monedas\n┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`;

      return sock.sendMessage(chatFrom, { text: texto });
    }

    let texto =
`╭─❖ 📋 ${'𝑴𝑰𝑺𝑰𝑶𝑵𝑬𝑺 𝑫𝑬𝑳 𝑫𝑰́𝑨'} ❖─╮
│
`;
    for (const mision of CATALOGO) {
      const hecha = registro.progreso[mision.tipo];
      const pagada = registro.pagado[mision.tipo];
      const estado = hecha ? (pagada ? '✅' : '🟡') : '❌';
      texto += `│  ${estado} ${mision.emoji} ${mision.nombre}\n│     ➤ ${mision.comando}\n│\n`;
    }
    texto +=
`╰────────────────────────────╯
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
🟡 = completada, sin cobrar
✅ = completada y cobrada
❌ = pendiente

💰 ${RECOMPENSA_POR_MISION.toLocaleString()} monedas por misión
🏆 +${BONO_TODAS_COMPLETAS.toLocaleString()} de bono si completas las 5

📊 Progreso: ${completadas}/${CATALOGO.length}
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
➤ .misiones reclamar
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`;

    return sock.sendMessage(chatFrom, { text: texto });
  }
};
