import { obtenerGranja, calcularEstadoParcela } from '../../database/granjaDatabase.js';
import { obtenerSemilla } from '../../database/semillas.js';
import { negrita, barraProgreso, formatearTiempo } from '../../lib/fancyText.js';

export default {
  name: 'cultivar',
  aliases: ['cultivo', 'parcelas'],
  description: '『 🌻 』Muestra el progreso de todas tus parcelas',
  category: 'RPG',

  async execute(sock, msg, args, from, commands) {
    const sender = msg.key.participant || msg.key.remoteJid;
    const granja = obtenerGranja(sender);

    const lineas = granja.parcelas.map((parcela, i) => {
      const numero = i + 1;
      if (parcela.estado === 'vacia') {
        return `🟫 Parcela ${numero}: tierra vacía — usa *.sembrar*`;
      }

      const estado = calcularEstadoParcela(parcela);
      const semilla = obtenerSemilla(parcela.semilla);

      if (estado.lista) {
        return `${semilla.emoji} Parcela ${numero}: ${negrita(semilla.nombre)}\n   ✅ ${negrita('¡LISTA PARA COSECHAR!')}`;
      }

      return `${semilla.emoji} Parcela ${numero}: ${negrita(semilla.nombre)}\n   ${barraProgreso(estado.progreso)} ${estado.progreso}% — ⏳ ${formatearTiempo(estado.restante)}`;
    });

    return sock.sendMessage(
      from,
      {
        text:
`╭─🌻 ${negrita('MI GRANJA')} 🌻─╮
${lineas.join('\n\n')}
╰──────────────────╯

🌾 *.sembrar* — plantar semilla
🧺 *.cosechar* — recoger lo listo`
      },
      { quoted: msg }
    );
  }
};