import { getAnimeActionGif, buildActionCaption, downloadMedia } from '../../utils/animeAction.js';
import { gifBufferToMp4 } from '../../utils/gifToMp4.js';

export default {
  name: 'eat',
  category: 'Diversión',
  description: 'Te pones a comer',
  execute: async (sock, msg) => {
    const sender = msg.key.participant || msg.key.remoteJid;
    const senderName = '@' + sender.split('@')[0];
    try {
      const { url, anime } = await getAnimeActionGif('nom');
      const mp4Buffer = await gifBufferToMp4(await downloadMedia(url));

      const caption =
`╭┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╮
　　 🍽️ ✧ ${'𝑯𝑶𝑹𝑨 𝑫𝑬 𝑪𝑶𝑴𝑬𝑹'} ✧ 🍽️
╰┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄╯

　　🍜　　 🍱　　 🍙
　　　　│
　　　  ${senderName}
　　　　🍴

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
${buildActionCaption('nom', senderName)}` +
        (anime ? `\n\n🎬 𝘼𝙣𝙞𝙢𝙚: _${anime}_` : '') +
        `
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

　　　😋  ​ ​ ​ ​ ✨
　　　　  ​ ​ ​ ​﻿ 𝘯𝘰𝘮 𝘯𝘰𝘮
　　　　　  ​ ​ ​✨

✦･｡ﾟ 𝘽𝙪𝙚𝙣 𝙥𝙧𝙤𝙫𝙚𝙘𝙝𝙤 ﾟ｡･✦ 🍰`;

      await sock.sendMessage(msg.key.remoteJid, { video: mp4Buffer, gifPlayback: true, caption, mentions: [sender] });
    } catch (e) {
      console.error('Error en .eat:', e);
      await sock.sendMessage(msg.key.remoteJid, {
        text:
`╭─❖ ❌ ${'𝙀𝙍𝙍𝙊𝙍'} ❖─╮
│
│  🍽️ No pude obtener el gif,
│     intenta de nuevo.
│
╰────────────────────╯`
      });
    }
  }
};