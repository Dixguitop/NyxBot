import { downloadContentFromMessage } from '@whiskeysockets/baileys';
import sharp from 'sharp';

function getImageMessage(msg) {
  const message = msg.message;
  if (message.imageMessage) return message.imageMessage;
  const quoted = message.extendedTextMessage?.contextInfo?.quotedMessage;
  if (quoted?.imageMessage) return quoted.imageMessage;
  return null;
}

async function descargarImagen(imageMsg) {
  const stream = await downloadContentFromMessage(imageMsg, 'image');
  let buffer = Buffer.from([]);
  for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);
  return buffer;
}

async function execute(sock, msg) {
  const from = msg.key.remoteJid;
  const imageMsg = getImageMessage(msg);

  if (!imageMsg) {
    return sock.sendMessage(from, {
      text: `╭─❖ ⭕ *RECORTE CIRCULAR* ❖─╮\n│\n│  ❗ Envía una imagen\n│  con *.circle*, o\n│  responde a una.\n│\n╰──────────────────────╯`
    });
  }

  await sock.sendMessage(from, { react: { text: '⭕', key: msg.key } });

  try {
    const buffer = await descargarImagen(imageMsg);
    const metadata = await sharp(buffer).metadata();
    const lado = Math.min(metadata.width, metadata.height);

    const mascara = Buffer.from(
      `<svg width="${lado}" height="${lado}"><circle cx="${lado / 2}" cy="${lado / 2}" r="${lado / 2}" fill="#fff"/></svg>`
    );

    const resultado = await sharp(buffer)
      .resize(lado, lado, { fit: 'cover' })
      .composite([{ input: mascara, blend: 'dest-in' }])
      .png()
      .toBuffer();

    await sock.sendMessage(from, {
      image: resultado,
      caption: `┌─「 ⭕ *𝗥𝗘𝗖𝗢𝗥𝗧𝗘 𝗖𝗜𝗥𝗖𝗨𝗟𝗔𝗥* 」\n│\n└─「 🚀 𝐍𝐲𝐱𝐁𝐨𝐭 」`,
    });

    await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
  } catch (e) {
    console.error('Error en .circle:', e.message);
    await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
    await sock.sendMessage(from, {
      text: `╭─❖ ❌ *ERROR* ❖─╮\n│\n│  No pude recortar\n│  la imagen. 🖼️💔\n│\n╰──────────────────╯`
    });
  }
}

export default {
  name: 'circle',
  category: 'Edición',
  description: 'Recorta una imagen en forma circular. Envíala con .circle o responde a una.',
  execute,
};