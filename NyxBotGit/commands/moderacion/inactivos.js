import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';
import { getActividadGrupo } from '../../events/activityTracker.js';

const MEDALLAS = ['🥇', '🥈', '🥉'];
const LIMITE_DEFAULT = 10;

function formatearTiempo(timestamp) {
  if (!timestamp) return '❓ 𝐒𝐢𝐧 𝐫𝐞𝐠𝐢𝐬𝐭𝐫𝐨';

  const ahora = Date.now();
  const diffMs = ahora - timestamp;
  const dias = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const horas = Math.floor((diffMs / (1000 * 60 * 60)) % 24);

  if (dias === 0 && horas === 0) return '🟢 𝐇𝐚𝐜𝐞 𝐦𝐢𝐧𝐮𝐭𝐨𝐬';
  if (dias === 0) return `🟡 𝐇𝐚𝐜𝐞 ${horas}h`;
  if (dias === 1) return '🟠 𝐇𝐚𝐜𝐞 1 𝐝í𝐚';
  return `🔴 𝐇𝐚𝐜𝐞 ${dias} 𝐝í𝐚𝐬`;
}

export default {
  name: 'inactivos',
  aliases: ['inactive', 'topinactivos'],
  description: 'Muestra el ranking de miembros más inactivos del grupo',
  category: 'Moderación',
  execute: async (sock, msg, args, from, commands) => {
    if (!from.endsWith('@g.us')) {
      return sock.sendMessage(
        from,
        {
          text:
`╔═══════════════╗
      🏘️ 𝐆𝐑𝐔𝐏𝐎𝐒
╚═══════════════╝

❖ Este comando únicamente
puede ejecutarse dentro
de un grupo de WhatsApp.

🔹 Acción cancelada.`
        },
        { quoted: msg }
      );
    }

    const sender = msg.key.participant || msg.key.remoteJid;
    const esOwner = isOwner(msg);
    const esAdmin = esOwner ? true : await isGroupAdmin(sock, from, sender);

    if (!esAdmin) {
      return sock.sendMessage(
        from,
        {
          text:
`◤━━━━━━━━━━━━━━━━━━◥
      🔒 𝐀𝐂𝐂𝐄𝐒𝐎
◣━━━━━━━━━━━━━━━━━━◢

✦ Esta función está reservada
exclusivamente para los
👑 administradores.

🚫 Permiso denegado.`
        },
        { quoted: msg }
      );
    }

    await sock.sendMessage(from, { react: { text: '🔍', key: msg.key } });

    let metadata;
    try {
      metadata = await sock.groupMetadata(from);
    } catch (error) {
      console.error('❌ Error al obtener metadata del grupo:', error);
      return sock.sendMessage(
        from,
        {
          text:
`┏━━━━━━━━━━━━━━━━━━━━┓
      ⚙️ 𝐄𝐑𝐑𝐎𝐑
┗━━━━━━━━━━━━━━━━━━━━┛

⚠️ No pude obtener la
lista de participantes.

🔁 Inténtalo nuevamente.`
        },
        { quoted: msg }
      );
    }

    const cantidadArg = parseInt(args[0], 10);
    const limite =
      Number.isInteger(cantidadArg) && cantidadArg > 0 ? cantidadArg : LIMITE_DEFAULT;

    const actividad = getActividadGrupo(from);

    const participantes = metadata.participants
      .filter((p) => p.id !== sock.user?.id?.split(':')[0] + '@s.whatsapp.net')
      .map((p) => ({
        jid: p.id,
        ultimaActividad: actividad[p.id] || null,
      }));

    participantes.sort((a, b) => {
      if (a.ultimaActividad === null && b.ultimaActividad === null) return 0;
      if (a.ultimaActividad === null) return -1;
      if (b.ultimaActividad === null) return 1;
      return a.ultimaActividad - b.ultimaActividad;
    });

    const top = participantes.slice(0, limite);

    if (top.length === 0) {
      return sock.sendMessage(
        from,
        {
          text:
`┌──────────────────┐
   ℹ️ 𝐒𝐈𝐍 𝐃𝐀𝐓𝐎𝐒
└──────────────────┘

✧ Todavía no hay actividad
registrada en este grupo.`
        },
        { quoted: msg }
      );
    }

    const lineas = top.map((p, i) => {
      const posicion = MEDALLAS[i] || `▸ #${i + 1}`;
      const numero = p.jid.split('@')[0];
      return `${posicion} @${numero}\n     ⤷ ${formatearTiempo(p.ultimaActividad)}`;
    });

    const mentions = top.map((p) => p.jid);

    const texto =
`╭─━━━〔 😴 𝐑𝐀𝐍𝐊𝐈𝐍𝐆 𝐃𝐄 𝐈𝐍𝐀𝐂𝐓𝐈𝐕𝐎𝐒 😴 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

${lineas.join('\n\n')}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
📊 Mostrando: ${top.length}/${participantes.length} miembros
🕵️ Ordenado de más a menos inactivo
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

    await sock.sendMessage(from, { text: texto, mentions }, { quoted: msg });
    await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
  },
};