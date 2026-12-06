import { agregarPuntosDisponibles } from '../../database/rpgDatabase.js';
import { resolverId } from '../../utils/resolverId.js';
import { isOwner } from '../../config/config.js';

export default {
  name: 'darpuntos',
  aliases: ['givepoints', 'addpuntos', 'darstats', 'givestats'],
  description: '👑 [SOLO DUEÑO] Regala puntos de estadística a un miembro. Uso: .darpuntos @usuario <cantidad>',
  category: 'Dueño',
  execute: async (sock, msg, args, from, commands) => {
    if (!isOwner(msg)) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─━━━〔 🚫 𝑨𝑪𝑪𝑬𝑺𝑶 𝑫𝑬𝑵𝑬𝑮𝑨𝑫𝑶 〕━━━─╮
┃
┃  👑 Este comando pertenece
┃     exclusivamente al trono
┃     del 𝑫𝑼𝑬Ñ𝑶 del bot.
┃
┃  🔒 No tienes los permisos
┃     necesarios para usarlo.
┃
╰──────────────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    const mencionado = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
    const citado = msg.message?.extendedTextMessage?.contextInfo?.participant;
    const targetRaw = mencionado || citado;

    if (!targetRaw) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ 🎯 ${'𝑭𝑨𝑳𝑻𝑨 𝑶𝑩𝑱𝑬𝑻𝑰𝑽𝑶'} ❖─╮
│
│  👤 Menciona o responde al
│     mensaje del miembro al
│     que quieres regalar
│     puntos de estadística.
│
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
➤ Ejemplo: .darpuntos @usuario 10
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
╰──────────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    const cantidadArg = args.find((a) => /^\d+$/.test(a));
    const cantidad = cantidadArg ? parseInt(cantidadArg, 10) : NaN;

    if (!Number.isFinite(cantidad) || cantidad <= 0) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ ⚠️ ${'𝑪𝑨𝑵𝑻𝑰𝑫𝑨𝑫 𝑰𝑵𝑽𝑨́𝑳𝑰𝑫𝑨'} ❖─╮
│
│  🔢 Indica una cantidad
│     válida de puntos.
│
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
➤ Ejemplo: .darpuntos @usuario 10
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
╰──────────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    const targetId = await resolverId(sock, targetRaw);
    const usuarioActualizado = agregarPuntosDisponibles(targetId, cantidad);
    const numeroTarget = targetId.split('@')[0];

    const texto =
`╔═══════════════════════════╗
║   👑✨ 𝑹𝑬𝑮𝑨𝑳𝑶 𝑫𝑬𝑳 𝑫𝑼𝑬Ñ𝑶 ✨👑   ║
╚═══════════════════════════╝

　　　　　👑
　　　　　│
　　　　　▼
　　  @${numeroTarget}

┏━━━━━━━━━━━━━━━━━━━━━┓
┃  🎁  Recibiste: *+${cantidad}* punto${cantidad > 1 ? 's' : ''}
┃      de estadística ✨
┃
┃  🍀⚔️ Puntos disponibles: *${usuarioActualizado.puntosDisponibles}*
┗━━━━━━━━━━━━━━━━━━━━━┛

📖 𝑹𝑬𝑷𝑨́𝑹𝑻𝑬𝑳𝑶𝑺 𝑪𝑶𝑵:
➤ .estadisticas <stat> <cantidad>
   💪 fuerza · 🛡️ defensa · 💨 velocidad
   ❤️ vida · 🍀 suerte

✦･｡ﾟ✧･｡ﾟ✧ 𝑼𝑵 𝑹𝑬𝑮𝑨𝑳𝑶 𝑫𝑰𝑮𝑵𝑶 𝑫𝑬 𝑼𝑵 𝑹𝑬𝒀 ✧･｡ﾟ✧･｡ﾟ✦`;

    await sock.sendMessage(
      from,
      { text: texto, mentions: [targetId] },
      { quoted: msg }
    );
  },
};