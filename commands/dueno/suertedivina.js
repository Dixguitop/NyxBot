import {
  activarSuerteAbsoluta,
  getUsuario,
} from '../../database/rpgDatabase.js';
import { resolverId } from '../../utils/resolverId.js';
import { isOwner } from '../../config/config.js';

function extraerMencionado(msg) {
  const mencionados = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
  if (mencionados.length > 0) return mencionados[0];

  const citado = msg.message?.extendedTextMessage?.contextInfo?.participant;
  if (citado) return citado;

  return null;
}

export default {
  name: 'suertedivina',
  aliases: ['darsuerte', 'suerte100', 'luckgod'],
  description: '『 👑🍀 』[Dueño] Otorga o quita la Suerte Absoluta (100%) a un usuario',
  category: 'Dueño',
  execute: async (sock, msg, args, from, commands) => {
    if (!isOwner(msg)) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─━━━〔 ⛔ 𝐀𝐂𝐂𝐄𝐒𝐎 𝐃𝐄𝐍𝐄𝐆𝐀𝐃𝐎 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

Este comando es exclusivo
del 👑 *Dueño* del bot.

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`
        },
        { quoted: msg }
      );
    }

    const objetivoRaw = extraerMencionado(msg);
    if (!objetivoRaw) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─━━━〔 ❓ 𝐔𝐒𝐎 𝐃𝐄𝐋 𝐂𝐎𝐌𝐀𝐍𝐃𝐎 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

👑🍀 *.suertedivina @usuario*
　　Activa la suerte absoluta (100%).

👑🚫 *.suertedivina @usuario off*
　　Desactiva la suerte absoluta.

🔹 También puedes citar (responder)
　al mensaje del usuario objetivo.

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`
        },
        { quoted: msg }
      );
    }

    const objetivo = await resolverId(sock, objetivoRaw);
    const desactivar = args.some((a) => ['off', 'quitar', 'desactivar', 'no'].includes(a.toLowerCase()));

    activarSuerteAbsoluta(objetivo, !desactivar);
    const usuarioActualizado = getUsuario(objetivo);

    if (desactivar) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─━━━〔 🌑 𝐒𝐔𝐄𝐑𝐓𝐄 𝐑𝐄𝐕𝐎𝐂𝐀𝐃𝐀 🌑 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

👤 @${objetivo.split('@')[0]}

Su 👑🍀 *Suerte Absoluta* ha sido
retirada por el Dueño.

🔹 A partir de ahora, sus resultados
en .minar, .pescar, .cazar, .trabajar,
.crime, .rw y .pelear vuelven a
depender del azar normal.

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`,
          mentions: [objetivo],
        },
        { quoted: msg }
      );
    }

    return sock.sendMessage(
      from,
      {
        text:
`╔═━━━〔 👑✨ 𝐒𝐔𝐄𝐑𝐓𝐄 𝐀𝐁𝐒𝐎𝐋𝐔𝐓𝐀 ✨👑 〕━━━═╗
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

　　　　🍀🌟🍀🌟🍀

👤 @${objetivo.split('@')[0]}
　ha sido bendecido/a por el Dueño
　con la 🍀👑 *SUERTE ABSOLUTA (100%)*

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
✦ Desde ahora, SIEMPRE obtendrá
　la categoría/resultado MÁS ALTO en:

　⛏️ .minar   → 🟠 Mineral Divino
　🎣 .pescar  → 🟠 Captura Divina
　🏹 .cazar   → 🟠 Presa Mítica
　💼 .trabajar → 💀 Trabajo Extremo
　🔫 .crime   → 🟣 Extremadamente grave (sin fallar)
　🎴 .rw      → Rareza máxima garantizada
　⚔️ .pelear  → Victoria asegurada vs. rival ♾️ Divino Absoluto

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
🔹 Usa *.suertedivina @usuario off*
　para revocar este poder.
╚══════════════════════════════════════╝`,
        mentions: [objetivo],
      },
      { quoted: msg }
    );
  },
};
