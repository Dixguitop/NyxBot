import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawn } from 'child_process';
import { randomUUID } from 'crypto';
import ffmpeg from 'fluent-ffmpeg';
import { downloadContentFromMessage } from '@whiskeysockets/baileys';

const MAX_VIDEO_SECONDS = 60;
const LADO_MIN = 256;
const LADO_MAX = 2048;
const LADO_ANALISIS = 160;

const PERDIDA_MAX_RECORTE = 0.22;
const ASPECTO_SIEMPRE_RECORTA = 1.34;

function desenvolverMensaje(message) {
  if (!message) return message;
  if (message.ephemeralMessage) return desenvolverMensaje(message.ephemeralMessage.message);
  if (message.viewOnceMessage) return desenvolverMensaje(message.viewOnceMessage.message);
  if (message.viewOnceMessageV2) return desenvolverMensaje(message.viewOnceMessageV2.message);
  if (message.viewOnceMessageV2Extension) return desenvolverMensaje(message.viewOnceMessageV2Extension.message);
  if (message.documentWithCaptionMessage) return desenvolverMensaje(message.documentWithCaptionMessage.message);
  return message;
}

const par = (n) => Math.max(2, Math.round(n / 2) * 2);

function obtenerInfo(inputPath) {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(inputPath, (err, data) => {
      if (err) return reject(err);
      const s = data.streams.find((x) => x.width && x.height);
      if (!s) return reject(new Error('No se pudo leer el tamaño del archivo'));
      let { width, height } = s;
      let rot = Number(s.tags?.rotate || 0);
      const lado = (s.side_data_list || []).find((d) => d.rotation !== undefined);
      if (lado) rot = Number(lado.rotation);
      if (Math.abs(rot) % 180 === 90) [width, height] = [height, width];
      resolve({ width, height, duracion: Number(data.format?.duration || 0) });
    });
  });
}

function leerMiniatura(inputPath, tw, th, segundo) {
  return new Promise((resolve) => {
    const args = ['-v', 'error'];
    if (segundo > 0) args.push('-ss', String(segundo));
    args.push('-i', inputPath, '-vf', `scale=${tw}:${th}`, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'gray', 'pipe:1');
    const p = spawn('ffmpeg', args);
    const trozos = [];
    p.stdout.on('data', (d) => trozos.push(d));
    p.on('error', () => resolve(null));
    p.on('close', () => {
      const buf = Buffer.concat(trozos);
      resolve(buf.length === tw * th ? buf : null);
    });
  });
}

async function analizarContenido(inputPath, w, h, duracion, esVideo) {
  const ancha = w >= h;
  const corto = Math.min(w, h);
  const largo = Math.max(w, h);
  const stCorto = LADO_ANALISIS;
  const stLargo = Math.min(2400, Math.max(stCorto, Math.round((largo / corto) * stCorto)));
  const tw = ancha ? stLargo : stCorto;
  const th = ancha ? stCorto : stLargo;

  let gris = null;
  if (esVideo && duracion > 2) gris = await leerMiniatura(inputPath, tw, th, Math.min(1, duracion / 3));
  if (!gris) gris = await leerMiniatura(inputPath, tw, th, 0);
  if (!gris) return { pos: 0.5, perdida: 0, sinDatos: true };

  const L = ancha ? tw : th;
  const perp = ancha ? th : tw;
  const energia = new Float64Array(L);
  const px = (x, y) => gris[y * tw + x];
  for (let y = 0; y < th - 1; y++) {
    for (let x = 0; x < tw - 1; x++) {
      const gx = Math.abs(px(x + 1, y) - px(x, y));
      const gy = Math.abs(px(x, y + 1) - px(x, y));
      const g = Math.min(80, gx + gy);
      energia[ancha ? x : y] += g;
    }
  }

  const suave = new Float64Array(L);
  const r = Math.max(1, Math.round(L / 120));
  for (let i = 0; i < L; i++) {
    let s = 0, n = 0;
    for (let k = -r; k <= r; k++) {
      const j = i + k;
      if (j >= 0 && j < L) { s += energia[j]; n++; }
    }
    suave[i] = s / n;
  }

  const total = suave.reduce((a, b) => a + b, 0) || 1;
  const prefijo = new Float64Array(L + 1);
  for (let i = 0; i < L; i++) prefijo[i + 1] = prefijo[i] + suave[i];

  const ventana = perp;
  const maxPos = L - ventana;
  if (maxPos <= 0) return { pos: 0.5, perdida: 0 };

  let mejor = 0;
  let mejorPuntaje = -1;
  for (let p = 0; p <= maxPos; p++) {
    const suma = prefijo[p + ventana] - prefijo[p];
    const centro = p + ventana / 2;
    const desvio = Math.abs(centro - L / 2) / (L / 2);
    const puntaje = suma * (1 - 0.12 * desvio * desvio);
    if (puntaje > mejorPuntaje) { mejorPuntaje = puntaje; mejor = p; }
  }
  const dentro = prefijo[mejor + ventana] - prefijo[mejor];
  return { pos: mejor / maxPos, perdida: Math.max(0, 1 - dentro / total) };
}

