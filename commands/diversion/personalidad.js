import { aSansNegrita } from '../../utils/fancyText.js';
import { elegirSinRepetir, elegirVarios, barra, entre } from '../../lib/aleatorio.js';
import { TIPOS, RASGOS, SUPERPODERES, DEBILIDADES, DICEN, ANIMALES, OTRA_VIDA, BARRAS } from '../../lib/contenido/personalidades.js';

export default {
  name: 'personalidad',
  aliases: ['perso', 'personality', 'mipersonalidad'],
  category: 'Diversión',
  description: '🧬 Descubre tu personalidad (o la de alguien). Ej: .personalidad @user',
  execute: async (sock, msg) => {
    const from = msg.key.remoteJid;
    const sender = msg.key.participant || msg.key.remoteJid;
    const ctx = msg.message?.extendedTextMessage?.contextInfo;
    const target = ctx?.mentionedJid?.[0] || ctx?.participant || sender;
    const nombre = '@' + target.split('@')[0];

    const rasgos = elegirVarios(RASGOS, 4).map((r) => `│   ✦ ${r}`).join('\n');
    const barras = elegirVarios(BARRAS, 4)
      .map((b) => {
        const p = entre(8, 100);
        return `│ ${b.padEnd(8, ' ')} ${barra(p)} ${p}%`;
      })
      .join('\n');

    const texto =
`╭─❖「 🧬 ${aSansNegrita('PERSONALIDAD')} 」❖─╮
│
│ 👤 ${nombre}
│
│ 🎭 *Tipo:*
│   ${elegirSinRepetir('pers_tipo', TIPOS)}
│
│ 🌟 *Rasgos:*
${rasgos}
│
│ 🦸 *Superpoder:*
│   ${elegirSinRepetir('pers_poder', SUPERPODERES)}
│
│ 💢 *Debilidad:*
│   ${elegirSinRepetir('pers_debil', DEBILIDADES)}
│
│ 🐾 *Animal espiritual:*
│   ${elegirSinRepetir('pers_animal', ANIMALES)}
│
│ 🌌 *En otra vida sería:*
│   ${elegirSinRepetir('pers_vida', OTRA_VIDA)}
│
│ 🗣️ *La gente dice:*
│   ${elegirSinRepetir('pers_dicen', DICEN)}
│
│ 📊 *Estadísticas*
${barras}
│
╰──────────────⬣`;

    await sock.sendMessage(from, { text: texto, mentions: [target] }, { quoted: msg });
  },
};
