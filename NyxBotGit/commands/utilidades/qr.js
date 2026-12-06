import QRCode from 'qrcode';
import { textoDeMensaje, mensajeObjetivo } from '../../lib/ia/util.js';

import { marco } from '../../utils/diseno.js';
export default {
  name: 'qr',
  aliases: ['codigoqr', 'qrcode'],
  category: 'Utilidades',
  description: '🔳 Crea un QR. Ej: .qr https://google.com',
  async execute(sock, msg, args, from) {
    let texto = args.join(' ').trim() || textoDeMensaje(mensajeObjetivo(msg).citado).trim();
    if (!texto) {
      return sock.sendMessage(from, { text: `╭─❖ 🔳 *QR* ❖─╮\n│\n│  ❗ Escribe un texto o enlace.\n│\n│  ✎ *.qr* https://google.com\n│\n╰──────────────────╯` });
    }
    texto = texto.slice(0, 1000);
    try {
      const buffer = await QRCode.toBuffer(texto, { width: 700, margin: 2, errorCorrectionLevel: 'M' });
      await sock.sendMessage(from, { image: buffer, caption: marco('🔳', 'CÓDIGO QR', '✅ Listo para escanear', `📝 _${texto.slice(0, 120)}_`) });
    } catch (e) {
      console.error('[.qr]', e.message);
      await sock.sendMessage(from, { text: marco('❌', 'ERROR', 'No pude generar el QR (texto demasiado largo).') });
    }
  },
};
