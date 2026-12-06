import { crearSticker } from '../../lib/sticker.js';
import { metaFinal } from '../../lib/stickerMeta.js';
import { numeroDe } from '../../lib/usuario.js';

import { marco } from '../../utils/diseno.js';
const CLAVE_TENOR = process.env.TENOR_API_KEY || 'AIzaSyAyimkuYQYF_FXVALexPuGQctUWRURdCYQ';

function extraerEmojis(texto) {
  const seg = new Intl.Segmenter('es', { granularity: 'grapheme' });
  return [...seg.segment(texto)].map((s) => s.segment).filter((g) => /\p{Extended_Pictographic}/u.test(g));
}

async function pedir(url, tipo) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 15_000);
  try {
    const res = await fetch(url, { signal: ctl.signal, headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return tipo === 'json' ? await res.json() : Buffer.from(await res.arrayBuffer());
  } finally {
    clearTimeout(timer);
  }
}

async function obtenerMezcla(a, b) {
  let respondio = false;
  for (const [x, y] of [[a, b], [b, a]]) {
    try {
      const q = encodeURIComponent(`${x}_${y}`);
      const json = await pedir(
        `https://tenor.googleapis.com/v2/featured?key=${CLAVE_TENOR}&contentfilter=high&media_filter=png_transparent&component=proactive&collection=emoji_kitchen_v5&q=${q}`,
        'json'
      );
      respondio = true;
      const url = json?.results?.[0]?.media_formats?.png_transparent?.url;
      if (url) return { png: await pedir(url, 'buffer') };
    } catch (err) {
      console.error('[EMOJIMIX] tenor:', err.message);
    }
    try {
      const buf = await pedir(`https://emojik.vercel.app/s/${encodeURIComponent(x)}_${encodeURIComponent(y)}?size=512`, 'buffer');
      respondio = true;
      if (buf.length > 500) return { png: buf };
    } catch (err) {
      console.error('[EMOJIMIX] respaldo:', err.message);
    }
  }
  return { png: null, sinRed: !respondio };
}

export default {
  name: 'emojimix',
  aliases: ['mix', 'emojis', 'emix'],
  category: 'Convertidores',
  description: '😀 Mezcla dos emojis en un sticker. Ej: .emojimix 😀+😍',
  execute: async (sock, msg, args, from) => {
    const emojis = extraerEmojis(args.join(' '));
    if (emojis.length < 2) {
      return sock.sendMessage(
        from,
        { text: `╭─❖「 😀 𝗘𝗠𝗢𝗝𝗜 𝗠𝗜𝗫 」❖─╮\n│\n│ ✘ Necesito dos emojis:\n│\n│ ✎ *.emojimix* 😀+😍\n│ ✎ *.emojimix* 🐱 🔥\n│\n╰──────────────⬣` },
        { quoted: msg }
      );
    }

    try {
      const { png, sinRed } = await obtenerMezcla(emojis[0], emojis[1]);
      if (!png) {
        const texto = sinRed
          ? `╭─❖「 📡 𝗦𝗜𝗡 𝗖𝗢𝗡𝗘𝗫𝗜Ó𝗡 」❖─╮\n│\n│ No pude contactar al servicio\n│ de mezclas. Inténtalo en\n│ un momento. 🔄\n│\n╰──────────────⬣`
          : `╭─❖「 😕 𝗦𝗜𝗡 𝗠𝗘𝗭𝗖𝗟𝗔 」❖─╮\n│\n│ No existe una mezcla para\n│ ${emojis[0]} + ${emojis[1]}\n│ Prueba con otros emojis.\n│\n╰──────────────⬣`;
        return sock.sendMessage(from, { text: texto }, { quoted: msg });
      }
      const numero = numeroDe(sock, msg);
      const sticker = await crearSticker(png, { esVideo: false, ext: 'png', meta: metaFinal(numero, msg.pushName || numero) });
      await sock.sendMessage(from, { sticker: sticker.webp }, { quoted: msg });
    } catch (err) {
      console.error('[EMOJIMIX ERROR]', err);
      await sock.sendMessage(from, { text: marco('❌', 'ERROR', 'No pude crear la mezcla. Inténtalo de nuevo.') }, { quoted: msg });
    }
  },
};
