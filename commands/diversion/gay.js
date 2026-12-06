export default {
    name: 'gay',
    category: 'Diversión',
    description: 'Muestra el porcentaje "gay" de un miembro (100% al azar, es solo un juego)',
    execute: async (sock, msg) => {
      const sender = msg.key.participant || msg.key.remoteJid;
      const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid;
      const quoted = msg.message?.extendedTextMessage?.contextInfo?.participant;
      const target = mentioned?.[0] || quoted || sender;
  
      const targetName = '@' + target.split('@')[0];
      const porcentaje = Math.floor(Math.random() * 101);
  
      await sock.sendMessage(msg.key.remoteJid, {
        text:
  `🌈═══════════════🌈
        🎭 𝐆𝐀𝐘-𝐎-𝐌𝐄𝐓𝐑𝐎 🎭
  🌈═══════════════🌈
  
  👤 Usuario analizado:
  ➜ ${targetName}
  
  📊 Resultado obtenido:
  ╭───────────────╮
  │ 🏳️‍🌈 ${porcentaje}% 𝐆𝐚𝐲
  ╰───────────────╯
  
  🎲 El porcentaje cambia
  cada vez que uses el comando.
  
  😂 ¡Recuerda que es solo
  por diversión!
  
  💖━━━━━━━━━━━━━━━━━━💖`,
        mentions: [target]
      });
    }
  };
  