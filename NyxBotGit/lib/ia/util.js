import fs from 'fs';
import os from 'os';
import path from 'path';
import { randomUUID } from 'crypto';
import ffmpeg from 'fluent-ffmpeg';
import { downloadContentFromMessage } from '@whiskeysockets/baileys';

const ultimoUso = new Map();
export const COOLDOWN_MS = Math.max(0, Number(process.env.IA_COOLDOWN_SEG ?? 4)) * 1000;

export function revisarCooldown(clave) {
  const ahora = Date.now();
  const previo = ultimoUso.get(clave) || 0;
  const falta = previo + COOLDOWN_MS - ahora;
  if (falta > 0) return Math.ceil(falta / 1000);
  ultimoUso.set(clave, ahora);
  if (ultimoUso.size > 2000) {
    for (const [k, t] of ultimoUso) if (ahora - t > 60_000) ultimoUso.delete(k);
  }
  return 0;
}

export function aWhatsApp(texto = '') {
  return String(texto)
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/\r/g, '')
    .replace(/^#{1,6}\s*(.+)$/gm, '*$1*')
    .replace(/\*\*(.+?)\*\*/g, '*$1*')
    .replace(/__(.+?)__/g, '_$1_')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function dividirTexto(texto, max = 3500) {
  const partes = [];
  let resto = texto;
  while (resto.length > max) {
    let corte = resto.lastIndexOf('\n', max);
    if (corte < max * 0.5) corte = resto.lastIndexOf(' ', max);
    if (corte < max * 0.5) corte = max;
    partes.push(resto.slice(0, corte).trim());
    resto = resto.slice(corte).trim();
  }
  if (resto) partes.push(resto);
  return partes;
}

export async function enviarLargo(sock, from, texto) {
  for (const parte of dividirTexto(texto)) {
    await sock.sendMessage(from, { text: parte });
  }
}

export function desenvolverMensaje(message) {
  if (!message) return message;
  if (message.ephemeralMessage) return desenvolverMensaje(message.ephemeralMessage.message);
  if (message.viewOnceMessage) return desenvolverMensaje(message.viewOnceMessage.message);
  if (message.viewOnceMessageV2) return desenvolverMensaje(message.viewOnceMessageV2.message);
  if (message.viewOnceMessageV2Extension) return desenvolverMensaje(message.viewOnceMessageV2Extension.message);
  if (message.documentWithCaptionMessage) return desenvolverMensaje(message.documentWithCaptionMessage.message);
  return message;
}

export function textoDeMensaje(message) {
  const m = desenvolverMensaje(message);
  if (!m) return '';
  return (
    m.conversation ||
    m.extendedTextMessage?.text ||
    m.imageMessage?.caption ||
    m.videoMessage?.caption ||
    m.documentMessage?.caption ||
    ''
  );
}

export function mensajeObjetivo(msg) {
  const m = desenvolverMensaje(msg.message);
  const citado = m?.extendedTextMessage?.contextInfo?.quotedMessage
    || m?.imageMessage?.contextInfo?.quotedMessage
    || m?.videoMessage?.contextInfo?.quotedMessage
    || m?.audioMessage?.contextInfo?.quotedMessage;
  return { actual: m, citado: desenvolverMensaje(citado) };
}

export function buscarMedia(msg, tipos) {
  const { actual, citado } = mensajeObjetivo(msg);
  for (const origen of [citado, actual]) {
    if (!origen) continue;
    for (const tipo of tipos) {
      if (origen[tipo]) return { tipo, media: origen[tipo] };
    }
  }
  return null;
}

export async function descargarBuffer(media, tipo) {
  const clase = tipo.replace('Message', '');
  const stream = await downloadContentFromMessage(media, clase);
  const trozos = [];
  for await (const trozo of stream) trozos.push(trozo);
  const buf = Buffer.concat(trozos);
  if (!buf.length) throw new Error('No se pudo descargar el archivo');
  return buf;
}

function tmp(ext) {
  return path.join(os.tmpdir(), `nyx_${randomUUID()}.${ext}`);
}

function correrFfmpeg(entrada, salida, opciones) {
  return new Promise((resolve, reject) => {
    ffmpeg(entrada).outputOptions(opciones).save(salida).on('end', resolve).on('error', reject);
  });
}

export async function imagenParaVision(buffer, lado = 1280) {
  const entrada = tmp('img');
  const salida = tmp('jpg');
  try {
    fs.writeFileSync(entrada, buffer);
    await correrFfmpeg(entrada, salida, [
      '-vf', `scale='min(${lado},iw)':'min(${lado},ih)':force_original_aspect_ratio=decrease`,
      '-frames:v', '1', '-q:v', '4',
    ]);
    return fs.readFileSync(salida);
  } finally {
    fs.unlink(entrada, () => {});
    fs.unlink(salida, () => {});
  }
}

export async function audioParaWhisper(buffer) {
  const entrada = tmp('bin');
  const salida = tmp('mp3');
  try {
    fs.writeFileSync(entrada, buffer);
    await correrFfmpeg(entrada, salida, ['-vn', '-ac', '1', '-ar', '16000', '-b:a', '48k']);
    return fs.readFileSync(salida);
  } finally {
    fs.unlink(entrada, () => {});
    fs.unlink(salida, () => {});
  }
}

export function nombreDe(msg) {
  return msg.pushName || (msg.key.participant || msg.key.remoteJid || '').split('@')[0] || 'Usuario';
}
