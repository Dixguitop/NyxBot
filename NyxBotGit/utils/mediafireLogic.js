import axios from './axiosClient.js';
import * as cheerio from 'cheerio';

async function obtenerLinkDirecto(url) {
  const { data: html } = await axios.get(url);
  const $ = cheerio.load(html);
  const link = $('a#downloadButton').attr('href');
  if (!link) throw new Error('No se encontró el botón de descarga (link caído o inválido)');
  return link;
}

export async function ejecutarMediafire(sock, msg, args) {
  const from = msg.key.remoteJid;
  const url = args[0];

  if (!url || !url.includes('mediafire.com')) {
    return sock.sendMessage(from, {
      text:
        `╭─❖ 🔥 *𝗠𝗘𝗗𝗜𝗔𝗙𝗜𝗥𝗘 𝗗𝗢𝗪𝗡𝗟𝗢𝗔𝗗* ❖─╮\n` +
        `│\n` +
        `│  ❗ Manda un link válido\n` +
        `│  de MediaFire.\n` +
        `│\n` +
        `│  ✎ Ej: *.mediafire*\n` +
        `│  *https://www.mediafire.com/file/xxxx*\n` +
        `│\n` +
        `╰──────────────────────╯`
    });
  }

  await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

  await sock.sendMessage(from, {
    text:
      `╭─❖ 📦 *BUSCANDO ARCHIVO* ❖─╮\n` +
      `│\n` +
      `│  🌀 Conectando con\n` +
      `│  MediaFire, dame un\n` +
      `│  segundito... 🔗\n` +
      `│\n` +
      `╰──────────────────────╯`
  });

  try {
    const directLink = await obtenerLinkDirecto(url);
    const fileName = decodeURIComponent(directLink.split('/').pop());

    const { data: buffer, headers } = await axios.get(directLink, { responseType: 'arraybuffer' });
    const sizeMB = (buffer.length / 1024 / 1024).toFixed(2);

    if (buffer.length > 300 * 1024 * 1024) {
      await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
      return sock.sendMessage(from, {
        text:
          `╭─❖ ⚠️ *ARCHIVO MUY PESADO* ❖─╮\n` +
          `│\n` +
          `│  💾 Pesa *${sizeMB}MB*\n` +
          `│  y no lo puedo enviar\n` +
          `│  por aquí.\n` +
          `│\n` +
          `╰──────────────────────╯`
      });
    }

    await sock.sendMessage(from, {
      text:
        `╭─❖ 📥 *DESCARGANDO* ❖─╮\n` +
        `│\n` +
        `│  📄 *Nombre:* ${fileName}\n` +
        `│  💾 *Peso:* ${sizeMB}MB\n` +
        `│\n` +
        `│  🌀 Transfiriendo...\n` +
        `│\n` +
        `╰──────────────────────╯`
    });

    await sock.sendMessage(from, {
      document: buffer,
      fileName,
      mimetype: headers['content-type'] || 'application/octet-stream',
      caption:
        `┌─「 📦 *𝗠𝗘𝗗𝗜𝗔𝗙𝗜𝗥𝗘* 」\n` +
        `│\n` +
        `│ 📄 *Nombre:* ${fileName}\n` +
        `│ 💾 *Peso:* ${sizeMB}MB\n` +
        `│\n` +
        `└─「 🚀 𝐍𝐲𝐱𝐁𝐨𝐭 」`,
    });

    await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
  } catch (e) {
    console.error('Error en .mediafire:', e.message);
    await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
    await sock.sendMessage(from, {
      text:
        `╭─❖ ❌ *ERROR* ❖─╮\n` +
        `│\n` +
        `│  No pude descargar\n` +
        `│  ese archivo. Revisa\n` +
        `│  que el link sea\n` +
        `│  válido y no esté\n` +
        `│  eliminado. 🕸️\n` +
        `│\n` +
        `╰──────────────────╯`
    });
  }
}