import { getUsuario, guardarUsuario, factorEfecto } from '../../database/rpgDatabase.js';
import { marcarMision } from '../../database/misionesDatabase.js';

import { marco } from '../../utils/diseno.js';
const TIEMPO_ESPERA_MS = 30 * 60 * 1000;
const MONTO_MINIMO = 100;

const RESULTADOS = [
  { peso: 20, multiplicador: 0, emoji: '💀', titulo: '𝑸𝑼𝑰𝑬𝑩𝑹𝑨 𝑻𝑶𝑻𝑨𝑳', frase: 'La inversión colapsó por completo. Lo perdiste todo.' },
  { peso: 30, multiplicador: 0.6, emoji: '📉', titulo: '𝑷𝑬́𝑹𝑫𝑰𝑫𝑨 𝑷𝑨𝑹𝑪𝑰𝑨𝑳', frase: 'El mercado no fue favorable. Recuperaste solo una parte.' },
  { peso: 30, multiplicador: 1.3, emoji: '📈', titulo: '𝑮𝑨𝑵𝑨𝑵𝑪𝑰𝑨 𝑴𝑶𝑫𝑬𝑺𝑻𝑨', frase: 'La inversión rindió frutos moderados.' },
  { peso: 15, multiplicador: 2, emoji: '💹', titulo: '𝑩𝑼𝑬𝑵𝑨 𝑮𝑨𝑵𝑨𝑵𝑪𝑰𝑨', frase: '¡Excelente jugada! Tu dinero se duplicó.' },
  { peso: 5, multiplicador: 5, emoji: '🚀', titulo: '𝑱𝑨𝑪𝑲𝑷𝑶𝑻', frase: '¡Golpe maestro! La inversión explotó en ganancias.' },
];

function sortearResultado() {
  const roll = Math.random() * 100;
  let acumulado = 0;
  for (const r of RESULTADOS) {
    acumulado += r.peso;
    if (roll <= acumulado) return r;
  }
  return RESULTADOS[0];
}

function formatearTiempo(ms) {
  const totalSeg = Math.ceil(ms / 1000);
  const min = Math.floor(totalSeg / 60);
  const seg = totalSeg % 60;
  return `${min}m ${seg}s`;
}

export default {
  name: 'invertir',
  category: 'Diversión',
  description: 'Invierte monedas: espera y cobra para ver si ganas o pierdes',
  execute: async (sock, msg, args, from) => {
    const chatFrom = from || msg.key.remoteJid;
    const sender = msg.key.participant || chatFrom;
    const sub = (args[0] || '').toLowerCase();

    const usuario = getUsuario(sender);

    if (sub === 'cobrar') {
      if (!usuario.inversion) {
        return sock.sendMessage(chatFrom, {
          text: marco('❌', 'ERROR', `No tienes ninguna inversión activa. Usa *.invertir <monto>* para empezar.`)
        });
      }
      const transcurrido = Date.now() - usuario.inversion.momento;
      if (transcurrido < TIEMPO_ESPERA_MS) {
        return sock.sendMessage(chatFrom, {
          text:
`╭─❖ ⏳ ${'𝑻𝑶𝑫𝑨𝑽𝑰́𝑨 𝑬𝑵 𝑪𝑼𝑹𝑺𝑶'} ❖─╮
│
│  Tu inversión aún está
│  madurando.
│
│  ⌛ Faltan: ${formatearTiempo(TIEMPO_ESPERA_MS - transcurrido)}
│
╰────────────────────────╯`
        });
      }

      const montoInvertido = usuario.inversion.monto;
      const resultado = sortearResultado();
      const multMonedas = factorEfecto(usuario, 'monedas_x2');
      const retorno = Math.floor(montoInvertido * resultado.multiplicador * multMonedas);

      usuario.inversion = null;
      usuario.monedas += retorno;
      guardarUsuario(sender, usuario);

      const diferencia = retorno - montoInvertido;
      const signo = diferencia >= 0 ? '+' : '';

      return sock.sendMessage(chatFrom, {
        text:
`╔═══════════════════════════╗
║   ${resultado.emoji} ${resultado.titulo} ${resultado.emoji}   ║
╚═══════════════════════════╝

  💼 Invertiste: ${montoInvertido.toLocaleString()}
  💰 Recibiste: ${retorno.toLocaleString()}${multMonedas > 1 ? ' 💰✨(x2)' : ''}
  ${signo}${diferencia.toLocaleString()} monedas

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
✧ ${resultado.frase}
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`
      });
    }

    if (!sub) {
      if (usuario.inversion) {
        const transcurrido = Date.now() - usuario.inversion.momento;
        const restante = Math.max(0, TIEMPO_ESPERA_MS - transcurrido);
        return sock.sendMessage(chatFrom, {
          text:
`╭─❖ 💼 ${'𝑻𝑼 𝑰𝑵𝑽𝑬𝑹𝑺𝑰𝑶́𝑵'} ❖─╮
│
│  💰 Monto: ${usuario.inversion.monto.toLocaleString()}
│  ⏳ ${restante > 0 ? `Madura en ${formatearTiempo(restante)}` : 'Lista para cobrar 🎉'}
│
│  ➤ .invertir cobrar
│
╰────────────────────────╯`
        });
      }
      return sock.sendMessage(chatFrom, {
        text:
`╭─❖ 💼 ${'𝑰𝑵𝑽𝑬𝑹𝑺𝑰𝑶𝑵𝑬𝑺'} ❖─╮
│
│  Arriesga tus monedas y
│  espera 30 min para ver
│  el resultado.
│
│  ➤ .invertir <monto>
│  ➤ .invertir cobrar
│
╰────────────────────────╯
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
Ejemplo: .invertir 1000
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`
      });
    }

    const monto = parseInt(sub, 10);
    if (!Number.isInteger(monto) || monto < MONTO_MINIMO) {
      return sock.sendMessage(chatFrom, {
        text: marco('❌', 'ERROR', `El monto mínimo para invertir es ${MONTO_MINIMO} monedas.`)
      });
    }
    if (usuario.inversion) {
      return sock.sendMessage(chatFrom, {
        text: marco('🚫', 'DENEGADO', `Ya tienes una inversión activa. Cóbrala primero con *.invertir cobrar*.`)
      });
    }
    if (usuario.monedas < monto) {
      return sock.sendMessage(chatFrom, {
        text: marco('💸', 'SIN MONEDAS', `No tienes ${monto.toLocaleString()} monedas para invertir.`)
      });
    }

    usuario.monedas -= monto;
    usuario.inversion = { monto, momento: Date.now() };
    guardarUsuario(sender, usuario);
    marcarMision(sender, 'inversion');

    return sock.sendMessage(chatFrom, {
      text:
`╭─❖ 💼 ${'𝑰𝑵𝑽𝑬𝑹𝑺𝑰𝑶́𝑵 𝑹𝑬𝑨𝑳𝑰𝒁𝑨𝑫𝑨'} ❖─╮
│
│  💰 Invertiste: ${monto.toLocaleString()} monedas
│  ⏳ Madura en 30 minutos
│
│  🎲 El resultado es incierto...
│     desde una pérdida total
│     hasta un jackpot x5 🚀
│
╰────────────────────────────╯
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
✧ Vuelve con .invertir cobrar
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`
    });
  }
};