function filtroRecorte(w, h, pos, salida, esVideo) {
  const corto = Math.min(w, h);
  const largo = Math.max(w, h);
  const desplazo = Math.round((largo - corto) * pos);
  let c = corto;
  let d = Math.min(desplazo, largo - corto);
  if (esVideo) { c = corto - (corto % 2); d -= d % 2; }
  const x = w >= h ? d : 0;
  const y = w >= h ? 0 : d;
  return `crop=${c}:${c}:${x}:${y},scale=${salida}:${salida}:flags=lanczos,setsar=1`;
}

function filtroAjuste(salida) {
  const peq = par(salida / 4);
  return (
    `[0:v]split=2[a][b];` +
    `[a]scale=${peq}:${peq}:force_original_aspect_ratio=increase,crop=${peq}:${peq},gblur=sigma=8,` +
    `scale=${salida}:${salida}:flags=bilinear,eq=brightness=-0.06[bg];` +
    `[b]scale=${salida}:${salida}:force_original_aspect_ratio=decrease:flags=lanczos[fg];` +
    `[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1`
  );
}

function ejecutarFfmpeg(inputPath, outputPath, { esVideo, filtro, complejo }) {
  return new Promise((resolve, reject) => {
    const cmd = ffmpeg(inputPath);
    const opciones = [];
    if (esVideo) {
      cmd.inputOptions(['-t', String(MAX_VIDEO_SECONDS)]);
      opciones.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '128k');
    } else {
      opciones.push('-frames:v', '1', '-q:v', '2');
    }
    if (complejo) {
      cmd.complexFilter(complejo);
      if (esVideo) opciones.push('-map', '0:a?');
    } else {
      opciones.push('-vf', filtro);
    }
    cmd.outputOptions(opciones).save(outputPath).on('end', resolve).on('error', reject);
  });
}

