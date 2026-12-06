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
      text: `╭─❖ ✨ *MEJORAR IMAGEN* ❖─╮\n│\n│  ❗ Envía una imagen\n│  con *.enhance*, o\n│  responde a una.\n│\n╰──────────────────────╯`
    });
  }

  await sock.sendMessage(from, { react: { text: '✨', key: msg.key } });

  try {
    const buffer = await descargarImagen(imageMsg);

    const resultado = await sharp(buffer)
      .sharpen({ sigma: 1.5 })
      .modulate({ brightness: 1.05, saturation: 1.15 })
      .toBuffer();

    await sock.sendMessage(from, {
      image: resultado,
      caption: `┌─「 ✨ *𝗜𝗠𝗔𝗚𝗘𝗡 𝗠𝗘𝗃𝗢𝗥𝗔𝗗𝗔* 」\n│\n└─「 🚀 𝐍𝐲𝐱𝐁𝐨𝐭 」`,
    });

    await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
  } catch (e) {
    console.error('Error en .enhance:', e.message);
    await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
    await sock.sendMessage(from, {
      text: `╭─❖ ❌ *ERROR* ❖─╮\n│\n│  No pude mejorar\n│  la imagen. 🖼️💔\n│\n╰──────────────────╯`
    });
  }
}

export default {
  name: 'enhance',
  category: 'Edición',
  description: 'Mejora nitidez, brillo y color de una imagen. Envíala con .enhance o responde a una.',
  execute,
};