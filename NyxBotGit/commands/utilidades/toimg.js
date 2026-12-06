import { downloadContentFromMessage } from '@whiskeysockets/baileys';
import sharp from 'sharp';

export default {
  name: 'toimg',
  aliases: ['tomedia', 'sticker2img'],
  description: '『 🖼️ 』Convierte un sticker (respondido) en imagen',
  category: 'Utilidades',
  execute: async (sock, msg, args, from, commands) => {
    const contexto = msg.message?.extendedTextMessage?.contextInfo;
    const stickerCitado = contexto?.quotedMessage?.stickerMessage;
    const stickerDirecto = msg.message?.stickerMessage;
    const stickerMsg = stickerCitado || stickerDirecto;

    if (!stickerMsg) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ ⚠️ *FALTA EL STICKER* ❖─╮
│
│  Responde al mensaje de
│  un sticker con *.toimg*
│  para convertirlo en
│  imagen. 🖼️
│
╰──────────────────────╯`
        },
        { quoted: msg }
      );
    }

    try {
      const stream = await downloadContentFromMessage(stickerMsg, 'sticker');
      let buffer = Buffer.from([]);
      for await (const chunk of stream) {
        buffer = Buffer.concat([buffer, chunk]);
      }

      const imagenPng = await sharp(buffer).png().toBuffer();

      return sock.sendMessage(
        from,
        {
          image: imagenPng,
          caption:
`┌─「 🖼️ *𝗧𝗢𝗜𝗠𝗚* 」
│
│ ✦ Sticker convertido a
│ imagen con éxito ✅
│
└─「 🚀 𝐍𝐲𝐱𝐁𝐨𝐭 」`,
        },
        { quoted: msg }
      );
    } catch (err) {
      console.error('Error en .toimg:', err.message);
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ ❌ *ERROR* ❖─╮
│
│  No pude convertir el
│  sticker. Puede que esté
│  dañado o tenga un formato
│  no soportado. 🖼️💔
│
╰──────────────────╯`
        },
        { quoted: msg }
      );
    }
  },
};