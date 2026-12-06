import fs from 'fs';
import path from 'path';
import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';

import { marcoMod } from '../../utils/diseno.js';
const filePath = path.resolve('./data/welcome.json');

function ensureFile() {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, JSON.stringify({}));
}

function getData() {
  ensureFile();
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function saveData(data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export function getWelcomeConfig(groupId) {
  const data = getData();
  return data[groupId] || {
    enabled: false,
    message: `╭━━━━━━━━━━━━━━━━━━━━━━━╮
          ✨ ¡𝐁𝐈𝐄𝐍𝐕𝐄𝐍𝐈𝐃@! ✨
  ╰━━━━━━━━━━━━━━━━━━━━━━━╯
  
  👋 Hola que tal {user}
  Bienvenido a {grupo}
  
  🎉 Nos alegra tenerte por aquí. Espero que disfrutes tu estancia y pases un buen rato con toda la comunidad.
  
  📜 Antes de participar, recuerda:
  ➜ ✅ Respeta a los demás.
  ➜ 🚫 Evita el spam y el contenido inapropiado.
  ➜ 💬 Mantén un ambiente agradable para todos.
  
  🤖 Contamos con un bot, así que si necesitas ayuda sobre los comandos, escribe:
  📌 *.menu*
  
  💎 Disfruta del grupo y diviértete.
  ¡Esperamos que tengas una excelente experiencia! 🚀
  
  ╭───────────────⭓
  │ 🌟 ¡Bienvenid@ a la familia!
  ╰───────────────⭓`
  };
}

function setWelcomeConfig(groupId, config) {
  const data = getData();
  data[groupId] = { ...getWelcomeConfig(groupId), ...config };
  saveData(data);
}

export default {
  name: 'setwelcome',
  aliases: ['bienvenida'],
  description: 'Activa, desactiva o personaliza el mensaje de bienvenida',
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
        { text: marcoMod('⛔', 'ACCESO DENEGADO', `Solo los 🎖️ *admins* del grupo pueden configurar la bienvenida.`) },
        { quoted: msg }
      );
    }

    const opcion = args[0]?.toLowerCase();

    if (opcion === 'on' || opcion === 'activar') {
      setWelcomeConfig(from, { enabled: true });
      return sock.sendMessage(
        from,
        { text: marcoMod('✅', 'BIENVENIDA ACTIVADA', `Se enviará un mensaje cada vez que alguien se una al grupo.`) },
        { quoted: msg }
      );
    }

    if (opcion === 'off' || opcion === 'desactivar') {
      setWelcomeConfig(from, { enabled: false });
      return sock.sendMessage(
        from,
        { text: marcoMod('🔕', 'BIENVENIDA DESACTIVADA', `Ya no se enviará mensaje al unirse alguien nuevo.`) },
        { quoted: msg }
      );
    }

    if (opcion === 'set') {
      const texto = args.slice(1).join(' ');
      if (!texto) {
        return sock.sendMessage(
          from,
          { text: marcoMod('📎', 'FALTA EL MENSAJE', `Escribe: *.setwelcome set <mensaje>*\nPuedes usar {user} y {grupo} como variables.`) },
          { quoted: msg }
        );
      }
      setWelcomeConfig(from, { message: texto });
      return sock.sendMessage(
        from,
        { text: marcoMod('✅', 'MENSAJE ACTUALIZADO', `Así se verá:\n\n${texto.replace('{user}', '@tú').replace('{grupo}', 'este grupo')}`) },
        { quoted: msg }
      );
    }

    const actual = getWelcomeConfig(from);
    await sock.sendMessage(
      from,
      {
        text:
          `👋 *CONFIGURACIÓN DE BIENVENIDA*\n▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n` +
          `Estado: ${actual.enabled ? '🟢 Activada' : '🔴 Desactivada'}\n` +
          `Mensaje actual:\n${actual.message}\n\n` +
          `✏️ *.setwelcome on/off* ➜ activar/desactivar\n` +
          `✏️ *.setwelcome set <mensaje>* ➜ cambiar texto\n` +
          `   (usa {user} y {grupo} como variables)`,
      },
      { quoted: msg }
    );
  },
};