import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawn } from 'child_process';
import ffmpeg from 'fluent-ffmpeg';

const COOKIES_PATH = path.join(process.cwd(), 'cookies.txt');
export const MAX_MB = Number(process.env.DL_MAX_MB || 95);
const MAX_BYTES = MAX_MB * 1024 * 1024;
const UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36';

const EXT_VIDEO = ['mp4', 'webm', 'mkv', 'mov', 'm4v'];
const EXT_IMAGEN = ['jpg', 'jpeg', 'png', 'webp'];
const EXT_AUDIO = ['mp3', 'm4a', 'opus', 'ogg', 'aac'];

const tipoPorExt = (ext) =>
  EXT_VIDEO.includes(ext) ? 'video' : EXT_IMAGEN.includes(ext) ? 'image' : EXT_AUDIO.includes(ext) ? 'audio' : null;

function correr(args, timeoutMs = 150_000) {
  return new Promise((resolve, reject) => {
    const p = spawn('yt-dlp', args);
    let err = '';
    let fin = false;
    const timer = setTimeout(() => {
      if (fin) return;
      fin = true;
      p.kill('SIGKILL');
      reject(new Error('yt-dlp tardó demasiado y se canceló'));
    }, timeoutMs);
    p.stderr.on('data', (d) => (err += d.toString()));
    p.on('error', (e) => {
      if (fin) return;
      fin = true;
      clearTimeout(timer);
      reject(new Error(`No se pudo iniciar yt-dlp (¿está instalado?): ${e.message}`));
    });
    p.on('close', (code) => {
      if (fin) return;
      fin = true;
      clearTimeout(timer);
      code === 0 ? resolve() : reject(new Error(`yt-dlp código ${code}: ${err.trim().split('\n').slice(-2).join(' ').slice(0, 250)}`));
    });
  });
}

function argsBase(dir, { audio, youtube }) {
  const a = [
    '--no-warnings', '--no-progress', '--force-ipv4',
    '--socket-timeout', '30', '--retries', '5',
    '--max-filesize', `${MAX_MB}M`,
    '-o', path.join(dir, '%(autonumber)03d.%(ext)s'),
  ];
  a.push(youtube ? '--no-playlist' : '--playlist-end', ...(youtube ? [] : ['10']));
  if (audio) a.push('-x', '--audio-format', 'mp3', '--audio-quality', '0');
  else {
    a.push(
      '-f', 'bv*[height<=720][vcodec^=avc1]+ba[acodec^=mp4a]/b[height<=720][ext=mp4]/bv*[height<=720]+ba/b[height<=720]/b',
      '--merge-output-format', 'mp4'
    );
  }
  if (fs.existsSync(COOKIES_PATH)) a.push('--cookies', COOKIES_PATH);
  return a;
}

function listarArchivos(dir) {
  return fs
    .readdirSync(dir)
    .sort()
    .map((n) => ({ ruta: path.join(dir, n), ext: n.split('.').pop().toLowerCase() }))
    .filter((f) => tipoPorExt(f.ext))
    .map((f) => ({ ruta: f.ruta, tipo: tipoPorExt(f.ext), ext: f.ext, bytes: fs.statSync(f.ruta).size }));
}

async function conYtDlp(url, dir, opciones) {
  const intentos = [];
  if (opciones.youtube) {
    const js = ['--js-runtimes', `node:${process.execPath}`];
    intentos.push([...argsBase(dir, opciones), '--extractor-args', 'youtube:player_client=android_vr', url]);
    intentos.push([...argsBase(dir, opciones), ...js, '--extractor-args', 'youtube:player_client=tv', url]);
    intentos.push([...argsBase(dir, opciones), ...js, '--remote-components', 'ejs:github', url]);
  } else {
    intentos.push([...argsBase(dir, opciones), url]);
  }
  let ultimo;
  for (const args of intentos) {
    try {
      await correr(args);
      const f = listarArchivos(dir);
      if (f.length) return f;
      ultimo = new Error('yt-dlp no generó archivos');
    } catch (e) {
      ultimo = e;
      console.warn('[DL] intento falló:', e.message);
    }
  }
  throw ultimo;
}

