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

async function execute(sock, msg, args) {
  const from = msg.key.remoteJid;
  const imageMsg = getImageMessage(msg);

  if (!imageMsg) {
    return sock.sendMessage(from, {
      text: `╭─❖ 🟪 *PIXELAR* ❖─╮\n│\n│  ❗ Envía una imagen\n│  con *.pixel*, o\n│  responde a una.\n│\n│  ✎ Ej: *.pixel 8*\n│  (tamaño bloque, default 12)\n│\n╰──────────────────╯`
    });
  }

  const bloque = Math.min(Math.max(parseInt(args[0]) || 12, 2), 50);

  await sock.sendMessage(from, { react: { text: '🟪', key: msg.key } });

  try {
    const buffer = await descargarImagen(imageMsg);
    const metadata = await sharp(buffer).metadata();

    const anchoChico = Math.max(Math.round(metadata.width / bloque), 1);
    const altoChico = Math.max(Math.round(metadata.height / bloque), 1);

    const resultado = await sharp(buffer)
      .resize(anchoChico, altoChico, { kernel: 'nearest' })
      .resize(metadata.width, metadata.height, { kernel: 'nearest' })
      .toBuffer();

    await sock.sendMessage(from, {
      image: resultado,
      caption: `┌─「 🟪 *𝗣𝗜𝗫𝗘𝗟𝗔𝗗𝗢* 」\n│\n└─「 🚀 𝐍𝐲𝐱𝐁𝐨𝐭 」`,
    });

    await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
  } catch (e) {
    console.error('Error en .pixel:', e.message);
    await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
    await sock.sendMessage(from, {
      text: `╭─❖ ❌ *ERROR* ❖─╮\n│\n│  No pude pixelar\n│  la imagen. 🖼️💔\n│\n╰──────────────────╯`
    });
  }
}

export default {
  name: 'pixel',
  category: 'Edición',
  description: 'Pixela una imagen. Ej: .pixel 8 (tamaño de bloque opcional, default 12)',
  execute,
};