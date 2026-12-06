import { luxAptoide, urlDeMedia } from '../../utils/luxinfinity.js';
import { caja, enviarInfoYArchivo, reaccion } from '../../utils/enviarLux.js';

export default {
  name: 'aptoide',
  aliases: ['apk', 'apkdl'],
  category: 'Descargas',
  description: '📲 Busca/descarga una app de Aptoide. Ej: .aptoide whatsapp',
  async execute(sock, msg, args, from) {
    const consulta = args.join(' ').trim();
    if (!consulta) {
      return sock.sendMessage(from, {
        text: caja('📲 *APTOIDE*', '❗ Falta el parámetro.', '', '✎ *.aptoide* whatsapp'),
      }, { quoted: msg });
    }
    await reaccion(sock, msg, from, '⏳');
    try {
      const r = await luxAptoide(consulta);
      if (!r.ok) throw new Error(r.message || 'Error en la API');
      await enviarInfoYArchivo(sock, from, msg, {
        titulo: '📲 *APTOIDE*',
        data: r.data,
        url: urlDeMedia(r.data),
        nombre: consulta,
      });
      await reaccion(sock, msg, from, '✅');
    } catch (e) {
      console.error('[.aptoide]', e.message);
      await reaccion(sock, msg, from, '❌');
      await sock.sendMessage(from, { text: caja('❌ *ERROR*', e.message) }, { quoted: msg });
    }
  },
};
