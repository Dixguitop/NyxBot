export default {
  name: 'ping',
  aliases: [],
  description: 'Verifica si el bot está activo y responde con la latencia.',
  category: 'General',
  execute: async (sock, msg, args, from) => {
    const start = Date.now();

    await sock.sendMessage(from, {
      text: `╭───────────────────╮
│   🔄 *𝘾𝘼𝙇𝘾𝙐𝙇𝘼𝙉𝘿𝙊* 🔄  │
│      𝙋𝙄𝙉𝙂...        │
╰───────────────────╯
✨ _Por favor espera un momento_ ✨`
    }, { quoted: msg });

    const end = Date.now();
    const latency = end - start;

    let estado;
    if (latency < 150) {
      estado = '🟢 Excelente';
    } else if (latency < 400) {
      estado = '🟡 Aceptable';
    } else if (latency < 800) {
      estado = '🟠 Lento';
    } else {
      estado = '🔴 Muy lento';
    }

    await sock.sendMessage(from, {
      text: `╭─────────────────────╮
│   🏓 *𝙋𝙊𝙉𝙂!* 🏓        │
╰─────────────────────╯
📶 ⏱️ *Velocidad:* \`${latency}ms\`
🌐 *Estado:* ${estado}
━━━━━━━━━━━━━━━━━━
🤖 _Bot funcionando al 100%_ ✅`
    }, { quoted: msg });
  },
};