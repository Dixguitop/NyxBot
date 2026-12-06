import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';
import { isAntiViewOnceOn, setAntiViewOnce } from '../../lib/antiviewonce.js';

export default {
  name: 'antiviewonce',
  aliases: ['av', 'antiver', 'antivo', 'vo'],
  category: 'Moderación',
  description: '👁️ Reenvía a los admins lo que se mande en "ver una vez". Ej: .av on',
  execute: async (sock, msg, args, from) => {
    const caja = (titulo, lineas) =>
      `╭─❖ ${titulo} ❖─╮\n│\n${lineas.map((l) => `│  ${l}`).join('\n')}\n│\n╰──────────────────────╯`;

    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(from, { text: caja('⚠️ *SOLO EN GRUPOS*', ['Este comando solo puede', 'usarse dentro de un 👥 grupo.']) }, { quoted: msg });
    }

    const sender = msg.key.participant || msg.key.remoteJid;
    const esAdmin = isOwner(msg) ? true : await isGroupAdmin(sock, from, sender);
    if (!esAdmin) {
      return sock.sendMessage(from, { text: caja('🚫 *SOLO ADMINS*', ['Solo los 👮 admins pueden', 'usar este comando.']) }, { quoted: msg });
    }

    const opcion = (args[0] || '').toLowerCase();
    const activo = isAntiViewOnceOn(from);

    if (!opcion) {
      return sock.sendMessage(
        from,
        { text: caja('👁️ *𝗔𝗡𝗧𝗜 𝗩𝗜𝗘𝗪 𝗢𝗡𝗖𝗘*', [`Estado: ${activo ? '🟢 Activado' : '🔴 Desactivado'}`, '', '✎ *.av on*  ➜ activar', '✎ *.av off* ➜ desactivar']) },
        { quoted: msg }
      );
    }

    if (['on', 'activar', 'si', 'sí', '1'].includes(opcion)) {
      setAntiViewOnce(from, true);
      return sock.sendMessage(from, { text: caja('👁️ *ANTI VIEW ONCE*', ['🟢 Activado', '', 'Lo que se mande en «ver una vez»', 'se reenviará a los admins', 'por privado.']) }, { quoted: msg });
    }
    if (['off', 'desactivar', 'no', '0'].includes(opcion)) {
      setAntiViewOnce(from, false);
      return sock.sendMessage(from, { text: caja('👁️ *ANTI VIEW ONCE*', ['🔴 Desactivado']) }, { quoted: msg });
    }

    return sock.sendMessage(from, { text: caja('❓ *OPCIÓN NO VÁLIDA*', ['Usa *.av on* o *.av off*']) }, { quoted: msg });
  },
};
