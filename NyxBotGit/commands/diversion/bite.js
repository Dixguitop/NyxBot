import { getAnimeActionGif, buildActionCaption, downloadMedia } from '../../utils/animeAction.js';
import { gifBufferToMp4 } from '../../utils/gifToMp4.js';

export default {
  name: 'bite',
  category: 'Diversión',
  description: '『 🦷 』Muerde a un miembro del grupo',
  execute: async (sock, msg) => {
    const sender = msg.key.participant || msg.key.remoteJid;
    const senderName = '@' + sender.split('@')[0];
    const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid;
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.participant;
    const target = mentioned?.[0] || quoted;

    if (!target) {
      return sock.sendMessage(msg.key.remoteJid, {
        text: `╭─❰ 🦷 MORDIDA ❱──╮
│
│  Debes mencionar o responder
│  al mensaje de tu víctima 😈
│
│  ✦ Ejemplo:
│  ▸ *.bite @usuario*
│
╰──────────────⧫`
      });
    }

    const targetName = '@' + target.split('@')[0];
    try {
      const { url, anime } = await getAnimeActionGif('bite');
      const mp4Buffer = await gifBufferToMp4(await downloadMedia(url));
      const caption =
`╭───❰ 🦷 MORDIDA ❱───╮
│
│  ${senderName} le dio una
│  mordida a ${targetName}
│  😈🦷💥
│
${anime ? `│  ✧ Anime: _${anime}_\n` : ''}╰──────────────⧫`;

      await sock.sendMessage(msg.key.remoteJid, {
        video: mp4Buffer,
        gifPlayback: true,
        caption,
        mentions: [sender, target]
      });
    } catch (e) {
      console.error('Error en .bite:', e);
      await sock.sendMessage(msg.key.remoteJid, {
        text: `╭─❰ ❌ ERROR ❱──╮
│
│  No pude obtener el gif,
│  intenta de nuevo 🔄
│
╰──────────────⧫`
      });
    }
  }
};