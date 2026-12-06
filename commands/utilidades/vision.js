import { completar } from '../../lib/ia/proveedores.js';
import { aWhatsApp, buscarMedia, descargarBuffer, enviarLargo, imagenParaVision, revisarCooldown } from '../../lib/ia/util.js';

import { marco } from '../../utils/diseno.js';
export default {
  name: 'vision',
  aliases: ['ver', 'describir', 'foto'],
  category: 'Inteligencia Artificial',
  description: 'La IA describe o responde sobre una foto. Envía/responde una imagen: .vision ¿qué dice el cartel?',
  async execute(sock, msg, args, from) {
    const encontrada = buscarMedia(msg, ['imageMessage', 'stickerMessage']);
    if (!encontrada) {
      return sock.sendMessage(from, {
        text: `╭─❖ 👁️ *VISIÓN IA* ❖─╮\n│\n│  ❗ Envía o responde a una 🖼️\n│  imagen con *.vision*\n│\n│  ✎ Puedes añadir una pregunta:\n│  *.vision* ¿qué dice el cartel?\n│\n╰──────────────────────╯`,
      });
    }
    const sender = msg.key.participant || from;
    const espera = revisarCooldown(`${from}|${sender}`);
    if (espera) return sock.sendMessage(from, { text: marco('⏳', 'ESPERA', `Espera ${espera}s.`) });

    await sock.sendMessage(from, { react: { text: '👁️', key: msg.key } });
    try {
      const original = await descargarBuffer(encontrada.media, encontrada.tipo);
      const jpg = await imagenParaVision(original);
      const pregunta = args.join(' ').trim() ||
        'Describe esta imagen con detalle. Si contiene texto, transcríbelo.';
      const { texto } = await completar(
        [
          { role: 'system', content: 'Eres un asistente con visión dentro de un bot de WhatsApp. Responde en español (o en el idioma de la pregunta), claro y conciso, con formato WhatsApp (*negrita*, sin encabezados #).' },
          {
            role: 'user',
            content: [
              { type: 'text', text: pregunta },
              { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${jpg.toString('base64')}` } },
            ],
          },
        ],
        { vision: true, maxTokens: 3000 }
      );
      await enviarLargo(sock, from, `👁️ *VISIÓN IA*\n\n${aWhatsApp(texto)}`);
      await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
    } catch (e) {
      console.error('Error en .vision:', e.message);
      await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
      await sock.sendMessage(from, { text: marco('❌', 'ERROR', 'No pude analizar la imagen. Verifica que tengas una API key con visión (Groq, Gemini, OpenRouter o Mistral) en el .env.') });
    }
  },
};
