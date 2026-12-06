import { cosechar } from '../../database/granjaDatabase.js';
import { negrita } from '../../lib/fancyText.js';

const frasesCosecha = [
  'Tus cultivos susurran de alegría 🌬️',
  'El sudor en la tierra por fin da frutos 💦',
  'La granja te sonríe hoy 🌞',
];

function azar(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

export default {
  name: 'cosechar',
  aliases: ['harvest', 'recolectar'],
  description: '『 🧺 』Recolecta todas las parcelas listas de tu granja',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    const sender = msg.key.participant || msg.key.remoteJid;
    const resultados = cosechar(sender);

    if (resultados.length === 0) {
      return sock.sendMessage(
        from,
        {
          text:
`╔══════════ 🌾 🧺 🌾 ══════════╗
        ${negrita('𝙉𝘼𝘿𝘼 𝙌𝙐𝙀 𝙍𝙀𝘾𝙊𝙂𝙀𝙍')}
╚══════════ 🌾 🧺 🌾 ══════════╝

🌱 Tus parcelas aún no están
listas para la cosecha.

━━━━━━━━━━━━━━━━━━━━━━

🔍 Revisa el progreso:
➜ *.cultivar*

🍀 La paciencia también
es parte de una buena granja.`
        },
        { quoted: msg }
      );
    }

    const detalle = resultados
      .map((r) => ` ${r.semilla.emoji} ${negrita(r.semilla.nombre)}\n     📦 Cantidad » *x${r.cantidad}*\n     💰 Valor » *${r.valorTotal} monedas*`)
      .join('\n\n');

    const totalItems = resultados.reduce((acc, r) => acc + r.cantidad, 0);
    const totalValor = resultados.reduce((acc, r) => acc + r.valorTotal, 0);

    return sock.sendMessage(
      from,
      {
        text:
`╔══════════ 🧺 ✨ 🧺 ══════════╗
        ${negrita('¡COSECHA LISTA!')}
╚══════════ 🧺 ✨ 🧺 ══════════╝

🎉 Recolectaste todo lo que
tu granja tenía para dar.

━━━━━━━━━━━━━━━━━━━━━━

🌱 ${negrita('PRODUCTOS OBTENIDOS')}

${detalle}

━━━━━━━━━━━━━━━━━━━━━━

📦 Total recolectado
➜ *${totalItems} productos*

💰 Valor si vendes todo
➜ *${totalValor} monedas*

━━━━━━━━━━━━━━━━━━━━━━

🪙 Usa *.vendercosecha*
para cambiar tus productos
por monedas.

🌻 ${azar(frasesCosecha)}`
      },
      { quoted: msg }
    );
  }
};