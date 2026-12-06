import { luxScreenshot, luxDownloadBuffer } from '../../utils/luxinfinity.js';

import { marco, procesando } from '../../utils/diseno.js';
const caja = (t, ...l) => `╭─❖ ${t} ❖─╮\n│\n${l.map((x) => `│  ${x}`).join('\n')}\n│\n╰──────────────────────╯`;

export default {
  name: 'ss',
  aliases: ['screenshot', 'captura'],
  category: 'Utilidades',
  description: '📸 Captura de pantalla de una web. Ej: .ss https://google.com',
  async execute(sock, msg, args, from) {
    const url = args[0];
    if (!url || !/^https?:\/\//i.test(url)) {
      return sock.sendMessage(from, {
        text: caja('📸 *SCREENSHOT*', '❗ Pega una URL válida (http/https).', '', '✎ *.ss* https://google.com'),
      }, { quoted: msg });
    }
    await sock.sendMessage(from, { text: procesando('📸', 'SCREENSHOT', 'Capturando página...', `🔗 ${url}`) }, { quoted: msg });
    const r = await luxScreenshot(url);
    if (!r.ok) {
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', 'No pude capturar la página.', r.message || 'Endpoint de captura no disponible temporalmente.'),
      }, { quoted: msg });
    }
    const imgUrl = r.data?.url || r.data?.image || r.data?.screenshot || r.data?.result;
    if (!imgUrl) {
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', 'La API no devolvió imagen.'),
      }, { quoted: msg });
    }
    try {
      const buffer = await luxDownloadBuffer(imgUrl);
      return sock.sendMessage(from, {
        image: buffer,
        caption: marco('📸', 'SCREENSHOT', '✅ Captura lista', `🔗 ${url}`),
      }, { quoted: msg });
    } catch (e) {
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', 'Falló la descarga de la captura.', e.message),
      }, { quoted: msg });
    }
  },
};
