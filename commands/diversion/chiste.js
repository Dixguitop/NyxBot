import { aSansNegrita } from '../../utils/fancyText.js';
import { elegirSinRepetir } from '../../lib/aleatorio.js';
import { CHISTES, NOMBRES_CATEGORIAS } from '../../lib/contenido/chistes.js';

import { marco } from '../../utils/diseno.js';
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

function buscarCategoria(texto) {
  const t = norm(texto);
  if (!t) return null;
  for (const [cat, alias] of Object.entries(NOMBRES_CATEGORIAS)) {
    if (norm(cat) === t || alias.map(norm).includes(t)) return cat;
  }
  return undefined;
}

export default {
  name: 'chiste',
  aliases: ['joke', 'chistes', 'chistecito'],
  category: 'Diversión',
  description: '😂 Te cuenta un chiste. Ej: .chiste  |  .chiste programadores  |  .chiste lista',
  execute: async (sock, msg, args) => {
    const from = msg.key.remoteJid;
    const pedido = args.join(' ');

    if (norm(pedido) === 'lista' || norm(pedido) === 'categorias') {
      const lista = Object.keys(CHISTES).map((c) => `│ ✦ ${c}`).join('\n');
      return sock.sendMessage(
        from,
        { text: `╭─❖「 😂 ${aSansNegrita('CATEGORÍAS')} 」❖─╮\n│\n${lista}\n│\n│ ✎ *.chiste* animales\n│\n╰──────────────⬣` },
        { quoted: msg }
      );
    }

    let categoria = buscarCategoria(pedido);
    if (categoria === undefined) {
      return sock.sendMessage(
        from,
        { text: marco('😅', 'UPS', `No tengo la categoría «${pedido}». Usa *.chiste lista* para ver las que hay.`) },
        { quoted: msg }
      );
    }
    let chiste;
    if (categoria) {
      chiste = elegirSinRepetir(`chiste_${categoria}`, CHISTES[categoria]);
    } else {
      const todos = Object.values(CHISTES).flat();
      chiste = elegirSinRepetir('chiste_todos', todos);
    }

    const cuerpo = Array.isArray(chiste) ? `${chiste[0]}\n\n${chiste[1]}` : chiste;
    await sock.sendMessage(
      from,
      { text: `╭─❖「 😂 ${aSansNegrita('CHISTE')} 」❖─╮\n\n${cuerpo}\n\n╰──────────────⬣` },
      { quoted: msg }
    );
  },
};
