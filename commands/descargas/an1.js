import { luxAn1, urlDeMedia } from '../../utils/luxinfinity.js';
import { caja, enviarInfoYArchivo, reaccion } from '../../utils/enviarLux.js';

export default {
  name: 'an1',
  aliases: ['modapk', 'apkmod'],
  category: 'Descargas',
  description: '🎮 Descarga un APK modificado de AN1. Ej: .an1 minecraft',
  async execute(sock, msg, args, from) {
    const consulta = args.join(' ').trim();
    if (!consulta) {
      return sock.sendMessage(from, {
        text: caja('🎮 *AN1*', '❗ Falta el parámetro.', '', '✎ *.an1* minecraft'),
      }, { quoted: msg });
    }
    await reaccion(sock, msg, from, '⏳');
    try {
      const r = await luxAn1(consulta);
      if (!r.ok) throw new Error(r.message || 'Error en la API');
      await enviarInfoYArchivo(sock, from, msg, {
        titulo: '🎮 *AN1*',
        data: r.data,
        url: urlDeMedia(r.data),
        nombre: consulta,
      });
      await reaccion(sock, msg, from, '✅');
    } catch (e) {
      console.error('[.an1]', e.message);
      await reaccion(sock, msg, from, '❌');
      await sock.sendMessage(from, { text: caja('❌ *ERROR*', e.message) }, { quoted: msg });
    }
  },
};
