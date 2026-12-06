import {
  getUsuario,
  agregarMonedas,
  ponerCooldown,
  obtenerCooldown,
  formatearTiempoRestante,
  factorEfecto,
} from '../../database/rpgDatabase.js';
import { buscarItem } from '../../database/items.js';
import { getUltimaActividad } from '../../events/activityTracker.js';
import { bonusExitoPorSuerte } from '../../database/suerte.js';

const COOLDOWN_MS = 30 * 60 * 1000;
const MONEDAS_MINIMAS_VICTIMA = 50;
const PROBABILIDAD_EXITO = 0.4;
const PENALIZACION_FALLO = 100000000;
const INACTIVIDAD_MAXIMA_MS = 24 * 60 * 60 * 1000;

export default {
  name: 'robar',
  aliases: ['steal', 'atracar'],
  description: 'Intenta robarle monedas a otro usuario (mencionalo o responde su mensaje)',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    const sender = msg.key.participant || msg.key.remoteJid;
    const mencionado = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
    const citado = msg.message?.extendedTextMessage?.contextInfo?.participant;
    const targetId = mencionado || citado;

    if (!targetId) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ 🥷 ${'𝑭𝑨𝑳𝑻𝑨 𝑶𝑩𝑱𝑬𝑻𝑰𝑽𝑶'} ❖─╮
│
│  🔦 Menciona o responde al
│     mensaje de tu víctima
│     antes de dar el golpe.
│
╰──────────────────────────╯
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
➤ Ejemplo: .robar @usuario
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`
        },
        { quoted: msg }
      );
    }

    if (targetId === sender) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ 🙃 ${'𝑷𝑳𝑨𝑵 𝑭𝑨𝑳𝑳𝑰𝑫𝑶'} ❖─╮
│
│  🪞 No puedes robarte
│     a ti mismo/a.
│
╰────────────────────────╯`
        },
        { quoted: msg }
      );
    }

    const restante = obtenerCooldown(sender, 'robar');
    if (restante > 0) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ ⏳ ${'𝑬𝑵 𝑳𝑨 𝑺𝑶𝑴𝑩𝑹𝑨'} ❖─╮
│
│  🕶️ Ya intentaste un golpe
│     hace poco. La policía
│     sigue alerta.
│
│  🔹 Podrás intentarlo de
│     nuevo en:
│     *${formatearTiempoRestante(restante)}*
│
╰────────────────────────╯`
        },
        { quoted: msg }
      );
    }

    const victima = getUsuario(targetId);
    if (victima.monedas < MONEDAS_MINIMAS_VICTIMA) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ 💸 ${'𝑺𝑰𝑵 𝑩𝑶𝑻𝑰́𝑵'} ❖─╮
│
│  👛 @${targetId.split('@')[0]} no lleva
│     suficiente encima para
│     que valga la pena el
│     riesgo.
│
╰────────────────────────╯`,
          mentions: [targetId],
        },
        { quoted: msg }
      );
    }

    const ladron = getUsuario(sender);
    const bonusAmuleto = ladron.inventario['amuleto']
      ? (buscarItem('amuleto')?.bonus || 0) / 100
      : 0;
    const suerteEfectiva = (ladron.estadisticas?.suerte || 0) * factorEfecto(ladron, 'suerte_x2');
    const bonusSuerte = bonusExitoPorSuerte(suerteEfectiva);
    const exito = Math.random() < PROBABILIDAD_EXITO + bonusAmuleto + bonusSuerte;

    const multMonedas = factorEfecto(ladron, 'monedas_x2');

    ponerCooldown(sender, 'robar', COOLDOWN_MS);

    const numeroVictima = targetId.split('@')[0];

    if (exito) {
      const porcentaje = 0.1 + Math.random() * 0.2;
      const robado = Math.max(10, Math.floor(victima.monedas * porcentaje));
      const ganancia = robado * multMonedas;

      agregarMonedas(targetId, -robado);
      const ladronActualizado = agregarMonedas(sender, ganancia);

      return sock.sendMessage(
        from,
        {
          text:
`╔═══════════════════════════╗
║  🥷🌑 ${'𝑮𝑶𝑳𝑷𝑬 𝑬𝑿𝑰𝑻𝑶𝑺𝑶'} 🌑🥷  ║
╚═══════════════════════════╝

　　🔦  ▬▬▬▬▬  🥷  ▬▬▬▬▬  💰
　　　　　 (sombras)

✧ Le robaste a @${numeroVictima}
　sin dejar rastro...

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
💰 Obtuviste: *+${ganancia.toLocaleString('es-ES')} monedas*${multMonedas > 1 ? ' 💰✨(x2)' : ''}
💵 Tu saldo: ${ladronActualizado.monedas}
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

✦ Nadie sospechó de ti... 🕶️`,
          mentions: [targetId],
        },
        { quoted: msg }
      );
    }

    const ladronActualizado = agregarMonedas(sender, -PENALIZACION_FALLO);

    await sock.sendMessage(
      from,
      {
        text:
`╔═══════════════════════════╗
║  🚨🔦 ${'𝑻𝑬 𝑨𝑻𝑹𝑨𝑷𝑨𝑹𝑶𝑵'} 🔦🚨  ║
╚═══════════════════════════╝

　　🚓 𝘂𝗲𝗲𝗲𝗲𝗲... 𝘂𝗲𝗲𝗲𝗲𝗲 🚨

✧ Intentaste robarle a
　@${numeroVictima} pero te
　descubrieron con las manos
　en la masa. 🖐️

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
💸 Perdiste: *-${PENALIZACION_FALLO} monedas*
💵 Tu saldo: ${ladronActualizado.monedas}
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

⛓️ Directo a la comisaría...`,
        mentions: [targetId],
      },
      { quoted: msg }
    );
  },
};
