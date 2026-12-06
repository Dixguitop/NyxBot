import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { marco } from '../../utils/diseno.js';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STICKERS_DIR = path.join(__dirname, '..', '..', 'assets', 'follar');

export default {
  name: 'follar',
  aliases: ['coger'],
  description: 'Envía un sticker aleatorio de personajes de anime',
  category: 'Diversión',

  async execute(sock, msg, args) {
    const jid = msg.key.remoteJid;

    try {
      if (!fs.existsSync(STICKERS_DIR)) {
        await sock.sendMessage(jid, {
          text: marco('⚠️', 'AVISO', `La carpeta de stickers no existe: ${STICKERS_DIR}`)
        }, { quoted: msg });
        return;
      }

      const files = fs.readdirSync(STICKERS_DIR)
        .filter(file => /\.(webp|png)$/i.test(file));

      if (files.length === 0) {
        await sock.sendMessage(jid, {
          text: marco('⚠️', 'AVISO', 'No hay stickers disponibles en assets/animess.')
        }, { quoted: msg });
        return;
      }

      const randomFile = files[Math.floor(Math.random() * files.length)];
      const filePath = path.join(STICKERS_DIR, randomFile);
      const buffer = fs.readFileSync(filePath);

      await sock.sendMessage(jid, {
        sticker: buffer
      }, { quoted: msg });

    } catch (error) {
      console.error('Error en comando sanime:', error.message);
      console.error(error.stack);
      await sock.sendMessage(jid, {
        text: marco('❌', 'ERROR', 'Ocurrió un error al enviar el sticker.')
      }, { quoted: msg });
    }
  }
};