import { luxTiktokStalk } from '../../utils/luxinfinity.js';
import { caja, formatearStalk, fotoDePerfil } from '../../utils/stalkFormat.js';

export default {
  name: 'ttstalk',
  aliases: ['tiktokstalk', 'ttinfo'],
  category: 'Utilidades',
  description: '📱 Info de un perfil de TikTok. Ej: .ttstalk charlidamelio',
  async execute(sock, msg, args, from) {
    const user = args.join(' ').trim().replace(/^@/, '');
    if (!user) {
      return sock.sendMessage(from, {
        text: caja('📱 *TIKTOK STALK*', '❗ Indica un usuario.', '', '✎ *.ttstalk* charlidamelio'),
      }, { quoted: msg });
    }
    const r = await luxTiktokStalk(user);
    if (!r.ok) {
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', `No encontré a *${user}*.`, r.message || ''),
      }, { quoted: msg });
    }
    const texto = formatearStalk('📱 *TIKTOK STALK*', r.data, user);
    const foto = fotoDePerfil(r.data);
    if (typeof foto === 'string' && /^https?:\/\//.test(foto)) {
      try {
        return await sock.sendMessage(from, { image: { url: foto }, caption: texto }, { quoted: msg });
      } catch {}
    }
    return sock.sendMessage(from, { text: texto }, { quoted: msg });
  },
};
