import { luxYoutubeStalk } from '../../utils/luxinfinity.js';
import { caja, formatearStalk, fotoDePerfil } from '../../utils/stalkFormat.js';

export default {
  name: 'ytstalk',
  aliases: ['youtubestalk', 'ytinfo', 'canal'],
  category: 'Utilidades',
  description: '▶️ Info de un canal de YouTube. Ej: .ytstalk @MrBeast',
  async execute(sock, msg, args, from) {
    const user = args.join(' ').trim().replace(/^@/, '');
    if (!user) {
      return sock.sendMessage(from, {
        text: caja('▶️ *YOUTUBE STALK*', '❗ Indica un canal.', '', '✎ *.ytstalk* @MrBeast'),
      }, { quoted: msg });
    }
    const r = await luxYoutubeStalk(user);
    if (!r.ok) {
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', `No encontré a *${user}*.`, r.message || ''),
      }, { quoted: msg });
    }
    const texto = formatearStalk('▶️ *YOUTUBE STALK*', r.data, user);
    const foto = fotoDePerfil(r.data);
    if (typeof foto === 'string' && /^https?:\/\//.test(foto)) {
      try {
        return await sock.sendMessage(from, { image: { url: foto }, caption: texto }, { quoted: msg });
      } catch {}
    }
    return sock.sendMessage(from, { text: texto }, { quoted: msg });
  },
};
