import { aSansNegrita } from '../../utils/fancyText.js';
import { elegirSinRepetir, entre } from '../../lib/aleatorio.js';
import { AMOR_NIVELES, AMOR_UNEN, AMOR_SEPARAN } from '../../lib/contenido/medidores.js';

const corazones = (p) => '💗'.repeat(Math.round(p / 10)) + '🤍'.repeat(10 - Math.round(p / 10));

export default {
  name: 'amor',
  aliases: ['love', 'compatibilidad', 'pareja'],
  category: 'Diversión',
  description: '💘 Mide la compatibilidad de dos personas. Ej: .amor @user',
  execute: async (sock, msg) => {
    const from = msg.key.remoteJid;
    const sender = msg.key.participant || msg.key.remoteJid;
    const ctx = msg.message?.extendedTextMessage?.contextInfo;
    const mencionados = ctx?.mentionedJid || [];
    const citado = ctx?.participant;

    let a, b;
    if (mencionados.length >= 2) [a, b] = mencionados;
    else if (mencionados.length === 1) [a, b] = [sender, mencionados[0]];
    else if (citado) [a, b] = [sender, citado];

    if (!a || !b) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖「 💘 ${aSansNegrita('AMOR')} 」❖─╮
│
│ ✘ Menciona a alguien:
│
│ ✎ *.amor* @user
│ ✎ *.amor* @user1 @user2
│
╰──────────────⬣`,
        },
        { quoted: msg }
      );
    }

    const p = entre(0, 100);
    const nivel = AMOR_NIVELES.find((n) => p <= n.max);

    const texto =
`╭─❖「 💘 ${aSansNegrita('COMPATIBILIDAD')} 」❖─╮
│
│ 👩‍❤️‍👨 @${a.split('@')[0]}
│    💞  +  💞
│    @${b.split('@')[0]}
│
│ ${corazones(p)}
│ ❤️ *${p}%* — ${nivel.emoji} ${nivel.titulo}
│
│ 💬 ${elegirSinRepetir(`amor_${nivel.max}`, nivel.frases)}
│
│ 🔗 *Los une:*
│   ${elegirSinRepetir('amor_unen', AMOR_UNEN)}
│ ⚡ *Los separa:*
│   ${elegirSinRepetir('amor_separan', AMOR_SEPARAN)}
│
╰──────────────⬣`;

    await sock.sendMessage(from, { text: texto, mentions: [a, b] }, { quoted: msg });
  },
};
