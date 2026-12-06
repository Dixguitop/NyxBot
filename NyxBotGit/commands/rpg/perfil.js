import { getUsuario, tituloPorNivel } from '../../database/rpgDatabase.js';
import { resolverId } from '../../utils/resolverId.js';

function barraProgreso(actual, max, longitud = 12) {
  const porcentaje = Math.min(1, actual / max);
  const llenos = Math.round(porcentaje * longitud);
  return '▰'.repeat(llenos) + '▱'.repeat(longitud - llenos);
}

export default {
  name: 'perfil',
  aliases: ['profile', 'yo', 'stats'],
  description: 'Muestra tu perfil de RPG o el de otro usuario',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    const sender = msg.key.participant || msg.key.remoteJid;
    const mencionado = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
    const citado = msg.message?.extendedTextMessage?.contextInfo?.participant;
    let targetId = mencionado || citado || sender;

    targetId = await resolverId(sock, targetId);

    const usuario = getUsuario(targetId);
    const numero = targetId.split('@')[0];
    const titulo = tituloPorNivel(usuario.nivel);
    const totalItems = Object.values(usuario.inventario).reduce((a, b) => a + b, 0);

    const texto =
`╔═══[ 🎮 𝙋𝙇𝘼𝙔𝙀𝙍 𝘾𝘼𝙍𝘿 🎮 ]═══╗
║
║  👤  @${numero}
║  🏷️  ${titulo}
║
╠══════════════════════╣
║
║  🏅 𝙉𝙄𝙑𝙀𝙇 ▸ ${usuario.nivel}
║
║  ⚡ 𝙓𝙋 ▸ ${usuario.xp}/${usuario.xpMax}
║  ${barraProgreso(usuario.xp, usuario.xpMax)}
║
╠══════════════════════╣
║
║  💰 𝙈𝙊𝙉𝙀𝘿𝘼𝙎 ▸ ${usuario.monedas}
║  🎒 𝙄𝙉𝙑𝙀𝙉𝙏𝘼𝙍𝙄𝙊 ▸ ${totalItems} items
║
╚══════════════════════╝
▸▸▸ ${'𝙎𝙏𝘼𝙏𝙐𝙎: 𝙊𝙉𝙇𝙄𝙉𝙀'} 🟢 ◂◂◂`;

    await sock.sendMessage(from, { text: texto, mentions: [targetId] }, { quoted: msg });
  },
};