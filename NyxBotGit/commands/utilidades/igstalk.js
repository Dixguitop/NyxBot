import { luxIgStalk } from '../../utils/luxinfinity.js';
import { caja, formatearStalk, fotoDePerfil } from '../../utils/stalkFormat.js';

export default {
  name: 'igstalk',
  aliases: ['instagramstalk', 'iginfo'],
  category: 'Utilidades',
  description: '📷 Info de un perfil de Instagram. Ej: .igstalk instagram',
  async execute(sock, msg, args, from) {
    const user = args.join(' ').trim().replace(/^@/, '');
    if (!user) {
      return sock.sendMessage(from, {
        text: caja('📷 *IG STALK*', '❗ Indica un usuario.', '', '✎ *.igstalk* instagram'),
      }, { quoted: msg });
    }
    const r = await luxIgStalk(user);
    if (!r.ok) {
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', `No encontré a *${user}*.`, r.message || ''),
      }, { quoted: msg });
    }
    const texto = formatearStalk('📷 *IG STALK*', r.data, user);
    const foto = fotoDePerfil(r.data);
    if (typeof foto === 'string' && /^https?:\/\//.test(foto)) {
      try {
        return await sock.sendMessage(from, { image: { url: foto }, caption: texto }, { quoted: msg });
      } catch {}
    }
    return sock.sendMessage(from, { text: texto }, { quoted: msg });
  },
};
