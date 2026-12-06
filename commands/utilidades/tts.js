import fs from 'fs';
import os from 'os';
import path from 'path';
import { randomUUID } from 'crypto';
import ffmpeg from 'fluent-ffmpeg';
import { textoDeMensaje, mensajeObjetivo, revisarCooldown } from '../../lib/ia/util.js';

import { marco } from '../../utils/diseno.js';
const IDIOMAS = ['es', 'en', 'fr', 'pt', 'de', 'it', 'ja', 'ko', 'ru', 'ar', 'hi', 'tr', 'zh', 'nl', 'pl', 'ca'];
const MAX_CARACTERES = 500;

function trozos(texto, max = 180) {
  const salida = [];
  let resto = texto.replace(/\s+/g, ' ').trim();
  while (resto.length > max) {
    let corte = Math.max(resto.lastIndexOf('. ', max), resto.lastIndexOf(', ', max), resto.lastIndexOf(' ', max));
    if (corte < max * 0.4) corte = max;
    salida.push(resto.slice(0, corte + 1).trim());
    resto = resto.slice(corte + 1).trim();
  }
  if (resto) salida.push(resto);
  return salida;
}

async function hablar(texto, idioma) {
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${idioma}&q=${encodeURIComponent(texto)}`;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 20_000);
  try {
    const res = await fetch(url, { signal: ctl.signal, headers: { 'User-Agent': 'Mozilla/5.0', Referer: 'https://translate.google.com/' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 200) throw new Error('Audio vacío');
    return buf;
  } finally {
    clearTimeout(timer);
  }
}

function aOpus(entrada, salida) {
  return new Promise((resolve, reject) => {
    ffmpeg(entrada).outputOptions(['-vn', '-c:a', 'libopus', '-b:a', '48k', '-ar', '48000', '-ac', '1', '-f', 'ogg'])
      .save(salida).on('end', resolve).on('error', reject);
  });
}

export default {
  name: 'tts',
  aliases: ['voz', 'hablar', 'decir'],
  category: 'Utilidades',
  description: '🔊 Convierte texto en nota de voz. Ej: .tts hola a todos | .tts en good morning',
  async execute(sock, msg, args, from) {
    let idioma = 'es';
    const resto = [...args];
    if (resto[0] && IDIOMAS.includes(resto[0].toLowerCase()) && resto.length > 1) idioma = resto.shift().toLowerCase();
    let texto = resto.join(' ').trim() || textoDeMensaje(mensajeObjetivo(msg).citado).trim();
    if (!texto) {
      return sock.sendMessage(from, { text: `╭─❖ 🔊 *TEXTO A VOZ* ❖─╮\n│\n│  ❗ Escribe qué debo decir.\n│\n│  ✎ *.tts* hola a todos\n│  ✎ *.tts en* good morning\n│\n╰──────────────────────╯` });
    }
    if (texto.length > MAX_CARACTERES) texto = texto.slice(0, MAX_CARACTERES);
    const sender = msg.key.participant || from;
    const espera = revisarCooldown(`tts|${from}|${sender}`);
    if (espera) return sock.sendMessage(from, { text: marco('⏳', 'ESPERA', `Espera ${espera}s.`) });

    await sock.sendMessage(from, { react: { text: '🔊', key: msg.key } });
    const id = randomUUID();
    const mp3 = path.join(os.tmpdir(), `tts_${id}.mp3`);
    const ogg = path.join(os.tmpdir(), `tts_${id}.ogg`);
    try {
      const partes = [];
      for (const t of trozos(texto)) partes.push(await hablar(t, idioma));
      fs.writeFileSync(mp3, Buffer.concat(partes));
      try {
        await aOpus(mp3, ogg);
        await sock.sendMessage(from, { audio: fs.readFileSync(ogg), mimetype: 'audio/ogg; codecs=opus', ptt: true });
      } catch {
        await sock.sendMessage(from, { audio: fs.readFileSync(mp3), mimetype: 'audio/mpeg' });
      }
    } catch (e) {
      console.error('[.tts]', e.message);
      await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
      await sock.sendMessage(from, { text: marco('❌', 'ERROR', 'No pude generar la voz ahora. Intenta de nuevo luego.') });
    } finally {
      fs.unlink(mp3, () => {});
      fs.unlink(ogg, () => {});
    }
  },
};
