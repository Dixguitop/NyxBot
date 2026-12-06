import axios from './axiosClient.js';

export async function ejecutarTiktok(sock, msg, args) {
  const from = msg.key.remoteJid;
  const url = args[0];

  if (!url || !url.includes('tiktok.com')) {
    return sock.sendMessage(from, {
      text:
        `╭─❖ 🎬 *𝗧𝗜𝗞𝗧𝗢𝗞 𝗗𝗢𝗪𝗡𝗟𝗢𝗔𝗗* ❖─╮\n` +
        `│\n` +
        `│  ❗ Manda un link válido\n` +
        `│  de TikTok.\n` +
        `│\n` +
        `│  ✎ Ej: *.tiktok*\n` +
        `│  *https://vm.tiktok.com/xxxx*\n` +
        `│\n` +
        `╰──────────────────────╯`
    });
  }

  await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

  await sock.sendMessage(from, {
    text:
      `╭─❖ 🎬 *DESCARGANDO VIDEO* ❖─╮\n` +
      `│\n` +
      `│  🌀 Sin marca de agua,\n` +
      `│  dame un segundito... ✨\n` +
      `│\n` +
      `╰───────────────────────╯`
  });

  try {
    const { data } = await axios.get('https://www.tikwm.com/api/', {
      params: { url, hd: 1 },
    });

    if (!data || data.code !== 0 || !data.data) {
      throw new Error('La API no devolvió datos válidos');
    }

    const info = data.data;
    const videoUrl = info.hdplay || info.play;

    const caption =
      `┌─「 🎬 *𝗧𝗜𝗞𝗧𝗢𝗞* 」\n` +
      `│\n` +
      `│ ✨ *${info.title || 'Video de TikTok'}*\n` +
      `│\n` +
      `│ 👤 *Autor:* ${info.author?.nickname || 'Desconocido'}\n` +
      `│\n` +
      `│ ❤️ Likes      : ${info.digg_count ?? '-'}\n` +
      `│ 👁️ Vistas     : ${info.play_count ?? '-'}\n` +
      `│ 💬 Comentarios: ${info.comment_count ?? '-'}\n` +
      `│ 🔁 Compartidos: ${info.share_count ?? '-'}\n` +
      `│\n` +
      `└─「 🚀 𝐍𝐲𝐱𝐁𝐨𝐭 」`;

    const { data: videoBuffer } = await axios.get(videoUrl, { responseType: 'arraybuffer' });

    await sock.sendMessage(from, {
      video: Buffer.from(videoBuffer),
      caption,
    });

    await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
  } catch (e) {
    console.error('Error en .tiktok:', e.message);
    await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
    await sock.sendMessage(from, {
      text:
        `╭─❖ ❌ *ERROR* ❖─╮\n` +
        `│\n` +
        `│  No pude descargar\n` +
        `│  ese video. Revisa\n` +
        `│  que el link sea\n` +
        `│  válido. 🕸️\n` +
        `│\n` +
        `╰──────────────────╯`
    });
  }
}