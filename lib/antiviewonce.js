import { downloadContentFromMessage } from '@whiskeysockets/baileys';
import { normalizeNumber } from '../config/config.js';
import { obtenerJSON, marcarCambio } from './jsonStore.js';
import { resolverId } from './resolveJid.js';

const RUTA = './data/antiviewonce.json';
const MAX_ADMINS = 8;
const PAUSA_ENTRE_ENVIOS_MS = 1200;

const datos = () => obtenerJSON(RUTA, {});
export const isAntiViewOnceOn = (grupo) => Boolean(datos()[grupo]);
export function setAntiViewOnce(grupo, valor) {
  const d = datos();
  if (valor) d[grupo] = true;
  else delete d[grupo];
  marcarCambio(RUTA, 500);
}

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

function extraerViewOnce(message) {
  if (!message) return null;
  const envoltorio =
    message.viewOnceMessage?.message ||
    message.viewOnceMessageV2?.message ||
    message.viewOnceMessageV2Extension?.message ||
    message.ephemeralMessage?.message?.viewOnceMessage?.message ||
    message.ephemeralMessage?.message?.viewOnceMessageV2?.message;
  const interno = envoltorio || message;
  for (const [clave, tipo] of [['imageMessage', 'image'], ['videoMessage', 'video'], ['audioMessage', 'audio']]) {
    const media = interno[clave];
    if (media && (envoltorio || media.viewOnce === true)) return { media, tipo };
  }
  return null;
}

export async function manejarViewOnce(sock, msg, from, sender) {
  try {
    if (!from.endsWith('@g.us') || msg.key.fromMe || !isAntiViewOnceOn(from)) return;
    const encontrado = extraerViewOnce(msg.message);
    if (!encontrado) return;
    const { media, tipo } = encontrado;

    const stream = await downloadContentFromMessage(media, tipo);
    const trozos = [];
    for await (const t of stream) trozos.push(t);
    const buffer = Buffer.concat(trozos);
    if (!buffer.length) throw new Error('No se pudo descargar el contenido');

    const meta = await sock.groupMetadata(from);
    const yo = normalizeNumber(sock.user?.id);
    const autor = normalizeNumber(await resolverId(sock, sender));
    const destinos = [];
    for (const p of meta.participants) {
      if (p.admin !== 'admin' && p.admin !== 'superadmin') continue;
      const jid = await resolverId(sock, p.phoneNumber || p.id);
      const num = normalizeNumber(jid);
      if (num === yo || num === autor) continue;
      destinos.push(jid.endsWith('@lid') || jid.includes('@') ? jid : `${num}@s.whatsapp.net`);
      if (destinos.length >= MAX_ADMINS) break;
    }
    if (!destinos.length) return;

    const caption =
      `👁️ *VER UNA VEZ*\n` +
      `👥 ${meta.subject}\n` +
      `👤 @${autor}` +
      (media.caption ? `\n💬 ${media.caption}` : '');

    for (const destino of destinos) {
      try {
        if (tipo === 'image') await sock.sendMessage(destino, { image: buffer, caption, mentions: [sender] });
        else if (tipo === 'video') await sock.sendMessage(destino, { video: buffer, caption, mentions: [sender] });
        else {
          await sock.sendMessage(destino, { text: caption, mentions: [sender] });
          await sock.sendMessage(destino, { audio: buffer, mimetype: media.mimetype || 'audio/ogg; codecs=opus', ptt: Boolean(media.ptt) });
        }
      } catch (err) {
        console.error('[ANTIVIEWONCE] No se pudo enviar a', destino, err.message);
      }
      await dormir(PAUSA_ENTRE_ENVIOS_MS);
    }
  } catch (err) {
    console.error('[ANTIVIEWONCE]', err.message);
  }
}
