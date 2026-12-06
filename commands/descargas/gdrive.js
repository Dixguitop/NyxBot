import { luxGdrive, urlDeMedia } from '../../utils/luxinfinity.js';
import { extraerUrl } from '../../lib/descargas.js';
import { caja, enviarInfoYArchivo, reaccion } from '../../utils/enviarLux.js';

export default {
  name: 'gdrive',
  aliases: ['drive', 'gd', 'google'],
  category: 'Descargas',
  description: '☁️ Descarga un archivo de Google Drive. Ej: .gdrive https://drive.google.com/file/d/xxxx',
  async execute(sock, msg, args, from) {
    const link = extraerUrl(msg, args);
    if (!link || !/(drive|docs)\.google\.com/i.test(link)) {
      return sock.sendMessage(from, {
        text: caja('☁️ *GOOGLE DRIVE*', '❗ Pega un enlace de Google Drive.', '', '✎ *.gdrive* https://drive.google.com/file/d/xxxx'),
      }, { quoted: msg });
    }
    await reaccion(sock, msg, from, '⏳');
    try {
      const r = await luxGdrive(link);
      if (!r.ok) throw new Error(r.message || 'Error en la API');
      await enviarInfoYArchivo(sock, from, msg, {
        titulo: '☁️ *GOOGLE DRIVE*',
        data: r.data,
        url: urlDeMedia(r.data),
        nombre: 'drive',
      });
      await reaccion(sock, msg, from, '✅');
    } catch (e) {
      console.error('[.gdrive]', e.message);
      await reaccion(sock, msg, from, '❌');
      await sock.sendMessage(from, { text: caja('❌ *ERROR*', e.message) }, { quoted: msg });
    }
  },
};
