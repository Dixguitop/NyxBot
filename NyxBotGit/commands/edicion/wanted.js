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
      text: `╭─❖ 🤠 *SE BUSCA* ❖─╮\n│\n│  ❗ Envía una imagen\n│  con *.wanted*, o\n│  responde a una.\n│\n╰──────────────────╯`
    });
  }

  const recompensa = args.join(' ').trim() || '$5,000,000';

  await sock.sendMessage(from, { react: { text: '🤠', key: msg.key } });

  try {
    const buffer = await descargarImagen(imageMsg);
    const ancho = 600;
    const alto = 750;

    const foto = await sharp(buffer)
      .resize(ancho - 60, alto - 260, { fit: 'cover' })
      .greyscale()
      .tint({ r: 112, g: 66, b: 20 })
      .toBuffer();

    const cartel = Buffer.from(`
      <svg width="${ancho}" height="${alto}">
        <rect width="${ancho}" height="${alto}" fill="#e8d3a0" stroke="#3b2a1a" stroke-width="12"/>
        <text x="${ancho / 2}" y="90" font-family="Georgia, serif" font-size="70" font-weight="bold"
              fill="#3b2a1a" text-anchor="middle">SE BUSCA</text>
        <text x="${ancho / 2}" y="130" font-family="Georgia, serif" font-size="24"
              fill="#3b2a1a" text-anchor="middle" font-style="italic">vivo o muerto</text>
        <text x="${ancho / 2}" y="${alto - 60}" font-family="Georgia, serif" font-size="34" font-weight="bold"
              fill="#3b2a1a" text-anchor="middle">RECOMPENSA</text>
        <text x="${ancho / 2}" y="${alto - 20}" font-family="Georgia, serif" font-size="30" font-weight="bold"
              fill="#7a1f1f" text-anchor="middle">${recompensa}</text>
      </svg>
    `);

    const resultado = await sharp(cartel)
      .composite([{ input: foto, top: 160, left: 30 }])
      .png()
      .toBuffer();

    await sock.sendMessage(from, {
      image: resultado,
      caption: `┌─「 🤠 *𝗦𝗘 𝗕𝗨𝗦𝗖𝗔* 」\n│\n└─「 🚀 𝐍𝐲𝐱𝐁𝐨𝐭 」`,
    });

    await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
  } catch (e) {
    console.error('Error en .wanted:', e.message);
    await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
    await sock.sendMessage(from, {
      text: `╭─❖ ❌ *ERROR* ❖─╮\n│\n│  No pude crear el\n│  cartel. 🖼️💔\n│\n╰──────────────────╯`
    });
  }
}

export default {
  name: 'wanted',
  category: 'Edición',
  description: '『 🤠 』Crea un cartel de "Se busca" con una imagen. Ej: .wanted $10,000,000',
  execute,
};