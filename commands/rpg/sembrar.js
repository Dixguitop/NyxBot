import { sembrar } from '../../database/granjaDatabase.js';
import { obtenerSemilla, listaSemillas } from '../../database/semillas.js';
import { negrita } from '../../lib/fancyText.js';

export default {
  name: 'sembrar',
  aliases: ['plantar', 'siembra'],
  description: '『 🌱 』Siembra una semilla en una parcela libre',
  category: 'RPG',

  async execute(sock, msg, args, from, commands) {
    const sender = msg.key.participant || msg.key.remoteJid;
    const semillaId = args[0]?.toLowerCase();

    if (!semillaId) {
      const lista = listaSemillas()
        .map(
          (s) =>
            ` ${s.emoji} ${negrita(s.nombre)}\n` +
            `     💰 Precio » *${s.precio}*\n` +
            `     🌱 Comando » \`.sembrar ${s.id}\``
        )
        .join('\n\n');

      return sock.sendMessage(
        from,
        {
          text:
`╔══════════ 🌾 🌱 🌾 ══════════╗
          ${negrita('𝙎𝙄𝙎𝙏𝙀𝙈𝘼 𝘿𝙀 𝙎𝙄𝙀𝙈𝘽𝙍𝘼')}
╚══════════ 🌾 🌱 🌾 ══════════╝

🌻 *¡Bienvenido a tu granja!*

🧺 Para comenzar una cosecha utiliza:

➜ *.sembrar <semilla>*

━━━━━━━━━━━━━━━━━━━━━━

🌱 ${negrita('SEMILLAS DISPONIBLES')}

${lista}

━━━━━━━━━━━━━━━━━━━━━━

💡 Compra semillas en la tienda
🪙 y luego vuelve para sembrarlas.

🍀 ¡Toda gran cosecha comienza
con una pequeña semilla!`
        },
        { quoted: msg }
      );
    }

    const semilla = obtenerSemilla(semillaId);

    if (!semilla) {
      return sock.sendMessage(
        from,
        {
          text:
`╔══════════ ❌ 🌱 ❌ ══════════╗
          ${negrita('𝙎𝙀𝙈𝙄𝙇𝙇𝘼 𝙉𝙊 𝙀𝙉𝘾𝙊𝙉𝙏𝙍𝘼𝘿𝘼')}
╚══════════ ❌ 🌱 ❌ ══════════╝

🚫 La semilla *${semillaId}*
no existe.

📖 Usa *.sembrar*
para ver todas las semillas
disponibles.`
        },
        { quoted: msg }
      );
    }

    const resultado = sembrar(sender, semillaId);

    if (!resultado.ok) {
      const mensajes = {
        sin_semillas:
`╔══════════ 🎒 🌱 🎒 ══════════╗
          ${negrita('𝙎𝙄𝙉 𝙎𝙀𝙈𝙄𝙇𝙇𝘼𝙎')}
╚══════════ 🎒 🌱 🎒 ══════════╝

${semilla.emoji} No tienes semillas
de *${semilla.nombre}*.

🛒 Consíguelas en la tienda.

💰 Precio:
*${semilla.precio} monedas*`,

        sin_parcelas:
`╔══════════ 🚜 🌾 🚜 ══════════╗
          ${negrita('𝙂𝙍𝘼𝙉𝙅𝘼 𝘾𝙊𝙈𝙋𝙇𝙀𝙏𝘼')}
╚══════════ 🚜 🌾 🚜 ══════════╝

🚧 Todas tus parcelas
están ocupadas.

🌿 Revisa el cultivo:
➜ *.cultivar*

🧺 Cuando un cultivo esté listo:
➜ *.cosechar*`
      };

      return sock.sendMessage(
        from,
        {
          text: mensajes[resultado.motivo] ||
`╔══════════ ⚠️ ══════════╗
❌ No fue posible sembrar.
╚════════════════════════╝`
        },
        { quoted: msg }
      );
    }

    const minutos = Math.round(
      semilla.tiempoCrecimiento / 60000
    );

    return sock.sendMessage(
      from,
      {
        text:
`╔══════════ 🌱 ✨ 🌱 ══════════╗
        ${negrita('¡SIEMBRA EXITOSA!')}
╚══════════ 🌱 ✨ 🌱 ══════════╝

🎉 Tu cultivo comenzó
a crecer correctamente.

━━━━━━━━━━━━━━━━━━━━━━

${semilla.emoji} Semilla
➜ *${semilla.nombre}*

📍 Parcela
➜ *#${resultado.parcela}*

🌟 Rareza
➜ ${semilla.rareza}

⏳ Crecimiento
➜ *${minutos} minuto${minutos !== 1 ? 's' : ''}*

━━━━━━━━━━━━━━━━━━━━━━

🌾 Usa *.cultivar*
para revisar el progreso.

🍀 ¡Cuida tu granja y
disfruta de una gran cosecha! 🌻`
      },
      { quoted: msg }
    );
  }
};