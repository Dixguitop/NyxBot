import { isOwner } from '../../config/config.js';
import { isGroupAdmin } from '../dueno/modoadmin.js';
import { preguntar } from '../../lib/ia/chat.js';
import { borrarMemoria, infoMemoria, setConversacional } from '../../lib/ia/memoria.js';
import { conversacionActiva } from '../../lib/ia/conversacional.js';
import { resumenProveedores } from '../../lib/ia/proveedores.js';
import { aWhatsApp, enviarLargo, revisarCooldown, nombreDe, textoDeMensaje, mensajeObjetivo } from '../../lib/ia/util.js';

import { marco } from '../../utils/diseno.js';
const caja = (titulo, ...lineas) =>
  `╭─❖ ${titulo} ❖─╮\n│\n${lineas.map((l) => `│  ${l}`).join('\n')}\n│\n╰──────────────────────╯`;

async function esAdminOOwner(sock, msg, from) {
  if (isOwner(msg)) return true;
  if (!from.endsWith('@g.us')) return true;
  const sender = msg.key.participant || from;
  return isGroupAdmin(sock, from, sender);
}

async function execute(sock, msg, args, from) {
  const esGrupo = from.endsWith('@g.us');
  const sender = msg.key.participant || from;
  const sub = (args[0] || '').toLowerCase();

  if (['reset', 'olvidar', 'borrar'].includes(sub) && args.length === 1) {
    if (!(await esAdminOOwner(sock, msg, from))) {
      return sock.sendMessage(from, { text: caja('🔒 *SOLO ADMINS*', 'Solo un admin puede borrar', 'la memoria de este grupo.') });
    }
    const habia = borrarMemoria(from);
    return sock.sendMessage(from, {
      text: caja('🧹 *MEMORIA*', habia ? 'Listo, olvidé todo lo que' : 'No tenía nada guardado', habia ? 'hablamos en este chat. 🧠✨' : 'de este chat. 🧠'),
    });
  }

  if (sub === 'chat') {
    const op = (args[1] || '').toLowerCase();
    if (!['on', 'off'].includes(op)) {
      return sock.sendMessage(from, {
        text: caja('💬 *IA CONVERSACIONAL*', `Estado: ${conversacionActiva(from) ? '🟢 activada' : '🔴 apagada'}`, '', esGrupo ? 'Responde cuando me mencionan' : 'Responde a todo lo que escribas', esGrupo ? 'o le responden a un mensaje mío.' : 'en este chat privado.', '', 'Usa *.ia chat on* o *.ia chat off*'),
      });
    }
    if (!(await esAdminOOwner(sock, msg, from))) {
      return sock.sendMessage(from, { text: caja('🔒 *SOLO ADMINS*', 'Solo un admin puede cambiar', 'esto en el grupo.') });
    }
    setConversacional(from, op === 'on');
    return sock.sendMessage(from, {
      text: caja('💬 *IA CONVERSACIONAL*', op === 'on' ? '🟢 Activada en este chat.' : '🔴 Desactivada en este chat.', op === 'on' && esGrupo ? 'Menciónenme o respondan a' : '', op === 'on' && esGrupo ? 'un mensaje mío para hablar.' : '').replace(/│  \n/g, ''),
    });
  }

  if (['estado', 'status', 'info'].includes(sub)) {
    const prov = resumenProveedores();
    const mem = infoMemoria(from);
    const lineas = prov.map((p) => `${p.activo ? '🟢' : '⚪'} ${p.nombre} — ${p.modelo}`);
    return sock.sendMessage(from, {
      text: caja('📊 *ESTADO IA*', ...lineas, '', `🧠 Memoria: ${mem.mensajes} msgs + ${mem.resumen ? 'resumen' : 'sin resumen'}`, `💬 Conversacional: ${conversacionActiva(from) ? 'sí' : 'no'}`),
    });
  }

  let pregunta = args.join(' ').trim();
  const { citado } = mensajeObjetivo(msg);
  const textoCitado = textoDeMensaje(citado).trim();
  if (textoCitado) pregunta = pregunta ? `${pregunta}\n\n"""${textoCitado}"""` : textoCitado;

  if (!pregunta) {
    return sock.sendMessage(from, {
      text: caja('🤖 *IA ASISTENTE*', '❗ Escribe tu pregunta después', 'del comando.', '', '✎ *.ia* ¿Capital de Japón?', '✎ *.ia reset* → borra la memoria', '✎ *.ia chat on/off* → conversar', '✎ *.ia estado* → proveedores'),
    });
  }

  const espera = revisarCooldown(`${from}|${sender}`);
  if (espera) {
    return sock.sendMessage(from, { text: marco('⏳', 'ESPERA', `Espera ${espera}s antes de volver a preguntarme.`) });
  }

  await sock.sendMessage(from, { react: { text: '🧠', key: msg.key } });
  try {
    await sock.sendPresenceUpdate('composing', from).catch(() => {});
    const { texto, proveedor } = await preguntar(from, nombreDe(msg), pregunta, { esGrupo });
    await enviarLargo(sock, from, aWhatsApp(texto));
    await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
    if (process.env.IA_MOSTRAR_PROVEEDOR === '1') console.log(`[IA] respondió ${proveedor}`);
  } catch (e) {
    console.error('Error en .ia:', e.message);
    await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
    await sock.sendMessage(from, {
      text: caja('❌ *ERROR*', 'No pude consultar a la IA', 'en este momento. 🔌💔', '', 'Revisa tus API keys en el .env', 'o intenta más tarde.'),
    });
  } finally {
    sock.sendPresenceUpdate('paused', from).catch(() => {});
  }
}

export default {
  name: 'ia',
  aliases: ['ai', 'nyx', 'chatgpt'],
  category: 'Inteligencia Artificial',
  description: 'Habla con la IA (recuerda el chat). Ej: .ia ¿Qué es la fotosíntesis? | .ia reset | .ia chat on',
  execute,
};
