import { isOwner } from '../../config/config.js';
import { buscarMedia, descargarBuffer, textoDeMensaje, mensajeObjetivo } from '../../lib/ia/util.js';

const PAUSA_MIN_MS = 2500;
const PAUSA_MAX_MS = 5000;
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
let enCurso = false;

export default {
  name: 'broadcast',
  aliases: ['bc', 'difusion', 'comunicado'],
  category: 'Dueño',
  description: '👑 [OWNER] 📢 Envía un mensaje a todos los grupos. Ej: .broadcast Mantenimiento hoy',
  execute: async (sock, msg, args, from) => {
    const responder = (text) => sock.sendMessage(from, { text }, { quoted: msg });

    if (!isOwner(msg)) {
      return responder('╭─❖ 🚫 *ACCESO DENEGADO* ❖─╮\n│\n│  Este comando es exclusivo\n│  para el 👑 *Dueño* del bot.\n│\n╰──────────────────────╯');
    }
    if (enCurso) return responder('⏳ Ya hay un envío en curso. Espera a que termine.');

    const { citado } = mensajeObjetivo(msg);
    const media = buscarMedia(msg, ['imageMessage', 'videoMessage']);
    const texto = args.join(' ').trim() || textoDeMensaje(citado).trim();

    if (!texto && !media) {
      return responder(`╭─❖「 📢 𝗕𝗥𝗢𝗔𝗗𝗖𝗔𝗦𝗧 」❖─╮\n│\n│ ✎ *.broadcast* tu mensaje\n│ ✎ Responde a una imagen o\n│    video con *.broadcast*\n│\n╰──────────────⬣`);
    }

    enCurso = true;
    try {
      const grupos = Object.values(await sock.groupFetchAllParticipating());
      if (!grupos.length) return responder('ℹ️ El bot no está en ningún grupo.');

      const segundos = Math.round((grupos.length * (PAUSA_MIN_MS + PAUSA_MAX_MS)) / 2 / 1000);
      await responder(`📢 Enviando a *${grupos.length}* grupos...\n⏱️ Tiempo estimado: ~${Math.max(1, Math.round(segundos / 60))} min`);

      let buffer = null;
      if (media) buffer = await descargarBuffer(media.media, media.tipo);

      const cuerpo = `╭─❖「 📢 𝗖𝗢𝗠𝗨𝗡𝗜𝗖𝗔𝗗𝗢 」❖─╮\n\n${texto}\n\n╰──────────────⬣`;
      let ok = 0;
      let fallidos = 0;

      for (const g of grupos) {
        try {
          if (buffer && media.tipo === 'imageMessage') await sock.sendMessage(g.id, { image: buffer, caption: cuerpo });
          else if (buffer) await sock.sendMessage(g.id, { video: buffer, caption: cuerpo });
          else await sock.sendMessage(g.id, { text: cuerpo });
          ok++;
        } catch (err) {
          fallidos++;
          console.error('[BROADCAST] Falló en', g.subject || g.id, err.message);
        }
        await dormir(PAUSA_MIN_MS + Math.random() * (PAUSA_MAX_MS - PAUSA_MIN_MS));
      }

      await responder(`╭─❖「 ✅ 𝗘𝗡𝗩𝗜𝗔𝗗𝗢 」❖─╮\n│\n│ 📬 Enviados: *${ok}*\n│ ⚠️ Fallidos: *${fallidos}*\n│ 👥 Total: *${grupos.length}*\n│\n╰──────────────⬣`);
    } catch (err) {
      console.error('[BROADCAST ERROR]', err);
      await responder('❌ Ocurrió un error durante el envío.');
    } finally {
      enCurso = false;
    }
  },
};
