import { generarImagen, completar, proveedoresActivos } from '../../lib/ia/proveedores.js';
import { revisarCooldown } from '../../lib/ia/util.js';

import { marco } from '../../utils/diseno.js';
async function mejorarPrompt(texto) {
  if (!proveedoresActivos().length) return texto;
  try {
    const { texto: out } = await completar(
      [
        { role: 'system', content: 'Convierte la idea del usuario en un prompt breve en inglés (máx. 40 palabras) para un generador de imágenes, describiendo sujeto, estilo, iluminación y detalles. Responde SOLO con el prompt, sin comillas.' },
        { role: 'user', content: texto },
      ],
      { temperature: 0.6, maxTokens: 400 }
    );
    return out.replace(/^["'\s]+|["'\s]+$/g, '') || texto;
  } catch {
    return texto;
  }
}

export default {
  name: 'imagen',
  aliases: ['img', 'imagina', 'dalle', 'draw'],
  category: 'Inteligencia Artificial',
  description: 'Genera una imagen con IA. Ej: .imagen un gato astronauta estilo anime',
  async execute(sock, msg, args, from) {
    const idea = args.join(' ').trim();
    if (!idea) {
      return sock.sendMessage(from, {
        text: `╭─❖ 🎨 *IMAGEN IA* ❖─╮\n│\n│  ❗ Dime qué quieres crear.\n│\n│  ✎ *.imagen* un dragón de cristal\n│  sobre una ciudad cyberpunk\n│\n╰──────────────────────╯`,
      });
    }
    const sender = msg.key.participant || from;
    const espera = revisarCooldown(`${from}|${sender}`);
    if (espera) return sock.sendMessage(from, { text: marco('⏳', 'ESPERA', `Espera ${espera}s antes de pedir otra imagen.`) });

    await sock.sendMessage(from, { react: { text: '🎨', key: msg.key } });
    try {
      const prompt = await mejorarPrompt(idea);
      const buffer = await generarImagen(prompt);
      await sock.sendMessage(from, {
        image: buffer,
        caption: `╭─❖ 🎨 *IMAGEN IA* ❖─╮\n│\n│  ✎ _${idea.slice(0, 200)}_\n│\n╰──────────────────────╯`,
      });
      await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
    } catch (e) {
      console.error('Error en .imagen:', e.message);
      await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
      await sock.sendMessage(from, { text: marco('❌', 'ERROR', 'No pude generar la imagen ahora mismo (el servicio gratuito puede estar saturado). Intenta de nuevo en un momento.') });
    }
  },
};
