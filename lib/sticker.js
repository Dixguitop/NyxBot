import fs from 'fs';
import os from 'os';
import path from 'path';
import { randomUUID } from 'crypto';
import { execFile } from 'child_process';
import { promisify } from 'util';
import ffmpeg from 'fluent-ffmpeg';
import { estamparSticker, leerMetadatos } from './webpExif.js';
import { soporteSonido, motivoSinSoporte, enviarAudioSticker } from './audioSticker.js';

const execFileAsync = promisify(execFile);
const FFPROBE = process.env.FFPROBE_PATH || 'ffprobe';
const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';

export const MAX_VIDEO_SECONDS = 15;
export const MAX_STICKER_BYTES = 950 * 1024;
export const MAX_AUDIO_SECONDS = 15;

const INTENTOS_VIDEO = [
  { fps: 15, calidad: 50 },
  { fps: 12, calidad: 40 },
  { fps: 10, calidad: 30 },
  { fps: 8, calidad: 20 },
];

function convertirAWebp(inputPath, outputPath, esVideo, intento) {
  return new Promise((resolve, reject) => {
    const filtro =
      (esVideo ? `fps=${intento.fps},` : '') +
      'scale=512:512:force_original_aspect_ratio=decrease,format=rgba,' +
      'pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000';

    const comando = ffmpeg(inputPath);
    if (esVideo) comando.inputOptions(['-t', String(MAX_VIDEO_SECONDS)]);

    comando
      .outputOptions([
        '-vcodec', 'libwebp',
        '-vf', filtro,
        '-loop', '0',
        '-preset', 'default',
        '-an',
        '-lossless', '0',
        '-compression_level', '6',
        '-q:v', esVideo ? String(intento.calidad) : '80',
      ])
      .toFormat('webp')
      .on('end', resolve)
      .on('error', reject)
      .save(outputPath);
  });
}

export async function sondearAudio(ruta) {
  try {
    const { stdout } = await execFileAsync(
      FFPROBE,
      ['-v', 'error', '-show_entries', 'stream=codec_type,duration:format=duration', '-of', 'json', ruta],
      { timeout: 15000 }
    );
    const info = JSON.parse(stdout.toString() || '{}');
    const audio = (info.streams || []).find((s) => s.codec_type === 'audio');
    const dur = Number(audio?.duration) || Number(info.format?.duration) || 0;
    return { tiene: Boolean(audio), duracion: dur };
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.warn('[STICKER] ffprobe falló:', err.message);
      return { tiene: false, duracion: 0, error: true };
    }
  }

  try {
    await execFileAsync(FFMPEG, ['-hide_banner', '-i', ruta], { timeout: 15000 });
  } catch (err) {
    const texto = String(err.stderr || '');
    const tiene = /Stream #\d+:\d+.*Audio:/.test(texto);
    const m = texto.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
    const duracion = m ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) : 0;
    return { tiene, duracion };
  }
  return { tiene: false, duracion: 0 };
}

async function extraerAudioOpus(inputPath, outputPath, segundos) {
  try {
    await new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .inputOptions(['-t', String(segundos)])
        .outputOptions([
          '-vn',
          '-map', '0:a:0',
          '-ac', '1',
          '-ar', '48000',
          '-c:a', 'libopus',
          '-b:a', '64k',
          '-vbr', 'on',
          '-compression_level', '10',
          '-frame_duration', '20',
          '-avoid_negative_ts', 'make_zero',
        ])
        .toFormat('ogg')
        .on('end', resolve)
        .on('error', reject)
        .save(outputPath);
    });

    if (!fs.existsSync(outputPath) || fs.statSync(outputPath).size < 100) return null;
    return fs.readFileSync(outputPath);
  } catch (err) {
    console.warn('[STICKER] No se pudo extraer el audio:', err.message);
    return null;
  }
}

export function ponerMetadatos(webp, meta) {
  if (!meta) return webp;
  try {
    const salida = estamparSticker(webp, { pack: meta.pack, autor: meta.autor });
    const leido = leerMetadatos(salida);
    if (!leido) throw new Error('No se pudieron releer los metadatos');
    return salida;
  } catch (err) {
    console.error('[STICKER] Metadatos omitidos:', err.message);
    return webp;
  }
}

export async function crearSticker(buffer, { esVideo = false, ext = 'jpg', meta, conSonido = true } = {}) {
  const id = randomUUID();
  const inputPath = path.join(os.tmpdir(), `sticker_in_${id}.${ext}`);
  const outputPath = path.join(os.tmpdir(), `sticker_out_${id}.webp`);
  const audioPath = path.join(os.tmpdir(), `sticker_audio_${id}.ogg`);

  try {
    fs.writeFileSync(inputPath, buffer);
    let resultado;
    let audioBuf = null;
    let audioSegundos = 0;
    let tuvoAudio = false;
    let motivoSinSonido;

    if (esVideo) {
      const sonda = conSonido ? await sondearAudio(inputPath) : { tiene: false, duracion: 0 };
      tuvoAudio = sonda.tiene;

      for (const intento of INTENTOS_VIDEO) {
        await convertirAWebp(inputPath, outputPath, true, intento);
        resultado = fs.readFileSync(outputPath);
        if (resultado.length <= MAX_STICKER_BYTES) break;
      }
      if (resultado.length > MAX_STICKER_BYTES) {
        throw new Error(`El sticker animado pesa ${resultado.length} bytes incluso con la mínima calidad`);
      }
      if (!resultado.includes('ANIM')) {
        console.warn('[STICKER] El resultado NO es animado: revisa que tu ffmpeg tenga libwebp (ffmpeg -encoders | grep webp)');
      }

      if (tuvoAudio) {
        if (!soporteSonido()) {
          motivoSinSonido = 'sin-soporte';
          console.warn(`[STICKER] El video tiene audio pero no se puede enviar con sonido: ${motivoSinSoporte()}`);
        } else {
          const segundos = Math.min(MAX_AUDIO_SECONDS, MAX_VIDEO_SECONDS, sonda.duracion || MAX_AUDIO_SECONDS);
          audioBuf = await extraerAudioOpus(inputPath, audioPath, segundos);
          if (audioBuf) {
            const real = await sondearAudio(audioPath);
            audioSegundos = Math.max(1, Math.round(real.duracion || segundos));
          } else {
            motivoSinSonido = 'extraccion';
          }
        }
      }
    } else {
      await convertirAWebp(inputPath, outputPath, false, null);
      resultado = fs.readFileSync(outputPath);
    }

    const webp = ponerMetadatos(resultado, meta);

    return {
      webp,
      audio: audioBuf || undefined,
      audioSegundos: audioBuf ? audioSegundos : undefined,
      esAnimado: Boolean(esVideo),
      tuvoAudio,
      motivoSinSonido,
    };
  } finally {
    fs.unlink(inputPath, () => {});
    fs.unlink(outputPath, () => {});
    fs.unlink(audioPath, () => {});
  }
}

export async function enviarSticker(sock, jid, stickerData, opts = {}) {
  const { webp, audio, audioSegundos, esAnimado } = stickerData;
  const envioNormal = () => sock.sendMessage(jid, { sticker: webp, isAnimated: Boolean(esAnimado) }, opts);

  if (!audio || !audio.length) {
    await envioNormal();
    return { conSonido: false };
  }

  try {
    await enviarAudioSticker(sock, jid, { webp, audio, audioSegundos, esAnimado }, opts);
    return { conSonido: true };
  } catch (err) {
    console.error('[STICKER] Falló el envío con sonido, se manda sin sonido:', err);
    await envioNormal();
    return { conSonido: false, error: err.message };
  }
}
