import { createSubBot } from '../../lib/subbots.js';
import { awaitInput } from '../../lib/subbotSessions.js';

import { marco, procesando } from '../../utils/diseno.js';
export default {
  name: 'serbot',
  aliases: ['subbot', 'jadibot'],
  description: 'Conecta tu número como sub bot (QR o código de vinculación), sin permisos de owner.',
  category: 'Dueño',
  execute: async (sock, msg, args, from, commands) => {
    const sender = msg.key.participant || msg.key.remoteJid;
    const key = `${from}_${sender}`;

    await sock.sendMessage(
      from,
      {
        text:
          `╭─❖ 🤖 *CONECTAR SUB BOT* ❖─╮\n` +
          `│\n` +
          `│  ¿Cómo quieres conectarte?\n` +
          `│\n` +
          `│  1️⃣ Código QR\n` +
          `│  2️⃣ Código de vinculación\n` +
          `│\n` +
          `│  ✍️ Responde con *1* o *2*\n` +
          `│  (tienes 60 segundos)\n` +
          `│\n` +
          `╰──────────────────────╯`,
      },
      { quoted: msg }
    );

    awaitInput(key, async (sockNow, replyMsg, body, replyFrom) => {
      const choice = body.trim().toLowerCase();

      if (choice === '1' || choice === 'qr') {
        await sockNow.sendMessage(
          replyFrom,
          { text: procesando('🤖', 'SER BOT', 'Generando tu código QR...', 'Espera un momento.') },
          { quoted: replyMsg }
        );

        await createSubBot({
          requesterChat: replyFrom,
          requesterMsg: replyMsg,
          sock: sockNow,
          commands,
          method: 'qr',
        });
        return;
      }

      if (choice === '2' || choice === 'codigo' || choice === 'código') {
        await sockNow.sendMessage(
          replyFrom,
          {
            text:
              `╭─❖ 📱 *TU NÚMERO* ❖─╮\n` +
              `│\n` +
              `│  Escribe tu número con\n` +
              `│  código de país, sin "+"\n` +
              `│  ni espacios.\n` +
              `│\n` +
              `│  Ejemplo: 573001234567\n` +
              `│\n` +
              `│  (tienes 60 segundos)\n` +
              `│\n` +
              `╰──────────────────────╯`,
          },
          { quoted: replyMsg }
        );

        awaitInput(key, async (sockNum, numMsg, numBody, numFrom) => {
          const numero = numBody.replace(/\D/g, '');

          if (!numero || numero.length < 8) {
            await sockNum.sendMessage(
              numFrom,
              { text: marco('⚠️', 'AVISO', 'Número inválido. Usa *.serbot* de nuevo para reintentar.') },
              { quoted: numMsg }
            );
            return;
          }

          await sockNum.sendMessage(
            numFrom,
            { text: procesando('🤖', 'SER BOT', 'Generando tu código de vinculación...', 'Espera un momento.') },
            { quoted: numMsg }
          );

          await createSubBot({
            requesterChat: numFrom,
            requesterMsg: numMsg,
            sock: sockNum,
            commands,
            method: 'code',
            phoneNumber: numero,
          });
        });
        return;
      }

      await sockNow.sendMessage(
        replyFrom,
        { text: marco('⚠️', 'AVISO', 'Opción no válida. Usa *.serbot* de nuevo e ingresa *1* o *2*.') },
        { quoted: replyMsg }
      );
    });
  },
};