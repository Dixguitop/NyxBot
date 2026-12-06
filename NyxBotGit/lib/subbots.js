import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import qrcode from 'qrcode';
import { startBot } from './connection.js';
import { handleMessages } from '../events/messages.js';
import { handleGroupParticipants } from '../events/groupParticipants.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const activeSubbots = new Map();

export async function createSubBot({ requesterChat, requesterMsg, sock: mainSock, commands, method, phoneNumber }) {
  const id = Date.now().toString();
  const authFolder = path.resolve(__dirname, '../subbots', id);
  fs.mkdirSync(authFolder, { recursive: true });

  const registerSubSock = (subSock) => {
    activeSubbots.set(id, subSock);
    handleMessages(subSock, commands);
    handleGroupParticipants(subSock);
  };

  const onOpen = async () => {
    try {
      await mainSock.sendMessage(
        requesterChat,
        {
          text:
            `╭─❖ ✅ *SUB BOT CONECTADO* ❖─╮\n` +
            `│\n` +
            `│  Ya puedes usarlo como un\n` +
            `│  bot normal.\n` +
            `│\n` +
            `│  🚫 No tendrás acceso a los\n` +
            `│  comandos de Owner.\n` +
            `│\n` +
            `╰──────────────────────╯`,
        },
        { quoted: requesterMsg }
      );
    } catch {}
  };

  const onClose = async (statusCode, shouldReconnect) => {
    if (shouldReconnect) return;

    activeSubbots.delete(id);
    fs.rmSync(authFolder, { recursive: true, force: true });

    try {
      await mainSock.sendMessage(
        requesterChat,
        {
          text:
            `╭─❖ ⌛ *SUB BOT EXPIRADO* ❖─╮\n` +
            `│\n` +
            `│  No se completó la conexión\n` +
            `│  a tiempo.\n` +
            `│\n` +
            `│  🔁 Usa *.serbot* de nuevo\n` +
            `│  para intentarlo otra vez.\n` +
            `│\n` +
            `╰──────────────────────╯`,
        },
        { quoted: requesterMsg }
      );
    } catch {}
  };

  if (method === 'code') {
    await startBot(registerSubSock, {
      authFolder,
      isSubBot: true,
      usePairingCode: true,
      phoneNumber,
      onOpen,
      onClose,
      onPairingCode: async (code) => {
        try {
          await mainSock.sendMessage(
            requesterChat,
            {
              text:
                `╭─❖ 🔢 *CÓDIGO DE VINCULACIÓN* ❖─╮\n` +
                `│\n` +
                `│  Tu código es:\n` +
                `│  🔑 *${code}*\n` +
                `│\n` +
                `│  📲 Ve a WhatsApp > Dispositivos\n` +
                `│  vinculados > Vincular con\n` +
                `│  número de teléfono, e\n` +
                `│  ingrésalo ahí.\n` +
                `│\n` +
                `│  ⏳ Expira en unos minutos.\n` +
                `│\n` +
                `╰──────────────────────╯`,
            },
            { quoted: requesterMsg }
          );
        } catch (err) {
          console.error('❌ No se pudo enviar el código de emparejamiento:', err);
        }
      },
    });
  } else {
    await startBot(registerSubSock, {
      authFolder,
      isSubBot: true,
      onOpen,
      onClose,
      onQR: async (qr) => {
        try {
          const qrBuffer = await qrcode.toBuffer(qr, { type: 'png', scale: 8 });
          await mainSock.sendMessage(
            requesterChat,
            {
              image: qrBuffer,
              caption:
                `╭─❖ 🤖 *SUB BOT* ❖─╮\n` +
                `│\n` +
                `│  📲 Escanea este QR desde\n` +
                `│  WhatsApp > Dispositivos\n` +
                `│  vinculados.\n` +
                `│\n` +
                `│  ⏳ Tienes ~45 segundos\n` +
                `│  antes de que expire.\n` +
                `│\n` +
                `╰──────────────────────╯`,
            },
            { quoted: requesterMsg }
          );
        } catch (err) {
          console.error('❌ No se pudo enviar el QR del subbot:', err);
        }
      },
    });
  }
}

export function getActiveSubbots() {
  return activeSubbots;
}