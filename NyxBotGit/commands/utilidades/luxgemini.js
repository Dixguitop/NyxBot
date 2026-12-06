import { luxGemini } from '../../utils/luxinfinity.js';

import { marco, procesando } from '../../utils/diseno.js';
const caja = (t, ...l) => `╭─❖ ${t} ❖─╮\n│\n${l.map((x) => `│  ${x}`).join('\n')}\n│\n╰──────────────────────╯`;

export default {
  name: 'luxgemini',
  aliases: ['gemini', 'gem'],
  category: 'Utilidades',
  description: '🤖 Pregunta a Google Gemini (LuxInfinity). Ej: .gemini hola',
  async execute(sock, msg, args, from) {
    const query = args.join(' ').trim();
    if (!query) {
      return sock.sendMessage(from, {
        text: caja('🤖 *GEMINI*', '❗ Escribe una pregunta.', '', '✎ *.gemini* ¿Qué es Node.js?'),
      }, { quoted: msg });
    }
    await sock.sendMessage(from, { text: procesando('✨', 'GEMINI', 'Consultando a Gemini...') }, { quoted: msg });
    const r = await luxGemini(query);
    if (!r.ok) {
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', `No pude contactar a Gemini.`, r.message || ''),
      }, { quoted: msg });
    }
    const respuesta = r.data?.response || r.data?.text || r.data?.result || JSON.stringify(r.data).slice(0, 3000);
    return sock.sendMessage(from, {
      text: caja('🤖 *GEMINI*', respuesta),
    }, { quoted: msg });
  },
};
