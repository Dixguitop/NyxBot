import { getAnimeActionGif, buildActionCaption, downloadMedia } from '../../utils/animeAction.js';
import { gifBufferToMp4 } from '../../utils/gifToMp4.js';

import { marco } from '../../utils/diseno.js';
export default {
  name: 'laugh',
  category: 'Diversión',
  description: 'Te ríes a carcajadas',
  execute: async (sock, msg) => {
    const sender = msg.key.participant || msg.key.remoteJid;
    const senderName = '@' + sender.split('@')[0];
    try {
      const { url, anime } = await getAnimeActionGif('laugh');
      const mp4Buffer = await gifBufferToMp4(await downloadMedia(url));
      const caption = buildActionCaption('laugh', senderName) + (anime ? `\n\n_Anime: ${anime}_` : '');
      await sock.sendMessage(msg.key.remoteJid, { video: mp4Buffer, gifPlayback: true, caption, mentions: [sender] });
    } catch (e) {
      console.error('Error en .laugh:', e);
      await sock.sendMessage(msg.key.remoteJid, { text: marco('❌', 'ERROR', 'No pude obtener el gif, intenta de nuevo.') });
    }
  }
};