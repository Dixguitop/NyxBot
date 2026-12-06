import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';
import { filtrarIgnorados } from '../../utils/ignorados.js';

import { marcoMod } from '../../utils/diseno.js';
export default {
  name: 'todos',
  aliases: ['tagall', 'everyone'],
  description: 'Etiqueta a todos los miembros del grupo',
  category: 'Moderación',
  execute: async (sock, msg, args, from, commands) => {
    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(
        from,
        { text: marcoMod('⚠️', 'SOLO EN GRUPOS', `Este comando solo funciona dentro de un 👥 grupo.`) },
        { quoted: msg }
      );
    }

    const sender = msg.key.participant || msg.key.remoteJid;
    const esOwner = isOwner(msg);
    const esAdmin = esOwner ? true : await isGroupAdmin(sock, from, sender);

    if (!esAdmin) {
      return sock.sendMessage(
        from,
        { text: marcoMod('⛔', 'ACCESO DENEGADO', `Solo los 🎗️ *admins* del grupo pueden etiquetar a todos.`) },
        { quoted: msg }
      );
    }

    const metadata = await sock.groupMetadata(from);
    const todosLosParticipantes = metadata.participants.map((p) => p.id);

    const participantes = filtrarIgnorados(from, todosLosParticipantes);

    const mensajeExtra = args.join(' ');

    let texto = `📢 ✦ *ATENCIÓN A TODOS* ✦ 📢\n`;
    texto += `▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n`;
    if (mensajeExtra) texto += `💬 ${mensajeExtra}\n\n`;

    for (const jid of participantes) {
      texto += `▸ @${jid.split('@')[0]}\n`;
    }

    texto += `▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n`;
    texto += `👥 Total: ${participantes.length} miembros`;

    await sock.sendMessage(from, { text: texto, mentions: participantes }, { quoted: msg });
  },
};