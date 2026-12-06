import { aSansNegrita } from '../../utils/fancyText.js';
import { elegir } from '../../lib/aleatorio.js';

import { marco } from '../../utils/diseno.js';
const SUBS_ES = ['memesenespanol', 'SpanishMeme'];
const SUBS_EN = ['memes', 'dankmemes', 'wholesomememes', 'ProgrammerHumor'];

async function pedirMeme(sub) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 12_000);
  try {
    const res = await fetch(`https://meme-api.com/gimme/${sub}`, { signal: ctl.signal, headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export default {
  name: 'meme',
  aliases: ['memes', 'memazo'],
  category: 'Diversión',
  description: '🖼️ Te manda un meme al azar. Ej: .meme  |  .meme en',
  execute: async (sock, msg, args) => {
    const from = msg.key.remoteJid;
    const ingles = ['en', 'ingles', 'inglés', 'english'].includes((args[0] || '').toLowerCase());
    const subs = ingles ? SUBS_EN : SUBS_ES;

    let meme = null;
    for (let i = 0; i < 5 && !meme; i++) {
      const sub = elegir(i < 3 ? subs : SUBS_EN);
      try {
        const m = await pedirMeme(sub);
        if (m?.url && !m.nsfw && !m.spoiler && /\.(jpe?g|png|gif|webp)(\?|$)/i.test(m.url)) meme = m;
      } catch (err) {
        console.error('[MEME]', sub, err.message);
      }
    }

    if (!meme) {
      return sock.sendMessage(from, { text: marco('😵', 'ERROR', 'No pude traer un meme ahora mismo. Inténtalo de nuevo en un momento.') }, { quoted: msg });
    }

    await sock.sendMessage(
      from,
      { image: { url: meme.url }, caption: `╭─❖「 🖼️ ${aSansNegrita('MEME')} 」❖─╮\n│ ${String(meme.title || '').slice(0, 120)}\n╰──────────────⬣` },
      { quoted: msg }
    );
  },
};
