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
      text: `╭─❖ ⚫ *ESCALA DE GRISES* ❖─╮\n│\n│  ❗ Envía una imagen\n│  con *.grayscale*, o\n│  responde a una.\n│\n╰──────────────────────╯`
    });
  }

  await sock.sendMessage(from, { react: { text: '⚫', key: msg.key } });

  try {
    const buffer = await descargarImagen(imageMsg);
    const resultado = await sharp(buffer).grayscale().toBuffer();

    await sock.sendMessage(from, {
      image: resultado,
      caption: `┌─「 ⚫ *𝗕𝗟𝗔𝗡𝗖𝗢 𝗬 𝗡𝗘𝗚𝗥𝗢* 」\n│\n└─「 🚀 𝐍𝐲𝐱𝐁𝐨𝐭 」`,
    });

    await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
  } catch (e) {
    console.error('Error en .grayscale:', e.message);
    await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
    await sock.sendMessage(from, {
      text: `╭─❖ ❌ *ERROR* ❖─╮\n│\n│  No pude convertir\n│  la imagen. 🖼️💔\n│\n╰──────────────────╯`
    });
  }
}

export default {
  name: 'grayscale',
  category: 'Edición',
  description: 'Convierte una imagen a blanco y negro. Envíala con .grayscale o responde a una.',
  execute,
};