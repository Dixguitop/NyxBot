import { textoDeMensaje, mensajeObjetivo } from '../../lib/ia/util.js';

import { marco } from '../../utils/diseno.js';
async function pedir(url) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 15_000);
  try {
    const res = await fetch(url, { signal: ctl.signal });
    const t = (await res.text()).trim();
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return t;
  } finally {
    clearTimeout(timer);
  }
}

export default {
  name: 'acortar',
  aliases: ['short', 'shorturl', 'acorta'],
  category: 'Utilidades',
  description: '🔗 Acorta un enlace. Ej: .acortar https://sitio.com/un/enlace/muy/largo',
  async execute(sock, msg, args, from) {
    const fuente = `${args.join(' ')} ${textoDeMensaje(mensajeObjetivo(msg).citado)}`;
    const url = fuente.match(/https?:\/\/[^\s]+/i)?.[0];
    if (!url) {
      return sock.sendMessage(from, { text: `╭─❖ 🔗 *ACORTAR* ❖─╮\n│\n│  ❗ Pega un enlace (con http/https).\n│\n│  ✎ *.acortar* https://sitio.com/largo\n│\n╰──────────────────╯` });
    }
    let corto;
    try {
      const t = await pedir(`https://is.gd/create.php?format=simple&url=${encodeURIComponent(url)}`);
      if (!/^https?:\/\//.test(t)) throw new Error(t);
      corto = t;
    } catch {
      try {
        const t = await pedir(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(url)}`);
        if (!/^https?:\/\//.test(t)) throw new Error(t);
        corto = t;
      } catch (e) {
        console.error('[.acortar]', e.message);
        return sock.sendMessage(from, { text: marco('❌', 'ERROR', 'No pude acortar ese enlace ahora. Intenta más tarde.') });
      }
    }
    await sock.sendMessage(from, { text: `╭─❖ 🔗 *ENLACE CORTO* ❖─╮\n│\n│  ✅ ${corto}\n│\n│  📏 ${url.length} → ${corto.length} caracteres\n│\n╰──────────────────────╯` });
  },
};
