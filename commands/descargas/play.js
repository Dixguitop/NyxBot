import yts from 'yt-search';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { luxSimple, urlDeMedia, luxDownloadBuffer } from '../../utils/luxinfinity.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.join(__dirname, '..', '..');
const TEMP_DIR = path.join(RAIZ, 'temp');
const COOKIES_PATH = path.join(RAIZ, 'cookies.txt');

const MAX_MIN = Number(process.env.PLAY_MAX_MIN || 12);
const MAX_MB = Number(process.env.PLAY_MAX_MB || 60);
const MAX_SIMULTANEOS = Number(process.env.PLAY_SIMULTANEOS || 2);

const LIMITE_TOTAL_MS = Number(process.env.PLAY_LIMITE_SEG || 240) * 1000;

let activos = 0;
let apiCaidaHasta = 0;
let clienteBueno = null;
const seg = (t0) => ((Date.now() - t0) / 1000).toFixed(1) + 's';

const formatearDuracion = (s) => {
  s = Math.max(0, Math.floor(Number(s) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const seg = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${seg}` : `${m}:${seg}`;
};

const nombreSeguro = (t) =>
  String(t || 'audio').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80) || 'audio';

const caja = (titulo, ...lineas) =>
  `╭─❖ ${titulo} ❖─╮\n│\n${lineas.filter(Boolean).map((l) => `│  ${l}`).join('\n')}\n│\n╰──────────────────────╯`;

const reaccion = (sock, msg, from, emoji) =>
  sock.sendMessage(from, { react: { text: emoji, key: msg.key } }).catch(() => {});

function idDeYoutube(texto) {
  return String(texto).match(/(?:v=|youtu\.be\/|shorts\/|live\/|embed\/)([\w-]{11})/)?.[1] || null;
}

function pareceAudio(buf) {
  if (!buf || buf.length < 20 * 1024) return false;
  const c = buf[0];
  return c !== 0x3c && c !== 0x7b;
}

function limpiarTemp(prefijo) {
  try {
    for (const f of fs.readdirSync(TEMP_DIR)) {
      if (!prefijo || f.startsWith(prefijo)) fs.rm(path.join(TEMP_DIR, f), { force: true, recursive: true }, () => {});
    }
  } catch {  }
}

try {
  if (fs.existsSync(TEMP_DIR)) {
    for (const f of fs.readdirSync(TEMP_DIR)) {
      const ruta = path.join(TEMP_DIR, f);
      if (Date.now() - fs.statSync(ruta).mtimeMs > 3600_000) fs.rmSync(ruta, { force: true, recursive: true });
    }
  }
} catch {  }

function correrYtDlp(args, { inactividadMs = 30_000, totalMs = 240_000 } = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn('yt-dlp', args, { detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
    let fin = false;
    let stderr = '';
    let timerInactividad;
    let timerTotal;

    const terminar = (fn, valor) => {
      if (fin) return;
      fin = true;
      clearTimeout(timerInactividad);
      clearTimeout(timerTotal);
      fn(valor);
    };
    const matar = () => {
      try { process.kill(-p.pid, 'SIGKILL'); } catch { try { p.kill('SIGKILL'); } catch {  } }
    };
    const armarInactividad = () => {
      clearTimeout(timerInactividad);
      timerInactividad = setTimeout(() => {
        matar();
        terminar(reject, new Error(`yt-dlp sin respuesta ${inactividadMs / 1000}s (posible PO Token / bloqueo)`));
      }, inactividadMs);
    };

    armarInactividad();
    timerTotal = setTimeout(() => {
      matar();
      terminar(reject, new Error(`yt-dlp superó el tiempo máximo (${totalMs / 1000}s)`));
    }, totalMs);

    p.stdout.on('data', armarInactividad);
    p.stderr.on('data', (d) => {
      armarInactividad();
      stderr = (stderr + d.toString()).slice(-2000);
    });
    p.on('error', (e) =>
      terminar(reject, new Error(e.code === 'ENOENT'
        ? 'yt-dlp no está instalado (pip install -U yt-dlp)'
        : `No se pudo iniciar yt-dlp: ${e.message}`))
    );
    p.on('close', (code) => {
      if (code === 0) return terminar(resolve);
      const ultima = stderr.trim().split('\n').filter(Boolean).slice(-2).join(' ').slice(0, 300);
      terminar(reject, new Error(`yt-dlp código ${code}: ${ultima}`));
    });
  });
}

function intentosYtDlp(url, plantilla) {
  const base = [
    '-f', 'bestaudio[ext=m4a]/bestaudio/best',
    '-x', '--audio-format', 'mp3', '--audio-quality', '4',
    '--no-playlist', '--no-warnings', '--newline', '--no-mtime',
    '--force-ipv4',
    '--socket-timeout', '15',
    '--retries', '1', '--fragment-retries', '1', '--extractor-retries', '1',
    '--max-filesize', `${MAX_MB}M`,
    '-o', plantilla,
  ];
  const cookies = fs.existsSync(COOKIES_PATH) ? ['--cookies', COOKIES_PATH] : [];
  const js = ['--js-runtimes', `node:${process.execPath}`];

  return [
    { nombre: 'auto', args: [...base, ...js, '--remote-components', 'ejs:github', ...cookies, url], opciones: { inactividadMs: 90_000 } },
    { nombre: 'web_safari', args: [...base, ...js, ...cookies, '--extractor-args', 'youtube:player_client=web_safari', url], opciones: { inactividadMs: 60_000 } },
    { nombre: 'android', args: [...base, '--extractor-args', 'youtube:player_client=android', url] },
    { nombre: 'tv', args: [...base, ...js, ...cookies, '--extractor-args', 'youtube:player_client=tv', url] },
  ];
}

async function conYtDlp(url, plantilla, rutaMp3) {
  const inicio = Date.now();
  let intentos = intentosYtDlp(url, plantilla);
  if (clienteBueno) intentos = [...intentos.filter((i) => i.nombre === clienteBueno), ...intentos.filter((i) => i.nombre !== clienteBueno)];
  let ultimo;
  for (const intento of intentos) {
    const restante = LIMITE_TOTAL_MS - (Date.now() - inicio);
    if (restante < 10_000) { ultimo = ultimo || new Error('Se agotó el tiempo límite'); break; }
    const t0 = Date.now();
    try {
      await correrYtDlp(intento.args, { ...intento.opciones, totalMs: Math.min(240_000, restante) });
      if (fs.existsSync(rutaMp3) && fs.statSync(rutaMp3).size > 20 * 1024) {
        clienteBueno = intento.nombre;
        console.log(`[.play] yt-dlp (${intento.nombre}) OK en ${seg(t0)}`);
        return;
      }
      ultimo = new Error('yt-dlp terminó pero no dejó el mp3');
    } catch (e) {
      ultimo = e;
      if (clienteBueno === intento.nombre) clienteBueno = null;
      console.warn(`[.play] yt-dlp (${intento.nombre}) falló en ${seg(t0)}: ${e.message}`);
      if (/no está instalado|Video unavailable|Private video|removed|This video is not available/i.test(e.message)) break;
    }
  }
  if (ultimo && /Requested format is not available|HTTP Error 403|needs to be reloaded|sin respuesta|tiempo máximo/i.test(ultimo.message)) {
    console.warn('[.play] Pista: actualiza con  pip install -U yt-dlp yt-dlp-ejs  y revisa que  node -v  sea 22 o superior.');
  }
  throw ultimo;
}

async function conApi(url) {
  const r = await luxSimple('/api/youtube', { query: url, type: 'audio' }, 40_000, 0);
  if (!r.ok) throw new Error(r.message || 'La API no respondió');
  const d = r.data || {};
  const enlace = d.selected?.url || urlDeMedia(d, 'audio');
  if (!enlace) {
    console.warn('[.play] respuesta de la API (para depurar):', JSON.stringify(d).slice(0, 400));
    throw new Error('La API no devolvió enlace de audio');
  }
  const buffer = await luxDownloadBuffer(enlace, 90_000);
  if (!pareceAudio(buffer)) throw new Error('La API devolvió un archivo inválido');
  if (buffer.length > MAX_MB * 1024 * 1024) throw new Error(`El audio pesa más de ${MAX_MB} MB`);
  const ext = String(d.media?.extension || 'm4a').replace(/[^a-z0-9]/gi, '').toLowerCase() || 'm4a';
  const mime = d.media?.mime || (ext === 'mp3' ? 'audio/mpeg' : 'audio/mp4');
  return { audio: buffer, mime, ext };
}

export default {
  name: 'play',
  aliases: ['music', 'yt'],
  description: '🎵 Busca y envía el audio de una canción desde YouTube (nombre o enlace)',
  category: 'Descargas',

  async execute(sock, msg, args, from) {
    const query = args.join(' ').trim();

    if (!query) {
      return sock.sendMessage(from, {
        text: caja('🎼 *PLAY*', '⚠️ Dime qué canción buscar.', '', '✎ *.play* <canción> <artista>', '✎ *.play* https://youtu.be/xxxx', '', '✦ Ejemplo: .play Monaco Bad Bunny'),
      });
    }

    if (activos >= MAX_SIMULTANEOS) {
      return sock.sendMessage(from, {
        text: caja('⏳ *OCUPADO*', 'Estoy descargando otras canciones.', 'Intenta de nuevo en unos segundos.'),
      });
    }

    activos++;
    const id = `play_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const rutaMp3 = path.join(TEMP_DIR, `${id}.mp3`);
    let titulo = query;

    try {
      await reaccion(sock, msg, from, '🔎');

      let video;
      const idVideo = idDeYoutube(query);
      if (idVideo) {
        video = await yts({ videoId: idVideo }).catch(() => null);
        if (video && !video.url) video.url = `https://www.youtube.com/watch?v=${idVideo}`;
      } else {
        const { videos } = await yts(query);
        video = videos?.find((v) => v.seconds > 0) || videos?.[0];
      }

      if (!video) {
        await reaccion(sock, msg, from, '❌');
        return sock.sendMessage(from, {
          text: caja('😕 *SIN RESULTADOS*', 'No encontré nada para:', `"${query.slice(0, 60)}"`, '', 'Prueba con otro nombre o agrega el artista.'),
        });
      }

      titulo = video.title || query;
      const segundos = Number(video.seconds || video.duration?.seconds || 0);
      const url = video.url || `https://www.youtube.com/watch?v=${video.videoId}`;

      if (!segundos) {
        await reaccion(sock, msg, from, '⚠️');
        return sock.sendMessage(from, { text: caja('📡 *TRANSMISIÓN EN VIVO*', 'No puedo descargar directos.', 'Busca la versión grabada.') });
      }
      if (segundos > MAX_MIN * 60) {
        await reaccion(sock, msg, from, '⚠️');
        return sock.sendMessage(from, {
          text: caja('⏱️ *MUY LARGO*', `Dura ${formatearDuracion(segundos)} y el límite`, `es de ${MAX_MIN} minutos.`),
        });
      }

      const ficha =
        `╭─❖ ⟪ 🎧 *YT MUSIC* 🎧 ⟫ ❖─╮\n│\n` +
        `│ 🎵 *Título:* ${titulo}\n` +
        `│ 👤 *Canal:* ${video.author?.name || 'Desconocido'}\n` +
        `│ ⏱️ *Duración:* ${formatearDuracion(segundos)}\n` +
        `│ 👁️ *Vistas:* ${Number(video.views || 0).toLocaleString('es')}\n│\n` +
        `│ 📥 Descargando el audio...\n│\n` +
        `╰──────『 ✧ *NYXBOT* ✧ 』──────╯`;
      const miniatura = video.thumbnail || video.image;
      try {
        if (!miniatura) throw new Error('sin miniatura');
        await sock.sendMessage(from, { image: { url: miniatura }, caption: ficha });
      } catch {
        await sock.sendMessage(from, { text: ficha });
      }
      await reaccion(sock, msg, from, '⏳');

      if (!fs.existsSync(TEMP_DIR)) fs.mkdirSync(TEMP_DIR, { recursive: true });

      const tTotal = Date.now();
      let origen = 'api';
      let audio;
      let mime = 'audio/mpeg';
      let ext = 'mp3';
      let usarYtDlp = Date.now() < apiCaidaHasta;
      if (!usarYtDlp) {
        const tApi = Date.now();
        try {
          ({ audio, mime, ext } = await conApi(url));
          console.log(`[.play] API OK en ${seg(tApi)}`);
        } catch (eApi) {
          apiCaidaHasta = Date.now() + 10 * 60_000;
          console.warn(`[.play] API falló en ${seg(tApi)} (${eApi.message}); se salta 10 min`);
          usarYtDlp = true;
        }
      }
      if (usarYtDlp) {
        origen = 'ytdlp';
        await conYtDlp(url, path.join(TEMP_DIR, `${id}.%(ext)s`), rutaMp3);
        const peso = fs.statSync(rutaMp3).size;
        if (peso > MAX_MB * 1024 * 1024) throw new Error(`El audio pesa más de ${MAX_MB} MB`);
        audio = { url: rutaMp3 };
      }

      await sock.sendMessage(from, {
        audio,
        mimetype: mime,
        fileName: `${nombreSeguro(titulo)}.${ext}`,
      });
      await reaccion(sock, msg, from, '✅');
      console.log(`[.play] ✅ "${titulo}" enviado vía ${origen} (total ${seg(tTotal)})`);
    } catch (error) {
      console.error('❌ Error en .play:', error.message);
      await reaccion(sock, msg, from, '❌');
      await sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', '😵 No pude descargar la canción.', '', '✦ Intenta con otro nombre', '  o vuelve a intentarlo en un rato.'),
      }).catch(() => {});
    } finally {
      activos = Math.max(0, activos - 1);
      limpiarTemp(id);
    }
  },
};

