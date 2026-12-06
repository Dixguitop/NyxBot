import { isOwner } from '../../config/config.js';
import { isBotOff, setBotOff, listBotOff } from '../../utils/botControl.js';

import { marco } from '../../utils/diseno.js';
const ON = ['on', 'prender', 'encender', 'activar'];
const OFF = ['off', 'apagar', 'desactivar'];
const LIST = ['list', 'lista', 'listar'];
const STATUS = ['status', 'estado'];

async function nombreGrupo(sock, jid) {
  try {
    const meta = await sock.groupMetadata(jid);
    return meta?.subject || null;
  } catch {
    return null;
  }
}

function ayuda(estadoTexto) {
  return (
`╭─❖ 🔌 *CONTROL DEL BOT* ❖─╮
│
${estadoTexto ? `│  📡 ${estadoTexto}\n│\n` : ''}┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
📜 *¿Cómo usarlo?*
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
   ▸ *.bot off*  → 🔴 apagar aquí
   ▸ *.bot on*   → 🟢 prender aquí
   ▸ *.bot list* → 📋 grupos apagados
   ▸ *.bot off <id@g.us>* → otro grupo
╰──────────────────────────╯`
  );
}

export default {
  name: 'bot',
  aliases: ['botgrupo'],
  category: 'Dueño',
  description: '👑 [OWNER] 🔌 Prende o apaga el bot en un grupo (sin afectar a los demás)',

  async execute(sock, msg, args, from) {
    if (!isOwner(msg)) {
      return sock.sendMessage(from, {
        text:
`╭─❍ ⛔ *ACCESO DENEGADO* ⛔ ❍─╮
│
│ 🚫 Este comando es exclusivo
│ del *Owner* del bot.
│
╰────────────────────╯`,
      });
    }

    const sub = (args[0] || '').toLowerCase();
    const jidArg = args.find((a) => a.endsWith('@g.us'));
    const enGrupo = from.endsWith('@g.us');
    const target = jidArg || (enGrupo ? from : null);

    if (LIST.includes(sub)) {
      const apagados = listBotOff();
      if (apagados.length === 0) {
        return sock.sendMessage(from, {
          text:
`╭─❖ 📋 *GRUPOS APAGADOS* ❖─╮
│
│  ✅ El bot está prendido
│  en todos los grupos.
│
╰──────────────────────╯`,
        });
      }

      const lineas = [];
      for (let i = 0; i < apagados.length; i++) {
        const nombre = await nombreGrupo(sock, apagados[i]);
        lineas.push(`│  ➥ *${i + 1}.* ${nombre ? nombre : 'Grupo desconocido'}\n│      ${apagados[i]}`);
      }

      return sock.sendMessage(from, {
        text:
`╭─❖ 📋 *GRUPOS APAGADOS* ❖─╮
│
${lineas.join('\n')}
│
│  📌 *.bot on <id@g.us>* para
│  prender alguno desde aquí.
│
╰──────────────────────╯`,
      });
    }

    if (!target) {
      return sock.sendMessage(from, {
        text:
`╭─❖ ⚠️ *FALTA EL GRUPO* ❖─╮
│
│  Úsalo dentro del grupo o
│  indica su id:
│
│  ➜ *.bot off 1203...@g.us*
│  ➜ *.bot list* (para verlos)
│
╰──────────────────────╯`,
      });
    }

    const nombre = (await nombreGrupo(sock, target)) || (target === from ? 'este grupo' : target);

    if (OFF.includes(sub)) {
      const cambio = setBotOff(target, true);
      if (!cambio) {
        return sock.sendMessage(from, {
          text: marco('ℹ️', 'INFO', `El bot ya estaba 🔴 *apagado* en *${nombre}*.`),
        });
      }
      return sock.sendMessage(from, {
        text:
`╭─❖ 🔴 *BOT APAGADO* ❖─╮
│
│  📍 Grupo: *${nombre}*
│
│  🤐 Ya no responderá a nadie
│  en ese grupo. Los demás
│  grupos siguen igual.
│
│  🔄 Para prenderlo:
│  *.bot on*${target === from ? '' : ' ' + target}
│
╰──────────────────────╯`,
      });
    }

    if (ON.includes(sub)) {
      const cambio = setBotOff(target, false);
      if (!cambio) {
        return sock.sendMessage(from, {
          text: marco('ℹ️', 'INFO', `El bot ya estaba 🟢 *prendido* en *${nombre}*.`),
        });
      }
      return sock.sendMessage(from, {
        text:
`╭─❖ 🟢 *BOT PRENDIDO* ❖─╮
│
│  📍 Grupo: *${nombre}*
│
│  ✅ Vuelve a responder con
│  normalidad en ese grupo.
│
╰──────────────────────╯`,
      });
    }

    if (!sub || STATUS.includes(sub)) {
      const off = isBotOff(target);
      return sock.sendMessage(from, {
        text: ayuda(`${nombre}: ${off ? '🔴 *APAGADO*' : '🟢 *PRENDIDO*'}`),
      });
    }

    return sock.sendMessage(from, { text: ayuda(null) });
  },
};
