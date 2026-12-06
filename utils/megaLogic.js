import { File } from 'megajs';

export async function ejecutarMega(sock, msg, args) {
  const from = msg.key.remoteJid;
  const url = args[0];

  if (!url || !url.includes('mega.nz')) {
    return sock.sendMessage(from, {
      text:
        `╭─❖ ☁️ *𝗠𝗘𝗚𝗔 𝗗𝗢𝗪𝗡𝗟𝗢𝗔𝗗* ❖─╮\n` +
        `│\n` +
        `│  ❗ Manda un link válido\n` +
        `│  de Mega.\n` +
        `│\n` +
        `│  ✎ Ej: *.mega*\n` +
        `│  *https://mega.nz/file/xxxx*\n` +
        `│\n` +
        `╰──────────────────────╯`
    });
  }

  await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

  await sock.sendMessage(from, {
    text:
      `╭─❖ ☁️ *CONECTANDO A MEGA* ❖─╮\n` +
      `│\n` +
      `│  🌀 Obteniendo el\n` +
      `│  archivo, dame un\n` +
      `│  segundito... 📡\n` +
      `│\n` +
      `╰───────────────────────╯`
  });

  try {
    const file = File.fromURL(url);
    await file.loadAttributes();

    const sizeMB = (file.size / 1024 / 1024).toFixed(2);

    if (file.size > 300 * 1024 * 1024) {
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
        `│  📄 *Nombre:* ${file.name}\n` +
        `│  💾 *Peso:* ${sizeMB}MB\n` +
        `│\n` +
        `│  🌀 Transfiriendo...\n` +
        `│\n` +
        `╰──────────────────────╯`
    });

    const stream = file.download();
    const chunks = [];
    for await (const chunk of stream) chunks.push(chunk);
    const buffer = Buffer.concat(chunks);

    await sock.sendMessage(from, {
      document: buffer,
      fileName: file.name,
      mimetype: 'application/octet-stream',
      caption:
        `┌─「 ☁️ *𝗠𝗘𝗚𝗔* 」\n` +
        `│\n` +
        `│ 📄 *Nombre:* ${file.name}\n` +
        `│ 💾 *Peso:* ${sizeMB}MB\n` +
        `│\n` +
        `└─「 🚀 𝐍𝐲𝐱𝐁𝐨𝐭 」`,
    });

    await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
  } catch (e) {
    console.error('Error en .mega:', e.message);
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