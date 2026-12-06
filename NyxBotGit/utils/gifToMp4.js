import ffmpeg from 'fluent-ffmpeg';
import { writeFile, readFile, unlink } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import { randomUUID } from 'crypto';

export async function gifBufferToMp4(gifBuffer) {
  const id = randomUUID();
  const inputPath = join(tmpdir(), `${id}.gif`);
  const outputPath = join(tmpdir(), `${id}.mp4`);

  await writeFile(inputPath, gifBuffer);

  await new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .outputOptions([
        '-movflags faststart',
        '-pix_fmt yuv420p',
        '-vf scale=trunc(iw/2)*2:trunc(ih/2)*2',
      ])
      .noAudio()
      .toFormat('mp4')
      .on('end', resolve)
      .on('error', reject)
      .save(outputPath);
  });

  const mp4Buffer = await readFile(outputPath);

  await unlink(inputPath).catch(() => {});
  await unlink(outputPath).catch(() => {});

  return mp4Buffer;
}