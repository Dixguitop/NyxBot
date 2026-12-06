import { aSansNegrita } from '../../utils/fancyText.js';
import { elegirSinRepetir, barra, rnd } from '../../lib/aleatorio.js';
import { IQ_NIVELES, IQ_PRUEBAS } from '../../lib/contenido/medidores.js';

function coeficiente() {
  const u = 1 - Math.random();
  const v = Math.random();
  const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  return Math.max(45, Math.min(195, Math.round(100 + z * 18)));
}

export default {
  name: 'inteligencia',
  aliases: ['iq', 'cociente', 'cerebro', 'intel'],
  category: 'Diversión',
  description: '🧠 Mide el coeficiente intelectual de alguien. Ej: .inteligencia @user',
  execute: async (sock, msg) => {
    const from = msg.key.remoteJid;
    const sender = msg.key.participant || msg.key.remoteJid;
    const ctx = msg.message?.extendedTextMessage?.contextInfo;
    const target = ctx?.mentionedJid?.[0] || ctx?.participant || sender;
    const nombre = '@' + target.split('@')[0];

    const iq = coeficiente();
    const nivel = IQ_NIVELES.find((n) => iq <= n.max);
    const porcentaje = Math.round(((iq - 45) / 150) * 100);
    const prueba = elegirSinRepetir('iq_prueba', IQ_PRUEBAS);
    const frase = elegirSinRepetir(`iq_${nivel.max}`, nivel.frases);

    const texto =
`╭─❖「 🧠 ${aSansNegrita('INTELIGENCIA')} 」❖─╮
│
│ 👤 ${nombre}
│
│ 🔬 *Prueba:* ${prueba}
│
│ 📊 *Coeficiente:* ${iq}
│ ${barra(porcentaje, 12)}
│
│ ${nivel.emoji} *${nivel.titulo}*
│
│ 💬 ${frase}
│
╰──────────────⬣`;

    await sock.sendMessage(from, { text: texto, mentions: [target] }, { quoted: msg });
  },
};
