import { getAnimeActionGif, buildActionCaption, downloadMedia } from '../../utils/animeAction.js';
import { gifBufferToMp4 } from '../../utils/gifToMp4.js';

export default {
  name: 'slap',
  category: 'Diversión',
  description: '『 👋 』Da una cachetada a un miembro del grupo',
  execute: async (sock, msg) => {
    const sender = msg.key.participant || msg.key.remoteJid;
    const senderName = '@' + sender.split('@')[0];
    const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid;
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.participant;
    const target = mentioned?.[0] || quoted;

    if (!target) {
      return sock.sendMessage(msg.key.remoteJid, {
        text: `╭─❰ 👋 CACHETADA ❱──╮
│
│  Debes mencionar o responder
│  al mensaje de tu víctima 😈
│
│  ✦ Ejemplo:
│  ▸ *.slap @usuario*
│
╰──────────────⧫`
      });
    }

    const targetName = '@' + target.split('@')[0];
    try {
      const { url, anime } = await getAnimeActionGif('slap');
      const mp4Buffer = await gifBufferToMp4(await downloadMedia(url));
      const caption =
`╭───❰ 👋 CACHETADA ❱───╮
│
│  ${senderName} le dio una
│  tremenda cachetada a
│  ${targetName}
│  👋💥😵
│
${anime ? `│  ✧ Anime: _${anime}_\n` : ''}╰──────────────⧫`;

      await sock.sendMessage(msg.key.remoteJid, {
        video: mp4Buffer,
        gifPlayback: true,
        caption,
        mentions: [sender, target]
      });
    } catch (e) {
      console.error('Error en .slap:', e);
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