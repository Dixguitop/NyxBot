import ffmpeg from 'fluent-ffmpeg';
import { writeFile, readFile, unlink } from 'fs/promises';
import { tmpdir } from 'os';
import path from 'path';
import { randomUUID } from 'crypto';


export async function convertirGifAMp4(gifBuffer) {
  const id = randomUUID();
  const inputPath = path.join(tmpdir(), `${id}.gif`);
  const outputPath = path.join(tmpdir(), `${id}.mp4`);

  await writeFile(inputPath, gifBuffer);

  try {
    await new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .outputOptions([
          '-movflags faststart',
          '-pix_fmt yuv420p',
          '-vf scale=trunc(iw/2)*2:trunc(ih/2)*2',
        ])
        .noAudio()
        .save(outputPath)
        .on('end', resolve)
        .on('error', reject);
    });

    return await readFile(outputPath);
  } finally {
    await unlink(inputPath).catch(() => {});
    await unlink(outputPath).catch(() => {});
  }
}