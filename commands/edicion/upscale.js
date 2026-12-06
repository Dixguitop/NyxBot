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
      text: `╭─❖ 🔍 *UPSCALE* ❖─╮\n│\n│  ❗ Envía una imagen\n│  con *.upscale*, o\n│  responde a una.\n│\n│  ✎ Ej: *.upscale 3*\n│  (factor, default 2)\n│\n╰──────────────────╯`
    });
  }

  const factor = Math.min(parseInt(args[0]) || 2, 4);

  await sock.sendMessage(from, { react: { text: '🔍', key: msg.key } });
  await sock.sendMessage(from, {
    text: `╭─❖ 📐 *ESCALANDO* ❖─╮\n│\n│  🌀 Ampliando x${factor},\n│  dame un segundito... 🖼️\n│\n╰──────────────────╯`
  });

  try {
    const buffer = await descargarImagen(imageMsg);
    const metadata = await sharp(buffer).metadata();

    const resultado = await sharp(buffer)
      .resize({
        width: Math.round(metadata.width * factor),
        height: Math.round(metadata.height * factor),
        kernel: 'lanczos3',
      })
      .sharpen({ sigma: 1 })
      .toBuffer();

    await sock.sendMessage(from, {
      image: resultado,
      caption: `┌─「 🔍 *𝗨𝗣𝗦𝗖𝗔𝗟𝗘 𝘅${factor}* 」\n│\n└─「 🚀 𝐍𝐲𝐱𝐁𝐨𝐭 」`,
    });

    await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
  } catch (e) {
    console.error('Error en .upscale:', e.message);
    await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
    await sock.sendMessage(from, {
      text: `╭─❖ ❌ *ERROR* ❖─╮\n│\n│  No pude escalar\n│  la imagen. 🖼️💔\n│\n╰──────────────────╯`
    });
  }
}

export default {
  name: 'upscale',
  category: 'Edición',
  description: 'Amplía el tamaño de una imagen. Ej: .upscale 2 (factor opcional, default 2, máx 4)',
  execute,
};