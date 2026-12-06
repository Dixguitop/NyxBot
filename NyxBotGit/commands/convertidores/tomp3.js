import fs from 'fs';
import os from 'os';
import path from 'path';
import { randomUUID } from 'crypto';
import ffmpeg from 'fluent-ffmpeg';
import { buscarMedia, descargarBuffer } from '../../lib/ia/util.js';

import { marco, procesando } from '../../utils/diseno.js';
const MAX_BYTES = 90 * 1024 * 1024;

export default {
  name: 'tomp3',
  aliases: ['mp3', 'audio'],
  category: 'Convertidores',
  description: '🎧 Convierte un video o nota de voz en MP3 (respóndelo con .tomp3)',
  execute: async (sock, msg, args, from) => {
    const hallado = buscarMedia(msg, ['videoMessage', 'audioMessage', 'documentMessage']);
    const mime = hallado?.media?.mimetype || '';
    const valido = hallado && (hallado.tipo !== 'documentMessage' || mime.startsWith('video/') || mime.startsWith('audio/'));

    if (!valido) {
      return sock.sendMessage(
        from,
        { text: `╭─❖「 🎧 𝗧𝗢 𝗠𝗣𝟯 」❖─╮\n│\n│ ✘ Responde a un 🎥 video,\n│    🎤 nota de voz o 🎵 audio\n│    con *.tomp3*\n│\n╰──────────────⬣` },
        { quoted: msg }
      );
    }
    if (Number(hallado.media.fileLength || 0) > MAX_BYTES) {
      return sock.sendMessage(from, { text: marco('⚠️', 'AVISO', 'El archivo es demasiado pesado (máx. 90 MB).') }, { quoted: msg });
    }

    await sock.sendMessage(from, { text: procesando('🎧', 'A MP3', 'Convirtiendo a MP3...') }, { quoted: msg });

    const id = randomUUID();
    const entrada = path.join(os.tmpdir(), `tomp3_in_${id}`);
    const salida = path.join(os.tmpdir(), `tomp3_out_${id}.mp3`);
    try {
      fs.writeFileSync(entrada, await descargarBuffer(hallado.media, hallado.tipo));
      await new Promise((resolve, reject) => {
        ffmpeg(entrada)
          .outputOptions(['-vn', '-c:a', 'libmp3lame', '-b:a', '128k', '-ar', '44100', '-ac', '2'])
          .toFormat('mp3')
          .on('end', resolve)
          .on('error', reject)
          .save(salida);
      });
      const audio = fs.readFileSync(salida);
      await sock.sendMessage(from, { audio, mimetype: 'audio/mpeg', fileName: 'audio.mp3' }, { quoted: msg });
    } catch (err) {
      console.error('[TOMP3 ERROR]', err);
      await sock.sendMessage(from, { text: marco('❌', 'ERROR', 'No pude convertirlo. Puede que no tenga audio o esté dañado.') }, { quoted: msg });
    } finally {
      fs.unlink(entrada, () => {});
      fs.unlink(salida, () => {});
    }
  },
};
