import { isOwner } from '../../config/config.js';
import { hayRestriccion } from '../../commands/dueno/suscripcion.js';
import { isGronlyOn } from '../../commands/dueno/gronly.js';
import { isCommandBlocked } from '../../utils/botControl.js';
import { estaIgnorado } from '../../utils/ignorados.js';
import { getConversacional, registrarHistorial } from './memoria.js';
import { preguntar } from './chat.js';
import { aWhatsApp, enviarLargo, revisarCooldown, nombreDe, desenvolverMensaje } from './util.js';

const soloDigitos = (jid) => (jid || '').split('@')[0].split(':')[0].replace(/\D/g, '');

export function registrarParaResumen(msg, body, from) {
  if (!from.endsWith('@g.us') || msg.key.fromMe) return;
  registrarHistorial(from, nombreDe(msg), body);
}

export function conversacionActiva(jid) {
  const v = getConversacional(jid);
  if (v !== undefined) return v;
  return jid.endsWith('@g.us');
}

export async function manejarConversacion(sock, msg, body, from, sender, commands) {
  try {
    if (msg.key.fromMe) return false;
    const esGrupo = from.endsWith('@g.us');
    if (!conversacionActiva(from)) return false;

    const m = desenvolverMensaje(msg.message);
    const ctx = m?.extendedTextMessage?.contextInfo;
    const misIds = [soloDigitos(sock.user?.id), soloDigitos(sock.user?.lid)].filter(Boolean);

    let debeResponder = !esGrupo;
    if (esGrupo) {
      const mencionado = (ctx?.mentionedJid || []).some((j) => misIds.includes(soloDigitos(j)));
      const respondeAlBot = ctx?.participant && misIds.includes(soloDigitos(ctx.participant));
      debeResponder = mencionado || !!respondeAlBot;
    }
    if (!debeResponder) return false;

    const owner = isOwner(msg);
    if (!owner) {
      if (hayRestriccion()) return false;
      if (!esGrupo && isGronlyOn()) return false;
      if (esGrupo && estaIgnorado(from, sender)) return false;
    }
    const cmdIa = commands?.get('ia');
    if (cmdIa && !owner && isCommandBlocked(cmdIa, from)) return false;

    const texto = body.replace(/@\d{5,}/g, '').trim();
    if (!texto) return false;

    if (revisarCooldown(`${from}|${sender}`)) return true;

    await sock.sendPresenceUpdate('composing', from).catch(() => {});
    try {
      const { texto: respuesta } = await preguntar(from, nombreDe(msg), texto, { esGrupo });
      const limpio = aWhatsApp(respuesta);
      const partes = limpio.length > 3500 ? null : limpio;
      if (partes) await sock.sendMessage(from, { text: limpio }, { quoted: msg });
      else await enviarLargo(sock, from, limpio);
    } catch (e) {
      console.error('[IA conversacional]', e.message);
      await sock.sendMessage(from, { text: '😵‍💫 Se me cruzaron los cables con la IA, intenta de nuevo en un momento.' }, { quoted: msg });
    } finally {
      sock.sendPresenceUpdate('paused', from).catch(() => {});
    }
    return true;
  } catch (e) {
    console.error('[IA conversacional] error:', e);
    return false;
  }
}
