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
      text: `╭─❖ 💧 *DESENFOQUE* ❖─╮\n│\n│  ❗ Envía una imagen\n│  con *.blur*, o\n│  responde a una.\n│\n│  ✎ Ej: *.blur 20*\n│  (intensidad, default 15)\n│\n╰──────────────────╯`
    });
  }

  const intensidad = Math.min(Math.max(parseInt(args[0]) || 15, 1), 100);

  await sock.sendMessage(from, { react: { text: '💧', key: msg.key } });

  try {
    const buffer = await descargarImagen(imageMsg);
    const resultado = await sharp(buffer).blur(intensidad).toBuffer();

    await sock.sendMessage(from, {
      image: resultado,
      caption: `┌─「 💧 *𝗗𝗘𝗦𝗘𝗡𝗙𝗢𝗤𝗨𝗘* 」\n│\n└─「 🚀 𝐍𝐲𝐱𝐁𝐨𝐭 」`,
    });

    await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
  } catch (e) {
    console.error('Error en .blur:', e.message);
    await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
    await sock.sendMessage(from, {
      text: `╭─❖ ❌ *ERROR* ❖─╮\n│\n│  No pude difuminar\n│  la imagen. 🖼️💔\n│\n╰──────────────────╯`
    });
  }
}

export default {
  name: 'blur',
  category: 'Edición',
  description: 'Desenfoca una imagen. Ej: .blur 20 (intensidad opcional, default 15)',
  execute,
};