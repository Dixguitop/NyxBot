import { descargarBuffer } from '../../lib/ia/util.js';
import { extraerCuadros, cuadrosAMp4 } from '../../lib/framesAVideo.js';

import { marco, procesando } from '../../utils/diseno.js';
export default {
  name: 'tovideo',
  aliases: ['tomp4', 'tovid', 'stickervideo'],
  category: 'Convertidores',
  description: '🎬 Convierte un sticker en video (respóndelo con .tovideo)',
  execute: async (sock, msg, args, from) => {
    const ctx = msg.message?.extendedTextMessage?.contextInfo;
    const sticker = ctx?.quotedMessage?.stickerMessage || msg.message?.stickerMessage;

    if (!sticker) {
      return sock.sendMessage(
        from,
        { text: `╭─❖「 🎬 𝗧𝗢 𝗩𝗜𝗗𝗘𝗢 」❖─╮\n│\n│ ✘ Responde a un sticker\n│    con *.tovideo*\n│\n╰──────────────⬣` },
        { quoted: msg }
      );
    }

    await sock.sendMessage(from, { text: procesando('🎬', 'A VIDEO', 'Convirtiendo sticker a video...') }, { quoted: msg });

    try {
      const webp = await descargarBuffer(sticker, 'stickerMessage');
      const { cuadros, fps, animado } = await extraerCuadros(webp);
      const video = await cuadrosAMp4(cuadros, fps);
      await sock.sendMessage(from, { video, mimetype: 'video/mp4', gifPlayback: animado }, { quoted: msg });
    } catch (err) {
      console.error('[TOVIDEO ERROR]', err);
      await sock.sendMessage(from, { text: marco('❌', 'ERROR', 'No pude convertir ese sticker a video.') }, { quoted: msg });
    }
  },
};
