import { getAnimeActionGif, buildActionCaption, downloadMedia } from '../../utils/animeAction.js';
import { gifBufferToMp4 } from '../../utils/gifToMp4.js';

export default {
  name: 'shoot',
  aliases: ['disparar', 'dispara'],
  category: 'Diversión',
  description: 'Le dispara a un miembro del grupo 🔫',
  bloqueaIgnorados: true,
  execute: async (sock, msg, args) => {
    const remoteJid = msg.key.remoteJid;
    const sender = msg.key.participant || remoteJid;
    const senderName = '@' + sender.split('@')[0];

    const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid;
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.participant;
    const target = mentioned?.[0] || quoted;

    if (!target) {
      return sock.sendMessage(remoteJid, {
        text:
`╭━━━〔 🎯 ❗ 𝙁𝘼𝙇𝙏𝘼 𝙊𝘽𝙅𝙀𝙏𝙄𝙑𝙊 ❗ 🎯 〕━━━╮
┃
┃  🔫 *¡Espera, vaquero!*
┃  🚫 Debes mencionar o responder
┃     a alguien para dispararle.
┃
┃  💬 No puedes disparar al aire,
┃     necesitas un blanco. 🎯
┃
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
➤ Ejemplo: 𝘴.𝘴𝘩𝘰𝘰𝘵 @𝘶𝘴𝘶𝘢𝘳𝘪𝘰
➤ Ejemplo: responde su mensaje con .shoot
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`
      });
    }

    const targetName = '@' + target.split('@')[0];

    await sock.sendMessage(remoteJid, {
      text:
`╭─❖ 🔫 ${senderName} 𝙖𝙥𝙪𝙣𝙩𝙖... ❖─╮
│
│  ${senderName}  ▬▬▬🔫  💨
│
╰──────────────────────────╯`
    });

    try {
      const { url, anime } = await getAnimeActionGif('shoot');
      const gifBuffer = await downloadMedia(url);
      const mp4Buffer = await gifBufferToMp4(gifBuffer);

      const caption =
`╔═══════════════════════════╗
║  🔫💥 ${'𝘽𝘼𝙉𝙂 𝘽𝘼𝙉𝙂'} 💥🔫  ║
╚═══════════════════════════╝

　　${senderName}
　　　 │
　　　 ▼ 🔫  ▬▬▬▬➤ 💥
　　${targetName}

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
🎯 ${buildActionCaption('shoot', senderName, targetName)}` +
        (anime ? `\n\n🎬 𝘼𝙣𝙞𝙢𝙚: _${anime}_` : '') +
        `
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
☠️ ${targetName} ha sido abatido/a ☠️
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬`;

      await sock.sendMessage(remoteJid, {
        video: mp4Buffer,
        gifPlayback: true,
        caption,
        mentions: [sender, target],
      });
    } catch (e) {
      console.error('Error en .shoot:', e);
      await sock.sendMessage(remoteJid, {
        text:
`╭━━━〔 ❌ 𝙀𝙍𝙍𝙊𝙍 ❌ 〕━━━╮
┃
┃  🎯 El arma se encasquilló...
┃  🔧 No pude obtener el gif,
┃     intenta de nuevo.
┃
╰━━━━━━━━━━━━━━━━━━╯`
      });
    }
  }
};