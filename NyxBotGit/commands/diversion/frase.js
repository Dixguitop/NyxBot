import { aSansNegrita } from '../../utils/fancyText.js';
import { elegirSinRepetir } from '../../lib/aleatorio.js';
import { FRASES, NOMBRES_FRASES } from '../../lib/contenido/frases.js';

import { marco } from '../../utils/diseno.js';
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

function buscarCategoria(texto) {
  const t = norm(texto);
  if (!t) return null;
  for (const [cat, alias] of Object.entries(NOMBRES_FRASES)) {
    if (norm(cat) === t || alias.map(norm).includes(t)) return cat;
  }
  return undefined;
}

const ICONOS = { motivacion: '💪', vida: '🌿', humor: '😄', amistad: '🤝', amor: '💖', sarcasmo: '😏', filosofia: '🧠', indirectas: '🎯' };

export default {
  name: 'frase',
  aliases: ['frases', 'quote', 'reflexion'],
  category: 'Diversión',
  description: '💭 Una frase al azar. Ej: .frase  |  .frase motivacion  |  .frase lista',
  execute: async (sock, msg, args) => {
    const from = msg.key.remoteJid;
    const pedido = args.join(' ');

    if (['lista', 'categorias'].includes(norm(pedido))) {
      const lista = Object.keys(FRASES).map((c) => `│ ${ICONOS[c] || '✦'} ${c}`).join('\n');
      return sock.sendMessage(
        from,
        { text: `╭─❖「 💭 ${aSansNegrita('CATEGORÍAS')} 」❖─╮\n│\n${lista}\n│\n│ ✎ *.frase* amor\n│\n╰──────────────⬣` },
        { quoted: msg }
      );
    }

    const categoria = buscarCategoria(pedido);
    if (categoria === undefined) {
      return sock.sendMessage(from, { text: marco('😅', 'UPS', `No tengo la categoría «${pedido}». Usa *.frase lista* para ver las que hay.`) }, { quoted: msg });
    }

    let cat = categoria;
    let frase;
    if (cat) {
      frase = elegirSinRepetir(`frase_${cat}`, FRASES[cat]);
    } else {
      const todas = Object.entries(FRASES).flatMap(([c, arr]) => arr.map((f) => [c, f]));
      [cat, frase] = elegirSinRepetir('frase_todas', todas);
    }

    await sock.sendMessage(
      from,
      { text: `╭─❖「 ${ICONOS[cat] || '💭'} ${aSansNegrita('FRASE')} 」❖─╮\n\n❝ ${frase} ❞\n\n╰──────────────⬣` },
      { quoted: msg }
    );
  },
};
