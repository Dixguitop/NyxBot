import 'dotenv/config';
import { downloadContentFromMessage } from '@whiskeysockets/baileys';
import axios from '../../utils/axiosClient.js';
import FormData from 'form-data';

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

async function quitarFondo(buffer) {
  const form = new FormData();
  form.append('image_file', buffer, 'imagen.png');
  form.append('size', 'auto');

  const { data } = await axios.post('https://api.remove.bg/v1.0/removebg', form, {
    headers: { ...form.getHeaders(), 'X-Api-Key': process.env.REMOVEBG_API_KEY },
    responseType: 'arraybuffer',
  });

  return Buffer.from(data);
}

async function execute(sock, msg) {
  const from = msg.key.remoteJid;
  const imageMsg = getImageMessage(msg);

  if (!imageMsg) {
    return sock.sendMessage(from, {
      text:
        `╭─❖ 🪄 *𝗤𝗨𝗜𝗧𝗔𝗥 𝗙𝗢𝗡𝗗𝗢* ❖─╮\n│\n│  ❗ Envía una imagen\n│  con *.removebg*, o\n│  responde a una.\n│\n╰──────────────────────╯`
    });
  }

  await sock.sendMessage(from, { react: { text: '🪄', key: msg.key } });
  await sock.sendMessage(from, {
    text: `╭─❖ ✂️ *QUITANDO FONDO* ❖─╮\n│\n│  🌀 Procesando tu\n│  imagen, dame un\n│  segundito... 🖼️\n│\n╰──────────────────────╯`
  });

  try {
    const buffer = await descargarImagen(imageMsg);
    const resultado = await quitarFondo(buffer);

    await sock.sendMessage(from, {
      image: resultado,
      caption: `┌─「 🪄 *𝗙𝗢𝗡𝗗𝗢 𝗘𝗟𝗜𝗠𝗜𝗡𝗔𝗗𝗢* 」\n│\n└─「 🚀 𝐍𝐲𝐱𝐁𝐨𝐭 」`,
    });

    await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
  } catch (e) {
    console.error('Error en .removebg:', e.message);
    await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
    await sock.sendMessage(from, {
      text: `╭─❖ ❌ *ERROR* ❖─╮\n│\n│  No pude quitar el\n│  fondo. Revisa tu\n│  API key de\n│  remove.bg. 🔌\n│\n╰──────────────────╯`
    });
  }
}

export default {
  name: 'removebg',
  category: 'Edición',
  description: 'Quita el fondo de una imagen. Envíala con .removebg o responde a una.',
  execute,
};