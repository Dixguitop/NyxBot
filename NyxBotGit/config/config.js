export const PREFIXES = ['.', '/', '#'];

export const OWNER_NUMBER = '573142351317';

export const BOT_NAME = 'NyxBot';

export function normalizeNumber(raw) {
  if (!raw) return null;
  return raw.split('@')[0].split(':')[0].replace(/\D/g, '');
}

export function getSenderNumber(msg) {
  const sender =
    msg.key.participantAlt ||
    msg.key.remoteJidAlt ||
    msg.key.participant ||
    msg.key.remoteJid;
  return normalizeNumber(sender);
}

export function getQuotedNumber(msg) {
  const quoted =
    msg.message?.extendedTextMessage?.contextInfo?.participantAlt ||
    msg.message?.extendedTextMessage?.contextInfo?.participant;
  return normalizeNumber(quoted);
}

export function isOwner(msg) {
  if (msg?.isSubBot) return false;
  if (msg.key.fromMe) return true;
  return getSenderNumber(msg) === OWNER_NUMBER;
}