import { getUsuario, guardarUsuario } from '../../database/rpgDatabase.js';
import { resolverId } from '../../utils/resolverId.js';

function conBanco(usuario) {
  if (typeof usuario.banco !== 'number') usuario.banco = 0;
  return usuario;
}

function formatearNumero(n) {
  return n.toLocaleString('es-CO');
}

export default {
  name: 'banco',
  aliases: ['bank'],
  description: '🏦 Deposita, retira o consulta tus monedas guardadas en el banco',
  category: 'RPG',

  async execute(sock, msg, args, from) {
    const userId = await resolverId(sock, msg.key.participant || msg.key.remoteJid);
    const usuario = conBanco(getUsuario(userId));

    const sub = (args[0] || '').toLowerCase();
    const cantidadArg = args[1];

    if (!sub || ['ver', 'saldo', 'info'].includes(sub)) {
      return sock.sendMessage(from, {
        text:
          `╭─❖ ⟪ 🏦 *ＢＡＮＣＯ ＲＰＧ* 🏦 ⟫ ❖─╮\n` +
          `│\n` +
          `│ 👛 *Billetera:* ${formatearNumero(usuario.monedas)} 🪙\n` +
          `│ 🏦 *Guardado:* ${formatearNumero(usuario.banco)} 💰\n` +
          `│\n` +
          `│ ✦ ° 　　　　　　　　　 ° ✦\n` +
          `│ ➜ *.banco depositar* <cant/todo>\n` +
          `│ ➜ *.banco retirar* <cant/todo>\n` +
          `│\n` +
          `╰──────『 ✧ 　*NIXBOT*　 ✧ 』──────╯`,
      });
    }

    if (['depositar', 'deposit', 'guardar'].includes(sub)) {
      const cantidad =
        cantidadArg?.toLowerCase() === 'todo'
          ? usuario.monedas
          : parseInt(cantidadArg);

      if (!cantidad || cantidad <= 0) {
        return sock.sendMessage(from, {
          text:
            `┏━━━⟪ ⚠️ 『 *ＵＳＯ ＩＮＣＯＲＲＥＣＴＯ* 』 ⟫━━━┓\n` +
            `┃\n` +
            `┃ ✎ﾒ *.banco depositar* <cantidad>\n` +
            `┃ ✎ﾒ *.banco depositar* todo\n` +
            `┃\n` +
            `┗━━━━━━━━━━━━━━━━━━━━━━━┛`,
        });
      }

      if (cantidad > usuario.monedas) {
        return sock.sendMessage(from, {
          text:
            `┏━━━⟪ ❌ 『 *ＦＯＮＤＯＳ ＩＮＳＵＦＩＣＩＥＮＴＥＳ* 』 ⟫━━━┓\n` +
            `┃\n` +
            `┃ 👛 Solo tienes ${formatearNumero(usuario.monedas)} 🪙\n` +
            `┃ en tu billetera.\n` +
            `┃\n` +
            `┗━━━━━━━━━━━━━━━━━━━━━━━━━━━┛`,
        });
      }

      usuario.monedas -= cantidad;
      usuario.banco += cantidad;
      guardarUsuario(userId, usuario);

      return sock.sendMessage(from, {
        text:
          `╭─❖ ⟪ 💵 『 *ＤＥＰＯＳＩＴＯ ＥＸＩＴＯＳＯ* 』 ⟫ ❖─╮\n` +
          `│\n` +
          `│ ↳ Depositaste: +${formatearNumero(cantidad)} 🪙\n` +
          `│\n` +
          `│ 👛 *Billetera:* ${formatearNumero(usuario.monedas)} 🪙\n` +
          `│ 🏦 *Guardado:* ${formatearNumero(usuario.banco)} 💰\n` +
          `│\n` +
          `╰──────『 ✧ 　*BANCO RPG*　 ✧ 』──────╯`,
      });
    }

    if (['retirar', 'withdraw', 'sacar'].includes(sub)) {
      const cantidad =
        cantidadArg?.toLowerCase() === 'todo'
          ? usuario.banco
          : parseInt(cantidadArg);

      if (!cantidad || cantidad <= 0) {
        return sock.sendMessage(from, {
          text:
            `┏━━━⟪ ⚠️ 『 *ＵＳＯ ＩＮＣＯＲＲＥＣＴＯ* 』 ⟫━━━┓\n` +
            `┃\n` +
            `┃ ✎ﾒ *.banco retirar* <cantidad>\n` +
            `┃ ✎ﾒ *.banco retirar* todo\n` +
            `┃\n` +
            `┗━━━━━━━━━━━━━━━━━━━━━━━┛`,
        });
      }

      if (cantidad > usuario.banco) {
        return sock.sendMessage(from, {
          text:
            `┏━━━⟪ ❌ 『 *ＦＯＮＤＯＳ ＩＮＳＵＦＩＣＩＥＮＴＥＳ* 』 ⟫━━━┓\n` +
            `┃\n` +
            `┃ 🏦 Solo tienes ${formatearNumero(usuario.banco)} 💰\n` +
            `┃ guardados en el banco.\n` +
            `┃\n` +
            `┗━━━━━━━━━━━━━━━━━━━━━━━━━━━┛`,
        });
      }

      usuario.banco -= cantidad;
      usuario.monedas += cantidad;
      guardarUsuario(userId, usuario);

      return sock.sendMessage(from, {
        text:
          `╭─❖ ⟪ 🏧 『 *ＲＥＴＩＲＯ ＥＸＩＴＯＳＯ* 』 ⟫ ❖─╮\n` +
          `│\n` +
          `│ ↳ Retiraste: +${formatearNumero(cantidad)} 🪙\n` +
          `│\n` +
          `│ 👛 *Billetera:* ${formatearNumero(usuario.monedas)} 🪙\n` +
          `│ 🏦 *Guardado:* ${formatearNumero(usuario.banco)} 💰\n` +
          `│\n` +
          `╰──────『 ✧ 　*BANCO RPG*　 ✧ 』──────╯`,
      });
    }

    return sock.sendMessage(from, {
      text:
        `┏━━━⟪ ❓ 『 *ＯＰＣＩＯＮ ＤＥＳＣＯＮＯＣＩＤＡ* 』 ⟫━━━┓\n` +
        `┃\n` +
        `┃ ✎ﾒ *.banco* → ver saldo\n` +
        `┃ ✎ﾒ *.banco depositar* <cant/todo>\n` +
        `┃ ✎ﾒ *.banco retirar* <cant/todo>\n` +
        `┃\n` +
        `┗━━━━━━━━━━━━━━━━━━━━━━━┛`,
    });
  },
};