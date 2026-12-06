import { getUsuario, agregarMonedas } from '../../database/rpgDatabase.js';
import { resolverId } from '../../utils/resolverId.js';

const TRANSFERENCIA_MINIMA = 10;

export default {
  name: 'transferir',
  aliases: ['pagar', 'enviar', 'transfer'],
  description: 'Transfiere monedas a otro miembro. Uso: .transferir @usuario <cantidad>',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    const sender = await resolverId(sock, msg.key.participant || msg.key.remoteJid);
    const mencionado = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
    const citado = msg.message?.extendedTextMessage?.contextInfo?.participant;
    const targetId = await resolverId(sock, mencionado || citado);

    const montoArg = mencionado ? args[1] : args[0];
    const cantidad = parseInt(montoArg, 10);

    if (!targetId) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ 🏦 ${'𝑭𝑨𝑳𝑻𝑨 𝑫𝑬𝑺𝑻𝑰𝑵𝑨𝑻𝑨𝑹𝑰𝑶'} ❖─╮
│
│  💳 Menciona o responde al
│     mensaje de la persona
│     a quien quieres pagar.
│
╰──────────────────────────╯
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
➤ Ejemplo: .transferir @usuario 100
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
`╭─❖ 🙃 ${'𝑶𝑷𝑬𝑹𝑨𝑪𝑰𝑶́𝑵 𝑰𝑵𝑽𝑨́𝑳𝑰𝑫𝑨'} ❖─╮
│
│  💳 No puedes transferirte
│     monedas a ti mismo/a.
│
╰────────────────────────╯`
        },
        { quoted: msg }
      );
    }

    if (!cantidad || cantidad <= 0 || isNaN(cantidad)) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ ⚠️ ${'𝑴𝑶𝑵𝑻𝑶 𝑰𝑵𝑽𝑨́𝑳𝑰𝑫𝑶'} ❖─╮
│
│  🔢 Indica una cantidad
│     válida de monedas.
│
╰──────────────────────╯
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
➤ Ejemplo: .transferir @usuario 100
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`
        },
        { quoted: msg }
      );
    }

    if (cantidad < TRANSFERENCIA_MINIMA) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ 🏦 ${'𝑴𝑶𝑵𝑻𝑶 𝑴𝑼𝒀 𝑩𝑨𝑱𝑶'} ❖─╮
│
│  💳 El mínimo por
│     transferencia es de
│     ${TRANSFERENCIA_MINIMA} monedas.
│
╰──────────────────────╯`
        },
        { quoted: msg }
      );
    }

    const emisor = getUsuario(sender);
    if (emisor.monedas < cantidad) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ 💸 ${'𝑭𝑶𝑵𝑫𝑶𝑺 𝑰𝑵𝑺𝑼𝑭𝑰𝑪𝑰𝑬𝑵𝑻𝑬𝑺'} ❖─╮
│
│  👛 No tienes suficientes
│     monedas para esta
│     transferencia.
│
│  🪙 Te faltan: ${cantidad - emisor.monedas}
│
╰──────────────────────────╯`
        },
        { quoted: msg }
      );
    }

    const emisorActualizado = agregarMonedas(sender, -cantidad);
    agregarMonedas(targetId, cantidad);

    const senderName = '@' + sender.split('@')[0];
    const targetName = '@' + targetId.split('@')[0];

    return sock.sendMessage(
      from,
      {
        text:
`╔═══════════════════════════╗
║  🏦💳 ${'𝑻𝑹𝑨𝑵𝑺𝑭𝑬𝑹𝑬𝑵𝑪𝑰𝑨 𝑬𝑿𝑰𝑻𝑶𝑺𝑨'} 💳🏦  ║
╚═══════════════════════════╝

　　${senderName}
　　　 │
　　💰 ${cantidad} monedas
　　　 ▼
　　${targetName}

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
💵 Tu saldo restante: ${emisorActualizado.monedas}
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

✦ Transacción procesada con éxito ✅`,
        mentions: [sender, targetId],
      },
      { quoted: msg }
    );
  },
};