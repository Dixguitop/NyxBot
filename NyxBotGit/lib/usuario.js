import { getSenderNumber, normalizeNumber } from '../config/config.js';

export function numeroDe(sock, msg) {
  return msg.key.fromMe ? normalizeNumber(sock.user?.id) : getSenderNumber(msg);
}

export function duracionLegible(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), seg = s % 60;
  const partes = [];
  if (d) partes.push(`${d} d`);
  if (h) partes.push(`${h} h`);
  if (m) partes.push(`${m} min`);
  if (!d && !h && seg) partes.push(`${seg} s`);
  return partes.join(' ') || '0 s';
}