export default {
  name: 'resize',
  aliases: ['cuadrar', 'square'],
  description: 'Hace cuadrada una imagen/video con recorte inteligente (sin cortar lo importante). Ej: .resize | .resize fit | .resize 1080',
  category: 'Utilidades',

  execute: async (sock, msg, args, from) => {
    const mensajeActual = desenvolverMensaje(msg.message);
    const contextInfo =
      mensajeActual?.extendedTextMessage?.contextInfo ||
      mensajeActual?.imageMessage?.contextInfo ||
      mensajeActual?.videoMessage?.contextInfo;
    const targetMessage = desenvolverMensaje(contextInfo?.quotedMessage) || mensajeActual;

    const imageMsg = targetMessage?.imageMessage || (!contextInfo?.quotedMessage ? null : mensajeActual?.imageMessage);
    const videoMsg = targetMessage?.videoMessage || (!contextInfo?.quotedMessage ? null : mensajeActual?.videoMessage);

    if (!imageMsg && !videoMsg) {
      return sock.sendMessage(from, {
        text:
`╭─❖「 📐 𝗥𝗘𝗦𝗜𝗭𝗘 」❖─╮
│
│ ✘ Envía o responde a una
│    📷 imagen o 🎥 video.
│
│ ✎ *.resize* → automático
│ ✎ *.resize crop* → recorta
│ ✎ *.resize fit* → completa con
│    fondo difuminado
│ ✎ *.resize 1080* → tamaño en px
│
╰──────────────⬣`,
      });
    }

    if (videoMsg && (videoMsg.seconds || 0) > MAX_VIDEO_SECONDS) {
      return sock.sendMessage(from, {
        text: `╭─❖「 ⚠️ 𝗩𝗜𝗗𝗘𝗢 𝗠𝗨𝗬 𝗟𝗔𝗥𝗚𝗢 」❖─╮\n│\n│ ✘ El límite es ⏱️ ${MAX_VIDEO_SECONDS} segundos.\n│ ➤ Envía uno más corto.\n│\n╰──────────────⬣`,
      });
    }

    let modo = 'auto';
    let ladoPedido = null;
    for (const a of args.map((x) => String(x).toLowerCase())) {
      if (['crop', 'recortar', 'recorte', 'cortar'].includes(a)) modo = 'crop';
      else if (['fit', 'ajustar', 'ajuste', 'blur', 'completa', 'completo'].includes(a)) modo = 'fit';
      else if (/^\d{3,4}$/.test(a)) ladoPedido = Math.min(LADO_MAX, Math.max(LADO_MIN, parseInt(a, 10)));
    }

    await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } }).catch(() => {});

    const id = randomUUID();
    const esVideo = Boolean(videoMsg);
    const inputPath = path.join(os.tmpdir(), `resize_in_${id}.${esVideo ? 'mp4' : 'jpg'}`);
    const outputPath = path.join(os.tmpdir(), `resize_out_${id}.${esVideo ? 'mp4' : 'jpg'}`);

    try {
      const stream = await downloadContentFromMessage(imageMsg || videoMsg, esVideo ? 'video' : 'image');
      const trozos = [];
      for await (const t of stream) trozos.push(t);
      const buffer = Buffer.concat(trozos);
      if (!buffer.length) throw new Error('No se pudo descargar la media');
      fs.writeFileSync(inputPath, buffer);

      const { width: w, height: h, duracion } = await obtenerInfo(inputPath);
      const aspecto = Math.max(w, h) / Math.min(w, h);
      const yaCuadrada = Math.abs(w - h) <= 2;

      let metodo = modo;
      let analisis = { pos: 0.5, perdida: 0 };
      if (!yaCuadrada) {
        if (modo !== 'fit') analisis = await analizarContenido(inputPath, w, h, duracion, esVideo);
        if (modo === 'auto') {
          const recortaSeguro = aspecto <= ASPECTO_SIEMPRE_RECORTA || analisis.perdida <= PERDIDA_MAX_RECORTE;
          metodo = recortaSeguro ? 'crop' : 'fit';
        }
      } else {
        metodo = 'crop';
      }

      let salida;
      if (ladoPedido) salida = ladoPedido;
      else if (metodo === 'crop') salida = Math.min(Math.min(w, h), LADO_MAX);
      else salida = Math.min(Math.max(Math.max(w, h), 720), LADO_MAX);
      if (esVideo) salida = par(salida);

      if (metodo === 'crop') {
        await ejecutarFfmpeg(inputPath, outputPath, { esVideo, filtro: filtroRecorte(w, h, analisis.pos, salida, esVideo) });
      } else {
        await ejecutarFfmpeg(inputPath, outputPath, { esVideo, complejo: filtroAjuste(salida) });
      }

      const resultado = fs.readFileSync(outputPath);
      const detalle = yaCuadrada
        ? '✅ Ya era cuadrada, solo se ajustó el tamaño'
        : metodo === 'crop'
          ? `✂️ Recorte inteligente (conserva la zona con más contenido)`
          : `🌫️ Imagen completa con fondo difuminado (nada se corta)`;
      const caption =
`╭─❖「 ✅ 𝗔𝗝𝗨𝗦𝗧𝗔𝗗𝗢 」❖─╮
│
│ 📐 ${salida}x${salida} px  (antes ${w}x${h})
│ ${detalle}
${!yaCuadrada && modo === 'auto' ? `│ 💡 Prueba *.resize ${metodo === 'crop' ? 'fit' : 'crop'}* para el otro método\n` : ''}│
╰──────────────⬣`;

      await sock.sendMessage(from, esVideo ? { video: resultado, caption } : { image: resultado, caption });
      await sock.sendMessage(from, { react: { text: '✅', key: msg.key } }).catch(() => {});
    } catch (e) {
      console.error('[RESIZE ERROR]', e);
      await sock.sendMessage(from, {
        text: `╭─❖「 ❌ 𝗘𝗥𝗥𝗢𝗥 」❖─╮\n│\n│ ✘ No fue posible ajustar\n│    el archivo.\n│\n│ ➤ Inténtalo nuevamente 🔄\n│\n╰──────────────⬣`,
      });
    } finally {
      fs.unlink(inputPath, () => {});
      fs.unlink(outputPath, () => {});
    }
  },
};
