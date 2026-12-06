import { getAnimeActionGif, buildActionCaption, downloadMedia } from '../../utils/animeAction.js';
import { gifBufferToMp4 } from '../../utils/gifToMp4.js';

import { marco } from '../../utils/diseno.js';
export default {
  name: 'pat',
  category: 'Diversión',
  description: 'Da palmaditas en la cabeza a un miembro',
  execute: async (sock, msg) => {
    const sender = msg.key.participant || msg.key.remoteJid;
    const senderName = '@' + sender.split('@')[0];
    const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid;
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.participant;
    const target = mentioned?.[0] || quoted;

    if (!target) {
      return sock.sendMessage(msg.key.remoteJid, { text: marco('❗', 'FALTA ALGO', 'Menciona o responde a alguien.\nEj: *.pat @usuario*') });
    }

    const targetName = '@' + target.split('@')[0];
    try {
      const { url, anime } = await getAnimeActionGif('pat');
      const mp4Buffer = await gifBufferToMp4(await downloadMedia(url));
      const caption = buildActionCaption('pat', senderName, targetName) + (anime ? `\n\n_Anime: ${anime}_` : '');
      await sock.sendMessage(msg.key.remoteJid, { video: mp4Buffer, gifPlayback: true, caption, mentions: [sender, target] });
    } catch (e) {
      console.error('Error en .pat:', e);
      await sock.sendMessage(msg.key.remoteJid, { text: marco('❌', 'ERROR', 'No pude obtener el gif, intenta de nuevo.') });
    }
  }
};