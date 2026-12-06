import { obtenerGranja } from '../../database/granjaDatabase.js';
import { obtenerSemilla } from '../../database/semillas.js';
import { negrita } from '../../lib/fancyText.js';

export default {
  name: 'granja',
  aliases: ['farm', 'miGranja'],
  description: '『 🏡 』Panel general de tu inventario y parcelas',
  category: 'RPG',

  async execute(sock, msg, args, from, commands) {
    const granja = obtenerGranja(from);

    const semillas =
      Object.entries(granja.inventarioSemillas)
        .filter(([, cant]) => cant > 0)
        .map(([id, cant]) => `${obtenerSemilla(id)?.emoji || '🌱'} ${obtenerSemilla(id)?.nombre || id} x${cant}`)
        .join('\n') || '— vacío —';

    const cosechas =
      Object.entries(granja.inventarioCosechas)
        .filter(([, cant]) => cant > 0)
        .map(([id, cant]) => `${obtenerSemilla(id)?.emoji || '🧺'} ${obtenerSemilla(id)?.nombre || id} x${cant}`)
        .join('\n') || '— vacío —';

    const parcelasUsadas = granja.parcelas.filter((p) => p.estado === 'plantada').length;

    return sock.sendMessage(
      from,
      {
        text:
`╭─🏡 ${negrita('PANEL DE GRANJA')} 🏡─╮
📊 Parcelas: ${parcelasUsadas}/${granja.parcelas.length} en uso

🎒 ${negrita('Semillas guardadas')}
${semillas}

🧺 ${negrita('Cosecha guardada')}
${cosechas}
╰──────────────────╯

🌱 *.sembrar* · 🔍 *.cultivar* · 🧺 *.cosechar* · 💰 *.vendercosecha*`
      },
      { quoted: msg }
    );
  }
};