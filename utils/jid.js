export function normalizeJid(jid) {
  if (!jid) return jid;
  return jid.replace(/:\d+(?=@)/, '');
}