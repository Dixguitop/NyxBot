import { downloadContentFromMessage } from '@whiskeysockets/baileys';
import ffmpeg from 'fluent-ffmpeg';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { randomUUID } from 'crypto';

import { marco } from '../../utils/diseno.js';
function getVideoMessage(msg) {
  const message = msg.message;

  if (message.videoMessage) return message.videoMessage;

  const quoted = message.extendedTextMessage?.contextInfo?.quotedMessage;
  if (quoted?.videoMessage) return quoted.videoMessage;

  return null;
}

async function descargarVideo(videoMsg) {
  const stream = await downloadContentFromMessage(videoMsg, 'video');
  let buffer = Buffer.from([]);
  for await (const chunk of stream) {
    buffer = Buffer.concat([buffer, chunk]);
  }
  return buffer;
}

function comprimirVideo(inputPath, outputPath, alturaP) {
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .videoCodec('libx264')
      .audioCodec('aac')
      .videoBitrate('80k')
      .fps(15)
      .size(`?x${alturaP}`)
      .outputOptions([
        '-preset ultrafast',
        '-crf 40',
        '-af volume=10,acompressor=threshold=0.02:ratio=20:attack=1:release=50',
        '-b:a 8k',
        '-ar 22050',
      ])
      .on('end', resolve)
      .on('error', reject)
      .save(outputPath);
  });
}

async function execute(sock, msg, args) {
  const from = msg.key.remoteJid;
  const videoMsg = getVideoMessage(msg);

  if (!videoMsg) {
    return sock.sendMessage(from, {
      text: marco('❗', 'FALTA ALGO', 'Envía un video con *.lowq*, o responde a uno.\nPuedes poner una resolución: *.lowq 96*')
    });
  }

  const alturaP = parseInt(args[0]) || 160;

  await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });

  const tmpDir = os.tmpdir();
  const inputPath = path.join(tmpDir, `lowq_in_${randomUUID()}.mp4`);
  const outputPath = path.join(tmpDir, `lowq_out_${randomUUID()}.mp4`);

  try {
    const buffer = await descargarVideo(videoMsg);
    fs.writeFileSync(inputPath, buffer);

    await comprimirVideo(inputPath, outputPath, alturaP);

    const outputBuffer = fs.readFileSync(outputPath);
    const pesoOriginal = (buffer.length / 1024 / 1024).toFixed(2);
    const pesoNuevo = (outputBuffer.length / 1024 / 1024).toFixed(2);

    await sock.sendMessage(from, {
      video: outputBuffer,
      caption: marco('📉', 'LOWQ', '😈 Video "comprimido"', `💾 ${pesoOriginal}MB ➜ ${pesoNuevo}MB`, `📐 ${alturaP}p`),
    });

    await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
  } catch (e) {
    console.error('Error en .lowq:', e.message);
    await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
    await sock.sendMessage(from, { text: marco('❌', 'ERROR', 'No pude comprimir el video, intenta de nuevo.') });
  } finally {
    fs.unlink(inputPath, () => {});
    fs.unlink(outputPath, () => {});
  }
}

export default {
  name: 'lowq',
  category: 'Utilidades',
  description: 'Deja un video bien pixelado y con audio saturado para molestar. Ej: .lowq 96 (resolución opcional, default 160p)',
  execute,
};