async function bajarAArchivo(url, dir, nombre) {
  const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const tipo = (res.headers.get('content-type') || '').toLowerCase();
  let ext = tipo.includes('video') ? 'mp4' : tipo.includes('png') ? 'png' : tipo.includes('webp') ? 'webp' : tipo.includes('gif') ? 'mp4' : 'jpg';
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > MAX_BYTES) throw new Error('Archivo demasiado grande');
  if (buf.length < 500) throw new Error('Archivo vacío');
  const ruta = path.join(dir, `${nombre}.${ext}`);
  fs.writeFileSync(ruta, buf);
  return { ruta, tipo: tipoPorExt(ext), ext, bytes: buf.length };
}

async function respaldoTwitter(url, dir) {
  const id = url.match(/status(?:es)?\/(\d+)/)?.[1];
  if (!id) throw new Error('No encontré el ID del tweet');
  const res = await fetch(`https://api.fxtwitter.com/i/status/${id}`, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`fxtwitter HTTP ${res.status}`);
  const json = await res.json();
  const medios = json.tweet?.media?.all || [];
  if (!medios.length) throw new Error('El tweet no tiene fotos ni videos');
  const salida = [];
  for (let i = 0; i < Math.min(medios.length, 10); i++) {
    salida.push(await bajarAArchivo(medios[i].url, dir, String(i + 1).padStart(3, '0')));
  }
  return salida;
}

async function respaldoOpenGraph(url, dir) {
  const res = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'es,en;q=0.8' }, redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();
  const og = (prop) => {
    const m =
      html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]+content=["']([^"']+)["']`, 'i')) ||
      html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${prop}["']`, 'i'));
    return m ? m[1].replace(/&amp;/g, '&') : null;
  };
  const video = og('og:video:secure_url') || og('og:video') || og('twitter:player:stream');
  if (video && /^https?:/.test(video) && !/\.html?($|\?)/.test(video)) {
    try { return [await bajarAArchivo(video, dir, '001')]; } catch {  }
  }
  let img = og('og:image') || og('twitter:image');
  if (!img) throw new Error('No encontré contenido descargable');
  const original = img.replace(/\/\d+x\d*\//, '/originals/');
  if (original !== img) {
    try { return [await bajarAArchivo(original, dir, '001')]; } catch {  }
  }
  return [await bajarAArchivo(img, dir, '001')];
}

function convertirAMp4(entrada, salida) {
  return new Promise((resolve, reject) => {
    ffmpeg(entrada)
      .outputOptions(['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-movflags', '+faststart'])
      .save(salida).on('end', resolve).on('error', reject);
  });
}


function probar(ruta) {
  return new Promise((resolve) => {
    ffmpeg.ffprobe(ruta, (err, data) => {
      if (err || !data) return resolve(null);
      const v = data.streams.find((s) => s.codec_type === 'video' && !['mjpeg', 'png'].includes(s.codec_name));
      const a = data.streams.find((s) => s.codec_type === 'audio');
      resolve({ v, a });
    });
  });
}

function unirAV(video, audio, salida) {
  return new Promise((resolve, reject) => {
    ffmpeg()
      .input(video).input(audio)
      .outputOptions(['-map', '0:v:0', '-map', '1:a:0', '-c', 'copy', '-movflags', '+faststart'])
      .save(salida).on('end', resolve).on('error', reject);
  });
}

async function prepararVideos(archivos) {
  let lista = [...archivos];
  const info = new Map();
  for (const f of lista.filter((x) => x.tipo === 'video')) info.set(f.ruta, await probar(f.ruta));

  const soloAudio = lista.filter((f) => info.get(f.ruta) && !info.get(f.ruta).v && info.get(f.ruta).a);
  const soloVideo = lista.filter((f) => info.get(f.ruta)?.v && !info.get(f.ruta).a && /\.f[\w-]+\./.test(f.ruta));
  if (soloAudio.length && soloVideo.length) {
    const salida = soloVideo[0].ruta.replace(/\.f[\w-]+\.\w+$/, '_m.mp4');
    try {
      await unirAV(soloVideo[0].ruta, soloAudio[0].ruta, salida);
      const nuevo = { ruta: salida, tipo: 'video', ext: 'mp4', bytes: fs.statSync(salida).size };
      lista = lista.filter((f) => f !== soloVideo[0] && f !== soloAudio[0]);
      lista.unshift(nuevo);
      info.set(salida, await probar(salida));
    } catch (e) { console.warn('[DL] no se pudo unir video+audio:', e.message); }
  }

  const salidaFinal = [];
  for (const f of lista) {
    if (f.tipo !== 'video') { salidaFinal.push(f); continue; }
    const i = info.get(f.ruta) ?? (await probar(f.ruta));
    if (i && !i.v) { console.warn('[DL] descartado (sin imagen):', f.ruta); continue; }
    const ok = i && i.v.codec_name === 'h264' && i.v.pix_fmt === 'yuv420p' && f.ext === 'mp4' && (!i.a || i.a.codec_name === 'aac');
    if (ok) { salidaFinal.push(f); continue; }
    const nuevo = f.ruta.replace(/\.\w+$/, '_c.mp4');
    try {
      await convertirAMp4(f.ruta, nuevo);
      salidaFinal.push({ ruta: nuevo, tipo: 'video', ext: 'mp4', bytes: fs.statSync(nuevo).size });
    } catch (e) {
      console.warn('[DL] no se pudo convertir a mp4:', e.message);
    }
  }
  return salidaFinal;
}

