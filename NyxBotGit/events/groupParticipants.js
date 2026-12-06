import { getWelcomeConfig } from '../commands/moderacion/setwelcome.js';

export function handleGroupParticipants(sock) {
  sock.ev.on('group-participants.update', async (update) => {
    const { id: groupId, participants, action } = update;

    if (action !== 'add') return;

    const config = getWelcomeConfig(groupId);
    if (!config.enabled) return;

    let nombreGrupo = 'el grupo';
    try {
      const metadata = await sock.groupMetadata(groupId);
      nombreGrupo = metadata.subject;
    } catch (error) {
      console.error('❌ No se pudo obtener el nombre del grupo:', error);
    }

    for (const participantJid of participants) {
      const texto = config.message
        .replace('{user}', `@${participantJid.split('@')[0]}`)
        .replace('{grupo}', nombreGrupo);

      await sock.sendMessage(groupId, { text: texto, mentions: [participantJid] });
    }
  });
}