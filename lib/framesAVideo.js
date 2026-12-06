import fs from 'fs';
import os from 'os';
import path from 'path';
import { randomUUID } from 'crypto';
import ffmpeg from 'fluent-ffmpeg';

const MIN_SEGUNDOS = 3;
const MAX_FRAMES = 360;

function unirFrames(carpeta, fps, salida) {
  return new Promise((resolve, reject) => {
    ffmpeg(path.join(carpeta, 'f_%04d.png'))
      .inputOptions(['-framerate', String(fps)])
      .outputOptions([
        '-c:v', 'libx264',
        '-pix_fmt', 'yuv420p',
        '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2',
        '-crf', '23',
        '-preset', 'veryfast',
        '-movflags', '+faststart',
        '-an',
      ])
      .toFormat('mp4')
      .on('end', resolve)
      .on('error', reject)
      .save(salida);
  });
}

export async function extraerCuadros(webp) {
  const { default: sharp } = await import('sharp');
  const info = await sharp(webp, { pages: -1 }).metadata();
  const paginas = Math.max(1, info.pages || 1);
  const retrasos = Array.isArray(info.delay) ? info.delay.filter((d) => d > 0) : [];
  const medio = retrasos.length ? retrasos.reduce((a, b) => a + b, 0) / retrasos.length : 100;
  const fps = Math.max(5, Math.min(30, Math.round(1000 / medio)));

  const cuadros = [];
  for (let i = 0; i < Math.min(paginas, MAX_FRAMES); i++) {
    cuadros.push(await sharp(webp, { page: i }).flatten({ background: '#000000' }).png().toBuffer());
  }
  return { cuadros, fps: paginas > 1 ? fps : 1, animado: paginas > 1 };
}

export async function cuadrosAMp4(cuadros, fps) {
  const carpeta = path.join(os.tmpdir(), `tovideo_${randomUUID()}`);
  const salida = path.join(os.tmpdir(), `tovideo_${randomUUID()}.mp4`);
  fs.mkdirSync(carpeta, { recursive: true });
  try {
    const repeticiones = Math.min(Math.max(1, Math.ceil((MIN_SEGUNDOS * fps) / cuadros.length)), Math.max(1, Math.floor(MAX_FRAMES / cuadros.length)));
    let n = 1;
    for (let r = 0; r < repeticiones; r++) {
      for (const c of cuadros) fs.writeFileSync(path.join(carpeta, `f_${String(n++).padStart(4, '0')}.png`), c);
    }
    await unirFrames(carpeta, fps, salida);
    return fs.readFileSync(salida);
  } finally {
    fs.rmSync(carpeta, { recursive: true, force: true });
    fs.unlink(salida, () => {});
  }
}
