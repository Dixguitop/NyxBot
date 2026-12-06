import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';

import { marcoMod } from '../../utils/diseno.js';
export default {
  name: 'hidetag',
  aliases: ['notificar', 'ht'],
  category: 'Moderación',
  description: '👻 Menciona a todos sin mostrar la lista. Ej: .hidetag Reunión a las 8',
  async execute(sock, msg, args, from) {
    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(from, { text: marcoMod('❗', 'FALTA ALGO', 'Este comando solo funciona en grupos.') });
    }
    const sender = msg.key.participant || from;
    if (!isOwner(msg) && !(await isGroupAdmin(sock, from, sender))) {
      return sock.sendMessage(from, { text: `╭─❖ 🔒 *SOLO ADMINS* ❖─╮\n│\n│  Solo los admins pueden\n│  usar *.hidetag*.\n│\n╰──────────────────────╯` });
    }
    const q = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const citado = q?.conversation || q?.extendedTextMessage?.text || q?.imageMessage?.caption || q?.videoMessage?.caption || '';
    const texto = args.join(' ').trim() || citado.trim() || '📢';
    try {
      const meta = await sock.groupMetadata(from);
      await sock.sendMessage(from, { text: texto, mentions: meta.participants.map((p) => p.id) });
    } catch (e) {
      console.error('[.hidetag]', e.message);
      await sock.sendMessage(from, { text: marcoMod('❌', 'ERROR', 'No pude mencionar a los miembros ahora.') });
    }
  },
};
