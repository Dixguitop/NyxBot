import { getAnimeActionGif, buildActionCaption, downloadMedia } from '../../utils/animeAction.js';
import { gifBufferToMp4 } from '../../utils/gifToMp4.js';

export default {
  name: 'dormir',
  category: 'Diversión',
  description: 'Te vas a dormir con una waifu 😴',
  execute: async (sock, msg) => {
    const sender = msg.key.participant || msg.key.remoteJid;
    const senderName = '@' + sender.split('@')[0];

    try {
      const { url, anime } = await getAnimeActionGif('sleep');
      const mp4Buffer = await gifBufferToMp4(await downloadMedia(url));

      const caption =
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╮
　　 🌙 ✧ ${'𝑯𝑶𝑹𝑨 𝑫𝑬 𝑫𝑶𝑹𝑴𝑰𝑹'} ✧ 🌙
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╯

　　⭐　　 ✨　　 ⭐
　　　　🌌
　　　　│
　　　  ${senderName}
　　　　💤

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
${buildActionCaption('sleep', senderName)}` +
        (anime ? `\n\n🎬 𝘼𝙣𝙞𝙢𝙚: _${anime}_` : '') +
        `
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

　　　  😴  ​ ​ ​ ​ 𝘡
　　　　　  ​ ​ ​ 𝘻
　　　　　　  ​ ​ 𝘻

✦･｡ﾟ 𝘿𝙪𝙡𝙘𝙚𝙨 𝙨𝙪𝙚ñ𝙤𝙨 ﾟ｡･✦ 🌠`;

      await sock.sendMessage(msg.key.remoteJid, {
        video: mp4Buffer,
        gifPlayback: true,
        caption,
        mentions: [sender],
      });
    } catch (e) {
      console.error('Error en .dormir:', e);
      await sock.sendMessage(msg.key.remoteJid, {
        text:
`╭─❖ ❌ ${'𝙀𝙍𝙍𝙊𝙍'} ❖─╮
│
│  🌙 No pude obtener el gif,
│     intenta de nuevo.
│
╰────────────────────╯`
      });
    }
  }
};