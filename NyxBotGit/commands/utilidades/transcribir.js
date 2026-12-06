import { transcribirAudio } from '../../lib/ia/proveedores.js';
import { audioParaWhisper, buscarMedia, descargarBuffer, enviarLargo, revisarCooldown } from '../../lib/ia/util.js';

import { marco } from '../../utils/diseno.js';
export default {
  name: 'transcribir',
  aliases: ['stt', 'atexto', 'transcribe'],
  category: 'Inteligencia Artificial',
  description: 'Convierte un audio/nota de voz/video a texto. Responde a un audio con .transcribir',
  async execute(sock, msg, args, from) {
    const encontrada = buscarMedia(msg, ['audioMessage', 'videoMessage', 'documentMessage']);
    const esAudioDoc = encontrada?.tipo === 'documentMessage' && /audio|video|ogg|mpeg|mp4/i.test(encontrada.media.mimetype || '');
    if (!encontrada || (encontrada.tipo === 'documentMessage' && !esAudioDoc)) {
      return sock.sendMessage(from, {
        text: `╭─❖ 🎙️ *TRANSCRIBIR* ❖─╮\n│\n│  ❗ Responde a una 🎤 nota de voz,\n│  audio o 🎥 video con\n│  *.transcribir*\n│\n│  ✎ Idioma opcional: *.transcribir en*\n│\n╰──────────────────────╯`,
      });
    }
    const sender = msg.key.participant || from;
    const espera = revisarCooldown(`${from}|${sender}`);
    if (espera) return sock.sendMessage(from, { text: marco('⏳', 'ESPERA', `Espera ${espera}s.`) });

    const segundos = Number(encontrada.media.seconds || 0);
    if (segundos > 600) {
      return sock.sendMessage(from, { text: marco('⚠️', 'AVISO', 'El audio supera los 10 minutos. Envía uno más corto.') });
    }

    await sock.sendMessage(from, { react: { text: '🎙️', key: msg.key } });
    try {
      const original = await descargarBuffer(encontrada.media, encontrada.tipo);
      const mp3 = await audioParaWhisper(original);
      const idioma = /^[a-z]{2}$/i.test(args[0] || '') ? args[0].toLowerCase() : undefined;
      const texto = await transcribirAudio(mp3, idioma);
      if (!texto) throw new Error('Sin texto');
      await enviarLargo(sock, from, `🎙️ *TRANSCRIPCIÓN*\n\n${texto}`);
      await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
    } catch (e) {
      console.error('Error en .transcribir:', e.message);
      await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
      await sock.sendMessage(from, { text: marco('❌', 'ERROR', 'No pude transcribir el audio. Revisa que GROQ_API_KEY esté en el .env y que el audio tenga voz.') });
    }
  },
};