export async function descargarMedia(url, opciones = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nyxdl_'));
  const limpiar = () => fs.rm(dir, { recursive: true, force: true }, () => {});
  try {
    let archivos;
    try {
      archivos = await conYtDlp(url, dir, opciones);
    } catch (e) {
      if (!opciones.respaldo) throw e;
      console.warn(`[DL] yt-dlp falló (${e.message}); probando respaldo ${opciones.respaldo}`);
      archivos = opciones.respaldo === 'twitter' ? await respaldoTwitter(url, dir) : await respaldoOpenGraph(url, dir);
    }

    archivos = await prepararVideos(archivos);
    archivos = archivos.filter((f) => f.bytes <= MAX_BYTES);
    if (!archivos.length) throw new Error(`El archivo supera el límite de ${MAX_MB} MB`);
    return { archivos, limpiar };
  } catch (e) {
    limpiar();
    throw e;
  }
}

export async function enviarArchivos(sock, from, archivos, caption) {
  let primero = true;
  for (const f of archivos.slice(0, 10)) {
    const cap = primero ? caption : undefined;
    primero = false;
    if (f.tipo === 'video') await sock.sendMessage(from, { video: { url: f.ruta }, mimetype: 'video/mp4', caption: cap });
    else if (f.tipo === 'image') await sock.sendMessage(from, { image: { url: f.ruta }, caption: cap });
    else await sock.sendMessage(from, { audio: { url: f.ruta }, mimetype: 'audio/mpeg' });
  }
}

export function extraerUrl(msg, args) {
  const ctx = msg.message?.extendedTextMessage?.contextInfo;
  const q = ctx?.quotedMessage;
  const textoCitado = q?.conversation || q?.extendedTextMessage?.text || q?.imageMessage?.caption || q?.videoMessage?.caption || '';
  const fuente = `${args.join(' ')} ${textoCitado}`;
  return fuente.match(/https?:\/\/[^\s<>"']+/i)?.[0] || null;
}

const caja = (titulo, ...l) => `╭─❖ ${titulo} ❖─╮\n│\n${l.map((x) => `│  ${x}`).join('\n')}\n│\n╰──────────────────────╯`;

export function comandoDescarga({ name, aliases = [], emoji, red, dominio, ejemplo, opciones = {} }) {
  return {
    name,
    aliases,
    category: 'Descargas',
    description: `${emoji} Descarga contenido de ${red}. Ej: .${name} ${ejemplo}`,
    async execute(sock, msg, args, from) {
      const url = extraerUrl(msg, args);
      if (!url) {
        return sock.sendMessage(from, {
          text: caja(`${emoji} *${red.toUpperCase()}*`, '❗ Pega el enlace después', 'del comando (o responde a uno).', '', `✎ *.${name}* ${ejemplo}`),
        });
      }
      if (!dominio.test(url)) {
        return sock.sendMessage(from, { text: caja('⚠️ *ENLACE NO VÁLIDO*', `Ese enlace no es de ${red}.`) });
      }
      await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } });
      let resultado;
      try {
        resultado = await descargarMedia(url, opciones);
        await enviarArchivos(sock, from, resultado.archivos, caja(`${emoji} *${red.toUpperCase()}*`, '✅ Descarga lista', '🚀 NyxBot'));
        await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
      } catch (e) {
        console.error(`[.${name}]`, e.message);
        await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
        await sock.sendMessage(from, {
          text: caja('❌ *NO PUDE DESCARGAR*', 'El contenido puede ser privado,', 'haber sido eliminado o pesar', `más de ${MAX_MB} MB.`, '', '💡 Si es privado, agrega un', 'cookies.txt en la raíz del bot.'),
        });
      } finally {
        resultado?.limpiar();
      }
    },
  };
}
