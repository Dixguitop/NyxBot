import { luxTwitterInfo } from '../../utils/luxinfinity.js';
import { caja, formatearStalk, fotoDePerfil } from '../../utils/stalkFormat.js';

export default {
  name: 'twstalk',
  aliases: ['twitterstalk', 'xstalk', 'twinfo'],
  category: 'Utilidades',
  description: '🐦 Info de un perfil de Twitter/X. Ej: .twstalk elonmusk',
  async execute(sock, msg, args, from) {
    const user = args.join(' ').trim().replace(/^@/, '');
    if (!user) {
      return sock.sendMessage(from, {
        text: caja('🐦 *TWITTER STALK*', '❗ Indica un usuario.', '', '✎ *.twstalk* elonmusk'),
      }, { quoted: msg });
    }
    const r = await luxTwitterInfo(user);
    if (!r.ok) {
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', `No encontré a *${user}*.`, r.message || ''),
      }, { quoted: msg });
    }
    const texto = formatearStalk('🐦 *TWITTER STALK*', r.data, user);
    const foto = fotoDePerfil(r.data);
    if (typeof foto === 'string' && /^https?:\/\//.test(foto)) {
      try {
        return await sock.sendMessage(from, { image: { url: foto }, caption: texto }, { quoted: msg });
      } catch {}
    }
    return sock.sendMessage(from, { text: texto }, { quoted: msg });
  },
};
