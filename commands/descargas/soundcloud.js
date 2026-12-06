import { luxSoundcloud, luxDownloadBuffer } from '../../utils/luxinfinity.js';

const caja = (t, ...l) => `╭─❖ ${t} ❖─╮\n│\n${l.filter(Boolean).map((x) => `│  ${x}`).join('\n')}\n│\n╰──────────────────────╯`;

export default {
  name: 'soundcloud',
  aliases: ['sc', 'sound'],
  category: 'Descargas',
  description: '🎧 Descarga de SoundCloud. Ej: .soundcloud https://soundcloud.com/...',
  async execute(sock, msg, args, from) {
    const url = args[0];
    if (!url || !/soundcloud\.com/i.test(url)) {
      return sock.sendMessage(from, {
        text: caja('🎧 *SOUNDCLOUD*', '❗ Pega un link de SoundCloud.', '', '✎ *.soundcloud* https://soundcloud.com/user/track'),
      }, { quoted: msg });
    }
    await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } }).catch(() => {});
    const r = await luxSoundcloud(url);
    if (!r.ok) {
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', r.message || 'No pude descargar de SoundCloud.'),
      }, { quoted: msg });
    }
    const d = r.data || {};
    const audioUrl = d.url || d.download || d.audio || d.media?.url;
    if (!audioUrl) {
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', 'La API no devolvió enlace de audio.'),
      }, { quoted: msg });
    }
    try {
      const buffer = await luxDownloadBuffer(audioUrl, 40000);
      const title = d.title || d.name || 'SoundCloud';
      await sock.sendMessage(from, {
        audio: buffer,
        mimetype: 'audio/mpeg',
        fileName: `${title}.mp3`,
        caption: caja('🎧 *SOUNDCLOUD*', `🎵 ${title}`),
      }, { quoted: msg });
    } catch (e) {
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', e.message),
      }, { quoted: msg });
    }
  },
};
