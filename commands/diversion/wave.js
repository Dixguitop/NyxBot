import { getAnimeActionGif, buildActionCaption, downloadMedia } from '../../utils/animeAction.js';
import { gifBufferToMp4 } from '../../utils/gifToMp4.js';

export default {
  name: 'wave',
  category: 'Diversión',
  description: '『 👋 』Saluda a un miembro del grupo',
  execute: async (sock, msg) => {
    const sender = msg.key.participant || msg.key.remoteJid;
    const senderName = '@' + sender.split('@')[0];
    const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid;
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.participant;
    const target = mentioned?.[0] || quoted;

    if (!target) {
      return sock.sendMessage(msg.key.remoteJid, {
        text: `╭─❰ 👋 SALUDO ❱──╮
│
│  Debes mencionar o responder
│  al mensaje de la persona
│  a quien quieres saludar 😄
│
│  ✦ Ejemplo:
│  ▸ *.wave @usuario*
│
╰──────────────⧫`
      });
    }

    const targetName = '@' + target.split('@')[0];
    try {
      const { url, anime } = await getAnimeActionGif('wave');
      const mp4Buffer = await gifBufferToMp4(await downloadMedia(url));
      const caption =
`╭───❰ 👋 SALUDO ❱───╮
│
│  ${senderName} saludó
│  a ${targetName}
│  👋😄✨
│
${anime ? `│  ✧ Anime: _${anime}_\n` : ''}╰──────────────⧫`;

      await sock.sendMessage(msg.key.remoteJid, {
        video: mp4Buffer,
        gifPlayback: true,
        caption,
        mentions: [sender, target]
      });
    } catch (e) {
      console.error('Error en .wave:', e);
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