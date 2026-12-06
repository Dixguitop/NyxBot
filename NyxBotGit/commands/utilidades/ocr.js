import { completar } from '../../lib/ia/proveedores.js';
import { buscarMedia, descargarBuffer, enviarLargo, imagenParaVision, revisarCooldown } from '../../lib/ia/util.js';

import { marco } from '../../utils/diseno.js';
export default {
  name: 'ocr',
  aliases: ['leertexto', 'textoimg'],
  category: 'Utilidades',
  description: '🔎 Saca el texto de una imagen. Envía o responde a una imagen con .ocr',
  async execute(sock, msg, args, from) {
    const encontrada = buscarMedia(msg, ['imageMessage', 'stickerMessage']);
    if (!encontrada) {
      return sock.sendMessage(from, { text: `╭─❖ 🔎 *OCR* ❖─╮\n│\n│  ❗ Envía o responde a una\n│  🖼️ imagen con *.ocr*\n│\n╰──────────────────╯` });
    }
    const sender = msg.key.participant || from;
    const espera = revisarCooldown(`${from}|${sender}`);
    if (espera) return sock.sendMessage(from, { text: marco('⏳', 'ESPERA', `Espera ${espera}s.`) });

    await sock.sendMessage(from, { react: { text: '🔎', key: msg.key } });
    try {
      const jpg = await imagenParaVision(await descargarBuffer(encontrada.media, encontrada.tipo), 1600);
      const { texto } = await completar(
        [
          { role: 'system', content: 'Eres un OCR. Transcribe EXACTAMENTE todo el texto visible en la imagen, conservando saltos de línea y orden. No agregues comentarios ni traduzcas. Si no hay texto responde únicamente: SIN_TEXTO' },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Transcribe el texto de esta imagen.' },
              { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${jpg.toString('base64')}` } },
            ],
          },
        ],
        { vision: true, temperature: 0, maxTokens: 3000 }
      );
      if (/^SIN_TEXTO/i.test(texto.trim())) {
        await sock.sendMessage(from, { text: marco('🔎', 'BUSCANDO', 'No encontré texto en esa imagen.') });
      } else {
        await enviarLargo(sock, from, `🔎 *TEXTO DE LA IMAGEN*\n\n${texto.trim()}`);
      }
      await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
    } catch (e) {
      console.error('[.ocr]', e.message);
      await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
      await sock.sendMessage(from, { text: marco('❌', 'ERROR', 'No pude leer la imagen. Necesitas una API key con visión (Groq, Gemini, OpenRouter o Mistral).') });
    }
  },
};
