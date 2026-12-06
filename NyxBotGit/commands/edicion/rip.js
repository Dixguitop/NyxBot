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
      text:
`╭─❖ ⚰️ ${'𝑹.𝑰.𝑷'} ❖─╮
│
│  🕯️ Envía una imagen con
│     .rip, o responde a una.
│
│  🌑 Sin ofrenda, no hay
│     entierro digno...
│
╰────────────────────────╯`
    });
  }

  const epitafio = args.join(' ').trim() || 'Aquí yace un buen chat';

  await sock.sendMessage(from, { react: { text: '⚰️', key: msg.key } });

  try {
    const buffer = await descargarImagen(imageMsg);
    const ancho = 600;
    const alto = 750;

    const foto = await sharp(buffer)
      .resize(320, 320, { fit: 'cover' })
      .grayscale()
      .toBuffer();

    const lapida = Buffer.from(`
      <svg width="${ancho}" height="${alto}">
        <rect width="${ancho}" height="${alto}" fill="#7a8a7a"/>
        <rect x="140" y="300" width="320" height="380" rx="10" fill="#9aa89a" stroke="#4a544a" stroke-width="6"/>
        <path d="M140,300 a160,160 0 0,1 320,0" fill="#9aa89a" stroke="#4a544a" stroke-width="6"/>
        <text x="${ancho / 2}" y="360" font-family="Georgia, serif" font-size="46" font-weight="bold"
              fill="#3a3f3a" text-anchor="middle">R.I.P</text>
        <foreignObject x="170" y="590" width="260" height="80">
          <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Georgia, serif; font-size:20px;
               color:#3a3f3a; text-align:center;">${epitafio}</div>
        </foreignObject>
      </svg>
    `);

    const resultado = await sharp(lapida)
      .composite([{ input: foto, top: 200, left: 140 }])
      .png()
      .toBuffer();

    await sock.sendMessage(from, {
      image: resultado,
      caption:
`╭─❖ ⚰️ ${'𝑫𝑬𝑺𝑪𝑨𝑵𝑺𝑬 𝑬𝑵 𝑷𝑨𝒁'} ❖─╮
│
│  🕊️ ${epitafio}
│
│  🌫️ 🪦 🕯️
│
╰────────────────────────╯
✦ 𝘕𝘺𝘹𝘉𝘰𝘵 🦇 𝘴𝘦𝘳𝘷𝘪𝘤𝘪𝘰𝘴 𝘧𝘶́𝘯𝘦𝘣𝘳𝘦𝘴 ✦`,
    });

    await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
  } catch (e) {
    console.error('Error en .rip:', e.message);
    await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
    await sock.sendMessage(from, {
      text:
`╭─❖ ❌ ${'𝑬𝑹𝑹𝑶𝑹'} ❖─╮
│
│  🖼️💔 No pude cavar la
│     tumba correctamente.
│
│  ⚰️ Intenta de nuevo...
│
╰────────────────────────╯`
    });
  }
}

export default {
  name: 'rip',
  category: 'Edición',
  description: 'Crea un meme de tumba con una imagen. Ej: .rip aquí yace mi wifi',
  execute,
};